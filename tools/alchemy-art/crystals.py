import math
from common import *


def shard(x, y, h, w, ang, light, mid, dark, edge='#ffffff'):
    """Hexagonal-prism crystal standing at (x,y) with three visible faces and a pointed top."""
    t = h * 0.22
    left = f'M{-w} 0 L{-w} {-h+t} L{-w*0.3} {-h} L{-w*0.3} 0Z'
    face = f'M{-w*0.3} 0 L{-w*0.3} {-h} L{w*0.35} {-h-t*0.15} L{w*0.35} 0Z'
    right = f'M{w*0.35} 0 L{w*0.35} {-h-t*0.15} L{w} {-h+t} L{w} 0Z'
    tip = f'M{-w} {-h+t} L0 {-h-t*1.6} L{-w*0.3} {-h}Z'
    tip2 = f'M{-w*0.3} {-h} L0 {-h-t*1.6} L{w*0.35} {-h-t*0.15}Z'
    tip3 = f'M{w*0.35} {-h-t*0.15} L0 {-h-t*1.6} L{w} {-h+t}Z'
    return (f'<g transform="translate({x} {y}) rotate({ang})">'
            f'<path d="{left}" fill="{dark}"/><path d="{face}" fill="{mid}"/><path d="{right}" fill="{light}"/>'
            f'<path d="{tip}" fill="{mid}"/><path d="{tip2}" fill="{light}"/><path d="{tip3}" fill="{edge}" opacity=".55"/>'
            f'<path d="M{-w*0.3} {-h*0.1} L{-w*0.3} {-h}" stroke="{edge}" stroke-width="1" opacity=".55"/>'
            f'<path d="M{-w} 0 L{-w} {-h+t} L0 {-h-t*1.6} L{w} {-h+t} L{w} 0" fill="none" stroke="{edge}" stroke-width="1.2" opacity=".5"/></g>')


def brilliant(cx, cy, r, crown, table, pavilion, edge='#ffffff', sides=8):
    """Round brilliant seen face-up: outer ring of facets around a table."""
    out = ''
    pts = [polar(cx, cy, r, i * 360 / sides) for i in range(sides)]
    ins = [polar(cx, cy, r * 0.55, i * 360 / sides + 180 / sides) for i in range(sides)]
    for i in range(sides):
        a, b = pts[i], pts[(i + 1) % sides]
        m = ins[i]
        col = crown if i % 2 == 0 else pavilion
        out += f'<path d="M{a[0]:.1f} {a[1]:.1f} L{b[0]:.1f} {b[1]:.1f} L{m[0]:.1f} {m[1]:.1f}Z" fill="{col}"/>'
        out += f'<path d="M{a[0]:.1f} {a[1]:.1f} L{m[0]:.1f} {m[1]:.1f} L{ins[i-1][0]:.1f} {ins[i-1][1]:.1f}Z" fill="{pavilion if i % 2 == 0 else crown}"/>'
    out += f'<path d="M{" L".join(f"{p[0]:.1f} {p[1]:.1f}" for p in ins)}Z" fill="{table}"/>'
    out += f'<path d="M{" L".join(f"{p[0]:.1f} {p[1]:.1f}" for p in pts)}Z" fill="none" stroke="{edge}" stroke-width="1.4" opacity=".6"/>'
    return out


def rose_quartz():
    hd, h = halo(128, 130, 100, '#ffb3d1', .5)
    out = h + shadow(rx=70)
    out += '<ellipse cx="128" cy="222" rx="70" ry="16" fill="#6e4a63"/><ellipse cx="128" cy="218" rx="64" ry="11" fill="#8e6680"/>'
    g = ''
    for (x, hh, w, a) in [(86, 70, 15, -24), (170, 66, 14, 22), (108, 112, 18, -10), (150, 100, 17, 12), (128, 150, 20, 0)]:
        g += shard(x, 222, hh, w, a, '#ffe1ee', '#f59dc4', '#b95a8c')
    out += f'<g filter="url(#tiny)">{g}</g>'
    out += sparkles([(128, 50, 8, 1), (70, 120, 5, .8), (196, 120, 5, .8), (100, 76, 4, .7)])
    return svg(out)


def aurora_opal():
    hd, h = halo(128, 124, 100, '#9ff5e0', .45)
    defs = hd + radial('op', [(0, '#ffffff'), (.25, '#bff6ff'), (.45, '#d6b8ff'), (.65, '#9ff2c2'), (.82, '#ffd2a8'), (1, '#6d8fd8')], cx='38%', cy='32%', r='80%')
    out = h + shadow(rx=60)
    out += f'<ellipse cx="128" cy="128" rx="66" ry="84" fill="url(#gold)" filter="url(#tiny)"/>'
    out += '<ellipse cx="128" cy="128" rx="58" ry="76" fill="url(#op)"/>'
    for i, (d, c) in enumerate([('M84 110 C104 80 150 76 170 104', '#ff9fd8'), ('M80 140 C110 120 150 130 176 150', '#7fffd0'), ('M92 176 C116 160 148 166 166 184', '#a7b4ff')]):
        out += f'<path d="{d}" stroke="{c}" stroke-width="7" fill="none" opacity=".55" filter="url(#tiny)"/>'
    out += '<ellipse cx="106" cy="86" rx="16" ry="9" fill="#ffffff" opacity=".75" transform="rotate(-25 106 86)"/>'
    for a in range(0, 360, 30):
        x, y = 128 + 66 * math.cos(math.radians(a)), 128 + 84 * math.sin(math.radians(a))
        out += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="3.4" fill="#fff0c4" stroke="#a9742e" stroke-width=".8"/>'
    out += sparkles([(196, 60, 7, .9), (58, 196, 5, .7), (60, 60, 4, .6)])
    return svg(out, defs)


def storm_sapphire():
    hd, h = halo(128, 120, 100, '#4f7dff', .55)
    out = h + shadow(rx=56)
    out += f'<g filter="url(#tiny)">{brilliant(128, 124, 74, "#3b6dff", "#9cc0ff", "#1a2f9a", sides=10)}</g>'
    out += '<path d="M120 84 L108 120 L126 118 L114 158 L146 108 L128 110 L140 84Z" fill="#fff9c8" opacity=".9" filter="url(#tiny)"/>'
    out += sparkles([(70, 60, 7, .9), (196, 72, 6, .8), (200, 186, 5, .7), (56, 180, 4, .6)], '#e8f0ff')
    return svg(out)


def bloodmoon_garnet():
    hd, h = halo(128, 120, 100, '#ff3b5c', .45)
    out = h + shadow(rx=56)
    out += f'<g filter="url(#tiny)">{brilliant(128, 124, 72, "#c4122e", "#ff6a7f", "#5e0718", sides=8)}</g>'
    out += '<path d="M108 98 A26 26 0 1 0 140 136 A20 20 0 1 1 108 98Z" fill="#ffd9a8" opacity=".85" filter="url(#tiny)"/>'
    out += sparkles([(66, 64, 6, .8), (194, 64, 7, .9), (190, 190, 4, .6)], '#ffe0e6')
    return svg(out)


def frost_diamond():
    hd, h = halo(128, 118, 100, '#cfefff', .55)
    defs = hd + linear('fd1', [(0, '#ffffff'), (1, '#b8e6ff')]) + linear('fd2', [(0, '#e6f7ff'), (1, '#7fc7ee')])
    out = h + shadow(rx=50)
    # side view diamond: crown + pavilion
    crown = [(56, 104), (82, 70), (174, 70), (200, 104)]
    out += '<g filter="url(#tiny)">'
    out += '<path d="M56 104 L82 70 L174 70 L200 104Z" fill="url(#fd1)"/>'
    out += '<path d="M82 70 L104 104 L128 70 L152 104 L174 70" fill="none" stroke="#7fc7ee" stroke-width="1.4"/>'
    out += '<path d="M56 104 L128 214 L200 104Z" fill="url(#fd2)"/>'
    for x in (80, 104, 128, 152, 176):
        out += f'<path d="M{x} 104 L128 214" stroke="#ffffff" stroke-width="1.2" opacity=".55"/>'
    out += '<path d="M56 104 L200 104" stroke="#ffffff" stroke-width="2"/></g>'
    for cx, cy, r in [(60, 50, 12), (206, 56, 10), (214, 170, 8)]:
        out += ''.join(f'<line x1="{cx}" y1="{cy}" x2="{polar(cx,cy,r,a)[0]:.1f}" y2="{polar(cx,cy,r,a)[1]:.1f}" stroke="#eaffff" stroke-width="1.6" opacity=".9"/>' for a in range(0, 360, 60))
    out += sparkles([(150, 80, 9, 1), (100, 150, 5, .8)])
    return svg(out, defs)


def sunstone_chunk():
    hd, h = halo(128, 130, 100, '#ffc14a', .55)
    defs = hd + radial('ss', [(0, '#fff3b8'), (.5, '#ffb23f'), (1, '#b2541a')], cx='40%', cy='35%')
    out = h + shadow(rx=64)
    body = 'M70 196 L60 140 L88 92 L140 76 L188 104 L200 160 L170 206 L110 214Z'
    out += f'<path d="{body}" fill="url(#ss)" stroke="#ffe7a6" stroke-width="1.6" filter="url(#tiny)"/>'
    out += '<path d="M88 92 L118 130 L140 76 M118 130 L188 104 M118 130 L110 214 M118 130 L60 140 M118 130 L170 206" stroke="#fff1c4" stroke-width="1.2" opacity=".55" fill="none"/>'
    out += '<path d="M88 92 L118 130 L60 140Z" fill="#fff6d0" opacity=".35"/>'
    out += dots([(100, 160, 2.4, .95), (140, 150, 2, .9), (156, 120, 2.6, .95), (124, 186, 2, .9), (86, 128, 1.8, .8), (170, 168, 2, .9)], '#fffbe6')
    out += sparkles([(196, 66, 9, 1), (56, 80, 6, .8)])
    return svg(out, defs)


def nightshade_amethyst():
    hd, h = halo(128, 130, 100, '#b06cff', .55)
    out = h + shadow(rx=74)
    out += '<path d="M44 222 C40 180 70 150 128 146 C186 150 216 180 212 222Z" fill="#4a3a52"/>'
    out += '<path d="M56 222 C56 190 80 168 128 166 C176 168 200 190 200 222Z" fill="#2a1d36"/>'
    g = ''
    for (x, hh, w, a) in [(80, 54, 12, -30), (176, 56, 12, 30), (100, 86, 14, -16), (156, 84, 14, 16), (128, 116, 17, 0), (116, 66, 10, -6), (142, 70, 10, 8)]:
        g += shard(x, 214, hh, w, a, '#e7c8ff', '#9a52e6', '#4b1f8a')
    out += f'<g filter="url(#tiny)">{g}</g>'
    out += sparkles([(128, 64, 8, 1), (62, 120, 5, .8), (198, 116, 6, .8)], '#f2e2ff')
    return svg(out)


def verdant_jade():
    hd, h = halo(128, 124, 100, '#6dffb0', .4)
    defs = hd + radial('vj', [(0, '#d8ffe8'), (.5, '#3fbf7f'), (1, '#0f5a3a')], cx='38%', cy='30%')
    out = h + shadow(rx=50)
    out += '<path d="M128 40 C170 90 184 128 180 156 C176 196 152 216 128 216 C104 216 80 196 76 156 C72 128 86 90 128 40Z" fill="url(#vj)" stroke="url(#gold)" stroke-width="4" filter="url(#tiny)"/>'
    out += f'<path d="M128 196 C128 160 128 120 128 82" stroke="{GOLD}" stroke-width="2.4" fill="none"/>'
    for y, s in [(170, 22), (146, 20), (122, 16), (100, 12)]:
        out += f'<path d="M128 {y} q{-s} -6 {-s-4} {-s*0.9:.0f}" stroke="{GOLD}" stroke-width="2" fill="none"/><path d="M128 {y} q{s} -6 {s+4} {-s*0.9:.0f}" stroke="{GOLD}" stroke-width="2" fill="none"/>'
    out += '<ellipse cx="108" cy="96" rx="9" ry="20" fill="#ffffff" opacity=".45" transform="rotate(20 108 96)"/>'
    out += f'<circle cx="128" cy="40" r="7" fill="url(#gold)"/>'
    out += sparkles([(196, 80, 7, .9), (58, 170, 5, .7)])
    return svg(out, defs)


def comet_fragment():
    hd, h = halo(150, 150, 96, '#7ff3ff', .45)
    defs = hd + linear('tail', [(0, '#7ff3ff'), (1, '#7ff3ff')], 0, 0, 1, 0) + \
        '<linearGradient id="tl" x1="1" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#bffcff" stop-opacity=".9"/><stop offset="1" stop-color="#6f7dff" stop-opacity="0"/></linearGradient>' + \
        radial('rock', [(0, '#7a6e9a'), (.6, '#3a3156'), (1, '#1c1730')], cx='35%', cy='35%')
    out = h + shadow(cx=150, rx=48)
    out += '<path d="M128 150 L24 40 L50 30 L140 132Z" fill="url(#tl)" filter="url(#tiny)"/>'
    out += '<path d="M138 166 L40 92 L58 76 L150 150Z" fill="url(#tl)" opacity=".7"/>'
    out += '<path d="M150 112 L184 120 L200 150 L190 184 L156 198 L122 186 L110 156 L122 124Z" fill="url(#rock)" stroke="#9ff6ff" stroke-width="1.6" filter="url(#tiny)"/>'
    out += '<path d="M150 130 L170 150 L160 176 M132 150 L150 160" stroke="#7ff3ff" stroke-width="2.4" fill="none" filter="url(#tiny)"/>'
    out += dots([(140, 140, 3, .9), (176, 164, 2.4, .9)], '#e8ffff')
    out += sparkles([(30, 36, 8, .9), (80, 60, 5, .8), (60, 100, 4, .7), (210, 90, 5, .7)], '#e8ffff')
    return svg(out, defs)


def tide_pearl():
    hd, h = halo(128, 136, 100, '#ffe9f6', .45)
    defs = hd + radial('pe', [(0, '#ffffff'), (.5, '#f6ebf2'), (.85, '#d9c6e6'), (1, '#b6a3c9')], cx='38%', cy='32%') + \
        linear('sh', [(0, '#ffe6d6'), (1, '#e0a88e')]) + linear('wv', [(0, '#9fe9ff'), (1, '#4f8fd8')])
    out = h + shadow(rx=76)
    # scallop shell, lower half
    ribs = ''
    for i in range(9):
        a = -64 + i * 16
        x, y = polar(128, 206, 50, a)
        ribs += f'<path d="M128 206 L{x:.1f} {y:.1f}" stroke="#c98a72" stroke-width="1.6" opacity=".6"/>'
    out += '<path d="M36 196 C40 140 216 140 220 196 C196 214 60 214 36 196Z" fill="url(#sh)" stroke="#f6d2bd" stroke-width="2"/>' + ribs
    out += '<path d="M36 196 C40 120 216 120 220 196" fill="none" stroke="#f6d2bd" stroke-width="2" opacity=".0"/>'
    out += '<path d="M50 188 q20 -8 40 0 t40 0 t40 0 t40 0" stroke="url(#wv)" stroke-width="3" fill="none" opacity=".8"/>'
    out += '<circle cx="128" cy="150" r="40" fill="url(#pe)" filter="url(#tiny)"/>'
    out += '<ellipse cx="114" cy="136" rx="10" ry="6" fill="#ffffff" opacity=".8" transform="rotate(-30 114 136)"/>'
    out += '<path d="M100 166 q28 16 56 0" stroke="#ffd7f0" stroke-width="2" fill="none" opacity=".6"/>'
    out += sparkles([(186, 96, 8, 1), (66, 104, 5, .8), (204, 150, 4, .7)])
    return svg(out, defs)


CRYSTALS = {
    'rose-quartz': rose_quartz, 'aurora-opal': aurora_opal, 'storm-sapphire': storm_sapphire, 'bloodmoon-garnet': bloodmoon_garnet,
    'frost-diamond': frost_diamond, 'sunstone-chunk': sunstone_chunk, 'nightshade-amethyst': nightshade_amethyst,
    'verdant-jade': verdant_jade, 'comet-fragment': comet_fragment, 'tide-pearl': tide_pearl,
}
