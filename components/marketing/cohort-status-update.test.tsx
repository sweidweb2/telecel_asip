import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CohortStatusUpdate } from "@/components/marketing/cohort-status-update";
import { intakeCtaFor } from "@/lib/marketing/intake-cta";

describe("CohortStatusUpdate", () => {
  it("states the closed status in pack wording and routes to Register interest", () => {
    render(<CohortStatusUpdate locale="en" intake={intakeCtaFor("en", false)} />);
    expect(screen.getByText(/Applications are not currently open\./)).toBeInTheDocument();
    expect(screen.getByText("Programme update · 2026")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Register interest/ })).toHaveAttribute(
      "href",
      "/en/register-interest?as=founder",
    );
    expect(screen.queryByText(/Applications are open\./)).toBeNull();
  });

  it("switches to the open status and Apply when applications open", () => {
    render(<CohortStatusUpdate locale="en" intake={intakeCtaFor("en", true)} />);
    expect(screen.getByText(/Applications are open\./)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Apply to ASIP/ })).toHaveAttribute(
      "href",
      "/en/apply?as=founder",
    );
  });

  it("has French copy", () => {
    render(<CohortStatusUpdate locale="fr" intake={intakeCtaFor("fr", false)} />);
    expect(screen.getByText(/Les candidatures ne sont pas ouvertes/)).toBeInTheDocument();
  });
});
