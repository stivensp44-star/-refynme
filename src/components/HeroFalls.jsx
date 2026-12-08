import { useEffect, useRef } from 'react'

/* Hero waterfall (2026-12-08) — a hand-written WebGL "liquid gold"
   waterfall that fills the monogram card behind the exploded R mark.
   Falling strands, a bright lip at the top, mist rising from the pool.
   Brand tokens only: colours are read from --espresso-dark, --gold and
   --cream at runtime (no colour values live in this file).
   The centre is kept darker so the gold mark stays readable.
   Decorative (aria-hidden). Fallback = the plain espresso card: reduced
   motion, no WebGL, or a lost context. Pauses when off screen. */

const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'

const FRAG = `
precision mediump float;
uniform vec2 uRes;
uniform float uTime;
uniform vec3 uDark;
uniform vec3 uGold;
uniform vec3 uCream;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x),
             mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y);
}
float fbm(vec2 p){
  float v = 0., a = .5;
  for (int i = 0; i < 4; i++){ v += a * noise(p); p *= 2.03; a *= .5; }
  return v;
}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;          // 0..1, y up
  float t = uTime;
  float y = 1. - uv.y;                       // 0 at the top of the fall

  // the fall narrows slightly at the lip and spreads toward the pool
  float half_w = mix(.30, .44, smoothstep(0., 1., y));
  float edge = smoothstep(half_w, half_w - .16, abs(uv.x - .5));

  // water speeds up as it drops
  float drop = y * (1. + y * .6);
  // long vertical strands at two scales, sliding downward
  float s1 = fbm(vec2(uv.x * 26., drop * 3.2 - t * 1.25));
  float s2 = fbm(vec2(uv.x * 58. + 7., drop * 5.5 - t * 1.9));
  float strands = pow(s1, 2.2) * .9 + pow(s2, 3.) * .7;
  // slow curtains of thicker and thinner flow
  float curtain = .55 + .45 * fbm(vec2(uv.x * 5., t * .12));
  float water = strands * curtain * edge;

  // bright lip where the water breaks over the top
  float lip = smoothstep(.12, 0., y) * edge * (.6 + .4 * noise(vec2(uv.x * 30., t * 2.)));
  // mist boiling up from the pool
  float mist = smoothstep(.62, 1., y) * fbm(vec2(uv.x * 4. + t * .08, y * 3. + t * .35));
  mist *= smoothstep(.5, .1, abs(uv.x - .5) - .1);
  // rock walls catch a faint glow near the water
  float wall = (1. - edge) * smoothstep(.5, .25, abs(uv.x - .5)) * .12 * fbm(vec2(uv.x * 9., y * 14.));

  // keep the middle calm and dark so the gold mark reads
  float d = length((uv - vec2(.5, .5)) * vec2(1., uRes.y / uRes.x));
  float calm = mix(.32, 1., smoothstep(.16, .46, d));

  float g = (water * .85 + wall) * calm + lip * .55;
  vec3 col = uDark;
  col = mix(col, uGold, clamp(g, 0., 1.) * .62);
  col = mix(col, uCream, clamp(pow(water, 3.) * 1.6 * calm + mist * .22 + lip * .12, 0., 1.) * .55);
  // gentle vignette into the card edge
  col = mix(col, uDark, smoothstep(.35, .75, d) * .35);
  gl_FragColor = vec4(col, 1.);
}`

export default function HeroFalls() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const host = canvas?.parentElement
    if (!canvas || !host) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false })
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

    // design tokens → rgb, resolved by the browser
    const token = (name, u) => {
      const probe = document.createElement('span')
      probe.style.color = `var(${name})`
      host.appendChild(probe)
      const m = getComputedStyle(probe).color.match(/[\d.]+/g) || [0, 0, 0]
      probe.remove()
      gl.uniform3f(U(u), m[0] / 255, m[1] / 255, m[2] / 255)
    }
    token('--espresso-dark', 'uDark'); token('--gold', 'uGold'); token('--cream', 'uCream')
    const uRes = U('uRes'), uTime = U('uTime')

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

    let raf = 0, visible = false, lost = false
    const t0 = performance.now()
    const frame = (now) => {
      raf = 0
      if (!visible || lost || document.hidden) return
      gl.uniform1f(uTime, (now - t0) / 1000)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      raf = requestAnimationFrame(frame)
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame) }
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) kick() })
    io.observe(host)
    const onVis = () => { if (!document.hidden) kick() }
    document.addEventListener('visibilitychange', onVis)
    const onLost = (e) => { e.preventDefault(); lost = true; delete host.dataset.falls }
    canvas.addEventListener('webglcontextlost', onLost)

    host.dataset.falls = 'on'
    return () => {
      delete host.dataset.falls
      if (raf) cancelAnimationFrame(raf)
      io.disconnect(); ro.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      canvas.removeEventListener('webglcontextlost', onLost)
    }
  }, [])

  return <canvas ref={ref} className="hero__falls" aria-hidden="true" />
}
