"use client";

import { ArrowRight } from "lucide-react";

import { useOptionalAudience } from "@/components/marketing/audience/audience-provider";
import {
  CoralCtaLink,
  coralCtaOnDarkClassName,
  MarketingCtaRow,
  OutlineCtaLink,
} from "@/components/marketing/page-elements";
import { cn } from "@/lib/utils";

export type RoleCta = { href: string; label: string };

type RoleCtaRowProps = {
  /** Primary for founders (and the neutral default for `neutral = "founder"`). */
  founder: RoleCta;
  /** Primary for investors. */
  investor: RoleCta;
  /** Which CTA leads before a role is known (server HTML and "Just browsing"). */
  neutral?: "founder" | "investor";
  onDark?: boolean;
  large?: boolean;
  className?: string;
};

/**
 * Two CTAs whose emphasis follows the visitor's stored audience: the chosen
 * role's CTA is the coral primary, the other becomes the outline secondary.
 * Labels come from the Text Pack, so only emphasis and order change. Server
 * HTML renders the neutral order; the swap happens after hydration.
 */
export function RoleCtaRow({
  founder,
  investor,
  neutral = "founder",
  onDark = false,
  large = false,
  className,
}: RoleCtaRowProps) {
  const role = useOptionalAudience()?.role ?? neutral;
  const [primary, secondary] =
    role === "investor" ? [investor, founder] : [founder, investor];

  return (
    <MarketingCtaRow className={cn("gap-3.5 sm:flex-wrap", className)}>
      <CoralCtaLink
        href={primary.href}
        className={cn(
          "group",
          large ? "min-h-14 px-9 text-lg" : "min-h-12",
          onDark && coralCtaOnDarkClassName,
        )}
      >
        {primary.label}
        <ArrowRight
          aria-hidden
          className={cn(
            "transition-transform group-hover:translate-x-0.5",
            large ? "size-5" : "size-4",
          )}
        />
      </CoralCtaLink>
      <OutlineCtaLink
        href={secondary.href}
        className={cn(
          large ? "min-h-14 px-9 text-lg" : "min-h-12",
          onDark
            ? "border-white/45 bg-transparent text-white hover:bg-white hover:text-asip-ink"
            : "border-asip-ink/25",
        )}
      >
        {secondary.label}
      </OutlineCtaLink>
    </MarketingCtaRow>
  );
}
