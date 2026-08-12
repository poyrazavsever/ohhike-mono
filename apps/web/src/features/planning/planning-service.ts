import {
  planItemResponseSchema,
  weekResponseSchema,
  type CompletePlanItemRequest,
  type CreatePlanItemRequest,
  type MovePlanItemRequest,
  type PlanItem,
  type UpdatePlanItemRequest,
  type Week,
} from "@ohhike/contracts";

import { apiClient, type ApiClient, type RequestOptions } from "@/shared/api/client";

export const planningQueryKeys = {
  all: ["planning"] as const,
  week: (weekStart: string) => [...planningQueryKeys.all, "week", weekStart] as const,
};

export function createPlanningService(client: ApiClient) {
  return {
    async complete(
      planItemId: string,
      input: CompletePlanItemRequest,
      options?: RequestOptions,
    ): Promise<PlanItem> {
      return (
        await client.patch(
          `/plan-items/${planItemId}/complete`,
          input,
          planItemResponseSchema,
          options,
        )
      ).data;
    },

    async create(input: CreatePlanItemRequest, options?: RequestOptions): Promise<PlanItem> {
      return (await client.post("/plan-items", input, planItemResponseSchema, options)).data;
    },

    async delete(planItemId: string, options?: RequestOptions): Promise<void> {
      await client.delete(`/plan-items/${planItemId}`, options);
    },

    async getWeek(weekStart: string, options?: RequestOptions): Promise<Week> {
      return (await client.get(`/weeks/${weekStart}`, weekResponseSchema, options)).data;
    },

    async move(
      planItemId: string,
      input: MovePlanItemRequest,
      options?: RequestOptions,
    ): Promise<PlanItem> {
      return (
        await client.patch(`/plan-items/${planItemId}/move`, input, planItemResponseSchema, options)
      ).data;
    },

    async update(
      planItemId: string,
      input: UpdatePlanItemRequest,
      options?: RequestOptions,
    ): Promise<PlanItem> {
      return (
        await client.patch(`/plan-items/${planItemId}`, input, planItemResponseSchema, options)
      ).data;
    },
  };
}

const planningService = createPlanningService(apiClient);

export const completePlanItem = planningService.complete;
export const createPlanItem = planningService.create;
export const deletePlanItem = planningService.delete;
export const getWeek = planningService.getWeek;
export const movePlanItem = planningService.move;
export const updatePlanItem = planningService.update;
