import { apiClient } from '../client';
import { API_ENDPOINTS } from '../endpoints';
import type { ApiResponse } from '@/types/api.types';
import type { GeoCoordinate } from '@/types/emergency.types';

export interface GeocodeResult {
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode?: string;
  formattedAddress: string;
}

export const LocationService = {
  reverseGeocode: async (coordinate: GeoCoordinate): Promise<GeocodeResult> => {
    const response = await apiClient.get<ApiResponse<GeocodeResult>>(
      API_ENDPOINTS.LOCATION.REVERSE_GEOCODE,
      { params: { lat: coordinate.latitude, lng: coordinate.longitude } },
    );
    return response.data.data;
  },

  broadcastLocation: async (location: GeoCoordinate, incidentId?: string): Promise<void> => {
    await apiClient.post(API_ENDPOINTS.LOCATION.BROADCAST, {
      location,
      incidentId,
      timestamp: new Date().toISOString(),
    });
  },
};
