# Shards of Affinity

## Shared decisions

Players come here to get back into a fight, prepare a hero or pick a dungeon. Give each destination a place in the same world. Frame the selected hero in the hall arch, spread the map across the whole screen and read collections at the archive desk. Keep the key decision in reach even with a single character or item. A slim vertical navigation strip leaves the full height of the scene available on desktop. Use the drawer on phones and short screens. Keep account, invitations and loot within reach.

Cinzel carries titles and the game crest. Spectral carries mixed-case names, commands and descriptions. Use tabular numbers for resources. Set ivory type against deep blue shadows. Use amber for selection and primary actions, cyan for magic and movement. Reserve engraved edges for real objects such as the spellbook, portraits and equipment. The elongated diamond from the shard repeats on the title, map pins and navigation. Keep foreground controls legible in daylight and night lighting. Respect reduced motion.

## The journey

- The title scene is the main menu. An active fight comes first. New players can make a character, explore dungeons or browse the Library. Every action is a real link or account control.
- `camp.webp` places returning players and friends by the fire overlooking the same citadel as the title. `hall.webp` leaves the arch, sky and stone floor clear for the equipped 3D hero. `archive.webp` brings spell, item, reward and reference screens to the same candlelit desk. These original paintings share the court's tracery, red maples, mist and firelight.
- The six districts share one map. Select a landmark to see its level range and enter preparation. The expedition log holds shared, active, finished and abandoned runs. The resume link returns to a saved expedition. Map position is illustrative. It never restricts dungeon access.
- Show the realm above its party, encounters and results. Wave portraits reveal the full enemy list. Edit the loadout from the selected hero, keeping preparation in place. A route preview changes the highlighted road. Only the explicit choice commits the party to a path.
- Use the same entry list for the illustrated Library gallery and the comparison table. Keep the selected entry while switching between them. On narrow screens, move focus between the selected entry and its reading panel.
- The character sheet and combat share a rig, equipped gear and animation clips. Check the figure at portrait and tile scale. Let players rotate it to see the cape and equipment.
- On the character sheet and in expedition preparation, drag an item by its icon or choose Equip. Keep the rest of the row free for scrolling. Highlight the matching gear slot in cyan. Spells share one drop area because a build saves up to four spells without a fixed order. Escape cancels the drag and leaves the workshop open.
- The battle grid remains the source of truth for movement and targets. Scenery frames the playable tiles. Keep Cards, tile controls, replays, reduced motion and failure recovery available.

## Art sources

The paintings and sprite sheets were generated with built-in ImageGen and encoded as WebP under `apps/client/public/art/`. These are the condensed prompts for future art passes. Keep text and controls in the interface.

- `sanctum.webp` — Wide fantasy title painting. A hooded adventurer with a scarlet cape and crystal staff faces a sunlit castle, waterfalls and a floating turquoise shard. Leave the left cliff dark and spacious for the menu.
- `realms.webp` — A continuous painted relief map with six landmarks in two rows. Place an ice cavern, haunted crypt and volcanic fortress across the north, then a forest sanctuary, lightning spire and flooded temple across the south. Match pin positions in `realm-catalog.ts`.
- `court.webp` — A deserted stone courtyard framed by ancient arches, broken stairs, vines, lanterns and cool mist. Leave a quiet open center for the playable board.
- `camp.webp` — A firelit camp among red maples at dusk, facing the citadel across a blue valley. Keep the tent, distant skyline and fire visible on the right.
- `hall.webp` — A vaulted stone terrace looking into a luminous turquoise valley through a Gothic arch. Frame the hero with crimson leaves, keeping the center and floor clear.
- `archive.webp` — A candlelit Gothic library with moonlight through a tall window. Frame the reading desk with books and warm pools of light.
- `arenas.webp` — Six landscapes in two columns and three rows. Pair a green woodland with a moonlit crypt, volcanic ruins with a storm citadel, then a flooded sanctuary with a glacial cavern. Keep landmarks around the edges so silhouettes and labels read against the center. Avalanche Lair uses the glacial scene in expedition screens.
- `portraits.webp` — A four-by-four square atlas of painted RPG icons, each centered on a dark field. The first row shows scarlet and teal hooded heroes, a goblin and a moss golem. Follow with plate, sword, staff, robes, healing and mana potions, a crystal, ring, helmet, boots, gloves and cloak. Match the cell order in `game-art.tsx`.
- `enemies.webp` — Use the first row of `portraits.webp` as the style reference. Paint twenty close-up enemy portraits in five columns and four rows with no gutters. Use distinct silhouettes, fine rim light and dark teal backgrounds. Follow the `enemyAtlas` order in `game-art.tsx` from Skeleton Grunt to Water Elemental.

## Battle art

The six arenas share a stone board with gold trim. Change the light, corner shrines, crest, obstacles and backdrop together. Use the court for goblins and mixed encounters. Forest, crypt, ashen, storm and tides each have a matching palette. Keep obstacles on the blocked tiles supplied by the battlefield. Preserve movement and targeting colors over every stone finish.

The 22 enemies have their own models and six embedded clips each. Check the faces, outlines and gear in the Library, then check their scale against the party in a fight. The same miniature bases and equipped hero appear in previews and combat. An item change updates its socket or material on the individual figure.

## Animation and casting

Build the figures and their animation clips offline. The client loads local GLBs and plays their clips through Three.js. No prompts, provider keys or generation calls are involved in game sessions. Reduced motion holds previews still until a player requests an attack or a cast, or rotates a model.

The cast cue controls the gesture, the light at the caster, travel and impact. `spell-appearance.ts` maps 39 spells to 29 visual motifs. `spell-geometry.ts` builds the ribbons and shapes. `action-feedback.tsx` places them using the recorded recipients and tiles. For lifesteal, show the strike on the opponent and restoration on the caster. Pause and speed controls share a clock with the models. Reduced motion keeps the impact visible without travel or sparks.

In **Library → Spells**, select a spell and choose **Preview cast**. The demonstration uses the battle art with one sample target or the caster alone. **Replay** repeats the demonstration. The combat log determines actual targets and outcomes in a fight.

## Combat feedback

The 3D battle and replay share one clock. The prepared swing lands at 45% of the clip. A damaging hit holds the pose for 40 ms, or 65 ms for a critical or finishing hit, inside the existing recovery window. The camera pushes toward the cast, then settles over the board. Reduced motion keeps the camera still and shows fixed health changes. Faster playback softens camera movement.

`combat-impact.ts` compares the displayed health before and after each event. A critical marker belongs to the recipient recorded in the event. An old recording with only a cast-level critical flag uses that flag. A later death event leaves an already fallen miniature in place. Seeking should clear the numbers and leave the figures in their recorded positions.

The speaker button controls sound in live 3D combat and replays. The browser remembers the setting. Sound starts after interaction with the battle. Pause, skip, seek, leaving the view and hiding the tab stop playback. `bun scripts/create-combat-audio.ts` rebuilds `apps/client/public/audio/combat.wav` from original synthesized sounds. Keep sample timing in `combat-sounds.ts` synchronized by regenerating the file after any duration change.

For a visual check, open `dev/battle-replay.html` in the Sanctum preview. Try **Crushing Blow** in Forest, **Lightning Surge** in Storm and **Soulflare** in Ashen. Check the swing, multiple recipients and simultaneous damage and healing at 1×. Pause on impact, change speed, resume and seek back to the same event.

## Rebuilding the models

Run these commands from the project root after changing the figures. Regenerate placements after changing any enemy.

```sh
bun scripts/create-adventurer.ts
bun scripts/create-goblin.ts
bun scripts/create-moss-golem.ts
bun scripts/create-water-elemental.ts
bun scripts/create-bestiary.ts
bun scripts/prepare-enemy-placement.ts
bun scripts/create-arena-art.ts
```

See the [enemy collection](docs/enemy-models/README.md), [arena exports](apps/client/public/models/arenas/PROVENANCE.md) and [hero provenance](apps/client/public/models/battle-v2/PROVENANCE.md) for asset ownership and historical imports.

## Verification

Use `bun run dev:sanctum` for the production routes with local fixture data. Run `node scripts/check-sanctum-browser.mjs` and `node scripts/check-battle-mobile.mjs` with Playwright available. Check navigation, all six destinations, gear changes, the Library preview, combat, keyboard access and WebGL recovery at desktop and phone widths.
