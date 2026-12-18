import type { ColorChoice } from './treasury'
// Ported from the draft Vault (PR #328). Recolours a treasure's fabric/gem colours toward a chosen colour.
// Selective chroma remapping: preserve alpha, neutral highlights, dark shadows,
// and warm metallic hues. Keep luminance and local texture from the source.
const clamp = (n: number) => Math.max(0, Math.min(1, n))
function hsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255
  g /= 255
  b /= 255
  const hi = Math.max(r, g, b),
    lo = Math.min(r, g, b),
    d = hi - lo,
    l = (hi + lo) / 2
  if (!d) return [0, 0, l]
  let h = hi === r ? (g - b) / d : hi === g ? (b - r) / d + 2 : (r - g) / d + 4
  return [(((h * 60) % 360) + 360) % 360, d / (1 - Math.abs(2 * l - 1)), l]
}
function rgb(h: number, s: number, l: number): [number, number, number] {
  const c = (1 - Math.abs(2 * l - 1)) * s,
    x = c * (1 - Math.abs(((h / 60) % 2) - 1)),
    m = l - c / 2
  const a =
    h < 60
      ? [c, x, 0]
      : h < 120
        ? [x, c, 0]
        : h < 180
          ? [0, c, x]
          : h < 240
            ? [0, x, c]
            : h < 300
              ? [x, 0, c]
              : [c, 0, x]
  return a.map(v => Math.round((v + m) * 255)) as [number, number, number]
}
export function recolorPixels(data: Uint8ClampedArray, choice: ColorChoice): void {
  if (choice.mode === 'original' || !/^#[0-9a-f]{6}$/i.test(choice.color)) return
  const color = choice.color.slice(1),
    [target, sat] = hsl(...([0, 2, 4].map(i => parseInt(color.slice(i, i + 2), 16)) as [number, number, number]))
  const hue =
    choice.mode === 'guardian'
      ? (((target + (Number.isFinite(choice.hue) ? choice.hue : 0)) % 360) + 360) % 360
      : target
  for (let i = 0; i < data.length; i += 4) {
    if (!data[i + 3]) continue
    const [h, s, l] = hsl(data[i], data[i + 1], data[i + 2])
    // Bright gold highlights stay original; lower-luminance amber textile can be remapped.
    const gold = h >= 30 && h <= 58 && l >= 0.5
    if (s < 0.18 || l < 0.1 || l > 0.9 || gold) continue
    const warm = h >= 25 && h <= 65 ? clamp((0.5 - l) / 0.22) : 1
    const strength = warm * clamp((s - 0.18) / 0.28) * clamp((l - 0.1) / 0.15) * clamp((0.9 - l) / 0.14)
    const [r, g, b] = rgb(hue, clamp(s * 0.65 + sat * 0.35), l)
    data[i] = Math.round(data[i] + (r - data[i]) * strength)
    data[i + 1] = Math.round(data[i + 1] + (g - data[i + 1]) * strength)
    data[i + 2] = Math.round(data[i + 2] + (b - data[i + 2]) * strength)
  }
}
