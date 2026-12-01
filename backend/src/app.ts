import Fastify, { type FastifyInstance, type FastifyServerOptions } from "fastify";
import cors from "@fastify/cors";
import { serializerCompiler, validatorCompiler, type ZodTypeProvider } from "@fastify/type-provider-zod";
import { z } from "zod";
import type BetterSqlite3 from "better-sqlite3";
import { SOURCES, type SourceRegistry } from "@public-resource-map/shared";
import type { Config } from "./config.js";
import { createDb, type DB } from "./db/index.js";
import { archiveRoutes } from "./features/archive/index.js";
import { eventRoutes } from "./features/events/index.js";
import { favoriteRoutes } from "./features/favorites/index.js";
import { adminIngestRoutes, defaultIngestDeps, type IngestDeps } from "./features/ingest/index.js";
import { notificationRoutes } from "./features/notifications/index.js";
import { adminOsmRoutes, overpassFetcher, type SyncDeps } from "./features/osm/index.js";
import { placeRoutes } from "./features/places/index.js";
import { createMailSweeper, type MailSweeper } from "./features/reminders/index.js";
import { whatsOnRoutes } from "./features/whats-on/index.js";
import { authPlugin, createAuth, WardUnavailableError, type WardClient } from "./plugins/auth/index.js";
import { adoptWardSubjects } from "./plugins/auth/subjects.js";
import { errors } from "./plugins/errors.js";

const healthSchema = z.object({ status: z.literal("ok") });

export interface AppContext {
  config: Config;
  db: DB;
  notifyMail: MailSweeper;
  ingest: IngestDeps;
  osm: SyncDeps;
  sources: SourceRegistry;
}

export interface App {
  app: FastifyInstance;
  context: AppContext;
}

type ServerOptions = Pick<
  FastifyServerOptions,
  "logger" | "trustProxy" | "connectionTimeout" | "requestTimeout" | "keepAliveTimeout"
>;

export interface BuildAppOptions {
  db?: { db: DB; sqlite: BetterSqlite3.Database };
  server?: ServerOptions;
  ward?: WardClient | null;
  ingest?: Partial<IngestDeps>;
  osm?: Partial<SyncDeps>;
  sources?: SourceRegistry;
}

export async function buildApp(config: Config, opts: BuildAppOptions = {}): Promise<App> {
  const app = Fastify(opts.server);
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);
  await app.register(errors);

  const { db, sqlite } = opts.db ?? createDb(config.databasePath);

  await app.register(cors, {
    origin: config.corsOrigin,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    credentials: true,
  });

  const auth = await createAuth({ sqlite, wardClient: opts.ward, config });
  await app.register(authPlugin, { auth, config });

  const adopted = await adoptWardSubjects(sqlite, auth.identities);
  if (adopted.created.length > 0) {
    app.log.info(`accounts: ${adopted.created.length} Ward subject(s) became local users`);
  }
  if (adopted.skipped.length > 0) {
    app.log.error({ subjects: adopted.skipped }, "accounts: no free placeholder name for these Ward subjects");
  }

  const ward = auth.wardClient;
  const notifyMail = createMailSweeper(
    db,
    (userId, message) =>
      ward
        ? auth.identities.notifyUser(ward, userId, message)
        : Promise.reject(new WardUnavailableError("Ward is not configured")),
    app.log,
    config.appUrl,
  );
  app.addHook("onClose", async () => {
    await notifyMail.idle();
    if (!opts.db) sqlite.close();
  });

  const context: AppContext = {
    config,
    db,
    notifyMail,
    ingest: { ...defaultIngestDeps(config), ...opts.ingest },
    osm: { fetchOverpass: overpassFetcher(config.overpassUrl), ...opts.osm },
    sources: opts.sources ?? SOURCES,
  };

  const api = { ...context, prefix: "/api" };
  await app.register(placeRoutes, api);
  await app.register(adminOsmRoutes, api);
  await app.register(adminIngestRoutes, api);
  await app.register(eventRoutes, api);
  await app.register(whatsOnRoutes, api);
  await app.register(favoriteRoutes, api);
  await app.register(notificationRoutes, api);
  await app.register(archiveRoutes, api);

  app
    .withTypeProvider<ZodTypeProvider>()
    .get("/health", { schema: { response: { 200: healthSchema } } }, async () => ({ status: "ok" as const }));

  return { app, context };
}
