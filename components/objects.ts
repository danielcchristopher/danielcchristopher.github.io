import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { deliveryRates } from "@/lib/olist-delivery-comparison";

const { sin, cos, PI } = Math;
const tau = 2 * PI,
  pearl = 0xe8e6dc,
  ink = 0x181921,
  gold = 0xe5ab53,
  mint = 0x24bc99;
type Part = T.Object3D;
type Pose = (phase: number, x: number, y: number) => void;

// Analytic strip lights in view space. No environment texture or post processing.
function finish(color: number, polish = 0.6) {
  return new T.ShaderMaterial({
    uniforms: {
      pigment: { value: new T.Color(color) },
      polish: { value: polish },
    },
    side: T.DoubleSide,
    vertexShader: `varying vec3 n,p;
      void main(){n=normalMatrix*normal;vec4 v=modelViewMatrix*vec4(position,1.);p=v.xyz;gl_Position=projectionMatrix*v;}`,
    fragmentShader: `varying vec3 n,p;
    uniform vec3 pigment;
    uniform float polish;
    float lobe(vec3 r,vec3 l,float k){return pow(max(0.,dot(r,normalize(l))),k);}
    void main(){
      vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.);
      vec3 V=normalize(-p);
      vec3 R=reflect(-V,N);
      float f=pow(1.-max(0.,dot(N,V)),3.);
      float d=max(0.,dot(N,normalize(vec3(-.65,.85,.5))));
      float floorLight=1.-smoothstep(-1.,-.65,R.y);
      float key=lobe(R,vec3(-.7,1.,.75),8.);
      float kicker=lobe(R,vec3(.9,.25,-.5),13.);
      float strip=1.-smoothstep(.035,.27-.185*polish,abs(R.y+.32*R.x-.54));
      float soft=1.-smoothstep(.1,.5,abs(R.x+.76));
      vec3 spec=vec3(1.,.95,.9)*(key+.75*strip+.55*soft)+vec3(.68,.79,1.)*(1.55*kicker+.18*floorLight);
      vec3 c=pigment*(.095+.77*d+.18*N.y+.25*max(0.,N.x))*(1.-.47*polish);
      c+=spec*(.038+polish*polish*1.7)*mix(vec3(1.),pigment,polish*.88);
      c+=f*(.11+.42*polish)*vec3(.8,.86,1.);
      if(polish>.97) {
         vec2 uv=vec2(R.x+.34*R.y,R.y-.3*R.x);
         float pan=uv.x+.75*uv.y+1.38;
         float blind=smoothstep(.015,.045,abs(fract(uv.x*4.)-.5));
         c=mix(vec3(.095,.06,.085),vec3(.95,.73,.52),smoothstep(.30,.64,pan)*(.6+.4*blind));
         c+=vec3(.37,.16,.13)*smoothstep(.32,.9,-pan);
         c+=.22*(1.-smoothstep(.0,.14,abs(pan+.2)));
         c+=vec3(.23,.15,.18)*(N.x+.5);
      }
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`,
  });
}
function add<A extends Part>(parent: Part, obj: A, x = 0, y = 0, z = 0) {
  obj.position.set(x, y, z);
  parent.add(obj);
  return obj;
}
// Batch static siblings without joining anything across a moving joint.
function batch(group: Part) {
  const parts = new Map<T.Material, T.Mesh[]>();
  for (const child of group.children) {
    if (!(child instanceof T.Mesh)) continue;
    if (!parts.has(child.material)) parts.set(child.material, []);
    parts.get(child.material)!.push(child);
  }
  for (const [material, meshes] of parts) {
    if (meshes.length < 2) continue;
    const geometry = mergeGeometries(
      meshes.map((mesh) => {
        mesh.updateMatrix();
        return mesh.geometry.applyMatrix4(mesh.matrix);
      }),
    );
    group.remove(...meshes);
    group.add(new T.Mesh(geometry, material));
  }
}
function model(id: string) {
  const root = new T.Group();
  const paints = new Map<string, T.ShaderMaterial>();
  function solid(
    parent: Part,
    g: T.BufferGeometry,
    c: number,
    x: number,
    y: number,
    z: number,
    shine = 0.45,
  ) {
    const key = c + ":" + shine;
    if (!paints.has(key)) paints.set(key, finish(c, shine));
    return add(parent, new T.Mesh(g, paints.get(key)), x, y, z);
  }
  function box(
    parent: Part,
    w: number,
    h: number,
    d: number,
    r: number,
    c: number,
    x = 0,
    y = 0,
    z = 0,
    shine = 0.45,
  ) {
    return solid(
      parent,
      new RoundedBoxGeometry(w, h, d, 2, r),
      c,
      x,
      y,
      z,
      shine,
    );
  }
  function disc(
    parent: Part,
    r: number,
    d: number,
    c: number,
    x = 0,
    y = 0,
    z = 0,
    shine = 0.7,
  ) {
    const mesh = solid(
      parent,
      new T.CylinderGeometry(r, r, d, r < 0.04 ? 12 : r < 0.3 ? 36 : 80),
      c,
      x,
      y,
      z,
      shine,
    );
    mesh.rotation.x = PI / 2;
    return mesh;
  }
  function hoop(
    parent: Part,
    r: number,
    t: number,
    c: number,
    x = 0,
    y = 0,
    z = 0,
  ) {
    return solid(
      parent,
      new T.TorusGeometry(r, t, 12, r < 0.3 ? 46 : 84),
      c,
      x,
      y,
      z,
      0.92,
    );
  }
  let pose: Pose;
  if (id === "murmuration") {
    // A single folded sheet per bird. The two wing roots remain attached as they bank.
    const birds = [
      [0, 0, 0.2, 1],
      [-1.54, 0.89, -1, 0.44],
      [1.64, -0.69, -0.9, 0.39],
      [-1.88, -0.49, 0.12, 0.23],
      [1.55, 1.04, -1.5, 0.24],
    ].map(([x, y, z, s], i) => {
      const bird = add(root, new T.Group(), x, y, z);
      bird.scale.setScalar(s);
      const wings = [-1, 1].map((side) => {
        const wing = add(bird, new T.Group());
        wing.scale.y = side;
        const nose = [1.48, 0, 0],
          tail = [-1.36, 0, -0.05],
          fold = [-0.56, 0.21, 0.03],
          tip = [-1.44, 1.04, 0.42],
          back = [-0.82, 0.39, 0.13];
        function facet(a: number[], b: number[], c: number[], col: number) {
          const geo = new T.BufferGeometry();
          geo.setAttribute(
            "position",
            new T.Float32BufferAttribute([...a, ...b, ...c], 3),
          );
          geo.computeVertexNormals();
          solid(wing, geo, col, 0, 0, 0, 0.48);
        }
        facet(nose, fold, tail, 0x344892);
        facet(nose, back, fold, i === 0 ? 0x5880ff : 0x9fbbff);
        facet(nose, tip, back, i === 0 ? 0xbad5ff : pearl);
        facet(fold, back, tail, 0x173bce);
        facet(nose, [-1.19, 0.015, -0.38], tail, 0x2857fc);
        return wing;
      });
      return (p: number) => {
        bird.rotation.set(
          -0.64 + 0.31 * sin(p * PI + i),
          0.45 * sin(p * 2 + i),
          0.31 + 0.12 * i + 0.22 * p,
        );
        bird.position.x = x + p * (i % 2 ? -0.34 : 0.38);
        bird.position.y = y + 0.12 * sin(i + p * PI);
        wings.forEach(
          (wing) =>
            (wing.rotation.x =
              wing.scale.y * (0.22 + 0.51 * sin(p * 3.7 + i * 0.67))),
        );
      };
    });
    pose = (p, x, y) => {
      birds.forEach((f) => f(p));
      root.rotation.set(
        0.22 * y,
        -0.27 + 0.38 * x - 0.48 * p,
        -0.12 + 0.18 * p,
      );
    };
  } else if (id === "route") {
    // Axles, hubs, mirrors and fluted aluminium cargo body.
    box(root, 3.58, 0.28, 1.25, 0.085, ink, 0, -0.47);
    const load = add(root, new T.Group(), -0.57, 0.32);
    box(load, 2.36, 1.52, 1.38, 0.085, mint);
    for (let i = 0; i < 23; i++)
      box(load, 0.035, 1.31, 1.4, 0.016, 0x4ed5b7, (i - 11) * 0.095);
    box(load, 2.35, 0.12, 1.41, 0.03, pearl, 0, -0.65);
    box(root, 1.18, 0.71, 1.36, 0.14, pearl, 1.23, -0.16);
    box(root, 0.95, 0.6, 1.28, 0.12, 0x122731, 1.18, 0.37, 0, 0.21);
    box(root, 0.07, 0.62, 1.29, 0.03, pearl, 1.54, 0.38);
    box(root, 0.99, 0.135, 1.32, 0.064, pearl, 1.16, 0.7);
    box(root, 0.12, 0.38, 1.38, 0.045, mint, 0.8, 0.36);
    box(root, 0.08, 0.17, 0.77, 0.03, ink, 1.815, -0.15);
    box(root, 0.14, 0.17, 1.35, 0.035, 0x32414c, 1.8, -0.43);
    const wheels: Part[] = [];
    for (const side of [-1, 1]) {
      box(root, 0.16, 0.17, 0.21, 0.045, gold, 1.78, -0.12, 0.52 * side);
      box(root, 0.16, 0.24, 0.1, 0.04, ink, 1.49, 0.37, 0.74 * side);
      box(root, 0.22, 0.048, 0.04, 0.012, ink, 0.93, 0.04, 0.68 * side);
      for (const x of [-1.22, -0.39, 1.23]) {
        const wheel = add(root, new T.Group(), x, -0.59, side * 0.61);
        wheels.push(wheel);
        disc(wheel, 0.36, 0.24, ink, 0, 0, 0, 0.1);
        hoop(wheel, 0.288, 0.075, 0x111112, 0, 0, side * 0.08);
        disc(wheel, 0.216, 0.06, pearl, 0, 0, 0.13 * side);
        disc(wheel, 0.084, 0.06, ink, 0, 0, 0.16 * side);
        for (let k = 0; k < 6; k++)
          disc(
            wheel,
            0.022,
            0.03,
            ink,
            0.146 * cos((k * tau) / 6),
            0.146 * sin((k * tau) / 6),
            0.155 * side,
          );
      }
    }
    batch(root);
    batch(load);
    wheels.forEach(batch);
    pose = (p, x, y) => {
      root.rotation.set(
        0.27 + y * 0.19 + 0.1 * p,
        -0.62 + 0.75 * p + 0.28 * x,
        -0.09 + 0.16 * p,
      );
      load.position.y = 0.32 + 0.52 * Math.max(0, -p) ** 2;
      wheels.forEach((w) => (w.rotation.z = -p * 5));
    };
  } else if (id === "spiegelruh") {
    const pink = 0xc88374,
      edge = 0xffc7ad;
    const hinge = add(root, new T.Group(), 0, -0.76, -0.76);
    for (const top of [0, 1]) {
      const half = add(hinge, new T.Group());
      half.name = top ? "lid" : "base";
      const body = add(half, new T.Group(), 0, 1.14, 0);
      disc(body, 1.16, 0.14, pink);
      hoop(body, 1.104, 0.07, edge);
      disc(body, 1.065, 0.035, 0x412326, 0, 0, 0.08);
      disc(
        body,
        1.004,
        0.04,
        top ? 0xebe1e0 : 0xaa7376,
        0,
        0,
        0.106,
        top ? 0.98 : 0.62,
      );
      hoop(body, 1.018, 0.023, 0xffedd7, 0, 0, 0.125);
      if (!top) {
        half.rotation.x = PI / 2;
        body.rotation.y = PI;
      }
    }
    box(hinge, 0.62, 0.17, 0.22, 0.08, edge);
    pose = (p, x, y) => {
      root.rotation.set(0.34 + 0.16 * y, -0.46 + 0.35 * x + 0.48 * p, 0.13);
      hinge.children[0].rotation.x = PI / 2;
      hinge.children[1].rotation.x =
        -0.27 + 0.99 * Math.max(-p, 0) ** 2 + 0.17 * y;
    };
  } else if (id === "olist") {
    const bars = deliveryRates.map((rate, i) => {
      const color =
        i === deliveryRates.indexOf(Math.max(...deliveryRates))
          ? 0xe7ff86
          : 0x67bd8e;
      const h = 0.18 + rate * 10;
      const bar = box(
        root,
        0.154,
        h,
        0.9,
        0.045,
        color,
        (i - (deliveryRates.length - 1) / 2) * 0.192,
        0,
        0,
        0.64,
      );
      return (p: number) => {
        const f = Math.min(
          1,
          Math.max(0, 1.5 + 1.3 * p - (i / deliveryRates.length) * 0.84),
        );
        bar.scale.y = 0.08 + 0.92 * f * f * (3 - 2 * f);
        bar.position.y = -0.85 + (h * bar.scale.y) / 2;
      };
    });
    pose = (p, x, y) => {
      bars.forEach((fn) => fn(p));
      root.rotation.set(
        0.41 + 0.18 * y + 0.13 * p,
        -0.44 + 0.69 * p + 0.27 * x,
        0.15,
      );
    };
  } else {
    // A contoured relief map with a hollow, bevelled location marker.
    const levels = Array.from({ length: 7 }, (_, i) => {
      const shape = new T.Shape();
      for (let k = 0; k <= 96; k++) {
        const a = (k * tau) / 96,
          r =
            (1.98 - i * 0.185) *
            (1 + 0.085 * sin(3 * a + i * 0.2) + 0.06 * sin(5 * a));
        const x = r * cos(a),
          y = r * sin(a) * 0.72;
        if (k === 0) shape.moveTo(x, y);
        else shape.lineTo(x, y);
      }
      const layer = solid(
        root,
        new T.ExtrudeGeometry(shape, {
          depth: 0.081,
          bevelThickness: 0.022,
          bevelSize: 0.022,
          bevelSegments: 2,
        }),
        i === 5 ? gold : 0x343644,
        0,
        0,
        0,
        0.49,
      );
      layer.rotation.x = -PI / 2;
      return layer;
    });
    const pin = new T.Shape();
    pin.moveTo(0, -0.95);
    pin.bezierCurveTo(-0.15, -0.62, -0.64, -0.14, -0.64, 0.28);
    pin.absarc(0, 0.28, 0.64, PI, 0, true);
    pin.bezierCurveTo(0.64, -0.14, 0.15, -0.62, 0, -0.95);
    const hole = new T.Path();
    hole.absarc(0, 0.28, 0.27, 0, tau, false);
    pin.holes.push(hole);
    const marker = solid(
      root,
      new T.ExtrudeGeometry(pin, {
        depth: 0.24,
        bevelSize: 0.056,
        bevelThickness: 0.056,
        bevelSegments: 5,
        curveSegments: 32,
      }),
      0xffb543,
      0,
      0.53,
      -0.12,
      0.77,
    );
    pose = (p, x, y) => {
      root.rotation.set(
        0.38 + 0.19 * y - 0.13 * p,
        0.38 + 0.85 * p + 0.3 * x,
        -0.12,
      );
      marker.position.y = 0.55 + 0.33 * p * p;
      levels.forEach(
        (l, i) => (l.position.y = -1.04 + i * 0.124 - (6 - i) * 0.066 * p * p),
      );
    };
  }
  return { root, pose };
}

export function studio(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  const camera = new T.PerspectiveCamera(30, 1, 0.1, 60);
  const scene = new T.Scene();
  const cache = new Map<string, ReturnType<typeof model>>();
  let current: ReturnType<typeof model> | undefined;
  return {
    render(
      id: string,
      width: number,
      height: number,
      p: number,
      x: number,
      y: number,
    ) {
      if (!cache.has(id)) cache.set(id, model(id));
      const object = cache.get(id)!;
      if (current !== object) {
        scene.clear();
        scene.add(object.root);
        current = object;
      }
      if (canvas.width !== width || canvas.height !== height)
        renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.position.z = Math.max(6.25, 9.45 / camera.aspect) + 0.85 * p * p;
      camera.updateProjectionMatrix();
      object.pose(p, x, y);
      renderer.render(scene, camera);
    },
    dispose() {
      cache.forEach(({ root }) =>
        root.traverse((m) => {
          if (m instanceof T.Mesh) {
            m.geometry.dispose();
            m.material.dispose();
          }
        }),
      );
      renderer.dispose();
    },
  };
}
