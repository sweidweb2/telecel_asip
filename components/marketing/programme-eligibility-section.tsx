import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Clock } from "lucide-react";

import type { IntakeCta } from "@/lib/marketing/intake-cta";
import type { ProgrammePageCopy } from "@/types/marketing-page";

type ProgrammeEligibilitySectionProps = {
  copy: ProgrammePageCopy["eligibility"];
  /** Register Interest / Apply link shown under the status card. */
  intake?: IntakeCta;
};

/**
 * Programme “Eligibility”: a status card (“Details coming soon.”) beside real
 * ASIP founder photography. A checklist renders instead only once cohort
 * criteria are formally confirmed (`items`). The cohort-swap notice stays out
 * of the public render (internal implementation only).
 */
export function ProgrammeEligibilitySection({
  copy,
  intake,
}: ProgrammeEligibilitySectionProps) {
  return (
    <section
      id="eligibility"
      aria-labelledby="programme-eligibility-heading"
      className="scroll-mt-24 border-b border-border bg-background text-foreground"
    >
      <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-16 xl:gap-20">
          <div className="min-w-0 max-w-[40.625rem] lg:max-w-none">
            <h2
              id="programme-eligibility-heading"
              className="font-heading text-3xl font-semibold tracking-tight text-balance text-foreground sm:text-4xl lg:text-5xl"
            >
              {copy.title}
            </h2>

            {copy.status ? (
              <div className="mt-8 rounded-2xl border border-asip-ink/10 border-l-4 border-l-asip-coral bg-brand-subtle/60 p-6 sm:mt-10 sm:p-8">
                <div className="flex items-center gap-4">
                  <span
                    className="grid size-12 shrink-0 place-items-center rounded-full bg-asip-ink text-white"
                    aria-hidden
                  >
                    <Clock className="size-5" strokeWidth={2} />
                  </span>
                  <p className="font-heading text-2xl font-semibold tracking-tight text-asip-ink sm:text-3xl">
                    {copy.status}
                  </p>
                </div>
                {copy.statusNote ? (
                  <p className="mt-5 text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
                    {copy.statusNote}
                  </p>
                ) : null}
                {intake ? (
                  <Link
                    href={intake.href}
                    className="group mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-semibold uppercase tracking-[0.18em] text-asip-ink underline-offset-4 hover:underline"
                  >
                    {intake.label}
                    <ArrowRight
                      aria-hidden
                      className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                    />
                  </Link>
                ) : null}
              </div>
            ) : null}

            {copy.items.length > 0 ? (
              <ul className="mt-8 space-y-3.5 sm:mt-10 sm:space-y-4">
                {copy.items.map((item) => (
                  <li key={item} className="flex gap-3 sm:gap-3.5">
                    <Check
                      className="mt-1 size-4 shrink-0 text-muted-foreground sm:mt-1.5 sm:size-[1.125rem]"
                      strokeWidth={2}
                      aria-hidden
                    />
                    <span className="text-base leading-7 text-foreground sm:text-lg sm:leading-8">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <div className="relative mx-auto w-full max-w-md min-w-0 sm:max-w-lg lg:mx-0 lg:max-w-none">
            {/* Offset colour block gives the photo depth without extra imagery. */}
            <span
              aria-hidden
              className="absolute -bottom-4 -left-4 hidden size-2/3 rounded-3xl bg-asip-sun sm:block lg:-bottom-6 lg:-left-6"
            />
            <div
              data-reveal="media"
              className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl shadow-lg ring-1 ring-border/60"
            >
              <Image
                src="/asip-media/founders-working.webp"
                alt={copy.imageAlt}
                fill
                sizes="(max-width: 1024px) 32rem, 40rem"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
