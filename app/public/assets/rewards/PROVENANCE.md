# Magic Vault treasures — provenance

77 treasure images (accessories, furniture, décor, toys) used by the Magic Vault, Wardrobe and Sanctuary décor.

- **Author / owner:** the project owner, created with ChatGPT image generation for the original Aetheria app
  (owner confirmation recorded 2026-12). Original files: `current-site/assets/rewards/items/`,
  `current-site/assets/rewards/aurelia/items/`, `current-site/assets/rewards/solstice/items/`
  (with `collection-manifest.json` creation notes for Aurelia and Solstice).
- **Changes:** resized to fit 320×320 (aspect kept, alpha kept) and re-encoded as WebP q88 by
  `tools/vault-art/build-treasures.py`. Ids, names, kinds and rarities come from `current-site/reward-core.js`
  and the collection manifests, so old-app inventory ids match.
- **Not included:** `floating-book-stack`, `celestial-telescope`, `rune-writing-desk` (their art lives in
  `current-site/sanctuary/assets/runtime-objects/` with no recorded source).
- `SOURCE-SHA256` lists the sha256 of every original file and where its resized copy is.
