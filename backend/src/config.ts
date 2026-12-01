import path from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import { wardClientOptionsFromEnv, type WardClientOptions } from "../vendor/ward/ward-auth.js";

const BACKEND_ROOT = fileURLToPath(new URL("../", import.meta.url));

const DEFAULT_DATABASE_PATH = path.resolve(BACKEND_ROOT, "data/app.db");

const DEFAULT_OVERPASS_URL = "https://overpass-api.de/api/interpreter";
const DEFAULT_INGEST_USER_AGENT = "CivicMap-prm/0.1 (admin-triggered event ingestion)";

export interface Config {
  host: string;
  port: number;
  corsOrigin: string;
  databasePath: string;
  production: boolean;
  publicOrigin: string;
  appBase: string;
  appUrl: string;
  trustedProxies: string[];
  ingestUserAgent: string;
  nominatimUserAgent: string | undefined;
  overpassUrl: string;
  ward: WardClientOptions | undefined;
}

export class ConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConfigError";
  }
}

function unset(value: unknown): unknown {
  return typeof value === "string" && value.trim() === "" ? undefined : value;
}

const text = (fallback: string) => z.preprocess(unset, z.string().trim().default(fallback));
const optionalText = z.preprocess(unset, z.string().trim().optional());

const databaseSchema = z.object({
  DATABASE_PATH: text(DEFAULT_DATABASE_PATH),
  NODE_ENV: z.string().optional(),
});

const serverSchema = databaseSchema.extend({
  HOST: text("0.0.0.0"),
  PORT: z.preprocess(unset, z.coerce.number<string>().int().min(1).max(65535).default(3001)),
  CORS_ORIGIN: text("http://localhost:5173"),
  PUBLIC_ORIGIN: z.preprocess(
    unset,
    z.string({ error: "PUBLIC_ORIGIN is not set: prm's sign-in needs its public origin (see .env.example)." }).trim(),
  ),
  PRM_BASE: text("/prm/"),
  APP_URL: optionalText,
  AUTH_TRUSTED_PROXIES: z.preprocess(unset, z.string().default("")),
  INGEST_USER_AGENT: text(DEFAULT_INGEST_USER_AGENT),
  NOMINATIM_USER_AGENT: optionalText,
  OVERPASS_URL: text(DEFAULT_OVERPASS_URL),
});

function parse<T extends z.ZodType>(schema: T, env: NodeJS.ProcessEnv): z.output<T> {
  const parsed = schema.safeParse(env);
  if (!parsed.success) throw new ConfigError(z.prettifyError(parsed.error));
  return parsed.data;
}

export interface DatabaseConfig {
  databasePath: string;
  production: boolean;
}

function databaseConfig(data: z.output<typeof databaseSchema>): DatabaseConfig {
  return { databasePath: path.resolve(data.DATABASE_PATH), production: data.NODE_ENV === "production" };
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const data = parse(serverSchema, env);
  const appBase = data.PRM_BASE.endsWith("/") ? data.PRM_BASE : `${data.PRM_BASE}/`;
  const appUrl = (data.APP_URL ?? `${data.PUBLIC_ORIGIN.replace(/\/+$/, "")}${appBase}`).replace(/\/+$/, "");
  return {
    ...databaseConfig(data),
    host: data.HOST,
    port: data.PORT,
    corsOrigin: data.CORS_ORIGIN,
    publicOrigin: data.PUBLIC_ORIGIN,
    appBase,
    appUrl,
    trustedProxies: data.AUTH_TRUSTED_PROXIES.split(",")
      .map((entry) => entry.trim())
      .filter((entry) => entry !== ""),
    ingestUserAgent: data.INGEST_USER_AGENT,
    nominatimUserAgent: data.NOMINATIM_USER_AGENT,
    overpassUrl: data.OVERPASS_URL,
    ward: wardClientOptionsFromEnv(env),
  };
}

export function loadOverpassUrl(env: NodeJS.ProcessEnv = process.env): string {
  return parse(z.object({ OVERPASS_URL: text(DEFAULT_OVERPASS_URL) }), env).OVERPASS_URL;
}

export function loadDatabaseConfig(env: NodeJS.ProcessEnv = process.env): DatabaseConfig {
  return databaseConfig(parse(databaseSchema, env));
}

export interface SeedConfig extends DatabaseConfig {
  seedUsername: string | undefined;
  seedPassword: string | undefined;
  seedRole: string | undefined;
  demoUsername: string | undefined;
  demoPassword: string | undefined;
}

const seedSchema = databaseSchema.extend({
  SEED_USERNAME: optionalText,
  SEED_PASSWORD: optionalText,
  SEED_ROLE: optionalText,
  SEED_DEMO_USERNAME: optionalText,
  SEED_DEMO_PASSWORD: z.preprocess(unset, z.string().optional()),
});

export function loadSeedConfig(env: NodeJS.ProcessEnv = process.env): SeedConfig {
  const data = parse(seedSchema, env);
  return {
    ...databaseConfig(data),
    seedUsername: data.SEED_USERNAME,
    seedPassword: data.SEED_PASSWORD,
    seedRole: data.SEED_ROLE,
    demoUsername: data.SEED_DEMO_USERNAME,
    demoPassword: data.SEED_DEMO_PASSWORD,
  };
}
