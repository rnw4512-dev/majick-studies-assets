import math
from common import *


def cap(cx, top, w, h, fill, stroke='#fff', so=.35):
    """Dome cap: centre x, top y, half-width, height."""
    return (f'<path d="M{cx-w} {top+h} C{cx-w} {top+h*0.15} {cx-w*0.45} {top} {cx} {top} C{cx+w*0.45} {top} {cx+w} {top+h*0.15} {cx+w} {top+h} '
            f'C{cx+w*0.55} {top+h*1.18} {cx-w*0.55} {top+h*1.18} {cx-w} {top+h}Z" fill="{fill}" stroke="{stroke}" stroke-opacity="{so}" stroke-width="1.5"/>')


def stem(cx, y1, y2, w, fill):
    return (f'<path d="M{cx-w} {y1} C{cx-w*0.8} {(y1+y2)/2} {cx-w*1.3} {y2-8} {cx-w*1.4} {y2} L{cx+w*1.4} {y2} '
            f'C{cx+w*1.3} {y2-8} {cx+w*0.8} {(y1+y2)/2} {cx+w} {y1}Z" fill="{fill}"/>')


def gills(cx, y, w, color='#00000033'):
    return ''.join(f'<line x1="{cx}" y1="{y+4}" x2="{cx + w*math.sin(math.radians(a)):.1f}" y2="{y + 2:.1f}" stroke="{color}" stroke-width="1"/>' for a in range(-80, 81, 10))


def glowcap():
    hd, h = halo(128, 110, 100, '#5fb8ff', .55)
    defs = hd + radial('gc', [(0, '#c9f0ff'), (.45, '#3f9bff'), (1, '#173d9a')], cy='30%') + linear('gs', [(0, '#e9f6ff'), (1, '#7fb4e0')])
    out = h + shadow()
    out += stem(128, 120, 232, 16, 'url(#gs)')
    out += '<path d="M118 150 q10 6 20 0 M116 180 q12 6 24 0" stroke="#4f86c4" stroke-width="1.4" fill="none" opacity=".6"/>'
    out += f'<g filter="url(#tiny)">{cap(128, 52, 78, 70, "url(#gc)")}</g>'
    out += dots([(98, 80, 6, .9), (128, 68, 5, .9), (160, 82, 7, .9), (112, 104, 4, .8), (146, 106, 5, .8), (80, 106, 3, .7), (176, 104, 3, .7)], '#e2f7ff')
    out += dots([(70, 160, 2.4, .9), (190, 150, 2.6, .9), (96, 200, 2, .8), (170, 196, 2, .8), (128, 36, 2.2, .8)], '#9fe0ff')
    return svg(out, defs)


def moonshroom():
    hd, h = halo(128, 104, 96, '#d9c8ff', .5)
    defs = hd + radial('ms', [(0, '#ffffff'), (.6, '#d9d2f2'), (1, '#8d7fb8')], cy='30%') + linear('mss', [(0, '#f6f2ff'), (1, '#b4a8d6')])
    out = h + shadow()
    out += stem(128, 116, 232, 14, 'url(#mss)')
    out += '<path d="M112 130 Q128 140 144 130 L142 142 Q128 150 114 142Z" fill="#e8e1fb" opacity=".9"/>'
    out += f'<g filter="url(#tiny)">{cap(128, 46, 84, 72, "url(#ms)")}</g>'
    for x, y, r in [(104, 80, 14), (152, 70, 10), (150, 104, 7)]:
        out += f'<path d="M{x} {y-r} A{r} {r} 0 1 0 {x+r*0.9} {y+r*0.4} A{r*0.78} {r*0.78} 0 1 1 {x} {y-r}Z" fill="#a99bd8" opacity=".75"/>'
    out += sparkles([(60, 54, 7, .9), (198, 52, 8, 1), (200, 150, 5, .7), (58, 160, 5, .7)], '#f3ecff')
    return svg(out, defs)


def starspore_puffball():
    hd, h = halo(128, 140, 96, '#ffe3f6', .45)
    defs = hd + radial('pb', [(0, '#fff8ff'), (.6, '#efc9ef'), (1, '#9a6bb4')], cx='40%', cy='35%')
    out = h + shadow(rx=64)
    out += '<ellipse cx="128" cy="168" rx="66" ry="60" fill="url(#pb)" filter="url(#tiny)"/>'
    out += '<ellipse cx="128" cy="222" rx="50" ry="10" fill="#8d6aa6" opacity=".5"/>'
    for (x, y, r) in [(104, 146, 6), (140, 134, 5), (160, 170, 6), (118, 186, 5), (92, 176, 4), (146, 200, 4)]:
        out += star4(x, y, r, '#c79be0', .9)
    out += '<path d="M128 110 q-6 -6 0 -12" stroke="#fff" stroke-width="1.4" fill="none" opacity=".6"/>'
    out += sparkles([(128, 84, 7, 1), (110, 60, 5, .9), (150, 46, 6, .9), (96, 30, 4, .7), (170, 82, 4, .8), (134, 20, 3, .6)], '#fff4ff')
    return svg(out, defs)


def crystal_gill():
    hd, h = halo(128, 100, 100, '#7ff0ff', .45)
    defs = hd + radial('cgc', [(0, '#dff9ff'), (.6, '#6aa8c8'), (1, '#2b4f73')], cy='30%') + \
        linear('cs', [(0, '#f0ffff'), (.5, '#8ff3ff'), (1, '#2fa3c8')], 0, 0, 1, 1) + linear('cgs', [(0, '#e8f2f7'), (1, '#93b3c6')])
    out = h + shadow()
    out += stem(128, 124, 232, 15, 'url(#cgs)')
    out += f'<g filter="url(#tiny)">{cap(128, 70, 80, 60, "url(#cgc)")}</g>'
    shards = ''
    for x, hgt, w, a in [(100, 56, 12, -18), (122, 78, 14, -4), (144, 66, 13, 10), (166, 44, 10, 22), (84, 36, 8, -30)]:
        shards += (f'<g transform="translate({x} 82) rotate({a})"><path d="M{-w} 0 L{-w} {-hgt*0.7} L0 {-hgt} L{w} {-hgt*0.7} L{w} 0Z" fill="url(#cs)" stroke="#e9ffff" stroke-width="1.2"/>'
                   f'<path d="M0 {-hgt} L0 0" stroke="#ffffff" stroke-width="1" opacity=".6"/></g>')
    out += f'<g filter="url(#tiny)">{shards}</g>'
    out += sparkles([(122, 6, 7, 1), (180, 30, 5, .8), (60, 60, 5, .7), (200, 110, 4, .6)], '#e9ffff')
    return svg(out, defs)


def ember_cap():
    hd, h = halo(128, 104, 100, '#ff7a2a', .5)
    defs = hd + radial('ec', [(0, '#ffcf6b'), (.45, '#ff5a1f'), (1, '#6e0f12')], cy='30%') + linear('ecs', [(0, '#f6e1cc'), (1, '#a57a5c')])
    out = h + shadow()
    out += stem(128, 120, 232, 15, 'url(#ecs)')
    out += f'<g filter="url(#tiny)">{cap(128, 48, 82, 70, "url(#ec)")}</g>'
    out += '<path d="M86 92 l14 -10 l6 12 l14 -18 M140 64 l10 16 l14 -6 l8 18 M112 110 l10 -8 l12 6" stroke="#ffe08a" stroke-width="2.2" fill="none" filter="url(#tiny)"/>'
    out += dots([(96, 30, 3, .9), (150, 22, 2.6, .9), (180, 44, 2.2, .8), (70, 52, 2.2, .8), (128, 12, 2, .7), (200, 74, 2, .7)], '#ffc46a')
    return svg(out, defs)


def shadow_morel():
    hd, h = halo(128, 110, 100, '#9b5cff', .5)
    defs = hd + linear('sm', [(0, '#5e3a8c'), (1, '#24123f')]) + linear('sms', [(0, '#d8cbe6'), (1, '#7f6a99')])
    out = h + shadow()
    out += stem(128, 160, 232, 18, 'url(#sms)')
    body = 'M128 30 C156 40 170 90 168 130 C166 156 150 168 128 168 C106 168 90 156 88 130 C86 90 100 40 128 30Z'
    out += f'<path d="{body}" fill="url(#sm)" stroke="#c9a2ff" stroke-width="1.6" filter="url(#tiny)"/>'
    pits = ''
    for row, y in enumerate(range(50, 160, 18)):
        half = 14 + min(row, 4) * 7 - max(0, row - 4) * 2
        for i, x in enumerate(range(128 - half, 128 + half + 1, 16)):
            xx = x + (8 if row % 2 else 0)
            if abs(xx - 128) <= half:
                pits += f'<ellipse cx="{xx}" cy="{y}" rx="6.5" ry="7.5" fill="#c58bff" opacity=".85"/><ellipse cx="{xx}" cy="{y}" rx="3" ry="3.6" fill="#f2dcff"/>'
    out += f'<g filter="url(#tiny)" clip-path="none">{pits}</g>'
    out += sparkles([(66, 70, 6, .8), (194, 62, 7, .9), (190, 170, 4, .6)], '#e8d4ff')
    return svg(out, defs)


def fairy_ring_toadstool():
    hd, h = halo(128, 150, 110, '#ffb0c8', .35)
    defs = hd + radial('fr', [(0, '#ff8e8e'), (.55, '#d81e3c'), (1, '#6e0a26')], cy='25%') + linear('frs', [(0, '#fff6ea'), (1, '#d8c2ad')])
    out = h + shadow(rx=88, ry=12)
    ring = ''.join(f'<circle cx="{128 + 96*math.cos(math.radians(a)):.1f}" cy="{224 + 14*math.sin(math.radians(a)):.1f}" r="2.6" fill="#fff1b8" opacity=".9" filter="url(#tiny)"/>' for a in range(0, 360, 24))
    out += ring
    for (cx, top, w, hh, sy) in [(78, 130, 34, 30, 228), (178, 126, 38, 32, 228), (128, 66, 64, 54, 232)]:
        out += stem(cx, top + hh, sy, w * 0.22, 'url(#frs)')
        out += f'<g filter="url(#tiny)">{cap(cx, top, w, hh, "url(#fr)")}</g>'
        for dx, dy, r in [(-0.45, 0.45, 0.12), (0.05, 0.2, 0.14), (0.5, 0.5, 0.1), (-0.1, 0.75, 0.09), (0.32, 0.85, 0.07), (-0.62, 0.85, 0.07)]:
            out += f'<ellipse cx="{cx + dx*w:.1f}" cy="{top + dy*hh:.1f}" rx="{r*w:.1f}" ry="{r*w*0.8:.1f}" fill="#fff8f0"/>'
    out += sparkles([(40, 90, 6, .8), (216, 84, 6, .8), (128, 30, 6, .9)], '#fff2c4')
    return svg(out, defs)


def coral_fungus():
    hd, h = halo(128, 120, 100, '#ff6ad5', .4)
    defs = hd + linear('cf', [(0, '#ffd2f4'), (.4, '#e04fbf'), (1, '#5b1f7a')])
    out = h + shadow()

    def branch(x, y, ang, length, depth):
        if depth == 0 or length < 10:
            return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="4.6" fill="#7ffff0" filter="url(#tiny)"/>'
        x2, y2 = polar(x, y, length, ang)
        s = f'<line x1="{x:.1f}" y1="{y:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="url(#cf)" stroke-width="{2 + depth*2.2:.1f}" stroke-linecap="round"/>'
        return s + branch(x2, y2, ang - 24, length * 0.74, depth - 1) + branch(x2, y2, ang + 22, length * 0.72, depth - 1)
    out += '<g filter="url(#tiny)">' + branch(128, 232, 0, 54, 4) + branch(110, 232, -26, 40, 3) + branch(146, 232, 26, 42, 3) + '</g>'
    out += sparkles([(52, 70, 6, .8), (206, 64, 6, .8), (128, 30, 5, .8)], '#ffe8fb')
    return svg(out, defs)


def dreamcap():
    hd, h = halo(128, 100, 100, '#a7b8ff', .45)
    defs = hd + linear('dc', [(0, '#ffc6ea'), (.5, '#b49cff'), (1, '#6fb6ff')], 0, 0, 1, 1) + linear('dcs', [(0, '#fff6fd'), (1, '#c9b8e8')])
    out = h + shadow()
    out += stem(128, 128, 232, 12, 'url(#dcs)')
    body = 'M128 22 C150 40 186 92 190 128 C160 140 96 140 66 128 C70 92 106 40 128 22Z'
    out += f'<path d="{body}" fill="url(#dc)" stroke="#fff" stroke-opacity=".5" stroke-width="1.6" filter="url(#tiny)"/>'
    out += '<path d="M128 116 C100 114 96 86 118 80 C138 76 146 100 128 100 C116 100 116 88 126 88" stroke="#fff6ff" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".85"/>'
    out += '<path d="M96 70 q8 -10 18 -6 M150 62 q10 -2 14 8" stroke="#fff" stroke-width="2" fill="none" opacity=".6"/>'
    out += sparkles([(60, 50, 7, .9), (200, 46, 7, .9), (210, 150, 5, .7), (48, 150, 5, .7), (128, 8, 5, .9)], '#fff2ff')
    return svg(out, defs)


def ghost_pipe():
    hd, h = halo(128, 120, 100, '#e8f4ff', .45)
    defs = hd + linear('gp', [(0, '#ffffff'), (1, '#cfd9f0')])
    out = h + shadow()
    for (x, lean, top, bend) in [(104, -14, 70, -1), (128, 0, 44, 1), (152, 14, 76, 1)]:
        out += f'<path d="M{x} 232 C{x-2} 180 {x+lean} 130 {x+lean} {top+30}" stroke="#eef3ff" stroke-width="9" fill="none" stroke-linecap="round" opacity=".92"/>'
        hx, hy = x + lean, top + 30
        out += (f'<path d="M{hx-10} {hy} C{hx-12} {hy-26} {hx+8*bend} {hy-30} {hx+18*bend} {hy-8} C{hx+20*bend} {hy+6} {hx+6} {hy+10} {hx-10} {hy}Z" '
                f'fill="#ffffff" stroke="#d9e6ff" stroke-width="1.2" opacity=".95"/>')
        out += f'<circle cx="{hx+12*bend:.0f}" cy="{hy-4}" r="3" fill="#c9d8ff" opacity=".8"/>'
    out = out.replace('opacity=".92"', 'opacity=".92" filter="url(#tiny)"')
    out += dots([(80, 100, 2.4, .8), (176, 96, 2.6, .8), (128, 20, 2.2, .7), (190, 180, 2, .6), (66, 190, 2, .6)], '#ffffff')
    return svg(out, defs)


MUSHROOMS = {
    'glowcap': glowcap, 'moonshroom': moonshroom, 'starspore-puffball': starspore_puffball, 'crystal-gill': crystal_gill,
    'ember-cap': ember_cap, 'shadow-morel': shadow_morel, 'fairy-ring-toadstool': fairy_ring_toadstool,
    'coral-fungus': coral_fungus, 'dreamcap': dreamcap, 'ghost-pipe': ghost_pipe,
}
