import { Request, Response, NextFunction } from 'express';
import prisma from '../../../config/database';
import mapsService from '../../../services/maps.service';
import { AppError } from '../../../middlewares/error.middleware';

export class NavigationController {

  // ─── GET ROUTE TO RESTAURANT ──────────────────────────────────────────────
  async getRouteToRestaurant(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const partnerId = req.user?.id;
      const orderId = req.params.orderId as string;
      
      if (!partnerId) throw new AppError('Authentication required', 401);

      // Get order with restaurant location
      const order = await prisma.orders.findUnique({
        where: { id: orderId },
        select: {
          id: true,
          deliveryPartnerId: true,
          restaurant: {
            select: {
              businessName: true,
              address: true,
              latitude: true,
              longitude: true,
              phone: true,
            },
          },
        },
      });

      if (!order) throw new AppError('Order not found', 404);
      if (order.deliveryPartnerId !== partnerId) {
        throw new AppError('This is not your order', 403);
      }

      if (!order.restaurant.latitude || !order.restaurant.longitude) {
        throw new AppError('Restaurant location not available', 400);
      }

      // Get partner's current location
      const partner = await prisma.delivery_partners.findUnique({
        where: { id: partnerId },
        select: { currentLatitude: true, currentLongitude: true },
      });

      if (!partner?.currentLatitude || !partner?.currentLongitude) {
        throw new AppError('Your location not available. Please enable location', 400);
      }

      // Get directions
      const route = await mapsService.getDirections(
        partner.currentLatitude,
        partner.currentLongitude,
        order.restaurant.latitude,
        order.restaurant.longitude,
        'driving'
      );

      res.status(200).json({
        status: 'success',
        data: {
          origin: {
            lat: partner.currentLatitude,
            lng: partner.currentLongitude,
          },
          destination: {
            name: order.restaurant.businessName,
            address: order.restaurant.address,
            phone: order.restaurant.phone,
            lat: order.restaurant.latitude,
            lng: order.restaurant.longitude,
          },
          route,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  // ─── GET ROUTE TO CUSTOMER ────────────────────────────────────────────────
  async getRouteToCustomer(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const partnerId = req.user?.id;
      const orderId = req.params.orderId as string;
      
      if (!partnerId) throw new AppError('Authentication required', 401);

      // Get order with customer location
      const order = await prisma.orders.findUnique({
        where: { id: orderId },
        select: {
          id: true,
          deliveryPartnerId: true,
          customerName: true,
          customerPhone: true,
          deliveryAddress: true,
          deliveryLat: true,
          deliveryLng: true,
          restaurant: {
            select: {
              businessName: true,
              latitude: true,
              longitude: true,
            },
          },
        },
      });

      if (!order) throw new AppError('Order not found', 404);
      if (order.deliveryPartnerId !== partnerId) {
        throw new AppError('This is not your order', 403);
      }

      if (!order.deliveryLat || !order.deliveryLng) {
        throw new AppError('Customer location not available', 400);
      }

      // Get partner's current location (or use restaurant location if just picked up)
      const partner = await prisma.delivery_partners.findUnique({
        where: { id: partnerId },
        select: { currentLatitude: true, currentLongitude: true },
      });

      let originLat = partner?.currentLatitude;
      let originLng = partner?.currentLongitude;

      // If partner location not available, use restaurant location
      if (!originLat || !originLng) {
        originLat = order.restaurant.latitude;
        originLng = order.restaurant.longitude;
      }

      if (!originLat || !originLng) {
        throw new AppError('Origin location not available', 400);
      }

      // Get directions
      const route = await mapsService.getDirections(
        originLat,
        originLng,
        order.deliveryLat,
        order.deliveryLng,
        'driving'
      );

      res.status(200).json({
        status: 'success',
        data: {
          origin: {
            lat: originLat,
            lng: originLng,
          },
          destination: {
            name: order.customerName,
            address: order.deliveryAddress,
            phone: order.customerPhone,
            lat: order.deliveryLat,
            lng: order.deliveryLng,
          },
          route,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  // ─── GET COMPLETE ROUTE (Restaurant → Customer) ───────────────────────────
  async getCompleteRoute(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const partnerId = req.user?.id;
      const orderId = req.params.orderId as string;
      
      if (!partnerId) throw new AppError('Authentication required', 401);

      const order = await prisma.orders.findUnique({
        where: { id: orderId },
        select: {
          id: true,
          deliveryPartnerId: true,
          deliveryStatus: true,
          customerName: true,
          deliveryAddress: true,
          deliveryLat: true,
          deliveryLng: true,
          restaurant: {
            select: {
              businessName: true,
              address: true,
              latitude: true,
              longitude: true,
            },
          },
        },
      });

      if (!order) throw new AppError('Order not found', 404);
      if (order.deliveryPartnerId !== partnerId) {
        throw new AppError('This is not your order', 403);
      }

      if (!order.restaurant.latitude || !order.restaurant.longitude) {
        throw new AppError('Restaurant location not available', 400);
      }

      if (!order.deliveryLat || !order.deliveryLng) {
        throw new AppError('Customer location not available', 400);
      }

      // Get partner's current location
      const partner = await prisma.delivery_partners.findUnique({
        where: { id: partnerId },
        select: { currentLatitude: true, currentLongitude: true },
      });

      if (!partner?.currentLatitude || !partner?.currentLongitude) {
        throw new AppError('Your location not available', 400);
      }

      // If order is ASSIGNED, show route: Partner → Restaurant → Customer
      // If order is PICKED_UP, show route: Partner → Customer
      let route;
      
      if (order.deliveryStatus === 'ASSIGNED') {
        // Two-leg route: Partner → Restaurant → Customer
        route = await mapsService.getOptimizedRoute(
          partner.currentLatitude,
          partner.currentLongitude,
          [{ lat: order.restaurant.latitude, lng: order.restaurant.longitude }],
          order.deliveryLat,
          order.deliveryLng
        );
      } else {
        // Direct route: Partner → Customer
        route = await mapsService.getDirections(
          partner.currentLatitude,
          partner.currentLongitude,
          order.deliveryLat,
          order.deliveryLng,
          'driving'
        );
      }

      res.status(200).json({
        status: 'success',
        data: {
          orderId: order.id,
          deliveryStatus: order.deliveryStatus,
          currentLocation: {
            lat: partner.currentLatitude,
            lng: partner.currentLongitude,
          },
          restaurant: {
            name: order.restaurant.businessName,
            address: order.restaurant.address,
            lat: order.restaurant.latitude,
            lng: order.restaurant.longitude,
          },
          customer: {
            name: order.customerName,
            address: order.deliveryAddress,
            lat: order.deliveryLat,
            lng: order.deliveryLng,
          },
          route,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  // ─── GET ETA FOR ORDER ─────────────────────────────────────────────────────
  async getETA(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const partnerId = req.user?.id;
      const orderId = req.params.orderId as string;
      
      if (!partnerId) throw new AppError('Authentication required', 401);

      const order = await prisma.orders.findUnique({
        where: { id: orderId },
        select: {
          id: true,
          deliveryPartnerId: true,
          deliveryStatus: true,
          deliveryLat: true,
          deliveryLng: true,
          restaurant: {
            select: {
              latitude: true,
              longitude: true,
            },
          },
        },
      });

      if (!order) throw new AppError('Order not found', 404);
      if (order.deliveryPartnerId !== partnerId) {
        throw new AppError('This is not your order', 403);
      }

      const partner = await prisma.delivery_partners.findUnique({
        where: { id: partnerId },
        select: { currentLatitude: true, currentLongitude: true },
      });

      if (!partner?.currentLatitude || !partner?.currentLongitude) {
        throw new AppError('Your location not available', 400);
      }

      let eta;

      if (order.deliveryStatus === 'ASSIGNED') {
        // ETA to restaurant
        if (!order.restaurant.latitude || !order.restaurant.longitude) {
          throw new AppError('Restaurant location not available', 400);
        }
        
        eta = await mapsService.getETA(
          partner.currentLatitude,
          partner.currentLongitude,
          order.restaurant.latitude,
          order.restaurant.longitude
        );
        
        eta = { ...eta, destination: 'restaurant' };
      } else if (order.deliveryStatus === 'PICKED_UP') {
        // ETA to customer
        if (!order.deliveryLat || !order.deliveryLng) {
          throw new AppError('Customer location not available', 400);
        }
        
        eta = await mapsService.getETA(
          partner.currentLatitude,
          partner.currentLongitude,
          order.deliveryLat,
          order.deliveryLng
        );
        
        eta = { ...eta, destination: 'customer' };
      } else {
        throw new AppError('Order not in active delivery status', 400);
      }

      res.status(200).json({
        status: 'success',
        data: { orderId: order.id, ...eta },
      });
    } catch (error) {
      next(error);
    }
  }

  // ─── GET NEARBY ORDERS (Distance-based) ───────────────────────────────────
  async getNearbyOrders(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const partnerId = req.user?.id;
      if (!partnerId) throw new AppError('Authentication required', 401);

      const radiusKm = parseFloat(req.query.radius as string) || 5; // Default 5km

      // Get partner location
      const partner = await prisma.delivery_partners.findUnique({
        where: { id: partnerId },
        select: {
          currentLatitude: true,
          currentLongitude: true,
          status: true,
          isAvailable: true,
        },
      });

      if (!partner) throw new AppError('Partner not found', 404);
      if (partner.status !== 'APPROVED') {
        throw new AppError('Account not approved', 403);
      }
      if (!partner.isAvailable) {
        throw new AppError('You are offline', 400);
      }
      if (!partner.currentLatitude || !partner.currentLongitude) {
        throw new AppError('Your location not available', 400);
      }

      // Get available orders
      const orders = await prisma.orders.findMany({
        where: {
          status: 'READY',
          deliveryStatus: 'UNASSIGNED',
          deliveryPartnerId: null,
        },
        select: {
          id: true,
          orderNumber: true,
          customerName: true,
          deliveryAddress: true,
          deliveryLat: true,
          deliveryLng: true,
          deliveryEarningAmount: true,
          totalAmount: true,
          restaurant: {
            select: {
              businessName: true,
              address: true,
              latitude: true,
              longitude: true,
            },
          },
        },
      });

      // Calculate distance for each order (to restaurant)
      const ordersWithDistance = orders
        .filter((o) => o.restaurant.latitude && o.restaurant.longitude)
        .map((order) => {
          const distance = mapsService.calculateDistance(
            partner.currentLatitude!,
            partner.currentLongitude!,
            order.restaurant.latitude!,
            order.restaurant.longitude!
          );

          return {
            ...order,
            distanceKm: distance,
            isNearby: distance <= radiusKm,
          };
        })
        .filter((o) => o.isNearby)
        .sort((a, b) => a.distanceKm - b.distanceKm); // Nearest first

      res.status(200).json({
        status: 'success',
        data: {
          orders: ordersWithDistance,
          count: ordersWithDistance.length,
          radiusKm,
          yourLocation: {
            lat: partner.currentLatitude,
            lng: partner.currentLongitude,
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new NavigationController();

