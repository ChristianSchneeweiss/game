# Enemy model collection

The game uses **22 original models for 22 enemy types**. The Library, battles and recordings select each file by stable enemy type. Select an enemy in the Library to rotate it or play its attack. For individual clips, run `bun run dev:sanctum` and [open the animated gallery](http://127.0.0.1:3015/dev/enemy-models.html). The gallery frames each figure independently. Check the battle view to compare sizes.

Each file contains **Idle, Walk, Attack, Cast, Hit and Death**. Walk covers steps, glides and flight. Casters use Cast for offensive and supportive spells. The 132 embedded clips move articulated parts through node transforms. The 22 self-contained files total **6,341,112 bytes**. The [export report](../../apps/client/public/models/enemies-v1/original-report.json) records names, sizes, clips and output hashes.

## Source models

All active geometry and clips are authored in the project. [The runtime registry](../../apps/client/src/routes/battle/-presentation/enemy-miniatures.ts) maps every enemy type to its exported file. The [gallery roster](../../apps/client/dev/enemy-model-roster.ts) uses the same mapping and identifies the details to check on each figure.

| Source under `scripts/` | Figures |
| --- | --- |
| `create-goblin.ts` | Goblin |
| `bestiary/undead.ts` | Skeleton Grunt, Rotting Corpse, Ghoul Knight Ivern, Emberbound Revenant, Ashen Skeleton |
| `bestiary/spirits.ts` | Wisp of Regret, Lurking Flame Wraith |
| `bestiary/crawler.ts` | Crypt Crawler |
| `create-moss-golem.ts` | Moss-Covered Golem |
| `bestiary/forest.ts` | Barkhide Shaman, Hollowed Oakwarden, Elder Treant |
| `bestiary/sky.ts` | Thundermaw, Thunder Drake, Sky Serpent, Storm Hatchling, Skybolt Wyvern |
| `bestiary/coast.ts` | Commander Kelvaris, Fishfolk Shaman, Fishfolk Scout |
| `create-water-elemental.ts` | Water Elemental |

## Rebuild and verify

From the repository root with dependencies installed, run the relevant generator and regenerate placement data. `create-bestiary.ts` exports all 19 figures under `scripts/bestiary/`. The remaining three have individual scripts.

```sh
bun scripts/create-goblin.ts
bun scripts/create-water-elemental.ts
bun scripts/create-moss-golem.ts
bun scripts/create-bestiary.ts
bun scripts/prepare-enemy-placement.ts
bun tests/battle/run.ts assets.test model-loading.test biome-presentation.test forest-presentation.test spell-art.test
```

`prepare-enemy-placement.ts` measures 16 samples across each idle cycle and the end of each death clip. The placement data normalizes height and footprint and grounds settled deaths. Tests check the file hashes against the measurements.

## Battle integration

Party members use the Shard Wayfarer. Unknown or absent enemy types in older recordings retain the Dragon fallback. Display names never determine a model.

Each scene requests only its distinct model URLs. Individual actors share immutable geometry and materials and own their animation mixers. The cache ignores stale loads and releases resources after the last owner leaves. If a clip is missing the actor uses its idle pose and the scene displays a notice. Reduced motion and replay seeking settle deaths immediately.

[Open the battle art preview](http://127.0.0.1:3015/dev/battle-replay.html?lineup=2) to cycle six mixed lineups covering the roster. To inspect effects at the recorded recipients, [open a themed encounter](http://127.0.0.1:3015/dev/battle-replay.html?encounter=storm), enable **Hold at impact** and use **Jump to spell**. Changing the lineup affects only the displayed models. See [the design guide](../../DESIGN.md) for scenery and spell previews.

## Historical sources and licensing

The earlier collection used the imports below. Their files and notices remain under `apps/client/public/models/enemies-v1/`. Their licenses apply to the imported assets.

- **Quaternius Ultimate Monsters:** Orc, Fish, Dragon, Dragon Evolved, Ghost and Ghost Skull. The [creator's page](https://quaternius.com/packs/ultimatemonsters.html) specifies CC0 and animated glTF models. Original Drive URLs, SHA-256 hashes and retained clips are in [source-manifest.json](../../apps/client/public/models/enemies-v1/source-manifest.json) and [build-report.json](../../apps/client/public/models/enemies-v1/build-report.json). The original downloaded license is preserved, including its mismatched “Ultimate Platformer Pack” heading; the Ultimate Monsters page independently establishes the pack's CC0 dedication.
- **KayKit Skeletons:** Minion, Warrior and Mage, from the [creator's official repository](https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Skeletons-1.0/tree/15b62b9bad122f72926c10fb14d622c73819fa54), pinned at `15b62b9bad122f72926c10fb14d622c73819fa54`. The [creator's listing](https://kaylousberg.itch.io/kaykit-skeletons) specifies CC0. The original license is beside the models.
- **Mesh2Motion:** spider and snake, from the [official repository](https://github.com/Mesh2Motion/mesh2motion-app/tree/2d3d1ff03247d9e7e830d1ae375653da4e2146e2), pinned at `2d3d1ff03247d9e7e830d1ae375653da4e2146e2`. Its [asset license](https://github.com/Mesh2Motion/mesh2motion-app/blob/2d3d1ff03247d9e7e830d1ae375653da4e2146e2/LICENSE-CC0.MD) is CC0. The animated files are under `static/animations`; the similarly named `static/models` files do not contain the rigs or clips.
- **Quaternius Animated Zombie:** downloaded FBX plus its palette texture from the [creator's CC0 pack](https://quaternius.com/packs/animatedzombie.html). Converted to GLB with the original texture. [Download provenance](zombie-downloads.json), [conversion report](../../apps/client/public/models/enemies-v1/fbx-report.json).
- **Tennessippi Free Treant Pack:** Tree01 and Tree02 from the [creator's CC0 listing](https://tennessippistudios.itch.io/treant-pack). Downloaded the free archive, converted its two FBX bodies, and embedded the original dark/light albedos. Archive SHA-256: `1fcddcbd1fbbc8ec84f6001b2192d22794a927c9be2a929457a537e908862cd8`. [Extracted file hashes](treant-files.json), [actual FBX stacks](fbx-inspection.json), [conversion report](../../apps/client/public/models/enemies-v1/fbx-report.json). The archive did not include a separate license document; the creator's page states CC0.

## Historical conversion notes

KayKit exports retain idle, melee/unarmed attack, casting, hit and death. Ultimate Monsters exports retain idle, attacks, hit and death; their generic punches are not bespoke spell casts. The spider has native attack/bite/hit/death/idle/walk; the snake has bite/death/hit/idle.

The zombie's actual source contains bite, crawl, idle, run and walk, with no hit or death. This collection retains bite, idle and walk. Treants have three attacks, three deaths, idle, dance, run and taunt; this collection retains attacks, deaths, idle and taunt. No cast/hit clips were found. The gallery does not rename stock motions to imply missing actions are authored.

FBX conversion uses Three.js's loader/exporter, maps source albedos to standard materials, and flips texture V coordinates to preserve the original FBX texture orientation. Treant albedos are resized to 512 pixels; the zombie palette is unchanged. Normal/detail masks are omitted. The loader keeps and normalizes the four strongest skin weights where a vertex has more than four; converted idle and death poses have been visually checked in the battle arena.

To reproduce the archived imports from the original downloads, run the two conversion scripts.

```sh
bun scripts/prepare-enemy-models.ts /path/to/gltf-sources
bun scripts/convert-enemy-fbx.ts /path/to/fbx-sources
```

The glTF source directory needs the files and a `sources.json` copied from [source-manifest.json](../../apps/client/public/models/enemies-v1/source-manifest.json). Download URLs and expected hashes are included. For FBX, preserve the archive-relative paths documented in [treant-files.json](treant-files.json), and place `Zombie.fbx` / `ZombieTexture.png` alongside the extracted `Treant Package` directory. FBX hashes are checked by the conversion script. Generator scripts and their exporter helper are in `scripts/`.

## Original collection verification

These reports describe the initial imports before the original Goblin and the revised golem and elemental. See [the current design](../../DESIGN.md) for the latest verification workflow.

- Client/server TypeScript checks and a production Vite bundle build pass. All 16 enemy GLBs are included under `models/enemies-v1/`. Existing bundle-size warnings remain. The standard Doppler build wrapper could not read its keyring token in this shell; Vite was run directly into a temporary directory without deploying.
- [Khronos glTF validation](validation.json): 16 GLBs, **0 errors**, 41 warnings. Warnings concern imported skin hierarchy/local transforms and source PNG metadata/dimensions. Both original models have zero warnings. They are retained as review caveats, not silently described as clean production imports.
- Initial collection [gallery smoke check](gallery-smoke.json): all 22 roster entries loaded and all **133 available animation selections** worked, with no browser errors. Search correctly narrows to the four coastal enemies and clearing restores the full list. This checks loading and clip selection, not a frame-by-frame certification of every deformation.
- Visual inspection rejected the misleading Goleling candidate, corrected FBX texture orientation, and adjusted gallery framing over the idle cycle so flying wings clear the pedestal.

- Battle tests cover roster completeness, unknown-type fallback, required native clips, independent animation instances, repeated attacks, measured bounds, cache ownership, stale requests and isolated load failures, alongside existing combat/presentation checks.
- [Battle browser check](battle-smoke.json): all 22 enemy assignments loaded across six lineups with no browser errors. Full 4× playback and reduced-motion seeking preserve the recorded final state.
- React Doctor remains at its prior 63/100 score; pre-existing diagnostics are outside this asset integration.

Collection previews: [original golem](screenshots/golem-preview.png), [original water elemental](screenshots/water-preview.png), [fishfolk base](screenshots/fishfolk-preview.png), [treant base](screenshots/treant-preview.png).
