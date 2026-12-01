import { test, expect } from "./fixtures";

test("the arrow keys choose a language, and one is always on", async ({ page }) => {
  await page.goto("");
  const ro = page.getByRole("radio", { name: "ro", exact: true });
  const en = page.getByRole("radio", { name: "en", exact: true });
  await expect(en).toBeChecked();
  await expect(ro).not.toBeChecked();

  await en.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(ro).toBeChecked();
  await expect(en).not.toBeChecked();
  await expect.poll(() => page.evaluate(() => window.localStorage.getItem("civicmap-lang"))).toBe("ro");

  await ro.click();
  await expect(ro).toBeChecked();
});
