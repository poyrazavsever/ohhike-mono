import { z } from "zod";

export const loginFormSchema = z.object({
  email: z.string().trim().min(1, "E-posta adresinizi girin.").email("Geçerli bir e-posta girin."),
  password: z.string().min(1, "Parolanızı girin."),
});

export const signUpFormSchema = z
  .object({
    email: z
      .string()
      .trim()
      .min(1, "E-posta adresinizi girin.")
      .email("Geçerli bir e-posta girin."),
    name: z.string().trim().min(2, "Ad en az 2 karakter olmalı.").max(80),
    password: z.string().min(8, "Parola en az 8 karakter olmalı.").max(128),
    passwordConfirmation: z.string().min(1, "Parolanızı tekrar girin."),
  })
  .refine((values) => values.password === values.passwordConfirmation, {
    message: "Parolalar eşleşmiyor.",
    path: ["passwordConfirmation"],
  });

export type LoginFormValues = z.infer<typeof loginFormSchema>;
export type SignUpFormValues = z.infer<typeof signUpFormSchema>;
