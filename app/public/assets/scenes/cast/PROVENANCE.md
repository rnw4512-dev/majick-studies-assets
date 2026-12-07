# Aetheria cast art — provenance

All files here (and `scenes/games/{starbound-observatory,five-gate-hall,moonlit-exam-hall}-v1*.webp`) are original artwork
created for the project owner with ChatGPT image generation on 2026-12-07 and approved by the owner on 2026-12-07
for integration. No third-party characters, brands, stock photos or reference photos (per the supplied PROVENANCE).

| Folder | Source package | Changes by Claude |
|---|---|---|
| `flames/arcane-1…4.webp` | Aetheria-Flames.zip (`flame-01…04.png`, 1254²) | resized to 256 px, WebP |
| `stickers/{nature,relics,apothecary,celestial}/*.webp` | Aetheria-Filler-Assets.zip (four 1448×1086 sticker sheets) | each piece cut from its sheet along its own alpha (neighbours removed, soft glow kept), ≤384 px WebP; crop boxes in the original cut log |
| `assistants/{lumen-fairy,bramble-sprite}-{a,b}.webp` | Aetheria-Assets.zip | resized to 320 px |
| `characters/*.webp` | Aetheria-Assets.zip | resized to 640 px |
| `scenes/games/*-v1.webp` + `-820` | Aetheria-Assets.zip backgrounds (1672×941) | re-encoded; 820 px phone copies |

`asset-manifest.json` lists every file with its source sha256 (where one source file maps to one asset) and output sha256.
Static illustrations only: motion comes from CSS transforms and cross-fades, never from redrawn frames.
