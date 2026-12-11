import { test, expect, seededPlace, SEED } from "./fixtures";

test("a signed-out star offers sign-in that returns here with the favourite", async ({ page, request }) => {
  const museum = await seededPlace(request, SEED.places.tmArtMuseum);
  await page.goto(`places/${museum.id}`);
  await page.getByRole("button", { name: `Follow ${museum.name}` }).click();
  await expect(page.getByRole("heading", { name: "Follow the places you like" })).toBeVisible();

  const href = await page.getByRole("link", { name: "Sign in" }).last().getAttribute("href");
  const next = new URL(href!, "http://x").searchParams.get("next");
  expect(next).toBe(`/prm/places/${museum.id}?favorite=place%3A${museum.id}`);
  await expect(page.getByRole("button", { name: /Notifications/ })).toHaveCount(0);
});
