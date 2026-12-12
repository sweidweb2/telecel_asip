import type { Locale } from "@/constants/locales";
import type { PartnersPageCopy } from "@/types/marketing-page";

const en: PartnersPageCopy = {
  hero: {
    eyebrow: "Investors & partners",
    titleLead: "Find the founders.",
    titleAccent: "Understand the opportunity.",
    description:
      "Explore the portfolio, sectors and markets represented across ASIP, follow current and upcoming programme activity, and speak with us about relevant investment, technology and commercial collaboration.",
    portfolioCta: { slug: "founders", label: "Explore the portfolio" },
    cta: { slug: "contact", label: "Discuss collaboration" },
    proof: ["Investors", "Technology partners", "Corporates", "Mentors"],
  },
  proposition: {
    title: "Built for informed engagement.",
    description:
      "Start with the companies, sectors and markets. Then go deeper into verified founder outcomes, current programme activity and relevant introductions where founder consent and fit allow.",
    primaryCta: { slug: "founders", label: "View founder portfolio" },
    secondaryCta: { slug: "insights", label: "See current activity" },
  },
  investors: {
    eyebrow: "For investors",
    title: "See what is being built.",
    description:
      "Explore the portfolio by sector and market, follow current and upcoming programme activity, and speak with ASIP about relevant founder, investment and ecosystem opportunities.",
    quality: {
      title: "Portfolio quality",
      description: "Featured founders and published company profiles from the ASIP portfolio.",
      cta: "View founder portfolio",
    },
    markets: {
      title: "Sectors and markets",
      description: "Where portfolio companies are based. Application reach is wider and is not shown as portfolio presence.",
      stats: [
        { id: "companies", value: "40", label: "Portfolio companies" },
        { id: "scale-ups", value: "2", label: "Scale-ups" },
        { id: "markets", value: "12", label: "Markets" },
      ],
      marketsLabel: "Portfolio markets",
      sectorsLabel: "Sectors",
      cta: "Filter the portfolio",
    },
    activity: {
      title: "Current activity",
      description: "The 2026 chapter, Building the AI Advantage, alongside current and upcoming programme activity.",
      aiCta: "Explore the AI Next Cohort",
      insightsCta: "See current activity",
    },
    engage: {
      title: "How to engage",
      description: "Tell us your focus and the ASIP team will follow up where there is a relevant fit.",
      cta: "Register investor interest",
      contactLabel: "Investor enquiries",
    },
    guardrail:
      "Not every ASIP company is fundraising, and ASIP does not offer direct investment access. Investment conversations are case-specific and subject to founder consent and applicable terms.",
  },
  types: {
    title: "Partner contribution model",
    description: "",
    columns: {
      type: "Partner type",
      value: "Value to founders",
      examples: "",
    },
    rows: [
      { id: "investors", type: "Investors", value: "Relevant portfolio discovery, founder introductions and investment-readiness dialogue.", examples: "" },
      { id: "technology", type: "Technology partners", value: "Technical expertise, tools, platforms, credits or specialist mentoring where available.", examples: "" },
      { id: "corporate", type: "Corporates", value: "Real business challenges, pilot pathways, customers and commercial partnerships.", examples: "" },
      { id: "development", type: "Development / public sector", value: "Country initiatives, founder programmes, grants, inclusion and impact collaboration.", examples: "" },
      { id: "mentors", type: "Mentors / operators", value: "Practical operating experience founders can apply immediately.", examples: "" },
      { id: "media", type: "Media / ecosystem", value: "Credible founder visibility, events, research and access to wider communities.", examples: "" },
    ],
  },
  logos: {
    title: "An ecosystem built around founder progress.",
    bringsLabel: "What founders get:",
  },
  ctaSection: {
    title: "Find the founders. Understand the opportunity.",
    description: "",
    slug: "contact",
    label: "Discuss collaboration",
  },
};

const fr: PartnersPageCopy = {
  hero: {
    eyebrow: "Investisseurs et partenaires",
    titleLead: "Trouvez les fondateurs.",
    titleAccent: "Comprenez l’opportunité.",
    description:
      "Explorez le portefeuille, les secteurs et les marchés représentés dans ASIP, suivez l’activité en cours et à venir du programme, et échangez avec nous sur les collaborations d’investissement, technologiques et commerciales pertinentes.",
    portfolioCta: { slug: "founders", label: "Explorer le portefeuille" },
    cta: { slug: "contact", label: "Discuter d’une collaboration" },
    proof: ["Investisseurs", "Partenaires technologiques", "Entreprises", "Mentors"],
  },
  proposition: {
    title: "Conçu pour un engagement éclairé.",
    description:
      "Commencez par les entreprises, les secteurs et les marchés. Allez ensuite plus loin avec les résultats vérifiés des fondateurs, l’activité en cours du programme et des mises en relation pertinentes, lorsque le consentement des fondateurs et l’adéquation le permettent.",
    primaryCta: { slug: "founders", label: "Voir le portefeuille des fondateurs" },
    secondaryCta: { slug: "insights", label: "Voir l’activité en cours" },
  },
  investors: {
    eyebrow: "Pour les investisseurs",
    title: "Voir ce qui se construit.",
    description:
      "Explorez le portefeuille par secteur et par marché, suivez l’activité en cours et à venir du programme, et échangez avec ASIP sur les opportunités pertinentes liées aux fondateurs, à l’investissement et à l’écosystème.",
    quality: {
      title: "Qualité du portefeuille",
      description: "Des fondateurs mis en avant et les profils d’entreprises publiés du portefeuille ASIP.",
      cta: "Voir le portefeuille des fondateurs",
    },
    markets: {
      title: "Secteurs et marchés",
      description: "Là où sont basées les entreprises du portefeuille. La portée des candidatures est plus large et n’est pas présentée comme une présence du portefeuille.",
      stats: [
        { id: "companies", value: "40", label: "Entreprises du portefeuille" },
        { id: "scale-ups", value: "2", label: "Scale-ups" },
        { id: "markets", value: "12", label: "Marchés" },
      ],
      marketsLabel: "Marchés du portefeuille",
      sectorsLabel: "Secteurs",
      cta: "Filtrer le portefeuille",
    },
    activity: {
      title: "Activité en cours",
      description: "Le chapitre 2026, Construire l’avantage IA, ainsi que l’activité en cours et à venir du programme.",
      aiCta: "Découvrir la cohorte IA",
      insightsCta: "Voir l’activité en cours",
    },
    engage: {
      title: "Comment s’engager",
      description: "Indiquez-nous votre focus et l’équipe ASIP reviendra vers vous lorsqu’une adéquation pertinente existe.",
      cta: "Manifester un intérêt investisseur",
      contactLabel: "Demandes investisseurs",
    },
    guardrail:
      "Toutes les entreprises ASIP ne lèvent pas de fonds, et ASIP n’offre pas d’accès direct à l’investissement. Les échanges d’investissement se font au cas par cas, sous réserve du consentement des fondateurs et des conditions applicables.",
  },
  types: {
    title: "Modèle de contribution des partenaires",
    description: "",
    columns: { type: "Type de partenaire", value: "Valeur pour les fondateurs", examples: "" },
    rows: [
      { id: "investors", type: "Investisseurs", value: "Découverte pertinente du portefeuille, mises en relation avec les fondateurs et dialogue sur la préparation à l’investissement.", examples: "" },
      { id: "technology", type: "Partenaires technologiques", value: "Expertise technique, outils, plateformes, crédits ou mentorat spécialisé selon disponibilité.", examples: "" },
      { id: "corporate", type: "Entreprises", value: "Vrais défis métier, voies vers des pilotes, clients et partenariats commerciaux.", examples: "" },
      { id: "development", type: "Développement / secteur public", value: "Initiatives nationales, programmes pour fondateurs, subventions, inclusion et collaboration à impact.", examples: "" },
      { id: "mentors", type: "Mentors / opérateurs", value: "Une expérience opérationnelle que les fondateurs peuvent appliquer immédiatement.", examples: "" },
      { id: "media", type: "Médias / écosystème", value: "Visibilité crédible des fondateurs, événements, recherche et accès à des communautés plus larges.", examples: "" },
    ],
  },
  logos: {
    title: "Un écosystème construit autour de la progression des fondateurs.",
    bringsLabel: "Ce que les fondateurs reçoivent :",
  },
  ctaSection: {
    title: "Trouvez les fondateurs. Comprenez l’opportunité.",
    description: "",
    slug: "contact",
    label: "Discuter d’une collaboration",
  },
};

export function partnersCopyFor(locale: Locale): PartnersPageCopy {
  return locale === "fr" ? fr : en;
}
