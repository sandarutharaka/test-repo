import "server-only";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { buildAuthOptions } from "./authOptions";
import { getClient, getDb } from "./db";
import { env } from "./env";

function create() {
  const options = buildAuthOptions({
    db: getDb(),
    client: getClient(),
    secret: env.authSecret,
    baseURL: env.siteUrl,
    production: env.isProduction,
  });
  return betterAuth({
    ...options,
    // nextCookies must be the last plugin.
    plugins: [...options.plugins, nextCookies()],
  });
}

type Auth = ReturnType<typeof create>;
const store = globalThis as typeof globalThis & {
  __nexiumAuth?: { auth: Auth; client: ReturnType<typeof getClient> };
};

/** Created on first use, so the site still builds before the keys are added. */
export function getAuth(): Auth {
  // Built again when the database connection had to be replaced.
  const client = getClient();
  if (store.__nexiumAuth?.client !== client) {
    store.__nexiumAuth = { auth: create(), client };
  }
  return store.__nexiumAuth.auth;
}
