import {
  Box3, Color, DirectionalLight, GLTFLoader, HDRLoader, HemisphereLight, LineBasicMaterial, MeshoptDecoder,
  NeutralToneMapping, OrbitControls, PCFShadowMap, PerspectiveCamera, PMREMGenerator, RoomEnvironment, Scene,
  Vector3, WebGLRenderer
} from "./assets/modeling/three-viewer.min.js?v=studio-v3";

// Large scenes are stored losslessly. Some static hosts also decode gzip in transit.
async function loadScene(loader, url) {
  if (!url.pathname.endsWith(".glb.gz")) return loader.loadAsync(url.href);
  const response = await fetch(url);
  if (!response.ok) throw new Error("Scene request failed (" + response.status + ")");
  const payload = await response.blob();
  const header = new Uint8Array(await payload.slice(0, 2).arrayBuffer());
  const bytes = header[0] === 0x1f && header[1] === 0x8b
    ? await new Response(payload.stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()
    : await payload.arrayBuffer();
  return loader.parseAsync(bytes, new URL(".", url).href);
}

// A scene can include its own RGBE lighting in a binary glTF buffer view.
async function embeddedEnvironment(gltf, view) {
  const buffer = await gltf.parser.getDependency("bufferView", view);
  const url = URL.createObjectURL(new Blob([buffer], { type: "application/octet-stream" }));
  try {
    return await new HDRLoader().loadAsync(url);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function showModelScene(stage, viewer, detail, renderCamera) {
  const renderer = new WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 0.94;
  const modelUrl = new URL(`./assets/modeling/${detail.scene}`, import.meta.url);
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  let environmentLoad = detail.environment
    ? new HDRLoader().loadAsync(new URL(`./assets/modeling/${detail.environment}`, import.meta.url).href).catch(() => null)
    : null;
  let model;
  try {
    const gltf = await loadScene(loader, modelUrl);
    model = gltf.scene;
    const view = model.userData.environmentView;
    if (Number.isInteger(view)) {
      environmentLoad = embeddedEnvironment(gltf, view).catch(() => null);
    }
  } catch (error) {
    renderer.dispose();
    void environmentLoad?.then((texture) => texture?.dispose());
    throw error;
  }

  const scene = new Scene();
  scene.background = new Color("#151717");
  // Keep Maya's light blockers out of the camera framing and material switches.
  const blockers = model.getObjectByName("Maya_shadow_casters");
  if (blockers) {
    blockers.removeFromParent();
    blockers.castShadow = true;
    blockers.material.colorWrite = false;
    blockers.material.depthWrite = false;
    scene.add(blockers);
  }
  const pmrem = new PMREMGenerator(renderer);
  const environmentMap = await environmentLoad;
  if (environmentMap) {
    scene.environment = pmrem.fromEquirectangular(environmentMap).texture;
    scene.environmentIntensity = 0.53;
    environmentMap.dispose();
  } else {
    const studio = new RoomEnvironment();
    scene.environment = pmrem.fromScene(studio, 0.04, 0.1, 100, { size: 128 }).texture;
    scene.environmentIntensity = 0.43;
    studio.dispose();
  }
  // Bake the artist's reflection-only cards once, at the windshield. Never
  // include them in the orbit bounds, the main view, or the wireframe.
  const streetLights = [];
  const cards = detail.reflections && model.getObjectByName(detail.reflections.group);
  if (cards) {
    // Keep GPU texture memory bounded on phones. Shared textures (including
    // packed metallic/roughness maps) must be resized only once.
    if (window.matchMedia("(max-width: 820px) and (pointer: coarse)").matches &&
        typeof ImageBitmap !== "undefined" && typeof createImageBitmap === "function") {
      const sources = new Set();
      model.traverse((object) => {
        if (!object.isMesh) return;
        const m = object.material;
        for (const map of [m.map, m.normalMap, m.roughnessMap, m.metalnessMap, m.emissiveMap]) {
          if (map?.image instanceof ImageBitmap && map.image.width > 960) sources.add(map.source);
        }
      });
      for (const source of sources) {
        const old = source.data;
        const small = await createImageBitmap(old, {
          resizeWidth: 960, resizeHeight: Math.round(960 * old.height / old.width),
          resizeQuality: "high", colorSpaceConversion: "none", premultiplyAlpha: "none"
        }).catch(() => null);
        if (small) {
          source.data = small;
          source.needsUpdate = true;
          old.close();
        }
      }
    }
    const probe = new Scene();
    probe.background = new Color("#211913");
    probe.add(cards);
    const filtering = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);
    model.traverse((object) => {
      if (object.isLight) streetLights.push(object);
      if (!object.isMesh) return;
      const mat = object.material;
      if (mat.map) mat.map.anisotropy = filtering;
      if (mat.name === "asphalt" || mat.name === "water") {
        if (mat.normalMap) mat.normalScale.multiplyScalar(1.25);
        for (const map of [mat.normalMap, mat.roughnessMap, mat.aoMap]) {
          if (map) map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
        }
        mat.onBeforeCompile = (shader) => {
          shader.fragmentShader = shader.fragmentShader.replace(
            "#include <aomap_fragment>",
            `#include <aomap_fragment>
            reflectedLight.directDiffuse *= ambientOcclusion;
            reflectedLight.directSpecular *= sqrt(ambientOcclusion);`
          );
        };
      }
      if (mat.name === "windscreen") {
        // Transmission is mapped separately from the highlights on the glass.
        mat.onBeforeCompile = (shader) => {
          shader.fragmentShader = shader.fragmentShader.replace(
            "#include <opaque_fragment>",
            `float brightness = max(totalSpecular.r, max(totalSpecular.g, totalSpecular.b));
            diffuseColor.a = max(diffuseColor.a, 0.61 * smoothstep(0.07, 0.74, brightness));
            outgoingLight = totalDiffuse + totalSpecular;
            #include <opaque_fragment>`
          );
        };
      }
      if (mat.name === "aqua" || mat.name === "signs") probe.add(object.clone());
      if (object.name === "clothShape") {
        // Widen the very narrow point-light highlights on the textured fabric.
        const fabric = object.material = mat.clone();
        fabric.onBeforeCompile = (shader) => {
          shader.fragmentShader = shader.fragmentShader.replace(
            "#include <roughnessmap_fragment>",
            "#include <roughnessmap_fragment>\nroughnessFactor = 0.35 + 0.65 * roughnessFactor;"
          );
        };
      }
    });
    const neon = pmrem.fromScene(probe, 0, 0.002, 3, {
      size: 256, position: new Vector3(...detail.reflections.position)
    }).texture;
    const reflectivity = { windscreen: 5.7, windows: 1.6, water: 1.25, gallon: 0.7, truck: 0.33, truck2: 0.33, asphalt: 0.4, west: 0.55 };
    model.traverse((object) => {
      if (!object.isMesh) return;
      const mat = object.material;
      const strength = reflectivity[mat.name];
      if (strength) {
        mat.envMap = neon;
        mat.envMapIntensity = strength;
      }
    });
  }
  pmrem.dispose();
  const front = new Vector3(...(renderCamera?.forward ?? [0, 0, -1])).negate();
  front.y = 0;
  if (front.lengthSq() < 0.001) front.set(0, 0, 1);
  front.normalize();
  const right = new Vector3(front.z, 0, -front.x);
  const key = new DirectionalLight("#fff1df", detail.shadows?.intensity ?? 2.45);
  key.position.copy(front).multiplyScalar(3.5).addScaledVector(right, 6);
  key.position.y = 7;
  if (detail.shadows?.direction) key.position.set(...detail.shadows.direction).normalize().multiplyScalar(10);
  const fill = new DirectionalLight("#dfebff", 0.48);
  fill.position.copy(front).multiplyScalar(2).addScaledVector(right, -5);
  fill.position.y = 3;
  const wireGroup = detail.wireGroup && model.getObjectByName(detail.wireGroup);
  const ink = new LineBasicMaterial({
    color: wireGroup ? "#18262c" : "#ddd8c9",
    opacity: wireGroup ? 0.22 : 0.62, transparent: true, depthWrite: false
  });
  const setLineStyle = (object) => {
    if (!object.isLineSegments) return;
    object.layers.set(1);
    object.material = ink;
    object.renderOrder = 1;
  };
  const edges = model.getObjectByName("Maya_polygon_edges");
  if (edges) {
    edges.visible = false;
    edges.traverse(setLineStyle);
  }
  scene.add(model, key, fill, new HemisphereLight("#f4f4ef", "#646c72", 0.22));

  const canvas = renderer.domElement;
  canvas.hidden = true;
  canvas.tabIndex = 0;
  canvas.setAttribute("aria-labelledby", "model-viewer-title");
  canvas.setAttribute("aria-describedby", "model-viewer-help");
  stage.append(canvas);

  const camera = new PerspectiveCamera(39, 1, 0.002, 120);
  camera.layers.enable(1);
  const sceneBounds = new Box3().setFromObject(model);
  const bounds = new Box3();
  const omit = new Set(detail.framingExcludes ?? []);
  model.traverse((object) => {
    if (object.isMesh && !omit.has(object.name.replace(/\.\d+$/, ""))) {
      bounds.expandByObject(object);
    }
  });
  if (bounds.isEmpty()) bounds.copy(sceneBounds);
  const center = bounds.getCenter(new Vector3());
  const span = bounds.getSize(new Vector3()).length();
  const sceneSpan = sceneBounds.getSize(new Vector3()).length();
  if (detail.shadows) {
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    key.castShadow = true;
    key.target.position.copy(center);
    key.position.add(center);
    scene.add(key.target);
    const radius = detail.shadows.radius ?? span * 0.55;
    Object.assign(key.shadow.camera, { left: -radius, right: radius, top: radius, bottom: -radius, far: 25 });
    key.shadow.camera.updateProjectionMatrix();
    key.shadow.mapSize.setScalar(detail.shadows.size ?? 1024);
    key.shadow.bias = detail.shadows.bias ?? -0.0002;
    key.shadow.normalBias = detail.shadows.normalBias ?? 0.006;
    key.shadow.radius = 2.5;
  }
  const startDirection = new Vector3(...(detail.direction ?? [0.24, 0.20, 1])).normalize();
  const renderPosition = renderCamera && new Vector3(...renderCamera.position);
  const renderForward = renderCamera && new Vector3(...renderCamera.forward).normalize();
  const renderDistance = renderCamera
    ? Math.max(span * 0.12, center.clone().sub(renderPosition).dot(renderForward))
    : undefined;
  if (renderCamera) {
    // Retain the render camera's roll while keeping the orbit upright around the scene.
    const vertical = renderForward.y;
    camera.up.set(...renderCamera.up);
    if (Math.abs(vertical) < 0.999) {
      camera.up.multiplyScalar(Math.sqrt(1 - vertical * vertical)).addScaledVector(renderForward, vertical).normalize();
    }
  }
  const controls = new OrbitControls(camera, canvas);
  // Move OrbitControls' pan binding from the right button to the wheel button.
  controls.mouseButtons.MIDDLE = controls.mouseButtons.RIGHT;
  controls.mouseButtons.RIGHT = null;
  controls.minDistance = Math.min(span * 0.18, (renderDistance ?? span) * 0.5);
  controls.maxDistance = Math.max(sceneSpan * 3.5, (renderDistance ?? 0) * 1.2);
  const initialPolarAngle = renderForward
    ? Math.acos(Math.max(-1, Math.min(1, -renderForward.dot(camera.up))))
    : 0;
  controls.maxPolarAngle = Math.min(Math.PI, Math.max(Math.PI * 0.51, initialPolarAngle + 0.08));

  // Initial sizing and OrbitControls both trigger changes before the first
  // material is ready. Draw the dense scene once, with the intended camera.
  // OrbitControls can emit several updates during one display frame, including
  // the reset click. Draw the latest camera once for the dense street scene.
  let queued = false;
  const paint = () => {
    if (canvas.hidden || queued) return;
    if (!cards) {
      renderer.render(scene, camera);
      return;
    }
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      renderer.render(scene, camera);
    });
  };
  let lastWidth;
  let lastHeight;
  const resize = () => {
    if (!stage.clientWidth || !stage.clientHeight) return;
    if (stage.clientWidth === lastWidth && stage.clientHeight === lastHeight) return;
    lastWidth = stage.clientWidth;
    lastHeight = stage.clientHeight;
    renderer.setSize(stage.clientWidth, stage.clientHeight, false);
    camera.aspect = stage.clientWidth / stage.clientHeight;
    const frameTan = renderCamera?.frameTan;
    if (frameTan) {
      const tanY = Math.max(frameTan[1], frameTan[0] / camera.aspect);
      camera.fov = Math.atan(tanY) * 360 / Math.PI;
    }
    camera.updateProjectionMatrix();
    if (renderCamera?.shift) {
      const [x, y] = renderCamera.shift;
      const matrix = camera.projectionMatrix;
      matrix.elements[8] += x * matrix.elements[0];
      matrix.elements[9] += y * matrix.elements[5];
      camera.projectionMatrixInverse.copy(matrix).invert();
    }
    paint();
  };

  const reset = () => {
    if (renderCamera) {
      camera.position.copy(renderPosition);
      controls.target.copy(renderPosition).addScaledVector(renderForward, renderDistance);
      controls.update();
      paint();
      return;
    }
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
    if (!object.isMesh) return;
    meshes.set(object, object.material);
    if (detail.shadows) {
      object.castShadow = !omit.has(object.name) && !(detail.reflections && object.material.transparent);
      object.receiveShadow = true;
    }
  });
  const original = meshes.values().next().value;
  // A landscape viewer sees past the edges of the portrait render. Repeat the
  // tabletop around its center at the original UV density in texture mode only.
  const table = detail.tabletop && model.getObjectByName(detail.tabletop.surface);
  const tableCenter = new Vector3();
  if (table) {
    table.geometry.boundingBox.getCenter(tableCenter);
    tableCenter.y = 0;
    const { map, normalMap, metalnessMap, roughnessMap } = table.material;
    for (const tex of new Set([map, normalMap, metalnessMap, roughnessMap])) {
      if (tex) tex.repeat.multiplyScalar(3);
    }
    const room = model.getObjectByName(detail.tabletop.enclosure);
    if (room) room.material.visible = false;
  }
  const clay = new original.constructor({ color: "#c6c0b3", roughness: 0.84 });
  const wireSurface = clay.clone();
  wireSurface.color.set(wireGroup ? "#e5e5e5" : "#343837");
  wireSurface.polygonOffset = true;
  wireSurface.polygonOffsetFactor = 2;
  wireSurface.polygonOffsetUnits = 2;

  // In a selective wire render, only the authored Maya group has an edge pass.
  // The source meshes still write depth so they occlude lines behind them.
  const wireMaterials = new Map();
  const maskedClay = new Map();
  if (detail.reflections) {
    clay.side = wireSurface.side = original.side;
    const gray = clay.clone();
    gray.color.set("#95999a");
    gray.side = original.side;
    for (const [mesh] of meshes) {
      if (/^(crate_|tablesShape|chairsShape|wood_boxShape|potShape|trashShape|bottleShape|table_lampShape|table_bottlesShape|column_lampsShape)/.test(mesh.name)) {
        wireMaterials.set(mesh, gray);
      }
    }
  }
  if (wireGroup) {
    wireSurface.emissive.set("#989a9d");
    const gray = clay.clone();
    gray.color.set("#999b9a");
    gray.emissive.set("#383635");
    gray.side = original.side;
    const foliage = gray.clone();
    foliage.vertexColors = true;
    // Retain baked leaf occlusion without the green transmission tint.
    foliage.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader.replace(
        "#include <color_vertex>",
        `#include <color_vertex>
        vColor.rgb = vec3(dot(vColor.rgb, vec3(0.2126, 0.7152, 0.0722)));`
      );
    };
    // Use the same leaf silhouettes in every mode, including the shadow pass.
    const cutout = (base, material) => {
      const surface = base.clone();
      surface.side = material.side;
      surface.map = material.map;
      surface.alphaTest = material.alphaTest;
      surface.onBeforeCompile = (shader) => {
        shader.fragmentShader = shader.fragmentShader.replace(
          "#include <map_fragment>", "diffuseColor.a *= texture2D(map, vMapUv).a;"
        );
      };
      return surface;
    };
    for (const [mesh, material] of meshes) {
      if (material.alphaTest && material.map && !mesh.geometry.hasAttribute("color")) {
        maskedClay.set(material, cutout(clay, material));
        wireMaterials.set(mesh, cutout(gray, material));
      } else {
        wireMaterials.set(mesh, mesh.geometry.hasAttribute("color") ? foliage : gray);
      }
    }
    wireGroup.traverse((object) => {
      if (object.isMesh) wireMaterials.set(object, wireSurface);
    });
  }

  const modeButtons = Array.from(viewer.querySelectorAll("[data-scene-mode]"));
  const textureNote = viewer.querySelector("[data-texture-note]");
  const modeStatus = viewer.querySelector("[data-mode-status]");
  const modeError = viewer.querySelector("[data-mode-error]");
  const resetButton = viewer.querySelector("[data-reset-view]");
  let wireLines = edges;
  let wirePromise;
  let texturePromise;
  let selection = 0;

  const loadWire = async () => {
    if (wireLines || !detail.edges) return;
    const url = new URL(`./assets/modeling/${detail.edges}`, import.meta.url);
    const lines = (await loader.loadAsync(url.href)).scene;
    lines.traverse(setLineStyle);
    lines.visible = false;
    scene.add(lines);
    wireLines = lines;
    return wireSurface;
  };

  const loadTexture = async () => {
    if (!detail.stationeryTextures) return new Map([...meshes.values()].map((material) => [material, material]));
    const { loadStationeryMaterials } = await import("./stationery-texture.js?v=studio-v2");
    return loadStationeryMaterials(new Set(meshes.values()), renderer.capabilities.getMaxAnisotropy());
  };

  const updateModeControls = (mode) => {
    textureNote.hidden = mode !== "texture" || !detail.textured;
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
      if (detail.reflections) {
        const lit = mode === "texture";
        for (const light of streetLights) light.visible = lit;
        key.color.set(lit ? "#f9ffbb" : "#fff1df");
        key.intensity = lit ? 1.52 : 2.45;
        fill.color.set(lit ? "#ffe1c4" : "#dfebff");
        fill.intensity = lit ? 0.28 : 0.48;
        scene.environmentIntensity = environmentMap ? (lit ? 0.82 : 0.53) : (lit ? 0.055 : 0.43);
      }
      if (table) {
        const scale = mode === "texture" ? 3 : 1;
        table.scale.set(scale, 1, scale);
        table.position.copy(tableCenter).multiplyScalar(1 - scale);
      }
      for (const [mesh, original] of meshes) {
        mesh.material = mode === "wire"
          ? wireMaterials.get(mesh) ?? wireSurface
          : textures?.get(original) ?? maskedClay.get(original) ?? clay;
      }
      if (wireLines) wireLines.visible = mode === "wire";
      if (renderer.shadowMap.enabled) renderer.shadowMap.needsUpdate = true;
      updateModeControls(mode);
      renderer.render(scene, camera);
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
  const defaultMode = detail.textured ? "texture" : "clay";
  if (!(await setMode(defaultMode, false))) await setMode("clay", false);
  canvas.hidden = false;
  for (const button of modeButtons) {
    button.hidden = button.dataset.sceneMode === "texture" && !detail.textured;
    button.disabled = false;
  }
  resetButton.disabled = false;
}
