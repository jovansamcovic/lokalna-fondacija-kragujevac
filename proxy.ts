import createMiddleware from "next-intl/middleware";

import { routing } from "./src/i18n/routing";

// Next 16: `middleware.ts` je preimenovan u `proxy.ts`.
export default createMiddleware(routing);

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
