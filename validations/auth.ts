import { z } from "zod";

import { DEFAULT_LOCALE, type Locale } from "@/constants/locales";

/**
 * Staff sign-in only. There is no public signup: admins create admin/editor
 * accounts from the Users panel, and visitors use intake forms without login.
 */
type AuthValidationMessages = {
  invalidEmail: string;
  passwordRequired: string;
};

const VALIDATION_MESSAGES: Record<Locale, AuthValidationMessages> = {
  en: {
    invalidEmail: "Enter a valid email address",
    passwordRequired: "Password is required",
  },
  fr: {
    invalidEmail: "Entrez une adresse e-mail valide",
    passwordRequired: "Le mot de passe est requis",
  },
};

/** Coerce missing RHF/server fields so Zod never throws the raw "expected string" message. */
function requiredString(message: string) {
  return z.preprocess(
    (value) => (value == null ? "" : value),
    z.string(message),
  );
}

export function loginSchemaFor(locale: Locale = DEFAULT_LOCALE) {
  const messages = VALIDATION_MESSAGES[locale];

  return z.object({
    email: requiredString(messages.invalidEmail)
      .pipe(z.string().trim().toLowerCase())
      .pipe(z.email(messages.invalidEmail)),
    password: requiredString(messages.passwordRequired).pipe(
      z.string().min(1, messages.passwordRequired),
    ),
  });
}

/** Default English schema for shared typing and unit tests. */
export const loginSchema = loginSchemaFor(DEFAULT_LOCALE);

export type LoginInput = z.infer<typeof loginSchema>;
