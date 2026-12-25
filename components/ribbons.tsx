"use client";
import { useEffect, useRef } from "react";

/* Adapted from Ribbon Field in ThreeUI Community, https://github.com/MengTo/threeui
   MIT License. Copyright (c) 2026 Meng To. Recoloured, made transparent, and it now comes to rest. */
const vertex = `attribute vec2 position; void main() { gl_Position = vec4(position, 0.0, 1.0); }`;
const fragment = `
precision highp float;
uniform vec2 resolution; uniform float time; uniform float cell; uniform float pointer;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float ribbon(vec2 uv, float offset, float width, float phase) {
  float y = 0.5 + 0.20 * sin(uv.x * 2.15 + phase) + 0.045 * sin(uv.x * 7.0 - phase * 0.7);
  float d = uv.y - y - offset;
  return exp(-(d * d) / width);
}
void main() {
  vec2 uv = gl_FragCoord.xy / resolution;
  float t = time * 0.22, drift = (pointer - 0.5) * 0.3;
  float r1 = ribbon(vec2(uv.x + drift, uv.y), 0.03, 0.0065, t + 0.9);
  float r2 = ribbon(vec2(uv.x - drift * 0.7, uv.y), -0.23, 0.0085, t + 3.25);
  float r3 = ribbon(vec2(uv.x + drift * 0.4, uv.y), 0.25, 0.014, t + 1.85);
  vec3 ivory = vec3(1.0, 0.93, 0.80), gold = vec3(0.91, 0.70, 0.38), bronze = vec3(0.62, 0.38, 0.16);
  float glow = r1 + r2 + r3 * 0.6;
  vec3 colour = (ivory * r1 + gold * r2 + bronze * r3 * 0.6) / max(glow, 0.001);
  vec2 grid = fract(gl_FragCoord.xy / cell) - 0.5;
  float dots = smoothstep(0.34, 0.16, length(grid)) * (0.5 + 0.5 * hash(floor(gl_FragCoord.xy / cell)));
  dots *= 0.74 + 0.26 * sin((uv.x + uv.y) * 38.0 + time * 1.3);
  float edges = smoothstep(0.34, 0.74, uv.x) * smoothstep(0.0, 0.18, uv.y) * smoothstep(1.0, 0.86, uv.y);
  float alpha = clamp(glow * dots * edges * 1.25, 0.0, 1.0);
  gl_FragColor = vec4(colour * alpha, alpha);
}`;

// Nothing is drawn until somebody moves, so it never slows the first view.
const firstMove = () =>
  new Promise<void>((go) => {
    const wanted = ["scroll", "pointermove", "pointerdown", "keydown", "wake"];
    const start = () => {
      if (document.documentElement.dataset.gate) return;
      wanted.forEach((name) => removeEventListener(name, start));
      go();
    };
    wanted.forEach((name) => addEventListener(name, start, { passive: true }));
    if (scrollY) start();
  });

export function Ribbons() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current!;
    let live = true,
      close = () => {};
    firstMove().then(() => {
      const gl = live && el.getContext("webgl", { antialias: false });
      if (!gl) return;
      const program = gl.createProgram();
      for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
        const shader = gl.createShader(type)!;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
      }
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const corner = gl.getAttribLocation(program, "position");
      gl.enableVertexAttribArray(corner);
      gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
      const at = (name: string) => gl.getUniformLocation(program, name);
      const [resolution, time, cell, pointer] = ["resolution", "time", "cell", "pointer"].map(at);
      const calm = matchMedia("(prefers-reduced-motion: reduce)");
      let frame = 0, last = 0, clock = 0, pace = 1, aim = 0.5, here = 0.5, moved = performance.now(), seen = true;
      const draw = (now: number) => {
        const step = Math.min(0.05, (now - last) / 1000);
        last = now;
        // It drifts while someone is moving, then comes to rest within five seconds.
        const goal = calm.matches || now - moved > 2500 ? 0 : 1;
        pace += (goal - pace) * Math.min(1, step * 2.2);
        clock += step * pace * 2;
        here += (aim - here) * Math.min(1, step * 3);
        gl.uniform1f(time, clock);
        gl.uniform1f(pointer, here);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        frame = seen && !document.hidden && (goal || pace > 0.01) && !calm.matches ? requestAnimationFrame(draw) : 0;
      };
      const wake = () => {
        if (!frame && seen) frame = requestAnimationFrame(draw);
      };
      const move = (e: PointerEvent) => {
        moved = performance.now();
        if (e.pointerType !== "touch") aim = e.clientX / innerWidth;
        if (!calm.matches) wake();
      };
      const size = new ResizeObserver(() => {
        const ratio = Math.min(devicePixelRatio, 2);
        el.width = el.clientWidth * ratio;
        el.height = el.clientHeight * ratio;
        gl.viewport(0, 0, el.width, el.height);
        gl.uniform2f(resolution, el.width, el.height);
        gl.uniform1f(cell, 7 * ratio);
        wake();
      });
      const watch = new IntersectionObserver(([entry]) => {
        seen = entry.isIntersecting;
        wake();
      });
      size.observe(el);
      watch.observe(el);
      addEventListener("pointermove", move, { passive: true });
      el.dataset.live = "";
      close = () => {
        cancelAnimationFrame(frame);
        size.disconnect();
        watch.disconnect();
        removeEventListener("pointermove", move);
        gl.getExtension("WEBGL_lose_context")?.loseContext();
      };
    });
    return () => {
      live = false;
      close();
    };
  }, []);
  return <canvas ref={canvas} className="ribbons" aria-hidden="true" />;
}
