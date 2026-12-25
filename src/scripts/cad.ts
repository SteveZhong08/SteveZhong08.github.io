import {
  Box3,
  DirectionalLight,
  DoubleSide,
  EdgesGeometry,
  HemisphereLight,
  LineBasicMaterial,
  LineSegments,
  MathUtils,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  type Object3D,
  PerspectiveCamera,
  Plane,
  PMREMGenerator,
  Scene,
  Vector3,
  WebGLRenderer,
} from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";

// CAD exports share geometry and materials across repeated links and petals.
function styleAssembly(model: Object3D, lamp: boolean, timed: boolean) {
  const edges = new Map<number, EdgesGeometry>();
  const ink = new LineBasicMaterial({
    color: 0x131420,
    transparent: true,
    opacity: 0.57,
  });
  const materials = new Set<MeshStandardMaterial>();
  model.traverse((part) => {
    if (!(part instanceof Mesh)) return;
    const { geometry } = part;
    if (!edges.has(geometry.id))
      edges.set(geometry.id, new EdgesGeometry(geometry, 30));
    const lines = new LineSegments(edges.get(geometry.id), ink);
    lines.renderOrder = 1;
    part.add(lines);
    for (const material of [part.material].flat()) materials.add(material);
  });
  for (const m of materials) {
    m.polygonOffset = true;
    m.polygonOffsetFactor = 1;
    m.polygonOffsetUnits = 1;
    if (m instanceof MeshPhysicalMaterial && m.transmission > 0) {
      // The SOLIDWORKS glass export uses a solid volume much thicker than
      // the hollow shell. Show its actual inner and outer faces as thin glass.
      m.transmission = 0;
      m.transparent = true;
      m.depthWrite = false;
      m.side = DoubleSide;
      m.color.set(lamp ? 0x94929a : 0x294264);
      m.opacity = lamp ? 0.2 : 0.69;
      m.roughness = 0.13;
      m.metalness = 0.32;
      if (lamp) {
        // The pearl needs a visible silhouette even against a white page.
        m.onBeforeCompile = (shader) => {
          shader.fragmentShader = shader.fragmentShader.replace(
            "#include <opaque_fragment>",
            `float rim = pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 3.0);
            outgoingLight = mix(outgoingLight, vec3(0.03,0.024,0.035), rim);
            diffuseColor.a += rim * 0.75;
            #include <opaque_fragment>`,
          );
        };
      }
    } else if (timed) {
      // The dispenser export uses different colors under the same steel name.
      m.color.convertSRGBToLinear();
      m.metalness = 0.45;
      m.roughness = 0.32;
    } else if (lamp) {
      if (m.name === "satin finish aluminum") m.color.set(0xf3f1ea);
      if (m.name === "polished steel") m.color.set(0xffdc18);
      m.metalness = 0.72;
      if (m.name === "cast stainless steel") {
        m.color.set(0xd50ac7);
        m.roughness = 0.24;
        m.metalness = 0.84;
      }
    } else {
      if (m.metalness < 0.5) m.color.convertSRGBToLinear();
      if (m.name === "color") m.color.set(0x716968);
      if (m.name === "carbon steel" || m.name === "cast stainless steel")
        m.color.set(0x797576);
      if (m.name === "matte rubber" && m.color.b > m.color.r)
        m.color.set(0x6461ab);
      m.roughness = Math.max(0.22, m.roughness);
    }
  }
  return materials;
}

export async function showModel(
  viewer: HTMLDialogElement,
  url: string,
  signal: AbortSignal,
) {
  const canvas = viewer.querySelector("canvas")!;
  const spin = viewer.querySelector<HTMLButtonElement>("[data-spin]")!;
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
  signal.addEventListener(
    "abort",
    () => {
      renderer.clear();
      renderer.dispose();
    },
    { once: true },
  );

  const response = await fetch(url, { signal });
  if (!response.ok) throw Error("Model unavailable");
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const { scene: model, cameras } = await loader.parseAsync(
    await response.arrayBuffer(),
    "",
  );
  function disposeModel() {
    model.traverse((node) => {
      if (!(node instanceof Mesh || node instanceof LineSegments)) return;
      node.geometry.dispose();
      for (const material of [node.material].flat()) material.dispose();
    });
  }
  if (signal.aborted) return disposeModel();
  signal.addEventListener("abort", disposeModel, { once: true });

  const scene = new Scene();
  const lamp = url.endsWith("/lotus.glb");
  const materials = styleAssembly(model, lamp, url.endsWith("/timed.glb"));
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = lamp ? 0.4 : 0.26;
  pmrem.dispose();
  room.dispose();
  signal.addEventListener("abort", () => environment.dispose(), { once: true });
  const key = new DirectionalLight(0xffffff, 1.65);
  key.position.set(-3, 5, 4);
  scene.add(model, key, new HemisphereLight(0xffffff, 0xc1ccde, 0.4));

  // Use the camera orientation saved in CAD, but fit the geometry to this viewport.
  const box = new Box3().setFromObject(model, true);
  const center = box.getCenter(new Vector3());
  const radius = box.getSize(new Vector3()).length() / 2;
  const direction = lamp
    ? new Vector3(0, 0.56, 1).normalize()
    : (cameras[0]?.getWorldDirection(new Vector3()).negate() ??
      new Vector3(1, 1, 1).normalize());
  const camera = new PerspectiveCamera(20, 1, radius / 100, radius * 100);
  const orbit = new OrbitControls(camera, canvas);
  orbit.enablePan = false;
  orbit.autoRotateSpeed = 1.3;
  orbit.minDistance = radius * 1.1;
  orbit.target.copy(center);
  camera.position.copy(center).addScaledVector(direction, radius * 3);
  orbit.update();
  // Fit the projected part outlines, including the camera mount and shafts.
  // A bounding sphere leaves wide margins around the long, narrow tread.
  const right = new Vector3(0, 1, 0).cross(direction).normalize();
  const up = direction.clone().cross(right);
  const point = new Vector3();
  const slope = 1.18 / Math.tan(MathUtils.degToRad(camera.fov / 2));
  function fitDistance() {
    let distance = radius;
    model.traverse((part) => {
      if (!(part instanceof Mesh)) return;
      const pos = part.geometry.getAttribute("position");
      for (let i = 0; i < pos.count; i++) {
        point
          .fromBufferAttribute(pos, i)
          .applyMatrix4(part.matrixWorld)
          .sub(center);
        const span = Math.max(
          Math.abs(point.dot(right)) / camera.aspect,
          Math.abs(point.dot(up)),
        );
        distance = Math.max(distance, point.dot(direction) + slope * span);
      }
    });
    return distance;
  }
  let distance = radius;
  const render = () => renderer.render(scene, camera);
  const cover = viewer.querySelector<HTMLButtonElement>("[data-cover]")!;
  const plate = model.getObjectByName("Inner_Plate-1");
  const motor = model.getObjectByName("Motor_Assembly");
  if (plate && motor) {
    const showCover = (visible: boolean) => {
      motor.visible = plate.visible = visible;
      cover.textContent = visible ? "Expose track" : "Show motor and plate";
    };
    cover.hidden = false;
    showCover(false);
    cover.addEventListener(
      "click",
      () => {
        showCover(!plate.visible);
        render();
      },
      { signal },
    );
  }
  const setSpin = (on: boolean) => {
    orbit.autoRotate = on;
    spin.setAttribute("aria-pressed", String(on));
    renderer.setAnimationLoop(on ? () => orbit.update() : null);
  };
  // Keep the cutting plane in model space so the exposed parts stay put as
  // the viewer orbits. Global clipping includes the CAD edge overlays.
  const cut = viewer.querySelector<HTMLButtonElement>("[data-cut]")!;
  const tools = viewer.querySelector<HTMLElement>("#cut-tools")!;
  const depth = tools.querySelector<HTMLInputElement>("input")!;
  const axes = tools.querySelectorAll<HTMLButtonElement>("[data-axis]");
  const plane = new Plane();
  const halfSize = box.getSize(new Vector3()).multiplyScalar(0.5);
  function slice() {
    const n = plane.normal;
    const extent =
      Math.abs(n.x) * halfSize.x +
      Math.abs(n.y) * halfSize.y +
      Math.abs(n.z) * halfSize.z;
    // Increasing depth keeps more of the model. Flip preserves the cut location.
    plane.constant = -center.dot(n) + (extent * depth.valueAsNumber) / 100;
    render();
  }
  function align(axis: string) {
    setSpin(false);
    if (axis === "X") plane.normal.set(-1, 0, 0);
    else if (axis === "Y") plane.normal.set(0, -1, 0);
    else if (axis === "Z") plane.normal.set(0, 0, -1);
    else camera.getWorldDirection(plane.normal);
    axes.forEach((button) =>
      button.setAttribute("aria-pressed", String(button.dataset.axis === axis)),
    );
    depth.value = "0";
    slice();
  }
  const sides = Array.from(materials, (material) => ({
    material,
    side: material.side,
  }));
  function setCut(enabled: boolean) {
    // The section exposes inside faces which the normal exterior view culls.
    for (const { material, side } of sides) {
      const next = enabled ? DoubleSide : side;
      if (material.side !== next) {
        material.side = next;
        material.needsUpdate = true;
      }
    }
    cut.setAttribute("aria-expanded", String(enabled));
    tools.hidden = !enabled;
    renderer.clippingPlanes = enabled ? [plane] : [];
    if (enabled) align("X");
    else render();
  }
  cut.addEventListener("click", () => setCut(tools.hidden), { signal });
  axes.forEach((button) =>
    button.addEventListener("click", () => align(button.dataset.axis!), {
      signal,
    }),
  );
  depth.addEventListener("input", slice, { signal });
  tools.querySelector("[data-flip]")!.addEventListener(
    "click",
    () => {
      plane.negate();
      depth.valueAsNumber = -depth.valueAsNumber;
      slice();
    },
    { signal },
  );
  function reset() {
    setSpin(false);
    if (!tools.hidden) setCut(false);
    orbit.maxDistance = distance * 3;
    camera.position.copy(center).addScaledVector(direction, distance);
    orbit.update();
    render();
  }
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const initial = distance === radius;
    const previous = distance;
    distance = fitDistance();
    if (initial) reset();
    else {
      orbit.maxDistance = distance * 3;
      camera.position
        .sub(center)
        .multiplyScalar(distance / previous)
        .add(center);
      orbit.update();
      render();
    }
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  signal.addEventListener(
    "abort",
    () => {
      observer.disconnect();
      setSpin(false);
      orbit.dispose();
    },
    { once: true },
  );
  orbit.addEventListener("change", render);
  orbit.addEventListener("start", () => setSpin(false));
  spin.addEventListener("click", () => setSpin(!orbit.autoRotate), { signal });
  viewer
    .querySelector("[data-reset]")!
    .addEventListener("click", reset, { signal });
  function zoom(factor: number) {
    camera.position.sub(center).multiplyScalar(factor).add(center);
    orbit.update();
  }
  viewer
    .querySelector("[data-in]")!
    .addEventListener("click", () => zoom(0.8), { signal });
  viewer
    .querySelector("[data-out]")!
    .addEventListener("click", () => zoom(1.25), { signal });
  canvas.addEventListener(
    "keydown",
    (e) => {
      const angle = Math.PI / 16;
      if (e.key === "Home") reset();
      else if (e.key === "+" || e.key === "=") zoom(0.8);
      else if (e.key === "-") zoom(1.25);
      else if (e.key.startsWith("Arrow")) {
        setSpin(false);
        if (e.key === "ArrowUp") orbit.rotateUp(angle);
        if (e.key === "ArrowDown") orbit.rotateUp(-angle);
        if (e.key === "ArrowLeft") orbit.rotateLeft(angle);
        if (e.key === "ArrowRight") orbit.rotateLeft(-angle);
        orbit.update();
      } else return;
      e.preventDefault();
    },
    { signal },
  );
  resize();
}
