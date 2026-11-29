import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  HomeEcosystemValueSection,
  HomePathwaysSection,
} from "@/components/marketing/home-v2-sections";
import { homeV2CopyFor } from "@/constants/home-v2-copy";
import { partnersCopyFor } from "@/constants/partners-copy";

const copy = homeV2CopyFor("en");

describe("homepage rows use Text Pack wording only", () => {
  it("shows the founder journey stages from the pack", () => {
    const { container } = render(
      <HomePathwaysSection locale="en" founder={copy.founder} investor={copy.investor} />,
    );
    const steps = within(container.querySelector("#founders ol") as HTMLElement)
      .getAllByRole("listitem")
      .map((li) => li.textContent);
    expect(steps).toEqual(["Discover", "Build", "Test", "Accelerate", "Scale"]);
  });

  it("lists the pack Partner contribution model under More than logos", () => {
    render(<HomeEcosystemValueSection locale="en" copy={copy.ecosystem} />);
    for (const row of partnersCopyFor("en").types.rows) {
      expect(screen.getByText(row.type)).toBeInTheDocument();
      expect(screen.getByText(row.value)).toBeInTheDocument();
    }
    expect(screen.getByText("Technology partners")).toBeInTheDocument();
    expect(
      screen.getByText("Practical operating experience founders can apply immediately."),
    ).toBeInTheDocument();
  });

  it("has French rows too", () => {
    render(<HomeEcosystemValueSection locale="fr" copy={homeV2CopyFor("fr").ecosystem} />);
    expect(screen.getByText("Investisseurs")).toBeInTheDocument();
  });
});
