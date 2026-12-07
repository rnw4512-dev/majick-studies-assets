# Magister Veyl — original Hex Breaker boss art

Tool: ChatGPT image generation; generated 2026-12-06 (America/New_York). Original adult elf-like hex-casting rival, silver-streaked hair, purple and teal embroidered robes, brass grimoire and geometric violet magic. No third-party reference images, logos or characters. Owner approval: approved 2026-12-06 for the Hex Breaker battle.

Source sheet SHA256: `00743d7aa9cffd85ca590a4542baafaa6c0c5a590475d052810379fc085a89f7`. Eight source cells isolated, tiny alpha remnants removed, edge color cleaned, common scale and foot baseline applied. Portrait cropped from the original idle pose. WebP with RGBA transparency. Original source art retained outside the app package.

| File | Dimensions | SHA256 | Bytes |
|---|---|---|---:|
| idle.webp | 512×512 | `b777bc1d0392b86eaa5f7c5593afbfcaa5af8ef36e7a7c07e386d0b09d86a5ff` | 28696 |
| idle-blink.webp | 512×512 | `cb5bb7118f992981c4730d3ea7d4fe058bd7134ee31ca4cef6d421c488836355` | 30490 |
| walk-a.webp | 512×512 | `ac2ee980660a1a11cdb8629e1e5d3f015d8c3fa0274c101f8df59e13f22685a7` | 29862 |
| walk-b.webp | 512×512 | `a2306679061ccb9c0051b2d29be3b8065171cd40623e51b1d4cf3acfb6653b49` | 29586 |
| cast.webp | 512×512 | `4850a73fae3775f838a55e326bc2569dcbaf8370a4cdfca6b7ed0d6cff7c8558` | 52802 |
| hit.webp | 512×512 | `256e0145d08eff2424f7808fb214a4c7dd5d6bdaf90b9a8f795b9a634281ec79` | 38684 |
| stagger.webp | 512×512 | `ed0a9e150b7f349a61df7af88153ea40d77bded590c1bb2a035928fcd693943b` | 28044 |
| taunt.webp | 512×512 | `115d885d882f29963da13ead4f2ffe7492b0f4d0c327422dedc8cac0e30da9e9` | 35974 |
| portrait.webp | 960×960 | `e4b2d071f43637b3a5cb32847a9b11e8a757ae1743f95d4262b5bce80a9a7e56` | 81378 |

## Integration change (Claude, 2026-12-06)

The supplied `idle-blink.webp` (sha256 `c5a0e1adf70e94ff022bdd7893627ff31d24a700a3ae8910c337085094ad82ac`) was a full redraw of the figure, which would flicker during the 140 ms blink. It was rebuilt as `idle.webp` with only the closed-eye region taken from the supplied blink frame (feathered ellipse at x 224–262, y 83–101). All other frames are unchanged.
