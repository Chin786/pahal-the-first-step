import type { GeoCoordinate } from '@/types/emergency.types';

const EARTH_RADIUS_KM = 6371;

export function haversineDistance(coord1: GeoCoordinate, coord2: GeoCoordinate): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;

  const dLat = toRad(coord2.latitude - coord1.latitude);
  const dLon = toRad(coord2.longitude - coord1.longitude);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(coord1.latitude)) *
      Math.cos(toRad(coord2.latitude)) *
      Math.sin(dLon / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c * 1000; // Return in meters
}

export function getBoundingBox(
  center: GeoCoordinate,
  radiusKm: number,
): { minLat: number; maxLat: number; minLng: number; maxLng: number } {
  const latDelta = radiusKm / 111.32;
  const lngDelta = radiusKm / (111.32 * Math.cos((center.latitude * Math.PI) / 180));

  return {
    minLat: center.latitude - latDelta,
    maxLat: center.latitude + latDelta,
    minLng: center.longitude - lngDelta,
    maxLng: center.longitude + lngDelta,
  };
}

export function isWithinRadius(
  center: GeoCoordinate,
  point: GeoCoordinate,
  radiusKm: number,
): boolean {
  return haversineDistance(center, point) <= radiusKm * 1000;
}

export function coordinatesToRegion(
  coordinate: GeoCoordinate,
  latitudeDeltaDeg = 0.05,
  longitudeDeltaDeg = 0.05,
) {
  return {
    latitude: coordinate.latitude,
    longitude: coordinate.longitude,
    latitudeDelta: latitudeDeltaDeg,
    longitudeDelta: longitudeDeltaDeg,
  };
}
