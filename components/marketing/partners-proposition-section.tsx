import Image from "next/image";
import Link from "next/link";

import {
  MarketingCtaRow,
  OutlineCtaLink,
} from "@/components/marketing/page-elements";
import { Button } from "@/components/ui/button";
import type { Locale } from "@/constants/locales";
import { publicPath } from "@/constants/routes";
import { cn } from "@/lib/utils";
import type { PartnersPageCopy } from "@/types/marketing-page";

type PartnersPropositionSectionProps = {
  locale: Locale;
  copy: PartnersPageCopy["proposition"];
  className?: string;
};

/**
 * Partner proposition — one clear ask: bring a real opportunity, get a usable route.
 */
export function PartnersPropositionSection({
  locale,
  copy,
  className,
}: PartnersPropositionSectionProps) {
  const stageAlt =
    locale === "fr"
      ? "Scène ASIP lors d’un événement partenaires"
      : "ASIP stage at a partners gathering";

  return (
    <section
      id="proposition"
      aria-labelledby="partners-proposition-heading"
      className={cn(
        "border-b border-border bg-background",
        "px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20",
        className,
      )}
    >
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
        <div className="min-w-0 lg:col-span-5">
          <h2
            id="partners-proposition-heading"
            className="font-heading text-3xl font-semibold tracking-tight text-balance text-foreground sm:text-4xl"
          >
            {copy.title}
          </h2>
          <p className="mt-5 text-base leading-7 text-muted-foreground sm:mt-6 sm:text-lg sm:leading-8">
            {copy.description}
          </p>
          <MarketingCtaRow className="mt-8 gap-3 sm:flex-wrap">
            <Button
              nativeButton={false}
              render={
                <Link
                  href={publicPath(locale, copy.primaryCta.slug)}
                  data-audience-choice="investor"
                />
              }
              size="lg"
              className="min-h-11 w-full rounded-full px-8 sm:w-auto"
            >
              {copy.primaryCta.label}
            </Button>
            <OutlineCtaLink href={publicPath(locale, copy.secondaryCta.slug)}>
              {copy.secondaryCta.label}
            </OutlineCtaLink>
          </MarketingCtaRow>
        </div>

        <div className="relative min-h-[16rem] overflow-hidden rounded-sm bg-asip-ink sm:min-h-[20rem] lg:col-span-7 lg:min-h-[24rem]">
          <Image
            src="/asip-media/partners-stage.webp"
            alt={stageAlt}
            fill
            sizes="(max-width: 1024px) 100vw, 58vw"
            className="object-cover object-[center_42%]"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-[linear-gradient(180deg,transparent_35%,color-mix(in_srgb,var(--asip-ink)_55%,transparent)_100%)]"
          />
        </div>
      </div>
    </section>
  );
}
