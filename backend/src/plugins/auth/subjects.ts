import type BetterSqlite3 from "better-sqlite3";
import { UsernameTakenError, type WardIdentities } from "../../../vendor/ward/ward-auth.js";
import { ROLES } from "./index.js";

function unknownKeys(sqlite: BetterSqlite3.Database): string[] {
  const rows = sqlite
    .prepare(
      `SELECT k.subject AS subject FROM (
         SELECT subject FROM favorite_place
         UNION SELECT subject FROM favorite_event
         UNION SELECT subject FROM notification
       ) AS k
       LEFT JOIN auth_users u ON u.id = k.subject
       WHERE u.id IS NULL
       ORDER BY k.subject`,
    )
    .all() as { subject: string }[];
  return rows.map((r) => r.subject);
}

function placeholderNames(subject: string): string[] {
  const short = `user-${subject.slice(0, 8)}`;
  const long = `user-${subject}`;
  return short === long ? [short] : [short, long];
}

export interface AdoptResult {
  created: string[];
  skipped: string[];
}

export async function adoptWardSubjects(
  sqlite: BetterSqlite3.Database,
  identities: WardIdentities,
): Promise<AdoptResult> {
  const created: string[] = [];
  const skipped: string[] = [];
  for (const subject of unknownKeys(sqlite)) {
    if (await identities.findUserBySubject(subject)) continue;

    let done = false;
    for (const username of placeholderNames(subject)) {
      try {
        await identities.createLinkedUser({ subject, id: subject, username, role: ROLES.user });
        done = true;
        break;
      } catch (error) {
        if (error instanceof UsernameTakenError) continue;
        throw error;
      }
    }
    (done ? created : skipped).push(subject);
  }
  return { created, skipped };
}
