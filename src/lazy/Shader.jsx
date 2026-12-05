import { useEffect, useRef } from 'react'
import { useMotion } from '../extras.jsx'

/* ---------- shader background: grainy flowing gradient, bends around the cursor ---------- */
const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'
const FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 u_res; uniform float u_t; uniform vec2 u_m; uniform vec3 u_a; uniform vec3 u_b; uniform vec3 u_c;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){
  vec2 uv=gl_FragCoord.xy/u_res; float asp=u_res.x/u_res.y;
  vec2 p=vec2(uv.x*asp,uv.y), m=vec2(u_m.x*asp,u_m.y);
  vec2 d=p-m; float r=length(d);
  p+=normalize(d+1e-4)*exp(-r*r*9.)*.14;
  float t=u_t*.12;
  vec2 q=p*1.6;
  q+=vec2(sin(q.y*1.7+t*2.),cos(q.x*1.3-t*1.6))*.5;
  float v=(sin(q.x*2.2+t)*.5+.5 + sin(q.y*2.7-t*1.3+q.x)*.5+.5)*.5;
  vec3 col=mix(u_a,u_b,smoothstep(.15,.85,v));
  col=mix(col,u_c,smoothstep(.55,1.,v)*.6);
  col+=(hash(gl_FragCoord.xy+fract(u_t))-.5)*.035;
  gl_FragColor=vec4(col,1.);
}`
export default function ShaderBackground() {
  const ref = useRef(null)
  const motionOn = useMotion()
  useEffect(() => {
    const cv = ref.current, hero = cv.parentElement
    const gl = cv.getContext('webgl', { antialias: false, alpha: false })
    if (!gl) return
    const still = !motionOn
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s }
    const pr = gl.createProgram()
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const U = (n) => gl.getUniformLocation(pr, n)
    const uRes = U('u_res'), uT = U('u_t'), uM = U('u_m'), uA = U('u_a'), uB = U('u_b'), uC = U('u_c')
    const pal = { dark: [[0.039, 0.039, 0.039], [0.09, 0.09, 0.1], [0.17, 0.17, 0.19]], light: [[0.98, 0.98, 0.98], [0.925, 0.925, 0.94], [0.85, 0.85, 0.88]] }
    const setPal = () => { const p = pal[document.documentElement.dataset.theme === 'light' ? 'light' : 'dark']; gl.uniform3fv(uA, p[0]); gl.uniform3fv(uB, p[1]); gl.uniform3fv(uC, p[2]) }
    const m = { x: 0.5, y: 0.5 }, tm = { x: 0.5, y: 0.5 }, t0 = performance.now()
    let on = false, raf = 0, last = 0
    const size = () => {
      const d = Math.min(devicePixelRatio || 1, 1) * Math.min(1, 1100 / Math.max(cv.clientWidth, 1))
      cv.width = cv.clientWidth * d; cv.height = cv.clientHeight * d
      gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(uRes, cv.width, cv.height)
      if (still) frame(t0 + 8000)
    }
    const frame = (now) => {
      m.x += (tm.x - m.x) * 0.06; m.y += (tm.y - m.y) * 0.06
      gl.uniform1f(uT, (now - t0) / 1000); gl.uniform2f(uM, m.x, m.y); gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    const loop = (now) => { raf = requestAnimationFrame(loop); if (!on || now - last < 33) return; last = now; frame(now) }
    const move = (e) => { const r = cv.getBoundingClientRect(); tm.x = (e.clientX - r.left) / r.width; tm.y = 1 - (e.clientY - r.top) / r.height }
    const mo = new MutationObserver(() => { setPal(); if (still) frame(t0 + 8000) })
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    const io = new IntersectionObserver((e) => {
      on = e[0].intersectionRatio > 0.05
      if (on && !raf && !still) raf = requestAnimationFrame(loop)
      if (!on && raf) { cancelAnimationFrame(raf); raf = 0 }
    }, { threshold: [0, 0.05, 0.2] }); io.observe(hero)
    setPal()
    const ro = new ResizeObserver(size); ro.observe(cv)
    if (!still) hero.addEventListener('pointermove', move)
    return () => { cancelAnimationFrame(raf); mo.disconnect(); io.disconnect(); ro.disconnect(); hero.removeEventListener('pointermove', move) }
  }, [motionOn])
  return <canvas ref={ref} data-glisse-backdrop="" aria-hidden="true" className="absolute inset-0 size-full" />
}
