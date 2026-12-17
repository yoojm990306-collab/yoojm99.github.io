import { SRGBColorSpace, TextureLoader } from "./assets/modeling/three-viewer.min.js?v=studio-v3";

const atlasFamilies = new Map([
  ["BG", "bg"],
  ["Tent", "bg"],
  ["Prop", "prop"],
  ["Glass", "glass"],
  ["Emissive", "emissive"]
]);

export async function loadStationeryMaterials(originals, maxAnisotropy, onProgress) {
  const loader = new TextureLoader();
  const pending = new Map();
  let loaded = 0;

  const getMap = (family, channel, color) => {
    const filename = `${family}-${channel}.webp`;
    if (!pending.has(filename)) {
      const url = new URL(`./assets/modeling/stationery-maps/${filename}`, import.meta.url);
      pending.set(filename, loader.loadAsync(url.href).then((map) => {
        map.flipY = false;
        if (color) map.colorSpace = SRGBColorSpace;
        map.anisotropy = Math.min(maxAnisotropy, 4);
        onProgress?.(++loaded / pending.size);
        return map;
      }));
    }
    return pending.get(filename);
  };

  const materials = await Promise.all(Array.from(originals, async (original) => {
    const family = atlasFamilies.get(original.name);
    if (!family) throw new Error(`Missing stationery texture family: ${original.name}`);

    const [base, normal, surface, emission] = await Promise.all([
      getMap(family, "base", true),
      getMap(family, "normal", false),
      getMap(family, "surface", false),
      family === "emissive" ? getMap(family, "emission", true) : null
    ]);

    const material = original.clone();
    material.color.set(0xffffff);
    material.map = base;
    material.normalMap = normal;
    material.normalScale.set(0.8, 0.8);
    material.roughness = 1;
    material.roughnessMap = surface;
    material.metalness = 1;
    material.metalnessMap = surface;
    if (original.name === "Tent") material.alphaTest = 0.4;
    if (family === "glass") {
      material.alphaTest = 0.025;
      material.transparent = true;
      material.depthWrite = false;
    }
    if (emission) {
      material.emissive.set(0xffffff);
      material.emissiveMap = emission;
      material.emissiveIntensity = 0.55;
    }
    return [original, material];
  }));

  return new Map(materials);
}
