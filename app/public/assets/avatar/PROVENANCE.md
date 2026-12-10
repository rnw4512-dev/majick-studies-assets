# Scholar avatar layers

Original artwork made for Aetheria by ChatGPT image generation on 2026-12-09 at the owner's request (delivered in
Aetheria_Complete_Assets_With_Footwear.zip). No photos of real people; no designs from other games, films or brands.
Untouched source sheets (SHA256) are kept in `asset-sources/approved/chatgpt-dec09/`:

| Sheet | SHA256 | Used for |
|---|---|---|
| Hairless_bases_and_hairstyle_turnarounds.png | 6de89e40e64d411937e4cc8ee46526e533cbc910d03837741b04d2b32747a695 | skin/ (front-view bases) |
| Eight_hairstyles.png | 541241a3c5d2706d22a180d300b832e07fef0afe6f9f1451e15057b5d96f4aaa | hair/ |
| footwear_legwear_sheet_01.png | 61107581d906a8138ff8b8c6d243977db526e8a720013ac2090051df6f78e3a7 | footwear/, legwear/ |
| Necklaces_and_earrings.png | 022e9f62158c53d49a041c870538a75be375ad94bb523d6d972cb0eb332d0abf | necklace/, earrings/ |

Cut and fitted by Claude on one shared 300 × 750 canvas (scripts in `asset-sources/approved/chatgpt-dec09/scripts/`):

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
