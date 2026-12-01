import { randomUUID } from "node:crypto";
import { test as base, expect, type APIRequestContext, type Page } from "@playwright/test";

export const API = "http://127.0.0.1:3101/api";

interface SeededPlace {
  id: string;
  name: string;
  city: string;
  coordinates: { lat: number; lng: number };
  upcomingEventCount?: number;
}

export { SEED } from "../backend/src/db/seed-ids";

export async function seededPlace(request: APIRequestContext, id: string): Promise<SeededPlace> {
  const res = await request.get(`${API}/places/${id}`);
  expect(res.ok(), `seeded place ${id}`).toBe(true);
  return (await res.json()) as SeededPlace;
}

const AUTH = "/prm-api/auth";

export type Who = "fresh" | "demo" | "admin";

export async function signIn(page: Page, who: Who): Promise<string> {
  const password = process.env.PRM_E2E_PASSWORD!;
  const username = who === "fresh" ? `e2e-${randomUUID().slice(0, 8)}` : `e2e-${who}`;
  const res =
    who === "fresh"
      ? await page.request.post(`${AUTH}/register`, { data: { username, password } })
      : await page.request.post(`${AUTH}/login`, { data: { username, password } });
  expect(res.ok(), `${who} sign-in: ${res.status()}`).toBe(true);
  return username;
}

export const test = base.extend({
  page: async ({ page }, use) => {
    await page.addInitScript(() => {
      window.localStorage.setItem("civicmap-lang", JSON.stringify("en"));
    });
    const theme = process.env.PRM_E2E_THEME;
    if (theme) {
      await page.addInitScript((value) => window.localStorage.setItem("vite-ui-theme", JSON.stringify(value)), theme);
    }
    await use(page);
  },
});

export { expect };
