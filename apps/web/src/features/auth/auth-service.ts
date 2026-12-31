import {
  authPolicyResponseSchema,
  meResponseSchema,
  userPreferencesResponseSchema,
  type AuthPolicy,
  type Me,
  type UpdateUserPreferencesRequest,
  type UserPreferences,
} from "@ohhike/contracts";

import {
  ApiClientError,
  apiClient,
  type ApiClient,
  type RequestOptions,
} from "@/shared/api/client";

export function createAuthService(client: ApiClient) {
  return {
    async getAuthPolicy(): Promise<AuthPolicy> {
      return (await client.get("/auth/policy", authPolicyResponseSchema)).data;
    },
    async getMe(options?: RequestOptions): Promise<Me | null> {
      try {
        return (await client.get("/me", meResponseSchema, options)).data;
      } catch (error) {
        if (error instanceof ApiClientError && error.kind === "http" && error.status === 401) {
          return null;
        }
        throw error;
      }
    },
    async updatePreferences(
      input: UpdateUserPreferencesRequest,
      options?: RequestOptions,
    ): Promise<UserPreferences> {
      return (await client.patch("/me/preferences", input, userPreferencesResponseSchema, options))
        .data;
    },
  };
}

const authService = createAuthService(apiClient);

export const getAuthPolicy = authService.getAuthPolicy;
export const getMe = authService.getMe;
export const updatePreferences = authService.updatePreferences;
