#!/usr/bin/env python3
"""Bake 2D motion clips for Velora from the Quaternius Universal Animation Library 2 (CC0).

Velora is a flat 2D paper doll, so the 3D clips cannot play on her directly. This script runs each 3D clip through
forward kinematics, looks at the skeleton from the front (the camera Velora faces), and records how far each bone
turns in that view, frame by frame, relative to the clip's own resting pose. The app turns her 2D bones by those
angles (src/ui/avatar/motion.ts), so every layer she wears bends together.

Clips: 'idle' is Idle_FoldArms_Loop (her sway, breathing and arm drift about its average pose); 'cheer' is the body of
Yes (a bounce with chest and head) without its fist pump, which swings an arm ~170 degrees: flat painted layers cannot
bend that far without tearing, so her arms stay still in the cheer.

Usage: python3 tools/bake-motion.py <path to UAL2_Standard.glb> app/src/ui/avatar/motion-clips.json
The .glb (70 MB) is not kept in the repo: https://quaternius.com/packs/universalanimationlibrary2.html (CC0 1.0).
"""
import json, struct, sys, numpy as np

FPS = 20
# 2D bones on Velora, each as (parent joint, child joint) in the 3D skeleton. Velora faces the camera, so her
# right side is on the viewer's left: the viewer-left bones read the skeleton's '_r' joints.
BONES = {
    'pelvis': ('pelvis', 'spine_01'),
    'chest': ('spine_01', 'neck_01'),
    'head': ('neck_01', 'Head'),
    'armL': ('upperarm_r', 'lowerarm_r'), 'forearmL': ('lowerarm_r', 'hand_r'),
    'armR': ('upperarm_l', 'lowerarm_l'), 'forearmR': ('lowerarm_l', 'hand_l'),
}
CLIPS = {'idle': ('Idle_FoldArms_Loop', 'mean', True), 'cheer': ('Yes', 'first', False)}


def quat_mat(q):
    x, y, z, w = q
    return np.array([[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)],
                     [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)],
                     [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]])


def slerp(a, b, t):
    d = np.dot(a, b)
    if d < 0: b, d = -b, -d
    if d > 0.9995: r = a + t*(b-a); return r/np.linalg.norm(r)
    th = np.arccos(d); return (np.sin((1-t)*th)*a + np.sin(t*th)*b)/np.sin(th)


def load(path):
    f = open(path, 'rb'); f.read(12)
    l, _ = struct.unpack('<II', f.read(8)); j = json.loads(f.read(l))
    l2, _ = struct.unpack('<II', f.read(8)); binb = f.read(l2)
    def acc(i):
        a = j['accessors'][i]; bv = j['bufferViews'][a['bufferView']]
        n = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4}[a['type']]
        off = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
        return np.frombuffer(binb, dtype=np.float32, count=a['count']*n, offset=off).reshape(a['count'], n)
    return j, acc


def bake(j, acc, anim):
    nodes = j['nodes']; parent = {}
    for i, n in enumerate(nodes):
        for c in n.get('children', []): parent[c] = i
    idx = {n.get('name'): i for i, n in enumerate(nodes)}
    ch = {}
    for c in anim['channels']:
        s = anim['samplers'][c['sampler']]
        ch[(c['target']['node'], c['target']['path'])] = (acc(s['input'])[:, 0], acc(s['output']))
    dur = max(v[0][-1] for v in ch.values())
    frames = []
    for k in range(int(round(dur*FPS))+1):
        t = min(k/FPS, dur); world = {}
        def get(i):
            if i in world: return world[i]
            n = nodes[i]
            T = np.array(n.get('translation', [0, 0, 0]), float); R = np.array(n.get('rotation', [0, 0, 0, 1]), float)
            S = np.array(n.get('scale', [1, 1, 1]), float)
            for path in ('translation', 'rotation', 'scale'):
                if (i, path) in ch:
                    ts, vs = ch[(i, path)]; m = np.searchsorted(ts, t)
                    if m <= 0: v = vs[0]
                    elif m >= len(ts): v = vs[-1]
                    else:
                        u = (t-ts[m-1])/(ts[m]-ts[m-1])
                        v = slerp(vs[m-1].astype(float), vs[m].astype(float), u) if path == 'rotation' else vs[m-1]+(vs[m]-vs[m-1])*u
                    if path == 'translation': T = np.array(v, float)
                    elif path == 'rotation': R = np.array(v, float)
                    else: S = np.array(v, float)
            M = np.eye(4); M[:3, :3] = quat_mat(R)*S; M[:3, 3] = T
            world[i] = get(parent[i]) @ M if i in parent else M
            return world[i]
        frames.append({name: get(idx[name])[:3, 3] for name in {b for pair in BONES.values() for b in pair}})
    return dur, frames


def angles(frames, facing):
    # front view: screen x = world X * facing (viewer's right), screen y = world Y (up); angles in canvas degrees
    out = {}
    for b, (p, c) in BONES.items():
        a = [np.degrees(np.arctan2(-(f[c] - f[p])[1], (f[c] - f[p])[0]*facing)) for f in frames]
        out[b] = np.degrees(np.unwrap(np.radians(a)))
    root = np.array([[f['pelvis'][0]*facing, -f['pelvis'][1]] for f in frames])
    return out, root


def main():
    src, dst = sys.argv[1], sys.argv[2]
    j, acc = load(src)
    anims = {a['name']: a for a in j['animations']}
    clips = {}
    for key, (name, ref, arms) in CLIPS.items():
        dur, frames = bake(j, acc, anims[name])
        # which way she faces: her left hand must land on the viewer's right
        facing = 1.0 if frames[0]['upperarm_l'][0] > frames[0]['upperarm_r'][0] else -1.0
        ang, root = angles(frames, facing)
        base = {b: (a.mean() if ref == 'mean' else a[0]) for b, a in ang.items()}
        rbase = root.mean(0) if ref == 'mean' else root[0]
        height = abs(frames[0]['Head'][1] - frames[0]['pelvis'][1]) or 1
        bones = {b: [round(float(v - base[b]), 2) if arms or not b.startswith(('arm', 'forearm')) else 0.0 for v in a]
                 for b, a in ang.items()}
        clips[key] = {
            'from': name, 'fps': FPS, 'loop': ref == 'mean', 'bones': bones,
            # pelvis shift as a fraction of her pelvis-to-head height, so it scales to Velora
            'shift': [[round(float(v), 4) for v in (r - rbase) / height] for r in root],
        }
        print(key, name, round(dur, 2), 's')
    json.dump({'source': 'Quaternius Universal Animation Library 2 (Standard), CC0 1.0, quaternius.com', 'clips': clips},
              open(dst, 'w'), separators=(',', ':'))


if __name__ == '__main__':
    main()
