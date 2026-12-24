import { useEffect, useRef } from 'react'

/* Flowing water (owner 2026-12-24: "the waterfall remains animated like a
   real waterfall", hero + closing section).

   Sits inside a <picture>, right after its <img>, and covers it exactly. A
   small hand-written WebGL layer reads the SAME photo the <img> picked
   (same file, same object-fit: cover crop) and paints ONLY the water:
   strands sliding down the fall, a little churn where it lands. Every
   other pixel is transparent, so the rest of the picture is the <img>
   itself. Kept light on purpose: it draws just the box around the fall
   (scissor), at 1x, about 30 times a second.

   The <img> underneath paints first and is the fallback: reduced motion,
   no WebGL, a failed texture or a lost context all leave the still photo.
   The canvas only fades in once it has a texture (data-water="on" on the
   <picture>). It stops drawing off screen and in a hidden tab.

   SHAPES: where the fall is in each crop, in photo uv (0..1, y down):
   line = top x, y → bottom x, y of the fall; half = half its width at the
   top and bottom; pool = x, y, radius of the splash. Change a photo and
   these must be re-measured. Picked by a piece of the file name. */
const FALLS = [
  { match: 'falls-phone', line: [0.585, 0.085, 0.36, 0.8], half: [0.06, 0.22], pool: [0.22, 0.79, 0.1] },
  { match: 'pool-v1', line: [0.49, -0.05, 0.44, 0.74], half: [0.1, 0.14], pool: [0.33, 0.72, 0.11] },
  { match: '', line: [0.815, 0.085, 0.735, 0.8], half: [0.03, 0.07], pool: [0.66, 0.79, 0.09] },   // the wide photo
]

const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D uTex;
uniform vec2 uRes;       // canvas px
uniform vec4 uCover;     // object-fit: cover: photo rect in box uv (x, y, w, h), y down
uniform float uTime;
uniform vec4 uLine;      // fall: top x, y, bottom x, y (photo uv)
uniform vec2 uHalf;      // half width at top, bottom (photo uv)
uniform vec3 uPool;      // splash x, y, radius (radius in photo heights)
uniform float uAspect;   // photo width / height

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x),
             mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y);
}
float fbm(vec2 p){
  float v = 0., a = .5;
  for (int i = 0; i < 4; i++){ v += a * noise(p); p *= 2.02; a *= .5; }
  return v;
}
void main(){
  vec2 c = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uRes;   // box uv, y down
  vec2 q = (c - uCover.xy) / uCover.zw;                            // photo uv
  vec3 base = texture2D(uTex, clamp(q, 0., 1.)).rgb;

  // how far down the fall (0 top, 1 bottom) and how far across it (-1..1)
  float v = (q.y - uLine.y) / (uLine.w - uLine.y);
  float u = (q.x - mix(uLine.x, uLine.z, v)) / mix(uHalf.x, uHalf.y, clamp(v, 0., 1.));
  float band = (1. - smoothstep(.75, 1.25, abs(u))) * smoothstep(-.04, .06, v) * (1. - smoothstep(.97, 1.1, v));
  vec2 pd = (q - uPool.xy) * vec2(uAspect, 1.) / uPool.z;
  float churn = 1. - smoothstep(0., 1., length(pd * vec2(1., 1.9)));
  if (band + churn < .002) { gl_FragColor = vec4(0.); return; }   // not water: leave the photo alone

  // only the bright, pale pixels inside the band are water
  float lum = dot(base, vec3(.299, .587, .114));
  float sat = max(base.r, max(base.g, base.b)) - min(base.r, min(base.g, base.b));
  float water = band * smoothstep(.36, .62, lum) * (1. - smoothstep(.2, .45, sat));

  // The photo is a long exposure: the water in it is smooth silk, so
  // shifting it alone shows almost nothing. The movement the eye reads is
  // painted in: thin strands and heavier curtains of light and shade that
  // travel down the fall, speeding up as they drop (g: gravity's sqrt).
  float t = uTime;
  float g = sqrt(max(v, 0.) + .04);
  float clumps  = fbm(vec2(u * 7. + 7., g * 10. - t * 5.));          // bodies of water dropping: top to bottom in about 2 s
  float strands = fbm(vec2(u * 16., g * 5. - t * 2.2));              // fine threads
  float beads   = fbm(vec2(u * 30. + 2., g * 26. - t * 9.));         // quick sparkle
  float flow = (clumps - .5) * .06 + (strands - .5) * .03;
  vec3 col = texture2D(uTex, clamp(q - (uLine.zw - uLine.xy) * flow * water, 0., 1.)).rgb;
  float shade = (clumps - .5) * .95 * (.55 + .9 * strands) + (strands - .5) * .35;
  col *= 1. + water * shade;
  col += water * (pow(clumps, 3.) * strands * .7 + pow(beads, 4.) * .45);   // light catching the falling water
  // churn where the fall meets the pool (bright foam only; the dark pool stays calm)
  float foam = churn * smoothstep(.2, .55, lum);
  float boil = fbm(vec2(pd.x * 4. - t * .7, pd.y * 4. + t * 1.2)) - .45;
  col *= 1. + foam * boil * .9;
  col += foam * max(boil, 0.) * .22;

  float a = clamp(max(water, foam) * 4., 0., 1.);                  // see-through wherever it is not water
  gl_FragColor = vec4(clamp(col, 0., 1.) * a, a);
}`

/* object-fit: cover: where the photo sits inside a w×h box, as box
   fractions, for an object-position like "88% 0%" */
function coverRect(w, h, iw, ih, pos) {
  const s = Math.max(w / iw, h / ih)
  const dw = (iw * s) / w, dh = (ih * s) / h
  const m = (pos || '').match(/(-?[\d.]+)%\s+(-?[\d.]+)%/)
  const px = m ? +m[1] / 100 : 0.5, py = m ? +m[2] / 100 : 0.5
  return [(1 - dw) * px, (1 - dh) * py, dw, dh]
}

/* Everything WebGL. Returns its own clean-up, or nothing if it can't run. */
function setup(canvas) {
  const host = canvas.parentElement
  const still = host.querySelector('img')
  if (!still || !window.IntersectionObserver || !window.ResizeObserver) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' })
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
  const uRes = U('uRes'), uTime = U('uTime'), uCover = U('uCover')

  let raf = 0, lost = false, ready = false, dead = false, seen = false
  let tex = null, texSrc = '', iw = 1, ih = 1, coverKey = '', shape = null, last = 0
  gl.clearColor(0, 0, 0, 0)
  const maxTex = Math.min(4096, gl.getParameter(gl.MAX_TEXTURE_SIZE))
  const t0 = performance.now()

  const resize = () => {
    const dpr = 1   // the water is soft by nature; the sharp photo around it is the <img>
    const w = Math.max(1, Math.round(host.clientWidth * dpr)), h = Math.max(1, Math.round(host.clientHeight * dpr))
    if (canvas.width === w && canvas.height === h) return
    canvas.width = w; canvas.height = h
    gl.viewport(0, 0, w, h)
    gl.uniform2f(uRes, w, h)
    coverKey = ''
    kick()
  }
  const frame = (now) => {
    raf = 0
    if (!ready || !seen || lost || document.hidden) return
    // keep the crop identical to the still's object-fit / object-position
    const pos = getComputedStyle(still).objectPosition
    const key = `${host.clientWidth}x${host.clientHeight}|${pos}|${texSrc}`
    if (key !== coverKey) {
      coverKey = key
      const cv = coverRect(host.clientWidth || 1, host.clientHeight || 1, iw, ih, pos)
      gl.uniform4f(uCover, ...cv)
      // draw only the box around the fall and its splash
      const [ax, ay, bx, by] = shape.line, [ht, hb] = shape.half, [px, py, pr] = shape.pool, k = ih / iw
      const x0 = Math.min(ax - ht * 1.3, bx - hb * 1.3, px - pr * k), x1 = Math.max(ax + ht * 1.3, bx + hb * 1.3, px + pr * k)
      const y0 = ay - (by - ay) * 0.05, y1 = Math.max(by + (by - ay) * 0.11, py + pr / 1.9)
      const W = canvas.width, H = canvas.height
      const L = Math.max(0, Math.floor((cv[0] + x0 * cv[2]) * W)), R = Math.min(W, Math.ceil((cv[0] + x1 * cv[2]) * W))
      const T = Math.max(0, Math.floor((cv[1] + y0 * cv[3]) * H)), B = Math.min(H, Math.ceil((cv[1] + y1 * cv[3]) * H))
      gl.disable(gl.SCISSOR_TEST)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.enable(gl.SCISSOR_TEST)
      gl.scissor(L, H - B, Math.max(0, R - L), Math.max(0, B - T))
      last = 0
    }
    if (now - last >= 30) {                                      // about 30 frames a second is plenty for water
      last = now
      gl.uniform1f(uTime, ((now - t0) / 1000) % 3600)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
    raf = requestAnimationFrame(frame)
  }
  function kick() { if (!raf && !dead) raf = requestAnimationFrame(frame) }

  const ro = new ResizeObserver(resize)
  ro.observe(host)
  resize()
  const io = new IntersectionObserver(([en]) => { seen = en.isIntersecting; if (seen) { loadTex(); kick() } }, { rootMargin: '160px' })
  io.observe(host)

  // Texture = the very file the <img> picked from its sources (already
  // in the cache). If the browser later swaps to another file (window
  // resized, phone crop ↔ wide photo), the still fires load and we follow.
  function loadTex() {
    const src = still.currentSrc
    if (dead || lost || !seen || !still.complete || !src || src === texSrc) return
    texSrc = src
    const put = (img, w, h) => {
      if (dead || lost || src !== texSrc) return
      if (w > maxTex || h > maxTex) return   // GPU can't take it: the still stays
      const next = gl.createTexture()
      gl.bindTexture(gl.TEXTURE_2D, next)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      if (tex) gl.deleteTexture(tex)
      tex = next
      iw = w; ih = h
      shape = FALLS.find((f) => src.includes(f.match))
      gl.uniform4f(U('uLine'), ...shape.line)
      gl.uniform2f(U('uHalf'), ...shape.half)
      gl.uniform3f(U('uPool'), ...shape.pool)
      gl.uniform1f(U('uAspect'), iw / ih)
      coverKey = ''
      ready = true
      host.dataset.water = 'on'
      kick()
    }
    const viaImg = () => {
      const img = new Image()
      img.onload = () => put(img, img.naturalWidth, img.naturalHeight)
      img.src = src
    }
    // decode away from the page's main work where the browser can
    if (window.createImageBitmap && window.fetch) {
      fetch(src).then((r) => (r.ok ? r.blob() : Promise.reject())).then((bl) => createImageBitmap(bl))
        .then((bm) => put(bm, bm.width, bm.height)).catch(viaImg)
    } else viaImg()
  }
  still.addEventListener('load', loadTex)

  const onVis = () => { if (!document.hidden) kick() }
  document.addEventListener('visibilitychange', onVis)
  const onLost = (e) => { e.preventDefault(); lost = true; delete host.dataset.water }
  canvas.addEventListener('webglcontextlost', onLost)

  return () => {
    dead = true
    delete host.dataset.water
    if (raf) cancelAnimationFrame(raf)
    ro.disconnect(); io.disconnect()
    still.removeEventListener('load', loadTex)
    document.removeEventListener('visibilitychange', onVis)
    canvas.removeEventListener('webglcontextlost', onLost)
  }
}

export default function Water() {
  const ref = useRef(null)

  /* Starts only once the page has loaded and the browser is idle, so it
     never competes with the page's first paint. */
  useEffect(() => {
    const canvas = ref.current
    let stop = null, gone = false, idle = 0
    const go = () => { if (!gone) stop = setup(canvas) }
    const start = () => { idle = window.requestIdleCallback ? window.requestIdleCallback(go, { timeout: 3000 }) : window.setTimeout(go, 800) }
    if (document.readyState === 'complete') start()
    else window.addEventListener('load', start, { once: true })
    return () => {
      gone = true
      window.removeEventListener('load', start)
      if (idle) (window.cancelIdleCallback || window.clearTimeout)(idle)
      if (stop) stop()
    }
  }, [])

  return <canvas ref={ref} className="h-water" aria-hidden="true" />
}
