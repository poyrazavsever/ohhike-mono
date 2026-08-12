import { createManagedUserRequestSchema } from "@ohhike/contracts";
import { z } from "zod";

export const managedUserFormSchema = createManagedUserRequestSchema
  .extend({
    passwordConfirmation: z.string().min(1, "Parolayı tekrar girin."),
  })
  .refine((values) => values.password === values.passwordConfirmation, {
    message: "Parolalar eşleşmiyor.",
    path: ["passwordConfirmation"],
  });

export type ManagedUserFormValues = z.infer<typeof managedUserFormSchema>;
