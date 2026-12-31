import { describe, expect, it } from "vitest";

import {
  formValuesToPlanItemRequest,
  getDefaultPlanItemFormValues,
  planItemFormSchema,
} from "./planning-form-schema";

describe("plan item form schema", () => {
  it("normalizes optional target and keeps the local-date contract", () => {
    const request = formValuesToPlanItemRequest({
      category: "activity",
      localDate: "2026-08-11",
      target: "  30 dakika  ",
      title: "  Yürüyüş  ",
    });

    expect(request).toEqual({
      category: "activity",
      localDate: "2026-08-11",
      target: "30 dakika",
      title: "Yürüyüş",
    });
  });

  it("requires title and defaults to an activity plan", () => {
    expect(
      planItemFormSchema.safeParse({
        category: "general",
        localDate: "2026-08-11",
        title: "",
      }).success,
    ).toBe(false);

    expect(getDefaultPlanItemFormValues("2026-08-11")).toMatchObject({
      category: "activity",
      localDate: "2026-08-11",
    });
  });
});
