import { expect, test, type Page } from "@playwright/test";

import {
  e2eAdminClient,
  e2eSuffix,
  hasE2ECredentials,
  setApplicationsOpenViaSettings,
} from "./helpers";

test.describe.configure({ mode: "serial" });

/** Intake is public: open as an anonymous visitor on the investor tab. */
async function openInvestorTab(page: Page, path: string) {
  await page.context().clearCookies();
  await page.goto(`${path}?as=investor`);
  await expect(
    page.getByRole("tab", { name: "I’m an Investor" }),
  ).toHaveAttribute("aria-selected", "true");
}

/** The server drops submissions made in under 2 seconds as bots. */
async function waitPastBotTimer(page: Page) {
  await page.waitForTimeout(2_200);
}

test.describe("public investor intake submit", { tag: "@writes" }, () => {
  test.beforeEach(() => {
    test.skip(
      !hasE2ECredentials(),
      "Investor intake E2E requires real Supabase credentials.",
    );
  });

  test("investor can submit interest without an account when applications are closed", async ({
    page,
  }) => {
    test.setTimeout(180_000);
    const admin = e2eAdminClient();
    const suffix = e2eSuffix();
    const organization = `Inv Interest Org ${suffix}`;
    const email = `inv.intake.${suffix}@example.com`;

    const { data: before } = await admin
      .from("site_settings")
      .select("open_applications, newsletter_signup_enabled")
      .eq("id", 1)
      .maybeSingle();
    const previousOpen = Boolean(before?.open_applications);
    const previousNewsletter = Boolean(before?.newsletter_signup_enabled);

    try {
      await setApplicationsOpenViaSettings(page, false);
      await openInvestorTab(page, "/en/register-interest");

      await expect(
        page.getByRole("heading", { name: "Register investor interest" }),
      ).toBeVisible();
      await page.locator("#investor-fullName").fill("Investor Interest E2E");
      await page.locator("#investor-email").fill(email);
      await page.locator("#investor-org").fill(organization);
      await page
        .locator("#investor-focus")
        .fill("Looking for FinTech seed founders across West Africa markets.");
      await page
        .getByRole("checkbox", {
          name: /I agree that ASIP may store and use this information/i,
        })
        .click();
      await waitPastBotTimer(page);
      await page.getByRole("button", { name: "Register interest" }).click();
      await expect(
        page.getByRole("heading", { name: "Interest registered" }),
      ).toBeVisible({ timeout: 20_000 });

      const { data: rows, error } = await admin
        .from("investor_interests")
        .select("id, organization, email, user_id")
        .eq("email", email);
      if (error) throw error;
      expect(rows).toHaveLength(1);
      expect(rows?.[0]?.organization).toBe(organization);
      expect(rows?.[0]?.user_id).toBeNull();
    } finally {
      await admin.from("investor_interests").delete().eq("email", email);
      await admin
        .from("site_settings")
        .update({
          open_applications: previousOpen,
          newsletter_signup_enabled: previousNewsletter,
        })
        .eq("id", 1);
    }
  });

  test("investor can submit engagement without an account when applications are open", async ({
    page,
  }) => {
    test.setTimeout(180_000);
    const admin = e2eAdminClient();
    const suffix = e2eSuffix();
    const organization = `Inv Engage Org ${suffix}`;
    const email = `inv.engage.${suffix}@example.com`;

    const { data: before } = await admin
      .from("site_settings")
      .select("open_applications, newsletter_signup_enabled")
      .eq("id", 1)
      .maybeSingle();
    const previousOpen = Boolean(before?.open_applications);
    const previousNewsletter = Boolean(before?.newsletter_signup_enabled);

    try {
      await setApplicationsOpenViaSettings(page, true);
      await openInvestorTab(page, "/en/apply");

      await page.locator("#investor-fullName").fill("Investor Engagement E2E");
      await page.locator("#investor-email").fill(email);
      await page.locator("#investor-org").fill(organization);
      await page.getByRole("checkbox", { name: "Seed" }).click();
      await page.getByRole("checkbox", { name: "FinTech" }).click();
      await page.getByRole("checkbox", { name: "West Africa" }).click();
      await page.locator("#investor-thesis").fill(
        "We back early-stage African FinTech founders building payments and credit infrastructure for SMEs.",
      );
      await page
        .getByRole("checkbox", {
          name: /I agree that ASIP may store and use this information/i,
        })
        .click();
      await waitPastBotTimer(page);
      await page
        .getByRole("button", { name: "Submit engagement request" })
        .click();
      await expect(
        page.getByRole("heading", { name: "Request submitted" }),
      ).toBeVisible({ timeout: 20_000 });

      const { data: rows, error } = await admin
        .from("investor_engagements")
        .select("id, organization, email")
        .eq("email", email);
      if (error) throw error;
      expect(rows).toHaveLength(1);
      expect(rows?.[0]?.organization).toBe(organization);
    } finally {
      await admin.from("investor_engagements").delete().eq("email", email);
      await admin
        .from("site_settings")
        .update({
          open_applications: previousOpen,
          newsletter_signup_enabled: previousNewsletter,
        })
        .eq("id", 1);
    }
  });
});
