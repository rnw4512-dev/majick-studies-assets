# Aetheria Guardian capes — Velora, Batch 1

Date: 2027-01-02

Original AI-assisted painted accessory artwork made specifically for Aetheria, referencing only the project's existing Guardian pose art and its three original item designs. No photographs, third-party character or game artwork, logos, text or watermarks were used. The three cape designs remain the project's own: Probability Scholar Cape, Aurelia's Wing-and-Petal Cloak, and Solstice's Galaxy Cape.

Each costume candidate is painted for its corresponding pose, fitted to the existing square sprite, and separated into transparent front and back art layers. The canonical Guardian images are not redrawn or changed. Original reference files were read from repository commit `fa924f1d583092a0bcad42b12291780aa977a543`.

These are candidate layers for Claude's visual review and integration QA, not released assets. Review each composite in back → original Guardian → front order. Reject or correct any discrepancy in trim/design, clipping, face clearance, seam, or transparency before converting to WebP. No app code is changed by this art handoff.

Do not begin the next Guardian batch until Claude approves Velora Batch 1.

## Claude's review and repair (2027-01-02)

Received from the owner as `Aetheria_Velora_Capes_Batch_1.zip` (96 PNG layers, contact sheets). All 96 layers matched their pictures' sizes, were transparent, and kept the capes' designs. Claude's repairs, applied the same way to every layer with `tools/repair-cape-layers.py`:

- Front layers carried copies of Velora's own ribbon and fur, cut off by straight lines; pixels that matched the Guardian picture beneath were removed (the picture itself already shows them).
- Straight cut edges in visible fabric (canon portrait, several play and sleep poses) were reshaped into soft, scalloped hems with a gold trim band sampled from each cape's own trim, and a fold shadow inside.
- Thin leftover slivers and specks under 120 px were cleared.
- Converted to WebP (quality 84, alpha 90) as `<cape>/<picture>-front.webp` and `-back.webp`.

Checked: no straight cut edge over 24 px remains where it can be seen; no front layer covers the eyes; composites reviewed by eye for all 48 cape/pose pairs. Canonical Guardian pictures are unchanged.
