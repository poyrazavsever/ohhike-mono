import {
  activityListResponseSchema,
  activityResponseSchema,
  todayViewResponseSchema,
  type Activity,
  type CreateActivityRequest,
  type TodayView,
  type UpdateActivityRequest,
} from "@ohhike/contracts";

import { apiClient, type ApiClient, type RequestOptions } from "@/shared/api/client";

export const activityQueryKeys = {
  all: ["activity"] as const,
  list: (from: string, to: string) => [...activityQueryKeys.all, "list", from, to] as const,
  today: (date: string) => [...activityQueryKeys.all, "today", date] as const,
};

export function createActivityService(client: ApiClient) {
  return {
    async create(input: CreateActivityRequest, options?: RequestOptions): Promise<Activity> {
      return (await client.post("/activities", input, activityResponseSchema, options)).data;
    },

    async delete(activityId: string, options?: RequestOptions): Promise<void> {
      await client.delete(`/activities/${activityId}`, options);
    },

    async get(activityId: string, options?: RequestOptions): Promise<Activity> {
      return (await client.get(`/activities/${activityId}`, activityResponseSchema, options)).data;
    },

    async list(from: string, to: string, options?: RequestOptions): Promise<Activity[]> {
      const params = new URLSearchParams({ from, to });
      return (await client.get(`/activities?${params}`, activityListResponseSchema, options)).data
        .items;
    },

    async today(date: string, options?: RequestOptions): Promise<TodayView> {
      const params = new URLSearchParams({ date });
      return (await client.get(`/today?${params}`, todayViewResponseSchema, options)).data;
    },

    async update(
      activityId: string,
      input: UpdateActivityRequest,
      options?: RequestOptions,
    ): Promise<Activity> {
      return (
        await client.patch(`/activities/${activityId}`, input, activityResponseSchema, options)
      ).data;
    },
  };
}

const activityService = createActivityService(apiClient);

export const createActivity = activityService.create;
export const deleteActivity = activityService.delete;
export const getActivity = activityService.get;
export const listActivities = activityService.list;
export const getToday = activityService.today;
export const updateActivity = activityService.update;
