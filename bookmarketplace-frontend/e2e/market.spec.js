import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("mobile routes and listing lifecycle", async ({ page }, info) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  async function check(path, name, status = 200) {
    const response = await page.goto(path);
    expect(response.status()).toBe(status);
    await expect(page.locator("h1")).toBeVisible();
    if (name === "saved") await expect(page.locator("article")).toHaveCount(1);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      "content",
      await page.title(),
    );
    for (const width of [320, 375, 430, 768, 1366]) {
      await page.setViewportSize({ width, height: 812 });
      expect
        .soft(
          await page.evaluate(() => document.documentElement.scrollWidth),
          path + " at " + width,
        )
        .toBeLessThanOrEqual(width);
      if (width === 375 || width === 1366)
        await page.screenshot({
          path: info.outputPath(name + width + ".png"),
          fullPage: true,
        });
    }
    await page.setViewportSize({ width: 375, height: 812 });
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect
      .soft(
        violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
        name,
      )
      .toEqual([]);
  }
  for (const route of [
    "",
    "signin",
    "signup",
    "resetpassword",
    "activate/demo/test",
    "resetpassword/confirm/demo/test",
    "email/reset/confirm/demo/test",
    "mylistings",
    "createlistings",
  ]) {
    await check("/" + route, route.replaceAll("/", "-") || "home");
  }
  await check("http://127.0.0.1:8185/", "legacy");
  await check("http://127.0.0.1:8185/register", "register");
  await check("/password/reset/confirm/demo/test", "legacy-confirm");
  await check("/activate#demo/test", "fragment");
  await expect(page).toHaveURL("/activate");
  await page.route("**/auth/users/activation/", async (route) => {
    const body = route.request().postData();
    expect(body).toContain("demo");
    expect(body).toContain("test");
    await route.fulfill({ status: 204 });
  });
  await page.locator("form button[type=submit]").click();
  await expect(page.locator("output")).toHaveText("Llogaria u aktivizua.");
  await page.goto("/");
  await expect(page.locator("article")).toHaveCount(16);
  await page.getByRole("button", { name: "Shfaq më shumë" }).click();
  await expect(page.locator("article")).toHaveCount(24);
  await page.locator("article .favorite").first().click();
  await check("/?saved=1", "saved");
  await expect(page.locator("article")).toHaveCount(1);
  await page.locator("article .favorite").first().click();
  await expect(page.locator("article")).toHaveCount(0);
  await check("/missing", "missing", 404);
  await check("/detailedlisting/99999999", "gone", 404);
  await page.goto("/signin");
  await page.fill(':is(input,textarea)[name="email"]', "reader@example.test");
  await page.fill(':is(input,textarea)[name="password"]', "LocalBooks!2438");
  await page.click("form button[type=submit]");
  await expect(page).toHaveURL("/");
  await check("/createlistings", "create");
  const fill = (name, value) =>
    page.fill(':is(input,textarea)[name="' + name + '"]', value);
  await fill("titulli", "Libri i testit");
  await fill("author", "Çajupi");
  await fill("description", "Përshkrimi i librit");
  await fill("city", "Berat");
  await fill("cmimi", "550");
  await fill("phone", "+355000000000");
  await page.setInputFiles("[type=file]", "public/share.png");
  await page.setInputFiles("[type=file]", "public/share.png");
  await expect(page.locator(".uploads img")).toHaveCount(2);
  await page
    .getByRole("button", { name: "Vendos foton 2 si kopertinë" })
    .click();
  for (const width of [375, 1366]) {
    await page.setViewportSize({ width, height: 812 });
    await page.screenshot({
      path: info.outputPath("preview" + width + ".png"),
      fullPage: true,
    });
  }
  await page.setViewportSize({ width: 375, height: 812 });
  await page.click("form button[type=submit]");
  await expect(page).toHaveURL(/detailedlisting/);
  const id = page.url().split("/").pop();
  await check("/detailedlisting/" + id, "detail");
  await expect(page.locator(".cover img").first()).toBeVisible();
  await expect(page.locator(".author")).toHaveText("Çajupi");
  await page.getByRole("button", { name: "Zmadho" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("dialog output")).toHaveText("2 / 2");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Zmadho" })).toBeFocused();
  await page.getByRole("button", { name: "Kopjo lidhjen" }).click();
  await expect(page.locator(".copied")).not.toBeEmpty();
  await check("/mylistings", "mine");
  await check("/createlistings/" + id, "edit");
  await page.getByRole("button", { name: "Hiq foton 1" }).click();
  await fill("titulli", "Libri i ndryshuar");
  await page.click("form button[type=submit]");
  await expect(page.locator("h1")).toHaveText("Libri i ndryshuar");
  await page.goto("/");
  await fill("q", "cajupi");
  await expect(page.locator("article")).toHaveCount(1);
  await fill("q", "ndryshuar");
  await expect(page.locator("article")).toHaveCount(1);
  await page.getByRole("button", { name: "Filtrat" }).click();
  await fill("min", "600");
  await expect(page.getByText("Nuk u gjet asnjë libër.")).toBeVisible();
  await fill("max", "500");
  await expect(page.getByRole("alert")).toContainText("Çmimi minimal");
  await page.getByText("Pastro filtrat").click();
  await expect(page.locator("[name=q]")).toHaveValue("ndryshuar");
  await expect(page.locator("article")).toHaveCount(1);
  await page.goto("/mylistings");
  page.once("dialog", (dialog) => dialog.accept());
  await page
    .locator("article")
    .filter({ hasText: "Libri i ndryshuar" })
    .first()
    .getByText("Fshij")
    .click();
  await expect(page.getByText("Libri i ndryshuar")).toHaveCount(0);
  await page.getByRole("button", { name: "Dil", exact: true }).click();
  await expect(
    page.getByRole("link", { name: "Hyr", exact: true }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});
