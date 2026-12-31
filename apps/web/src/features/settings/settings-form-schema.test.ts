import { describe, expect, it } from "vitest";

import { getSupportedTimezones, settingsFormSchema } from "./settings-form-schema";

describe("settings form schema", () => {
  it("accepts supported theme and IANA timezone values", () => {
    expect(settingsFormSchema.parse({ theme: "dark", timezone: "Europe/Istanbul" })).toEqual({
      theme: "dark",
      timezone: "Europe/Istanbul",
    });
  });

  it("rejects unknown timezone values and keeps current timezone selectable", () => {
    expect(
      settingsFormSchema.safeParse({ theme: "system", timezone: "Mars/Olympus" }).success,
    ).toBe(false);
    expect(getSupportedTimezones("Europe/Istanbul")).toContain("Europe/Istanbul");
    expect(getSupportedTimezones("UTC")).toContain("UTC");
  });
});
