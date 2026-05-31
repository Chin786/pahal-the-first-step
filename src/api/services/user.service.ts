import { apiClient } from '../client';
import { API_ENDPOINTS } from '../endpoints';
import type { ApiResponse, PaginatedResponse, QueryOptions } from '@/types/api.types';
import type { UserProfile, NotificationPreferences } from '@/types/user.types';
import type { User } from '@/types/auth.types';

export const UserService = {
  getUserProfile: async (userId: string): Promise<UserProfile> => {
    const response = await apiClient.get<ApiResponse<UserProfile>>(
      API_ENDPOINTS.USERS.PROFILE(userId),
    );
    return response.data.data;
  },

  updateProfile: async (userId: string, updates: Partial<User>): Promise<User> => {
    const response = await apiClient.patch<ApiResponse<User>>(
      API_ENDPOINTS.USERS.BY_ID(userId),
      updates,
    );
    return response.data.data;
  },

  uploadAvatar: async (userId: string, imageUri: string): Promise<User> => {
    const formData = new FormData();
    formData.append('avatar', {
      uri: imageUri,
      type: 'image/jpeg',
      name: 'avatar.jpg',
    } as unknown as Blob);

    const response = await apiClient.post<ApiResponse<User>>(
      API_ENDPOINTS.USERS.AVATAR(userId),
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    );
    return response.data.data;
  },

  getNotificationPreferences: async (userId: string): Promise<NotificationPreferences> => {
    const response = await apiClient.get<ApiResponse<NotificationPreferences>>(
      API_ENDPOINTS.USERS.NOTIFICATION_PREFERENCES(userId),
    );
    return response.data.data;
  },

  updateNotificationPreferences: async (
    userId: string,
    preferences: Partial<NotificationPreferences>,
  ): Promise<NotificationPreferences> => {
    const response = await apiClient.patch<ApiResponse<NotificationPreferences>>(
      API_ENDPOINTS.USERS.NOTIFICATION_PREFERENCES(userId),
      preferences,
    );
    return response.data.data;
  },

  getUsers: async (options?: QueryOptions): Promise<PaginatedResponse<User>> => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<User>>>(
      API_ENDPOINTS.USERS.BASE,
      { params: options },
    );
    return response.data.data;
  },
};
