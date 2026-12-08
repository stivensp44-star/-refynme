import { useEffect, useRef } from 'react'

/* Hero waterfall (2026-12-08, v2 — real photograph).
   A real waterfall photo fills the monogram card; a small hand-written
   WebGL layer makes the water in that photo flow and sends mist drifting
   out of the pool, past the card edges and over the page.

   PHOTO: Seljalandsfoss, Iceland — Robert Lukeman / Unsplash, CC0 public
   domain (via Wikimedia Commons "Idyllic landscape with a waterfall
   (Unsplash).jpg"). Original kept in assets-source/. Checked for brand
   marks (Absolute Rule 18): none.

   The <img> underneath is the fallback AND what paints first: reduced
   motion, no WebGL, a failed texture or a lost context all leave the
   still photo in place. The canvas is larger than the card (see
   .hero__falls in App.css) so the mist can spill outside it.
   Decorative (aria-hidden). Pauses when off screen. Mist and scrim
   colours come from the --cream / --espresso-dark tokens. */

const SRC_WEBP = '/images/hero/waterfall-v1.webp'
const SRC_JPG = '/images/hero/waterfall-v1.jpg'

/* canvas overhang beyond the card, as fractions of the card's size —
   MUST match the negative insets on .hero__falls in App.css */
const PAD = { top: 0.08, right: 0.3, bottom: 0.34, left: 0.3 }

const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'

const FRAG = `
precision mediump float;
uniform sampler2D uTex;
uniform vec2 uRes;       // canvas px
uniform vec4 uCard;      // card rect inside the canvas, in 0..1 (x0,y0,x1,y1), y down
uniform float uRadius;   // card corner radius in canvas px
uniform float uTime;
uniform vec3 uMist;      // cream
uniform vec3 uDark;      // espresso-dark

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
  vec2 c = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uRes;   // canvas uv, y down
  vec2 q = (c - uCard.xy) / (uCard.zw - uCard.xy);                // card uv (0..1 inside)
  float t = uTime;

  // ── rounded card mask ──
  vec2 sizePx = (uCard.zw - uCard.xy) * uRes;
  vec2 dpx = abs(q - .5) * sizePx - (sizePx * .5 - uRadius);
  float sd = length(max(dpx, 0.)) + min(max(dpx.x, dpx.y), 0.) - uRadius;
  float inside = 1. - smoothstep(-1., 1., sd);

  // ── the photograph, with the water made to flow ──
  // the fall runs along a slightly slanted line in this crop
  float fallX = .876 - (q.y - .09) * .246;
  float band = (1. - smoothstep(.05, .17, abs(q.x - fallX))) * smoothstep(.02, .12, q.y) * (1. - smoothstep(.8, .93, q.y));
  vec3 base = texture2D(uTex, clamp(q, 0., 1.)).rgb;
  float lum = dot(base, vec3(.299, .587, .114));
  float sat = max(base.r, max(base.g, base.b)) - min(base.r, min(base.g, base.b));
  float water = band * smoothstep(.42, .7, lum) * (1. - smoothstep(.12, .34, sat));

  // strands sliding down the fall: sample the photo a little upstream,
  // by an amount that streams downward over time
  vec2 along = normalize(vec2(-.246, 1.));
  float s1 = fbm(vec2((q.x - fallX) * 46., q.y * 7. - t * 1.7));
  float s2 = fbm(vec2((q.x - fallX) * 110. + 3., q.y * 13. - t * 2.6));
  float flow = (s1 - .5) * .030 + (s2 - .5) * .012;
  vec3 col = texture2D(uTex, clamp(q - along * flow * water, 0., 1.)).rgb;
  // light catching the moving strands
  col += water * (pow(s2, 3.) * .34 - .05);
  // churn where the fall meets the pool
  vec2 pool = vec2(.69, .80);
  float churn = (1. - smoothstep(0., .2, length((q - pool) * vec2(1., 1.9))));
  col += churn * (fbm(vec2(q.x * 20. - t * .5, q.y * 20. + t * .9)) - .45) * .2;

  // a soft dark pocket behind the gold mark so it stays readable
  float dc = length((q - vec2(.5, .5)) * vec2(1., sizePx.y / sizePx.x));
  col = mix(col, uDark, (1. - smoothstep(.06, .42, dc)) * .72);
  // and a little weight at the foot for the credential line
  col = mix(col, uDark, smoothstep(.78, 1., q.y) * .45);

  // ── mist: rises from the pool, drifts down-left, spills off the card ──
  vec2 d = q - pool;
  float plume = exp(-(d.x * d.x * 2.6 + (d.y - .16) * (d.y - .16) * 4.2));
  float wisps = fbm(vec2(q.x * 2.6 + t * .06, q.y * 2.2 - t * .10)) * fbm(vec2(q.x * 5.5 - t * .11, q.y * 4.6 + t * .05) + 4.);
  float spray = exp(-dot(d, d) * 16.) * (.55 + .45 * fbm(vec2(q.x * 9. - t * .4, q.y * 9. - t * .7)));
  float mist = clamp(plume * wisps * 2.7 + spray * .55, 0., 1.);
  // fade the mist out before the canvas edge so it never shows a seam
  vec2 e = min(c, 1. - c);
  mist *= smoothstep(0., .14, e.x) * smoothstep(0., .12, e.y);
  float mIn = mist * .62;      // over the photo
  float mOut = mist * .5;      // over the page

  vec3 inCol = mix(col, uMist, mIn);
  float a = mix(mOut, 1., inside);
  vec3 rgb = mix(uMist, inCol, inside);
  gl_FragColor = vec4(rgb * a, a);     // premultiplied
}`

export default function HeroFalls() {
  const ref = useRef(null)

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
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    const U = (n) => gl.getUniformLocation(prog, n)

    const token = (name, u) => {
      const probe = document.createElement('span')
      probe.style.color = `var(${name})`
      host.appendChild(probe)
      const m = getComputedStyle(probe).color.match(/[\d.]+/g) || [0, 0, 0]
      probe.remove()
      gl.uniform3f(U(u), m[0] / 255, m[1] / 255, m[2] / 255)
    }
    token('--cream', 'uMist'); token('--espresso-dark', 'uDark')
    const uRes = U('uRes'), uTime = U('uTime'), uCard = U('uCard'), uRadius = U('uRadius')
    const W = 1 + PAD.left + PAD.right, H = 1 + PAD.top + PAD.bottom
    gl.uniform4f(uCard, PAD.left / W, PAD.top / H, (PAD.left + 1) / W, (PAD.top + 1) / H)

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      const w = Math.max(1, Math.round(host.clientWidth * W * dpr)), h = Math.max(1, Math.round(host.clientHeight * H * dpr))
      canvas.width = w; canvas.height = h
      gl.viewport(0, 0, w, h)
      gl.uniform2f(uRes, w, h)
      gl.uniform1f(uRadius, 8 * dpr)
    }
    const ro = new ResizeObserver(resize)
    ro.observe(host)
    resize()

    let raf = 0, visible = false, lost = false, ready = false, dead = false
    const t0 = performance.now()
    const frame = (now) => {
      raf = 0
      if (!ready || !visible || lost || document.hidden) return
      gl.uniform1f(uTime, (now - t0) / 1000)
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      raf = requestAnimationFrame(frame)
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame) }

    // same file the <img> underneath uses, so it is already in the cache
    const img = new Image()
    img.onload = () => {
      if (dead) return
      const tex = gl.createTexture()
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      ready = true
      host.dataset.falls = 'on'
      kick()
    }
    const still = host.querySelector('.hero__falls-img')
    img.src = (still && still.currentSrc) || SRC_JPG

    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) kick() }, { rootMargin: '120px' })
    io.observe(host)
    const onVis = () => { if (!document.hidden) kick() }
    document.addEventListener('visibilitychange', onVis)
    const onLost = (e) => { e.preventDefault(); lost = true; delete host.dataset.falls }
    canvas.addEventListener('webglcontextlost', onLost)

    return () => {
      dead = true
      delete host.dataset.falls
      if (raf) cancelAnimationFrame(raf)
      io.disconnect(); ro.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      canvas.removeEventListener('webglcontextlost', onLost)
    }
  }, [])

  return (
    <>
      <picture>
        <source srcSet={SRC_WEBP} type="image/webp" />
        <img src={SRC_JPG} alt="" className="hero__falls-img" width="960" height="1280" decoding="async" />
      </picture>
      <canvas ref={ref} className="hero__falls" aria-hidden="true" />
    </>
  )
}
