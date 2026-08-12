import { describe, expect, it } from "vitest";

import { loginFormSchema, signUpFormSchema } from "./auth-form-schema";

describe("auth form validation", () => {
  it("keeps email and password errors attached to their fields", () => {
    const result = loginFormSchema.safeParse({ email: "not-an-email", password: "" });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.email).toBeDefined();
      expect(result.error.flatten().fieldErrors.password).toBeDefined();
    }
  });

  it("rejects a short or mismatched signup password", () => {
    const result = signUpFormSchema.safeParse({
      email: "user@ohhike.local",
      name: "User",
      password: "short",
      passwordConfirmation: "different",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.password).toBeDefined();
      expect(result.error.flatten().fieldErrors.passwordConfirmation).toBeDefined();
    }
  });
});
