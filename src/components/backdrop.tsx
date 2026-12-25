"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const VERTEX = `
attribute vec2 uv; uniform sampler2D map; uniform vec2 offset; uniform float aspect, rise, yaw, tilt, zoom;
varying float h; varying vec2 at;
void main() {
  h = texture2D(map, uv).r; at = uv;
  vec3 p = vec3((uv.x - .5) * 1.9, (h - .05) * .52 * rise, (uv.y - .5) * 2.3);
  float c = cos(yaw), s = sin(yaw); p = vec3(p.x * c + p.z * s, p.y, p.z * c - p.x * s);
  c = cos(tilt); s = sin(tilt); p = vec3(p.x, p.y * c - p.z * s, p.y * s + p.z * c);
  float w = 3.6 - p.z;
  gl_Position = vec4(p.x * zoom / aspect + offset.x * w, p.y * zoom + offset.y * w, ((w - 1.) / 6. * 2. - 1.) * w, w);
}`;
const FRAGMENT = `
precision mediump float; uniform float scan, gain, veil, height; varying float h; varying vec2 at;
void main() {
  float edge = smoothstep(0., .16, at.x) * smoothstep(1., .84, at.x) * smoothstep(0., .08, at.y) * smoothstep(1., .8, at.y);
  float lit = smoothstep(.06, .8, h);
  float d = scan - at.y;
  float line = exp(-d * d * 2600.), tail = d > 0. ? exp(-d * 7.) : 0.;
  vec3 c = mix(vec3(.13, .145, .2), vec3(.93, .94, .97), lit * lit * .9 + lit * .1);
  c = mix(c, vec3(.545, .36, .965), tail * .5 * lit);
  c = mix(c, vec3(.34, .54, 1.), min(1., line + tail * tail * .55));
  float a = edge * gain * mix(1., smoothstep(.1, .56, gl_FragCoord.y / height), veil);
  gl_FragColor = vec4(c * a, a);
}`;

type View = { yaw: number; tilt: number; zoom: number; x: number; y: number; gain: number; veil: number };
const keys = ["yaw", "tilt", "zoom", "x", "y", "gain", "veil"] as const;

/** Where the camera stands. It starts beside the heading, then moves in over the terrain and dims behind the text. */
function camera(home: boolean, small: boolean, down: number, along: number): View {
  const top: View = home
    ? { yaw: -0.3, tilt: 0.92, zoom: 1, x: small ? 0.02 : 0.27, y: small ? 0.36 : 0.2, gain: 1, veil: 1 }
    : { yaw: 0.5, tilt: 0.74, zoom: small ? 1.05 : 1.12, x: small ? 0.25 : 0.5, y: small ? 0.5 : 0.3, gain: small ? 0.42 : 0.7, veil: 1 };
  const inside: View = { yaw: home ? along * 0.45 - 0.1 : 0.3 - along * 0.6, tilt: 1.02 - along * 0.3, zoom: small ? 1.7 : 2.1, x: 0, y: 0.05, gain: small ? 0.12 : 0.15, veil: 0 };
  const s = down * down * (3 - 2 * down);
  return Object.fromEntries(keys.map((k) => [k, top[k] + (inside[k] - top[k]) * s])) as View;
}

/** One 3D scene behind the whole site: the research illustration as terrain. Brighter tissue stands higher. */
export function Backdrop() {
  const canvas = useRef<HTMLCanvasElement>(null), home = useRef(true), wake = useRef(() => {});
  const path = usePathname();
  useEffect(() => { home.current = path === "/"; wake.current(); }, [path]);
  useEffect(() => {
    // Text and controls come first: the drawing starts when the browser is idle.
    let stop = () => {};
    const begin = () => { stop = compile(canvas.current, home, wake) ?? stop; };
    // Safari has no idle callback.
    const hasIdle = typeof window.requestIdleCallback === "function";
    const id = hasIdle ? window.requestIdleCallback(begin, { timeout: 2500 }) : Number(setTimeout(begin, 400));
    return () => { if (hasIdle) window.cancelIdleCallback(id); else clearTimeout(id); stop(); };
  }, []);
  return <div className="backdrop" aria-hidden="true"><canvas ref={canvas} /></div>;
}

type Home = { current: boolean };
type Wake = { current: () => void };
function compile(el: HTMLCanvasElement | null, home: Home, wake: Wake) {
  const gl = el?.getContext("webgl", { antialias: true, alpha: true, powerPreference: "low-power" });
  if (!el || !gl || gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS) < 1) return;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  // Asking about a program that is still compiling would freeze the page, so wait for it.
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  let stop = () => {}, timer = 0;
  const poll = () => {
    if (parallel && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) timer = window.setTimeout(poll, 40);
    else stop = run(el, gl, program, home, wake);
  };
  timer = window.setTimeout(poll, 40);
  return () => { window.clearTimeout(timer); stop(); };
}

function run(el: HTMLCanvasElement, gl: WebGLRenderingContext, program: WebGLProgram, home: Home, wake: Wake) {
  const narrow = window.matchMedia("(max-width: 899px)");
  const small = narrow.matches; // Fixes the mesh detail. The camera follows later size changes.
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rows = small ? 84 : 128, cols = small ? 110 : 190;
  gl.useProgram(program);
  const points = new Float32Array(rows * cols * 2), lines: number[] = [], faces: number[] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const i = r * cols + c;
    points.set([c / (cols - 1), r / (rows - 1)], i * 2);
    if (c < cols - 1) { lines.push(i, i + 1); if (r < rows - 1) faces.push(i, i + 1, i + cols, i + 1, i + cols + 1, i + cols); }
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
  const uv = gl.getAttribLocation(program, "uv"); gl.enableVertexAttribArray(uv); gl.vertexAttribPointer(uv, 2, gl.FLOAT, false, 0, 0);
  const lineBuffer = gl.createBuffer(), faceBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, lineBuffer); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(lines), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, faceBuffer); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(faces), gl.STATIC_DRAW);
  const u = Object.fromEntries(["offset", "aspect", "rise", "yaw", "tilt", "zoom", "scan", "gain", "veil", "height"].map((n) => [n, gl.getUniformLocation(program, n)]));
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  let frame = 0, began = 0, ready = false, last = 0, base = 1, now: View | null = null;
  const aim = { x: 0, y: 0 }, lean = { x: 0, y: 0 };
  const draw = (time: number) => {
    frame = 0;
    if (!ready || document.hidden) return;
    if (narrow.matches && time - last < 32) { frame = requestAnimationFrame(draw); return; }
    last = time; began ||= time;
    const t = (time - began) / 1000, rise = still ? 1 : 1 - Math.pow(1 - Math.min(1, t / 2.2), 4);
    const tall = window.innerHeight, length = Math.max(1, document.documentElement.scrollHeight - tall);
    const down = Math.min(1, window.scrollY / (tall * 0.9));
    const goal = camera(home.current, narrow.matches, down, still ? 0 : Math.min(1, window.scrollY / length));
    let moving = 0;
    now ??= goal;
    for (const k of keys) { const gap = goal[k] - now[k]; moving = Math.max(moving, Math.abs(gap)); now[k] += still ? gap : gap * 0.09; }
    lean.x += (aim.x - lean.x) * 0.045; lean.y += (aim.y - lean.y) * 0.045;
    moving = Math.max(moving, Math.abs(aim.x - lean.x), Math.abs(aim.y - lean.y));
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(u.rise!, rise);
    gl.uniform1f(u.yaw!, now.yaw + lean.x * 0.28 * (1 - down * 0.6) + (still ? 0 : Math.sin(t * 0.16) * 0.09 * (1 - down)));
    gl.uniform1f(u.tilt!, now.tilt + lean.y * 0.12);
    gl.uniform1f(u.zoom!, now.zoom * base); gl.uniform2f(u.offset!, now.x, now.y);
    gl.uniform1f(u.gain!, now.gain); gl.uniform1f(u.veil!, now.veil);
    gl.uniform1f(u.scan!, still ? 0.62 : ((t * 0.13 + 0.15) % 1.5) - 0.1);
    // Faces only hide what is behind them, so the page's own light shows through.
    gl.colorMask(false, false, false, false); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, faceBuffer); gl.drawElements(gl.TRIANGLES, faces.length, gl.UNSIGNED_SHORT, 0);
    gl.colorMask(true, true, true, true); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, lineBuffer); gl.drawElements(gl.LINES, lines.length, gl.UNSIGNED_SHORT, 0);
    // Below the heading the scene rests until someone scrolls or moves, which saves battery.
    if (!still && (down < 1 || moving > 0.002 || t < 2.3)) frame = requestAnimationFrame(draw);
  };
  const go = () => { if (!frame) frame = requestAnimationFrame(draw); };
  wake.current = go;
  const size = () => {
    const ratio = Math.min(window.devicePixelRatio, narrow.matches ? 1.5 : 1.75), w = el.clientWidth, h = el.clientHeight;
    el.width = w * ratio; el.height = h * ratio; gl.viewport(0, 0, el.width, el.height);
    gl.uniform1f(u.aspect!, w / h); gl.uniform1f(u.height!, el.height);
    base = w < 900 ? Math.min(2.2, 2.9 * (w / h) + 0.5) : 2.75;
    go();
  };
  const move = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; aim.x = (e.clientX / window.innerWidth) * 2 - 1; aim.y = (e.clientY / window.innerHeight) * 2 - 1; go(); };
  const resize = new ResizeObserver(size); resize.observe(el);
  window.addEventListener("scroll", go, { passive: true }); document.addEventListener("visibilitychange", go);
  if (!still) window.addEventListener("pointermove", move, { passive: true });

  const image = new Image();
  image.onload = () => {
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]] as const) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    ready = true; el.dataset.ready = "true"; go();
  };
  image.src = "/relief.webp";
  return () => { cancelAnimationFrame(frame); wake.current = () => {}; resize.disconnect(); window.removeEventListener("scroll", go); document.removeEventListener("visibilitychange", go); window.removeEventListener("pointermove", move); };
}
