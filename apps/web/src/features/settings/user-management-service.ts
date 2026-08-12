import {
  managedUserListResponseSchema,
  managedUserResponseSchema,
  type CreateManagedUserRequest,
  type ManagedUser,
} from "@ohhike/contracts";

import { apiClient } from "@/shared/api/client";

export const managedUsersQueryKey = ["settings", "users"] as const;

export async function listManagedUsers(): Promise<ManagedUser[]> {
  return (await apiClient.get("/users", managedUserListResponseSchema)).data;
}

export async function createManagedUser(input: CreateManagedUserRequest): Promise<ManagedUser> {
  return (await apiClient.post("/users", input, managedUserResponseSchema)).data;
}
