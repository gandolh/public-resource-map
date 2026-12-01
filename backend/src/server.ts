import closeWithGrace from "close-with-grace";
import { buildApp } from "./app.js";
import { ConfigError, loadConfig, type Config } from "./config.js";
import { startReminderSweep } from "./features/reminders/index.js";

let config: Config;
try {
  config = loadConfig();
} catch (error) {
  if (!(error instanceof ConfigError)) throw error;
  console.error(`prm cannot start, the environment is not valid:\n${error.message}`);
  process.exit(1);
}

const { app, context } = await buildApp(config, {
  server: {
    logger: true,
    trustProxy: config.trustedProxies.length > 0 ? config.trustedProxies : false,
    connectionTimeout: 180_000,
    requestTimeout: 180_000,
    keepAliveTimeout: 125_000,
  },
});

closeWithGrace({ delay: 10_000, logger: app.log }, async ({ signal, err }) => {
  if (err) app.log.error({ err }, "closing after an uncaught error");
  else app.log.info(`closing on ${signal ?? "request"}`);
  await app.close();
});

await app.listen({ port: config.port, host: config.host });

startReminderSweep(
  context.db,
  context.sources,
  (msg) => app.log.info(msg),
  () => context.notifyMail.kick(),
);
