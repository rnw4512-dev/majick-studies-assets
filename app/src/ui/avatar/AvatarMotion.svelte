<script lang="ts">
  // Draws the avatar's layers through her 2D skeleton (motion.ts) so she sways, breathes and cheers with every layer
  // bending together. Sits over the <img> stack; while it runs the images are hidden (class "moving" on the canvas
  // box) but stay in the page for names, tests and the fallback. Nothing runs with reduced motion, while the
  // school is still or paused, off screen, where WebGL or canvas filters are missing, or on a device too slow to
  // draw her smoothly: the images stay as they are.
  import { onMount } from 'svelte'
  import { avatarLayerSrc, type AvatarCategory } from '../../core/avatar'
  import { BONE_NAMES, CLIPS, boneTransforms, buildMesh, clipLength, profileFor, sample, type Profile } from './motion'

  type Layer = {
    cat: AvatarCategory
    part: string
    file: string
    filter: string
    mask?: string
    maskCat?: AvatarCategory
  }
  let { layers, onrunning }: { layers: Layer[]; onrunning: (on: boolean) => void } = $props()
  const base = import.meta.env.BASE_URL
  const AMP = 1.6
  let canvas: HTMLCanvasElement

  const VS = `attribute vec2 p; attribute vec4 bi; attribute vec4 bw; uniform vec3 m0[8]; uniform vec3 m1[8];
    varying vec2 uv;
    vec2 tf(int i, vec2 q){ vec3 a=vec3(0.),b=vec3(0.);
      for(int k=0;k<8;k++){ if(k==i){ a=m0[k]; b=m1[k]; } }
      return vec2(dot(a,vec3(q,1.)), dot(b,vec3(q,1.))); }
    void main(){ vec2 q = tf(int(bi.x+.5),p)*bw.x + tf(int(bi.y+.5),p)*bw.y + tf(int(bi.z+.5),p)*bw.z + tf(int(bi.w+.5),p)*bw.w;
      uv = p/vec2(420.,920.); gl_Position = vec4(q.x/210.-1., 1.-q.y/460., 0., 1.); }`
  const FS = `precision mediump float; varying vec2 uv; uniform sampler2D tex; uniform sampler2D mask; uniform float useMask;
    void main(){ vec4 c = texture2D(tex, uv); float m = mix(1., texture2D(mask, uv).a, useMask); gl_FragColor = c*m; }`

  const loadImg = (src: string) =>
    new Promise<HTMLImageElement>((ok, no) => {
      const i = new Image()
      i.onload = () => ok(i)
      i.onerror = no
      i.src = src
    })

  onMount(() => {
    const quiet = matchMedia('(prefers-reduced-motion: reduce)')
    const school = canvas.closest('.school')
    const ctx = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: true })
    if (!ctx) return
    const gl: WebGLRenderingContext = ctx
    const prog = (() => {
      const sh = (t: number, s: string) => {
        const o = gl.createShader(t)!
        gl.shaderSource(o, s)
        gl.compileShader(o)
        return o
      }
      const p = gl.createProgram()!
      gl.attachShader(p, sh(gl.VERTEX_SHADER, VS))
      gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS))
      gl.linkProgram(p)
      return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null
    })()
    if (!prog) return
    gl.useProgram(prog)
    const meshes = {} as Record<Profile, { buf: WebGLBuffer[]; ib: WebGLBuffer; n: number }>
    for (const pr of ['limb', 'garment'] as Profile[]) {
      const m = buildMesh(8, pr)
      const buf = [m.pos, m.idx, m.wts].map(a => {
        const b = gl.createBuffer()!
        gl.bindBuffer(gl.ARRAY_BUFFER, b)
        gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW)
        return b
      })
      const ib = gl.createBuffer()!
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib)
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.tris, gl.STATIC_DRAW)
      meshes[pr] = { buf, ib, n: m.tris.length }
    }
    const loc = {
      p: gl.getAttribLocation(prog, 'p'),
      bi: gl.getAttribLocation(prog, 'bi'),
      bw: gl.getAttribLocation(prog, 'bw'),
    }
    const u = {
      m0: gl.getUniformLocation(prog, 'm0'),
      m1: gl.getUniformLocation(prog, 'm1'),
      tex: gl.getUniformLocation(prog, 'tex'),
      mask: gl.getUniformLocation(prog, 'mask'),
      useMask: gl.getUniformLocation(prog, 'useMask'),
    }
    gl.uniform1i(u.tex, 0)
    gl.uniform1i(u.mask, 1)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)

    const texOf = (src: TexImageSource) => {
      const t = gl.createTexture()!
      gl.bindTexture(gl.TEXTURE_2D, t)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      return t
    }
    // hair tints are CSS filters: bake them into the hair texture through a 2D canvas
    const tinted = (img: HTMLImageElement, filter: string): TexImageSource | null => {
      if (filter === 'none') return img
      const c = document.createElement('canvas')
      c.width = img.width
      c.height = img.height
      const g = c.getContext('2d')
      if (!g || !('filter' in g)) return null
      g.filter = filter
      g.drawImage(img, 0, 0)
      return c
    }

    type Ready = { tex: WebGLTexture; mask: WebGLTexture | null; profile: Profile }
    let ready: Ready[] | null = null
    let token = 0
    const textures: WebGLTexture[] = []
    async function prepare(list: Layer[]) {
      const mine = ++token
      ready = null
      try {
        const out: Ready[] = []
        const made: WebGLTexture[] = []
        for (const l of list) {
          const img = await loadImg(avatarLayerSrc(base, l.cat, l.file))
          const src = tinted(img, l.filter)
          if (!src) return
          const mk = l.mask && l.maskCat ? await loadImg(avatarLayerSrc(base, l.maskCat, l.mask)) : null
          if (mine !== token) return
          const t = texOf(src),
            m = mk ? texOf(mk) : null
          made.push(t, ...(m ? [m] : []))
          out.push({ tex: t, mask: m, profile: profileFor(l.cat, l.part) })
        }
        if (mine !== token) return
        textures.splice(0).forEach(t => gl.deleteTexture(t))
        textures.push(...made)
        ready = out
      } catch {
        ready = null
      }
    }

    let visible = true
    const io = new IntersectionObserver(es => (visible = es.some(e => e.isIntersecting)))
    io.observe(canvas)
    let cheerAt = -1
    const onCheer = () => (cheerAt = performance.now())
    window.addEventListener('aetheria:avatar-cheer', onCheer)
    // a Guardian came over to play with her
    window.addEventListener('aetheria:avatar-play', onCheer)
    let raf = 0,
      last = 0,
      running = false
    // A device that cannot draw her smoothly (fewer than about 12 frames a second over her first frames) keeps the
    // still pictures for good, so she never stutters and the page stays quick.
    let slow = false,
      lastDraw = 0
    const gaps: number[] = []
    const setRunning = (on: boolean) => {
      if (on !== running) onrunning((running = on))
    }
    const start = performance.now()
    function frame(now: number) {
      raf = requestAnimationFrame(frame)
      const allowed =
        !quiet.matches &&
        !document.hidden &&
        visible &&
        !(school && (school.classList.contains('still') || school.classList.contains('magic-paused')))
      if (!allowed || !ready || slow) {
        lastDraw = 0
        return setRunning(false)
      }
      if (now - last < 33) return
      last = now
      if (lastDraw && gaps.length < 12) {
        gaps.push(now - lastDraw)
        if (gaps.length === 12 && [...gaps].sort((a, b) => a - b)[6] > 85) {
          slow = true
          return setRunning(false)
        }
      }
      lastDraw = now
      const dpr = Math.min(2, devicePixelRatio || 1)
      const w = Math.round(canvas.clientWidth * dpr),
        h = Math.round(canvas.clientHeight * dpr)
      if (!w || !h) return setRunning(false)
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
      }
      // idle sway always; a cheer (when a look is saved) plays once over it
      const t = (now - start) / 1000
      let pose = sample(CLIPS.idle, t, AMP)
      if (cheerAt >= 0) {
        const ct = (now - cheerAt) / 1000
        if (ct > clipLength(CLIPS.cheer)) cheerAt = -1
        else {
          const c = sample(CLIPS.cheer, ct, 1)
          const angles = { ...pose.angles }
          for (const [b, v] of Object.entries(c.angles)) {
            const k = b as keyof typeof angles
            angles[k] = (angles[k] ?? 0) + v
          }
          pose = { angles, shift: [pose.shift[0] + c.shift[0], pose.shift[1] + c.shift[1]] }
        }
      }
      const m = boneTransforms(pose)
      const m0 = new Float32Array(24),
        m1 = new Float32Array(24)
      BONE_NAMES.forEach((b, i) => {
        const a = m[b]
        m0.set([a[0], a[2], a[4]], i * 3)
        m1.set([a[1], a[3], a[5]], i * 3)
      })
      gl.viewport(0, 0, w, h)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform3fv(u.m0, m0)
      gl.uniform3fv(u.m1, m1)
      for (const l of ready) {
        const mesh = meshes[l.profile]
        ;[loc.p, loc.bi, loc.bw].forEach((at, k) => {
          gl.bindBuffer(gl.ARRAY_BUFFER, mesh.buf[k])
          gl.enableVertexAttribArray(at)
          gl.vertexAttribPointer(at, k === 0 ? 2 : 4, gl.FLOAT, false, 0, 0)
        })
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.ib)
        gl.activeTexture(gl.TEXTURE0)
        gl.bindTexture(gl.TEXTURE_2D, l.tex)
        gl.activeTexture(gl.TEXTURE1)
        gl.bindTexture(gl.TEXTURE_2D, l.mask ?? l.tex)
        gl.uniform1f(u.useMask, l.mask ? 1 : 0)
        gl.drawElements(gl.TRIANGLES, mesh.n, gl.UNSIGNED_SHORT, 0)
      }
      setRunning(true)
    }
    raf = requestAnimationFrame(frame)
    const stopEffect = $effect.root(() => {
      $effect(() => {
        void prepare(layers.map(l => ({ ...l })))
      })
    })
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      window.removeEventListener('aetheria:avatar-cheer', onCheer)
      window.removeEventListener('aetheria:avatar-play', onCheer)
      stopEffect()
      textures.forEach(t => gl.deleteTexture(t))
      onrunning(false)
    }
  })
</script>

<canvas bind:this={canvas} class="motion" aria-hidden="true" data-testid="avatar-motion"></canvas>

<style>
  .motion {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }
</style>
