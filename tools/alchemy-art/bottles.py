"""Empty magical potion bottles with a fillable liquid layer.

Each SVG has <g class="potion-liquid"> clipped to the glass interior, with a rolling wave surface, a slosh and rising bubbles. When the SVG is inlined in the app,
set CSS custom properties on the <svg> (or an ancestor):
  --potion-color : liquid colour (default lavender)
  --potion-level : 0 (empty) .. 1 (full); default 0, so the file renders EMPTY when used as an <img>.
  --potion-motion: running | paused (default paused) — set running while mixing/pouring for the wave, slosh and bubbles.
The liquid group translates down by (1 - level) * fill height, so level can be animated with a CSS transition.
Motion also stops under prefers-reduced-motion; the app must also set --potion-motion: paused under .school.still.
"""
import math
from common import *

GLASS_FILL = 'rgba(214,228,255,.13)'
GLASS_EDGE = '#efe6ff'

# Motion is OFF unless the host sets --potion-motion: running (e.g. while mixing/bottling).
MOTION_CSS = '''<style>
.potion-wave{animation:potion-wave 2.2s linear infinite;animation-play-state:var(--potion-motion,paused)}
.potion-slosh{animation:potion-slosh 2.8s ease-in-out infinite;animation-play-state:var(--potion-motion,paused)}
.potion-bubble{animation:potion-bubble 2.6s ease-in infinite;animation-play-state:var(--potion-motion,paused)}
@keyframes potion-wave{from{transform:translateX(0)}to{transform:translateX(-64px)}}
@keyframes potion-slosh{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}
@keyframes potion-bubble{0%{transform:translateY(0);opacity:0}15%{opacity:.8}100%{transform:translateY(-BUBBLE_RISEpx);opacity:0}}
@media (prefers-reduced-motion:reduce){.potion-wave,.potion-slosh,.potion-bubble{animation:none}}
</style>'''


def bottle(body, top, bottom, neck='', stopper='', extra='', defs=''):
    H = bottom - top
    wave = 'q16 -7 32 0 t32 0 t32 0 t32 0 t32 0 t32 0 t32 0 t32 0 t32 0 t32 0 t32 0 t32 0'
    bub = ''.join(f'<circle class="potion-bubble" cx="{x}" cy="{bottom-10}" r="{r}" fill="#ffffff" opacity="0" style="animation-delay:{dl}s"/>'
                  for x, r, dl in [(112, 3, 0), (130, 2.2, .9), (146, 2.8, 1.7), (122, 1.8, 2.4)])
    liquid = (f'<g clip-path="url(#inside)"><g class="potion-liquid" style="transform:translateY(calc((1 - var(--potion-level, 0)) * {H + 14}px));transition:transform 1.2s ease">'
              f'<g class="potion-slosh" style="transform-origin:128px {bottom}px"><g class="potion-wave">'
              f'<path d="M-64 {top+6} {wave} V300 H-64Z" fill="var(--potion-color, #c39bff)" opacity=".88"/>'
              f'<path d="M-64 {top+6} {wave}" stroke="#ffffff" stroke-opacity=".55" stroke-width="2" fill="none"/>'
              f'</g>{bub}</g></g></g>')
    d = f'<clipPath id="inside"><path d="{body}"/></clipPath>' + defs + MOTION_CSS.replace('BUBBLE_RISE', str(round(H*0.55))) + \
        radial('glassshine', [(0, 'rgba(255,255,255,.35)'), (1, 'rgba(255,255,255,0)')], cx='32%', cy='30%', r='60%') + \
        linear('cork', [(0, '#e7b98a'), (1, '#8a5a34')])
    out = shadow(rx=60, op=.3) + liquid + \
        f'<path d="{body}" fill="{GLASS_FILL}"/>' + f'<path d="{body}" fill="url(#glassshine)"/>' + neck + \
        f'<path d="{body}" fill="none" stroke="{GLASS_EDGE}" stroke-width="2.6" stroke-opacity=".85" filter="url(#tiny)"/>' + extra + stopper
    return svg(out, d)


def neck(x1, x2, y1, y2):
    return (f'<rect x="{x1}" y="{y1}" width="{x2-x1}" height="{y2-y1}" fill="{GLASS_FILL}" stroke="{GLASS_EDGE}" stroke-width="2.4" stroke-opacity=".85"/>'
            f'<rect x="{x1-3}" y="{y2-8}" width="{x2-x1+6}" height="7" rx="3" fill="url(#gold)"/>')


def cork(cx, y, w, h=22):
    return (f'<path d="M{cx-w/2} {y} L{cx+w/2} {y} L{cx+w/2-3} {y-h} Q{cx} {y-h-5} {cx-w/2+3} {y-h}Z" fill="url(#cork)" stroke="#5c3a20" stroke-width="1.2"/>'
            f'<path d="M{cx-w/2+4} {y-h*0.45} L{cx+w/2-4} {y-h*0.45}" stroke="#5c3a20" stroke-width="1" opacity=".5"/>')


def gold_stopper(cx, y, w, gem='#c58bff'):
    return (f'<rect x="{cx-w/2}" y="{y-10}" width="{w}" height="10" rx="3" fill="url(#gold)"/>'
            f'<path d="M{cx} {y-34} L{cx+12} {y-20} L{cx} {y-8} L{cx-12} {y-20}Z" fill="{gem}" stroke="#fff3c4" stroke-width="1.4" filter="url(#tiny)"/>'
            f'<path d="M{cx} {y-34} L{cx} {y-8}" stroke="#ffffff" stroke-width="1" opacity=".6"/>')


def shine(d):
    return f'<path d="{d}" stroke="#ffffff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".55"/>'


def round_flask():
    body = 'M116 98 L116 104 A62 62 0 1 0 140 104 L140 98Z'
    return bottle(body, 98, 226, neck(116, 140, 52, 100), cork(128, 54, 28), shine('M86 140 A48 48 0 0 1 104 116') + sparkles([(196, 70, 7, .9), (56, 90, 5, .7)]))


def tall_vial():
    body = 'M100 74 L156 74 L156 196 A28 28 0 0 1 100 196Z'
    return bottle(body, 74, 224, neck(112, 144, 50, 76), gold_stopper(128, 52, 36, '#7ff3ff'), shine('M112 90 L112 190') + sparkles([(186, 96, 6, .9), (70, 150, 4, .7)]))


def heart_bottle():
    body = 'M128 226 C70 190 52 150 60 122 C68 92 108 88 116 110 L116 96 L140 96 L140 110 C148 88 188 92 196 122 C204 150 186 190 128 226Z'
    return bottle(body, 96, 226, neck(116, 140, 56, 98), gold_stopper(128, 58, 34, '#ff7aa8'), shine('M78 128 C80 112 94 106 104 112') + sparkles([(204, 80, 7, .9), (52, 76, 5, .7)]))


def star_bottle():
    pts = []
    for i in range(10):
        r = 78 if i % 2 == 0 else 42
        x, y = polar(128, 154, r, i * 36)
        pts.append((x, y))
    d = 'M' + ' L'.join(f'{x:.1f} {y:.1f}' for x, y in pts) + 'Z'
    return bottle(d, 76, 222, neck(116, 140, 46, 84), cork(128, 48, 28), shine('M112 104 L100 138') + sparkles([(200, 52, 8, 1), (52, 70, 5, .7)]))


def teardrop():
    body = 'M118 80 L138 80 C150 120 186 150 186 184 C186 214 160 228 128 228 C96 228 70 214 70 184 C70 150 106 120 118 80Z'
    return bottle(body, 80, 228, neck(116, 140, 52, 82), cork(128, 54, 26), shine('M92 172 C94 150 106 134 114 124') + sparkles([(190, 92, 6, .9)]))


def crystal_decanter():
    body = 'M108 90 L148 90 L188 130 L176 212 L128 230 L80 212 L68 130Z'
    facets = '<path d="M108 90 L128 130 L148 90 M68 130 L128 130 L188 130 M128 130 L128 230 M80 212 L128 130 L176 212" stroke="#f3ecff" stroke-width="1.2" fill="none" opacity=".45"/>'
    return bottle(body, 90, 230, neck(114, 142, 60, 92), gold_stopper(128, 62, 40, '#ffd36b'), facets + sparkles([(200, 96, 7, .9), (56, 104, 5, .7)]))


def twisted_vial():
    body = 'M112 74 L144 74 C160 110 120 130 140 170 C152 196 144 226 128 226 C112 226 102 200 114 172 C134 130 96 110 112 74Z'
    ribs = ''.join(f'<path d="M{108+i} {96+i*26} q20 10 40 -4" stroke="#f3ecff" stroke-width="1.4" fill="none" opacity=".4"/>' for i in range(5))
    return bottle(body, 74, 226, neck(114, 142, 48, 76), cork(128, 50, 30), ribs + sparkles([(184, 70, 7, .9), (70, 170, 5, .7)]))


def apothecary():
    body = 'M96 104 Q96 92 110 90 L146 90 Q160 92 160 104 L176 120 L176 216 Q176 226 166 226 L90 226 Q80 226 80 216 L80 120Z'
    label = '<rect x="92" y="148" width="72" height="44" rx="5" fill="#f3e6c6" opacity=".9" stroke="url(#gold)" stroke-width="2"/><path d="M100 162 L156 162 M100 174 L144 174" stroke="#a9742e" stroke-width="1.6" opacity=".5"/>'
    return bottle(body, 90, 226, neck(114, 142, 62, 92), cork(128, 64, 30), label + shine('M90 128 L90 140') + sparkles([(196, 84, 6, .9)]))


def gourd():
    body = 'M116 74 L140 74 L140 82 A32 32 0 0 1 148 136 A54 54 0 1 1 108 136 A32 32 0 0 1 116 82Z'
    return bottle(body, 74, 228, neck(116, 140, 46, 78), cork(128, 48, 26), shine('M90 168 A40 40 0 0 1 102 150') + sparkles([(196, 84, 6, .9), (60, 110, 5, .7)]))


def erlenmeyer():
    body = 'M116 78 L140 78 L140 112 L190 212 Q194 224 180 224 L76 224 Q62 224 66 212 L116 112Z'
    marks = ''.join(f'<path d="M{150 + i*7} {150 + i*22} l-10 0" stroke="#f3ecff" stroke-width="1.4" opacity=".5"/>' for i in range(3))
    return bottle(body, 78, 224, neck(116, 140, 50, 80), cork(128, 52, 28), marks + shine('M110 130 L84 200') + sparkles([(196, 96, 6, .9)]))


def hourglass_bottle():
    body = 'M96 74 L160 74 C160 120 136 130 136 150 C136 170 172 180 172 214 Q172 226 160 226 L96 226 Q84 226 84 214 C84 180 120 170 120 150 C120 130 96 120 96 74Z'
    caps = '<rect x="88" y="66" width="80" height="10" rx="4" fill="url(#gold)"/>'
    return bottle(body, 74, 226, caps + neck(118, 138, 48, 68), gold_stopper(128, 50, 26, '#7ff3ff'), shine('M104 90 C106 110 114 124 118 136') + sparkles([(196, 120, 6, .9)]))


def crescent_flask():
    body = 'M128 80 A72 72 0 1 0 196 178 A56 56 0 1 1 128 80Z'
    return bottle(body, 80, 226, neck(118, 140, 52, 86), cork(129, 54, 26), sparkles([(196, 80, 8, 1), (210, 120, 5, .8), (176, 60, 4, .7)]) + shine('M70 170 A58 58 0 0 1 84 120'))


def orb_on_stand():
    body = 'M118 86 L138 86 L138 92 A54 54 0 1 1 118 92Z'
    stand = (f'<path d="M86 192 L72 230 M170 192 L184 230 M128 200 L128 230" stroke="url(#gold)" stroke-width="5" stroke-linecap="round"/>'
             f'<ellipse cx="128" cy="196" rx="46" ry="9" fill="none" stroke="url(#gold)" stroke-width="5"/>')
    return bottle(body, 86, 198, neck(118, 138, 58, 88), gold_stopper(128, 60, 28, '#ff9fd8'), stand + shine('M98 120 A40 40 0 0 1 112 104') + sparkles([(200, 70, 7, .9)]))


def triple_bulb():
    body = ('M120 64 L136 64 L136 70 A22 22 0 0 1 140 110 A32 32 0 0 1 146 168 A44 44 0 1 1 110 168 A32 32 0 0 1 116 110 A22 22 0 0 1 120 70Z')
    return bottle(body, 64, 228, neck(120, 136, 42, 66), cork(128, 44, 22), shine('M100 190 A30 30 0 0 1 110 176') + sparkles([(192, 70, 6, .9), (62, 120, 5, .7)]))


def ampoule():
    body = 'M120 96 L136 96 L150 130 L150 210 Q150 224 136 224 L120 224 Q106 224 106 210 L106 130Z'
    seal = ('<path d="M114 84 C112 72 144 72 142 84 L146 92 L110 92Z" fill="#b5172f" stroke="#7a0b1e" stroke-width="1.2"/>'
            '<circle cx="128" cy="98" r="11" fill="#c41a33" stroke="#7a0b1e" stroke-width="1.2"/><path d="M122 98 l6 -6 l6 6 l-6 6Z" fill="#ffd36b" opacity=".85"/>')
    return bottle(body, 96, 224, neck(120, 136, 70, 98), seal, shine('M116 138 L116 200') + sparkles([(176, 100, 6, .9), (80, 150, 4, .7)]))


BOTTLES = {
    'round-flask': round_flask, 'tall-vial': tall_vial, 'heart-bottle': heart_bottle, 'star-bottle': star_bottle,
    'teardrop-bottle': teardrop, 'crystal-decanter': crystal_decanter, 'twisted-vial': twisted_vial,
    'apothecary-bottle': apothecary, 'gourd-flask': gourd, 'erlenmeyer-flask': erlenmeyer, 'hourglass-bottle': hourglass_bottle,
    'crescent-flask': crescent_flask, 'orb-flask': orb_on_stand, 'triple-bulb': triple_bulb, 'wax-ampoule': ampoule,
}
