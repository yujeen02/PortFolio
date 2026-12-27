import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { content, email, github } from "./frontend/data.js";
import { createServer } from "vite";
const server = await createServer({ server: { host: "127.0.0.1", port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    permissions: ["clipboard-read", "clipboard-write"],
  });
  page.setDefaultTimeout(4000);
  page.on("pageerror", (e) => console.error(e));
  await page.addInitScript(() => {
    new PerformanceObserver(
      (list) => (window.lcp = list.getEntries().at(-1).startTime),
    ).observe({ type: "largest-contentful-paint", buffered: true });
  });
  await page.goto(process.env.TEST_URL || server.resolvedUrls.local[0]);
  await page.waitForSelector(".project");
  await page.evaluate(() => document.fonts.ready);
  for (const width of [1280, 390, 320, 768, 1024]) {
    await page.setViewportSize({ width, height: 900 });
    await page.screenshot({ path: "/tmp/portfolio" + width + ".png" });
    assert(await page.evaluate(() => document.body.scrollWidth <= innerWidth));
  }
  console.log("Local LCP (ms)", await page.evaluate(() => window.lcp));
  await page.focus(".project summary");
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Space");
  assert.match(await page.innerText(".floor + p"), /방 3개/);
  await page.click("#modes button:last-child");
  assert.equal(await page.locator("details[open]").count(), 3);
  await page.fill(".widget input", "없는지역");
  assert.match(await page.innerText(".widget input + p"), /없습니다/);
  await page.fill(".widget input", "카레");
  assert.match(await page.innerText(".widget input + p"), /성수/);
  await page.click("#modes button:first-child");
  await page.click("#theme");
  await page.reload();
  await page.waitForSelector(".light");
  await page.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (t) => (window.copied = t),
        readText: async () => window.copied,
      },
    }),
  );
  await page.click(".copy");
  assert.equal(
    await page.evaluate(() => navigator.clipboard.readText()),
    email,
  );
  await page.click("#tags button:first-child");
  assert.equal(await page.locator(".project").count(), 1);
  await page.click(".project .open");
  await page.click("#demo button:last-of-type");
  assert.match(await page.innerText("#demo"), /부산/);
  await page.keyboard.press("Escape");
  await page.keyboard.press("Control+k");
  await page.fill("#palette input", "FoodHub");
  await page.keyboard.press("Enter");
  await page.waitForSelector("#drawer[open]");
  await page.keyboard.press("Escape");
  await page.click("#ask");
  await page.route("**/api/chat", (route) => route.abort());
  await page.click("#messages button");
  await page.waitForSelector('#messages p:text("FastAPI")');
  await page.keyboard.press("Escape");
  for (const lang of ["en", "ja", "ko"]) {
    await page.selectOption("#language", lang);
    await page.reload();
    await page.waitForSelector('html[lang="' + lang + '"] .project');
    assert.equal(await page.inputValue("#language"), lang);
    for (const width of [320, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      assert(
        await page.evaluate(() => document.body.scrollWidth <= innerWidth),
      );
      await page.evaluate(() =>
        window.scrollTo({ top: 0, behavior: "instant" }),
      );
      if (width === 320)
        await page.screenshot({ path: "/tmp/yj-" + lang + ".png" });
    }
    await page.click(".project .open");
    assert(
      (await page.innerText("#drawer")).includes(
        content(lang).projects[0].detail,
      ),
    );
    await page.keyboard.press("Escape");
    await page.click("#ask");
    await page.click("#messages button");
    await page.waitForSelector('#messages p:text("FastAPI")');
    assert(
      (await page.innerText("#messages")).includes(content(lang).jobs[0][2]),
    );
    await page.keyboard.press("Escape");
  }
  console.log("UI passed");
  for (const lang of process.argv.includes("--resume")
    ? ["ko", "en", "ja"]
    : process.argv.includes("--translations")
      ? ["en", "ja"]
      : []) {
    const { jobs, projects } = content(lang);
    await page.goto("about:blank");
    await page.setContent(
      `<html lang="${lang}"><meta charset="utf-8"><style>body{font:14px Arial,sans-serif;color:#22243b;margin:58px}h1{font-size:36px}h2{margin-top:38px;border-bottom:1px solid #ccc;padding-bottom:9px;color:#684baa}small{float:right}p{line-height:1.8}a{color:inherit}</style><h1>${lang === "ko" ? "최유진 · " : lang === "ja" ? "チェ・ユジン · " : ""}Yujeen Choi</h1><h3>Full Stack Developer & AI Backend Engineer</h3>${email} &nbsp; / &nbsp; <a href="${github}">${github}</a><h2>${lang === "ja" ? "職務経歴" : "Experience"}</h2>${jobs.map(([d, t, p]) => "<h3>" + t + "<small>" + d + "</small></h3><p>" + p + "</p>").join("")}<h2>${lang === "ja" ? "プロジェクト" : "Projects"}</h2>${projects.map((p) => '<h3><a href="' + github + "/" + p.repo + '">' + p.name + "</a><small>" + p.tags.join(" · ") + "</small></h3><p>" + p.desc + "<br>" + p.detail + "</p>").join("")}`,
    );
    await page.pdf({
      path:
        lang === "ko"
          ? "frontend/public/resume.pdf"
          : "frontend/public/resume-" + lang + ".pdf",
      format: "A4",
    });
  }
} finally {
  await browser.close();
  await server.close();
}
