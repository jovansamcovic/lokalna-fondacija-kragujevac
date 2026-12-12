import createMiddleware from "next-intl/middleware";

import { routing } from "./src/i18n/routing";

// Next 16: `middleware.ts` je preimenovan u `proxy.ts`.
export default createMiddleware(routing);

export const config = {
  // /admin i /api su Payload; ne idu kroz izbor pisma.
  matcher: ["/((?!api|admin|_next|_vercel|.*\\..*).*)"],
};
