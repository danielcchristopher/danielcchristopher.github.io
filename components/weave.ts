import {
  WebGLRenderer,
  Scene,
  PerspectiveCamera,
  CatmullRomCurve3,
  Vector3,
  BufferGeometry,
  Float32BufferAttribute,
  ShaderMaterial,
  DoubleSide,
  Mesh,
} from "three";

// Swept elliptical section. The two crossings sit on different depth planes.
export function weave(host: HTMLButtonElement) {
  const canvas = host.querySelector("canvas")!;
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!gl) return () => {};
  const renderer = new WebGLRenderer({
    canvas,
    context: gl,
    alpha: true,
    antialias: true,
  });
  const scene = new Scene(),
    camera = new PerspectiveCamera(39, 1.5, 0.1, 50);
  camera.position.z = 12.7;
  const path = new CatmullRomCurve3(
    [
      [5.05, 2.05, 0.4],
      [3.55, 2.5, 0.1],
      [2.15, 2.3, -0.38],
      [0.1, 0.15, -1.05],
      [-1.85, -2.05, -0.55],
      [-3.05, -2.35, 0.1],
      [-4.78, -2.35, 0.6],
      [-4.94, -2.21, 0.64],
      [-4.08, 2.12, 0.45],
      [-3.93, 2.32, 0.45],
      [-2.95, 2.39, 0.45],
      [-1.6, 2.02, 0.65],
      [0.1, -0.05, 1.06],
      [1.95, -2.12, 0.55],
      [3.26, -2.52, 0.1],
      [4.81, -1.98, -0.2],
    ].map((v) => new Vector3(...v)),
  );
  const vs: number[] = [],
    ix: number[] = [],
    n = 220,
    k = 26;
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      c = path.getPointAt(t),
      tan = path.getTangentAt(t),
      u = new Vector3(-tan.y, tan.x, 0).normalize(),
      v = tan.clone().cross(u);
    const twist = Math.sin(t * Math.PI * 4.4) * 0.45 + 0.24;
    for (let j = 0; j < k; j++) {
      const a = (j / k) * Math.PI * 2,
        x = 0.85 * Math.cos(a),
        y = 0.42 * Math.sin(a);
      const P = c
        .clone()
        .addScaledVector(u, x * Math.cos(twist) - y * Math.sin(twist))
        .addScaledVector(v, x * Math.sin(twist) + y * Math.cos(twist));
      vs.push(P.x, P.y, P.z);
      const id = i * k + j,
        next = i * k + ((j + 1) % k);
      if (i < n) ix.push(id, next, id + k, next, next + k, id + k);
    }
  }
  for (const i of [0, n])
    for (let j = 1; j < k - 1; j++) ix.push(i * k, i * k + j, i * k + j + 1);
  const geo = new BufferGeometry();
  geo.setAttribute("position", new Float32BufferAttribute(vs, 3));
  geo.setIndex(ix);
  geo.computeVertexNormals();
  const material = new ShaderMaterial({
    side: DoubleSide,
    uniforms: { gilded: { value: 0 } },
    vertexShader: `
 varying vec3 N,V;
 void main(){vec4 q=modelViewMatrix*vec4(position,1.);N=normalMatrix*normal;V=q.xyz;gl_Position=projectionMatrix*q;}`,
    fragmentShader: `
 varying vec3 N,V; uniform float gilded;
 void main(){
 vec3 n=normalize(N);vec3 r=reflect(normalize(V),n);
 float contour=pow(1.-abs(dot(n,normalize(V))),2.);
 float ribbon=smoothstep(.21,.29,r.y)*(1.-smoothstep(.32,.52,r.y));
 vec3 c=mix(vec3(.025,.04,.24),vec3(.22,.43,1.),.56+.44*r.y);
 c+=vec3(.62,.75,1.)*(pow(max(0.,r.y),8.)+.76*ribbon);
 c*=1.-.78*smoothstep(.45,.5,-r.y);
 c+=vec3(.84,.92,1.)*(pow(max(0.,-r.y),18.)+.94*pow(abs(r.x),36.)+.67*contour);
 float light=clamp(dot(c,vec3(.31,.53,.16)),0.,1.);
 vec3 metal=mix(vec3(.14,.066,.014),vec3(1.,.734,.288),smoothstep(.05,.66,light));
 metal=mix(metal,vec3(1.,.981,.842),smoothstep(.58,.97,light));
 vec3 chrome=mix(vec3(.053,.059,.07),vec3(.94,.97,1.),smoothstep(.0,.93,light));
 gl_FragColor=vec4(gilded>1.5?chrome:mix(c,metal,gilded),1.);
 }`,
  });
  const obj = new Mesh(geo, material);
  scene.add(obj);
  let id = 0,
    x = 0.15,
    y = -0.21,
    tx = x,
    ty = y,
    spin = 0;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let lastFrame = 0;
  let visible = false;
  function paint(now: number) {
    id = 0;
    const elapsed = lastFrame ? Math.max(1, now - lastFrame) : 16.67;
    lastFrame = now;
    x += (tx - x) * (reduced.matches ? 1 : 1 - Math.exp(-elapsed / 98));
    y += (ty + spin - y) * (reduced.matches ? 1 : 1 - Math.exp(-elapsed / 152));
    obj.rotation.set(x, y, 0.115);
    material.uniforms.gilded.value =
      host.dataset.metal === "silver"
        ? 2
        : host.dataset.metal === "gold"
          ? 1
          : 0;
    renderer.render(scene, camera);
    if (Math.abs(x - tx) + Math.abs(y - ty - spin) > 0.003) request();
    else lastFrame = 0;
  }
  function request() {
    if (!id && visible && !document.hidden) id = requestAnimationFrame(paint);
  }
  const viewport = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) request();
    else {
      cancelAnimationFrame(id);
      id = 0;
    }
  });
  viewport.observe(host);
  const theme = new MutationObserver(request);
  theme.observe(host, { attributes: true, attributeFilter: ["data-metal"] });
  document.addEventListener("visibilitychange", request);
  const measure = new ResizeObserver(() => {
    const w = Math.min(900, Math.round(host.clientWidth * devicePixelRatio));
    renderer.setSize(w, Math.round(w / 1.5), false);
    request();
  });
  measure.observe(host);
  function turn() {
    spin += 2 * Math.PI;
    tx = tx > 0.1 ? -0.24 : 0.24;
    if (reduced.matches) {
      x = tx;
      y = ty + spin;
    }
    request();
  }
  function move(e: PointerEvent) {
    if (e.pointerType !== "mouse" || reduced.matches) return;
    const rect = host.getBoundingClientRect();
    ty = ((e.clientX - rect.x) / rect.width - 0.5) * 1.22;
    tx = ((e.clientY - rect.y) / rect.height - 0.5) * 0.9;
    request();
  }
  function reset() {
    ty = -0.21;
    tx = 0.15;
    request();
  }
  host.addEventListener("click", turn);
  host.addEventListener("pointermove", move);
  host.addEventListener("pointerleave", reset);
  host.dataset.mode = "3d";
  request();
  return () => {
    cancelAnimationFrame(id);
    measure.disconnect();
    viewport.disconnect();
    theme.disconnect();
    document.removeEventListener("visibilitychange", request);
    host.removeEventListener("click", turn);
    host.removeEventListener("pointermove", move);
    host.removeEventListener("pointerleave", reset);
    geo.dispose();
    material.dispose();
    renderer.dispose();
  };
}
