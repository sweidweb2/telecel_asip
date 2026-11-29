import { permanentRedirect } from "next/navigation";

import { publicPath } from "@/constants/routes";
import { localeFromParams } from "@/lib/i18n/locale-params";

type PageProps = {
  params: Promise<{ locale: string }>;
};

/**
 * Public signup is retired: visitors register interest without an account.
 * Old `/:locale/signup` links land on the public intake form.
 */
export default async function SignupRetiredPage({ params }: PageProps) {
  const locale = await localeFromParams(params);
  permanentRedirect(publicPath(locale, "register-interest"));
}
