import {
  Box3, Color, DirectionalLight, GLTFLoader, HemisphereLight, LineBasicMaterial, MeshoptDecoder,
  OrbitControls, PerspectiveCamera, Scene, Vector3, WebGLRenderer
} from "./assets/modeling/three-viewer.min.js?v=2";

export async function showStationeryScene(stage, viewer) {
  const renderer = new WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  const modelUrl = new URL("./assets/modeling/old-stationery-store.glb?v=source-uv-v1", import.meta.url);
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  let model;
  try {
    model = (await loader.loadAsync(modelUrl.href)).scene;
  } catch (error) {
    renderer.dispose();
    throw error;
  }

  const scene = new Scene();
  scene.background = new Color("#151717");
  const key = new DirectionalLight("#fff0db", 2.2);
  key.position.set(-4, 7, 6);
  const fill = new DirectionalLight("#dde7f4", 0.8);
  fill.position.set(4, 2, -3);
  scene.add(model, key, fill, new HemisphereLight("#f4f4ef", "#41474c", 1.65));

  const canvas = renderer.domElement;
  canvas.hidden = true;
  canvas.tabIndex = 0;
  canvas.setAttribute("aria-labelledby", "stationery-viewer-title");
  canvas.setAttribute("aria-describedby", "stationery-viewer-help");
  stage.append(canvas);

  const camera = new PerspectiveCamera(39, 1, 0.04, 120);
  camera.layers.enable(1);
  const bounds = new Box3().setFromObject(model);
  const center = bounds.getCenter(new Vector3());
  const span = bounds.getSize(new Vector3()).length();
  const startDirection = new Vector3(0.24, 0.20, 1).normalize();
  const controls = new OrbitControls(camera, canvas);
  // Move OrbitControls' pan binding from the right button to the wheel button.
  controls.mouseButtons.MIDDLE = controls.mouseButtons.RIGHT;
  controls.mouseButtons.RIGHT = null;
  controls.minDistance = span * 0.18;
  controls.maxDistance = span * 3.5;
  controls.maxPolarAngle = Math.PI * 0.51;

  const paint = () => renderer.render(scene, camera);
  const resize = () => {
    if (!stage.clientWidth || !stage.clientHeight) return;
    renderer.setSize(stage.clientWidth, stage.clientHeight, false);
    camera.aspect = stage.clientWidth / stage.clientHeight;
    camera.updateProjectionMatrix();
    paint();
  };

  const reset = () => {
    camera.position.copy(center).add(startDirection);
    camera.lookAt(center);
    const inverseRotation = camera.quaternion.clone().invert();
    const tanVertical = Math.tan(camera.fov * Math.PI / 360);
    const tanHorizontal = tanVertical * camera.aspect;
    let distance = 0;
    for (const x of [bounds.min.x, bounds.max.x]) {
      for (const y of [bounds.min.y, bounds.max.y]) {
        for (const z of [bounds.min.z, bounds.max.z]) {
          const point = new Vector3(x, y, z).sub(center).applyQuaternion(inverseRotation);
          const framing = Math.max(Math.abs(point.x) / tanHorizontal, Math.abs(point.y) / tanVertical);
          distance = Math.max(distance, point.z + 1.08 * framing);
        }
      }
    }
    camera.position.copy(center).addScaledVector(startDirection, distance);
    controls.target.copy(center);
    controls.update();
    paint();
  };

  const meshes = new Map();
  model.traverse((object) => {
    if (object.isMesh) meshes.set(object, object.material);
  });
  const clay = meshes.values().next().value;
  const wireSurface = clay.clone();
  wireSurface.color.set("#343837");
  wireSurface.polygonOffset = true;
  wireSurface.polygonOffsetFactor = 2;
  wireSurface.polygonOffsetUnits = 2;

  const modeButtons = Array.from(viewer.querySelectorAll("[data-scene-mode]"));
  const textureNote = viewer.querySelector("[data-texture-note]");
  const modeStatus = viewer.querySelector("[data-mode-status]");
  const modeError = viewer.querySelector("[data-mode-error]");
  const resetButton = viewer.querySelector("[data-reset-view]");
  let wireLines;
  let wirePromise;
  let texturePromise;
  let selection = 0;

  const loadWire = async () => {
    const url = new URL("./assets/modeling/old-stationery-edges.glb", import.meta.url);
    const lines = (await loader.loadAsync(url.href)).scene;
    const ink = new LineBasicMaterial({ color: "#ddd8c9", transparent: true, opacity: 0.62, depthWrite: false });
    lines.traverse((object) => {
      if (!object.isLineSegments) return;
      object.layers.set(1);
      object.material = ink;
      object.renderOrder = 1;
    });
    lines.visible = false;
    scene.add(lines);
    wireLines = lines;
    return wireSurface;
  };

  const loadTexture = async () => {
    const { loadStationeryMaterials } = await import("./stationery-texture.js?v=2");
    return loadStationeryMaterials(new Set(meshes.values()), renderer.capabilities.getMaxAnisotropy());
  };

  const updateModeControls = (mode) => {
    textureNote.hidden = mode !== "texture";
    for (const button of modeButtons) button.setAttribute("aria-pressed", String(button.dataset.sceneMode === mode));
  };

  const setMode = async (mode, showStatus = true) => {
    const request = ++selection;
    modeError.hidden = true;
    modeStatus.hidden = mode === "clay" || !showStatus;
    try {
      if (mode === "wire") await (wirePromise ??= loadWire());
      const textures = mode === "texture" ? await (texturePromise ??= loadTexture()) : null;
      if (request !== selection) return;
      for (const [mesh, original] of meshes) {
        mesh.material = textures?.get(original) ?? (mode === "wire" ? wireSurface : clay);
      }
      if (wireLines) wireLines.visible = mode === "wire";
      updateModeControls(mode);
      paint();
      return true;
    } catch {
      if (mode === "wire") wirePromise = undefined;
      if (mode === "texture") texturePromise = undefined;
      if (request === selection) modeError.hidden = false;
      return false;
    } finally {
      if (request === selection) modeStatus.hidden = true;
    }
  };
  for (const button of modeButtons) {
    button.addEventListener("click", () => void setMode(button.dataset.sceneMode));
  }

  canvas.addEventListener("pointerdown", (event) => {
    if (event.button === 1) event.preventDefault();
    canvas.focus({ preventScroll: true });
  });
  canvas.addEventListener("wheel", (event) => {
    if (document.activeElement !== canvas) event.stopImmediatePropagation();
  }, { capture: true, passive: true });
  controls.addEventListener("change", paint);
  resetButton.addEventListener("click", reset);
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(stage);
  resize();
  reset();
  if (!(await setMode("texture", false))) updateModeControls("clay");
  canvas.hidden = false;
  for (const button of modeButtons) button.disabled = false;
  resetButton.disabled = false;
}
