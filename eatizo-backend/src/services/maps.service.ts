import { Client, TravelMode, DirectionsRequest } from '@googlemaps/google-maps-services-js';
import { config } from '../config/env';

class MapsService {
  private client: Client;
  private apiKey: string;

  constructor() {
    this.client = new Client({});
    this.apiKey = process.env.GOOGLE_MAPS_API_KEY || '';
  }

  // Calculate distance between two points (Haversine formula)
  calculateDistance(
    lat1: number,
    lng1: number,
    lat2: number,
    lng2: number
  ): number {
    const R = 6371; // Earth's radius in km
    const dLat = this.toRad(lat2 - lat1);
    const dLng = this.toRad(lng2 - lng1);
    
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) *
        Math.cos(this.toRad(lat2)) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
    
    return Math.round(distance * 100) / 100; // Round to 2 decimals
  }

  private toRad(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  // Get directions from origin to destination
  async getDirections(
    originLat: number,
    originLng: number,
    destLat: number,
    destLng: number,
    mode: 'driving' | 'walking' | 'bicycling' = 'driving'
  ) {
    try {
      const params: DirectionsRequest['params'] = {
        origin: `${originLat},${originLng}`,
        destination: `${destLat},${destLng}`,
        mode: mode === 'driving' ? TravelMode.driving : 
              mode === 'walking' ? TravelMode.walking : 
              TravelMode.bicycling,
        key: this.apiKey,
      };

      const response = await this.client.directions({ params });

      if (response.data.status !== 'OK' || !response.data.routes.length) {
        throw new Error('No route found');
      }

      const route = response.data.routes[0];
      const leg = route.legs[0];

      return {
        distance: {
          text: leg.distance.text,
          value: leg.distance.value, // in meters
          km: Math.round((leg.distance.value / 1000) * 100) / 100,
        },
        duration: {
          text: leg.duration.text,
          value: leg.duration.value, // in seconds
          minutes: Math.round(leg.duration.value / 60),
        },
        startAddress: leg.start_address,
        endAddress: leg.end_address,
        steps: leg.steps.map((step: any) => ({
          instruction: step.html_instructions.replace(/<[^>]*>/g, ''), // Remove HTML tags
          distance: step.distance.text,
          duration: step.duration.text,
          startLocation: step.start_location,
          endLocation: step.end_location,
        })),
        polyline: route.overview_polyline.points,
      };
    } catch (error: any) {
      console.error('Maps Service Error:', error.message);
      throw new Error('Failed to get directions');
    }
  }

  // Get ETA (Estimated Time of Arrival)
  async getETA(
    originLat: number,
    originLng: number,
    destLat: number,
    destLng: number
  ) {
    try {
      const directions = await this.getDirections(originLat, originLng, destLat, destLng);
      
      const now = new Date();
      const etaTime = new Date(now.getTime() + directions.duration.value * 1000);

      return {
        eta: etaTime.toISOString(),
        etaMinutes: directions.duration.minutes,
        etaText: directions.duration.text,
        distance: directions.distance,
      };
    } catch (error) {
      throw error;
    }
  }

  // Get route for multiple waypoints (batch delivery)
  async getOptimizedRoute(
    originLat: number,
    originLng: number,
    waypoints: Array<{ lat: number; lng: number }>,
    destLat: number,
    destLng: number
  ) {
    try {
      const waypointsStr = waypoints
        .map((wp) => `${wp.lat},${wp.lng}`)
        .join('|');

      const params: DirectionsRequest['params'] = {
        origin: `${originLat},${originLng}`,
        destination: `${destLat},${destLng}`,
        waypoints: waypointsStr as any,
        optimize: true, // Optimize waypoint order
        mode: TravelMode.driving,
        key: this.apiKey,
      };

      const response = await this.client.directions({ params });

      if (response.data.status !== 'OK' || !response.data.routes.length) {
        throw new Error('No route found');
      }

      const route = response.data.routes[0];
      
      let totalDistance = 0;
      let totalDuration = 0;

      const legs = route.legs.map((leg: any) => {
        totalDistance += leg.distance.value;
        totalDuration += leg.duration.value;

        return {
          startAddress: leg.start_address,
          endAddress: leg.end_address,
          distance: {
            text: leg.distance.text,
            km: Math.round((leg.distance.value / 1000) * 100) / 100,
          },
          duration: {
            text: leg.duration.text,
            minutes: Math.round(leg.duration.value / 60),
          },
        };
      });

      return {
        totalDistance: {
          text: `${Math.round(totalDistance / 1000)} km`,
          km: Math.round((totalDistance / 1000) * 100) / 100,
        },
        totalDuration: {
          text: `${Math.round(totalDuration / 60)} mins`,
          minutes: Math.round(totalDuration / 60),
        },
        legs,
        waypointOrder: route.waypoint_order,
        polyline: route.overview_polyline.points,
      };
    } catch (error: any) {
      console.error('Optimized Route Error:', error.message);
      throw new Error('Failed to get optimized route');
    }
  }

  // Find nearby delivery partners
  findNearbyPartners(
    orderLat: number,
    orderLng: number,
    partners: Array<{
      id: string;
      currentLatitude: number | null;
      currentLongitude: number | null;
    }>,
    maxDistanceKm: number = 5
  ) {
    const nearby = partners
      .filter((p) => p.currentLatitude && p.currentLongitude)
      .map((partner) => {
        const distance = this.calculateDistance(
          orderLat,
          orderLng,
          partner.currentLatitude!,
          partner.currentLongitude!
        );

        return {
          partnerId: partner.id,
          distance,
          location: {
            lat: partner.currentLatitude,
            lng: partner.currentLongitude,
          },
        };
      })
      .filter((p) => p.distance <= maxDistanceKm)
      .sort((a, b) => a.distance - b.distance); // Nearest first

    return nearby;
  }
}

export default new MapsService();
