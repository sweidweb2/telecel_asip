import type { Locale } from "@/constants/locales";
import type { PublicPageSlug } from "@/constants/public-pages";

/**
 * Homepage copy. English uses American spelling (client revision Nov 2026).
 * French mirrors the same structure and meaning.
 */

type Cta = { slug: PublicPageSlug; hash?: string; label: string };

export type HomeV2Copy = {
  hero: {
    title: string;
    titleLines: string[];
    description: string;
    prompt: string;
    founder: { hash: string; label: string };
    investor: { hash: string; label: string };
    /** Alt text for the hero photo loop, same order as HOME_HERO_CONTINUUM. */
    continuumAlts: string[];
  };
  ai: {
    eyebrow: string;
    title: string;
    support: string;
    description: string;
    statusClosed: string;
    statusOpen: string;
    founderCta: Cta;
    investorCta: Cta;
    /** Short practical signals shown in the data panel. */
    signals: { id: string; label: string; detail: string }[];
    panelLabel: string;
  };
  /**
   * Module 03 proof strip (Text Pack v2 / Telecel ASIP Story 4). Values are
   * plain strings rendered on the server, so they never show 0. A metric that
   * is not cleared is removed from this list, never replaced with filler.
   */
  proof: { label: string; items: { id: string; value: string; label: string }[] };
  founder: {
    eyebrow: string;
    title: string;
    description: string;
    cta: Cta;
    steps: string[];
  };
  investor: {
    eyebrow: string;
    title: string;
    description: string;
    primaryCta: Cta;
    secondaryCta: Cta;
    /** Investor questions; each opens the matching block on Partners #investors. */
    questions: { label: string; hash: string }[];
    statLabels: { companies: string; markets: string; sectors: string };
  };
  stories: {
    eyebrow: string;
    title: string;
    description: string;
    cta: Cta;
  };
  impact: {
    eyebrow: string;
    title: string;
    description: string;
    cta: Cta;
  };
  map: {
    eyebrow: string;
    title: string;
    description: string;
    cta: Cta;
    legendPortfolio: string;
    legendOther: string;
    hint: string;
    exploreCountry: string;
    countriesLabel: string;
    schematic: string;
  };
  ecosystem: {
    eyebrow: string;
    title: string;
    description: string;
    cta: Cta;
    values: { id: string; title: string; description: string }[];
  };
  latest: {
    eyebrow: string;
    title: string;
    description: string;
    cta: Cta;
    empty: string;
  };
  closing: {
    eyebrow: string;
    title: string;
    description: string;
    investorCta: Cta;
  };
};

const en: HomeV2Copy = {
  hero: {
    title: "African founders. Real solutions. Impact that scales.",
    titleLines: ["African founders.", "Real solutions.", "Impact that [scales]."],
    description:
      "ASIP helps ambitious technology founders build stronger companies through practical expertise, market access and an ecosystem of investors, operators and partners focused on growth.",
    prompt: "Choose your route",
    founder: { hash: "founders", label: "I’m a Founder" },
    investor: { hash: "investors", label: "I’m an Investor" },
    continuumAlts: [
      "ASIP founder focused in conversation at a programme table",
      "ASIP founders listening during a programme pitch session",
      "ASIP founders collaborating at a programme working table",
      "ASIP mentor and founders in conversation at a programme event",
    ],
  },
  ai: {
    eyebrow: "2026 next chapter",
    title: "Building the AI Advantage",
    // Pack Module 02 has no support line; description is the pack sentence verbatim.
    support: "",
    description:
      "The next ASIP chapter focuses on founders applying AI to real business problems, using it to build better products, improve productivity and create measurable advantage in African markets.",
    statusClosed:
      "Applications are not currently open. Register your interest to receive confirmed eligibility, dates and application details when announced.",
    statusOpen:
      "Applications are open. If you are building a technology-led solution for African markets and the published cohort criteria fit your company, we want to hear from you.",
    founderCta: { slug: "programme", label: "Explore the AI Next Cohort" },
    investorCta: { slug: "insights", label: "See 2026 activity" },
    // Panel repeats only the pack's own words (Module 02 + Programme title).
    panelLabel: "AI that earns its place",
    signals: [
      { id: "products", label: "Better products", detail: "" },
      { id: "productivity", label: "Improved productivity", detail: "" },
      { id: "advantage", label: "Measurable advantage", detail: "" },
    ],
  },
  proof: {
    label: "ASIP in numbers",
    items: [
      { id: "applications", value: "10,000+", label: "Applications" },
      { id: "countries", value: "50+", label: "Countries represented through applications" },
      { id: "startups", value: "40+", label: "Startups supported" },
      { id: "women-led", value: "70%", label: "Women-led startups" },
    ],
  },
  founder: {
    eyebrow: "For founders",
    title: "Build what comes next.",
    description:
      "See what ASIP offers, how the founder journey works, what the 2026 AI direction means and how to register for the next cohort.",
    cta: { slug: "programme", label: "Explore the founder journey" },
    steps: ["Discover", "Build", "Test", "Accelerate", "Scale"],
  },
  investor: {
    eyebrow: "For investors",
    title: "See what is being built.",
    description:
      "Explore the portfolio by sector and market, follow current and upcoming programme activity, and speak with ASIP about relevant founder, investment and ecosystem opportunities.",
    // Investor route lands on the investor part of Partners, not the general directory.
    primaryCta: { slug: "partners", hash: "investors", label: "Explore the portfolio" },
    secondaryCta: { slug: "insights", label: "View current activity" },
    questions: [
      { label: "Portfolio quality", hash: "investors-quality" },
      { label: "Sectors and markets", hash: "investors-markets" },
      { label: "Current activity", hash: "investors-activity" },
      { label: "How to engage", hash: "investors-engage" },
    ],
    statLabels: { companies: "Published portfolio companies", markets: "Portfolio markets", sectors: "Sectors" },
  },
  stories: {
    eyebrow: "Founder stories",
    title: "Built from first-hand insight.",
    description:
      "Meet founders turning real market problems into technology products, new business models and companies designed to scale.",
    cta: { slug: "founders", label: "Meet the founders" },
  },
  impact: {
    eyebrow: "Impact",
    title: "Proof lives in what founders build next.",
    description:
      "Track verified outcomes across company growth, new markets, partnerships, funding, jobs and real-world product use.",
    cta: { slug: "impact", label: "See the impact" },
  },
  map: {
    eyebrow: "Portfolio & reach",
    title: "Across markets. Grounded in evidence.",
    description:
      "Explore verified portfolio presence and application reach across African markets.",
    cta: { slug: "founders", label: "Explore the map" },
    legendPortfolio: "Portfolio presence",
    legendOther: "Other African markets",
    hint: "Select a highlighted market to see its founders.",
    exploreCountry: "Explore founders from",
    countriesLabel: "Portfolio markets",
    schematic: "Schematic map. Tiles are not to scale.",
  },
  ecosystem: {
    eyebrow: "Investors & partners",
    title: "More than logos. Practical value.",
    description:
      "Technology, capital, market access, mentorship and commercial pathways, brought together around founder progress.",
    cta: { slug: "partners", label: "See the ecosystem" },
    values: [
      { id: "technology", title: "Technology", description: "Technical expertise, tools and platforms where available." },
      { id: "capital", title: "Capital", description: "Portfolio discovery and investment-readiness dialogue." },
      { id: "markets", title: "Markets", description: "Sharper understanding of customers, sectors and regulation." },
      { id: "mentorship", title: "Mentorship", description: "Operating experience founders can apply immediately." },
      { id: "commercial", title: "Commercial access", description: "Pilots, customers and partnerships where there is genuine fit." },
    ],
  },
  latest: {
    eyebrow: "Insights",
    title: "What’s happening now.",
    description:
      "Founder stories, portfolio milestones and programme updates, focused on what changed and why it matters.",
    cta: { slug: "insights", label: "View insights" },
    empty: "",
  },
  closing: {
    eyebrow: "Next step",
    title: "Building something that can scale?",
    description: "Choose the route that fits where you are now.",
    investorCta: { slug: "partners", hash: "investors", label: "Explore the portfolio" },
  },
};

const fr: HomeV2Copy = {
  hero: {
    title: "Fondateurs africains. Solutions concrètes. Un impact qui grandit.",
    titleLines: ["Fondateurs africains.", "Solutions concrètes.", "Un impact qui [grandit]."],
    description:
      "ASIP aide les fondateurs technologiques ambitieux à bâtir des entreprises plus solides grâce à une expertise concrète, à l’accès aux marchés et à un écosystème d’investisseurs, d’opérateurs et de partenaires tournés vers la croissance.",
    prompt: "Choisissez votre parcours",
    founder: { hash: "founders", label: "Je suis fondateur" },
    investor: { hash: "investors", label: "Je suis investisseur" },
    continuumAlts: [
      "Fondateur ASIP concentré en conversation à une table du programme",
      "Fondateurs ASIP à l’écoute lors d’une session de pitch du programme",
      "Fondateurs ASIP collaborant autour d’une table de travail du programme",
      "Mentor et fondateurs ASIP en conversation lors d’un événement du programme",
    ],
  },
  ai: {
    eyebrow: "Prochain chapitre 2026",
    title: "Construire l’avantage IA",
    support: "",
    description:
      "Le prochain chapitre d’ASIP se concentre sur les fondateurs qui appliquent l’IA à de vrais problèmes business, pour créer de meilleurs produits, améliorer la productivité et bâtir un avantage mesurable sur les marchés africains.",
    statusClosed:
      "Les candidatures ne sont pas ouvertes. Manifestez votre intérêt pour recevoir l’éligibilité, les dates et les modalités confirmées dès leur annonce.",
    statusOpen:
      "Les candidatures sont ouvertes. Si vous développez une solution technologique pour les marchés africains et que les critères publiés de la cohorte correspondent à votre entreprise, nous voulons vous entendre.",
    founderCta: { slug: "programme", label: "Découvrir la cohorte IA" },
    investorCta: { slug: "insights", label: "Voir l’activité 2026" },
    panelLabel: "Une IA qui fait ses preuves",
    signals: [
      { id: "products", label: "De meilleurs produits", detail: "" },
      { id: "productivity", label: "Une productivité améliorée", detail: "" },
      { id: "advantage", label: "Un avantage mesurable", detail: "" },
    ],
  },
  proof: {
    label: "ASIP en chiffres",
    items: [
      { id: "applications", value: "10 000+", label: "Candidatures" },
      { id: "countries", value: "50+", label: "Pays représentés dans les candidatures" },
      { id: "startups", value: "40+", label: "Startups accompagnées" },
      { id: "women-led", value: "70 %", label: "Startups dirigées par des femmes" },
    ],
  },
  founder: {
    eyebrow: "Pour les fondateurs",
    title: "Construisez la suite.",
    description:
      "Découvrez ce qu’offre ASIP, le parcours fondateur, l’orientation IA 2026 et comment vous inscrire pour la prochaine cohorte.",
    cta: { slug: "programme", label: "Découvrir le parcours fondateur" },
    steps: ["Découvrir", "Construire", "Tester", "Accélérer", "Grandir"],
  },
  investor: {
    eyebrow: "Pour les investisseurs",
    title: "Voyez ce qui se construit.",
    description:
      "Explorez le portefeuille par secteur et par marché, suivez l’activité en cours et à venir du programme, et échangez avec ASIP sur les opportunités pertinentes.",
    primaryCta: { slug: "partners", hash: "investors", label: "Explorer le portefeuille" },
    secondaryCta: { slug: "insights", label: "Voir l’activité en cours" },
    questions: [
      { label: "Qualité du portefeuille", hash: "investors-quality" },
      { label: "Secteurs et marchés", hash: "investors-markets" },
      { label: "Activité en cours", hash: "investors-activity" },
      { label: "Comment s’engager", hash: "investors-engage" },
    ],
    statLabels: { companies: "Entreprises publiées au portefeuille", markets: "Marchés du portefeuille", sectors: "Secteurs" },
  },
  stories: {
    eyebrow: "Histoires de fondateurs",
    title: "Nées d’une connaissance de terrain.",
    description:
      "Rencontrez des fondateurs qui transforment de vrais problèmes de marché en produits technologiques et en entreprises conçues pour grandir.",
    cta: { slug: "founders", label: "Rencontrer les fondateurs" },
  },
  impact: {
    eyebrow: "Impact",
    title: "La preuve, c’est ce que les fondateurs construisent ensuite.",
    description:
      "Suivez des résultats vérifiés : croissance, nouveaux marchés, partenariats, financement, emplois et usage réel des produits.",
    cta: { slug: "impact", label: "Voir l’impact" },
  },
  map: {
    eyebrow: "Portefeuille et portée",
    title: "Sur plusieurs marchés. Fondé sur des preuves.",
    description:
      "Explorez la présence vérifiée du portefeuille et la portée des candidatures sur les marchés africains.",
    cta: { slug: "founders", label: "Explorer la carte" },
    legendPortfolio: "Présence du portefeuille",
    legendOther: "Autres marchés africains",
    hint: "Sélectionnez un marché en surbrillance pour voir ses fondateurs.",
    exploreCountry: "Explorer les fondateurs :",
    countriesLabel: "Marchés du portefeuille",
    schematic: "Carte schématique. Les tuiles ne sont pas à l’échelle.",
  },
  ecosystem: {
    eyebrow: "Investisseurs et partenaires",
    title: "Plus que des logos. Une valeur concrète.",
    description:
      "Technologie, capital, accès aux marchés, mentorat et voies commerciales, réunis autour de la progression des fondateurs.",
    cta: { slug: "partners", label: "Voir l’écosystème" },
    values: [
      { id: "technology", title: "Technologie", description: "Expertise technique, outils et plateformes selon disponibilité." },
      { id: "capital", title: "Capital", description: "Découverte du portefeuille et préparation à l’investissement." },
      { id: "markets", title: "Marchés", description: "Meilleure compréhension des clients, secteurs et réglementations." },
      { id: "mentorship", title: "Mentorat", description: "Une expérience opérationnelle applicable immédiatement." },
      { id: "commercial", title: "Accès commercial", description: "Pilotes, clients et partenariats quand l’adéquation est réelle." },
    ],
  },
  latest: {
    eyebrow: "Actualités",
    title: "Ce qui se passe maintenant.",
    description:
      "Histoires de fondateurs, étapes du portefeuille et nouvelles du programme : ce qui a changé et pourquoi c’est important.",
    cta: { slug: "insights", label: "Voir les actualités" },
    empty: "",
  },
  closing: {
    eyebrow: "Prochaine étape",
    title: "Vous construisez quelque chose qui peut grandir ?",
    description: "Choisissez le parcours qui correspond à votre situation.",
    investorCta: { slug: "partners", hash: "investors", label: "Explorer le portefeuille" },
  },
};

const COPY: Record<Locale, HomeV2Copy> = { en, fr };

export function homeV2CopyFor(locale: Locale): HomeV2Copy {
  return COPY[locale];
}
