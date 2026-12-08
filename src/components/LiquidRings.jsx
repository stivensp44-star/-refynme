import { useEffect, useRef } from 'react'

/* Liquid distortion (2026-12-08) — a small hand-written WebGL layer that
   redraws the Mission section's gold rings as if they sat under water:
   a slow ambient swell, plus ripples that follow the pointer and fade.
   Decorative only (aria-hidden). Text sits ABOVE this layer and is never
   distorted. Colour comes from the --gold design token (no inline hex).
   Fallback = the existing static CSS circles: reduced motion, no WebGL,
   or a lost context all leave them in place. Pauses when off screen. */

const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'

const FRAG = `
precision mediump float;
uniform vec2 uRes;      // canvas size in px
uniform float uTime;
uniform vec2 uPtr;      // pointer in px (canvas space)
uniform float uForce;   // 0..1 pointer ripple strength
uniform vec3 uGold;
uniform float uDpr;

float ring(float d, float r, float w){
  return (1. - smoothstep(0., w, abs(d - r)));
}
void main(){
  vec2 px = gl_FragCoord.xy;
  vec2 c = uRes * .5;
  vec2 q = px - c;
  float t = uTime;

  // ambient swell — two slow crossing waves
  vec2 warp = vec2(
    sin(q.y * .011 / uDpr + t * .55) + sin((q.x + q.y) * .007 / uDpr - t * .4),
    cos(q.x * .010 / uDpr - t * .5) + sin((q.x - q.y) * .006 / uDpr + t * .35)
  ) * 9. * uDpr;

  // pointer ripple — expanding rings that fade with distance
  vec2 dp = px - uPtr;
  float dist = length(dp);
  float rip = sin(dist * .045 / uDpr - t * 5.) * exp(-dist * .0045 / uDpr) * uForce;
  warp += normalize(dp + .0001) * rip * 26. * uDpr;

  float d = length(q + warp);
  float w = 1.6 * uDpr;
  float a = 0.;
  a += ring(d, 240. * uDpr, w) * .30;
  a += ring(d, 360. * uDpr, w) * .24;
  a += ring(d, 500. * uDpr, w) * .16;
  a += ring(d, 120. * uDpr, w) * .14;
  // soft liquid sheen where the surface bends most
  a += smoothstep(.55, 1., abs(rip)) * .10;
  a += (length(warp) / (40. * uDpr)) * .035;

  gl_FragColor = vec4(uGold * a, a);
}`

export default function LiquidRings() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const host = canvas?.parentElement
    if (!canvas || !host) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true })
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
    const uRes = U('uRes'), uTime = U('uTime'), uPtr = U('uPtr'), uForce = U('uForce'), uGold = U('uGold'), uDpr = U('uDpr')

    // --gold token → rgb (resolved by the browser, so no colour lives here)
    const probe = document.createElement('span')
    probe.style.color = 'var(--gold)'
    host.appendChild(probe)
    const m = getComputedStyle(probe).color.match(/[\d.]+/g) || [0, 0, 0]
    probe.remove()
    gl.uniform3f(uGold, m[0] / 255, m[1] / 255, m[2] / 255)

    let dpr = 1, w = 0, h = 0
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = Math.round(host.clientWidth * dpr); h = Math.round(host.clientHeight * dpr)
      canvas.width = w; canvas.height = h
      gl.viewport(0, 0, w, h)
      gl.uniform2f(uRes, w, h); gl.uniform1f(uDpr, dpr)
    }
    const ro = new ResizeObserver(resize)
    ro.observe(host)
    resize()

    let ptr = [w / 2, h / 2], target = 0, force = 0, raf = 0, visible = false, lost = false
    const onMove = (e) => {
      const r = canvas.getBoundingClientRect()
      ptr = [(e.clientX - r.left) * dpr, (r.height - (e.clientY - r.top)) * dpr]
      target = 1
    }
    const onLeave = () => { target = 0 }
    host.addEventListener('pointermove', onMove)
    host.addEventListener('pointerleave', onLeave)

    const t0 = performance.now()
    const frame = (now) => {
      raf = 0
      if (!visible || lost || document.hidden) return
      force += (target - force) * 0.06
      target *= 0.985                       // ripple eases back to calm
      gl.uniform1f(uTime, (now - t0) / 1000)
      gl.uniform2f(uPtr, ptr[0], ptr[1])
      gl.uniform1f(uForce, force)
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      raf = requestAnimationFrame(frame)
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame) }
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) kick() })
    io.observe(host)
    const onVis = () => { if (!document.hidden) kick() }
    document.addEventListener('visibilitychange', onVis)
    const onLost = (e) => { e.preventDefault(); lost = true; delete host.dataset.liquid }
    canvas.addEventListener('webglcontextlost', onLost)

    // data attribute, not a class: React rewrites className on this section
    host.dataset.liquid = 'on'              // hides the static CSS circles
    return () => {
      delete host.dataset.liquid
      if (raf) cancelAnimationFrame(raf)
      io.disconnect(); ro.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      host.removeEventListener('pointermove', onMove)
      host.removeEventListener('pointerleave', onLeave)
      canvas.removeEventListener('webglcontextlost', onLost)
    }
  }, [])

  return <canvas ref={ref} className="mission__liquid" aria-hidden="true" />
}
