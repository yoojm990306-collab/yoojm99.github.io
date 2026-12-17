import { remoteFinish, lanternFinish, stationFinish, espressoFinish } from "./gallery-light.js?v=139";
import { flashlightFinish } from "./flashlight-light.js?v=114";
// Paired image frames and browser-ready scene previews for the modeling gallery.
export const modelingDetails = {
  "game-controller": { frame: [1409, 2048], wire: "old-stationery-store-wire.webp", scene: "old-stationery-store.glb.gz?v=source-uv-v1", edges: "old-stationery-edges.glb.gz", stationeryTextures: true, textured: true },
  "toy": { frame: [1800, 1013], wire: "toy-wire.webp", scene: "toy-scene.glb.gz?v=104", edges: "toy-edges.glb.gz?v=104", textured: true, direction: [0.73786, 0.06, 0.6428], framingExcludes: ["BG_skyShape", "GroundShape"] },
  "tricycle": {
    // Stray has no dedicated source group. Match the props omitted from its Maya wire pass.
    wireSources: /^(?:crate_[0-7]|(?:bottle|tables|chairs|wood_box|pot|trash|table_lamp|table_bottles|column_lamps)Shape)$/,
    frame: [1800, 1013], wire: "tricycle-wire.webp", scene: "stray-midtown.glb.gz?v=145", edges: "stray-midtown-wire.glb.gz?v=145", textured: true, reflections: { group: "Maya_neon_reflections", position: [-0.003, -0.126, 0.692] }, shadows: { size: 1536, radius: 0.89, normalBias: 0.00135, bias: -0.000045, direction: [1, 0.93, -0.25] }, direction: [0.17206, 0.06, 0.97177], framingExcludes: ["AsphaltShape", "Asphalt_waterShape"] },
  "key-ring": { frame: [1800, 1800], wire: "key-ring-wire.webp", scene: "keyring-pbr.glb.gz?v=145", textured: true, textureExposure: 0.73, clayEnvironment: 0.13, mobileTextureLimit: 1024, batchOrbit: true, shadows: { size: 1536, direction: [-0.78, 0.88, 0.72], intensity: 2.28, radius: 1.28, bias: -0.000035, normalBias: 0.002 }, direction: [0.05255, 0.13104, 0.98998] },
  "classroom": {
    frame: [1800, 888], wire: "classroom-wire.webp", scene: "classroom-pbr.glb.gz?v=145", textured: true,
    direction: [-0.35529, 0.06, -0.8659], textureExposure: 1.01, mobileTextureLimit: 768, batchOrbit: true, interiorOrbit: true,
    shadows: { size: 2048, direction: [1, 0.29, -0.51], intensity: 6.4, radius: 1.22, bias: -0.000035, normalBias: 0.0013 },
    daylight: { key: "#ffdc9e", fill: "#ffe8c9", fillIntensity: 0.4 }
  },
  "burner": { frame: [1800, 1013], wire: "burner-wire.webp", scene: "burner-pbr.glb.gz?v=145", edges: "burner-pbr-wire.glb.gz?v=145", textured: true,
    direction: [-0.50299, 0.06, 0.86372], framingExcludes: ["TileShape", "WallShape"],
    wireGroup: "Modeling_G", textureExposure: 0.92, mobileTextureLimit: 768, batchOrbit: true, burnerStudio: true,
    shadows: { size: 1024, direction: [-1, 0.5635, 0.4498], intensity: 2.8, radius: 0.82, bias: -0.000035, normalBias: 0.0006 }
  },
  "laundry": { frame: [1800, 963], wire: "laundry-wire.webp", scene: "laundry-pbr.glb.gz?v=145", extraScene: "laundry-cosmos.glb.gz?v=145", textured: true, direction: [-0.13366, 0.06, 0.98623],
    wireGroup: "Modeling_G", framingExcludes: ["floorShape", "wallShape", "ceilingShape", "ceiling_gridShape"], mobileTextureLimit: 768, textureExposure: 0.92, laundryStudio: true, batchOrbit: true,
    shadows: { size: 1536, direction: [0.3, 0.95, 0.5], intensity: 0.57, radius: 1.15, bias: -0.00007, normalBias: 0.0008 } },
  "halloween": { frame: [1800, 1013], wire: "halloween-wire.webp", scene: "halloween-scene.glb.gz?v=145", hallStudio: true, edges: "halloween-edges.glb.gz?v=104", textured: true, mobileTextureLimit: 1024, direction: [-0.0372, 0.06, 0.99457] },
  "flashlight": {
    frame: [1800, 1013], wire: "flashlight-wire.webp", scene: "flashlight-scene.glb.gz?v=145", edges: "flashlight-edges.glb.gz?v=111",
    textured: true, wireGroup: "Modeling_G", mobileTextureLimit: 768, textureAnisotropy: 4, clearCase: "Plastic_caseShape",
    environment: "sun036.hdr", finishMaterial: flashlightFinish, textureExposure: .86,
    textureStudio: { intensity: .54, key: 1.65, rim: 2.4, bounce: .055, fill: .46 },
    studioFill: { env: .43, fill: .48, rim: .45, colors: ["#578bff", "#fa3143", "#397bff"] },
    direction: [0.73692, 0.15305, 0.65842], framingExcludes: ["PapersShape", "DeskShape"],
    shadows: { size: 1536, direction: [0.84, 1, 0.48], intensity: 2.18, radius: 0.71, bias: -0.000023, normalBias: 0.00048, skipGlass: true }
  },
  "candy-machine": {
    // Original FBX surfaces and their polygon boundaries share vertex buffers.
    frame: [1050, 1620], wire: "candy-machine-wire.webp", scene: "candy-scene.glb.gz?v=140",
    textured: true, wireSources: /^Source_/, mobileTextureLimit: 1024, textureExposure: .98,
    framingExcludes: ["wall", "ground"],
    frameOnly: /^(?:body|bolts|dial|dial_body|entrance|eyeball.*|glass|lid|lower_metal|upper_metal|metal_cage|ornaments|skeleton|skeleton_eyes|machine_book)$/,
    environment: "candy-studio.hdr", bakedOcclusion: true, textureAnisotropy: 6,
    studioFill: { env: .43, fill: .48, rim: .35, colors: ["#ffefd9", "#ffdaae", "#ffdfac"] },
    textureStudio: { intensity: .72, key: 2.30, rim: .85, bounce: .19, fill: .38 },
    shadows: { size: 2048, direction: [.43, .60, 1], radius: 1.05, normalBias: .00055, bias: -.000035, skipGlass: true },
    finishMaterial(material) {
      // Preserve the glass textures and add view-dependent window reflections.
      const pearl = material.name === "pearl";
      const parchment = /^(?:book|books|tag)/.test(material.name);
      if (material.transparent) material.depthWrite = pearl;
      material.customProgramCacheKey = () => pearl ? "opal" : parchment ? "parchment"
        : material.transparent ? "apothecary-glass" : "apothecary-solid";
      material.onBeforeCompile = shader => {
        const varying = "varying vec3 vCandyWorld;\n";
        shader.vertexShader = varying + shader.vertexShader.replace(
          "#include <project_vertex>",
          "vCandyWorld = (modelMatrix * vec4(transformed, 1.)).xyz;\n#include <project_vertex>"
        );
        const finish = pearl ? `
          // Thin film over translucent beads. Tint varies with viewing angle.
          vec3 eyeDir = normalize(vViewPosition);
          float edge = 1. - clamp(dot(normal,eyeDir),0.,1.);
          float film = 14. * edge + 37. * vCandyWorld.x + 18. * vCandyWorld.z;
          vec3 tint = .5 + .5 * cos(vec3(.1,2.3,4.4) + film);
          vec3 highlight = reflect(-eyeDir,normal);
          float pane = smoothstep(.81,.96,dot(highlight,normalize(vec3(.33,.66,.65))));
          outgoingLight = totalDiffuse * (.49 + .45 * tint) + totalSpecular * 1.55
            + (.07 + .21 * edge) * tint + pane * vec3(.86,.84,.96);
          diffuseColor.a = .69 + edge * .22 + .09 * pane;
        ` : material.transparent ? `
          float peak = max(totalSpecular.r, max(totalSpecular.g, totalSpecular.b));
          float rim = pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 3.);
          diffuseColor.a = max(diffuseColor.a, .29 * rim + .66 * smoothstep(.047, .48, peak));
          outgoingLight = totalDiffuse + totalSpecular * 1.45;
          diffuseColor.a += (1. - diffuseColor.a) * .28 * rim;
        ` : "";
        shader.fragmentShader = varying + shader.fragmentShader.replace(
          "#include <opaque_fragment>", finish + `
          vec3 pool = (vCandyWorld - vec3(.15, .38, .12)) * vec3(2.10, 1.35, 1.60);
          float warmth = exp(-dot(pool, pool));
          outgoingLight *= mix(vec3(.48, .386, .27), vec3(1.21, 1.14, .98), warmth);
          ${pearl ? "outgoingLight *= vec3(1.35, 1.95, 2.75);" : ""}
          ${parchment ? "outgoingLight *= vec3(1.14, 1.18, 1.24);" : ""}
          #include <opaque_fragment>`
        );
      };
    }
  },
  "glove": {
    frame: [1800, 1013], wire: "glove-wire.webp", scene: "glove-scene.glb.gz?v=116",
    edges: "glove-edges.glb.gz?v=116", textured: true, direction: [-.19779, .72, .65408],
    wireSources: /^Source_/, mobileTextureLimit: 1152, textureAnisotropy: 4,
    environment: "alita-fireplace.hdr", textureBackground: "alita-warm.png",
    textureStudio: { intensity: 1.16, key: 12.8, rim: .69, bounce: .32, fill: 1.3 },
    studioFill: { env: .45, rim: .48, fill: .48, colors: ["#fff1ce", "#ff9290", "#ffb992"] },
    textureExposure: 1.28,
    shadows: { size: 1536, direction: [-.91, .21, -.87], intensity: 2.45, radius: .225, normalBias: .000115, bias: -.000009 },
    finishMaterial(material) {
      if (material.name.startsWith("pottery")) {
        material.color.setRGB(1.38, 1.28, 1.23);
        material.roughness = .84;
      }
    }
  },
  "kakao-friends": { frame: [1800, 1013], wire: "kakao-friends-wire.webp", scene: "kakao-friends-scene.glb.gz?v=kakao-pots-v2", edges: "kakao-friends-proxy-edges.glb.gz?v=kakao-wire-v1", wireGroup: "Modeling_G", textured: true, shadows: true, direction: [0.2293, 0.72, 0.55154], framingExcludes: ["floor"] },
  "pencil-sharpener": {
    frame: [1200, 1800], wire: "pencil-sharpener-wire.webp", scene: "pencil-sharpener-scene.glb.gz?v=145", edges: "pencil-sharpener-scene-wire.glb.gz?v=145",
    textured: true, shadows: { bias: -0.000014, normalBias: 0.0002 },
    tabletop: { surface: "FloorShape", enclosure: "RoomShape" },
    direction: [0.20936, 0.09278, 0.97343], framingExcludes: ["FloorShape", "RoomShape"]
  },
  "pole": {
    frame: [1013, 1800], wire: "pole-wire.webp", scene: "pole-scene.glb.gz?v=145", edges: "pole-scene-wire.glb.gz?v=145",
    wireGroup: "Modeling_G", textured: true,
    shadows: {
      direction: [-181.12416, 176.61049, 95.96516], intensity: 3.95,
      size: 2048, radius: 1, bias: -0.000018, normalBias: 0.00052
    },
    direction: [-0.54935, 0.06, 0.83359], framingExcludes: ["BGShape", "asphaltShape", "groundShape", "cement_tileShape", "cement_blockShape"]
  },
  "remote-control": {
    environment: "remote-studio.hdr", finishMaterial: remoteFinish, textureExposure: .92,
    textureStudio: { intensity: .58, key: 2.9, fill: .46, rim: .89, bounce: .19 },
    studioFill: { env: .43, rim: .4, fill: .48, colors: ["#ebf2ff", "#b3cbff", "#b2c6ee"] },
    shadows: { direction: [-.98, 1, -.05], size: 1536, radius: .66, normalBias: .00085, bias: -.00003 },
    frame: [1013, 1800], wire: "remote-control-wire.webp", scene: "remote-control-scene.glb.gz?v=117", edges: "remote-control-edges.glb.gz?v=117", textured: true, direction: [0.6161, 0.28444, 0.73451], framingExcludes: ["monitorShape", "legsShape", "floorShape", "planeShape"] },
  "stand-light": {
    environment: "stand-forest.hdr", visibleEnvironment: { intensity: 1.45, blur: .095 },
    finishMaterial: lanternFinish, textureExposure: 1.12,
    textureStudio: { intensity: .38, key: 4.1, fill: .58, rim: .26, bounce: .25 },
    studioFill: { env: .43, rim: .4, fill: .48, colors: ["#ffe4bd", "#ffd6aa", "#ffcd91"] },
    shadows: { direction: [-.55, .68, -1], size: 1536, radius: .78, normalBias: .001, bias: -.00004 },
    frame: [1219, 1800], wire: "stand-light-wire.webp", scene: "stand-light-scene.glb.gz?v=117", edges: "stand-light-edges.glb.gz?v=104", textured: true, direction: [-0.84072, 0.06, 0.51451], framingExcludes: ["ShojiPaper0", "ShojiPaper1", "groundShape", "window_railShape", "columnShape", "polySurfaceShape6", "polySurfaceShape7", "polySurfaceShape8", "polySurfaceShape9", "polySurfaceShape10", "polySurfaceShape11", "polySurfaceShape12", "polySurfaceShape25"] },
  "subway-station": {
    environment: "station-patio.hdr", finishMaterial: stationFinish, textureExposure: 1.04, textureAnisotropy: 8,
    textureStudio: { intensity: .87, key: 2.34, fill: .66, rim: .59, bounce: .62 },
    studioFill: { env: .43, rim: .4, fill: .48, colors: ["#fffbf1", "#e6edff", "#fff2e4"] },
    shadowExcludes: ["polySurfaceShape302", "window_glassShape", "ceilingShape", "light_01Shape", "light_02Shape", "light_03Shape", "light_04Shape"],
    shadows: { direction: [-.52, 1, .17], skipGlass: true, size: 2048, radius: .78, normalBias: .0007, bias: -.000025 },
    frame: [1013, 1800], wire: "subway-station-wire.webp", scene: "subway-station-scene.glb.gz?v=118", edges: "subway-station-edges.glb.gz?v=104", textured: true, direction: [-0.4865, 0.06, 0.87366] },
  "vacuum": {
    environment: "remote-studio.hdr", textureAnisotropy: 6, mobileTextureLimit: 896, textureExposure: 1.22,
    textureStudio: {intensity: 1.08, key: 2.72, fill: 1.12, rim: .82, bounce: .69},
    studioFill: {env: .46, fill: .5, rim: .49, colors: ["#fff4e5","#f0f6ff","#fff5eb"]},
    shadows: {direction:[.22,.88,-1], size:2048, radius:.25, normalBias:.00035, bias:-.00002, skipGlass:true},
    finishMaterial(m) {
      if(m.name.startsWith("md_vacuum_glass")) { m.depthWrite=false; m.color.set("#f5f1ea"); m.roughness=.16; m.metalness=.02; }
    },
    frame: [1013, 1800], wire: "vacuum-wire.webp", scene: "vacuum-scene.glb.gz?v=138", edges: "vacuum-edges.glb.gz?v=138", textured: true, direction: [0.84117, 0.06, 0.46626] },
  "espresso-machine": {
    environment: "espresso-room.hdr", finishMaterial: espressoFinish,
    wireSources: /^Source_Ficus/, frameSubjectOnly: true, doubleSidedClay: true,
    textureAnisotropy: 8, textureExposure: .96,
    textureStudio: { intensity: .78, key: .79, rim: .13, bounce: .18, fill: .22 },
    studioFill: { env: .43, rim: .42, fill: .48, colors: ["#ffefdb", "#ebf2ff", "#ffcb92"] },
    shadows: { size: 2048, direction: [-.94,.83,.48], radius: 1.05, normalBias: .00055, bias: -.000025, skipGlass: true },
    frame: [1013, 1800], wire: "espresso-machine-wire.webp", scene: "espresso-machine-scene.glb.gz?v=145", edges: "espresso-machine-edges.glb.gz?v=119", textured: true, direction: [0.59688, 0.28274, 0.75086], framingExcludes: ["floorShape", "wall_moldingShape", "wallShape", "VaseShape"] },
  "tape-measure": {
    scene: "measure-scene.glb.gz?v=125", edges: "measure-edges.glb.gz?v=125",
    reconstructed:true, frameSubjectOnly:true, textured:true, wireSources:/^Source_/, bakedOcclusion:true,
    environment:"candy-window.hdr", textureExposure:1.19, textureAnisotropy:6,
    textureStudio:{intensity:1.01,key:2.76,rim:1.56,fill:.62,bounce:.35},
    studioFill:{env:.5,fill:.42,rim:.55,colors:["#ffebc8","#b6d7f4","#fff9e8"]},
    shadows:{direction:[-.85,.9,.67],size:1536,radius:3.3,normalBias:.001,bias:-.000045},
    frame: [1800, 1201], wire: "tape-measure-wire.webp" },
};
