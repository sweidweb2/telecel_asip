"use client";

import { ArrowRight, Compass, LineChart, Rocket } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { audienceCopyFor } from "@/constants/audience-copy";
import type { Locale } from "@/constants/locales";
import type {
  AudienceChoice,
  AudienceRole,
} from "@/lib/audience/audience-storage";
import { cn } from "@/lib/utils";

type AudienceModalProps = {
  locale: Locale;
  open: boolean;
  /** Current role, highlighted when the visitor reopens the chooser. */
  current: AudienceRole | null;
  onChoose: (choice: AudienceChoice) => void;
  /** ✕, Esc or backdrop. */
  onDismiss: () => void;
};

const OPTION_ICONS = { founder: Rocket, investor: LineChart } as const;

/**
 * Arrival chooser: I’m a Founder / I’m an Investor / Just browsing.
 * Base UI Dialog provides the focus trap, Esc, focus return and the
 * title/description wiring for screen readers.
 */
export function AudienceModal({
  locale,
  open,
  current,
  onChoose,
  onDismiss,
}: AudienceModalProps) {
  const copy = audienceCopyFor(locale);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onDismiss();
      }}
    >
      <DialogContent
        data-audience-modal
        className="max-w-[calc(100%-2rem)] gap-5 rounded-2xl p-5 sm:max-w-md sm:p-6"
      >
        <DialogHeader className="gap-1.5 pr-8">
          <DialogTitle className="font-heading text-xl font-semibold tracking-tight text-asip-ink">
            {copy.modalTitle}
          </DialogTitle>
          <DialogDescription className="text-sm leading-6">
            {copy.modalDescription}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-2.5">
          {(["founder", "investor"] as const).map((role) => {
            const Icon = OPTION_ICONS[role];
            const option = copy[role];
            const selected = current === role;
            return (
              <button
                key={role}
                type="button"
                data-audience-option={role}
                aria-pressed={selected}
                onClick={() => onChoose(role)}
                className={cn(
                  "group flex min-h-16 w-full items-center gap-3.5 rounded-xl border border-asip-ink/15 bg-background p-3.5 text-left transition-colors outline-none hover:border-brand hover:bg-brand/5 focus-visible:ring-3 focus-visible:ring-ring/50",
                  selected && "border-brand bg-brand/8",
                )}
              >
                <span
                  aria-hidden
                  className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand-strong"
                >
                  <Icon className="size-5" />
                </span>
                <span className="grid min-w-0 flex-1 gap-0.5">
                  <span className="font-heading text-base font-semibold text-asip-ink">
                    {option.label}
                  </span>
                  <span className="text-sm leading-5 text-muted-foreground">
                    {option.description}
                  </span>
                </span>
                <ArrowRight
                  aria-hidden
                  className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                />
              </button>
            );
          })}
        </div>

        <Button
          type="button"
          variant="ghost"
          data-audience-option="skip"
          onClick={() => onChoose("skip")}
          className="min-h-11 justify-center gap-2 text-muted-foreground"
        >
          <Compass aria-hidden className="size-4" />
          {copy.skipLabel}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
