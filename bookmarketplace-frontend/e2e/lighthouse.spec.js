import { test, expect, chromium } from "@playwright/test";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import lighthouse from "lighthouse";

const categories = ["performance", "accessibility", "best-practices", "seo"];
for (const path of ["/", "/detailedlisting/1"]) {
  test("mobile Lighthouse " + path, async ({ baseURL }, info) => {
    // Use Playwright's Chromium launcher on every platform. Chrome chooses an
    // available loopback port and records it in this test's isolated profile.
    const profile = info.outputPath("chrome-profile");
    const context = await chromium.launchPersistentContext(profile, {
      channel: "chromium",
      args: ["--remote-debugging-port=0"],
    });
    try {
      const endpoint = await readFile(
        join(profile, "DevToolsActivePort"),
        "utf8",
      );
      const port = Number.parseInt(endpoint, 10);
      const url = new URL(path, baseURL).href;
      for (let attempt = 0; attempt < 3; attempt++) {
        const { lhr } = await lighthouse(url, {
          port,
          onlyCategories: categories,
        });
        if (lhr.runtimeError?.code === "NO_NAVSTART" && attempt < 2) continue;
        await writeFile(info.outputPath("report.json"), JSON.stringify(lhr));
        expect(lhr.runtimeError).toBeUndefined();
        for (const category of categories) {
          const { score } = lhr.categories[category];
          console.log(path, category, score * 100);
          expect(score, category).toBeGreaterThanOrEqual(
            category === "performance" ? 0.9 : 1,
          );
        }
        break;
      }
    } finally {
      await context.close();
    }
  });
}
