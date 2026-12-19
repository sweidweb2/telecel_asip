import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

import { StartupCard } from "@/components/marketing/startup-card";
import { StartupLogo } from "@/components/marketing/startup-logo";
import { buttonVariants } from "@/components/ui/button";
import type { Locale } from "@/constants/locales";
import { publicPath } from "@/constants/routes";
import { startupCoverFor } from "@/constants/startup-cover-review";
import { profileFacts } from "@/lib/startup-display";
import type { FounderStoryPublic } from "@/types/founder-story";
import type {
  StartupPublicDetail,
  StartupPublicListItem,
} from "@/types/startup";
import { cn } from "@/lib/utils";

type StartupDetailLabels = {
  backToFounders: string;
  founders: string;
  founded: string;
  industry: string;
  category: string;
  location: string;
  team: string;
  cohort: string;
  country: string;
  sector: string;
  outcome: string;
  website: string;
  moreStartups: string;
  theProblem: string;
  whatTheyBuilt: string;
  asipConnection: string;
  whereNow: string;
  founderPerspective: string;
};

const LABELS: Record<Locale, StartupDetailLabels> = {
  en: {
    backToFounders: "Back to founders",
    founders: "Founders",
    founded: "Founded",
    industry: "Industry",
    category: "Category",
    location: "Location",
    team: "Team",
    cohort: "Cohort",
    country: "Country",
    sector: "Sector",
    outcome: "What they built next",
    website: "Visit website",
    moreStartups: "More startups",
    theProblem: "The problem",
    whatTheyBuilt: "What they built",
    asipConnection: "The ASIP role",
    whereNow: "Where they are now",
    founderPerspective: "Founder perspective",
  },
  fr: {
    backToFounders: "Retour aux fondateurs",
    founders: "Fondateurs",
    founded: "Fondée",
    industry: "Secteur",
    category: "Catégorie",
    location: "Localisation",
    team: "Équipe",
    cohort: "Cohorte",
    country: "Pays",
    sector: "Secteur",
    outcome: "La suite de leur parcours",
    website: "Visiter le site",
    moreStartups: "Autres startups",
    theProblem: "Le problème",
    whatTheyBuilt: "Ce qu’ils ont construit",
    asipConnection: "Le rôle d’ASIP",
    whereNow: "Où ils en sont",
    founderPerspective: "Perspective du fondateur",
  },
};

function foundersBackHref(locale: Locale, fromPage?: number) {
  const base = publicPath(locale, "founders");
  if (fromPage !== undefined && fromPage > 1) {
    return `${base}?page=${fromPage}`;
  }
  return base;
}

function StorySection({
  title,
  children,
}: {
  title: string;
  children: string | null | undefined;
}) {
  // Text Pack §08: publish only modules that have approved copy.
  if (!children?.trim()) return null;
  return (
    <section className="mt-10 max-w-3xl border-t pt-8 sm:mt-12">
      <h2 className="font-heading text-xl font-semibold tracking-tight sm:text-2xl">
        {title}
      </h2>
      <p className="mt-3 whitespace-pre-wrap text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
        {children}
      </p>
    </section>
  );
}

type StartupDetailPageContentProps = {
  locale: Locale;
  startup: StartupPublicDetail;
  related: StartupPublicListItem[];
  story: FounderStoryPublic | null;
  fromPage?: number;
};

/**
 * Founder profile — identity + facts, published story modules when present,
 * related StartupCards.
 */
export function StartupDetailPageContent({
  locale,
  startup,
  related,
  story,
  fromPage,
}: StartupDetailPageContentProps) {
  const labels = LABELS[locale];
  const details = startup.details;
  // Year only, full country name, no Industry/Sector or Location/Country repeats.
  const facts = profileFacts(
    {
      founded_at: startup.founded_at,
      sector: details?.sector ?? startup.sector,
      country_code: details?.country_code ?? startup.country_code,
      cohort: details?.cohort ?? startup.cohort,
      industry: details?.industry,
      category: details?.category,
      location: details?.location,
    },
    labels,
    locale,
  );

  const team = details?.team?.trim() || null;
  const founderNames =
    details?.founder_names?.length
      ? details.founder_names
      : startup.founder_names;
  const publicOutcome =
    details?.public_outcome?.trim() || startup.public_outcome?.trim() || null;

  const cover = startupCoverFor(startup);
  const heroImage = cover ?? startup.logo_url;
  const isLogoHero = !cover && Boolean(startup.logo_url);

  return (
    <main>
      <article className="pb-16 lg:pb-24">
        <div className="mx-auto w-full max-w-6xl px-4 pt-8 sm:px-6 sm:pt-10 lg:pt-12">
          <Link
            href={foundersBackHref(locale, fromPage)}
            className={cn(
              buttonVariants({ variant: "ghost", size: "sm" }),
              "min-h-11 gap-2 px-0 hover:bg-transparent",
            )}
          >
            <ArrowLeft className="size-4" />
            {labels.backToFounders}
          </Link>
        </div>

        <div className="mx-auto mt-6 w-full max-w-7xl px-5 sm:mt-8 sm:px-8 lg:px-10">
          <div
            className={cn(
              "relative w-full overflow-hidden rounded-lg bg-white",
              // Logo-only: a compact band, since the logo is never enlarged.
              isLogoHero ? "h-48 sm:h-60" : "aspect-[16/10] md:aspect-[2/1]",
            )}
          >
            {isLogoHero && startup.logo_url ? (
              <StartupLogo
                src={startup.logo_url}
                priority
                className="p-10 sm:p-16"
              />
            ) : heroImage ? (
              <>
                <Image
                  src={heroImage}
                  alt=""
                  fill
                  priority
                  className="object-cover"
                  style={
                    cover
                      ? {
                          objectPosition: `${startup.image_focal_x}% ${startup.image_focal_y}%`,
                        }
                      : undefined
                  }
                  sizes="(max-width: 1152px) 100vw, 1152px"
                />
                {cover && startup.logo_url ? (
                  <div className="absolute bottom-5 left-5 z-10 size-20 overflow-hidden rounded-lg border bg-white shadow-lg sm:bottom-8 sm:left-8 sm:size-24">
                    <div className="relative size-full">
                      <Image
                        src={startup.logo_url}
                        alt={`${startup.name} logo`}
                        fill
                        className="object-contain p-2"
                        sizes="96px"
                      />
                    </div>
                  </div>
                ) : null}
              </>
            ) : (
              <span
                aria-hidden
                className="absolute inset-0 flex items-center justify-center px-6 text-center font-heading text-3xl font-semibold tracking-tight text-balance text-foreground/70 sm:text-5xl"
              >
                {startup.name}
              </span>
            )}
          </div>

          <header className="mt-8 max-w-3xl sm:mt-10">
            <p className="text-sm font-semibold text-primary">
              {labels.founders}
            </p>
            <h1 className="mt-3 font-heading text-3xl font-semibold tracking-tight text-balance sm:text-4xl lg:text-5xl">
              {startup.name}
            </h1>
            <p className="mt-4 text-base text-muted-foreground sm:mt-6 sm:text-lg">
              {startup.description}
            </p>
          </header>

          {facts.length > 0 ? (
            <div className="mt-8 overflow-x-auto border-t pt-6 sm:mt-10">
              <dl className="flex w-max min-w-full flex-row flex-nowrap items-stretch gap-0 sm:w-full sm:flex-wrap sm:gap-y-4">
                {facts.map((fact, index) => (
                  <div
                    key={fact.label}
                    className={cn(
                      "flex min-w-[7.5rem] shrink-0 flex-col px-4 first:pl-0 sm:min-w-0 sm:shrink sm:px-5 sm:first:pl-0",
                      index > 0 && "border-l border-border",
                    )}
                  >
                    <dt className="text-xs font-medium tracking-[0.12em] text-muted-foreground uppercase">
                      {fact.label}
                    </dt>
                    <dd className="mt-1.5 text-sm font-medium text-foreground">
                      {fact.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}

          {team ? (
            <section className="mt-10 max-w-3xl sm:mt-12">
              <h2 className="font-heading text-xl font-semibold tracking-tight sm:text-2xl">
                {labels.team}
              </h2>
              <p className="mt-3 whitespace-pre-line text-base text-muted-foreground">
                {team}
              </p>
            </section>
          ) : null}

          {founderNames.length > 0 ? (
            <section className="mt-10 max-w-3xl border-t pt-8">
              <h2 className="font-heading text-xl font-semibold sm:text-2xl">
                {labels.founders}
              </h2>
              <p className="mt-3 text-lg text-muted-foreground">
                {founderNames.join(", ")}
              </p>
            </section>
          ) : null}

          {story ? (
            <>
              <StorySection title={labels.theProblem}>
                {story.the_problem}
              </StorySection>
              <StorySection title={labels.whatTheyBuilt}>
                {story.what_they_built}
              </StorySection>
              <StorySection title={labels.asipConnection}>
                {story.the_asip_connection}
              </StorySection>
              <StorySection title={labels.whereNow}>
                {story.where_they_are_now}
              </StorySection>
              {story.quote ? (
                <section className="mt-10 max-w-3xl border-t pt-8 sm:mt-12">
                  <h2 className="font-heading text-xl font-semibold tracking-tight sm:text-2xl">
                    {labels.founderPerspective}
                  </h2>
                  <blockquote className="mt-4 space-y-3 border-l-4 border-asip-coral bg-muted/40 py-4 pl-5 pr-4 sm:pl-6">
                    <p className="text-base leading-relaxed text-foreground sm:text-lg">
                      “{story.quote.text}”
                    </p>
                    <footer className="text-sm text-muted-foreground">
                      {story.quote.attribution_name}
                      {story.quote.attribution_title
                        ? `, ${story.quote.attribution_title}`
                        : null}
                    </footer>
                  </blockquote>
                </section>
              ) : null}
            </>
          ) : null}

          {publicOutcome ? (
            <section className="mt-10 max-w-3xl border-l-4 border-[#c14a9b] bg-muted/50 p-6 sm:mt-12 sm:p-8">
              <h2 className="font-heading text-2xl font-semibold">
                {labels.outcome}
              </h2>
              <p className="mt-4 text-lg leading-8 text-muted-foreground">
                {publicOutcome}
              </p>
            </section>
          ) : null}

          {details?.website_url ? (
            <a
              href={details.website_url}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "mt-8 inline-flex min-h-11 gap-2",
              )}
            >
              {labels.website}
              <ArrowUpRight className="size-4" />
            </a>
          ) : null}
        </div>

        {related.length > 0 ? (
          <section className="mx-auto mt-16 w-full max-w-6xl px-4 sm:mt-20 sm:px-6">
            <div className="flex items-end justify-between gap-4">
              <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
                {labels.moreStartups}
              </h2>
              <Link
                href={publicPath(locale, "founders")}
                className={cn(
                  buttonVariants({ variant: "ghost", size: "sm" }),
                  "min-h-11 shrink-0 gap-1",
                )}
              >
                {labels.backToFounders}
                <ArrowUpRight className="size-4" />
              </Link>
            </div>
            <ul className="mt-8 grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <li key={item.id}>
                  <StartupCard locale={locale} startup={item} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </article>
    </main>
  );
}
