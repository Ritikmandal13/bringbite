import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Easing,
  Dimensions,
  Platform,
} from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import MapViewDirections from 'react-native-maps-directions';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import type { ActiveOrder, AvailableOrder } from '../../../api/mockData/orders';

const GOOGLE_MAPS_APIKEY = 'AIzaSyD7K9OM2Nh7X368FiC2UdlHdrX1qioEgkY';

// ─── Types ────────────────────────────────────────────────────────────────────

interface PartnerLocationMapProps {
  isOnline: boolean;
  onLocationUpdate?: (coords: { latitude: number; longitude: number }) => void;
  incomingOrder?: AvailableOrder | null;
  activeOrder?: ActiveOrder | null;
}

interface Coords {
  latitude: number;
  longitude: number;
}

// ─── Brand Colors ─────────────────────────────────────────────────────────────

const BRAND = {
  orange: '#E8500A',
  green: '#4CAF50',
  navy: '#1C1C2E',
};

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ─── Bearing Calculation ──────────────────────────────────────────────────────

function calculateBearing(from: Coords, to: Coords): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const toDeg = (rad: number) => (rad * 180) / Math.PI;

  const lat1 = toRad(from.latitude);
  const lat2 = toRad(to.latitude);
  const dLng = toRad(to.longitude - from.longitude);

  const y = Math.sin(dLng) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);

  let bearing = toDeg(Math.atan2(y, x));
  return (bearing + 360) % 360; // Normalize to 0-360
}

// ─── Custom Dark Map Style ────────────────────────────────────────────────────

const DARK_MAP_STYLE = [
  { elementType: 'geometry', stylers: [{ color: '#1d2c4d' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#8ec3b9' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#1a3646' }] },
  {
    featureType: 'administrative.country',
    elementType: 'geometry.stroke',
    stylers: [{ color: '#4b6878' }],
  },
  {
    featureType: 'administrative.land_parcel',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#64779e' }],
  },
  {
    featureType: 'administrative.province',
    elementType: 'geometry.stroke',
    stylers: [{ color: '#4b6878' }],
  },
  {
    featureType: 'landscape.man_made',
    elementType: 'geometry.stroke',
    stylers: [{ color: '#334e87' }],
  },
  {
    featureType: 'landscape.natural',
    elementType: 'geometry',
    stylers: [{ color: '#023e58' }],
  },
  {
    featureType: 'poi',
    elementType: 'geometry',
    stylers: [{ color: '#283d6a' }],
  },
  {
    featureType: 'poi',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#6f9ba5' }],
  },
  {
    featureType: 'poi',
    elementType: 'labels.text.stroke',
    stylers: [{ color: '#1d2c4d' }],
  },
  {
    featureType: 'poi.park',
    elementType: 'geometry.fill',
    stylers: [{ color: '#023e58' }],
  },
  {
    featureType: 'poi.park',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#3C7680' }],
  },
  {
    featureType: 'road',
    elementType: 'geometry',
    stylers: [{ color: '#304a7d' }],
  },
  {
    featureType: 'road',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#98a5be' }],
  },
  {
    featureType: 'road',
    elementType: 'labels.text.stroke',
    stylers: [{ color: '#1d2c4d' }],
  },
  {
    featureType: 'road.highway',
    elementType: 'geometry',
    stylers: [{ color: '#2c6675' }],
  },
  {
    featureType: 'road.highway',
    elementType: 'geometry.stroke',
    stylers: [{ color: '#255763' }],
  },
  {
    featureType: 'road.highway',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#b0d5ce' }],
  },
  {
    featureType: 'road.highway',
    elementType: 'labels.text.stroke',
    stylers: [{ color: '#023e58' }],
  },
  {
    featureType: 'transit',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#98a5be' }],
  },
  {
    featureType: 'transit',
    elementType: 'labels.text.stroke',
    stylers: [{ color: '#1d2c4d' }],
  },
  {
    featureType: 'transit.line',
    elementType: 'geometry.fill',
    stylers: [{ color: '#283d6a' }],
  },
  {
    featureType: 'transit.station',
    elementType: 'geometry',
    stylers: [{ color: '#3a4762' }],
  },
  {
    featureType: 'water',
    elementType: 'geometry',
    stylers: [{ color: '#0e1626' }],
  },
  {
    featureType: 'water',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#4e6d70' }],
  },
];

// ─── Branded Avatar Marker Component ──────────────────────────────────────────

const AVATAR_SIZE = 52;
const ARROW_SIZE = 10;

interface AvatarMarkerProps {
  showPulse: boolean;
  bearing: number;
  onImageLoad?: () => void;
}

const AvatarMarker: React.FC<AvatarMarkerProps> = ({ showPulse, bearing, onImageLoad }) => {
  const pulseAnim = useRef(new Animated.Value(0)).current;
  const pulseRef = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    // Signal ready immediately since we use vector icons (no image to load)
    onImageLoad?.();
  }, []);

  useEffect(() => {
    if (showPulse) {
      pulseRef.current = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1500,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 0,
            duration: 0,
            useNativeDriver: true,
          }),
        ])
      );
      pulseRef.current.start();
    } else {
      pulseRef.current?.stop();
      pulseAnim.setValue(0);
    }

    return () => {
      pulseRef.current?.stop();
    };
  }, [showPulse, pulseAnim]);

  const pulseScale = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1.0, 1.8],
  });

  const pulseOpacity = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.5, 0],
  });

  return (
    <View style={avatarStyles.wrapper}>
      {/* Pulsing ring — only when waiting for orders */}
      {showPulse && (
        <Animated.View
          style={[
            avatarStyles.pulseRing,
            {
              transform: [{ scale: pulseScale }],
              opacity: pulseOpacity,
            },
          ]}
        />
      )}

      {/* Orange circle with delivery icon */}
      <View style={avatarStyles.circle}>
        <View style={avatarStyles.innerCircle}>
          <Ionicons name="bicycle" size={24} color="#FFFFFF" />
        </View>
      </View>

      {/* Downward pointing arrow/pin anchor */}
      <View style={avatarStyles.arrow} />
    </View>
  );
};

const avatarStyles = StyleSheet.create({
  wrapper: {
    width: AVATAR_SIZE + 30,
    height: AVATAR_SIZE + ARROW_SIZE + 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pulseRing: {
    position: 'absolute',
    width: AVATAR_SIZE + 6,
    height: AVATAR_SIZE + 6,
    borderRadius: (AVATAR_SIZE + 6) / 2,
    backgroundColor: BRAND.orange,
    top: 7,
  },
  circle: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
    backgroundColor: BRAND.orange,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  innerCircle: {
    width: AVATAR_SIZE - 12,
    height: AVATAR_SIZE - 12,
    borderRadius: (AVATAR_SIZE - 12) / 2,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  arrow: {
    width: 0,
    height: 0,
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderTopWidth: ARROW_SIZE,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: BRAND.orange,
    marginTop: -1,
  },
});

// ─── Animated Ellipsis Component ──────────────────────────────────────────────

const AnimatedEllipsis: React.FC = () => {
  const dot1 = useRef(new Animated.Value(0)).current;
  const dot2 = useRef(new Animated.Value(0)).current;
  const dot3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animateDot = (dot: Animated.Value, delay: number) => {
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(dot, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(dot, {
            toValue: 0.3,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.delay(600 - delay),
        ])
      ).start();
    };

    animateDot(dot1, 0);
    animateDot(dot2, 200);
    animateDot(dot3, 400);
  }, [dot1, dot2, dot3]);

  return (
    <View style={ellipsisStyles.container}>
      <Animated.Text style={[ellipsisStyles.dot, { opacity: dot1 }]}>.</Animated.Text>
      <Animated.Text style={[ellipsisStyles.dot, { opacity: dot2 }]}>.</Animated.Text>
      <Animated.Text style={[ellipsisStyles.dot, { opacity: dot3 }]}>.</Animated.Text>
    </View>
  );
};

const ellipsisStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    marginLeft: 2,
  },
  dot: {
    fontSize: 14,
    color: '#94A3B8',
    fontWeight: '700',
  },
});

// ─── Main Map Component ───────────────────────────────────────────────────────

const PartnerLocationMap: React.FC<PartnerLocationMapProps> = ({
  isOnline,
  onLocationUpdate,
  incomingOrder,
  activeOrder,
}) => {
  const mapRef = useRef<MapView>(null);
  const locationSubscription = useRef<Location.LocationSubscription | null>(null);

  const [currentCoords, setCurrentCoords] = useState<Coords | null>(null);
  const [displayCoords, setDisplayCoords] = useState<Coords | null>(null);
  const [bearing, setBearing] = useState(0);
  const [mapReady, setMapReady] = useState(false);
  const [avatarLoaded, setAvatarLoaded] = useState(false);

  // Refs for smooth coordinate interpolation
  const prevCoordsRef = useRef<Coords | null>(null);
  const animProgressRef = useRef(new Animated.Value(0)).current;
  const lastInteractionRef = useRef<number>(0);

  // ── Start/stop location watching based on online status ─────────────────

  useEffect(() => {
    if (isOnline) {
      startWatchingLocation();
    } else {
      stopWatchingLocation();
    }

    return () => {
      stopWatchingLocation();
    };
  }, [isOnline]);

  const startWatchingLocation = async () => {
    try {
      // Get initial position immediately
      const current = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const coords = {
        latitude: current.coords.latitude,
        longitude: current.coords.longitude,
      };
      setCurrentCoords(coords);
      setDisplayCoords(coords);
      prevCoordsRef.current = coords;
      onLocationUpdate?.(coords);

      // Center map on initial position
      if (mapRef.current) {
        mapRef.current.animateToRegion(
          {
            ...coords,
            latitudeDelta: 0.008,
            longitudeDelta: 0.008,
          },
          600
        );
      }

      // Start continuous watching
      locationSubscription.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.Balanced,
          timeInterval: 2000, // Update every 2 seconds
          distanceInterval: 5, // Or every 5 meters
        },
        (location) => {
          const newCoords = {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          };
          handleNewCoords(newCoords);
        }
      );
    } catch (error) {
      console.warn('Location watch error:', error);
    }
  };

  const stopWatchingLocation = () => {
    if (locationSubscription.current) {
      locationSubscription.current.remove();
      locationSubscription.current = null;
    }
  };

  // ── Smooth Coordinate Interpolation ─────────────────────────────────────

  const handleNewCoords = useCallback((newCoords: Coords) => {
    const prev = prevCoordsRef.current;

    if (prev) {
      // Calculate bearing from previous to new position
      const dist = Math.abs(prev.latitude - newCoords.latitude) +
                   Math.abs(prev.longitude - newCoords.longitude);

      // Only update bearing if moved a meaningful distance
      if (dist > 0.00005) {
        const newBearing = calculateBearing(prev, newCoords);
        setBearing(newBearing);
      }

      // Animate from previous coords to new coords
      animProgressRef.setValue(0);
      const fromLat = prev.latitude;
      const fromLng = prev.longitude;
      const toLat = newCoords.latitude;
      const toLng = newCoords.longitude;

      const listenerId = animProgressRef.addListener(({ value }) => {
        const interpLat = fromLat + (toLat - fromLat) * value;
        const interpLng = fromLng + (toLng - fromLng) * value;
        setDisplayCoords({ latitude: interpLat, longitude: interpLng });
      });

      Animated.timing(animProgressRef, {
        toValue: 1,
        duration: 900,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: false,
      }).start(() => {
        animProgressRef.removeListener(listenerId);
        setDisplayCoords(newCoords);
      });
    } else {
      setDisplayCoords(newCoords);
    }

    prevCoordsRef.current = newCoords;
    setCurrentCoords(newCoords);
    onLocationUpdate?.(newCoords);
  }, [onLocationUpdate, animProgressRef]);

  // ── Smart Camera Follow ─────────────────────────────────────────────────

  useEffect(() => {
    if (displayCoords && mapRef.current && mapReady && !activeOrder && !incomingOrder) {
      const timeSinceInteraction = Date.now() - lastInteractionRef.current;
      // Only auto-follow if user hasn't touched the map in the last 5 seconds
      if (timeSinceInteraction > 5000) {
        mapRef.current.animateToRegion(
          {
            ...displayCoords,
            latitudeDelta: 0.008,
            longitudeDelta: 0.008,
          },
          500
        );
      }
    }
  }, [displayCoords, mapReady, activeOrder, incomingOrder]);

  const handleMapPanDrag = useCallback(() => {
    lastInteractionRef.current = Date.now();
  }, []);

  // ── Render ─────────────────────────────────────────────────────────────

  const waitingPulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(waitingPulseAnim, { toValue: 1.5, duration: 1000, useNativeDriver: true }),
        Animated.timing(waitingPulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const initialRegion = currentCoords
    ? {
        ...currentCoords,
        latitudeDelta: 0.008,
        longitudeDelta: 0.008,
      }
    : {
        // Default: Pune center
        latitude: 18.5204,
        longitude: 73.8567,
        latitudeDelta: 0.008,
        longitudeDelta: 0.008,
      };

  const getDestination = () => {
    if (incomingOrder) {
      // Always show path to restaurant for new incoming orders
      return { latitude: incomingOrder.restaurant.latitude, longitude: incomingOrder.restaurant.longitude };
    }
    if (!activeOrder) return null;
    if (activeOrder.currentStep === 'heading_to_restaurant' || activeOrder.currentStep === 'picking_up' || activeOrder.currentStep === 'reached_restaurant') {
      return { latitude: activeOrder.restaurant.latitude, longitude: activeOrder.restaurant.longitude };
    }
    return { latitude: activeOrder.customer.latitude, longitude: activeOrder.customer.longitude };
  };

  const getRouteOrigin = () => {
    if (incomingOrder) return currentCoords;
    if (activeOrder && (activeOrder.currentStep === 'heading_to_customer' || activeOrder.currentStep === 'reached_customer' || activeOrder.currentStep === 'completing')) {
      return { latitude: activeOrder.restaurant.latitude, longitude: activeOrder.restaurant.longitude };
    }
    return currentCoords;
  };

  const destination = getDestination();
  const routeOrigin = getRouteOrigin();

  // Auto-fit coordinates when destination changes
  useEffect(() => {
    if (mapReady && mapRef.current && routeOrigin && destination) {
       mapRef.current.fitToCoordinates([routeOrigin, destination], {
         edgePadding: { top: 100, right: 50, bottom: 300, left: 50 },
         animated: true,
       });
    }
  }, [destination, routeOrigin, mapReady]);

  // Whether to show the pulse ring (online + no active order)
  const showPulse = isOnline && !activeOrder && !incomingOrder;

  return (
    <View style={styles.container}>
      {/* Map */}
      <View style={styles.mapWrapper}>
        <MapView
          ref={mapRef}
          style={styles.map}
          // TODO: Add provider={PROVIDER_GOOGLE} when using a development build

          initialRegion={initialRegion}
          customMapStyle={DARK_MAP_STYLE}
          showsUserLocation={false}
          showsMyLocationButton={false}
          showsCompass={false}
          showsScale={false}
          zoomControlEnabled={false}
          toolbarEnabled={false}
          rotateEnabled={false}
          onMapReady={() => setMapReady(true)}
          onPanDrag={handleMapPanDrag}
        >
          {/* Partner Avatar Marker */}
          {displayCoords && (
            <Marker
              coordinate={displayCoords}
              anchor={{ x: 0.5, y: 0.9 }}
              tracksViewChanges={true}
              title="You"
            >
              <AvatarMarker
                showPulse={showPulse}
                bearing={bearing}
                onImageLoad={() => setAvatarLoaded(true)}
              />
            </Marker>
          )}

          {/* Show incoming order path and restaurant */}
          {incomingOrder && (
            <>
              {routeOrigin && destination && (
                <MapViewDirections
                  key={`incoming-${routeOrigin.latitude}-${destination.latitude}`}
                  origin={routeOrigin}
                  destination={destination}
                  apikey={GOOGLE_MAPS_APIKEY}
                  strokeWidth={4}
                  strokeColor={BRAND.orange}
                  optimizeWaypoints={true}
                />
              )}
              <Marker
                coordinate={{ latitude: incomingOrder.restaurant.latitude, longitude: incomingOrder.restaurant.longitude }}
                title={incomingOrder.restaurant.name}
              >
                <View style={styles.destMarker}>
                  <Ionicons name="restaurant" size={16} color="#fff" />
                </View>
              </Marker>
            </>
          )}

          {activeOrder && (
            <>
              {/* Directions Path */}
              {routeOrigin && destination && (
                <MapViewDirections
                  key={`active-${routeOrigin.latitude}-${destination.latitude}`}
                  origin={routeOrigin}
                  destination={destination}
                  apikey={GOOGLE_MAPS_APIKEY}
                  strokeWidth={4}
                  strokeColor={BRAND.orange}
                  optimizeWaypoints={true}
                />
              )}

              {/* Restaurant Marker - Visible in steps 1 and 2 */}
              {(activeOrder.currentStep === 'heading_to_restaurant' || activeOrder.currentStep === 'picking_up' || activeOrder.currentStep === 'reached_restaurant') && (
                <Marker
                  coordinate={{ latitude: activeOrder.restaurant.latitude, longitude: activeOrder.restaurant.longitude }}
                  title={activeOrder.restaurant.name}
                  identifier="restaurant"
                >
                   <View style={styles.destMarker}>
                     <Ionicons name="restaurant" size={16} color="#fff" />
                   </View>
                </Marker>
              )}

              {/* Customer Marker - Visible in step 3 */}
              {(activeOrder.currentStep === 'heading_to_customer' || activeOrder.currentStep === 'reached_customer' || activeOrder.currentStep === 'completing') && (
                <Marker
                  coordinate={{ latitude: activeOrder.customer.latitude, longitude: activeOrder.customer.longitude }}
                  title={activeOrder.customer.name}
                  identifier="customer"
                >
                   <View style={[styles.destMarker, { backgroundColor: BRAND.green }]}>
                     <Ionicons name="person" size={16} color="#fff" />
                   </View>
                </Marker>
              )}
            </>
          )}
        </MapView>
      </View>

      {/* Floating Waiting Badge - Hide when delivery is active */}
      {!activeOrder && !incomingOrder && (
        <View style={styles.floatingBadge}>
          <Animated.View style={[styles.waitingDot, { transform: [{ scale: waitingPulseAnim }] }]} />
          <Text style={styles.waitingText}>Looking for orders nearby</Text>
          <AnimatedEllipsis />
        </View>
      )}
    </View>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden',
    backgroundColor: '#1d2c4d',
  },
  mapWrapper: {
    flex: 1,
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  floatingBadge: {
    position: 'absolute',
    bottom: 20,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    backgroundColor: '#fff',
    borderRadius: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 15,
    elevation: 8,
  },
  waitingDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: BRAND.orange,
    marginRight: 10,
  },
  waitingText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
  },
  destMarker: {
    backgroundColor: BRAND.orange,
    padding: 8,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
});

export default PartnerLocationMap;
