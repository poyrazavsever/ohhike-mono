import { describe, expect, it } from "vitest";

import {
  activityFormSchema,
  formValuesToActivityRequest,
  getDefaultActivityFormValues,
} from "./activity-form-schema";

describe("activity form schema", () => {
  it("converts form units and timezone-local input into the activity contract", () => {
    const request = formValuesToActivityRequest(
      {
        customKind: "",
        distanceKilometers: 2.4,
        durationMinutes: 30,
        kind: "walk",
        note: "Sabah",
        startedAtLocal: "2026-08-11T10:30",
      },
      "Europe/Istanbul",
    );

    expect(request).toMatchObject({
      distanceMeters: 2400,
      durationSeconds: 1800,
      kind: "walk",
      note: "Sabah",
      startedAt: "2026-08-11T07:30:00.000Z",
    });
  });

  it("requires a custom label only for custom activities", () => {
    expect(
      activityFormSchema.safeParse({
        customKind: "",
        distanceKilometers: "",
        durationMinutes: 20,
        kind: "custom",
        note: "",
        startedAtLocal: "2026-08-11T10:30",
      }).success,
    ).toBe(false);

    expect(getDefaultActivityFormValues("UTC")).toMatchObject({
      distanceKilometers: "",
      durationMinutes: 30,
      kind: "walk",
    });
  });
});
