# Scene artwork provenance

- landscape-castle.webp: exact Git blob 09870ccef72cb42e95ff35c6a2767719d7423482 copied from current-site/assets/rooms/landscape-castle.webp. Kathrin Polikeit (Kitty), Battle for Wesnoth, GPL-2.0-or-later, [pinned source](https://github.com/wesnoth/wesnoth/blob/033012219e737f8c1bca288e16700a8795e67117/data/core/images/story/landscape-castle.webp). Existing credit: current-site/assets/IMMERSION-CREDITS.html. Original image unmodified; CSS overlay/crop only. License copied alongside. No imitation of game art.
- study.svg, learn.svg, trials.svg, games.svg, sanctuary.svg, atelier.svg, journal.svg, council.svg, observatory.svg, utility.svg: original Aetheria scene artwork authored by ChatGPT for this commit, geometric architectural illustrations, no reference or derivative image. Temporary usable original scene variants while provenance of the remaining legacy illustrations is reviewed. These are not the finished classroom foreground, nor a replacement for the user's approved painted scenes.

## Owner-approved scene artwork
Castle retired from Home; file, original credit and GPL license retained. The listed paintings are exact copies of owner-approved AI-generated original artwork. The individual frame exception is noted below. All paths below originate under current-site/assets/ and are copied under app/public/assets/scenes/.

- fairy-hatch-forest.webp ← rooms/fairy-hatch-forest.webp; Git blob ba4385682e453e6df1c03bf290e0d0ead35edcfd; Owner's AI-generated original artwork (ChatGPT image generation), owned and approved by the project owner.
- ancient-study-library-v1.webp ← ancient-study-library-v1.webp; Git blob 6254eb0ad6588eabb1ca5fb34b7437ef12635e0b; Owner's AI-generated original artwork (ChatGPT image generation), owned and approved by the project owner.
- ancient-study-library-v1-820.webp ← ancient-study-library-v1-820.webp; Git blob 4a3b5821c3e1d77ee81915b172a0753c82eb1cb2; Owner's AI-generated original artwork (ChatGPT image generation), owned and approved by the project owner.
- game-observatory-v1.webp ← game-observatory-v1.webp; Git blob 9589b9299c96cecf54159acc3fac930fe582f621; Owner's AI-generated original artwork (ChatGPT image generation), owned and approved by the project owner.
- game-observatory-v1-820.webp ← game-observatory-v1-820.webp; Git blob ab3f59ba70df6735443c1a5ba2661eda53a6d453; Owner's AI-generated original artwork (ChatGPT image generation), owned and approved by the project owner.
- learn-classroom-v2.webp ← learn-classroom-v2.webp; Git blob 64e67fdf03c356d8bb311eea335925680ea490f6; Owner's AI-generated original artwork (ChatGPT image generation), owned and approved by the project owner.
- learn-classroom-v2-820.webp ← learn-classroom-v2-820.webp; Git blob eeae97aa454e2b91842c628f48d4ca873ec9c80d; Owner's AI-generated original artwork (ChatGPT image generation), owned and approved by the project owner.
- collegium-nine-slice.svg ← ui/collegium-nine-slice.svg; Git blob 130e3737e8e019aafb245c6a61711026e6e2b364; Original hand-coded project vector art, owner-confirmed and first added in b1471a9 (2026-10-25 UTC). The copied and source files match the original Git blob.

learn-classroom-v1 (legacy original, not currently copied into the new scene directory) is also confirmed by the owner. Effect sprites remain pending. Existing licensed manifest credits unchanged. Do not use text-bearing room_library.jpg, room_archive.jpg, room_lecture.jpg, room_observatory.jpg or majick_library.jpg as scene backgrounds. No original files edited; no reference photo used.

## Living magic refinement
Original CSS/SVG fireflies, wisps, moonbeam, localized light halos, floating candles, quills and motes authored by ChatGPT in app/src/ui/magic/AmbientScene.svelte and magic.css. No reference photos, external downloads or imported effect sprites. The scene paintings are now owner-confirmed; external effect sprites remain pending. Claude approved the anchored atmosphere visual checkpoint at f62ede7. Further placement polish may occur room by room.

## Owner provenance confirmation — 2026-11-28

Project owner explicitly confirmed fairy-hatch-forest.webp, learn-classroom-v1/v2, ancient-study-library-v1 and game-observatory-v1 as "Owner's AI-generated original artwork (ChatGPT image generation), owned and approved by the project owner." The owner reports adding these works to the repository in e6d6a4a and a667358 (2026-10-04), 220dadc (2026-11-16), and 97d409b (2026-11-26). These commit references are owner-supplied provenance history, not independently verified file-to-commit associations. Existing -820 resized derivatives of the confirmed paintings are covered. The provenance hold is cleared for these paintings only; normal release and testing gates remain.

Effect groups explosion-*, wind-*, runes-*, frame-*, leaf-*, horror-* and wild-* were reportedly uploaded by the owner in 0001086 (2026-11-26, Add files via upload). The owner message included two unselected alternatives for origin (ChatGPT-generated or downloaded). Upload alone does not establish origin or redistribution rights. The existing current-site/assets/imported-artwork/spell-icons/LICENSE.txt credits Painterly Spell Icons Part 3 by J. W. Bjerk (eleazzaar), CC BY 3.0, https://opengameart.org/content/painterly-spell-icons-part-3, https://creativecommons.org/licenses/by/3.0/, resized and converted to WebP. Do not attribute every uploaded file to that pack without confirming the file-to-source mapping and reconciling the owner's answer. These effect groups remain blocked from new runtime integration/shipping until the owner confirms origin and applicable license. Continue using original CSS/SVG effects. The separate collegium-nine-slice.svg is original hand-coded project vector art, first added in b1471a9 (2026-10-25 UTC). Other unconfirmed assets remain blocked individually. No blanket provenance waiver. No reference photos.

## Enchanted Arcade — 2026-12-03
Owner supplied and explicitly requested integration of original ChatGPT-generated clean room painting and four transparent sheets (candles, feathers, chess, puzzles). Prepared package: arcade/asset-manifest.json and 26 WebP files. No external source. Runtime activates uploaded art only when required files exist at build time; SVG fallback remains otherwise. Individual moving sprites are decorative, clipped within the existing scene, not interactive question controls. Actual binary upload pending.

- `gauntlet-ward.svg` (`app/public/assets/scenes/gauntlet-ward.svg`): original hand-authored SVG created by ChatGPT for Aetheria during this rebuild, 2026-12-04; no reference images, external downloads, or derivative artwork. First added in commit `c0e7dfc148ea680808e8cc455459487dc2410999`.

## Room paintings, game backdrops and Arcade sprites — 2026-12-05
Source for every file below: original images generated by the project owner with ChatGPT image generation on 2026-12-03 (Arcade sheets and Arcade room) and 2026-12-04/05 (rooms and backdrops), supplied directly by the owner to Claude on 2026-12-05 with a request to use them in the app. No reference photos, no external downloads, no copies of other games, films or brands were requested or used. Processing by Claude: WebP conversion (full 1672×941 at quality 84 and 820px at quality 82); transparent sheets split into individual sprites (max 320px); one faint corner mark painted out of `games/section-sort-chess-hall-v1` (OpenCV inpaint). No other edits.

Owner's original file names are listed so each file can be traced.

| File(s) in `app/public/assets/scenes/` | Owner's original | Used for |
|---|---|---|
| `celestial-sanctuary-v1.webp`, `-820.webp` | ChatGPT_Image_Dec_4_2026_09_58_58_PM-1.png | Celestial Sanctuary room |
| `enchanted-game-realm-v1.webp`, `-820.webp` | ChatGPT_Image_Dec_5_2026_08_52_20_AM-2.png | Game Realm room |
| `enchanted-atelier-v1.webp`, `-820.webp` | ChatGPT_Image_Dec_5_2026_08_52_22_AM-3.png | Enchanted Atelier room |
| `scholars-journal-v1.webp`, `-820.webp` | ChatGPT_Image_Dec_5_2026_08_52_23_AM-4.png | Scholar's Journal room |
| `council-chamber-v1.webp`, `-820.webp` | ChatGPT_Image_Dec_5_2026_08_52_24_AM-5.png | Council Chamber room |
| `trial-chamber-v1.webp`, `-820.webp` | ChatGPT_Image_Dec_5_2026_08_52_27_AM-6.png | Trial Chamber room |
| `games/gauntlet-arena-v1` | ChatGPT_Image_Dec_4_2026_09_59_17_PM-6.png | Guardian Gauntlet backdrop (not yet wired) |
| `games/hex-breaker-workshop-v1` | Enchanted_Moonlit_Potion_Atelier-3.png | Hex Breaker backdrop (not yet wired) |
| `games/constellation-observatory-v1` | Moonlit_Griffin_Observatory_Sanctuary-1.png | Memory Constellation backdrop (not yet wired) |
| `games/section-sort-chess-hall-v1` | Moonlit_Arcane_Chess_Hall-2.png (corner mark removed) | Section Sort backdrop (not yet wired) |
| `games/whispering-library-desk-v1` | Moonlit_Celestial_Magic_Library-4.png | Whispering Library backdrop (not yet wired) |
| `games/oracle-council-table-v1` | Celestial_Council_Chamber_Under_Moonlight-5.png | Oracle Lens / Scholar Investigation backdrop (not yet wired) |
| `games/seal-celebration-circle-v1` | Arcane_Trial_Beneath_the_Celestial_Rings-6.png | Round complete / Seal earned (not yet wired) |
| `games/guardian-hatching-dome-v1` | ChatGPT_Image_Dec_5_2026_08_52_19_AM-1.png | Guardian hatching (not yet wired) |
| `games/exam-day-council-v1` | ChatGPT_Image_Dec_4_2026_09_59_11_PM-5.png | Live — Exam Day, Part 3A |
| `games/focus-reading-room-v1` | ChatGPT_Image_Dec_4_2026_09_59_07_PM-4.png | Focus Tools, Part 3 (not yet wired) |
| `arcade/enchanted-arcade.webp`, `-820.webp` | ChatGPT_Image_Dec_3_2026_07_27_23_PM-1.png | Arcade room backdrop (fallback for Game Realm) |
| `arcade/chess-*.webp` (king, queen, bishop, knight, rook, pawn) | ChatGPT_Image_Dec_3_2026_07_27_27_PM-4.png | Floating chess pieces; Section Sort pieces |
| `arcade/candle-*.webp` (6) | ChatGPT_Image_Dec_3_2026_07_27_25_PM-3.png | Floating candles |
| `arcade/feather-*.webp` (6) | ChatGPT_Image_Dec_3_2026_07_27_24_PM-2.png | Floating quills and feathers |
| `arcade/puzzle-*.webp` (rune tiles, crystal pieces, ring lock, star tokens, gear box, star chest) | ChatGPT_Image_Dec_3_2026_07_27_28_PM-5.png | Floating puzzle relics; reward icons (Seals, chests, shards, hex lock) |

Not imported (kept by the owner as spares): ChatGPT_Image_Dec_4_2026_09_59_02_PM-2, _09_59_05_PM-3, _09_53_20_PM-1 … _09_53_28_PM-6.


## Room Life v2 — 2026-12-06
Owner confirmed ChatGPT-generated, 2026-12-06: current-site/assets/rewards/items, current-site/assets/rewards/aurelia/items, current-site/assets/rewards/solstice/items (77 painted items). Only selected Solstice props copied byte-identically; source untouched.
- `props/fox-star-den.webp` — `current-site/assets/rewards/solstice/items/fox-star-den.webp`; owner confirmed ChatGPT-generated 2026-12-06; expected SHA256 `217cc1c1b714d7db0297c82d070cae4b75396271493b7f81b631b7c93e007d1b`.
- `props/nebula-bowl.webp` — `current-site/assets/rewards/solstice/items/nebula-bowl.webp`; owner confirmed ChatGPT-generated 2026-12-06; expected SHA256 `3e43d62cf412da2ce31ab4aaf689ed1a6d6d3e9630cb4009794c2c062fe1541a`.
- `props/star-perch-tree.webp` — `current-site/assets/rewards/solstice/items/star-perch-tree.webp`; owner confirmed ChatGPT-generated 2026-12-06; expected SHA256 `88f42fd96cdc7913cb03f77325f85d8d087a75f05f09c2ad5b520ebdcb904a4c`.
- Bubbles (8 colors) — HorrorPen, CC BY 3.0, https://opengameart.org/content/bubbles8-colors, https://creativecommons.org/licenses/by/3.0/. Purple, blue and white WebP copied from current-site/assets/licensed/Bubbles; resized to 64×64 WebP, quality 85, alpha preserved (Pillow 11.3.0, Lanczos). purple: 2660 bytes, SHA256 d1896b5610c2d0d5b2a39afcf910b22a5ec94f94fca03bfcbc6afef772797746; blue: 2618 bytes, SHA256 f7f14484d715f8ca1a69b69c9d8d0d89282f86aa29cbc2b032e4e7ddf4bf253b; white: 1684 bytes, SHA256 fd3848a0a64c750a0a6e27289c54ddf84bb86c94ab1a064c16e6414a27ade14e.
- Original SVG/CSS particle drawings. Forest and ingredients packs excluded.
