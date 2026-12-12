// Run against `bun run dev:sanctum`; uses production routes and local combat.
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE ?? "playwright"
);
const base =
  process.env.SANCTUM_URL ?? "http://127.0.0.1:3015/dev/sanctum.html";
const output = process.env.BATTLE_OUTPUT ?? "/tmp/battle-mobile";
await mkdir(output, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: [
    "--use-gl=angle",
    "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader",
  ],
});

async function open(viewport = { width: 390, height: 844 }, hasTouch = false) {
  const page = await browser.newPage({
    viewport,
    hasTouch,
    reducedMotion: "reduce",
  });
  await page.goto(`${base}?state=battle-mobile#/battle/live`);
  await page.getByRole("button", { name: "End Turn", exact: true }).waitFor();
  return page;
}

async function readableSpells(page, mode, width, height) {
  await page.setViewportSize({ width, height });
  if (mode === "3d") {
    await page.waitForFunction(() => {
      const labels = [...document.querySelectorAll("[data-entity-label]")];
      const canvas = document.querySelector("canvas");
      const field = document.querySelector(".battle-viewport");
      return (
        labels.length === 4 &&
        labels.every((label) => label.style.transform) &&
        canvas?.clientHeight === field?.clientHeight &&
        performance.getEntriesByName("battle-model-ready").length > 0
      );
    });
  }
  const list = page.locator('[aria-label="Choose a spell"]');
  assert.equal(await list.getByRole("button").count(), 5);
  const sizes = await list.getByRole("button").evaluateAll((buttons) =>
    buttons.map((button) => ({
      name: button.innerText,
      width: button.clientWidth,
      height: button.clientHeight,
      textWidth: button.querySelector(".battle-spell-text").clientWidth,
    })),
  );
  assert.ok(
    sizes.every(
      (size) => size.width >= 140 && size.textWidth >= 80 && size.height <= 120,
    ),
    `${mode} at ${width}×${height}: unreadable spells ${JSON.stringify(sizes)}`,
  );
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
    `${mode} overflows the page at ${width}×${height}`,
  );
  await page.screenshot({
    path: path.join(output, `${mode}-${width}-${height}.png`),
    fullPage: true,
  });
  console.log(`PASS ${mode} readable spells at ${width}×${height}`);
}

async function commandCount(page, name) {
  return page.evaluate(
    (name) =>
      window.sanctumPreview.commands.filter((command) => command.path === name)
        .length,
    name,
  );
}

try {
  const page = await open();
  const sound = page.getByRole("button", { name: "Battle sound", exact: true });
  assert.equal(await sound.getAttribute("aria-pressed"), "true");
  await sound.click();
  await page.getByRole("button", { name: "Cards", exact: true }).click();
  const sizes = [
    [390, 844],
    [320, 740],
    [768, 1024],
    [844, 390],
    [1440, 1000],
  ];
  for (const [width, height] of sizes)
    await readableSpells(page, "cards", width, height);
  await page
    .getByRole("button", { name: "3D battlefield", exact: true })
    .click();
  assert.equal(await sound.getAttribute("aria-pressed"), "false");
  await sound.click();
  console.log("PASS battle sound preference survives switching views");
  for (const [width, height] of sizes) {
    await readableSpells(page, "3d", width, height);
    const canvas = page.locator("canvas");
    await canvas.waitFor();
    assert.ok(
      (await canvas.boundingBox()).height >= 280,
      `3D board crushed at ${width}×${height}`,
    );
    const labels = await page
      .locator("[data-entity-label]")
      .evaluateAll((labels) =>
        labels.map((label) => {
          const { left, right, top, bottom } = label.getBoundingClientRect();
          return { left, right, top, bottom };
        }),
      );
    for (let i = 0; i < labels.length; i++) {
      for (const other of labels.slice(i + 1)) {
        const label = labels[i];
        assert.ok(
          label.right <= other.left ||
            other.right <= label.left ||
            label.bottom <= other.top ||
            other.bottom <= label.top,
          `Overlapping 3D labels at ${width}×${height}`,
        );
      }
    }
  }
  const viewport = page.locator(".battle-viewport");
  const resting = await viewport.boundingBox();
  await page.getByRole("button", { name: /^Basic Attack/ }).click();
  await viewport.getByLabel("Spell tile colors").waitFor();
  assert.deepEqual(await viewport.boundingBox(), resting);
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  assert.deepEqual(await viewport.boundingBox(), resting);
  console.log("PASS aiming and cancelling keep the battle viewport stable");
  await page.setViewportSize({ width: 390, height: 844 });
  await page
    .getByRole("button", { name: /^Inspect Deshaun27 \d+ HP$/ })
    .click();
  await page
    .getByRole("heading", { name: "Entity inspector", exact: true })
    .waitFor();
  await page
    .getByRole("button", { name: "Close inspector", exact: true })
    .click();
  for (const [width, height] of [
    [320, 740],
    [844, 390],
  ]) {
    await page.setViewportSize({ width, height });
    await page
      .getByRole("button", { name: "Open battle chat", exact: true })
      .click();
    const bounds = await page.locator("[data-battle-chat-panel]").boundingBox();
    assert.ok(
      bounds.x >= 0 &&
        bounds.y >= 0 &&
        bounds.x + bounds.width <= width &&
        bounds.y + bounds.height <= height,
      `Chat clipped at ${width}×${height}`,
    );
    await page
      .getByRole("button", { name: "Close battle chat", exact: true })
      .click();
  }
  await page.setViewportSize({ width: 390, height: 844 });
  const spell = page
    .locator('[aria-label="Choose a spell"]')
    .getByRole("button", { name: /^Arcane Channeling/ });
  await spell.click();
  await page.getByRole("button", { name: "Cards", exact: true }).click();
  assert.equal(
    await page
      .locator('[aria-label="Choose a spell"]')
      .getByRole("button", { name: /^Arcane Channeling/ })
      .getAttribute("aria-pressed"),
    "true",
  );
  assert.equal(
    await commandCount(page, "castSpatial"),
    0,
    "Switching views must not commit a spell",
  );
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  await page
    .getByRole("button", { name: /^Tile 3, 5: empty; reachable/ })
    .click();
  assert.equal(await commandCount(page, "move"), 0);
  await page.getByRole("button", { name: /^Move(?:\s|$)/ }).click();
  await page.waitForFunction(() =>
    window.sanctumPreview.commands.some((command) => command.path === "move"),
  );
  assert.equal(await commandCount(page, "move"), 1);
  console.log("PASS mobile movement and view-switch selection preservation");
  await page.close();

  const touch = await open(undefined, true);
  await touch.getByRole("button", { name: "Cards", exact: true }).tap();
  const destination = touch.getByRole("button", {
    name: /^Tile 3, 5: empty; reachable/,
  });
  await destination.scrollIntoViewIfNeeded();
  const bounds = await destination.boundingBox();
  const tap = () =>
    touch.touchscreen.tap(
      bounds.x + bounds.width / 2,
      bounds.y + bounds.height / 2,
    );
  await tap();
  await tap();
  await touch.getByText("Movement 2 / 3", { exact: true }).waitFor();
  assert.equal(await commandCount(touch, "move"), 1);
  console.log("PASS double-tapping a Cards tile moves exactly once");
  await touch.close();

  const adjacent = await open({ width: 1440, height: 1000 });
  await adjacent.waitForFunction(
    () =>
      document.querySelector('[data-entity-label="enemy"]')?.style.transform,
  );
  const verdict = adjacent.getByRole("button", { name: /^Final Verdict/ });
  await verdict.click();
  const field = await adjacent.locator("canvas").boundingBox();
  const golem = await adjacent
    .locator('[data-entity-label="enemy"]')
    .boundingBox();
  const column = golem.x + golem.width / 2;
  assert.match(
    await adjacent.locator(".battle-prepared-targets").innerText(),
    /No target in range/,
  );
  await adjacent.mouse.dblclick(column, field.y + field.height / 2);
  await adjacent.getByText("Movement 1 / 3", { exact: true }).waitFor();
  assert.equal(await commandCount(adjacent, "move"), 1);
  console.log("PASS double-clicking a blue 3D tile moves into range once");
  await verdict.click();
  await adjacent.waitForFunction(() => {
    const hero = document.querySelector('[data-entity-label="hero"]');
    const field = document.querySelector("canvas").getBoundingClientRect();
    return hero.getBoundingClientRect().bottom < field.y + field.height / 2;
  });
  const hero = await adjacent
    .locator('[data-entity-label="hero"]')
    .boundingBox();
  await adjacent.mouse.dblclick(column, hero.y + hero.height + 8);
  await adjacent
    .locator('[data-entity-label="enemy"][data-state="selected"]')
    .waitFor();
  const cast = adjacent.getByRole("button", { name: "Cast", exact: true });
  assert.ok(await cast.isEnabled());
  await adjacent.mouse.click(column, golem.y + golem.height + 8);
  await adjacent.waitForFunction(
    () => document.querySelector(".battle-cast-button")?.disabled,
  );
  await adjacent.mouse.click(column, hero.y + hero.height + 8);
  await adjacent.waitForFunction(
    () => !document.querySelector(".battle-cast-button")?.disabled,
  );
  console.log("PASS empty ground behind a legal target clears the aim");
  assert.equal(await commandCount(adjacent, "move"), 1);
  assert.equal(await commandCount(adjacent, "castSpatial"), 0);
  await adjacent.screenshot({ path: path.join(output, "adjacent-aim.png") });
  await cast.click();
  await adjacent.waitForFunction(() =>
    window.sanctumPreview.commands.some(
      (command) => command.path === "castSpatial",
    ),
  );
  assert.deepEqual(
    await adjacent.evaluate(
      () =>
        window.sanctumPreview.commands.find(
          (command) => command.path === "castSpatial",
        ).input.selection,
    ),
    { aim: "tile", tile: { x: 2, y: 2 } },
  );
  console.log(
    "PASS green enemy tile stays selectable behind the adjacent hero",
  );
  await adjacent.close();

  const recovery = await open();
  await recovery.waitForFunction(
    () => document.querySelector("[data-entity-label]")?.style.transform,
  );
  await recovery
    .locator("canvas")
    .evaluate((canvas) =>
      canvas
        .getContext("webgl2")
        .getExtension("WEBGL_lose_context")
        .loseContext(),
    );
  await recovery
    .getByRole("heading", { name: "Graphics unavailable" })
    .waitFor();
  await recovery.getByRole("button", { name: "Continue with Cards" }).click();
  await recovery
    .locator('[aria-label="Choose a spell"]')
    .getByRole("button", { name: /^Arcane Channeling/ })
    .click();
  await recovery.waitForFunction(
    () => !document.querySelector(".battle-cast-button")?.disabled,
  );
  assert.equal(await commandCount(recovery, "castSpatial"), 0);
  await recovery.getByRole("button", { name: "Cast", exact: true }).click();
  await recovery.waitForFunction(() =>
    window.sanctumPreview.commands.some(
      (command) => command.path === "castSpatial",
    ),
  );
  assert.equal(await commandCount(recovery, "castSpatial"), 1);
  console.log(
    "PASS WebGL context loss recovers to playable Cards; Cast commits once",
  );
  await recovery.close();
} finally {
  await browser.close();
}
