import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { chromium } from "@playwright/test";

const baseURL = new URL(
  process.env.PLAYWRIGHT_BASE_URL || "http://127.0.0.1:3000",
);
if (baseURL.protocol !== "http:" || baseURL.hostname !== "127.0.0.1") {
  throw new Error("Use a loopback server at http://127.0.0.1.");
}
const output = resolve("artifacts/portfolio");
await mkdir(output, { recursive: true });
const channel =
  process.env.PLAYWRIGHT_BROWSER ||
  (process.platform === "win32" ? "msedge" : undefined);
const browser = await chromium.launch({ channel });
const shots = [
  { file: "home-desktop", route: "/", width: 1440, height: 1000 },
  { file: "home-mobile", route: "/", width: 390, height: 844 },
  {
    file: "services-desktop",
    route: "/servicos",
    width: 1440,
    height: 1000,
    fullPage: true,
  },
  {
    file: "service-request-mobile",
    route: "/solicitar-orcamento?servico=prad",
    width: 390,
    height: 844,
    fullPage: true,
  },
];
try {
  for (const { file, route, width, height, fullPage } of shots) {
    const page = await browser.newPage({
      baseURL: baseURL.href,
      viewport: { width, height },
      reducedMotion: "reduce",
    });
    const response = await page.goto(route);
    if (!response?.ok()) throw new Error("Could not load " + route);
    await page.getByRole("heading", { level: 1 }).waitFor();
    await page.evaluate(() => document.fonts.ready);
    if (route === "/") {
      await page.waitForFunction(() => {
        const image = document.querySelector(".hero-visual img");
        return (
          image instanceof HTMLImageElement &&
          image.complete &&
          image.naturalWidth > 0
        );
      });
    }
    if (
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      )
    ) {
      throw new Error("Unexpected horizontal overflow on " + route);
    }
    await page.screenshot({
      path: resolve(output, file + ".png"),
      fullPage,
      animations: "disabled",
    });
    console.log(file + ".png", width + " × " + height, route);
    await page.close();
  }
} finally {
  await browser.close();
}
