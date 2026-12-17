import {
  Box3, Color, DirectionalLight, GLTFLoader, HDRLoader, HemisphereLight, LineBasicMaterial, MeshoptDecoder,
  NeutralToneMapping, OrbitControls, PCFShadowMap, PerspectiveCamera, PMREMGenerator, RoomEnvironment, Scene,
  SRGBColorSpace, TextureLoader, Vector3, WebGLRenderer
} from "./assets/modeling/three-viewer.min.js?v=studio-v3";
import { loadScene } from "./scene-loader.js?v=145";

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

// Room-scale reflection lobes follow the camera. Direct light, occlusion and
// penumbras from the six Maya rectangles are already in the UV light maps.
function hallReflections(shader) {
  const varying = "varying vec3 vHallPosition;\n";
  shader.vertexShader = varying + shader.vertexShader.replace(
    "#include <begin_vertex>",
    "#include <begin_vertex>\n vHallPosition = (modelMatrix * vec4(position, 1.0)).xyz;"
  );
  shader.fragmentShader = varying + shader.fragmentShader.replace(
    "#include <aomap_fragment>",
    `#include <aomap_fragment>
    vec3 hallNormal = inverseTransformDirection(normal, viewMatrix);
    // The lacquered door sheets share smooth normals with their bevels.
    // Use the sheet plane for the window reflection, preserving curved edges.
    vec3 plane = normalize(cross(dFdx(vHallPosition), dFdy(vHallPosition)));
    float sheet = step(0.9998, plane.z) * (1.0 - step(-0.954, vHallPosition.z));
    hallNormal = normalize(mix(hallNormal, plane, 0.94 * sheet));
    vec3 hallRay = reflect(normalize(vHallPosition - cameraPosition), hallNormal);
    vec3 frontRay = normalize(vec3(0.044, 0.0813, 1.2094) - vHallPosition);
    vec3 topRay = normalize(vec3(0.0092, 0.3813, -0.4468) - vHallPosition);
    float haze = mix(material.roughness * material.roughness, 0.25, sheet * 0.56);
    vec3 width = vec3(0.124, 0.147, 0.19) + 0.128 * haze;
    vec3 pane = (hallRay - frontRay) / width;
    vec3 strip = (hallRay - topRay) / (0.24 + 0.65 * haze);
    vec3 panels = vec3(0.895, 0.92, 1.0) * exp(-dot(pane, pane)) * 7.55
                + vec3(0.82, 0.88, 1.0) * exp(-dot(strip, strip)) * 0.95;
    vec3 roomLight = lightMapIrradiance * RECIPROCAL_PI;
    // The warm, narrow return from the hall runs down the lacquer on the doors.
    vec3 returnRay = normalize(vec3(0.254, 0.009, 0.515) - vHallPosition);
    vec3 streak = (hallRay - returnRay) / (vec3(0.029, 0.126, 0.15) + 0.038 * haze);
    float lacquer = 1.0 - smoothstep(-0.955, -0.949, vHallPosition.z);
    panels += lacquer * vec3(11.6, 8.2, 5.9) * exp(-dot(streak, streak));
    float atDoors = 1.0 - smoothstep(-0.93, -0.9, vHallPosition.z);
    panels *= mix(0.26, 1.0, atDoors);
    panels += atDoors * vec3(1.4, 1.44, 1.55) * (1.0 - sheet)
             * smoothstep(0.76, 1.0, dot(hallRay, frontRay));
    reflectedLight.indirectSpecular += roomLight * material.specularColor
      * (0.38 * metalnessFactor + (panels + 0.09) / (1.0 + 5.0 * haze));`
  );
}

// The six maps travel in the same GLB as the model. The clay and Maya
// wire materials never sample them. Fall back to the studio on an old file.
async function loadHallLights(gltf) {
  const materials = new Set();
  gltf.scene.traverse(object => {
    if (object.isMesh && Number.isInteger(object.material.userData.hallLightMap)) materials.add(object.material);
  });
  if (!materials.size) return false;
  const maps = await Promise.all(Array.from(materials, mat =>
    gltf.parser.getDependency("texture", mat.userData.hallLightMap)));
  if (maps.some(map => !map)) return false;
  let index = 0;
  for (const mat of materials) {
    const map = maps[index++];
    map.colorSpace = SRGBColorSpace;
    mat.lightMap = map;
    mat.lightMapIntensity = Math.PI * 2;
    mat.toneMapped = false;
    mat.onBeforeCompile = hallReflections;
  }
  return true;
}

export async function showModelScene(stage, viewer, detail, renderCamera, progress, jobs, surface) {
  const renderer = new WebGLRenderer({ canvas: surface, antialias: true });
  const baseRatio = Math.min(window.devicePixelRatio, 1.75);
  renderer.setPixelRatio(baseRatio);
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 0.94;
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  progress.update(5);
  let environmentLoad = detail.environment
    ? new HDRLoader().loadAsync(new URL(`./assets/modeling/${detail.environment}`, import.meta.url).href).catch(() => null)
    : null;
  const backdropLoad = detail.textureBackground
    ? new TextureLoader().loadAsync(new URL("./assets/modeling/" + detail.textureBackground, import.meta.url).href).catch(() => null)
    : null;
  const startMaps = async onProgress => {
    const { prepareStationery } = await import("./stationery-texture.js?v=145");
    const compact = matchMedia("(max-width: 760px)").matches || navigator.connection?.saveData;
    return prepareStationery(compact, renderer.capabilities.getMaxAnisotropy(), onProgress);
  };
  // This work has separate atlas files. Decode them while its GLB streams.
  let awaitingMaps = false;
  let mapProgress = 0;
  let earlyMaps;
  if (detail.stationeryTextures && detail.textured) {
    earlyMaps = startMaps(fraction => {
      mapProgress = fraction;
      if (awaitingMaps) progress.update(90 + 8 * fraction);
    });
    earlyMaps.catch(() => {}); // setMode handles failures and enables a retry.
  }
  let model;
  let hallLights = false;
  try {
    const loadPart = async (job, index) => {
      const { url, transfer, report } = job;
      if (!detail.laundryStudio) return loadScene(loader, url, false, transfer, job.prepared);
      const { prepareLaundry } = await import("./laundry-materials.js?v=wire-5");
      for (const refresh of [false, true]) {
        try {
          const part = await loadScene(loader, url, refresh, transfer, refresh ? null : job.prepared);
          await prepareLaundry(part, index > 0);
          report(1);
          return part;
        } catch (error) {
          if (refresh) throw error;
          console.warn("Retrying incomplete laundry asset", url.pathname, error);
        }
      }
    };
    const [gltf, extra] = await Promise.all(jobs.map(loadPart));
    jobs.length = 0;
    model = gltf.scene;
    // Let the study retain original UVs before orbit batching merges the meshes.
    if (detail.study) detail.study.capture(model);
    if (detail.hallStudio) hallLights = await loadHallLights(gltf).catch(() => false);
    if (extra) (model.getObjectByName("Laundry_Source_G") ?? model).add(extra.scene);
    const view = model.userData.environmentView;
    if (Number.isInteger(view)) {
      environmentLoad = embeddedEnvironment(gltf, view).catch((error) => {
        if (detail.burnerStudio || detail.laundryStudio) console.warn("Model HDR loading failed:", error);
        return null;
      });
    }
  } catch (error) {
    renderer.dispose();
    void environmentLoad?.then((texture) => texture?.dispose());
    void backdropLoad?.then((texture) => texture?.dispose());
    throw error;
  }

  const scene = new Scene();
  const neutralBackground = new Color("#151717");
  // A screen-space color gradient stays outside the orbit, depth and shadow passes.
  const backdrop = await backdropLoad;
  if (backdrop) backdrop.colorSpace = SRGBColorSpace;
  scene.background = neutralBackground;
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
  progress.update(85);
  // The production probe lights the textured model only. Keep the original
  // neutral studio on clay and wire, and opt in to a visible HDR only for open windows.
  let reflectionProbe;
  if (environmentMap) {
    const filtered = pmrem.fromEquirectangular(environmentMap).texture;
    if (detail.textureStudio) reflectionProbe = filtered;
    else {
      scene.environment = filtered;
      scene.environmentIntensity = 0.53;
    }
    environmentMap.dispose();
  }
  // A texture-only reflection probe has no use for the clay light rig until
  // the visitor switches modes. Generate the same neutral map on first use.
  function studioMap(generator) {
    const studio = new RoomEnvironment();
    const map = generator.fromScene(studio, 0.04, 0.1, 100, { size: 128 }).texture;
    studio.dispose();
    return map;
  }
  if (!scene.environment) {
    if (!reflectionProbe && !hallLights) scene.environment = studioMap(pmrem);
    scene.environmentIntensity = 0.43;
  }
  // Bake the artist's reflection-only cards once, at the windshield. Never
  // include them in the orbit bounds, the main view, or the wireframe.
  const streetLights = [];
  const cards = detail.reflections && model.getObjectByName(detail.reflections.group);
  progress.update(87);
  if (cards || detail.mobileTextureLimit) {
    const limit = detail.mobileTextureLimit ?? 960;
    // Keep GPU texture memory bounded on phones. Shared textures (including
    // packed metallic/roughness maps) must be resized only once.
    if (window.matchMedia("(max-width: 820px) and (pointer: coarse)").matches &&
        typeof ImageBitmap !== "undefined" && typeof createImageBitmap === "function") {
      const sources = new Set();
      model.traverse((object) => {
        if (!object.isMesh) return;
        const m = object.material;
        for (const map of [m.map, m.normalMap, m.roughnessMap, m.metalnessMap, m.emissiveMap]) {
          if (map?.image instanceof ImageBitmap && map.image.width > limit) sources.add(map.source);
        }
      });
      for (const source of sources) {
        const old = source.data;
        const small = await createImageBitmap(old, {
          resizeWidth: limit, resizeHeight: Math.round(limit * old.height / old.width),
          resizeQuality: "high", colorSpaceConversion: "none", premultiplyAlpha: "none"
        }).catch(() => null);
        if (small) {
          source.data = small;
          source.needsUpdate = true;
          old.close();
        }
      }
    }
  }
  if (cards) {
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
    color: 0x000000, toneMapped: false,
    transparent: true, depthWrite: false
  });
  let segmentCount = 0;
  const setLineStyle = (object) => {
    if (!object.isLineSegments) return;
    segmentCount += (object.geometry.index ?? object.geometry.attributes.position).count / 2;
    object.layers.set(1);
    object.material = ink;
    object.renderOrder = 1;
  };
  const edges = model.getObjectByName("Maya_polygon_edges");
  let wireLines = edges;
  if (edges) {
    edges.visible = false;
    edges.traverse(setLineStyle);
  }
  const bounce = new HemisphereLight("#f4f4ef", "#646c72", 0.22);
  scene.add(model, key, fill, bounce);
  let studioRim;
  if (detail.studioFill) {
    const rim = new DirectionalLight("#d3e6ff", detail.studioFill.rim);
    rim.position.set(3, 4, -4);
    studioRim = rim;
    scene.add(rim);
    scene.environmentIntensity = detail.studioFill.env;
    fill.position.set(3, 2, 5);
    fill.intensity = detail.studioFill.fill;
    bounce.intensity = .54;
  }

  const canvas = renderer.domElement;
  if (detail.burnerStudio || detail.laundryStudio) {
    canvas.dataset.environment = environmentMap ? "embedded-hdr" : "studio-fallback";
    canvas.dataset.directLight = key.isDirectionalLight ? "directional" : "none";
  }
  canvas.hidden = true;
  canvas.tabIndex = 0;
  canvas.setAttribute("aria-labelledby", viewer.querySelector(".model-breakdown-title")?.id || "model-viewer-title");
  canvas.setAttribute("aria-describedby", stage.getAttribute?.("aria-describedby") || "model-viewer-help");
  stage.append(canvas);

  const camera = new PerspectiveCamera(39, 1, detail.nearClip ?? 0.002, 120);
  camera.layers.enable(1);
  const sceneBounds = new Box3().setFromObject(model);
  const bounds = new Box3();
  const omit = new Set(detail.framingExcludes ?? []);
  model.traverse((object) => {
    if (detail.frameOnly && !detail.frameOnly.test(object.name)) return;
    if (object.isMesh && !(detail.frameSubjectOnly && detail.wireSources.test(object.name)) && !omit.has(object.name.replace(/\.\d+$/, ""))) {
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
    key.shadow.radius = (detail.burnerStudio || detail.laundryStudio) ? 6.0 : 2.5;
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
  // On model pages the browser owns vertical swipes. Hold off on rotation
  // until a horizontal intent is clear, without cancelling native scrolling.
  if (stage.closest(".model-detail-page")) {
    const fingers = new Map();
    let orbiting = false;
    const passiveCapture = { capture: true, passive: true };
    canvas.addEventListener("pointerdown", event => {
      if (event.pointerType !== "touch") return;
      fingers.set(event.pointerId, [event.clientX, event.clientY]);
      orbiting = fingers.size > 1;
    }, passiveCapture);
    canvas.addEventListener("pointermove", event => {
      const start = fingers.get(event.pointerId);
      if (!start || orbiting) return;
      const dx = Math.abs(event.clientX - start[0]);
      if (dx < 6 || dx <= Math.abs(event.clientY - start[1])) event.stopImmediatePropagation();
      else orbiting = true;
    }, passiveCapture);
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
      canvas.addEventListener(type, event => fingers.delete(event.pointerId), passiveCapture);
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

  // The Classroom camera starts only a few centimetres above the floor.
  if (detail.interiorOrbit && renderForward) {
    controls.rotateSpeed = 0.52;
    controls.maxPolarAngle = initialPolarAngle + 0.032;
  }

  const orbit = detail.orbit;
  if (orbit) {
    controls.rotateSpeed = orbit.speed;
    controls.zoomSpeed = orbit.zoom;
    controls.maxPolarAngle = orbit.maxPolar;
  }

  // Draw the same triangles and pixel grid in motion and at rest. Changing
  // either on pointer-down also changes texture mip levels and specular normals.
  // Coalesce orbit updates into one draw per frame on dense scenes.
  // OrbitControls owns the destination. Interpolate the visible pose in
  // orbit space so a quick turn never takes a shortcut through the model.
  const view = camera.clone();
  const pivot = new Vector3();
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let distance = 0;
  let previousTime = 0;
  let queued = false;
  const paint = () => {
    if (canvas.hidden || queued) return;
    queued = true;
    requestAnimationFrame(time => {
      queued = false;
      const dt = previousTime ? Math.min(64, time - previousTime) : 16;
      const radius = camera.position.distanceTo(controls.target);
      const moving = distance && !reducedMotion.matches && (
        view.quaternion.angleTo(camera.quaternion) > 0.00008 ||
        pivot.distanceTo(controls.target) > radius * 0.00002 ||
        Math.abs(distance - radius) > radius * 0.00002
      );
      const t = moving ? 1 - Math.exp(-dt / 47) : 1;
      previousTime = moving ? time : 0;
      view.projectionMatrix.copy(camera.projectionMatrix);
      view.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
      view.quaternion.slerp(camera.quaternion, t);
      pivot.lerp(controls.target, t);
      distance += (radius - distance) * t;
      view.position.set(0, 0, distance).applyQuaternion(view.quaternion).add(pivot);
      renderer.render(scene, view);
      if (moving) paint();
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

  // Approximate subpixel line coverage at the overview distance. A dense
  // mesh should not turn into a black silhouette when it fills few pixels.
  // Zooming in brings the original black edges back to full coverage.
  let homeDistance = renderDistance;
  scene.onBeforeRender = () => {
    if (!wireLines?.visible) return;
    const zoom = homeDistance / camera.position.distanceTo(controls.target);
    const pixels = Math.min(canvas.width, canvas.height * 1.7) * baseRatio / renderer.getPixelRatio();
    const density = Math.min(1, Math.sqrt(310000 / Math.max(1, segmentCount)));
    ink.opacity = Math.min(1, Math.max(0.24, 0.68 * density * Math.pow(pixels / 1440, 0.65) * zoom));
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
    homeDistance = distance;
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
      object.castShadow = !detail.shadowExcludes?.includes(object.name) && !omit.has(object.name) && !((detail.reflections || detail.daylight || detail.burnerStudio || detail.laundryStudio || detail.shadows.skipGlass) && object.material.transparent);
      object.receiveShadow = true;
    }
  });
  if (hallLights) {
    const filtering = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    for (const mat of new Set(meshes.values())) {
      if (mat.lightMap) mat.map.anisotropy = mat.lightMap.anisotropy = filtering;
    }
  }
  if (detail.finishMaterial) {
    const filtering = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    for (const material of new Set(meshes.values())) {
      if (material.map) material.map.anisotropy = filtering;
      detail.finishMaterial(material);
    }
  }
  if (detail.burnerStudio || detail.laundryStudio || detail.textureAnisotropy) {
    const filtering = Math.min(detail.textureAnisotropy ?? 8, renderer.capabilities.getMaxAnisotropy());
    for (const mat of new Set(meshes.values())) {
      for (const tex of [mat.map, mat.normalMap, mat.roughnessMap]) {
        if (tex) tex.anisotropy = filtering;
      }
    }
  }
  if (detail.daylight && !detail.finishMaterial) {
    // The classroom is static. Approximate the two broad patches of warm
    // window bounce in room coordinates, before applying baked occlusion.
    const filtering = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    for (const mat of new Set(meshes.values())) {
      if (mat.map) mat.map.anisotropy = filtering;
      if (mat.name === "Parquet") mat.roughness *= 0.78;
      mat.onBeforeCompile = (shader) => {
        const varying = "varying vec3 vRoom;\n";
        shader.vertexShader = varying + shader.vertexShader.replace(
          "#include <begin_vertex>", "#include <begin_vertex>\n vRoom = position;"
        );
        shader.fragmentShader = varying + shader.fragmentShader.replace(
          "#include <aomap_fragment>",
          `vec3 boardOffset = (vRoom - vec3(0.24, 0.08, 0.84)) * vec3(1.72, 2.95, 2.6);
          vec3 windowOffset = (vRoom - vec3(0.52, -0.03, 0.36)) * vec3(2.9, 2.65, 2.1);
          float bounce = 1.4 * exp(-dot(boardOffset, boardOffset))
                       + 1.28 * exp(-dot(windowOffset, windowOffset));
          reflectedLight.indirectDiffuse += material.diffuseColor * vec3(1.0, 0.62, 0.28) * bounce;
          #include <aomap_fragment>`
        );
      };
    }
  }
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
  if (detail.bakedOcclusion) {
    clay.vertexColors = true;
    clay.side = original.side;
    clay.color.set("#a3a6aa");
  }
  if (detail.daylight || detail.reflections || detail.burnerStudio || detail.laundryStudio || detail.doubleSidedClay) clay.side = original.side;
  const maskedClay = new Map();
  const keepCutout = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <map_fragment>",
      `#ifdef USE_MAP
        diffuseColor.a *= texture2D(map, vMapUv).a;
      #endif`
    );
  };

  // A neutral, camera-relative studio pass keeps white faces and gray props
  // consistent across the different HDRIs, exposures and colored practicals.
  const wireShader = (shader) => {
    keepCutout(shader);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <shadowmap_pars_fragment>", `
        #include <shadowmap_pars_fragment>
        #include <shadowmask_pars_fragment>`)
      .replace("#include <color_fragment>", `
        #if defined(USE_COLOR) || defined(USE_COLOR_ALPHA)
          float occlusion = dot(vColor.rgb, vec3(0.2126, 0.7152, 0.0722));
          diffuseColor.rgb *= mix(0.50, 1.0, clamp(occlusion, 0.0, 1.0));
        #endif`)
      .replace("#include <opaque_fragment>", `
        float keyLight = max(dot(normal, normalize(vec3(-0.38, 0.72, 0.60))), 0.0);
        float shade = 0.56 + 0.14 * normal.y + 0.37 * keyLight + 0.15 * max(normal.z, 0.0);
        #ifdef WIRE_SOURCE
          // Props have no ink to define their silhouettes. Give them a
          // slightly wider tonal range than the white modeling surfaces.
          shade = 0.34 + 0.14 * normal.y + 0.52 * keyLight + 0.17 * max(normal.z, 0.0);
          shade *= mix(0.52, 1.0, getShadowMask());
        #else
          shade *= mix(0.71, 1.0, getShadowMask());
        #endif
        outgoingLight = diffuseColor.rgb * min(1.0, shade);
        #include <opaque_fragment>`);
  };
  // Only the authored Maya geometry has an exported polygon edge pass.
  // Imported props still write depth, including the cutouts between leaves.
  const authored = new Set();
  wireGroup?.traverse(object => { if (object.isMesh) authored.add(object); });
  const wireMaterials = new Map();
  const surfaces = new Map();
  for (const [mesh, material] of meshes) {
    const source = Boolean((wireGroup && !authored.has(mesh)) || detail.wireSources?.test(mesh.name));
    const ao = mesh.geometry.hasAttribute("color");
    const cutout = material.alphaTest > 0 && material.map;
    if (((wireGroup && !ao) || detail.bakedOcclusion) && cutout && !maskedClay.has(material)) {
      const masked = clay.clone();
      masked.side = material.side;
      masked.map = material.map;
      masked.alphaTest = material.alphaTest;
      masked.onBeforeCompile = keepCutout;
      maskedClay.set(material, masked);
    }
    const key = [source, ao, material.side, cutout ? material.uuid : ""].join("/");
    if (!surfaces.has(key)) {
      const surface = new original.constructor({
        color: source ? 0x999999 : 0xffffff,
        roughness: 1, toneMapped: false, vertexColors: ao, side: material.side,
        polygonOffset: !source, polygonOffsetFactor: 2, polygonOffsetUnits: 2,
        map: cutout ? material.map : null, alphaTest: cutout ? material.alphaTest : 0
      });
      if (source) surface.defines.WIRE_SOURCE = 1;
      surface.onBeforeCompile = wireShader;
      surfaces.set(key, surface);
    }
    // Keep the tape and its reels visible through the clear plastic cover.
    if (mesh.name === detail.clearCase) {
      const shell = { transparent: true, opacity: 0.26, depthWrite: false };
      maskedClay.set(material, Object.assign(clay.clone(), shell, { side: material.side }));
      const gray = Object.assign(surfaces.get(key).clone(), shell);
      gray.onBeforeCompile = wireShader;
      wireMaterials.set(mesh, gray);
    } else {
      wireMaterials.set(mesh, surfaces.get(key));
    }
  }

  if (detail.visor) {
    // The standalone Maya file includes the glasses. Start in the shot's
    // configuration, then switch both their mesh and their authored edges.
    const visor = viewer.querySelector("[data-visor]");
    const parts = [];
    model.traverse(object => {
      if (object.userData.accessory) {
        parts.push(object);
        object.visible = false;
      }
    });
    visor.addEventListener("click", () => {
      const visible = visor.getAttribute("aria-pressed") !== "true";
      for (const part of parts) part.visible = visible;
      visor.setAttribute("aria-pressed", String(visible));
      renderer.shadowMap.needsUpdate = true;
      paint();
    });
  }

  const modeButtons = Array.from(viewer.querySelectorAll("[data-scene-mode]"));
  const textureNote = viewer.querySelector("[data-texture-note]");
  const modeError = viewer.querySelector("[data-mode-error]");
  const resetButton = viewer.querySelector("[data-reset-view]");
  let wirePromise;
  let texturePromise;
  let selection = 0;

  const loadWire = async () => {
    if (wireLines || !detail.edges) return;
    const url = new URL(`./assets/modeling/${detail.edges}`, import.meta.url);
    const lines = (await loadScene(loader, url, false, fraction => progress.update(96 * fraction, "wire"))).scene;
    lines.traverse(setLineStyle);
    lines.visible = false;
    scene.add(lines);
    wireLines = lines;
  };

  const loadTexture = async (initial) => {
    if (!detail.stationeryTextures) return new Map([...meshes.values()].map((material) => [material, material]));
    const maps = earlyMaps ?? startMaps(fraction => progress.update(98 * fraction, "texture"));
    earlyMaps = null;
    awaitingMaps = initial;
    if (initial) progress.update(90 + 8 * mapProgress);
    const apply = await maps;
    return apply(new Set(meshes.values()));
  };

  const updateModeControls = (mode) => {
    textureNote.hidden = mode !== "texture" || !detail.textured;
    for (const button of modeButtons) button.setAttribute("aria-pressed", String(button.dataset.sceneMode === mode));
  };

  const laundryLights = [];
  if (detail.laundryStudio) model.traverse((obj) => {
    if (!obj.isLight) return;
    laundryLights.push(obj);
    // The seven broad strips are represented by points with a cone. Spread
    // the light across the back wall without blowing out the nearby counters.
    if (obj.isSpotLight && /^fluorescent[1-7]$/.test(obj.name)) {
      obj.intensity *= /^fluorescent[1-4]$/.test(obj.name) ? 0.52 : 0.83;
      obj.penumbra = 0.22;
    }
    // Static, soft local shadows below the four brighter ceiling fixtures.
    // The remaining fixtures provide the lower-powered illumination in the
    // authored Maya lighting setup.
    if (obj.isSpotLight && /^fluorescent[1-4]$/.test(obj.name)) {
      obj.castShadow = true;
      // A 176° shadow projection gives a flat washer front only a handful
      // of depth samples. Keep the broad light but fit its shadow camera to
      // the equipment. Offset receivers along their normal in room units.
      obj.shadow.focus = 0.81;
      obj.shadow.mapSize.set(512, 512);
      obj.shadow.camera.near = 0.012;
      obj.shadow.camera.far = obj.distance;
      obj.shadow.bias = -0.00023;
      obj.shadow.normalBias = 0.003;
      obj.shadow.radius = 1.1;
    }
  });
  const defaultExposure = renderer.toneMappingExposure;
  let neutralStudio = scene.environment;
  const textureEnvironment = scene.environmentIntensity;
  const setMode = async (mode, showStatus = true) => {
    const request = ++selection;
    modeError.hidden = true;
    if (showStatus) {
      const needsEdges = mode === "wire" && detail.edges && !wireLines;
      const needsMaps = mode === "texture" && detail.stationeryTextures && !texturePromise;
      if (needsEdges || needsMaps) {
        progress.start(mode);
      } else {
        progress.hide();
      }
    }
    try {
      if (mode === "wire") await (wirePromise ??= loadWire());
      const textures = mode === "texture" ? await (texturePromise ??= loadTexture(!showStatus)) : null;
      if (request !== selection) return;
      if ((reflectionProbe || hallLights) && mode !== "texture" && !neutralStudio) {
        const generator = new PMREMGenerator(renderer);
        try { neutralStudio = studioMap(generator); }
        finally { generator.dispose(); }
      }
      if (backdrop) scene.background = mode === "texture" ? backdrop : neutralBackground;
      if (reflectionProbe) {
        const lit = mode === "texture";
        const studio = detail.textureStudio;
        if (detail.visibleEnvironment) {
          scene.background = lit ? reflectionProbe : neutralBackground;
          scene.backgroundIntensity = lit ? detail.visibleEnvironment.intensity : 1;
          scene.backgroundBlurriness = lit ? detail.visibleEnvironment.blur : 0;
        }
        scene.environment = lit ? reflectionProbe : neutralStudio;
        scene.environmentIntensity = lit ? studio.intensity : textureEnvironment;
        key.intensity = lit ? studio.key : (detail.shadows?.intensity ?? 2.45);
        if (studioRim) studioRim.intensity = lit ? studio.rim : detail.studioFill.rim;
        bounce.intensity = lit ? studio.bounce : .54;
        fill.intensity = lit ? studio.fill : detail.studioFill.fill;
      }
      if (detail.studioFill?.colors) {
        const colors = mode === "texture" ? detail.studioFill.colors : ["#fff1df", "#dfebff", "#d3e6ff"];
        key.color.set(colors[0]);
        fill.color.set(colors[1]);
        studioRim.color.set(colors[2]);
      }
      if (detail.textureExposure) renderer.toneMappingExposure = mode === "texture" ? detail.textureExposure : defaultExposure;
      if (detail.clayEnvironment) {
        scene.environmentIntensity = mode === "clay" ? detail.clayEnvironment : textureEnvironment;
      }
      if (hallLights) {
        const lit = mode === "texture";
        scene.environment = lit ? null : neutralStudio;
        key.visible = fill.visible = bounce.visible = !lit;
      }
      if (detail.burnerStudio) {
        const lit = mode === "texture";
        key.color.set(lit ? "#fff2df" : "#fff1df");
        key.intensity = lit ? detail.shadows.intensity : 2.0;
        fill.color.set(lit ? "#fff2de" : "#dfebff");
        fill.intensity = lit ? 0.20 : 0.48;
        bounce.intensity = lit ? 0.10 : 0.22;
        scene.environmentIntensity = lit ? 0.74 : 0.35;
      }
      if (detail.laundryStudio) {
        const lit = mode === "texture";
        for (const light of laundryLights) light.visible = lit;
        // The original seven overhead V-Ray fixtures are the primary lights.
        // Keep generic studio light as subtle room bounce, not the main source.
        key.position.set(...(lit ? [0.92, 0.68, 0.27] : detail.shadows.direction)).normalize().multiplyScalar(10).add(center);
        key.color.set(lit ? "#fff7e9" : "#fff1df");
        key.intensity = lit ? detail.shadows.intensity : 2.2;
        fill.color.set(lit ? "#e0decf" : "#dfebff");
        fill.intensity = lit ? 0.19 : 0.48;
        bounce.color.set(lit ? "#fff5e5" : "#f4f4ef");
        bounce.groundColor.set(lit ? "#c09e75" : "#646c72");
        bounce.intensity = lit ? 0.48 : 0.22;
        scene.environmentIntensity = lit ? 0.41 : 0.43;
      }
      if (detail.daylight) {
        const lit = mode === "texture";
        key.color.set(lit ? detail.daylight.key : "#fff1df");
        key.intensity = lit ? detail.shadows.intensity : 2.45;
        fill.color.set(lit ? detail.daylight.fill : "#dfebff");
        fill.intensity = lit ? detail.daylight.fillIntensity : 0.48;
      }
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
        if (mesh.userData.textureOnly) mesh.visible = mode === "texture";
        mesh.material = mode === "wire"
          ? wireMaterials.get(mesh)
          : textures?.get(original) ?? maskedClay.get(original) ?? clay;
      }
      if (wireLines) wireLines.visible = mode === "wire";
      // WebGL lines are one device pixel. Supersample wire only for a ~13% finer stroke.
      const ratio = mode === "wire" ? Math.min(2, baseRatio * 1.15) : baseRatio;
      if (renderer.getPixelRatio() !== ratio) renderer.setPixelRatio(ratio);
      if (renderer.shadowMap.enabled) renderer.shadowMap.needsUpdate = true;
      updateModeControls(mode);
      if (!showStatus) progress.update(98);
      if (!distance) {
        view.copy(camera);
        pivot.copy(controls.target);
        distance = camera.position.distanceTo(pivot);
      }
      renderer.render(scene, view);
      if (showStatus) progress.update(100, mode);
      return true;
    } catch {
      if (mode === "wire") wirePromise = undefined;
      if (mode === "texture") texturePromise = undefined;
      if (request === selection) modeError.hidden = false;
      return false;
    } finally {
      if (request === selection && showStatus) progress.hide();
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
  progress.update(90);
  const defaultMode = detail.textured ? "texture" : "clay";
  if (!(await setMode(defaultMode, false))) {
    await setMode("clay", false);
    if (detail.laundryStudio) modeError.hidden = false;
  }
  canvas.hidden = false;
  for (const button of modeButtons) {
    button.hidden = button.dataset.sceneMode === "texture" && !detail.textured;
    button.disabled = false;
  }
  resetButton.disabled = false;
  if (detail.visor) viewer.querySelector("[data-visor]").disabled = false;
}
