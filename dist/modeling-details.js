// Paired image frames and browser-ready scene previews for the modeling gallery.
export const modelingDetails = {
  "game-controller": { frame: [1409, 2048], wire: "old-stationery-store-wire.webp", scene: "old-stationery-store.glb?v=source-uv-v1", edges: "old-stationery-edges.glb", stationeryTextures: true, textured: true },
  "toy": { frame: [1800, 1013], wire: "toy-wire.webp", scene: "toy-scene.glb", textured: true, direction: [0.73786, 0.06, 0.6428], framingExcludes: ["BG_skyShape", "GroundShape"] },
  "tricycle": { frame: [1800, 1013], wire: "tricycle-wire.webp", scene: "stray-midtown.glb.gz", textured: true, reflections: { group: "Maya_neon_reflections", position: [-0.003, -0.126, 0.692] }, shadows: { size: 1536, radius: 0.89, normalBias: 0.00135, bias: -0.000045, direction: [1, 0.93, -0.25] }, direction: [0.17206, 0.06, 0.97177], framingExcludes: ["AsphaltShape", "Asphalt_waterShape"] },
  "key-ring": { frame: [1800, 1800], wire: "key-ring-wire.webp", scene: "key-ring-scene.glb", textured: true, direction: [0.05255, 0.13104, 0.98998] },
  "classroom": { frame: [1800, 888], wire: "classroom-wire.webp", scene: "classroom-scene.glb.gz", textured: true, direction: [-0.35529, 0.06, -0.8659], framingExcludes: ["SpaceShape"] },
  "burner": { frame: [1800, 1013], wire: "burner-wire.webp", scene: "burner-scene.glb", textured: true, direction: [-0.50299, 0.06, 0.86372], framingExcludes: ["TileShape", "WallShape", "spaceShape"] },
  "laundry": { frame: [1800, 963], wire: "laundry-wire.webp", scene: "laundry-scene.glb", textured: true, direction: [-0.13366, 0.06, 0.98623] },
  "halloween": { frame: [1800, 1013], wire: "halloween-wire.webp", scene: "halloween-scene.glb.gz", textured: true, direction: [-0.0372, 0.06, 0.99457] },
  "flashlight": { frame: [1800, 1013], wire: "flashlight-wire.webp", scene: "flashlight-scene.glb", textured: true, direction: [0.73692, 0.15305, 0.65842], framingExcludes: ["PapersShape", "DeskShape", "SpaceShape"] },
  "candy-machine": { frame: [1050, 1620], wire: "candy-machine-wire.webp" },
  "glove": { frame: [1800, 1013], wire: "glove-wire.webp", scene: "glove-scene.glb", textured: true, direction: [-0.19779, 0.72, 0.65408], framingExcludes: ["BGShape"] },
  "kakao-friends": { frame: [1800, 1013], wire: "kakao-friends-wire.webp", scene: "kakao-friends-scene.glb?v=kakao-pots-v1", environment: "kakao-friends-dome.hdr", edges: "kakao-friends-proxy-edges.glb?v=kakao-wire-v1", wireGroup: "Modeling_G", textured: true, shadows: true, direction: [0.2293, 0.72, 0.55154], framingExcludes: ["floor"] },
  "pencil-sharpener": {
    frame: [1200, 1800], wire: "pencil-sharpener-wire.webp", scene: "pencil-sharpener-scene.glb?v=pencil-pbr-v1",
    environment: "pencil-sharpener-dome.hdr", textured: true, shadows: { bias: -0.000014, normalBias: 0.0002 },
    tabletop: { surface: "FloorShape", enclosure: "RoomShape" },
    direction: [0.20936, 0.09278, 0.97343], framingExcludes: ["FloorShape", "RoomShape"]
  },
  "pole": {
    frame: [1013, 1800], wire: "pole-wire.webp", scene: "pole-scene.glb?v=pole-material-v1",
    environment: "pole-dome.hdr", wireGroup: "Modeling_G", textured: true,
    shadows: {
      direction: [-181.12416, 176.61049, 95.96516], intensity: 3.95,
      size: 2048, radius: 1, bias: -0.000018, normalBias: 0.00052
    },
    direction: [-0.54935, 0.06, 0.83359], framingExcludes: ["BGShape", "asphaltShape", "groundShape", "cement_tileShape", "cement_blockShape"]
  },
  "remote-control": { frame: [1013, 1800], wire: "remote-control-wire.webp", scene: "remote-control-scene.glb", textured: true, direction: [0.6161, 0.28444, 0.73451], framingExcludes: ["monitorShape", "legsShape", "floorShape", "planeShape"] },
  "stand-light": { frame: [1219, 1800], wire: "stand-light-wire.webp", scene: "stand-light-scene.glb", textured: true, direction: [-0.84072, 0.06, 0.51451], framingExcludes: ["groundShape", "window_railShape", "columnShape", "polySurfaceShape6", "polySurfaceShape7", "polySurfaceShape8", "polySurfaceShape9", "polySurfaceShape10", "polySurfaceShape11", "polySurfaceShape12", "polySurfaceShape25"] },
  "subway-station": { frame: [1013, 1800], wire: "subway-station-wire.webp", scene: "subway-station-scene.glb", textured: true, direction: [-0.4865, 0.06, 0.87366] },
  "vacuum": { frame: [1013, 1800], wire: "vacuum-wire.webp", scene: "vacuum-scene.glb", textured: true, direction: [0.84117, 0.06, 0.46626], framingExcludes: ["spaceShape", "wallsShape", "floorShape", "doorShape", "window_glassShape", "window_frameShape", "ladderShape", "deskShape"] },
  "espresso-machine": { frame: [1013, 1800], wire: "espresso-machine-wire.webp", scene: "espresso-machine-scene.glb", textured: true, direction: [0.59688, 0.28274, 0.75086], framingExcludes: ["floorShape", "wall_moldingShape", "wallShape", "VaseShape"] },
  "tape-measure": { frame: [1800, 1201], wire: "tape-measure-wire.webp" },
};
