import { apiClient } from '../client';
import { API_ENDPOINTS } from '../endpoints';
import type { ApiResponse } from '@/types/api.types';
import type { EmergencyMedia } from '@/types/emergency.types';

export interface UploadUrlResponse {
  uploadUrl: string;
  mediaId: string;
  publicUrl: string;
}

export interface MediaUploadPayload {
  uri: string;
  type: 'image' | 'video' | 'audio';
  mimeType: string;
  filename: string;
  incidentId?: string;
}

export const MediaService = {
  getUploadUrl: async (payload: {
    type: string;
    mimeType: string;
    filename: string;
  }): Promise<UploadUrlResponse> => {
    const response = await apiClient.post<ApiResponse<UploadUrlResponse>>(
      API_ENDPOINTS.MEDIA.UPLOAD_URL,
      payload,
    );
    return response.data.data;
  },

  uploadMedia: async (payload: MediaUploadPayload): Promise<EmergencyMedia> => {
    const formData = new FormData();
    formData.append('file', {
      uri: payload.uri,
      type: payload.mimeType,
      name: payload.filename,
    } as unknown as Blob);
    formData.append('type', payload.type);
    if (payload.incidentId) {
      formData.append('incidentId', payload.incidentId);
    }

    const response = await apiClient.post<ApiResponse<EmergencyMedia>>(
      API_ENDPOINTS.MEDIA.UPLOAD,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    );
    return response.data.data;
  },

  deleteMedia: async (id: string): Promise<void> => {
    await apiClient.delete(API_ENDPOINTS.MEDIA.DELETE(id));
  },
};
