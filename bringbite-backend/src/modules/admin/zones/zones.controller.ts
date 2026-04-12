import { Request, Response, NextFunction } from 'express';
import prisma from '../../../config/database';
import { AppError } from '../../../middlewares/error.middleware';

export class AdminZonesController {
  // Get all zones
  async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const search = req.query.search as string | undefined;
      const city = req.query.city as string | undefined;
      const isActive = req.query.isActive as string | undefined;
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;

      const where: any = {};

      if (search) {
        where.OR = [
          { name: { contains: search, mode: 'insensitive' } },
          { city: { contains: search, mode: 'insensitive' } },
          { state: { contains: search, mode: 'insensitive' } },
        ];
      }

      if (city) {
        where.city = { contains: city, mode: 'insensitive' };
      }

      if (isActive !== undefined) {
        where.isActive = isActive === 'true';
      }

      const [zones, total] = await Promise.all([
        prisma.zones.findMany({
          where,
          include: {
            _count: {
              select: {
                restaurant_zones: { where: { isActive: true } },
                delivery_partner_zones: { where: { isActive: true } },
              },
            },
          },
          orderBy: [
            { priority: 'desc' },
            { name: 'asc' },
          ],
          take: Number(limit),
          skip: Number(offset),
        }),
        prisma.zones.count({ where }),
      ]);

      res.json({
        success: true,
        data: {
          zones,
          pagination: {
            total,
            limit: Number(limit),
            offset: Number(offset),
            hasMore: Number(offset) + zones.length < total,
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }

  // Get single zone by ID
  async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;

      const zone = await prisma.zones.findUnique({
        where: { id },
        include: {
          _count: {
            select: {
              restaurant_zones: { where: { isActive: true } },
              delivery_partner_zones: { where: { isActive: true } },
            },
          },
        },
      });

      if (!zone) {
        throw new AppError('Zone not found', 404);
      }

      res.json({
        success: true,
        data: zone,
      });
    } catch (error) {
      next(error);
    }
  }

  // Create new zone
  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const {
        name,
        description,
        country = 'India',
        state,
        city,
        boundaries,
        centerLat,
        centerLng,
        unit = 'kilometer',
        radius,
        deliveryCharge = 0,
        minOrderAmount = 0,
        estimatedDeliveryTime,
        priority = 0,
      } = req.body;

      // Validation
      if (!name || !city) {
        throw new AppError('Name and city are required', 400);
      }

      // Check if zone with same name exists
      const existingZone = await prisma.zones.findFirst({
        where: {
          OR: [
            { name: { equals: name, mode: 'insensitive' } },
            { slug: name.toLowerCase().replace(/\s+/g, '-') },
          ],
        },
      });

      if (existingZone) {
        throw new AppError('Zone with this name already exists', 409);
      }

      // Create zone
      const zone = await prisma.zones.create({
        data: {
          name: name.trim(),
          slug: name.toLowerCase().trim().replace(/\s+/g, '-'),
          description: description || null,
          country,
          state: state || null,
          city: city.trim(),
          boundaries: boundaries || null,
          centerLat: centerLat || null,
          centerLng: centerLng || null,
          unit,
          radius: radius || null,
          deliveryCharge: Number(deliveryCharge),
          minOrderAmount: Number(minOrderAmount),
          estimatedDeliveryTime: estimatedDeliveryTime || null,
          priority: Number(priority),
          isActive: true,
        },
      });

      res.status(201).json({
        success: true,
        message: 'Zone created successfully',
        data: zone,
      });
    } catch (error) {
      next(error);
    }
  }

  // Update zone
  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;
      const {
        name,
        description,
        country,
        state,
        city,
        boundaries,
        centerLat,
        centerLng,
        unit,
        radius,
        deliveryCharge,
        minOrderAmount,
        estimatedDeliveryTime,
        priority,
        isActive,
      } = req.body;

      // Check if zone exists
      const existingZone = await prisma.zones.findUnique({
        where: { id },
      });

      if (!existingZone) {
        throw new AppError('Zone not found', 404);
      }

      // If name is being changed, check for duplicates
      if (name && name !== existingZone.name) {
        const duplicate = await prisma.zones.findFirst({
          where: {
            id: { not: id },
            OR: [
              { name: { equals: name, mode: 'insensitive' } },
              { slug: name.toLowerCase().replace(/\s+/g, '-') },
            ],
          },
        });

        if (duplicate) {
          throw new AppError('Zone with this name already exists', 409);
        }
      }

      // Update zone
      const updateData: any = {};
      if (name !== undefined) {
        updateData.name = name.trim();
        updateData.slug = name.toLowerCase().trim().replace(/\s+/g, '-');
      }
      if (description !== undefined) updateData.description = description;
      if (country !== undefined) updateData.country = country;
      if (state !== undefined) updateData.state = state;
      if (city !== undefined) updateData.city = city;
      if (boundaries !== undefined) updateData.boundaries = boundaries;
      if (centerLat !== undefined) updateData.centerLat = centerLat;
      if (centerLng !== undefined) updateData.centerLng = centerLng;
      if (unit !== undefined) updateData.unit = unit;
      if (radius !== undefined) updateData.radius = radius;
      if (deliveryCharge !== undefined) updateData.deliveryCharge = Number(deliveryCharge);
      if (minOrderAmount !== undefined) updateData.minOrderAmount = Number(minOrderAmount);
      if (estimatedDeliveryTime !== undefined) updateData.estimatedDeliveryTime = estimatedDeliveryTime;
      if (priority !== undefined) updateData.priority = Number(priority);
      if (isActive !== undefined) updateData.isActive = isActive;

      const zone = await prisma.zones.update({
        where: { id },
        data: updateData,
      });

      res.json({
        success: true,
        message: 'Zone updated successfully',
        data: zone,
      });
    } catch (error) {
      next(error);
    }
  }

  // Delete zone
  async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;

      // Check if zone exists
      const zone = await prisma.zones.findUnique({
        where: { id },
        include: {
          _count: {
            select: {
              restaurant_zones: { where: { isActive: true } },
              delivery_partner_zones: { where: { isActive: true } },
            },
          },
        },
      });

      if (!zone) {
        throw new AppError('Zone not found', 404);
      }

      // Check if zone has active restaurants or delivery partners
      if (zone._count.restaurant_zones > 0 || zone._count.delivery_partner_zones > 0) {
        throw new AppError(
          `Cannot delete zone with ${zone._count.restaurant_zones} active restaurants and ${zone._count.delivery_partner_zones} active delivery partners`,
          400
        );
      }

      await prisma.zones.delete({
        where: { id },
      });

      res.json({
        success: true,
        message: 'Zone deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  // Get restaurants in zone
  async getRestaurants(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;

      const [restaurants, total] = await Promise.all([
        prisma.restaurant_zones.findMany({
          where: {
            zoneId: id,
            isActive: true,
          },
          include: {
            restaurant: {
              select: {
                id: true,
                businessName: true,
                ownerName: true,
                phone: true,
                email: true,
                address: true,
                city: true,
                status: true,
                isActive: true,
                createdAt: true,
              },
            },
          },
          take: Number(limit),
          skip: Number(offset),
        }),
        prisma.restaurant_zones.count({
          where: {
            zoneId: id,
            isActive: true,
          },
        }),
      ]);

      res.json({
        success: true,
        data: {
          restaurants: restaurants.map(rz => rz.restaurant),
          pagination: {
            total,
            limit: Number(limit),
            offset: Number(offset),
            hasMore: Number(offset) + restaurants.length < total,
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }

  // Get delivery partners in zone
  async getDeliveryPartners(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;

      const [partners, total] = await Promise.all([
        prisma.delivery_partner_zones.findMany({
          where: {
            zoneId: id,
            isActive: true,
          },
          include: {
            delivery_partner: {
              select: {
                id: true,
                fullName: true,
                phone: true,
                email: true,
                vehicleType: true,
                isAvailable: true,
                status: true,
                totalDeliveries: true,
                rating: true,
                createdAt: true,
              },
            },
          },
          take: Number(limit),
          skip: Number(offset),
        }),
        prisma.delivery_partner_zones.count({
          where: {
            zoneId: id,
            isActive: true,
          },
        }),
      ]);

      res.json({
        success: true,
        data: {
          deliveryPartners: partners.map(dpz => dpz.delivery_partner),
          pagination: {
            total,
            limit: Number(limit),
            offset: Number(offset),
            hasMore: Number(offset) + partners.length < total,
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }

  // Assign restaurant to zone
  async assignRestaurant(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;
      const { restaurantId } = req.body;

      if (!restaurantId) {
        throw new AppError('Restaurant ID is required', 400);
      }

      // Check if zone exists
      const zone = await prisma.zones.findUnique({ where: { id } });
      if (!zone) {
        throw new AppError('Zone not found', 404);
      }

      // Check if restaurant exists
      const restaurant = await prisma.restaurants.findUnique({
        where: { id: restaurantId },
      });
      if (!restaurant) {
        throw new AppError('Restaurant not found', 404);
      }

      // Check if already assigned
      const existing = await prisma.restaurant_zones.findFirst({
        where: {
          restaurantId,
          zoneId: id,
        },
      });

      if (existing) {
        // If exists but inactive, activate it
        if (!existing.isActive) {
          const updated = await prisma.restaurant_zones.update({
            where: { id: existing.id },
            data: { isActive: true },
          });
          res.json({
            success: true,
            message: 'Restaurant re-assigned to zone',
            data: updated,
          });
          return;
        }
        throw new AppError('Restaurant already assigned to this zone', 409);
      }

      // Create assignment
      const assignment = await prisma.restaurant_zones.create({
        data: {
          restaurantId,
          zoneId: id,
          isActive: true,
        },
      });

      res.status(201).json({
        success: true,
        message: 'Restaurant assigned to zone successfully',
        data: assignment,
      });
    } catch (error) {
      next(error);
    }
  }

  // Remove restaurant from zone
  async removeRestaurant(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;
      const restaurantId = req.params.restaurantId as string;

      const assignment = await prisma.restaurant_zones.findFirst({
        where: {
          restaurantId,
          zoneId: id,
        },
      });

      if (!assignment) {
        throw new AppError('Restaurant not assigned to this zone', 404);
      }

      // Soft delete - just mark as inactive
      await prisma.restaurant_zones.update({
        where: { id: assignment.id },
        data: { isActive: false },
      });

      res.json({
        success: true,
        message: 'Restaurant removed from zone',
      });
    } catch (error) {
      next(error);
    }
  }

  // Assign delivery partner to zone
  async assignDeliveryPartner(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;
      const { deliveryPartnerId } = req.body;

      if (!deliveryPartnerId) {
        throw new AppError('Delivery partner ID is required', 400);
      }

      // Check if zone exists
      const zone = await prisma.zones.findUnique({ where: { id } });
      if (!zone) {
        throw new AppError('Zone not found', 404);
      }

      // Check if delivery partner exists
      const partner = await prisma.delivery_partners.findUnique({
        where: { id: deliveryPartnerId },
      });
      if (!partner) {
        throw new AppError('Delivery partner not found', 404);
      }

      // Check if already assigned
      const existing = await prisma.delivery_partner_zones.findFirst({
        where: {
          deliveryPartnerId,
          zoneId: id,
        },
      });

      if (existing) {
        if (!existing.isActive) {
          const updated = await prisma.delivery_partner_zones.update({
            where: { id: existing.id },
            data: { isActive: true },
          });
          res.json({
            success: true,
            message: 'Delivery partner re-assigned to zone',
            data: updated,
          });
          return;
        }
        throw new AppError('Delivery partner already assigned to this zone', 409);
      }

      // Create assignment
      const assignment = await prisma.delivery_partner_zones.create({
        data: {
          deliveryPartnerId,
          zoneId: id,
          isActive: true,
        },
      });

      res.status(201).json({
        success: true,
        message: 'Delivery partner assigned to zone successfully',
        data: assignment,
      });
    } catch (error) {
      next(error);
    }
  }

  // Remove delivery partner from zone
  async removeDeliveryPartner(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;
      const deliveryPartnerId = req.params.deliveryPartnerId as string;

      const assignment = await prisma.delivery_partner_zones.findFirst({
        where: {
          deliveryPartnerId,
          zoneId: id,
        },
      });

      if (!assignment) {
        throw new AppError('Delivery partner not assigned to this zone', 404);
      }

      await prisma.delivery_partner_zones.update({
        where: { id: assignment.id },
        data: { isActive: false },
      });

      res.json({
        success: true,
        message: 'Delivery partner removed from zone',
      });
    } catch (error) {
      next(error);
    }
  }

  // Get all cities with zones
  async getCities(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const zones = await prisma.zones.findMany({
        where: { isActive: true },
        select: { city: true, state: true, country: true },
        distinct: ['city'],
      });

      const cities = zones.map(z => ({
        city: z.city,
        state: z.state,
        country: z.country,
      }));

      res.json({
        success: true,
        data: cities,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const adminZonesController = new AdminZonesController();
