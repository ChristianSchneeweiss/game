// Run against `bun run dev:sanctum`. See docs/features/obsidian-sanctum.md.
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE ?? "playwright"
);
const base =
  process.env.SANCTUM_URL ?? "http://127.0.0.1:3015/dev/sanctum.html";
const output = process.env.SANCTUM_OUTPUT ?? "/tmp/sanctum-browser";
await mkdir(output, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: [
    "--use-gl=angle",
    "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader",
  ],
});
const errors = [],
  checks = [];
const check = (name) => {
  checks.push(name);
  console.log(`PASS ${name}`);
};
async function open(route = "/", query = "") {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
    reducedMotion: "reduce",
  });
  page.on("pageerror", (error) => errors.push(`${route}: ${error.message}`));
  await page.goto(`${base}${query ? `?${query}` : ""}#${route}`);
  await page.getByRole("button", { name: "Toggle Sidebar" }).waitFor();
  await page.waitForFunction(
    () => !document.body.innerText.includes("Loading…"),
  );
  await page.evaluate(() => document.fonts.ready);
  return page;
}
async function layout(page, label, widths = [320, 390, 768, 1024, 1440]) {
  for (const width of widths) {
    await page.setViewportSize({ width, height: 1000 });
    await page.waitForFunction((width) => innerWidth === width, width);
    const measured = await page.evaluate(() => ({
      width: innerWidth,
      scroll: document.documentElement.scrollWidth,
    }));
    assert.ok(
      measured.scroll <= measured.width + 1,
      `${label} overflows at ${width}: ${measured.scroll}`,
    );
    if (width === 390 || width === 1440)
      await page.screenshot({
        path: path.join(output, `${label}-${width}.png`),
        animations: "disabled",
      });
  }
  check(`${label}: no page overflow`);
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
  for (const route of process.env.SANCTUM_FLOWS_ONLY ||
  process.env.SANCTUM_STATES_ONLY
    ? []
    : [
        "/",
        "/characters",
        "/connect",
        "/characters/hero",
        "/spells",
        "/items",
        "/loot",
        "/library",
        "/dungeons",
        "/dungeons/prepare",
        "/dungeons/company/company",
        "/dungeons/run",
        "/friends",
        "/invitations",
        "/battle/finished/result",
        "/battle/live",
      ]) {
    const page = await open(route);
    if (route === "/battle/live")
      await page
        .getByRole("button", { name: "End Turn", exact: true })
        .waitFor();
    await layout(page, route.replaceAll("/", "-") || "home");
    assert.equal(
      await page.getByText("Something went wrong", { exact: false }).count(),
      0,
      route,
    );
    await page.close();
  }
  if (!process.env.SANCTUM_STATES_ONLY) {
    {
      const page = await open("/");
      const menu = page.getByRole("navigation", { name: "Play", exact: true });
      await menu.getByRole("link", { name: "Dungeons" }).focus();
      await page.keyboard.press("ArrowDown");
      assert.equal(await page.locator(":focus").innerText(), "Characters");
      await page.keyboard.press("ArrowUp");
      await page.keyboard.press("Enter");
      await page.getByRole("region", { name: "Expedition map" }).waitFor();
      check("title menu supports arrow keys and Enter");
      for (const name of [
        "Avalanche Lair",
        "Crypt of Forgotten Echoes",
        "Trial of the Ashen",
        "Trial of the Nature",
        "Trial of the Storm",
        "Trial of the Tides",
      ]) {
        const pin = page.getByRole("button", { name: new RegExp(`^${name} `) });
        await pin.click();
        assert.equal(await pin.getAttribute("aria-pressed"), "true");
        await page.getByRole("link", { name: "Prepare expedition" }).click();
        await page
          .getByRole("heading", { name, exact: true, level: 1 })
          .waitFor();
        await page.goBack();
      }
      check("all six map landmarks open the correct expedition");
      const journal = page.getByRole("button", { name: /Expedition log/ });
      await journal.click();
      const log = page.getByRole("dialog", { name: "Expedition log" });
      await log.getByRole("link", { name: /Return to preparation/ }).waitFor();
      await log.getByRole("link", { name: /Wave 2/ }).waitFor();
      await page.keyboard.press("Escape");
      await log.waitFor({ state: "detached" });
      await page.waitForFunction(
        () =>
          document.activeElement?.textContent?.includes("Expedition log") &&
          document.activeElement?.tagName === "BUTTON",
      );
      check(
        "expedition log offers solo and shared runs and restores map focus",
      );
      await page.close();
    }
    {
      const page = await open("/characters", "state=solo");
      await page.getByRole("link", { name: "Manage build for Mira" }).waitFor();
      assert.equal(await page.getByRole("searchbox").count(), 0);
      assert.equal(await page.locator(".hall-gear a").count(), 9);
      await page.getByRole("button", { name: "Create character" }).click();
      await page.waitForFunction(
        () => document.querySelectorAll(".hall-choices button").length === 2,
      );
      assert.equal(await commandCount(page, "character.createCharacter"), 1);
      check(
        "one hero gets a full equipment view and can recruit another without a search bar",
      );
      await page.close();
    }
    {
      const page = await open("/characters");
      await page.getByRole("button", { name: /^Alden/ }).click();
      await page
        .getByRole("link", { name: "Manage build for Alden" })
        .waitFor();
      await page.getByRole("link", { name: /^Armor ·/ }).click();
      await page
        .locator(".expedition-equipment-slots button[aria-pressed=true]")
        .filter({ hasText: "ARMOR" })
        .waitFor();
      await page
        .locator(".character-detail-heading")
        .getByRole("link", { name: /Characters/ })
        .click();
      await page
        .getByRole("link", { name: "Manage build for Alden" })
        .waitFor();
      await page.getByRole("link", { name: /Equipped spells/ }).click();
      await page.getByRole("tab", { name: "Spells", selected: true }).waitFor();
      check(
        "gear and spell links open the right build section and preserve the selected hero",
      );
      await page.setViewportSize({ width: 390, height: 844 });
      const buildTabs = page.getByRole("tablist", { name: "Character build" });
      const spellsPosition = await buildTabs.boundingBox();
      await page.getByRole("tab", { name: "Stats" }).click();
      await page.getByRole("tab", { name: "Stats", selected: true }).waitFor();
      const statsPosition = await buildTabs.boundingBox();
      assert.ok(Math.abs(spellsPosition.y - statsPosition.y) <= 1);
      await page.evaluate(() => window.scrollTo(0, 650));
      await page.getByRole("tab", { name: "Equipment" }).click();
      await page
        .getByRole("tab", { name: "Equipment", selected: true })
        .waitFor();
      const panel = await page.getByRole("tabpanel").boundingBox();
      const tabs = await buildTabs.boundingBox();
      assert.ok(panel.y >= tabs.y + tabs.height - 1 && panel.y < 844);
      check(
        "mobile build tabs stay in place and reveal the new panel after scrolling",
      );
      await page.close();
    }
    {
      const page = await open("/dungeons/prepare");
      await page.getByRole("button", { name: /Up next Mossgate/ }).click();
      await page.locator(".expedition-scout").waitFor();
      await page.getByRole("button", { name: "Edit loadout for Mira" }).click();
      const workshop = page.getByRole("dialog", { name: /Mira · Loadout/ });
      await workshop
        .getByRole("region", { name: "Mira's equipment" })
        .waitFor();
      await workshop.getByRole("button", { name: "Spell loadout" }).click();
      await workshop
        .getByRole("region", { name: "Mira's spell loadout" })
        .waitFor();
      const source = workshop.getByTitle("Drag Storm Pulse to equip");
      const target = workshop.locator(".spell-drop");
      await source.hover();
      await page.mouse.down();
      await target.hover();
      await workshop.locator('.spell-drop[data-drop-state="over"]').waitFor();
      await page.keyboard.press("Escape");
      await page.mouse.up();
      assert.ok(await workshop.isVisible());
      assert.equal(await page.locator("[data-drag-preview]").count(), 0);
      await source.dragTo(target);
      await workshop
        .getByRole("button", { name: "Unequip Storm Pulse" })
        .waitFor();
      assert.equal(await commandCount(page, "character.equipSpell"), 1);
      check(
        "Escape cancels a spell drag without closing the loadout or saving",
      );
      await page.keyboard.press("Escape");
      await workshop.waitFor({ state: "detached" });
      assert.equal(await commandCount(page, "dungeon.enterDungeon"), 0);
      check("scouting and editing a loadout keep the party in preparation");
      await page.close();
    }
    {
      const page = await open("/characters/hero?tab=equipment");
      const sword = page.getByTitle("Drag Iron Sword to equip");
      const slots = page.locator(".expedition-equipment-slots");
      const weapon = slots.getByRole("button", { name: /WEAPON/ });
      await sword.dragTo(slots.getByRole("button", { name: /ARMOR/ }));
      assert.equal(await weapon.getAttribute("aria-pressed"), "true");
      await sword.dragTo(weapon);
      await page.getByRole("button", { name: "Unequip Iron Sword" }).waitFor();
      assert.equal(await commandCount(page, "character.equipEquipment"), 1);
      assert.equal(await sword.count(), 0);
      assert.equal(await page.locator("[data-drop-state]").count(), 0);
      check(
        "gear only drops on the matching slot and replaces its previous item once",
      );
      await page.getByRole("tab", { name: "Spells", exact: true }).click();
      await page
        .getByTitle("Drag Storm Pulse to equip")
        .dragTo(page.locator(".spell-drop"));
      await page.getByRole("button", { name: "Unequip Storm Pulse" }).waitFor();
      const lastSpell = page.getByRole("button", {
        name: "Equip rootgrasp",
        exact: true,
        disabled: false,
      });
      await lastSpell.focus();
      await page.keyboard.press("Enter");
      await page.getByText("Remove a spell to free up a slot.").waitFor();
      assert.equal(
        await page.locator(".expedition-loadout .loadout-handle").count(),
        0,
      );
      assert.equal(await page.locator(".spell-drop").count(), 0);
      assert.equal(await commandCount(page, "character.equipSpell"), 2);
      await page.getByRole("button", { name: "Unequip Storm Pulse" }).click();
      await page.getByTitle("Drag Storm Pulse to equip").waitFor();
      check(
        "spell drops and keyboard equip share four slots and removal restores dragging",
      );
      await page.close();
    }
    {
      const page = await open("/dungeons/run", "state=branching");
      const paths = page.getByRole("region", { name: "Choose your next path" });
      await paths.getByRole("button", { name: /encounter Patrol/i }).click();
      await page
        .locator(".expedition-map-fork[aria-pressed=true]")
        .filter({ hasText: "Patrol" })
        .waitFor();
      assert.equal(await commandCount(page, "dungeon.choosePath"), 0);
      check("previewing a branch updates the map without taking the path");
      await page.close();
    }
    {
      const page = await open("/library");
      const entries = page.locator(".library-list tbody tr");
      await entries.first().waitFor();
      const count = await entries.count();
      await page.getByRole("button", { name: "Compare", exact: true }).click();
      await page.locator('.library-list[data-view="compare"]').waitFor();
      assert.equal(await entries.count(), count);
      await page.getByRole("button", { name: "Gallery", exact: true }).click();
      await page.setViewportSize({ width: 390, height: 844 });
      const entry = entries.nth(1).getByRole("button");
      await entry.click();
      await page.waitForFunction(() =>
        document.activeElement?.classList.contains("library-detail"),
      );
      await page.getByRole("button", { name: "Back to list" }).click();
      assert.ok(
        await entry.evaluate((element) => element === document.activeElement),
      );
      check(
        "gallery and compare share entries and mobile inspection returns to the selected entry",
      );
      await page.close();
    }
    {
      const page = await open("/spells");
      await page.getByRole("button", { name: "Preview cast" }).click();
      await page.locator(".library-cast-demo canvas").waitFor();
      await page.getByRole("button", { name: "Close preview" }).click();
      assert.equal(await commandCount(page, "castSpatial"), 0);
      check("owned spell previews stay outside live combat");
      await page.close();
    }
    {
      const page = await open("/library?category=enemies&entry=goblin");
      const preview = page.locator(".library-creature canvas");
      const attack = page.getByRole("button", { name: "Play attack" });
      await page
        .getByRole("heading", { name: "Goblin", exact: true })
        .waitFor();
      await attack.waitFor();
      const canvas = await preview.elementHandle();
      const start = await preview.screenshot();
      await page.getByRole("button", { name: "Rotate enemy right" }).click();
      const rotated = await preview.screenshot();
      assert.ok(!rotated.equals(start), "rotation changes the model pose");
      const bounds = await preview.boundingBox();
      const centerX = bounds.x + bounds.width / 2;
      const centerY = bounds.y + bounds.height / 2;
      await page.mouse.move(centerX, centerY);
      await page.mouse.down();
      await page.mouse.move(centerX - 76, centerY, { steps: 4 });
      await page.mouse.up();
      assert.ok(
        !(await preview.screenshot()).equals(rotated),
        "drag rotates the model",
      );
      await attack.click();
      assert.ok(await attack.isDisabled());
      await page.locator(".preview-motion:enabled").waitFor();
      for (const name of ["Water Elemental", "Moss-Covered Golem"]) {
        await page.getByRole("button", { name, exact: true }).click();
        await page.getByRole("heading", { name, exact: true }).waitFor();
        await attack.waitFor();
        assert.ok(
          await preview.evaluate(
            (element, previous) => element === previous,
            canvas,
          ),
        );
      }
      await layout(page, "enemy-preview", [320, 390, 1440]);
      check(
        "Library rotates, plays an explicit attack and reuses the canvas across enemy types",
      );
      await page.close();
    }
    {
      const page = await open("/library?category=spells&entry=fireball");
      const preview = page.getByRole("button", { name: "Preview cast" });
      const canvas = page.locator(".library-cast-demo canvas");
      const replay = page.getByRole("button", { name: "Replay", exact: true });
      await preview.waitFor();
      assert.equal(await canvas.count(), 0);
      await page.setViewportSize({ width: 320, height: 740 });
      await preview.evaluate((button) =>
        button.scrollIntoView({ block: "end" }),
      );
      await preview.click();
      await canvas.waitFor();
      const bounds = await canvas.boundingBox();
      assert.ok(bounds.y >= 0 && bounds.y + bounds.height <= 741);
      await page.locator(".replay-cast:enabled").waitFor();
      await replay.click();
      assert.ok(await replay.isDisabled());
      await page.locator(".replay-cast:enabled").waitFor();
      await layout(page, "spell-preview", [320, 390, 1440]);
      await canvas.evaluate((element) =>
        element
          .getContext("webgl2")
          .getExtension("WEBGL_lose_context")
          .loseContext(),
      );
      await page.getByText("The spell preview could not load.").waitFor();
      await page.getByRole("button", { name: "Close preview" }).click();
      assert.equal(await canvas.count(), 0);
      check(
        "Library plays a cast on request, replays it and closes the preview",
      );
      await page.close();
    }
    {
      const page = await open("/", "account=signed-out");
      await page
        .getByRole("button", { name: "Create account", exact: true })
        .waitFor();
      await page
        .getByRole("button", { name: "Sign in", exact: true })
        .last()
        .click();
      await page.getByRole("dialog", { name: "Account entry" }).waitFor();
      await page.keyboard.press("Escape");
      await page.setViewportSize({ width: 390, height: 844 });
      const toggle = page.getByRole("button", { name: "Toggle Sidebar" });
      await toggle.click();
      const nav = page.getByRole("dialog", { name: "Game navigation" });
      await nav.waitFor();
      await page.keyboard.press("Escape");
      assert.ok(
        await toggle.evaluate((element) => element === document.activeElement),
      );
      await toggle.click();
      await nav.getByRole("link", { name: "Library", exact: true }).click();
      await page
        .getByRole("heading", { name: "Library", exact: true })
        .waitFor();
      assert.equal(await nav.count(), 0);
      await page.goBack();
      await page
        .getByRole("heading", { name: "Shards of Affinity", exact: true })
        .waitFor();
      check(
        "signed-out account entry, mobile navigation, Escape focus restoration and browser back",
      );
      await page.close();
    }
    {
      const page = await open("/characters/hero");
      const rename = page.getByRole("button", {
        name: "Rename Mira",
        exact: true,
      });
      await rename.click();
      const dialog = page.getByRole("dialog", { name: "Rename Character" });
      const input = dialog.getByRole("textbox", { name: "Character Name" });
      await input.fill("Mira of the North");
      await dialog.getByRole("button", { name: "Rename", exact: true }).click();
      assert.ok(
        await dialog
          .getByRole("button", { name: "Renaming...", exact: true })
          .isDisabled(),
      );
      await page
        .getByRole("heading", { name: "Mira of the North", exact: true })
        .first()
        .waitFor();
      assert.equal(await commandCount(page, "character.renameCharacter"), 1);
      await page
        .getByRole("button", { name: "Increase intelligence", exact: true })
        .click();
      await page.getByRole("button", { name: "Apply stat changes" }).click();
      await page.getByText("Applied stat changes.", { exact: true }).waitFor();
      assert.equal(await commandCount(page, "character.applyStatIncrease"), 1);
      const stats = page.getByRole("tab", { name: "Stats", exact: true });
      await stats.focus();
      await page.keyboard.press("ArrowRight");
      await page
        .getByRole("heading", { name: "Available spells", exact: true })
        .waitFor();
      await page
        .getByRole("button", { name: "Equip storm pulse", exact: true })
        .click();
      await page
        .getByRole("button", { name: "Unequip Storm Pulse", exact: true })
        .waitFor();
      await page
        .getByRole("button", { name: "Unequip Storm Pulse", exact: true })
        .click();
      await page
        .getByRole("button", { name: "Unequip Storm Pulse", exact: true })
        .waitFor({ state: "detached" });
      await page.getByRole("tab", { name: "Equipment", exact: true }).click();
      await page
        .getByRole("button", { name: "Equip Iron Sword", exact: true })
        .click();
      await page
        .getByRole("button", { name: "Unequip Iron Sword", exact: true })
        .waitFor();
      check(
        "character rename, pending protection, attributes, keyboard tabs and equip/unequip",
      );
      await page.close();
    }
    {
      const page = await open("/loot");
      await page
        .getByRole("button", { name: "Claim loot", exact: true })
        .click();
      assert.ok(
        await page
          .getByRole("button", { name: "Claiming...", exact: true })
          .isDisabled(),
      );
      await page.getByRole("heading", { name: "No loot waiting" }).waitFor();
      assert.equal(await commandCount(page, "claimLoot"), 1);
      check("loot claim updates visible inventory without duplicate requests");
      await page.close();
    }
    {
      const page = await open("/friends");
      await page.getByRole("button", { name: "Accept", exact: true }).click();
      await page.getByText("No requests waiting.", { exact: true }).waitFor();
      await page.getByLabel("Enter their friend code").fill("SANCTUM-123");
      await page
        .getByRole("button", { name: "Find player", exact: true })
        .click();
      await page
        .getByRole("button", { name: "Send friend request", exact: true })
        .click();
      await page
        .getByRole("button", { name: "Request sent", exact: true })
        .waitFor();
      check("friend acceptance, lookup and request feedback");
      await page.close();
      const inbox = await open("/invitations");
      await inbox.getByRole("button", { name: "Accept invitation" }).click();
      await inbox
        .getByRole("heading", { name: "Choose your adventurer" })
        .waitFor();
      assert.equal(await commandCount(inbox, "social.respondInvitation"), 1);
      check(
        "invitation requires explicit acceptance and navigates to preparation",
      );
      await inbox.close();
    }
    for (const account of ["owner", "guest"]) {
      const page = await open(
        "/dungeons/company/company",
        `account=${account}`,
      );
      await page
        .getByRole("button", { name: "I'm ready", exact: true })
        .waitFor();
      if (account === "owner")
        assert.ok(
          await page
            .getByRole("button", { name: "Start encounter together →" })
            .isDisabled(),
        );
      else {
        assert.equal(
          await page
            .getByRole("button", { name: "Start encounter together →" })
            .count(),
          0,
        );
        assert.equal(await page.getByLabel("Host's dungeon choice").count(), 0);
      }
      await page
        .getByRole("button", { name: "I'm ready", exact: true })
        .click();
      await page
        .getByRole("button", { name: "Not ready", exact: true })
        .waitFor();
      assert.equal(await commandCount(page, "preparation.ready"), 1);
      check(`${account}: fresh readiness and host-only encounter controls`);
      await page.close();
    }
    {
      const page = await open("/battle/live");
      const spell = page.getByRole("button", { name: /^Fireball/ });
      await spell.click();
      await page
        .getByText("Tile controls and threat preview", { exact: true })
        .click();
      await page.getByRole("button", { name: /^Tile 3, 3: Goblin/ }).click();
      assert.equal(await commandCount(page, "castSpatial"), 0);
      const cast = page.getByRole("button", { name: "Cast", exact: true });
      assert.ok(await cast.isEnabled());
      await cast.click();
      await page.waitForFunction(() =>
        window.sanctumPreview.commands.some(
          (command) => command.path === "castSpatial",
        ),
      );
      assert.equal(await commandCount(page, "castSpatial"), 1);
      check("spell and target selection prepare the action; only Cast commits");
      await page.close();
      const replay = await open("/battle/finished/result");
      await replay
        .getByRole("button", { name: "Watch battle replay ↓" })
        .click();
      await replay
        .getByRole("button", { name: "Cards", exact: true })
        .waitFor();
      assert.equal(
        await replay.getByRole("button", { name: "Cast", exact: true }).count(),
        0,
      );
      assert.equal(await commandCount(replay, "castSpatial"), 0);
      check("recorded replay exposes no live Cast action");
      await layout(replay, "replay", [390, 1440]);
      await replay.close();
    }
  }
  for (const [route, query, text] of [
    ["/characters", "state=empty", "Your roster is empty"],
    ["/loot", "state=empty", "No loot waiting"],
    ["/library?q=notarealspell", "", "No matching entries"],
    ["/characters/hero", "state=error", "Could not load this character"],
    ["/dungeons/company/company", "state=error", "Preparation unavailable"],
    [
      "/dungeons/company/company",
      "state=reconnecting",
      "Connecting to this expedition",
    ],
    ["/dungeons/company/company", "state=closed", "This preparation is closed"],
    ["/characters/hero", "state=long", "Seraphina"],
  ]) {
    const page = await open(route, query);
    if (text) await page.getByText(text, { exact: false }).first().waitFor();
    await layout(
      page,
      `${route.replaceAll("/", "-").split("?")[0]}-${query}`,
      [320, 390, 1440],
    );
    await page.close();
  }
  {
    const page = await open("/characters/hero", "state=mutation-error");
    await page.getByRole("button", { name: "Rename Mira" }).click();
    const dialog = page.getByRole("dialog", { name: "Rename Character" });
    await dialog.getByLabel("Character Name").fill("Mira the Wise");
    await dialog.getByRole("button", { name: "Rename", exact: true }).click();
    await dialog.getByRole("alert").waitFor();
    assert.equal(
      await dialog.getByLabel("Character Name").getAttribute("aria-invalid"),
      "true",
    );
    assert.ok(
      await dialog
        .getByRole("button", { name: "Rename", exact: true })
        .isEnabled(),
    );
    await page.keyboard.press("Escape");
    check("failed rename announces the error and permits recovery");
    await page.close();
  }
  {
    const page = await browser.newPage();
    await page.goto(`${base}?state=loading#/dungeons/company/company`);
    await page
      .getByRole("status")
      .filter({ hasText: "Loading shared preparation" })
      .waitFor();
    await page.close();
    const assets = await browser.newPage();
    await assets.route("**/art/**", (route) => route.abort());
    await assets.route("https://fonts.googleapis.com/**", (route) =>
      route.abort(),
    );
    await assets.goto(`${base}#/`);
    await assets.getByRole("link", { name: "Dungeons", exact: true }).click();
    await assets.waitForFunction(() => location.hash.startsWith("#/dungeons"));
    check(
      "loading state is announced; missing decoration does not block navigation",
    );
    await assets.close();
  }
  {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      reducedMotion: "reduce",
    });
    await page.goto(`${base}?view=components`);
    const trigger = page.getByRole("button", {
      name: "Open dialog",
      exact: true,
    });
    await trigger.click();
    const dialog = page.getByRole("dialog", { name: "Rename character" });
    await dialog.waitFor();
    for (let index = 0; index < 6; index++) {
      await page.keyboard.press("Tab");
      assert.ok(
        await dialog.evaluate((element) =>
          element.contains(document.activeElement),
        ),
      );
    }
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
    await page.waitForFunction(
      () => document.activeElement?.textContent === "Open dialog",
    );
    assert.ok(
      await trigger.evaluate((element) => element === document.activeElement),
    );
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("menuitem", { name: "Inspect character" }).waitFor();
    await page.keyboard.press("Escape");
    await layout(page, "components", [390, 1440]);
    check(
      "dialog focus containment, Escape restoration and menu keyboard access",
    );
    await page.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await writeFile(
    path.join(output, "results.json"),
    JSON.stringify({ checks, errors }, null, 2),
  );
  await browser.close();
}
