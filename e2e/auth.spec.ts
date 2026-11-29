import { createClient } from "@supabase/supabase-js";
import { expect, test } from "@playwright/test";
import { nanoid } from "nanoid";

import { loginAsEditor, submitLoginForm } from "./helpers";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

/** Real project credentials — not CI placeholders used for lint/build. */
function hasAuthE2ECredentials(): boolean {
  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    return false;
  }

  return (
    !supabaseUrl.includes("placeholder") && !anonKey.startsWith("placeholder")
  );
}

function createAdminClient() {
  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required for auth E2E.",
    );
  }

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

/** Legacy `viewer` rows can still exist in the database; they must not sign in. */
async function createConfirmedViewer(email: string, password: string) {
  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: "E2E Legacy Viewer" },
    app_metadata: { app_role: "viewer" },
  });

  if (error) throw error;
  return data.user?.id;
}

test.describe("auth (staff only)", () => {
  test.beforeEach(() => {
    test.skip(
      !hasAuthE2ECredentials(),
      "Auth E2E needs real NEXT_PUBLIC_SUPABASE_* and SUPABASE_SERVICE_ROLE_KEY (not CI placeholders).",
    );
  });

  test(
    "legacy viewer accounts are refused at login and get no session",
    { tag: "@writes" },
    async ({ page }) => {
      test.setTimeout(90_000);
      const email = `e2e.viewer.${nanoid(8).toLowerCase()}@example.com`;
      const password = "Testpass1";
      const userId = await createConfirmedViewer(email, password);

      try {
        await page.context().clearCookies();
        await page.goto("/en/login?next=%2Fdashboard");
        await page.getByLabel("Email").fill(email);
        await page.getByLabel("Password", { exact: true }).fill(password);
        await submitLoginForm(page);

        await expect(
          page.locator("[data-sonner-toast]").filter({
            hasText: /Sign-in is for the ASIP team only/i,
          }),
        ).toBeVisible({ timeout: 20_000 });
        await expect(page).toHaveURL(/\/en\/login/);

        await page.goto("/dashboard");
        await expect(page).toHaveURL(/\/(en|fr)\/login\?next=%2Fdashboard/, {
          timeout: 20_000,
        });
      } finally {
        if (userId) await createAdminClient().auth.admin.deleteUser(userId);
      }
    },
  );

  test(
    "editor can open dashboard and log out",
    { tag: "@smoke" },
    async ({ page }) => {
      test.setTimeout(60_000);
      // Fresh UI session — must not revoke the shared editor storageState
      // used by parallel smoke workers.
      await loginAsEditor(page, "/dashboard", { freshSession: true });
      await expect(
        page.getByRole("heading", { name: "Dashboard", exact: true }),
      ).toBeVisible({ timeout: 20_000 });

      await page.getByRole("button", { name: "Open account menu" }).click();
      await page.getByText("Log out", { exact: true }).click();

      await expect(page).toHaveURL(/\/(en|fr)\/login/, { timeout: 15_000 });

      await page.goto("/dashboard");
      await expect(page).toHaveURL(/\/(en|fr)\/login\?next=%2Fdashboard/);
    },
  );
});

test("retired signup URLs send visitors to Register Interest", async ({
  page,
}) => {
  for (const path of ["/en/signup", "/fr/signup"]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/(en|fr)\/(register-interest|apply)/, {
      timeout: 20_000,
    });
  }
});

test("public chrome has no Login or Sign up links", async ({ page }) => {
  await page.context().clearCookies();
  await page.goto("/en");
  await expect(page.locator('a[href$="/signup"]')).toHaveCount(0);
  await expect(page.locator('header a[href$="/login"]')).toHaveCount(0);
});

test("french staff login page renders localized copy", async ({ page }) => {
  await page.goto("/fr/login");
  await expect(
    page.getByText("Connexion équipe", { exact: true }).first(),
  ).toBeVisible();
  await expect(page.getByLabel("E-mail")).toBeVisible();
  await expect(page.getByLabel("Mot de passe", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Se connecter" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: /S.inscrire/ })).toHaveCount(0);
  await expect(
    page.getByText(/La connexion est réservée à l’équipe ASIP/),
  ).toBeVisible();
});
