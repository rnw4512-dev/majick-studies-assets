import math
from common import *


def moon_lily():
    hd, h = halo(128, 104, 92, '#cdb6ff', .5)
    defs = hd + radial('pet', [(0, '#ffffff'), (.55, '#efe4ff'), (1, '#b99cf2')], cy='85%', r='90%') + \
        radial('ctr', [(0, '#fff9d9'), (.6, '#f6d27f'), (1, '#c98d2e')]) + linear('stem', [(0, '#7fd3a2'), (1, '#2d6b52')])
    petals = ''
    for i, a in enumerate(range(0, 360, 60)):
        petals += f'<path transform="translate(128 108) rotate({a})" d="M0 0 C16 -14 15 -46 0 -64 C-15 -46 -16 -14 0 0Z" fill="url(#pet)" stroke="#fff" stroke-opacity=".5" stroke-width="1"/>'
    for a in range(30, 360, 60):
        petals += f'<path transform="translate(128 108) rotate({a})" d="M0 0 C11 -12 10 -34 0 -46 C-10 -34 -11 -12 0 0Z" fill="#dccbff" opacity=".9"/>'
    stamen = ''.join(f'<line x1="128" y1="108" x2="{polar(128,108,22,a)[0]:.1f}" y2="{polar(128,108,22,a)[1]:.1f}" stroke="{GOLD}" stroke-width="1.6"/><circle cx="{polar(128,108,23,a)[0]:.1f}" cy="{polar(128,108,23,a)[1]:.1f}" r="2.6" fill="#fff1b8"/>' for a in range(0, 360, 45))
    inner = h + shadow() + \
        '<path d="M128 140 C126 175 132 205 128 236" stroke="url(#stem)" stroke-width="7" fill="none" stroke-linecap="round"/>' + \
        leaf(127, 214, 70, 20, -48, '#3f9a70') + leaf(129, 222, 64, 18, 52, '#2f8462') + \
        f'<g filter="url(#tiny)">{petals}</g>' + '<circle cx="128" cy="108" r="13" fill="url(#ctr)" filter="url(#tiny)"/>' + stamen + \
        '<path d="M196 40 A22 22 0 1 0 214 72 A17 17 0 1 1 196 40Z" fill="#fff4cf" opacity=".9" filter="url(#tiny)"/>' + \
        sparkles([(56, 60, 9, .9), (70, 160, 6, .7), (200, 150, 7, .8), (40, 120, 4, .6)])
    return svg(inner, defs)


def silver_fern():
    hd, h = halo(128, 120, 100, '#b9e6ff', .35)
    defs = hd + linear('fern', [(0, '#ffffff'), (.5, '#cfe6ee'), (1, '#7fa7b8')], 0, 0, 1, 1)
    out = h + shadow()
    # main stalk as quadratic curve, leaflets along it
    def pt(t):
        x0, y0, cx, cy, x1, y1 = 128, 236, 100, 120, 150, 26
        x = (1-t)**2*x0 + 2*(1-t)*t*cx + t*t*x1
        y = (1-t)**2*y0 + 2*(1-t)*t*cy + t*t*y1
        return x, y
    out += '<path d="M128 236 Q100 120 150 26" stroke="#9cc3d1" stroke-width="4" fill="none" stroke-linecap="round"/>'
    leaves = ''
    n = 15
    for i in range(1, n):
        t = i / n
        x, y = pt(t)
        size = 44 * (1 - t*0.75)
        leaves += leaf(x, y, size, size*0.28, -72 + t*20, 'url(#fern)', '#ffffff', .6)
        leaves += leaf(x, y, size, size*0.28, 72 - t*10, 'url(#fern)', '#ffffff', .6)
    out += f'<g filter="url(#tiny)" opacity=".97">{leaves}</g>'
    out += sparkles([(150, 26, 10, 1), (84, 90, 6, .8), (176, 110, 7, .8), (96, 176, 5, .7), (190, 60, 4, .6)])
    return svg(out, defs)


def starbloom():
    hd, h = halo(128, 100, 96, '#ff9ee5', .4)
    defs = hd + radial('sp', [(0, '#fff3ff'), (.5, '#e59af0'), (1, '#7b3fc4')], cy='70%', r='95%') + \
        linear('stem', [(0, '#79d89b'), (1, '#2d6b52')])
    star = []
    for i in range(10):
        r = 70 if i % 2 == 0 else 30
        x, y = polar(128, 102, r, i * 36)
        star.append(f'{x:.1f} {y:.1f}')
    path = 'M' + ' L'.join(star) + 'Z'
    small = []
    for i in range(10):
        r = 26 if i % 2 == 0 else 11
        x, y = polar(128, 102, r, i * 36 + 36)
        small.append(f'{x:.1f} {y:.1f}')
    out = h + shadow() + '<path d="M128 150 C122 185 134 210 128 236" stroke="url(#stem)" stroke-width="6" fill="none"/>' + \
        leaf(126, 200, 56, 18, -55, '#3f9a70') + leaf(130, 214, 52, 16, 58, '#2f8462') + \
        f'<path d="{path}" fill="url(#sp)" stroke="#ffd9fb" stroke-width="2" stroke-linejoin="round" filter="url(#tiny)"/>' + \
        f'<path d="M{" L".join(small)}Z" fill="{GOLD}" stroke="#fff3c4" stroke-width="1.5" filter="url(#tiny)"/>' + \
        '<circle cx="128" cy="102" r="6" fill="#fffbe6"/>' + \
        sparkles([(52, 50, 8, .9), (206, 58, 10, 1), (60, 150, 5, .7), (198, 160, 6, .8), (128, 18, 5, .8)])
    return svg(out, defs)


def dragons_tongue():
    hd, h = halo(128, 110, 96, '#ff8a4c', .4)
    defs = hd + linear('dt', [(0, '#ffd36b'), (.35, '#ff7a3d'), (1, '#8e1b3b')])
    out = h + shadow()
    out += '<path d="M128 236 C120 200 126 176 128 160" stroke="#5b2a2a" stroke-width="7" fill="none"/>'
    body = 'M128 166 C82 150 70 92 98 56 C106 44 114 34 112 18 C124 30 128 44 128 44 C128 44 132 30 144 18 C142 34 150 44 158 56 C186 92 174 150 128 166Z'
    out += f'<path d="{body}" fill="url(#dt)" stroke="#ffcf84" stroke-width="2" filter="url(#tiny)"/>'
    out += '<path d="M128 160 L128 50" stroke="#ffe7a6" stroke-width="2.4" opacity=".8"/>'
    for i, y in enumerate(range(70, 150, 16)):
        out += f'<path d="M128 {y} Q{110-i} {y-8} {98+i*2} {y-22}" stroke="#ffe7a6" stroke-width="1.4" fill="none" opacity=".6"/>'
        out += f'<path d="M128 {y} Q{146+i} {y-8} {158-i*2} {y-22}" stroke="#ffe7a6" stroke-width="1.4" fill="none" opacity=".6"/>'
    out += dots([(100, 30, 3, .9), (160, 26, 2.5, .8), (92, 70, 2, .7), (170, 80, 2.4, .8), (128, 8, 2, .7)], '#ffd37a')
    out += leaf(124, 206, 46, 14, -60, '#6e2b2b', '#ffb37a') + leaf(132, 214, 44, 13, 62, '#5b2424', '#ffb37a')
    return svg(out, defs)


def frost_mint():
    hd, h = halo(128, 130, 96, '#9ff5ff', .4)
    defs = hd + linear('fm', [(0, '#e9ffff'), (.4, '#7fe3d2'), (1, '#1f7f86')])
    out = h + shadow()
    for x0, ang in [(128, 0), (112, -18), (146, 16)]:
        out += f'<path d="M{x0} 236 Q{x0 + ang*0.6} 170 {x0 + ang*1.6} 110" stroke="#3a8f86" stroke-width="5" fill="none"/>'
    leaves = ''
    for (x, y, a, s) in [(128, 112, -40, 52), (128, 112, 40, 52), (128, 150, -70, 48), (128, 150, 70, 48), (100, 140, -30, 44),
                         (158, 136, 30, 44), (114, 186, -80, 42), (144, 184, 80, 42), (128, 80, 0, 40)]:
        leaves += leaf(x, y, s, s*0.42, a, 'url(#fm)', '#ffffff', .7)
    out += f'<g filter="url(#tiny)">{leaves}</g>'
    # frost crystals
    for cx, cy, r in [(70, 70, 12), (190, 86, 10), (190, 180, 8), (60, 176, 7)]:
        arms = ''.join(f'<line x1="{cx}" y1="{cy}" x2="{polar(cx,cy,r,a)[0]:.1f}" y2="{polar(cx,cy,r,a)[1]:.1f}" stroke="#eaffff" stroke-width="1.6"/>' for a in range(0, 360, 60))
        out += f'<g opacity=".85" filter="url(#tiny)">{arms}</g>'
    out += sparkles([(128, 60, 6, .9), (98, 98, 4, .7), (164, 104, 4, .7)], '#eaffff')
    return svg(out, defs)


def sun_thistle():
    hd, h = halo(128, 92, 96, '#ffd36b', .55)
    defs = hd + radial('st', [(0, '#fff7c9'), (.55, '#ffbe4a'), (1, '#c4641a')]) + linear('sts', [(0, '#a7c46a'), (1, '#4c6b2e')])
    out = h + shadow()
    out += '<path d="M128 236 C126 190 130 150 128 120" stroke="#5f8a36" stroke-width="7" fill="none"/>'
    out += '<path d="M128 200 l-38 -22 l14 4 l-6 -14 l16 10 l0 -14 l10 16Z" fill="#5f8a36"/><path d="M128 184 l38 -22 l-14 4 l6 -14 l-16 10 l0 -14 l-10 16Z" fill="#4f7a2c"/>'
    spikes = ''
    for a in range(0, 360, 12):
        x1, y1 = polar(128, 92, 30, a)
        x2, y2 = polar(128, 92, 58 + (a % 24) * 0.6, a)
        spikes += f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="#ffcf5a" stroke-width="2.4" stroke-linecap="round"/>'
        spikes += f'<circle cx="{x2:.1f}" cy="{y2:.1f}" r="2" fill="#fff2b3"/>'
    out += f'<g filter="url(#tiny)">{spikes}</g>'
    out += '<circle cx="128" cy="92" r="32" fill="url(#st)" filter="url(#tiny)"/>'
    out += '<path d="M104 112 Q128 140 152 112 L148 128 Q128 146 108 128Z" fill="#6c8f3a"/>'
    for a in range(0, 360, 30):
        x, y = polar(128, 92, 18, a)
        out += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="2.4" fill="#fff6cf" opacity=".9"/>'
    out += sparkles([(46, 50, 7, .8), (210, 46, 8, .9), (206, 140, 5, .7)])
    return svg(out, defs)


def whisper_willow():
    hd, h = halo(128, 110, 100, '#c8ffd9', .3)
    defs = hd + linear('ww', [(0, '#eafff1'), (1, '#7fc79d')])
    out = h + shadow(rx=70)
    out += '<path d="M28 70 C80 30 170 30 228 64" stroke="#7a5a3c" stroke-width="7" fill="none" stroke-linecap="round"/>'
    out += '<path d="M28 70 C80 30 170 30 228 64" stroke="#c9a27a" stroke-width="2" fill="none" opacity=".6"/>'
    strands = ''
    for i, x in enumerate(range(44, 220, 14)):
        t = (x - 28) / 200
        y0 = 70 - 4 * 32 * t * (1 - t) * 1.1 + 2
        L = 90 + 50 * math.sin(i * 1.3) ** 2
        strands += f'<path d="M{x} {y0:.1f} q{6 if i%2 else -6} {L/2:.0f} 0 {L:.0f}" stroke="#a9dcb9" stroke-width="1.4" fill="none" opacity=".8"/>'
        for k in range(1, 7):
            yy = y0 + L * k / 7
            strands += leaf(x + (3 if k % 2 else -3), yy, 12, 4, 150 if k % 2 else -150, 'url(#ww)', '#ffffff', .3)
    out += f'<g filter="url(#tiny)">{strands}</g>'
    out += dots([(60, 120, 3, .9), (120, 170, 2.6, .8), (182, 140, 3, .9), (150, 210, 2.2, .7), (90, 200, 2, .7)], '#f0ffd0')
    return svg(out, defs)


def twilight_rose():
    hd, h = halo(128, 92, 92, '#a68bff', .45)
    defs = hd + radial('tr', [(0, '#d9a8ff'), (.55, '#7a3fd0'), (1, '#2b1460')], cy='20%', r='90%') + radial('tr2', [(0, '#f6d6ff'), (.6, '#a368ea'), (1, '#4a2392')], cy='70%') + linear('trs', [(0, '#4f8a5d'), (1, '#24452d')])
    out = h + shadow()
    out += '<path d="M128 140 C134 180 120 205 128 236" stroke="url(#trs)" stroke-width="6" fill="none"/>'
    for y in (166, 192, 214):
        out += f'<path d="M{129 + (y % 3) - 1} {y} l7 -5 l-4 7Z" fill="#2e5a37"/>'
    out += leaf(127, 196, 48, 17, -58, '#3f7f4c') + leaf(130, 176, 44, 15, 60, '#356f42')
    rose = ''
    P = lambda d, f='url(#tr)': f'<path d="{d}" fill="{f}" stroke="#e9c2ff" stroke-opacity=".75" stroke-width="1.4"/>'
    rose += P('M128 136 C84 136 66 98 80 70 C92 84 104 92 128 92Z')
    rose += P('M128 136 C172 136 190 98 176 70 C164 84 152 92 128 92Z')
    rose += P('M90 76 C92 44 116 34 128 46 C140 34 164 44 166 76 C150 66 106 66 90 76Z', 'url(#tr2)')
    rose += P('M100 84 C102 56 154 56 156 84 C150 104 106 104 100 84Z', 'url(#tr2)')
    rose += '<path d="M112 82 C112 66 144 64 144 80 C144 92 122 94 120 84 C118 76 134 74 134 82" stroke="#f6dcff" stroke-width="2.2" fill="none" stroke-linecap="round"/>'
    rose += P('M86 108 C96 136 160 136 170 108 C160 126 96 126 86 108Z', '#5b2fa8')
    rose += f'<path d="M80 72 C70 110 100 136 128 136 C156 136 186 110 176 72" stroke="{GOLD}" stroke-width="1.6" fill="none" opacity=".8"/>'
    out += f'<g filter="url(#tiny)">{rose}</g>'
    out += sparkles([(60, 48, 7, .9), (200, 52, 6, .8), (210, 120, 5, .7), (48, 130, 4, .6), (128, 26, 5, .8)], '#efe2ff')
    return svg(out, defs)


def mandrake():
    hd, h = halo(128, 140, 96, '#ffe3a8', .35)
    defs = hd + radial('mr', [(0, '#f5d2a0'), (.6, '#c08a55'), (1, '#6d4426')], cy='35%')
    out = h + shadow(rx=50)
    out += leaf(128, 74, 66, 20, -25, '#4f9a5b') + leaf(128, 74, 70, 22, 22, '#3e8a4f') + leaf(128, 74, 56, 18, -60, '#5fae68') + leaf(128, 74, 58, 18, 58, '#4a9758')
    body = 'M128 70 C162 70 170 112 160 146 C154 168 148 186 140 206 L146 230 L136 210 L128 232 L122 210 L110 230 L116 204 C106 186 100 168 96 146 C86 112 94 70 128 70Z'
    out += f'<path d="{body}" fill="url(#mr)" stroke="#5a381f" stroke-width="2"/>'
    out += '<path d="M98 132 C80 140 70 156 66 172 M158 132 C176 140 186 156 190 172" stroke="#8a5a32" stroke-width="5" fill="none" stroke-linecap="round"/>'
    for y in (106, 126, 150, 176):
        out += f'<path d="M{110+(y%7)} {y} q10 3 20 0" stroke="#7a4d2a" stroke-width="1.4" fill="none" opacity=".7"/>'
    out += '<ellipse cx="117" cy="112" rx="4" ry="5" fill="#2d1a0e"/><ellipse cx="139" cy="112" rx="4" ry="5" fill="#2d1a0e"/>'
    out += '<circle cx="118" cy="110" r="1.4" fill="#fff6d2"/><circle cx="140" cy="110" r="1.4" fill="#fff6d2"/>'
    out += '<path d="M120 128 q8 6 16 0" stroke="#2d1a0e" stroke-width="2" fill="none"/>'
    out += sparkles([(70, 80, 6, .8), (188, 84, 7, .9), (196, 190, 4, .6)], '#fff1c4')
    return svg(out, defs)


def ember_vine():
    hd, h = halo(128, 120, 100, '#ff9a3d', .4)
    defs = hd + radial('ev', [(0, '#fff2a8'), (.5, '#ff8a2a'), (1, '#b02a10')], cy='60%')
    out = h + shadow()
    out += '<path d="M118 236 C70 200 196 170 140 130 C96 100 180 70 132 30" stroke="#3b1e1a" stroke-width="7" fill="none" stroke-linecap="round"/>'
    out += '<path d="M118 236 C70 200 196 170 140 130 C96 100 180 70 132 30" stroke="#ff7a2a" stroke-width="1.6" fill="none" opacity=".7" filter="url(#tiny)"/>'
    out += '<path d="M150 140 c30 -6 40 10 46 -4 M120 92 c-26 -10 -34 4 -44 -8" stroke="#3b1e1a" stroke-width="3" fill="none"/>'
    leaves = ''
    for (x, y, a, s) in [(104, 206, -70, 34), (150, 186, 60, 36), (160, 140, 80, 30), (112, 116, -80, 32), (150, 80, 50, 30), (124, 52, -40, 26), (196, 136, 70, 22), (76, 84, -70, 22)]:
        leaves += leaf(x, y, s, s*0.45, a, 'url(#ev)', '#fff0b0', .7)
    out += f'<g filter="url(#tiny)">{leaves}</g>'
    out += dots([(90, 150, 2.6, .9), (174, 104, 2.2, .9), (140, 20, 2.6, .9), (190, 60, 2, .7), (70, 120, 2, .7), (180, 210, 2, .7)], '#ffd27a')
    return svg(out, defs)


PLANTS = {
    'moon-lily': moon_lily, 'silver-fern': silver_fern, 'starbloom': starbloom, 'dragons-tongue': dragons_tongue,
    'frost-mint': frost_mint, 'sun-thistle': sun_thistle, 'whisper-willow': whisper_willow, 'twilight-rose': twilight_rose,
    'mandrake-root': mandrake, 'ember-vine': ember_vine,
}
