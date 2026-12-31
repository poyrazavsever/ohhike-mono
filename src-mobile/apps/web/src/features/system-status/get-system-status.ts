import {
  OHHIKE_WEB_CLIENT_VERSION,
  systemCompatibilityResponseSchema,
  systemHealthResponseSchema,
  systemReadinessResponseSchema,
  type SystemCompatibility,
  type SystemHealth,
  type SystemReadiness,
} from "@ohhike/contracts";

import { apiClient, type ApiClient } from "@/shared/api/client";

export interface SystemStatusSnapshot {
  compatibility: SystemCompatibility;
  health: SystemHealth;
  readiness: SystemReadiness;
}

export async function getSystemStatus(
  client: ApiClient = apiClient,
): Promise<SystemStatusSnapshot> {
  const [health, readiness, compatibility] = await Promise.all([
    client.get("/system/health", systemHealthResponseSchema),
    client.get("/system/ready", systemReadinessResponseSchema, {
      acceptedStatuses: [200, 503],
    }),
    client.get(
      `/system/compatibility?client=web&clientVersion=${encodeURIComponent(OHHIKE_WEB_CLIENT_VERSION)}`,
      systemCompatibilityResponseSchema,
    ),
  ]);

  return {
    compatibility: compatibility.data,
    health: health.data,
    readiness: readiness.data,
  };
}
