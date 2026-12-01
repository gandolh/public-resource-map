import { test, expect, SEED } from "./fixtures";

const MNAR = "Muzeul Național de Artă al României";
const view = "city=bucuresti&q=Muzeul&f=museum";

for (const width of [1280, 390]) {
  test.describe(`at ${width} px`, () => {
    test.use({ viewport: { width, height: 844 } });

    test("a copied place URL opens that city, search, filters and place", async ({ page }) => {
      await page.goto(`places/${SEED.places.buArtMuseum}?${view}`);
      await expect(page.getByRole("heading", { name: MNAR })).toBeVisible();
      await expect(page.getByRole("button", { name: "Change city" }).first()).toHaveText(/București/);
      await expect(page).toHaveURL(new RegExp(`/prm/places/${SEED.places.buArtMuseum}\\?${view}$`));

      await page.keyboard.press("Escape");
      await expect(page).toHaveURL(new RegExp(`/prm/\\?${view}$`));
      if (width >= 768) {
        await expect(page.getByPlaceholder("Search for a place").first()).toHaveValue("Muzeul");
        await expect(page.getByRole("button", { name: "Museums" })).toHaveAttribute("aria-pressed", "true");
      }
    });

    test("the old /map link with place= lands on the place, view and all", async ({ page }) => {
      await page.goto(`map?${view}&place=${SEED.places.buArtMuseum}`);
      await expect(page.getByRole("heading", { name: MNAR })).toBeVisible();
      await expect(page).toHaveURL(new RegExp(`/prm/places/${SEED.places.buArtMuseum}\\?${view}$`));
    });
  });
}

test("the map writes its state with replace, so Back leaves the map", async ({ page }) => {
  await page.goto("about-data");
  await page.getByRole("link", { name: "Map" }).first().click();
  await expect(page).toHaveURL(/\/prm\/\?city=timisoara$/);

  await page.getByPlaceholder("Search for a place").first().fill("Muzeul");
  await page.getByRole("button", { name: "Museums" }).click();
  await expect(page).toHaveURL(/\/prm\/\?city=timisoara&q=Muzeul&f=museum$/);

  await page.getByRole("link", { name: "Map" }).first().click();
  await expect(page).toHaveURL(/\/prm\/\?city=timisoara&q=Muzeul&f=museum$/);

  const map = page.locator(".leaflet-container");
  const box = await map.boundingBox();
  if (!box) throw new Error("no map");
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 - 120, box.y + box.height / 2 + 40, { steps: 8 });
  await page.mouse.up();
  await expect(page).toHaveURL(/&map=\d+\/[\d.]+\/[\d.]+$/);

  const shared = page.url();
  await page.goBack();
  await expect(page).toHaveURL(/\/prm\/about-data$/);
  await page.goto(shared);
  await expect(page.getByPlaceholder("Search for a place").first()).toHaveValue("Muzeul");
  await expect(page.getByRole("button", { name: "Museums" })).toHaveAttribute("aria-pressed", "true");
  await expect(page).toHaveURL(shared);
});

test("a link's city wins over the visitor's stored city and location", async ({ page }) => {
  await page.goto("about-data");
  await page.evaluate(() => localStorage.setItem("civicmap-city", JSON.stringify("timisoara")));
  await page.goto(`?${view}`);
  await expect(page.getByRole("button", { name: "Change city" }).first()).toHaveText(/București/);
  await expect(page.getByPlaceholder("Search for a place").first()).toHaveValue("Muzeul");
  await expect(page.getByRole("button", { name: "Museums" })).toHaveAttribute("aria-pressed", "true");
  await page.waitForTimeout(1000);
  await expect(page).toHaveURL(new RegExp(`/prm/\\?${view}$`));
  await expect(page.getByRole("button", { name: "Change city" }).first()).toHaveText(/București/);
});
