import { z } from "zod";

export const PASSWORD_MIN_LENGTH = 8;

export const VALIDATION_MESSAGES = {
  emailInvalid: "Email inválido",
  nameRequired: "Nome obrigatório",
  passwordMin: `Senha deve ter ao menos ${PASSWORD_MIN_LENGTH} caracteres`,
  passwordConfirm: "Confirme a senha",
  passwordsMismatch: "Senhas não conferem",
  tokenRequired: "Token é obrigatório",
} as const;

export const emailField = z.string().email(VALIDATION_MESSAGES.emailInvalid);

export const passwordField = z
  .string()
  .min(PASSWORD_MIN_LENGTH, VALIDATION_MESSAGES.passwordMin);

/**
 * Política de senha do Cognito (fonte única): usada pelo Zod e pelo checklist
 * visual (PasswordChecklist), para os dois nunca divergirem.
 */
export const PASSWORD_RULES = [
  {
    id: "length",
    label: `Pelo menos ${PASSWORD_MIN_LENGTH} caracteres`,
    message: VALIDATION_MESSAGES.passwordMin,
    test: (value: string) => value.length >= PASSWORD_MIN_LENGTH,
  },
  {
    id: "upper",
    label: "Pelo menos 1 letra maiúscula",
    message: "Deve conter ao menos uma letra maiúscula",
    test: (value: string) => /[A-Z]/.test(value),
  },
  {
    id: "lower",
    label: "Pelo menos 1 letra minúscula",
    message: "Deve conter ao menos uma letra minúscula",
    test: (value: string) => /[a-z]/.test(value),
  },
  {
    id: "number",
    label: "Pelo menos 1 número",
    message: "Deve conter ao menos um número",
    test: (value: string) => /\d/.test(value),
  },
  {
    id: "special",
    label: "Pelo menos 1 caractere especial (@, !, #…)",
    message: "Deve conter ao menos um caractere especial (@, !, #…)",
    test: (value: string) => /[^A-Za-z0-9]/.test(value),
  },
] as const;

export const strongPasswordField = PASSWORD_RULES.reduce<z.ZodString>(
  (schema, rule) => schema.refine(rule.test, rule.message),
  z.string(),
);

export const PASSWORD_STRONG_LENGTH = 12;

export type PasswordStrength = "empty" | "weak" | "medium" | "strong";

/**
 * Força ≠ validade: a validade é o checklist (política do Cognito).
 * Fraca: <3 requisitos · Média: 3–4 requisitos, ou todos mas curta ·
 * Forte: todos os requisitos e ao menos PASSWORD_STRONG_LENGTH caracteres.
 */
export const getPasswordStrength = (password: string): PasswordStrength => {
  if (!password) return "empty";
  const passed = PASSWORD_RULES.filter((rule) => rule.test(password)).length;
  if (passed < 3) return "weak";
  const allPassed = passed === PASSWORD_RULES.length;
  return allPassed && password.length >= PASSWORD_STRONG_LENGTH
    ? "strong"
    : "medium";
};

export const nameField = z.string().min(2, VALIDATION_MESSAGES.nameRequired);
