import type { ReactNode } from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";

type AuthShellProps = {
  title: string;
  description: string;
  children: ReactNode;
};

/**
 * Light auth chrome: white card on a sparse line grid (not the dark marketing hero).
 */
export function AuthShell({ title, description, children }: AuthShellProps) {
  return (
    <main className="relative isolate flex flex-1 items-center justify-center overflow-hidden bg-background px-4 py-10 sm:px-6 sm:py-16">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.4]"
        style={{
          backgroundImage: [
            "linear-gradient(to right, color-mix(in oklab, var(--border) 55%, transparent) 1px, transparent 1px)",
            "linear-gradient(to bottom, color-mix(in oklab, var(--border) 55%, transparent) 1px, transparent 1px)",
          ].join(", "),
          backgroundSize: "56px 56px",
        }}
      />
      <Card className="relative z-10 w-full max-w-sm border bg-card shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <CardHeader>
          {/* The card title is the page's only heading (one H1 per page). */}
          <h1
            data-slot="card-title"
            className="font-heading text-base leading-snug font-medium"
          >
            {title}
          </h1>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>{children}</CardContent>
      </Card>
    </main>
  );
}
