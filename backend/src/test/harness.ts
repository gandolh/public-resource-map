import type { FastifyInstance } from "fastify";
import type BetterSqlite3 from "better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";
import { createDb, type DB } from "../db/index.js";
import { buildApp, type AppContext, type BuildAppOptions } from "../app.js";
import { loadConfig, type Config } from "../config.js";
import { storeHandle } from "../plugins/auth/index.js";
import {
  createAccounts,
  createSqliteStore,
  createWardIdentities,
  type Accounts,
  type WardIdentities,
} from "../../vendor/ward/ward-auth.js";

const migrationsFolder = fileURLToPath(new URL("../../drizzle", import.meta.url));

export const TEST_ORIGIN = "http://localhost:5173";

export interface SignedIn {
  cookie: string;
  id: string;
}

export interface TestApp {
  app: FastifyInstance;
  context: AppContext;
  db: DB;
  sqlite: BetterSqlite3.Database;
  accounts: Accounts;
  identities: WardIdentities;
  signIn: (role?: "user" | "admin", id?: string) => Promise<SignedIn>;
  close: () => Promise<void>;
}

export async function buildTestApp(
  opts: Pick<BuildAppOptions, "ingest" | "osm" | "ward" | "sources"> & {
    before?: (db: DB) => void;
    config?: Partial<Config>;
  } = {},
): Promise<TestApp> {
  const { db, sqlite } = createDb(":memory:");
  migrate(db, { migrationsFolder });
  opts.before?.(db);

  const config: Config = { ...loadConfig({ PUBLIC_ORIGIN: TEST_ORIGIN }), ...opts.config };
  const { app, context } = await buildApp(config, {
    db: { db, sqlite },
    ward: opts.ward ?? null,
    ingest: opts.ingest,
    osm: opts.osm,
    sources: opts.sources,
  });
  await app.ready();

  const accounts = createAccounts({ store: createSqliteStore(storeHandle(sqlite)) });
  const identities = createWardIdentities({ accounts });

  return {
    app,
    context,
    db,
    sqlite,
    accounts,
    identities,
    async signIn(role = "user", id = randomUUID()) {
      const user =
        (await accounts.findUserById(id)) ?? (await accounts.createUser({ id, username: `${role}-${id}`, role }));
      const { token } = await accounts.startSession(user.id);
      return { cookie: `prm_session=${token}`, id: user.id };
    },
    close: async () => {
      await app.close();
      sqlite.close();
    },
  };
}
