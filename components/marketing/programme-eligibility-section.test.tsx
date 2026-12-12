import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ProgrammeEligibilitySection } from "@/components/marketing/programme-eligibility-section";
import { programmeCopyFor } from "@/constants/programme-copy";
import { intakeCtaFor } from "@/lib/marketing/intake-cta";

describe("ProgrammeEligibilitySection", () => {
  it("renders the title and “Details coming soon.” with no checklist", () => {
    const copy = programmeCopyFor("en").eligibility;

    render(<ProgrammeEligibilitySection copy={copy} />);

    expect(
      screen.getByRole("heading", { level: 2, name: copy.title }),
    ).toBeInTheDocument();

    expect(screen.getByText("Details coming soon.")).toBeInTheDocument();
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
    expect(copy.items).toHaveLength(0);
  });

  it("links to the intake CTA under the status card", () => {
    const copy = programmeCopyFor("en").eligibility;
    const intake = intakeCtaFor("en", false);
    render(<ProgrammeEligibilitySection copy={copy} intake={intake} />);

    expect(screen.getByRole("link", { name: intake.label })).toHaveAttribute(
      "href",
      intake.href,
    );
  });

  it("does not render the cohort notice on the public page", () => {
    const copy = programmeCopyFor("en").eligibility;

    render(<ProgrammeEligibilitySection copy={copy} />);

    expect(copy.notice).toBe("");
    expect(
      screen.queryByText(/when applications open, replace/i),
    ).not.toBeInTheDocument();
  });

  it("renders real program photography beside the checklist", () => {
    const copy = programmeCopyFor("en").eligibility;
    render(<ProgrammeEligibilitySection copy={copy} />);
    const img = screen.getByRole("img", { name: copy.imageAlt });

    expect(img).toHaveAttribute(
      "src",
      expect.stringContaining("founders-working.webp"),
    );
  });
});
