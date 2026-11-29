import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ApplyForm } from "@/components/marketing/apply-form";
import { applyLabelsFor } from "@/components/marketing/apply-labels";
import { submitInterestRegistration } from "@/actions/submit-interest-registration";

vi.mock("@/actions/submit-application", () => ({
  submitApplication: vi.fn(),
}));
vi.mock("@/actions/submit-interest-registration", () => ({
  submitInterestRegistration: vi.fn(),
}));
vi.mock("sonner", () => ({
  toast: { error: vi.fn(), success: vi.fn() },
}));

function renderRegister() {
  return render(
    <ApplyForm
      locale="en"
      mode="register"
      labels={applyLabelsFor("en", "register")}
    />,
  );
}

async function fillRegister(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText("Founder name"), "Ada Lovelace");
  await user.type(screen.getByLabelText("Founder role"), "CEO");
  await user.type(screen.getByLabelText("Email"), "ada@example.com");
  await user.type(screen.getByLabelText("Phone / WhatsApp"), "+233201234567");
  await user.type(screen.getByLabelText("Your country"), "Ghana");
  await user.type(screen.getByLabelText("Startup name"), "Analytical Engines");
  await user.type(screen.getByLabelText("Company country"), "Ghana");
  await user.type(screen.getByLabelText("Sector"), "Fintech");
  await user.click(
    screen.getByText(/I agree that ASIP may store and use this information/),
  );
}

describe("ApplyForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("keeps Register Interest short: no long-form pitch field (Text Pack v2)", () => {
    renderRegister();
    expect(screen.queryByLabelText(/short note/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/problem & product/i)).not.toBeInTheDocument();
  });

  it("shows apply narrative fields in apply mode", () => {
    render(
      <ApplyForm
        locale="en"
        mode="apply"
        labels={applyLabelsFor("en", "apply")}
      />,
    );
    expect(screen.getByLabelText(/problem & product/i)).toBeInTheDocument();
    expect(screen.queryByLabelText(/short note/i)).not.toBeInTheDocument();
  });

  it("lets visitors type their own email (no account, nothing prefilled)", () => {
    renderRegister();
    const email = screen.getByLabelText("Email");
    expect(email).toHaveValue("");
    expect(email).not.toHaveAttribute("readonly");
    expect(email).toBeEnabled();
  });

  it("renders a hidden honeypot that is out of reach for people", () => {
    const { container } = renderRegister();
    const trap = container.querySelector("[data-intake-honeypot]");
    expect(trap).toHaveAttribute("aria-hidden", "true");
    const input = trap?.querySelector("input");
    expect(input).toHaveAttribute("name", "fax_number");
    expect(input).toHaveAttribute("tabindex", "-1");
    expect(input).toHaveAttribute("autocomplete", "off");
    // Not reachable by role queries (hidden from assistive tech).
    expect(
      screen.queryByRole("textbox", { name: /fax/i }),
    ).not.toBeInTheDocument();
  });

  it("submits without login and sends bot signals with the values", async () => {
    vi.mocked(submitInterestRegistration).mockResolvedValue({
      status: "success",
      message: "Thank you - your interest has been registered.",
      updated: false,
    });
    const user = userEvent.setup();
    renderRegister();

    await fillRegister(user);
    await user.click(screen.getByRole("button", { name: "Register interest" }));

    await waitFor(() => expect(submitInterestRegistration).toHaveBeenCalled());
    const [values, signals] = vi.mocked(submitInterestRegistration).mock
      .calls[0]!;
    expect(values).toMatchObject({
      email: "ada@example.com",
      companyName: "Analytical Engines",
      consent: true,
    });
    expect(signals).toEqual({ hp: "", elapsedMs: expect.any(Number) });
    expect(
      await screen.findByText(/Your interest has been registered/),
    ).toBeInTheDocument();
  });

  it("shows the server's 'updated' message when the email was already registered", async () => {
    vi.mocked(submitInterestRegistration).mockResolvedValue({
      status: "success",
      message: "Thanks, we've updated your details.",
      updated: true,
    });
    const user = userEvent.setup();
    renderRegister();

    await fillRegister(user);
    await user.click(screen.getByRole("button", { name: "Register interest" }));

    expect(
      await screen.findByText("Thanks, we've updated your details."),
    ).toBeInTheDocument();
  });
});
