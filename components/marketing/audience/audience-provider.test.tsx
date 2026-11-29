import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const pathname = vi.hoisted(() => ({ current: "/en" }));

vi.mock("next/navigation", () => ({
  usePathname: () => pathname.current,
}));

import {
  AudienceProvider,
  useAudience,
} from "@/components/marketing/audience/audience-provider";
import { AudienceSwitch } from "@/components/marketing/audience/audience-switch";
import {
  AUDIENCE_ROLE_TTL_MS,
  AUDIENCE_STORAGE_KEY,
  AUDIENCE_VERSION,
} from "@/lib/audience/audience-storage";

function stored() {
  const raw = window.localStorage.getItem(AUDIENCE_STORAGE_KEY);
  return raw ? JSON.parse(raw) : null;
}

function seed(role: string, at = Date.now(), v = AUDIENCE_VERSION) {
  window.localStorage.setItem(
    AUDIENCE_STORAGE_KEY,
    JSON.stringify({ role, at, v }),
  );
}

function RoleProbe() {
  const { role, choice, ready } = useAudience();
  return (
    <p data-testid="probe">
      {ready ? "ready" : "ssr"}:{choice ?? "none"}:{role ?? "none"}
    </p>
  );
}

function renderSite(locale: "en" | "fr" = "en") {
  return render(
    <AudienceProvider locale={locale}>
      <RoleProbe />
      <a href="#founders" data-audience-choice="founder">
        Hero founder
      </a>
      <a href="#investors" data-audience-choice="investor">
        Hero investor
      </a>
      <footer>
        <AudienceSwitch locale={locale} />
      </footer>
    </AudienceProvider>,
  );
}

const dialog = () => screen.queryByRole("dialog");

beforeEach(() => {
  window.localStorage.clear();
  pathname.current = "/en";
  delete document.documentElement.dataset.audience;
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("AudienceProvider — arrival modal", () => {
  it("opens on a first visit with Founder, Investor and Just browsing", async () => {
    renderSite();

    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Welcome to ASIP" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /I’m a Founder/ }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /I’m an Investor/ }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Just browsing" }),
    ).toBeInTheDocument();
  });

  it("stores the founder choice for later and applies it to <html>", async () => {
    const user = userEvent.setup();
    renderSite();

    await user.click(await screen.findByRole("button", { name: /I’m a Founder/ }));

    await waitFor(() => expect(dialog()).not.toBeInTheDocument());
    expect(stored()).toMatchObject({ role: "founder", v: AUDIENCE_VERSION });
    expect(typeof stored().at).toBe("number");
    expect(document.documentElement.dataset.audience).toBe("founder");
    expect(screen.getByTestId("probe")).toHaveTextContent(
      "ready:founder:founder",
    );
  });

  it("records Just browsing as skip and leaves <html> neutral", async () => {
    const user = userEvent.setup();
    renderSite();

    await user.click(await screen.findByRole("button", { name: "Just browsing" }));

    await waitFor(() => expect(dialog()).not.toBeInTheDocument());
    expect(stored()).toMatchObject({ role: "skip" });
    expect(document.documentElement.dataset.audience).toBeUndefined();
  });

  it("treats Esc as Just browsing", async () => {
    const user = userEvent.setup();
    renderSite();
    await screen.findByRole("dialog");

    await user.keyboard("{Escape}");

    await waitFor(() => expect(dialog()).not.toBeInTheDocument());
    expect(stored()).toMatchObject({ role: "skip" });
  });

  it("treats the ✕ close button as Just browsing", async () => {
    const user = userEvent.setup();
    renderSite();
    await screen.findByRole("dialog");

    await user.click(screen.getByRole("button", { name: "Close" }));

    await waitFor(() => expect(dialog()).not.toBeInTheDocument());
    expect(stored()).toMatchObject({ role: "skip" });
  });

  it("does not open again for a returning visitor with a valid choice", async () => {
    seed("investor", Date.now() - 10 * 24 * 60 * 60 * 1000);
    renderSite();

    await waitFor(() =>
      expect(screen.getByTestId("probe")).toHaveTextContent(
        "ready:investor:investor",
      ),
    );
    expect(dialog()).not.toBeInTheDocument();
    expect(document.documentElement.dataset.audience).toBe("investor");
  });

  it("asks again once a founder / investor choice is older than 90 days", async () => {
    seed("founder", Date.now() - AUDIENCE_ROLE_TTL_MS - 1000);
    renderSite();

    expect(await screen.findByRole("dialog")).toBeInTheDocument();
  });

  it("asks again when a skip is older than 7 days", async () => {
    seed("skip", Date.now() - 8 * 24 * 60 * 60 * 1000);
    renderSite();

    expect(await screen.findByRole("dialog")).toBeInTheDocument();
  });

  it("asks again when the stored version is outdated", async () => {
    seed("founder", Date.now(), AUDIENCE_VERSION - 1);
    renderSite();

    expect(await screen.findByRole("dialog")).toBeInTheDocument();
  });

  it.each([
    "/en/register-interest",
    "/en/apply",
    "/en/login",
    "/fr/privacy",
    "/en/terms",
    "/dashboard",
    "/admin/users",
  ])("never interrupts %s", async (path) => {
    pathname.current = path;
    renderSite();

    await waitFor(() =>
      expect(screen.getByTestId("probe")).toHaveTextContent("ready:none:none"),
    );
    expect(dialog()).not.toBeInTheDocument();
  });

  it("skips the arrival modal for automated browsers (crawlers, screenshots)", async () => {
    // jsdom has no `navigator.webdriver`; define it like a real automated browser.
    Object.defineProperty(window.navigator, "webdriver", {
      configurable: true,
      get: () => true,
    });
    try {
      renderSite();

      await waitFor(() =>
        expect(screen.getByTestId("probe")).toHaveTextContent(
          "ready:none:none",
        ),
      );
      expect(dialog()).not.toBeInTheDocument();
    } finally {
      delete (window.navigator as { webdriver?: boolean }).webdriver;
    }
  });

  it("uses the French copy", async () => {
    renderSite("fr");

    expect(
      await screen.findByRole("heading", { name: "Bienvenue sur ASIP" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Je suis fondateur/ }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Je visite simplement" }),
    ).toBeInTheDocument();
  });

  it("keeps working when localStorage is blocked, without re-asking", async () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("SecurityError");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("SecurityError");
    });
    const user = userEvent.setup();
    renderSite();

    await user.click(
      await screen.findByRole("button", { name: /I’m an Investor/ }),
    );

    await waitFor(() => expect(dialog()).not.toBeInTheDocument());
    // In-memory fallback for this session.
    expect(screen.getByTestId("probe")).toHaveTextContent(
      "ready:investor:investor",
    );
  });
});

describe("AudienceProvider — hero buttons and switching", () => {
  it("saves the choice when a data-audience-choice element is clicked", async () => {
    seed("skip");
    const user = userEvent.setup();
    renderSite();
    await waitFor(() =>
      expect(screen.getByTestId("probe")).toHaveTextContent("ready:skip"),
    );

    await user.click(screen.getByText("Hero investor"));

    expect(stored()).toMatchObject({ role: "investor" });
    expect(document.documentElement.dataset.audience).toBe("investor");
  });

  it("shows 'Viewing as Founder · Switch' and reopens the chooser", async () => {
    seed("founder");
    const user = userEvent.setup();
    renderSite();

    expect(await screen.findByText("Founder")).toBeInTheDocument();
    expect(screen.getByText(/Viewing as/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Switch" }));
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /I’m a Founder/ }),
    ).toHaveAttribute("aria-pressed", "true");

    await user.click(screen.getByRole("button", { name: /I’m an Investor/ }));
    await waitFor(() => expect(dialog()).not.toBeInTheDocument());
    expect(stored()).toMatchObject({ role: "investor" });
    expect(screen.getByText("Investor")).toBeInTheDocument();
  });

  it("keeps the existing choice when the reopened chooser is dismissed", async () => {
    seed("founder");
    const user = userEvent.setup();
    renderSite();

    await user.click(await screen.findByRole("button", { name: "Switch" }));
    await screen.findByRole("dialog");
    await user.keyboard("{Escape}");

    await waitFor(() => expect(dialog()).not.toBeInTheDocument());
    expect(stored()).toMatchObject({ role: "founder" });
  });

  it("offers to choose a view after Just browsing", async () => {
    seed("skip");
    renderSite();

    expect(
      await screen.findByRole("button", {
        name: "Founder or investor? Choose your view",
      }),
    ).toBeInTheDocument();
  });

  it("syncs a choice made in another tab", async () => {
    seed("skip");
    renderSite();
    await waitFor(() =>
      expect(screen.getByTestId("probe")).toHaveTextContent("ready:skip"),
    );

    act(() => {
      seed("founder");
      window.dispatchEvent(
        new StorageEvent("storage", { key: AUDIENCE_STORAGE_KEY }),
      );
    });

    expect(screen.getByTestId("probe")).toHaveTextContent(
      "ready:founder:founder",
    );
  });
});
