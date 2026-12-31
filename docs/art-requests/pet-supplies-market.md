# Art request: Pet Supplies Market (for ChatGPT)

The Pet Supplies Market (Enchanted Atelier → Pet Supplies Market) shows a picture for every Guardian care item.
Nine use existing art. These four use a close stand-in until a picture made for them arrives:

| Care item (`id`) | What it is | Stand-in now |
|---|---|---|
| Starlight Treats (`starlight-treat`) | a small pouch or tin of tiny star-shaped celebratory treats | gift box |
| Comet Ball (`comet-ball`) | an enchanted chase ball with a little glowing comet tail | purple yarn ball |
| Moonvine Plush (`moonvine-plush`) | a soft plush fawn made of moonvine leaves and flowers (Briar's favorite) | fish plush |
| Ribbon Comet Toy (`ribbon-comet`) | a fast ribbon toy: a star with long flowing ribbons (Zephyr's favorite) | lilac feather |

**Style:** the same painted look as the Sanctuary furniture and toys sheet (Dec 10): deep plum and violet with gold
trim, soft rim light, front three-quarter view. One object per picture, nothing else in frame.

**Delivery:** one transparent PNG per item, about 512 px on the long side, named `<id>.png`. A single sheet is fine
too; Claude will cut it. Original art only: no photos, and nothing copied from other games, films or brands.

Claude will cut them to WebP, record provenance, point `MARKET_ART` in `app/src/core/pet-market.ts` at the new files
and drop their `standIn` flag.
