import { managedUserFormSchema } from "./managed-user-form-schema";

describe("managed user form schema", () => {
  it("accepts a matching valid password", () => {
    expect(
      managedUserFormSchema.parse({
        email: "member@ohhike.local",
        name: "Ohhike Member",
        password: "movement-is-good-2026",
        passwordConfirmation: "movement-is-good-2026",
      }),
    ).toMatchObject({ email: "member@ohhike.local", name: "Ohhike Member" });
  });

  it("rejects mismatched passwords", () => {
    const result = managedUserFormSchema.safeParse({
      email: "member@ohhike.local",
      name: "Ohhike Member",
      password: "movement-is-good-2026",
      passwordConfirmation: "different-password",
    });

    expect(result.success).toBe(false);
    if (!result.success) expect(result.error.issues[0]?.path).toEqual(["passwordConfirmation"]);
  });
});
