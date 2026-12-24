import { useEffect, useRef } from 'react'

/* Hero waterfall (2026-12-08, v2 — real photograph; v3 2026-12-10 —
   full-bleed right side of the hero).
   A real waterfall photo fills the hero's right side; a small hand-written
   WebGL layer makes the water in that photo flow and sends mist drifting
   up from the pool.

   PHOTO: Seljalandsfoss, Iceland — Robert Lukeman / Unsplash, CC0 public
   domain (via Wikimedia Commons "Idyllic landscape with a waterfall
   (Unsplash).jpg"). Original kept in assets-source/. Checked for brand
   marks (Absolute Rule 18): none.
   v2 files (2026-12-10): the full 3840×2323 original exported at 1280 /
   1920 / 2880 wide (webp + jpg). The browser picks one through srcset +
   sizes (the Hero sets sizes to the photo's real drawn width), and the
   WebGL layer textures whatever file the still picked — one download,
   never wider than 2880 (under the 4096 texture cap). waterfall-v1 (a
   960×1280 crop of the same shot) is kept on disk, no longer referenced.

   The <img> underneath is the fallback AND what paints first: reduced
   motion, no WebGL, a failed texture or a lost context all leave the
   still photo in place. The still is object-fit: cover with an
   object-position the Hero sets inline (App.jsx); the canvas reads that
   same object-position each frame and crops the texture identically, so
   the two always line up. The organic edge is a CSS mask on the parent
   (.hero__stage-photo), so it shapes the still and the canvas alike.
   Decorative (aria-hidden). Pauses when off screen. Mist colour comes
   from the --cream token. */

const WIDTHS = [1280, 1920, 2880]
const srcSet = (ext, max = 2880) => WIDTHS.filter((w) => w <= max).map((w) => `/images/hero/waterfall-v2-${w}.${ext} ${w}w`).join(', ')
// Phones/tablets (the stacked layout, ≤900px) are only ever offered the
// 1280 and 1920 files — the 2880 file cannot load there, whatever the
// screen density. The WebGL texture follows the still's pick.
const PHONE = '(max-width: 900px)'
const SRC_FALLBACK = '/images/hero/waterfall-v2-1920.jpg'
const PHOTO_W = 3840, PHOTO_H = 2323          // original's size — the aspect every v2 file shares (same in App.jsx)

const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'

const FRAG = `
precision mediump float;
uniform sampler2D uTex;
uniform vec2 uRes;       // canvas px
uniform vec4 uCover;     // object-fit: cover — photo rect in box uv (x, y, w, h), y down
uniform float uTime;
uniform vec3 uMist;      // cream

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x),
             mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y);
}
float fbm(vec2 p){
  float v = 0., a = .5;
  for (int i = 0; i < 5; i++){ v += a * noise(p); p *= 2.02; a *= .5; }
  return v;
}
void main(){
  vec2 c = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uRes;   // box uv, y down
  vec2 qs = (c - uCover.xy) / uCover.zw;                           // photo uv (0..1)
  // The water maths below was fitted to the old portrait crop of this
  // photo (x 1608..3350 of the 3840 original). q is that crop's uv, so
  // every constant still lands on the same rock and water.
  const float CX = .41875, CW = .45365;
  vec2 q = vec2((qs.x - CX) / CW, qs.y);
  float t = uTime;

  // ── the photograph, with the water made to flow ──
  // the fall runs along a slightly slanted line in this photo
  float fallX = .876 - (q.y - .09) * .246;
  float band = (1. - smoothstep(.05, .17, abs(q.x - fallX))) * smoothstep(.02, .12, q.y) * (1. - smoothstep(.8, .93, q.y));
  vec3 base = texture2D(uTex, clamp(qs, 0., 1.)).rgb;
  float lum = dot(base, vec3(.299, .587, .114));
  float sat = max(base.r, max(base.g, base.b)) - min(base.r, min(base.g, base.b));
  float water = band * smoothstep(.42, .7, lum) * (1. - smoothstep(.12, .34, sat));

  // strands sliding down the fall: sample the photo a little upstream,
  // by an amount that streams downward over time
  vec2 along = normalize(vec2(-.246, 1.));
  float s1 = fbm(vec2((q.x - fallX) * 46., q.y * 7. - t * 1.7));
  float s2 = fbm(vec2((q.x - fallX) * 110. + 3., q.y * 13. - t * 2.6));
  float flow = (s1 - .5) * .030 + (s2 - .5) * .012;
  vec3 col = texture2D(uTex, clamp(qs - along * vec2(CW, 1.) * flow * water, 0., 1.)).rgb;
  // light catching the moving strands
  col += water * (pow(s2, 3.) * .34 - .05);
  // churn where the fall meets the pool
  vec2 pool = vec2(.69, .80);
  float churn = (1. - smoothstep(0., .2, length((q - pool) * vec2(1., 1.9))));
  col += churn * (fbm(vec2(q.x * 20. - t * .5, q.y * 20. + t * .9)) - .45) * .2;

  // ── mist rising from the pool ──
  vec2 d = q - pool;
  float plume = exp(-(d.x * d.x * 2.6 + (d.y - .16) * (d.y - .16) * 4.2));
  float wisps = fbm(vec2(q.x * 2.6 + t * .06, q.y * 2.2 - t * .10)) * fbm(vec2(q.x * 5.5 - t * .11, q.y * 4.6 + t * .05) + 4.);
  float spray = exp(-dot(d, d) * 16.) * (.55 + .45 * fbm(vec2(q.x * 9. - t * .4, q.y * 9. - t * .7)));
  float mist = clamp(plume * wisps * 2.7 + spray * .55, 0., 1.);
  col = mix(col, uMist, mist * .62);

  gl_FragColor = vec4(clamp(col, 0., 1.), 1.);   // opaque; the parent's CSS mask shapes it
}`

/* object-fit: cover — where the photo sits inside a w×h box, as box
   fractions, for a CSS object-position like "63% 40%" */
function coverRect(w, h, iw, ih, pos) {
  const s = Math.max(w / iw, h / ih)
  const dw = (iw * s) / w, dh = (ih * s) / h
  const m = (pos || '').match(/(-?[\d.]+)%\s+(-?[\d.]+)%/)
  const px = m ? +m[1] / 100 : 0.5, py = m ? +m[2] / 100 : 0.5
  return [(1 - dw) * px, (1 - dh) * py, dw, dh]
}

export default function HeroFalls({ paused = false }) {
  const ref = useRef(null)
  const pausedRef = useRef(paused)
  const kickRef = useRef(null)

  // the Hero's one IntersectionObserver decides when the hero is off
  // screen; the draw loop stops while paused and restarts on return
  useEffect(() => {
    pausedRef.current = paused
    if (!paused && kickRef.current) kickRef.current()
  }, [paused])

  useEffect(() => {
    const canvas = ref.current
    const host = canvas?.parentElement
    if (!canvas || !host) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false })
    if (!gl) return

    const sh = (type, src) => {
      const s = gl.createShader(type)
      gl.shaderSource(s, src); gl.compileShader(s)
      return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null
    }
    const vs = sh(gl.VERTEX_SHADER, VERT), fs = sh(gl.FRAGMENT_SHADER, FRAG)
    if (!vs || !fs) return
    const prog = gl.createProgram()
    gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return
    gl.useProgram(prog)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'p')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const U = (n) => gl.getUniformLocation(prog, n)

    const probe = document.createElement('span')
    probe.style.color = 'var(--cream)'
    host.appendChild(probe)
    const m = getComputedStyle(probe).color.match(/[\d.]+/g) || [0, 0, 0]
    probe.remove()
    gl.uniform3f(U('uMist'), m[0] / 255, m[1] / 255, m[2] / 255)
    const uRes = U('uRes'), uTime = U('uTime'), uCover = U('uCover')
    const still = host.querySelector('.hero__falls-img')

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      const w = Math.max(1, Math.round(host.clientWidth * dpr)), h = Math.max(1, Math.round(host.clientHeight * dpr))
      canvas.width = w; canvas.height = h
      gl.viewport(0, 0, w, h)
      gl.uniform2f(uRes, w, h)
    }
    const ro = new ResizeObserver(resize)
    ro.observe(host)
    resize()

    let raf = 0, lost = false, ready = false, dead = false, coverKey = '', tex = null, texSrc = ''
    const maxTex = Math.min(4096, gl.getParameter(gl.MAX_TEXTURE_SIZE))
    const t0 = performance.now()
    const frame = (now) => {
      raf = 0
      if (!ready || pausedRef.current || lost || document.hidden) return
      // keep the texture crop identical to the still's object-fit/position
      const key = `${host.clientWidth}x${host.clientHeight}|${still ? still.style.objectPosition : ''}`
      if (key !== coverKey) {
        coverKey = key
        gl.uniform4f(uCover, ...coverRect(host.clientWidth || 1, host.clientHeight || 1, PHOTO_W, PHOTO_H, still && still.style.objectPosition))
      }
      gl.uniform1f(uTime, (now - t0) / 1000)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      raf = requestAnimationFrame(frame)
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame) }
    kickRef.current = kick

    // Texture = the very file the <img> underneath picked from its srcset
    // (already in the cache). If the browser later swaps to a bigger file
    // (window resized), the still fires load again and we follow it.
    const loadTex = () => {
      const src = (still && still.currentSrc) || SRC_FALLBACK
      if (dead || lost || src === texSrc) return
      texSrc = src
      const img = new Image()
      img.onload = () => {
        if (dead || lost || src !== texSrc) return
        if (img.naturalWidth > maxTex || img.naturalHeight > maxTex) return   // GPU can't take it: the still stays
        const next = gl.createTexture()
        gl.bindTexture(gl.TEXTURE_2D, next)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
        if (tex) gl.deleteTexture(tex)
        tex = next
        ready = true
        host.dataset.falls = 'on'
        kick()
      }
      img.src = src
    }
    if (still) {
      still.addEventListener('load', loadTex)
      if (still.complete && still.currentSrc) loadTex()
    } else loadTex()

    const onVis = () => { if (!document.hidden) kick() }
    document.addEventListener('visibilitychange', onVis)
    const onLost = (e) => { e.preventDefault(); lost = true; delete host.dataset.falls }
    canvas.addEventListener('webglcontextlost', onLost)

    return () => {
      dead = true
      kickRef.current = null
      delete host.dataset.falls
      if (raf) cancelAnimationFrame(raf)
      ro.disconnect()
      if (still) still.removeEventListener('load', loadTex)
      document.removeEventListener('visibilitychange', onVis)
      canvas.removeEventListener('webglcontextlost', onLost)
    }
  }, [])

  return (
    <>
      <picture>
        {/* sizes here is only the first guess (stacked, the photo is drawn about
            2x the screen width); the Hero then sets the exact drawn width */}
        <source media={PHONE} srcSet={srcSet('webp', 1920)} sizes="200vw" type="image/webp" />
        <source media={PHONE} srcSet={srcSet('jpg', 1920)} sizes="200vw" />
        <source srcSet={srcSet('webp')} sizes="100vw" type="image/webp" />
        <img src={SRC_FALLBACK} srcSet={srcSet('jpg')} sizes="100vw" alt="" className="hero__falls-img" width="1920" height="1162" decoding="async" />
      </picture>
      <canvas ref={ref} className="hero__falls" aria-hidden="true" />
    </>
  )
}
