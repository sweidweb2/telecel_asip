import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const pathname = vi.hoisted(() => ({ current: "/en/register-interest" }));

vi.mock("next/navigation", () => ({
  usePathname: () => pathname.current,
}));
vi.mock("@/actions/submit-application", () => ({ submitApplication: vi.fn() }));
vi.mock("@/actions/submit-interest-registration", () => ({
  submitInterestRegistration: vi.fn(),
}));
vi.mock("@/actions/submit-investor-interest", () => ({
  submitInvestorInterest: vi.fn(),
}));
vi.mock("@/actions/submit-investor-engagement", () => ({
  submitInvestorEngagement: vi.fn(),
}));
vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

import { applyLabelsFor } from "@/components/marketing/apply-labels";
import { AudienceProvider } from "@/components/marketing/audience/audience-provider";
import { IntakeAudienceForms } from "@/components/marketing/intake-audience-forms";
import { investorIntakeLabelsFor } from "@/components/marketing/investor-intake-labels";
import {
  AUDIENCE_STORAGE_KEY,
  AUDIENCE_VERSION,
  type AudienceRole,
} from "@/lib/audience/audience-storage";

function renderForms(initialRole: AudienceRole | null = null) {
  return render(
    <AudienceProvider locale="en">
      <IntakeAudienceForms
        locale="en"
        mode="register"
        founderLabels={applyLabelsFor("en", "register")}
        investorLabels={investorIntakeLabelsFor("en", "register")}
        initialRole={initialRole}
      />
    </AudienceProvider>,
  );
}

const founderTab = () => screen.getByRole("tab", { name: "I’m a Founder" });
const investorTab = () => screen.getByRole("tab", { name: "I’m an Investor" });

beforeEach(() => {
  window.localStorage.clear();
});

describe("IntakeAudienceForms (public Register Interest)", () => {
  it("shows the founder form by default with no sign-in prompt", () => {
    renderForms();

    expect(founderTab()).toHaveAttribute("aria-selected", "true");
    expect(screen.getByLabelText("Startup name")).toBeInTheDocument();
    expect(screen.queryByText(/sign in/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/create account/i)).not.toBeInTheDocument();
    // The intake page never shows the arrival modal.
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("opens on the investor form for ?as=investor", () => {
    renderForms("investor");

    expect(investorTab()).toHaveAttribute("aria-selected", "true");
    expect(
      screen.getByRole("heading", { name: "Register investor interest" }),
    ).toBeInTheDocument();
    expect(screen.queryByLabelText("Startup name")).not.toBeInTheDocument();
  });

  it("follows the stored audience when there is no ?as=", async () => {
    window.localStorage.setItem(
      AUDIENCE_STORAGE_KEY,
      JSON.stringify({ role: "investor", at: Date.now(), v: AUDIENCE_VERSION }),
    );
    renderForms();

    await waitFor(() =>
      expect(investorTab()).toHaveAttribute("aria-selected", "true"),
    );
  });

  it("switching tabs swaps the form and saves the audience", async () => {
    const user = userEvent.setup();
    renderForms();

    await user.click(investorTab());

    expect(investorTab()).toHaveAttribute("aria-selected", "true");
    expect(screen.queryByLabelText("Startup name")).not.toBeInTheDocument();
    expect(
      JSON.parse(window.localStorage.getItem(AUDIENCE_STORAGE_KEY) ?? "{}"),
    ).toMatchObject({ role: "investor" });

    await user.click(founderTab());
    expect(screen.getByLabelText("Startup name")).toBeInTheDocument();
  });

  it("investor dropdowns show readable labels, not raw enum values", () => {
    renderForms("investor");

    const trigger = document.getElementById("investor-type");
    expect(trigger).toHaveTextContent("Angel");
    expect(trigger).not.toHaveTextContent(/^angel$/);
  });

  it("the investor email field is editable (no account to prefill it)", async () => {
    renderForms("investor");

    const email = screen.getByLabelText("Email");
    expect(email).toBeEnabled();
    expect(email).not.toHaveAttribute("readonly");
  });
});
