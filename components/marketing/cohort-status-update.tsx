import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { LOGO_SPECTRUM } from "@/components/marketing/brand-accents";
import type { Locale } from "@/constants/locales";
import { marketingCopyFor } from "@/constants/marketing-copy";
import { homeV2CopyFor } from "@/constants/home-v2-copy";
import { intakeHrefFor, type IntakeCta } from "@/lib/marketing/intake-cta";
import { cn } from "@/lib/utils";

const LABELS = {
  en: {
    eyebrow: "Programme update · 2026",
    title: "AI Next Cohort",
    status: "Current status",
  },
  fr: {
    eyebrow: "Actualité du programme · 2026",
    title: "Cohorte IA",
    status: "Statut actuel",
  },
} as const;

/**
 * Current activity that is always true: the AI Next Cohort application
 * status, driven by the live `open_applications` setting (Text Pack §11:
 * Programme Updates carry cohort status and application updates). Copy is
 * the approved pack wording already used on Register Interest and Home, so
 * nothing here is invented.
 */
export function CohortStatusUpdate({
  locale,
  intake,
  className,
}: {
  locale: Locale;
  intake: IntakeCta;
  className?: string;
}) {
  const labels = LABELS[locale];
  const open = intake.slug === "apply";
  const body = open
    ? homeV2CopyFor(locale).ai.statusOpen
    : marketingCopyFor(locale, "register-interest").description;

  return (
    <aside
      aria-label={`${labels.eyebrow}: ${labels.title}`}
      className={cn(
        "relative overflow-hidden rounded-2xl bg-asip-ink p-6 text-white sm:p-8",
        className,
      )}
    >
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 grid h-1.5 grid-cols-5"
      >
        {LOGO_SPECTRUM.slice(0, 5).map((color) => (
          <span key={color} className={color} />
        ))}
      </div>
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
        <div className="min-w-0 max-w-3xl">
          <p className="font-heading text-xs font-semibold tracking-[0.16em] text-asip-mint uppercase sm:text-sm">
            {labels.eyebrow}
          </p>
          <h3 className="mt-3 font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
            {labels.title}
          </h3>
          <p className="mt-3 text-base leading-7 text-white/80 sm:text-lg sm:leading-8">
            <span className="sr-only">{labels.status}: </span>
            {body}
          </p>
        </div>
        <Link
          href={intakeHrefFor(intake, "founder")}
          data-audience-choice="founder"
          className="group inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-white px-6 font-semibold text-asip-ink outline-none transition-colors hover:bg-asip-sun focus-visible:ring-3 focus-visible:ring-white/50"
        >
          {intake.label}
          <ArrowRight
            aria-hidden
            className="size-4 transition-transform group-hover:translate-x-0.5"
          />
        </Link>
      </div>
    </aside>
  );
}
