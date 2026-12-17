// Paired image frames and browser-ready scene previews for the modeling gallery.
export const modelingDetails = {
  "game-controller": { frame: [1409, 2048], wire: "old-stationery-store-wire.webp", scene: "old-stationery-store.glb.gz?v=source-uv-v1", edges: "old-stationery-edges.glb.gz", stationeryTextures: true, textured: true },
  "toy": { frame: [1800, 1013], wire: "toy-wire.webp", scene: "toy-scene.glb.gz?v=104", edges: "toy-edges.glb.gz?v=104", textured: true, direction: [0.73786, 0.06, 0.6428], framingExcludes: ["BG_skyShape", "GroundShape"] },
  "tricycle": {
    // Stray has no dedicated source group. Match the props omitted from its Maya wire pass.
    wireSources: /^(?:crate_[0-7]|(?:bottle|tables|chairs|wood_box|pot|trash|table_lamp|table_bottles|column_lamps)Shape)$/,
    frame: [1800, 1013], wire: "tricycle-wire.webp", scene: "stray-midtown.glb.gz", textured: true, reflections: { group: "Maya_neon_reflections", position: [-0.003, -0.126, 0.692] }, shadows: { size: 1536, radius: 0.89, normalBias: 0.00135, bias: -0.000045, direction: [1, 0.93, -0.25] }, direction: [0.17206, 0.06, 0.97177], framingExcludes: ["AsphaltShape", "Asphalt_waterShape"] },
  "key-ring": { frame: [1800, 1800], wire: "key-ring-wire.webp", scene: "keyring-pbr.glb.gz", textured: true, textureExposure: 0.73, clayEnvironment: 0.13, mobileTextureLimit: 1024, batchOrbit: true, shadows: { size: 1536, direction: [-0.78, 0.88, 0.72], intensity: 2.28, radius: 1.28, bias: -0.000035, normalBias: 0.002 }, direction: [0.05255, 0.13104, 0.98998] },
  "classroom": {
    frame: [1800, 888], wire: "classroom-wire.webp", scene: "classroom-pbr.glb.gz", textured: true,
    direction: [-0.35529, 0.06, -0.8659], textureExposure: 1.01, mobileTextureLimit: 768, batchOrbit: true, interiorOrbit: true,
    shadows: { size: 2048, direction: [1, 0.29, -0.51], intensity: 6.4, radius: 1.22, bias: -0.000035, normalBias: 0.0013 },
    daylight: { key: "#ffdc9e", fill: "#ffe8c9", fillIntensity: 0.4 }
  },
  "burner": { frame: [1800, 1013], wire: "burner-wire.webp", scene: "burner-pbr.glb.gz?v=unorm-v3", textured: true,
    direction: [-0.50299, 0.06, 0.86372], framingExcludes: ["TileShape", "WallShape"],
    wireGroup: "Modeling_G", textureExposure: 0.92, mobileTextureLimit: 768, batchOrbit: true, burnerStudio: true,
    shadows: { size: 1024, direction: [-1, 0.5635, 0.4498], intensity: 2.8, radius: 0.82, bias: -0.000035, normalBias: 0.0006 }
  },
  "laundry": { frame: [1800, 963], wire: "laundry-wire.webp", scene: "laundry-pbr.glb.gz?v=laundry-floor-v3", extraScene: "laundry-cosmos.glb.gz?v=laundry-floor-v3", textured: true, direction: [-0.13366, 0.06, 0.98623],
    wireGroup: "Modeling_G", framingExcludes: ["floorShape", "wallShape", "ceilingShape", "ceiling_gridShape"], mobileTextureLimit: 768, textureExposure: 0.92, laundryStudio: true, batchOrbit: true,
    shadows: { size: 1536, direction: [0.3, 0.95, 0.5], intensity: 0.57, radius: 1.15, bias: -0.00007, normalBias: 0.0008 } },
  "halloween": { frame: [1800, 1013], wire: "halloween-wire.webp", scene: "halloween-scene.glb.gz?v=104", edges: "halloween-edges.glb.gz?v=104", textured: true, direction: [-0.0372, 0.06, 0.99457] },
  "flashlight": { frame: [1800, 1013], wire: "flashlight-wire.webp", scene: "flashlight-scene.glb.gz?v=104", edges: "flashlight-edges.glb.gz?v=104", textured: true, direction: [0.73692, 0.15305, 0.65842], framingExcludes: ["PapersShape", "DeskShape", "SpaceShape"] },
  "candy-machine": { frame: [1050, 1620], wire: "candy-machine-wire.webp" },
  "glove": { frame: [1800, 1013], wire: "glove-wire.webp", scene: "glove-scene.glb.gz?v=104", edges: "glove-edges.glb.gz?v=104", textured: true, direction: [-0.19779, 0.72, 0.65408], framingExcludes: ["BGShape"] },
  "kakao-friends": { frame: [1800, 1013], wire: "kakao-friends-wire.webp", scene: "kakao-friends-scene.glb.gz?v=kakao-pots-v1", environment: "kakao-friends-dome.hdr", edges: "kakao-friends-proxy-edges.glb.gz?v=kakao-wire-v1", wireGroup: "Modeling_G", textured: true, shadows: true, direction: [0.2293, 0.72, 0.55154], framingExcludes: ["floor"] },
  "pencil-sharpener": {
    frame: [1200, 1800], wire: "pencil-sharpener-wire.webp", scene: "pencil-sharpener-scene.glb.gz?v=pencil-pbr-v1",
    environment: "pencil-sharpener-dome.hdr", textured: true, shadows: { bias: -0.000014, normalBias: 0.0002 },
    tabletop: { surface: "FloorShape", enclosure: "RoomShape" },
    direction: [0.20936, 0.09278, 0.97343], framingExcludes: ["FloorShape", "RoomShape"]
  },
  "pole": {
    frame: [1013, 1800], wire: "pole-wire.webp", scene: "pole-scene.glb.gz?v=pole-material-v1",
    environment: "pole-dome.hdr", wireGroup: "Modeling_G", textured: true,
    shadows: {
      direction: [-181.12416, 176.61049, 95.96516], intensity: 3.95,
      size: 2048, radius: 1, bias: -0.000018, normalBias: 0.00052
    },
    direction: [-0.54935, 0.06, 0.83359], framingExcludes: ["BGShape", "asphaltShape", "groundShape", "cement_tileShape", "cement_blockShape"]
  },
  "remote-control": { frame: [1013, 1800], wire: "remote-control-wire.webp", scene: "remote-control-scene.glb.gz?v=104", edges: "remote-control-edges.glb.gz?v=104", textured: true, direction: [0.6161, 0.28444, 0.73451], framingExcludes: ["monitorShape", "legsShape", "floorShape", "planeShape"] },
  "stand-light": { frame: [1219, 1800], wire: "stand-light-wire.webp", scene: "stand-light-scene.glb.gz?v=104", edges: "stand-light-edges.glb.gz?v=104", textured: true, direction: [-0.84072, 0.06, 0.51451], framingExcludes: ["groundShape", "window_railShape", "columnShape", "polySurfaceShape6", "polySurfaceShape7", "polySurfaceShape8", "polySurfaceShape9", "polySurfaceShape10", "polySurfaceShape11", "polySurfaceShape12", "polySurfaceShape25"] },
  "subway-station": { frame: [1013, 1800], wire: "subway-station-wire.webp", scene: "subway-station-scene.glb.gz?v=104", edges: "subway-station-edges.glb.gz?v=104", textured: true, direction: [-0.4865, 0.06, 0.87366] },
  "vacuum": { frame: [1013, 1800], wire: "vacuum-wire.webp", scene: "vacuum-scene.glb.gz?v=104", edges: "vacuum-edges.glb.gz?v=104", textured: true, direction: [0.84117, 0.06, 0.46626], framingExcludes: ["spaceShape", "wallsShape", "floorShape", "doorShape", "window_glassShape", "window_frameShape", "ladderShape", "deskShape"] },
  "espresso-machine": { frame: [1013, 1800], wire: "espresso-machine-wire.webp", scene: "espresso-machine-scene.glb.gz?v=104", edges: "espresso-machine-edges.glb.gz?v=104", textured: true, direction: [0.59688, 0.28274, 0.75086], framingExcludes: ["floorShape", "wall_moldingShape", "wallShape", "VaseShape"] },
  "tape-measure": { frame: [1800, 1201], wire: "tape-measure-wire.webp" },
};
