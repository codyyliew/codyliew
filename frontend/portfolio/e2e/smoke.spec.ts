import { expect, test, type Page } from "@playwright/test";

function collectPageErrors(page: Page): Error[] {
  const errors: Error[] = [];
  page.on("pageerror", (error) => errors.push(error));
  return errors;
}

test("home page renders and has no uncaught errors", async ({ page }) => {
  const errors = collectPageErrors(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Technical skills" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("contact menu opens and closes on Escape and outside click", async ({ page }) => {
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Get in Touch" });
  await toggle.click();
  await expect(page.getByRole("link", { name: "GitHub" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.click();
  await page.mouse.click(5, 400);
  await expect(page.getByRole("link", { name: "LinkedIn" })).toBeHidden();
});

test("skill dialog switches audience and closes", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Agentic Systems" }).click();
  const dialog = page.getByRole("dialog", { name: "Agentic Systems" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("tab", { name: "Recruiter / HR" }).click();
  await expect(dialog.getByRole("tab", { name: "Recruiter / HR" })).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});

test("a project page renders", async ({ page }) => {
  const errors = collectPageErrors(page);
  await page.goto("/projects/future-letter");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(errors).toEqual([]);
});
