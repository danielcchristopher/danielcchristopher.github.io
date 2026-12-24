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
  phase: number;
  x: number;
  y: number;
  act: number;
  pick: number;
  // 0 is before sunrise, 1 is the full studio.
  light: number;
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
  const shade = new T.ShadowMaterial({ opacity: 0.5 });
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
      made.pose(0, 0, 0, 1, -9);
      made.pose(0, 0, 0, 0, -9);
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
      cache.set(id, object);
      scene.add(object.turn);
    }
    return object;
  }
  return {
    size(width: number, height: number, ratio: number) {
      renderer.setPixelRatio(ratio);
      renderer.setSize(width, height, false);
    },
    get,
    draw(shots: Shot[]) {
      const { height } = renderer.getSize(new T.Vector2());
      renderer.setScissorTest(false);
      renderer.clear();
      renderer.setScissorTest(true);
      for (const { id, box, turn, span, phase, x, y, act, pick, light } of shots) {
        const object = get(id);
        cache.forEach((o) => (o.turn.visible = o === object));
        object.pose(phase, x, y, act, pick);
        // Things stand upright in the studio. Only paper planes keep their own bank.
        if (id !== "murmuration") object.turn.children[0].rotation.set(0, 0, 0);
        object.turn.rotation.set(0, turn, 0);
        floor.visible = id !== "murmuration";
        floor.position.y = object.low - 0.01;
        reach.value = object.radius * 1.7;
        const aspect = box.width / box.height,
          half = Math.tan((camera.fov * Math.PI) / 360);
        const lift = span ? 0.13 : 0.22 + 0.05 * y;
        const far = span
          ? Math.max(span[1], span[0] / aspect) / 2 / half
          : Math.max((object.tall + object.radius * Math.sin(lift)) / half, (object.radius * 0.94) / half / aspect) + object.radius * 0.45;
        camera.aspect = aspect;
        const middle = span ? 0 : object.middle;
        camera.position.set(0, middle + far * Math.sin(lift), far * Math.cos(lift));
        camera.lookAt(0, middle, 0);
        camera.updateProjectionMatrix();
        scene.environmentIntensity = 0.06 + 0.94 * light;
        key.intensity = 2.4 * light;
        renderer.setViewport(box.left, height - box.top - box.height, box.width, box.height);
        renderer.setScissor(box.left, height - box.top - box.height, box.width, box.height);
        renderer.render(scene, camera);
      }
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
