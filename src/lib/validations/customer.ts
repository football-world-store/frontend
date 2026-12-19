import { z } from "zod";

import { PASSWORD_RULES, VALIDATION_MESSAGES, nameField } from "./shared";

export const customerSchema = z
  .object({
    name: nameField,
    phone: z
      .string()
      .refine(
        (value) => /^\d{10,15}$/.test(value.replace(/\D/g, "")),
        "Informe DDD + número (10 a 15 dígitos, só números)",
      ),
    email: z
      .string()
      .email(VALIDATION_MESSAGES.emailInvalid)
      .or(z.literal("").transform(() => null))
      .nullable()
      .optional(),
    notes: z.string().optional(),
    birthDate: z.string().optional(),
    password: z.string().optional(),
    confirmPassword: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    // Senha é opcional; se preenchida, segue a política do Cognito.
    if (!data.password) return;

    if (!PASSWORD_RULES.every((rule) => rule.test(data.password ?? ""))) {
      ctx.addIssue({
        code: "custom",
        path: ["password"],
        message: "A senha não atende a todos os requisitos",
      });
    }
    if (data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: "custom",
        path: ["confirmPassword"],
        message: VALIDATION_MESSAGES.passwordsMismatch,
      });
    }
  });

export type CustomerFormValues = z.infer<typeof customerSchema>;
