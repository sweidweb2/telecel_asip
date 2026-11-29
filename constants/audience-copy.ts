import type { Locale } from "@/constants/locales";
import type { AudienceRole } from "@/lib/audience/audience-storage";

export type AudienceCopy = {
  modalTitle: string;
  modalDescription: string;
  founder: { label: string; description: string };
  investor: { label: string; description: string };
  skipLabel: string;
  closeLabel: string;
  /** Footer control. */
  viewingAs: string;
  roleNames: Record<AudienceRole, string>;
  switchLabel: string;
  chooseLabel: string;
  /** Register Interest form tabs. */
  formTabsLabel: string;
};

const COPY: Record<Locale, AudienceCopy> = {
  en: {
    modalTitle: "Welcome to ASIP",
    modalDescription:
      "Tell us who you are and we will put the most relevant parts of the site first. You can change this at any time.",
    founder: {
      label: "I’m a Founder",
      description: "Programme, AI Next Cohort and how to register interest.",
    },
    investor: {
      label: "I’m an Investor",
      description: "Portfolio, sectors, markets and current activity.",
    },
    skipLabel: "Just browsing",
    closeLabel: "Close",
    viewingAs: "Viewing as",
    roleNames: { founder: "Founder", investor: "Investor" },
    switchLabel: "Switch",
    chooseLabel: "Founder or investor? Choose your view",
    formTabsLabel: "I am registering as",
  },
  fr: {
    modalTitle: "Bienvenue sur ASIP",
    modalDescription:
      "Dites-nous qui vous êtes et nous mettrons en avant les parties du site les plus utiles pour vous. Vous pouvez changer à tout moment.",
    founder: {
      label: "Je suis fondateur",
      description:
        "Programme, cohorte IA Next et comment manifester votre intérêt.",
    },
    investor: {
      label: "Je suis investisseur",
      description: "Portefeuille, secteurs, marchés et activité en cours.",
    },
    skipLabel: "Je visite simplement",
    closeLabel: "Fermer",
    viewingAs: "Vue",
    roleNames: { founder: "Fondateur", investor: "Investisseur" },
    switchLabel: "Changer",
    chooseLabel: "Fondateur ou investisseur ? Choisissez votre vue",
    formTabsLabel: "Je m’inscris en tant que",
  },
};

export function audienceCopyFor(locale: Locale): AudienceCopy {
  return COPY[locale];
}
