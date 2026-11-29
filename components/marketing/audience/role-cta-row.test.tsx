import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/en" }));

import { AudienceProvider } from "@/components/marketing/audience/audience-provider";
import { RoleCtaRow } from "@/components/marketing/audience/role-cta-row";
import {
  AUDIENCE_STORAGE_KEY,
  AUDIENCE_VERSION,
} from "@/lib/audience/audience-storage";

const founder = { href: "/en/register-interest", label: "Register interest" };
const investor = { href: "/en/founders", label: "Explore the portfolio" };

function seed(role: string) {
  window.localStorage.setItem(
    AUDIENCE_STORAGE_KEY,
    JSON.stringify({ role, at: Date.now(), v: AUDIENCE_VERSION }),
  );
}

function renderRow() {
  return render(
    <AudienceProvider locale="en">
      <RoleCtaRow founder={founder} investor={investor} />
    </AudienceProvider>,
  );
}

const labels = () => screen.getAllByRole("link").map((l) => l.textContent);

describe("RoleCtaRow", () => {
  beforeEach(() => window.localStorage.clear());
  afterEach(() => window.localStorage.clear());

  it("leads with the founder CTA when no role is stored", async () => {
    seed("skip");
    renderRow();
    expect(await screen.findAllByRole("link")).toHaveLength(2);
    expect(labels()).toEqual(["Register interest", "Explore the portfolio"]);
  });

  it("leads with the investor CTA for investors", async () => {
    seed("investor");
    renderRow();
    await vi.waitFor(() =>
      expect(labels()).toEqual(["Explore the portfolio", "Register interest"]),
    );
  });

  it("keeps the founder CTA first for founders", async () => {
    seed("founder");
    renderRow();
    expect(await screen.findAllByRole("link")).toHaveLength(2);
    expect(labels()).toEqual(["Register interest", "Explore the portfolio"]);
  });
});
