import math

GOLD = '#f2cf7e'
GOLD_DEEP = '#b9853a'


def defs_common():
    return '''
<filter id="glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="softglow" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="10"/></filter>
<filter id="tiny" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0c2"/><stop offset=".45" stop-color="#f2cf7e"/><stop offset="1" stop-color="#a9742e"/></linearGradient>
'''


def svg(inner, defs=''):
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256">'
            '<defs>' + defs_common() + defs + '</defs>' + inner + '</svg>')


def star4(cx, cy, r, fill='#fff6d6', op=1.0, thin=0.18):
    t = r * thin
    return (f'<path d="M{cx} {cy-r} Q{cx+t} {cy-t} {cx+r} {cy} Q{cx+t} {cy+t} {cx} {cy+r} '
            f'Q{cx-t} {cy+t} {cx-r} {cy} Q{cx-t} {cy-t} {cx} {cy-r}Z" fill="{fill}" opacity="{op}"/>')


def sparkles(points, fill='#fff6d6'):
    return ''.join(star4(x, y, r, fill, op) for x, y, r, op in points)


def dots(points, fill='#fff3c4'):
    return ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" opacity="{o}"/>' for x, y, r, o in points)


def halo(cx, cy, r, color, op=0.55):
    gid = f'h{int(cx)}{int(cy)}{int(r)}'
    return (f'<radialGradient id="{gid}"><stop offset="0" stop-color="{color}" stop-opacity="{op}"/>'
            f'<stop offset="1" stop-color="{color}" stop-opacity="0"/></radialGradient>',
            f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="url(#{gid})"/>')


def radial(gid, stops, cx='50%', cy='40%', r='65%'):
    s = ''.join(f'<stop offset="{o}" stop-color="{c}"/>' for o, c in stops)
    return f'<radialGradient id="{gid}" cx="{cx}" cy="{cy}" r="{r}">{s}</radialGradient>'


def linear(gid, stops, x1=0, y1=0, x2=0, y2=1):
    s = ''.join(f'<stop offset="{o}" stop-color="{c}"/>' for o, c in stops)
    return f'<linearGradient id="{gid}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}">{s}</linearGradient>'


def leaf(x, y, length, width, angle, fill, vein='#e9ffd8', vein_op=0.5):
    """Leaf whose base is at (x,y), pointing at angle (degrees, 0 = up)."""
    L, W = length, width
    d = f'M0 0 C{W} {-L*0.25} {W*0.8} {-L*0.75} 0 {-L} C{-W*0.8} {-L*0.75} {-W} {-L*0.25} 0 0Z'
    return (f'<g transform="translate({x} {y}) rotate({angle})"><path d="{d}" fill="{fill}"/>'
            f'<path d="M0 -2 Q{W*0.1} {-L*0.5} 0 {-L*0.92}" stroke="{vein}" stroke-width="1.6" fill="none" opacity="{vein_op}"/></g>')


def shadow(cx=128, cy=236, rx=58, ry=8, op=0.35):
    return f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="#12061f" opacity="{op}" filter="url(#tiny)"/>'


def polar(cx, cy, r, deg):
    a = math.radians(deg - 90)
    return cx + r * math.cos(a), cy + r * math.sin(a)
