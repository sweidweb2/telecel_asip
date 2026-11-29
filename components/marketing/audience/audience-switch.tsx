"use client";

import { useOptionalAudience } from "@/components/marketing/audience/audience-provider";
import { audienceCopyFor } from "@/constants/audience-copy";
import type { Locale } from "@/constants/locales";
import { cn } from "@/lib/utils";

/**
 * "Viewing as Founder · Switch" — reopens the audience chooser.
 * Renders a fixed-height placeholder until hydration so the footer never shifts.
 */
export function AudienceSwitch({
  locale,
  className,
}: {
  locale: Locale;
  className?: string;
}) {
  const audience = useOptionalAudience();
  const copy = audienceCopyFor(locale);
  const base = cn("inline-flex min-h-11 items-center text-sm", className);

  if (!audience?.ready) {
    return <span aria-hidden className={base} />;
  }

  const buttonClass =
    "inline-flex min-h-11 items-center rounded-sm text-white/80 underline-offset-4 hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

  if (!audience.role) {
    return (
      <span className={base}>
        <button
          type="button"
          onClick={audience.openChooser}
          className={buttonClass}
          data-audience-switch
        >
          {copy.chooseLabel}
        </button>
      </span>
    );
  }

  return (
    <span className={cn(base, "gap-1.5 text-white/55")} data-audience-switch>
      <span>
        {copy.viewingAs}{" "}
        <strong className="font-semibold text-white/80">
          {copy.roleNames[audience.role]}
        </strong>
      </span>
      <span aria-hidden>·</span>
      <button
        type="button"
        onClick={audience.openChooser}
        className={buttonClass}
      >
        {copy.switchLabel}
      </button>
    </span>
  );
}
