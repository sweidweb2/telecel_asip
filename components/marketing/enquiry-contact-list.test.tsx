import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ContactInfoCard } from "@/components/marketing/contact-info-card";
import { contactLabelsFor } from "@/components/marketing/contact-labels";

describe("confirmed enquiry contacts", () => {
  it("shows the media and investor contacts on the Contact page", () => {
    render(<ContactInfoCard labels={contactLabelsFor("en")} />);

    expect(screen.getByText("Alix Bourg")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "abourg@telecelglobal.com" })).toHaveAttribute(
      "href",
      "mailto:abourg@telecelglobal.com",
    );
    expect(screen.getByText("Eleanor Azar")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "eazar@telecelglobal.com" })).toBeInTheDocument();
    expect(screen.getByText("Huda Ghanem")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Hghanem@telecelglobal.com" })).toBeInTheDocument();
    // The general route keeps its current address.
    expect(screen.getByRole("link", { name: "info@telecelgroup.com" })).toBeInTheDocument();
  });
});
