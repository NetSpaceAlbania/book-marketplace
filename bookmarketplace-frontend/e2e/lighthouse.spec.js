import { test, expect, chromium } from "@playwright/test";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { readFile } from "node:fs/promises";

const categories = ["performance", "accessibility", "best-practices", "seo"];
for (const path of ["/", "/detailedlisting/1"]) {
  test("mobile Lighthouse " + path, async ({ baseURL }, info) => {
    const output = info.outputPath("report.json");
    const args = [
      "node_modules/lighthouse/cli/index.js",
      new URL(path, baseURL).href,
      "--quiet",
      "--chrome-flags=--headless --no-first-run",
      "--only-categories=" + categories.join(","),
      "--output=json",
      "--output-path=" + output,
    ];
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        await promisify(execFile)(process.execPath, args, {
          env: { ...process.env, CHROME_PATH: chromium.executablePath() },
          timeout: 38000,
        });
        break;
      } catch (error) {
        if (attempt === 2 || !error.stderr?.includes("NO_NAVSTART"))
          throw error;
      }
    }
    const report = JSON.parse(await readFile(output, "utf8"));
    for (const category of categories) {
      const { score } = report.categories[category];
      console.log(path, category, score * 100);
      expect(score, category).toBeGreaterThanOrEqual(
        category === "performance" ? 0.9 : 1,
      );
    }
  });
}
