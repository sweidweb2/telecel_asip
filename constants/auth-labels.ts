import type { Locale } from "@/constants/locales";

export type PasswordVisibilityLabels = {
  showPassword: string;
  hidePassword: string;
};

const PASSWORD_VISIBILITY: Record<Locale, PasswordVisibilityLabels> = {
  en: {
    showPassword: "Show password",
    hidePassword: "Hide password",
  },
  fr: {
    showPassword: "Afficher le mot de passe",
    hidePassword: "Masquer le mot de passe",
  },
};

/**
 * Staff-only sign-in (admin + editor). Visitors never need an account:
 * Register Interest, Apply and investor forms are public.
 */
export type LoginLabels = {
  title: string;
  description: string;
  emailLabel: string;
  emailPlaceholder: string;
  passwordLabel: string;
  passwordPlaceholder: string;
  showPassword: string;
  hidePassword: string;
  forgotPasswordLink: string;
  forgotPasswordTitle: string;
  forgotPasswordBody: string;
  forgotPasswordEmailLabel: string;
  forgotPasswordClose: string;
  submitLabel: string;
  submittingLabel: string;
  /** Short line under the form: staff-only sign-in, no public accounts. */
  staffOnlyNote: string;
  successToast: string;
};

export type AuthActionMessages = {
  invalidCredentials: string;
  emailExists: string;
  weakPassword: string;
  emailNotConfirmed: string;
  rateLimited: string;
  genericError: string;
  invalidLoginDetails: string;
  /** Valid credentials, but the account is not admin or editor. */
  staffOnly: string;
  signedIn: string;
};

const LOGIN: Record<Locale, LoginLabels> = {
  en: {
    title: "Staff login",
    description: "ASIP team sign-in for the Editor and Admin panels.",
    emailLabel: "Email",
    emailPlaceholder: "you@example.com",
    passwordLabel: "Password",
    passwordPlaceholder: "Enter your password",
    ...PASSWORD_VISIBILITY.en,
    forgotPasswordLink: "Forgot password?",
    forgotPasswordTitle: "Reset password",
    forgotPasswordBody:
      "There is no self-serve password reset. Email the ASIP team and they will help you regain access.",
    forgotPasswordEmailLabel: "Contact email",
    forgotPasswordClose: "Close",
    submitLabel: "Sign in",
    submittingLabel: "Signing in…",
    staffOnlyNote:
      "Sign-in is for the ASIP team only. Founders and investors do not need an account.",
    successToast: "Signed in.",
  },
  fr: {
    title: "Connexion équipe",
    description: "Connexion de l’équipe ASIP aux espaces Éditeur et Admin.",
    emailLabel: "E-mail",
    emailPlaceholder: "vous@exemple.com",
    passwordLabel: "Mot de passe",
    passwordPlaceholder: "Entrez votre mot de passe",
    ...PASSWORD_VISIBILITY.fr,
    forgotPasswordLink: "Mot de passe oublié ?",
    forgotPasswordTitle: "Réinitialiser le mot de passe",
    forgotPasswordBody:
      "Il n’y a pas de réinitialisation en libre-service. Écrivez à l’équipe ASIP pour récupérer l’accès.",
    forgotPasswordEmailLabel: "E-mail de contact",
    forgotPasswordClose: "Fermer",
    submitLabel: "Se connecter",
    submittingLabel: "Connexion…",
    staffOnlyNote:
      "La connexion est réservée à l’équipe ASIP. Les fondateurs et investisseurs n’ont pas besoin de compte.",
    successToast: "Connecté.",
  },
};

const ACTION_MESSAGES: Record<Locale, AuthActionMessages> = {
  en: {
    invalidCredentials: "Invalid email or password.",
    emailExists: "An account with this email already exists.",
    weakPassword:
      "Password is too weak. Use at least 8 characters with a letter and a number.",
    emailNotConfirmed: "Confirm your email before signing in.",
    rateLimited: "Too many attempts. Please wait a moment and try again.",
    genericError: "Something went wrong. Please try again.",
    invalidLoginDetails: "Invalid login details.",
    staffOnly:
      "Sign-in is for the ASIP team only. You can register interest without an account.",
    signedIn: "Signed in.",
  },
  fr: {
    invalidCredentials: "E-mail ou mot de passe invalide.",
    emailExists: "Un compte avec cet e-mail existe déjà.",
    weakPassword:
      "Mot de passe trop faible. Utilisez au moins 8 caractères avec une lettre et un chiffre.",
    emailNotConfirmed: "Confirmez votre e-mail avant de vous connecter.",
    rateLimited: "Trop de tentatives. Patientez un instant puis réessayez.",
    genericError: "Une erreur s’est produite. Réessayez.",
    invalidLoginDetails: "Informations de connexion invalides.",
    staffOnly:
      "La connexion est réservée à l’équipe ASIP. Vous pouvez manifester votre intérêt sans compte.",
    signedIn: "Connecté.",
  },
};

export function loginLabelsFor(locale: Locale): LoginLabels {
  return LOGIN[locale];
}

export function authActionMessagesFor(locale: Locale): AuthActionMessages {
  return ACTION_MESSAGES[locale];
}
