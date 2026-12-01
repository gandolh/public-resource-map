import type { FastifyPluginAsync } from "fastify";
import fp from "fastify-plugin";
import type BetterSqlite3 from "better-sqlite3";
import {
  createAccounts,
  createSqliteStore,
  createWardClient,
  createWardIdentities,
  wardAuth,
  type Accounts,
  type SqliteHandle,
  type WardClient,
  type WardIdentities,
} from "../../../vendor/ward/ward-auth.js";
import type { Config } from "../../config.js";

export const API_PREFIX = "/prm-api";

export const PUBLIC_ROUTES = [
  "GET /health",
  "GET /api/places",
  "GET /api/places/:id",
  "GET /api/places/:id/events",
  "GET /api/events",
  "GET /api/events/:id",
  "GET /api/whats-on",
  "GET /api/archive",
] as const;

export const ROLES = { user: "user", admin: "admin" } as const;

export interface AuthOptions {
  sqlite: BetterSqlite3.Database;
  wardClient?: WardClient | null;
  config: Pick<Config, "publicOrigin" | "appBase" | "ward" | "trustedProxies">;
}

export interface Auth {
  accounts: Accounts;
  identities: WardIdentities;
  wardClient: WardClient | undefined;
}

export function storeHandle(sqlite: BetterSqlite3.Database): SqliteHandle {
  return sqlite as unknown as SqliteHandle;
}

export async function createAuth(options: AuthOptions): Promise<Auth> {
  const accounts = createAccounts({ store: createSqliteStore(storeHandle(options.sqlite)) });
  const identities = createWardIdentities({ accounts });

  let wardClient: WardClient | undefined;
  if (options.wardClient === undefined) {
    const { ward } = options.config;
    wardClient = ward === undefined ? undefined : await createWardClient(ward);
  } else {
    wardClient = options.wardClient ?? undefined;
  }
  return { accounts, identities, wardClient };
}

export interface AuthPluginOptions {
  auth: Auth;
  config: AuthOptions["config"];
}

const registerAuth: FastifyPluginAsync<AuthPluginOptions> = async (app, { auth, config }) => {
  const base = config.appBase;
  await app.register(wardAuth, {
    accounts: auth.accounts,
    cookieName: "prm_session",
    cookiePath: API_PREFIX,
    publicOrigin: config.publicOrigin,
    trustedProxies: config.trustedProxies,
    publicRoutes: [...PUBLIC_ROUTES],
    registration: { role: ROLES.user },
    ...(auth.wardClient && {
      ward: {
        client: auth.wardClient,
        identities: auth.identities,
        loginPath: `${base}login`,
        settingsPath: `${base}settings`,
        afterSignInPath: base,
        roleFor: (wardRole: string) => (wardRole === ROLES.admin ? ROLES.admin : ROLES.user),
      },
    }),
  });
};

export const authPlugin = fp(registerAuth, { name: "auth" });

export { requireRole } from "../../../vendor/ward/ward-auth.js";
export { subjectOf } from "./session.js";
export { WardUnavailableError, type WardClient } from "../../../vendor/ward/ward-auth.js";
