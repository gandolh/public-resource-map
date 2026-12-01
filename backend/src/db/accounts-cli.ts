import path from "node:path";
import fs from "node:fs";
import readline from "node:readline";
import Database from "better-sqlite3";
import { createAccounts, createSqliteStore, type Accounts } from "../../vendor/ward/ward-auth.js";
import { loadDatabaseConfig } from "../config.js";
import { storeHandle } from "../plugins/auth/index.js";

export function openAccounts(file: string = loadDatabaseConfig().databasePath): {
  accounts: Accounts;
  close: () => void;
} {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const sqlite = new Database(file);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");
  sqlite.pragma("busy_timeout = 5000");
  return { accounts: createAccounts({ store: createSqliteStore(storeHandle(sqlite)) }), close: () => sqlite.close() };
}

export async function fromEnvOrPrompt(
  value: string | undefined,
  question: string,
  { secret = false }: { secret?: boolean } = {},
): Promise<string | undefined> {
  if (value) return value;
  if (!process.stdin.isTTY) return undefined;

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
  if (secret) {
    const out = rl as unknown as { _writeToOutput: (s: string) => void };
    let asked = false;
    out._writeToOutput = (s: string) => {
      if (!asked) {
        process.stdout.write(s);
        asked = true;
      }
    };
  }
  const answer = await new Promise<string>((resolve) => rl.question(`${question}: `, resolve));
  rl.close();
  if (secret) process.stdout.write("\n");
  return answer.trim() || undefined;
}
