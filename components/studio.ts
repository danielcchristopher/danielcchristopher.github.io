import * as T from "three";
import { model } from "./objects";

// A dark photo studio with soft boxes. Everything polished on the site reflects this room.
function room(renderer: T.WebGLRenderer) {
  const scene = new T.Scene();
  const light = (w: number, h: number, power: number, tint: number, x: number, y: number, z: number) => {
    const panel = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ color: new T.Color(tint).multiplyScalar(power), side: T.DoubleSide }),
    );
    panel.position.set(x, y, z);
    panel.lookAt(0, 0, 0);
    scene.add(panel);
  };
  scene.add(
    new T.Mesh(
      new T.SphereGeometry(20, 32, 16),
      new T.ShaderMaterial({
        side: T.BackSide,
        vertexShader: "varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        fragmentShader: "varying vec3 p;void main(){float h=p.y*.5+.5;gl_FragColor=vec4(mix(vec3(.035,.028,.022),vec3(.2,.19,.18),h*h),1.);}",
      }),
    ),
  );
  light(9, 5, 7, 0xfff4e4, 0, 9, 1);
  light(2.2, 9, 11, 0xffffff, -8, 2.5, 4);
  light(1.2, 8, 9, 0xffe2b8, 8.5, 1.5, 1);
  light(5, 1, 5, 0xffffff, 3, 3, 9);
  // A broad dim panel behind the camera gives flat faces something to reflect.
  light(7, 7, 1.1, 0xfff0d8, -5, 1, 9);
  light(8, 1.6, 3, 0xffd9a0, 0, 1, -9);
  const maker = new T.PMREMGenerator(renderer);
  const map = maker.fromScene(scene, 0.012).texture;
  maker.dispose();
  return map;
}

export type Shot = {
  id: string;
  // Canvas pixels, measured from the top left.
  box: { left: number; top: number; width: number; height: number };
  turn: number;
  // Fits this many units across and down. Without it the whole object fits at any angle.
  span?: number[];
  // At 0 it is exactly as large as in its picture, at 1 it uses all the space it has.
  own?: number;
  phase: number;
  x: number;
  y: number;
  act: number;
  pick: number;
  // 0 is before sunrise, 1 is the full studio.
  light: number;
  // Where the camera stands to keep a fallen tower in the picture: how far back, to the side and down.
  far?: number;
  pan?: number;
  low?: number;
  // How far across the picture the object stands, and the height the camera looks at.
  across?: number;
  middle?: number;
};

export function openStudio(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.VSMShadowMap;
  renderer.setClearColor(0, 0);
  const scene = new T.Scene();
  scene.environment = room(renderer);
  const camera = new T.PerspectiveCamera(24, 1, 0.5, 40);
  const key = new T.DirectionalLight(0xfff1dc, 2.4);
  key.position.set(-3.2, 6.5, 4.2);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.radius = 7;
  key.shadow.blurSamples = 16;
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.02;
  Object.assign(key.shadow.camera, { left: -3.4, right: 3.4, top: 3.4, bottom: -3.4, near: 1, far: 16 });
  const shade = new T.ShadowMaterial({ opacity: 0.5, depthWrite: false });
  // The shadow fades out before it reaches the edge of its picture.
  const reach = { value: 1 };
  shade.onBeforeCompile = (shader) => {
    shader.uniforms.reach = reach;
    shader.vertexShader = shader.vertexShader
      .replace("void main() {", "varying vec2 spot;\nvoid main() {\nspot = position.xy;");
    shader.fragmentShader = shader.fragmentShader
      .replace("void main() {", "varying vec2 spot;\nuniform float reach;\nvoid main() {")
      .replace("#include <tonemapping_fragment>", "gl_FragColor.a *= 1. - smoothstep(.62, 1., length(spot) / reach);");
  };
  const floor = new T.Mesh(new T.PlaneGeometry(30, 30), shade);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(key, floor);
  const cache = new Map<string, ReturnType<typeof model> & { low: number; middle: number; radius: number; tall: number }>();
  function get(id: string) {
    let object = cache.get(id);
    if (!object) {
      const made = model(id);
      made.turn.traverse((m) => {
        if (m instanceof T.Mesh) m.castShadow = m.receiveShadow = true;
      });
      made.pose(0, 0, 0, 1, -9, 1);
      made.pose(0, 0, 0, 0, -9, 1);
      made.turn.children[0].rotation.set(0, 0, 0);
      made.turn.updateMatrixWorld(true);
      const { min, max } = new T.Box3().setFromObject(made.turn);
      // Turn about the middle of the object.
      made.turn.children[0].position.set(-(min.x + max.x) / 2, 0, -(min.z + max.z) / 2);
      object = {
        ...made,
        low: min.y,
        middle: (min.y + max.y) / 2,
        radius: Math.hypot(max.x - min.x, max.z - min.z) / 2,
        tall: (max.y - min.y) / 2,
      };
      // The blocks can land anywhere on the floor.
      if (id === "tower") object.radius = 3.6;
      cache.set(id, object);
      scene.add(object.turn);
    }
    return object;
  }
  // Poses the object and points the camera at it.
  function aim({ id, box, turn, span, own = 1, phase, x, y, act, pick, light, across = 0.5, middle: eye, far: back = 0, pan = 0, low = 0 }: Shot) {
    const object = get(id);
    cache.forEach((o) => (o.turn.visible = o === object));
    object.pose(phase, x, y, act, pick, light);
    // Things stand upright in the studio. Only paper planes keep their own bank.
    if (id !== "murmuration") object.turn.children[0].rotation.set(0, 0, 0);
    object.turn.rotation.set(0, turn, 0);
    floor.visible = id !== "murmuration";
    floor.position.y = object.low - 0.01;
    reach.value = object.radius * (id === "route" ? 1.05 : 1.7);
    const wide = id === "tower" ? (back ? 7 : 4.6) : id.startsWith("keys") ? 7.6 : 3.4;
    if (key.shadow.camera.right !== wide) {
      Object.assign(key.shadow.camera, { left: -wide, right: wide, top: wide, bottom: -wide });
      key.shadow.camera.updateProjectionMatrix();
    }
    const aspect = box.width / box.height,
      half = Math.tan((camera.fov * Math.PI) / 360);
    const lift = id === "tower" ? 0.2 : span ? 0.13 : 0.22 + 0.05 * y;
    // How far back the camera must stand for the height and for the width, and how much further so that nothing is cut.
    const [high, broad, more] = span
      ? [span[1] / 2 / half, span[0] / 2 / half, back]
      : [(object.tall + object.radius * Math.sin(lift)) / half, (object.radius * 0.94) / half, object.radius * (id === "trust" ? 0.8 : 0.45)];
    // The pictures are square.
    const pictured = (Math.max(high, broad) + more) / Math.min(1, aspect),
      far = pictured + (Math.max(high, broad / aspect) + more - pictured) * own;
    camera.aspect = aspect;
    const middle = (eye ?? (span ? 0 : object.middle)) + low,
      aside = pan + (1 - 2 * across) * far * half * aspect;
    camera.position.set(aside, middle + far * Math.sin(lift), far * Math.cos(lift));
    camera.lookAt(aside, middle, 0);
    camera.updateProjectionMatrix();
    scene.environmentIntensity = 0.06 + 0.94 * light;
    key.intensity = 2.4 * light;
    return object;
  }
  const ray = new T.Raycaster();
  return {
    renderer,
    reflections: scene.environment,
    size(width: number, height: number, ratio: number) {
      renderer.setPixelRatio(ratio);
      renderer.setSize(width, height, false);
    },
    /** Builds an object, and lets the graphics chip get ready for it without holding up the page. */
    warm: (id: string) => renderer.compileAsync(get(id).turn, camera, scene),
    // How the camera must move from its place to take in blocks that have rolled away.
    fit({ box, turn, span = [1, 1], across = 0.5, middle = 0 }: Shot, blocks: { p: number[] }[]) {
      const tan = Math.tan((camera.fov * Math.PI) / 360),
        aspect = box.width / box.height;
      const place = ([x, y, z]: number[]) => {
        const near = z * Math.cos(turn) - x * Math.sin(turn);
        return [x * Math.cos(turn) + z * Math.sin(turn), (y - middle) * 0.98 - near * 0.2, near * 0.98 + (y - middle) * 0.2];
      };
      const seen = blocks.map(({ p }) => place(p));
      const centre = (k: number) => {
        const all = seen.map((s) => s[k]).sort((a, b) => a - b);
        return (all[2] + all[all.length - 3]) / 2;
      };
      const pan = centre(0),
        low = centre(1);
      const need = seen.map(([x, y, near]) => near + Math.max((Math.abs(x - pan) + 1.05) / (aspect * 2 * Math.min(across, 1 - across)), Math.abs(y - low) + 0.5) / tan);
      // One that rolled off may leave the picture.
      return { far: Math.max(0.01, need.sort((a, b) => b - a)[1] - Math.max(span[1], span[0] / aspect) / 2 / tan), pan, low };
    },
    draw(shots: Shot[]) {
      const { height } = renderer.getSize(new T.Vector2());
      renderer.setScissorTest(false);
      renderer.clear();
      renderer.setScissorTest(true);
      for (const shot of shots) {
        const { box } = shot;
        aim(shot);
        renderer.setViewport(box.left, height - box.top - box.height, box.width, box.height);
        renderer.setScissor(box.left, height - box.top - box.height, box.width, box.height);
        renderer.render(scene, camera);
      }
    },
    // Which block is under the pointer, and which way its length runs on screen in pixels.
    point(shot: Shot, x: number, y: number) {
      const { box } = shot,
        { turn } = aim(shot);
      turn.updateMatrixWorld(true);
      camera.updateMatrixWorld();
      ray.setFromCamera(new T.Vector2(((x - box.left) / box.width) * 2 - 1, 1 - ((y - box.top) / box.height) * 2), camera);
      const hit = ray.intersectObject(turn)[0];
      if (hit?.instanceId === undefined) return null;
      const place = new T.Matrix4();
      (hit.object as T.InstancedMesh).getMatrixAt(hit.instanceId, place);
      place.premultiply(hit.object.matrixWorld);
      const from = new T.Vector3().setFromMatrixPosition(place),
        to = new T.Vector3().setFromMatrixColumn(place, 2).add(from);
      const near = to.distanceTo(camera.position) < from.distanceTo(camera.position) ? 1 : -1;
      from.project(camera);
      to.project(camera);
      return { id: hit.instanceId, dx: ((to.x - from.x) * box.width) / 2, dy: ((from.y - to.y) * box.height) / 2, near };
    },
    close() {
      cache.forEach(({ turn }) =>
        turn.traverse((m) => {
          if (m instanceof T.Mesh) {
            m.geometry.dispose();
            m.material.dispose();
          }
        }),
      );
      scene.environment?.dispose();
      renderer.dispose();
    },
  };
}
