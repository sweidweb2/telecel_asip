import { permanentRedirect } from "next/navigation";

import { publicPath } from "@/constants/routes";
import { getRequestLocale } from "@/lib/i18n/request-locale";

/** Public signup is retired — visitors register interest without an account. */
export default async function SignupRedirectPage() {
  const locale = await getRequestLocale();
  permanentRedirect(publicPath(locale, "register-interest"));
}
