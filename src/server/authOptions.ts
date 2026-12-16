/**
 * Sign-in settings, shared by the website (src/server/auth.ts) and the setup
 * script (scripts/setup.mjs). This file must stay free of Next.js imports and
 * of "@/..." paths so plain Node can load it.
 */
import type { Db, MongoClient } from "mongodb";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { admin } from "better-auth/plugins";
import { createAccessControl } from "better-auth/plugins/access";
import { adminAc, defaultStatements } from "better-auth/plugins/admin/access";

export const MIN_PASSWORD_LENGTH = 10;
export const MAX_PASSWORD_LENGTH = 128;

const ac = createAccessControl(defaultStatements);

/** Owners manage members. Editors only manage content. */
export const roles = {
  owner: ac.newRole({ ...adminAc.statements }),
  editor: ac.newRole({ user: [], session: [] }),
};
export type Role = keyof typeof roles;

export function buildAuthOptions(settings: {
  db: Db;
  client: MongoClient;
  secret: string;
  baseURL: string;
  production: boolean;
}) {
  return {
    appName: "Nexium44 Admin",
    baseURL: settings.baseURL,
    secret: settings.secret,
    database: mongodbAdapter(settings.db, { client: settings.client }),
    emailAndPassword: {
      enabled: true,
      // Nobody can create their own account. Owners add members.
      disableSignUp: true,
      minPasswordLength: MIN_PASSWORD_LENGTH,
      maxPasswordLength: MAX_PASSWORD_LENGTH,
      revokeSessionsOnPasswordReset: true,
    },
    session: {
      expiresIn: 60 * 60 * 24 * 7,
      updateAge: 60 * 60 * 24,
      // Every request checks the database, so a removed member or a revoked
      // session stops working at once.
      cookieCache: { enabled: false },
    },
    rateLimit: {
      enabled: true,
      // Counted in the database, so limits hold across server instances.
      storage: "database" as const,
      window: 60,
      max: 100,
      customRules: {
        "/sign-in/email": { window: 60, max: 5 },
        "/change-password": { window: 60, max: 5 },
        "/verify-password": { window: 60, max: 5 },
      },
    },
    advanced: {
      useSecureCookies: settings.production,
      cookiePrefix: "nexium44",
      ipAddress: {
        ipAddressHeaders: ["cf-connecting-ip", "x-real-ip", "x-forwarded-for"],
      },
    },
    plugins: [
      admin({
        ac,
        roles,
        defaultRole: "editor",
        adminRoles: ["owner"],
      }),
    ],
  };
}
