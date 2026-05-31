import { z } from 'zod';

export const sosSchema = z.object({
  type: z.enum(['medical', 'fire', 'flood', 'earthquake', 'accident', 'violence', 'missing_person', 'infrastructure', 'other']),
  severity: z.enum(['critical', 'high', 'medium', 'low']),
  description: z.string().max(500, 'Description must be under 500 characters').optional(),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});

export type SOSFormData = z.infer<typeof sosSchema>;

export const incidentFilterSchema = z.object({
  status: z.array(z.enum(['pending', 'dispatched', 'en_route', 'on_site', 'resolved', 'cancelled', 'escalated'])).optional(),
  type: z.array(z.enum(['medical', 'fire', 'flood', 'earthquake', 'accident', 'violence', 'missing_person', 'infrastructure', 'other'])).optional(),
  severity: z.array(z.enum(['critical', 'high', 'medium', 'low'])).optional(),
  nearMe: z.boolean().optional(),
  radiusKm: z.number().min(1).max(100).optional(),
});
