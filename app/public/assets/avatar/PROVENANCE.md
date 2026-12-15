# Scholar avatar layers

Original artwork made for Aetheria by ChatGPT image generation on 2026-12-09 at the owner's request (delivered in
Aetheria_Complete_Assets_With_Footwear.zip). No photos of real people; no designs from other games, films or brands.
Untouched source sheets (SHA256) are kept in `asset-sources/approved/chatgpt-dec09/`:

| Sheet | SHA256 | Used for |
|---|---|---|
| Hairless_bases_and_hairstyle_turnarounds.png | 6de89e40e64d411937e4cc8ee46526e533cbc910d03837741b04d2b32747a695 | version 1 bases (replaced) |
| Eight_hairstyles.png | 541241a3c5d2706d22a180d300b832e07fef0afe6f9f1451e15057b5d96f4aaa | version 1 hair (replaced) |
| footwear_legwear_sheet_01.png | 61107581d906a8138ff8b8c6d243977db526e8a720013ac2090051df6f78e3a7 | footwear/, legwear/ |
| Necklaces_and_earrings.png | 022e9f62158c53d49a041c870538a75be375ad94bb523d6d972cb0eb332d0abf | necklace/, earrings/ |

**Version 2 (current).** The body and hair come from the owner's newer sheet
`Bases_and_two_piece_hair_855pm.png` (ChatGPT, 2026-12-09 8:55 PM; SHA256 2f23cb6559a4d12ebc0b1dd5e5c405071e7118f2c39d34cacf14280c1f410ff0), which is about twice as sharp and
draws every hairstyle as a back piece and a front piece. Everything sits on one 420 × 920 canvas
(scripts in `asset-sources/approved/chatgpt-dec09/scripts/v2/`):

- **skin/**: the five bases separated at the empty columns between them, placed at their drawn size (head centre
  x 210, head top y 110). No recolouring.
- **hair/**: each style's back piece (drawn behind the body) and front piece (with the face opening), split along
  the gap between them and kept **at the size they were drawn for this body** (no stretching); the front piece is
  centred on the face and set at the hairline, the back piece shares its centre and top.
- **footwear/**, **legwear/**, **necklace/**, **earrings/**: the same items as version 1 (sheets below), refitted to
  the new body's feet, legs, neck and ears.

**Clothing (top/, bottom/)** comes from these ChatGPT sheets (2026-12-09), kept untouched in the folder above:

| Sheet | SHA256 |
|---|---|
| Pants_skirts_vests_855pm.png | e87dca60c91fd68b7f0b6f4e1c50192fca1adbe5c932d2bda218e2d730183539 |
| Tops_trousers_vests_943pm.png | cb0194a681bae9a0e17a5bfb32b97685c8e36c79973817a262da5e1075f36336 |
| Dresses_skirts_coats_943pm.png | 521cb76c2279b775f74b9e4a318f4a58b6ff2d95cbdfb24ac3c2d224db88508e |
| Wardrobe_grid_855pm.png | 407de83b40303d5f9926a6231226dea2703a37f0072f0ec673234c4bf0b80291 |

Rule (owner, 9:24 PM): clothes keep the proportions they were drawn with. Each sheet's garments get **one** scale (the
median of their waistband-to-her-waist estimates), are centred on her and never stretched; a pair of pants must reach
her ankles at that scale (the 8:55 PM grid sheet's trousers did not, so they are left out). Edge gaps of at most 4 px
take the garment's own colour; stray slivers of neighbouring items are dropped (despeck.py). Vests are placed at the
height that covers her torso without riding over her neck, and the vest's own inside-back panel, visible through the
neckline, is removed (inner_back.py). Left out because they do not fit her yet: tops with sleeves (the sleeves were
drawn spread wider than her arms hang), the navy, forest and cream vests (inside-back lines remain), and anything
painted with a mannequin's skin.

**Dresses, robes & cloaks (dress/, outerwear/) and three ruffle skirts** come from ChatGPT's
`Aetheria_Adult_Wardrobe_Expansion_Art_1.zip` (2026-12-09; kept untouched with its README, manifest and provenance in
`asset-sources/approved/chatgpt-dec09/adult-wardrobe-1024/`). ChatGPT registered these on the 1024 × 2048 master
canvas from its manifest (centre x 512, head top 96, soles 1952), so they are mapped onto ours by that information
alone (scale 643/1856, head top to 110, soles to 753, centre to 211; map.py), with no per-item stretching. As its
README asks, leftover white mannequin pixels are removed from every non-ivory item (6,244 px of a white mannequin leg
and side panel on the burgundy gown) and each piece was checked on all five skin tones. Two items are named by their
actual colours (ChatGPT's file robe-burgundy-gold is violet, robe-plum-embroidered is burgundy).

**Hairstyles added Dec 10** (gold-cuffed locs, box braid ponytail, chocolate curly bob, afro updo with lily, elegant
curly updo, glossy waves, high curly puff, braided crown) come from ChatGPT's `Aetheria_Hair_Assets.zip` (kept in
`asset-sources/approved/chatgpt-dec10/hair/`). They are drawn on the master canvas at 0.866 scale (887 × 1774), so they
are mapped by its anchors alone (hair_v3.py), with no per-style fitting. Each is one piece drawn over the body.

**Complete wardrobe, Dec 10** (18 sleeved tops and hoodies, 2 vests, 15 dresses and ball gowns, 8 coats and cloaks,
12 trousers and jeans) comes from ChatGPT's `Aetheria_Complete_Wardrobe_Dec10.zip`, drawn on the 1024 × 2048 master
canvas from its manifest and kept untouched in `asset-sources/approved/chatgpt-dec10/complete-wardrobe/`. Mapped by
those anchors alone, then fixed where inspection on all five skin tones found problems (clean_v4.py, lining.py):
collars, hoods and straps drawn over her face are trimmed at her jaw; pants and gowns drawn a little slimmer than her
hips have the thin gap at her outer thigh closed with the garment's own colour; the inside lining of the brown
jacket, forest cropped jacket and wine hooded cloak is removed so the outfit shows beneath (the other five coats keep
their lining as drawn); stray slivers are dropped. Left out: the cream draped vest (mannequin pixels by the neck).

**Fit pass v5, Dec 10 (owner: "the clothes look on top rather than on the body")** (pipeline_v5.py). ChatGPT's
registered pieces were drawn on its own mannequin, which is larger than her. Each sleeved top, dress, coat and robe now
gets one uniform scale (0.74–1.04, proportions unchanged) about her shoulder line plus a shift of at most 6 px,
chosen so it covers her shoulders, torso and arms while sticking out past her as little as possible; sleeveless pieces
keep their drawn size. The earlier fixes are re-applied (jaw trim, outer hip gaps, camisole strip at the sides of tops,
white mannequin pixels, three coat linings), and every clothing layer, older ones included, carries a soft contact
shadow onto her body (only where her body is) and gentle edge shading, so the fabric sits on her.

**Heels and more shoes, Dec 10** (36: star pumps, strappy and ankle-strap heels, Mary Jane heels, chain, buckle and
laced booties, heeled and laced knee boots, star loafers and sneakers) come from ChatGPT's Dec 9 9:43 PM footwear
sheet (`Footwear_heels_943pm.png`, SHA256 573de529b62d2c0671d83efeb9da4ecb2fcb2f00b02d43ae202f7288cf190618). Each shoe is cut from its pair and given one uniform scale and a
small drop chosen so it covers her whole foot, toes included, with the least overhang (heels.py). The sheet drew the pumps, strappy and ankle-strap heels and Mary
Jane heels empty, looking down into them, so their tan insole is made see-through (inside the shoe only, with a soft
inner shadow) and her own foot shows inside them, as worn (insole.py).

**Bare-skin underlayer (skin/*-bare.webp)**: drawn only under a dress, so her camisole and shorts never show through
cutouts, off-shoulder necklines or slits. It is her own skin colour for each tone (the median of the skin around
the clothes) shaded by the camisole's own light and shadow; no anatomy is drawn (bare.py).

**Worn, not laid on (Dec 10, owner: "she should be wearing the outfit")** (wear.py). Empty insides ChatGPT drew
into tops are made see-through so her own neck and skin show: the six hoodies' hood cavities (and the hood trim left
over her chin), the black wrap blouse's inner neck and the wine keyhole blouse's white keyhole fill. Under any shirt,
blouse or hoodie (not vests) her camisole is replaced by her own skin tone (skin/*-bare-top.webp). Every top, skirt
and pair of trousers casts a soft shadow below its hem onto her legs or the piece beneath.

**Feet and neck, Dec 10 evening (owner: "they are not on their feet")**. Her feet are drawn facing the viewer but
the sheet drew low shoes from above, so pumps, strappy, ankle-strap and Mary Jane heels and the star loafers and
sneakers are foreshortened to run from her ankle to just past her toes (heels.py, LOW); widths keep the fitted scale.
The hood trim left on her neck is removed from all six hoodies, the forest and wine hooded cloaks' hood cavities are
opened, and the crescent and star-drop necklaces are raised to the base of her neck.

**Shoes built on her feet (Dec 10, 8 PM; owner: the shoes "still look bad", "not on their feet")** — replaces every
footwear/ layer (shoes_on_feet.py). Her feet face the viewer, but the sheets drew shoes from above, so no scaling
could seat them. Each shoe is now her own foot's outline (toes smoothed into a toe box) and its broad light and
shadow, recoloured in the colour of the original ChatGPT shoe of the same name and style, with the style's opening,
straps, buckles, laces, sole, gloss and gold details drawn on top and a soft ground shadow. Procedural original art
made in code; ChatGPT's sheets remain the design reference for colours and details.

**ChatGPT repair patches, Dec 10 8:25 PM** (zips kept in `asset-sources/approved/chatgpt-dec10/repairs/`), reviewed
on her before use (repair.py): the 10 remapped blouses and shirts, the brown collared and forest cropped jackets
(dark front lining removed) and the 8 tall boots replace the earlier layers; each gets stray thin strokes removed,
the underarm gaps closed in the garment's colour, and the usual contact and hem shadows. Not used: the cream cable
cardigan repair (sleeves cut off) and the six hoodie repairs (their hoods were removed; the current hoodies keep
theirs). **Eye colours (eyes/)**: ChatGPT's 8 iris colours, sampled from its overlays (which sat a few pixels off her
irises), applied exactly over her own painted irises so pupil, rim and catch-light stay (iris.py). Shoes are now
drawn under skirts, trousers and gowns.

**Round 2, Dec 11** — ChatGPT's `Aetheria_Round2_Registered.zip` (SHA256 a14f9eb36131177d6db33455cd20fa6b47e1ee5b4aae03cf34d440267ad91cbe, kept in
`asset-sources/approved/chatgpt-dec10/round2/`), redrawn on the master canvas and reviewed on all five skin tones
before use. 28 pieces replace the live ones: the six hoodies (hoods kept, neck open), the cream cable cardigan (whole
sleeves), the purple embroidered robe, the five vests (on her shoulder line) and 15 dresses and gowns (fitted bodices,
sleeves on her arms, no mannequin strips). Not used: its forest pinafore (a duplicate of the pinafore gown). Finishing
pass as before (round2_finish.py): stray thin strokes removed, underarm and outer-hem gaps closed, shadows added.
`Aetheria_Consolidated_Repair (1).zip` (SHA256 7924a1f3479047a0d96aa15f5e167e7ad311aa358aa58ef25ee208fb3767e19d) was reviewed and not used: its jackets and cardigan are cut in
half, its hoodies restore the dark neck band, and its blouses and eyes match what is already live.

**Robes worn, Dec 12 (owner: "her arms and legs should be inside of them")** (robes_worn.py). Where a robe, coat or
cloak left her arm bare above the wrist, the fabric is continued over it in the garment's own local colour and
shading (a smooth blend, no new pattern), so her arms sit inside and only her hands show. Each coat also has an
`-under` mask (outerwear/*-under.webp): with a coat on, the top or dress beneath only shows inside the coat or away
from her arms, so blouse sleeves no longer poke out beside the coat.

**Makeup, Dec 12** (lips/, blush/, eyeshadow/, eyeliner/, lashes/, brows/, highlight/, contour/, freckles/,
accents/; 90 overlays) — ChatGPT's `Aetheria_Makeup_Face_Registered_Repair.zip` (SHA256 9cba5ee4660d3ae38505ac22720355ddeb7faaa81997e7c1dbbeae5cdcc63cdf, kept in
`asset-sources/approved/chatgpt-dec12/`), registered on the master canvas and mapped by its anchors alone; checked on
all five skin tones (eyes land on her irises, lips on her mouth). Its 8 iris colours are not used: the live eye
colours (iris.py) already match them.

**Close-look pass, Dec 12 (owner: "look close at all the clothes"; "the last hair is not correct")** (close_look.py).
Thin horizontal cuts left in the fabric by earlier registration (1–4 px gaps with fabric above and below) are closed
in every top, dress and coat by blending the rows either side; tops and dresses with sleeves have the fabric continued
over any bare arm above the wrist, like the robes; the under-coat masks keep only her neck above a coat collar. The
braided crown is scaled 1.1× about her head and raised 16 px so its face opening frames her face.

### Worn Registered Batch04 (Dec 15, ChatGPT, painted on her body)

Original art made by ChatGPT image generation at the owner's request, painted as worn on the avatar's own 887 × 1774 standing body (the ZIP 04 master, SHA256 640588c0…, same bytes). Seven existing coats repainted, replacing the earlier art for the same IDs (robe-black-fur, robe-burgundy-gold, robe-forest-embroidered, robe-purple-embroidered, cloak-purple-fur, outerwear-wine-hooded-cloak, outerwear-forest-fur-collar-cape), and eight new coats added with the owner's approval (robe-midnight-blue-fur, robe-deep-wine-fur, robe-sapphire-celestial, robe-emerald-celestial, robe-navy-botanical, robe-wine-gold-lapel, cloak-midnight-fur, outerwear-plum-fur-collar-cape). No photos of real people, no brands. Untouched garment files and ChatGPT's previews in `asset-sources/approved/chatgpt-dec15/worn-registered-batch04/`:
- `cloak-midnight-fur.png`, SHA256 ca8c53d1cb1d21b71bd3176c8764387b065752d4741b3b7fdeeef397464c70b4
- `cloak-purple-fur.png`, SHA256 f01a1aa38d70ba6a98b75321c0cb9ea574e81d5d00fc0ce326873bcdc3faf6f1
- `outerwear-forest-fur-collar-cape.png`, SHA256 530ca09001ebff5c260fbda81f4feb1493e16c970f322e69c6834ce27a85cee1
- `outerwear-plum-fur-collar-cape.png`, SHA256 13673b3fc0c504cc16a80219294bc83583ebf070dfbcda168fe5d54848bcbd1c
- `outerwear-wine-hooded-cloak.png`, SHA256 6b7935d67ef790b26b07ebecaea42a26e5d555666530f54a1e4a21d2f5e2367d
- `robe-black-fur.png`, SHA256 e73900ecccceb8950ed0e25b75b400d5b092fef637d7310087ac9f94c4a0885c
- `robe-burgundy-gold.png`, SHA256 ba0b77b88f1f087141860e73a48957724582d550b189606b5ec8e36431d541ab
- `robe-deep-wine-fur.png`, SHA256 7d468407c84cfcad57f1be9ca94709f71f928595f9a847e1c07e1906795c596a
- `robe-emerald-celestial.png`, SHA256 9005f36ca7a4a5e2052e9386d00c99da1cbc0f798fd64e3a9201b7feb014e608
- `robe-forest-embroidered.png`, SHA256 b09f9f3ac4fcc3bdd33a8930363b4d2a512f5b7f2cf7297da438402714156073
- `robe-midnight-blue-fur.png`, SHA256 651297679b69e03f60fc9d2d429b7cfb6698225657fd8e4fe7d3017c7634317c
- `robe-navy-botanical.png`, SHA256 14f872e00383aff22e94d752eb4dec7e7d2814e9f315d8fbf68333c0a98a7673
- `robe-purple-embroidered.png`, SHA256 19418ee68a7dc30c3c9af42e32cabb8148d274c0cd4e85e171523e966748a646
- `robe-sapphire-celestial.png`, SHA256 0be3f667c770c6520b5ce23e603ac10ebc76d183eca19fd08e2a8555592ab339
- `robe-wine-gold-lapel.png`, SHA256 a2353bca7842ca71bb0705b106d3a4fec5edd42302e9a1ac3b35b2abacd5382b

Fitted by Claude with `coatfit.py` (via `install.py`): mapped with `fit887.py` and cleaned; her neck in front of the back of each collar or hood; light edge fringe removed and `-under` mask built (`batch03.py`). The earlier versions stay in git history.

### Worn Registered Batch01 (Dec 13, ChatGPT, painted on her body)

Original art made by ChatGPT image generation at the owner's request: six existing items repainted as worn on the avatar's own 887 × 1774 standing body, replacing the earlier art for the same IDs (robe-ivory-fur, also replacing the batch 03 version from the same day; outerwear-brown-collared-jacket; outerwear-forest-hooded-cloak; vest-forest-embroidered; vest-navy-double-breasted; top-wine-collared-shirt). No photos of real people, no brands. Untouched garment files and ChatGPT's previews in `asset-sources/approved/chatgpt-dec13/worn-registered-batch01/`:
- `outerwear-brown-collared-jacket.png`, SHA256 4078523e41b043df3c5c76fd29b98c58f9048e82c132d6be5b0191f5ad39e934
- `outerwear-forest-hooded-cloak.png`, SHA256 018eef1697e2734372c0a69e868999325e389e311ea17506709a837716c92650
- `robe-ivory-fur.png`, SHA256 fba8ae737cb858e4a28d39746e6556b21aa1bd2c6fea64382c1f2979fb15a725
- `top-wine-collared-shirt.png`, SHA256 77f62ebc1b4bfbe7a3d68d7dd9916404ba90fbfa72c8321acab41d9e9659d1e8
- `vest-forest-embroidered.png`, SHA256 6d3edd5dd67b63ba3ab4871c2dae422e09d6c598675ef20ec14d23120bd51b84
- `vest-navy-double-breasted.png`, SHA256 75e2eea52a515df5c916ef5a46c3720265a75d91d5ce25e841a29b72354bae93

Fitted by Claude with `batch01r.py`: mapped with `fit887.py` and cleaned. On the coats, her neck is in front of the back of the hood or collar, the light edge fringe is removed, and the `-under` mask is rebuilt; the tan lining inside the ivory robe's fur collar is removed so the blouse shows. The wine shirt's collar band no longer wraps across her throat, and its sleeves get a `-cuff` layer so her hands come out of them.

### Outerwear repaint batch 03 (Dec 13, ChatGPT, painted on her body)

Original art made by ChatGPT image generation at the owner's request: six existing coats and robes repainted as worn on the avatar's own 887 × 1774 standing body, replacing the earlier art for the same IDs (robe-plum-embroidered, robe-ivory-fur, outerwear-plum-caped-long-coat, outerwear-plum-double-breasted-coat, outerwear-cream-cable-cardigan, outerwear-forest-cropped-jacket). No photos of real people, no brands. ChatGPT's own notes: the plum long coat no longer has a shoulder cape, and the cream cardigan is plain knit, not cable; their names now say so (IDs unchanged). Untouched files in `asset-sources/approved/chatgpt-dec13/outerwear-batch03/`:
- `source/aetheria_plum_academy_coat.png`, SHA256 09f4a2db67be2a566435772627d4e76e5f3529a40b075f07ccbb3efb81d182d6
- `source/cream_knit_open_front_cardigan.png`, SHA256 3e0617422ffbf97cc2ace4d0678236206a7152795895ea18e503b2d2b29d90af
- `source/forest_green_gold_trimmed_academy_jacket.png`, SHA256 680f215cf4d924c4b14240ba0aee687be4262a6d05a43962f63540bc92db7ab2
- `source/ivory_fur_trimmed_academy_robe.png`, SHA256 2727654a2387c8f9b64e428b0929ede426e3fb5f07149650e1429315cd8f4326
- `source/plum_academy_coat_with_gold_trim.png`, SHA256 d04b1d85b0db0a8571cb58f016ffe615c3c40a134ea99e2dfadc142820364222
- `source/plum_robe_with_golden_vine_embroidery.png`, SHA256 4b18b6c1d2bcbb483803460310cc0391fc071a2b91d4f1e5a647f37a96d8cd3d

ChatGPT mapped them with `fit887.py`; Claude checked the result against its own mapping (alpha differs by under 0.2 on average). Claude then removed a light fringe along the outer edges and rebuilt each `-under` mask (`batch03.py`), so the shirt or dress underneath shows only inside the coat's opening, at her neck and below the coat, never above the coat's shoulders. The earlier versions stay in git history.

### New clothing (Dec 13, ChatGPT Aetheria_01_Clothing package, painted on her body)

Original art made by ChatGPT image generation at the owner's request: 10 new garments painted as worn on the avatar's own 887 × 1774 standing body. No photos of real people, no brands. Untouched files in `asset-sources/approved/chatgpt-dec12/new-clothing/`:
- `standing/bottoms/bottom-black-arcane-jeans-standing.png`, SHA256 f1f5fb19227a757f03e36fb45555657008a5018dbeb1fffccf09410fb8787ff2
- `standing/bottoms/bottom-black-training-cargo-standing.png`, SHA256 292641ef3fe9912dead4a162bd2f1b838c7477f5e207c28f80af5fcf81240cf9
- `standing/bottoms/bottom-indigo-celestial-jeans-standing.png`, SHA256 698bb288b52027b2f57a0574290db000c81cd82676ab792af6655cbbc1d454e6
- `standing/dresses/dress-plum-scholar-day-standing.png`, SHA256 0ce30137e15f04f790ef6d374378e9f4a3e58d4b1c12532c321b14ef4c0b0862
- `standing/dresses/dress-wine-celestial-ballgown-standing.png`, SHA256 f6bfc48514524bd44fb0623787432f3400865720ecbcfb0857648c3fb3b4b110
- `standing/outerwear/outerwear-plum-celestial-cloak-standing.png`, SHA256 c4ea793d2de80e6e65a7e8ed5e9b68618db45d305eccd65f11ef3fd2546a2dfb
- `standing/tops/top-forest-starbound-zip-hoodie-standing.png`, SHA256 da2bdc82e4dc587e9b4bcb018e41a80e328463752bf2518ac6f9a60c061286e1
- `standing/tops/top-navy-training-jacket-standing.png`, SHA256 fc7be1e58172e1f3da37589c4e984a2ea4b70d057c8fe7bdabd039b54df923fb
- `standing/tops/top-plum-celestial-hoodie-standing.png`, SHA256 333ef89623afc7bcadca42985adea0baca53716f1ef77eed3c1847c50c9cc8dc
- `standing/vests/vest-forest-brocade-standing.png`, SHA256 450d2cdeb1c6f79c8f038fbcf4fc9d013920452daf1eaec05a07438069007ced

Added by Claude with `new10.py` (uses `fit887.py` and the existing `cufflayer.py`): mapped onto the 420 × 920 avatar with her body's own scale and cleaned. The plum celestial hoodie's collar no longer covers her chin; the forest zip hoodie's open zip shows her chest instead of a black hole. Long sleeves get a `-cuff` layer so her hands come out of the sleeves; the cloak gets an `-under` mask.

### Neck repair (Dec 12)

Owner: the tops did not fit at the neck. Claude edited the existing layers (no new art):
- **Coats, robes, cloaks** (`coats_fix.py`): the back of each collar had been painted as a dark block over her neck; her neck now sits in front of it, so the collar shows beside the neck and the blouse collar shows on it (the `-under` masks now include the neck). Front openings are redrawn as one smooth opening following the coat's edges, without the leftover bars, and with a soft fabric-edge shadow. Gold clasps and emblems are kept.
- **Vests and the black zip hoodie** (`tops_fix.py`): the blocky square notch of dark lining at the neck is removed and the neckline redrawn as a smooth curve, with a soft edge shadow. The black brocade vest uses the plum vest's neckline (same cut).
- **Hands and skirts** (`cufflayer.py`, Dec 13): the sleeve-end layer drawn over her hands no longer takes in skirt or drape fabric beside the hand (columns where the fabric runs on past the hand), so no rectangle of skirt or dark line is drawn across her hand on long gowns.
- **Cloak lining** (`cloak_lining.py`, Dec 13): on the six older cloaks and robes, the dark back lining painted hanging between her legs and beside her shins is removed, with stubs and loose bits on her legs. Gold is kept.
- **Coat scraps** (`coat_scraps.py`): the see-through film of lining, its outline rims across her legs and loose scraps of fabric over her body (left by earlier cuts) are removed. Gold clasps and chains are kept.
- **Forest collared blouse, wine collared shirt**: the back of the open collar no longer covers her neck; the front of the neckline curves down instead of a flat line.

### Worn shoes (Dec 12, ChatGPT, front view on her feet)

Original art made by ChatGPT image generation on 2026-12-12 at the owner's request, painted as shoes worn on the avatar's feet in front view. The prompt (written by Claude) included the avatar's own feet as a reference image. No photos of real people, no brands. The untouched files are kept in `asset-sources/approved/chatgpt-dec12/worn-shoes/`:
- `pumps-black.png`, SHA256 9e32cd2cde4e4d8be6d7e080349896ec673f712a95dc83693102e3615b257448
- `sneakers-navy.png`, SHA256 be23aba3fb8f3433c90f69e612ac8916e8a02404c379a108a17845f534d12000
- `star-sneakers-navy.png` (kept for later; not used yet), SHA256 1f75a295ba3148782b3ed1735eeb9f6e1f7801a69d1b93b4a36d09e2aeb311a7

Fitted by Claude with `fitshoe.py`: each shoe is scaled uniformly to her foot width and centred on her own foot, with its sole on her ground line. `hide2.py` makes `footwear/<id>-hide.webp`, which hides her skin and tights outside the shoe below its top edge, so her foot is inside the shoe and only the ankle, and the instep inside a pump's opening, show. No repainting.

### Worn shoes v6 (Dec 12, ChatGPT 02_Footwear package, painted on her feet)

Original art made by ChatGPT image generation on 2026-12-12 at the owner's request: 14 shoes painted in front view as worn on the avatar's own feet, on her 887 × 1774 standing master (heels on her heel-stance feet). No photos of real people, no brands. Untouched files in `asset-sources/approved/chatgpt-dec12/worn-shoes/v6/`:
- `v6/ankle-boots-chestnut.png`, SHA256 6b582189bd017bcdaf23da8c26181b5a7ced5a601b268003b9646bcd5db93d47
- `v6/ankle-strap-heels-black.png`, SHA256 35fc4ba5adc6ba206cec0e2e12e0db1d41e696912269932b7539b127a24f92b6
- `v6/buckle-booties-cream.png`, SHA256 306c5ed27c315cf6ba8f77800245492045d58e119b0339d45e75c7494c770120
- `v6/chain-booties-violet.png`, SHA256 917b826f58c43d8da0772e19614db88ccd53039ae062508f158eba88460541b0
- `v6/heeled-knee-boots-violet.png`, SHA256 0277afb8fba7323e68921402778c8a5736378bac00f4526b25fa9de232a22b35
- `v6/laced-booties-black.png`, SHA256 389e825d6da103f9793b52da5dd5487cc23071ee733a58f7f3183e1f65db15d7
- `v6/laced-knee-boots-black.png`, SHA256 101fab34dca44aa9a42d41bded6d64a5fe55a33db5272b80c5d494b676e58ed8
- `v6/loafers-chestnut.png`, SHA256 04a31eb0e545aecdb0d09ee5e36d3ac13ba8c709434d3efd6c47fbd089a75cd4
- `v6/maryjane-heels-crimson.png`, SHA256 99f9dac9569b152e4247ceeb769f41cf972702b1fc20d430fa16cde47758ab6a
- `v6/pumps-black.png`, SHA256 9c10c5e7e331f47f7c0af976ea4c79e3fa26e1d1c570afc8c306e520fdb2617e
- `v6/pumps-crimson.png`, SHA256 17f2b72e57b443d8238f151f186d9c89799d20bf3fbb859ae686f91f5e146aad
- `v6/sneakers-navy.png`, SHA256 cdb4bda8df1a035a1deb33ddfd2ebebe511676d5fbc5a8bcc28d10d88dda872e
- `v6/star-loafers-crimson.png`, SHA256 f288eff7a30cc85a41590fb0aa07f475e6910a55cab41df5d8b7c0c662ddc676
- `v6/strappy-heels-violet.png`, SHA256 105e3afedeef20da1ab4a5a5d3e5d71102246952ac3bf32b9afd56bc0f5fa5ee

Fitted by Claude with `shoes6.py` (uses `fit887.py` and `hide2.py`): each painting is mapped from the 887 canvas onto the 420 × 920 avatar with the same scale and offset as her body, stray marks and painted leg-contour lines are removed, and `footwear/<id>-hide.webp` hides her skin and tights outside the shoe so her foot is inside it. These replace every footwear item except the tall boots (60 ids). Colours ChatGPT did not paint are recoloured by Claude from the painted colour of the same style (leather and canvas only; gold, soles and laces keep their colours). `star-sneakers-*` use ChatGPT's star-style navy sneaker; the plain `sneakers-*` keep that shape too. Replaces the Dec 12 pumps-black and sneakers-navy fits above. Each foot is then shifted sideways (`align.py`, at most about 4 px) so the shoe is centred on her own leg where the two meet, and the small bits of painted foot showing between pump and Mary Jane toes are removed.

### Worn-on-body repaint (Dec 12)

The same approved ChatGPT art, refitted and repainted by script; no new outside art. Scripts and settings are in `asset-sources/approved/chatgpt-dec09/scripts/v2/worn-repaint/` (`run.sh` repeats the whole pass from the previous release).

- **Slimmer fit:** 36 shirts, dresses and coats are taken in at the chest and sleeves (scale 0.90–0.96 about her centre line, shoulders and skirts unchanged).
- **Sleeves:** cover her arms from shoulder to wrist with no skin showing at the sides. The outer edges are smoothed, and the old flat filler blocks at the cuffs are replaced with the cuff's own texture.
- **Cuffs:** end in a curved opening with a turned edge and a soft shadow on her wrist.
- **Lower sleeves:** shifted to centre on her forearm, gradually from the elbow, because many were drawn angled away from the arm. Sleeves drawn short have their plain forearm fabric stretched so the cuff band, at its real size, reaches her wrist.
- **Collars:** hug her neck and shoulders instead of filling the air beside her neck. Turtlenecks and stand collars end in a soft curved, rolled edge below her chin.
- **Form shading:** her body's light and shadow are carried into the fabric, so it reads as worn over her body.
- **Forest pinafore:** moved down 46 px and scaled 1.04 so it sits on her shoulders and waist.
- **Lipsticks:** all 10 repainted onto her real lips (they sat about 5 px too high). The shape is drawn from her mouth line, upper and lower lips, with her own lip shading and a small gloss; the colours are kept from the original overlays.
- **Coats:** the under-coat masks are rebuilt from the refitted coats.
- **Sleeve gaps:** the arm-cover fill stops at the armpit, so no fabric wedges hang between arm and hip. The slit edges are smoothed and anti-aliased.
- **Shoes v3** (`shoes3.py`): 42 procedural pairs repainted on her own legs and feet: ankle boots, booties, knee boots, sneakers and loafers. Each has round leather shading with a highlight, a rolled top edge, a toe cap, a sole with a welt stitch, and a subtle leather or canvas texture. Laces cross over a tongue with eyelets, and straps, buckles and chains curve around the ankle. The ChatGPT tall boots, pumps, heels and Mary Janes are unchanged.
- **Tights:** the fabric now reaches her skin edge (`legfix.py`), so no thin line of skin shows along the legs.
- **Necklaces:** the crescent and star-drop necklaces are lowered 22 and 14 px onto her collarbone, and the top of each chain is narrowed so it lies around her neck instead of hanging in the air.
- **Coats worn over her outfit** (`coat_open.py`): ChatGPT painted 11 robes, coats and cloaks with their own dark inner outfit, or the cloak's back lining, across her front, which hid the top and trousers she wears. The opening between the front edges is found row by row (out to the gold trim or the coat colour), or traced by hand for the black-fur, burgundy, ivory, purple-fur and wine cloaks. Inside it the coat is cleared over her body, and the lining stays only behind her. The coat's front edges cast a soft shadow onto the clothes beneath, and the under-coat masks are rebuilt.
- **Makeup v2** (`makeup.py`): every brow, eyeshadow, eyeliner, lash, blush, highlight, contour, freckle and accent look is repainted on her measured features. The old overlays sat 4–6 px too high and were mostly too faint to see. Brows cover her own drawn brows in every style. Colours are kept from ChatGPT's overlays; the shapes are drawn by script.
- **Eye colours:** the 8 iris tints are repainted inside her own irises and clipped to the eye opening. The old ones sat 2–3 px high and tinted the upper eyelid. The pupil, lash line and catchlights keep their own values.
- **Hands in front** (`hands.py`): her hands are now cut from each skin tone into `skin/<tone>-hands.webp`. They are drawn over skirts, trousers, dresses and shirts, so they hang in front of a flared skirt instead of vanishing behind it, and under coats, so bell sleeves still fall over them.
- **Arm inside the sleeve** (`cufflayer.py`): the hands layer now starts at her forearm (row 416). Each sleeve that reaches her wrist (31 tops and dresses) gets a `<id>-cuff.webp` piece drawn over the hands. That piece holds the sleeve's own cuff (darker edge and rolled highlight), a dark sliver of sleeve interior beside the wrist, and the cuff's shadow on her wrist, so the wrist goes into the sleeve.
- **Shoes v4** (`shoes4.py`): every style except the tall boots is rebuilt from ChatGPT's own tall-boot art (refitted to her legs), replacing the flat procedural shoes. Ankle boots and booties are the boot cut lower; pumps, loafers, Mary Janes and sneakers are its foot with a lower opening; knee boots have the gold crest painted out. The boot's rolled top rim, with its lining, is moved to each opening and fitted to her leg or foot there. Inside the rim her leg shows, shaded deeper into the shoe, so her feet go into the shoes. Rose and sky are recoloured from the cream boot. Sandals use the boot's sole with leather straps in the boot's strap colour.

Version 1 (replaced) used the earlier sheets; its cutting notes follow for the items still in use.

Cut and fitted by Claude on the version 1 300 × 750 canvas (scripts in `asset-sources/approved/chatgpt-dec09/scripts/`):

- **skin/**: the five front views cut from the turnaround sheet (seam cut between the touching front and back
  figures; the right forearm, which overlapped the back figure, mirrored from the left), scaled 2× with Lanczos and
  aligned on head centre and head top. No recolouring: the five tones are ChatGPT's own.
- **hair/**: each front hairstyle isolated, its face opening centred on the head and scaled to the face width,
  hairline placed on the forehead (checked to cover the scalp without covering the face). The flat near-black
  "inside of the hair" panels painted beside the neck are cleared (hair_clean.py) so they do not sit over the shoulders.
- **footwear/**, **socks**: each shoe or sock scaled to the foot width, sole on the ground line, centred on its foot.
- **tights**: each stocking leg stretched into the base's leg from the shorts hem to the sole and clipped to the leg
  outline; leg pixels it did not reach take the nearest stocking colour.
- **necklace/**, **earrings/**: front pieces scaled to the neck or ear and placed by hand-measured landmarks.

Hair colours other than natural brown are a CSS filter applied in the app, not new artwork. These layers are interim:
the production redraw on a 1024 × 2048 master canvas (with movable arms) has been requested from ChatGPT and will
replace them. Outfits are not included yet because the Dec 9 clothing sheets were not drawn on this body.
