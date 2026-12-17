import { SRGBColorSpace, TextureLoader } from "./assets/modeling/three-viewer.min.js?v=studio-v3";

const atlasFamilies = new Map([
  ["BG", "bg"],
  ["Tent", "bg"],
  ["Prop", "prop"],
  ["Glass", "glass"],
  ["Emissive", "emissive"]
]);

// Start the thirteen unique maps without waiting for the material instances.
// BG and Tent must use the same alpha-bearing texture.
export async function prepareStationery(compact, maxAnisotropy, onProgress) {
  const loader = new TextureLoader();
  const atlases = new Map();
  const families = new Set(atlasFamilies.values());
  const total = families.size * 3 + 1;
  let loaded = 0;
  async function read(family, channel) {
    const filename = `${family}-${channel}.webp`;
    const url = new URL(`./assets/modeling/stationery-maps/${filename}`, import.meta.url);
    const small = compact && (family === "prop" || family === "bg");
    const map = await (small
      ? loader.loadAsync(new URL("compact/" + filename, url).href)
          .catch(() => loader.loadAsync(url.href))
      : loader.loadAsync(url.href));
    map.flipY = false;
    if (channel === "base" || channel === "emission") map.colorSpace = SRGBColorSpace;
    map.anisotropy = Math.min(maxAnisotropy, 4);
    onProgress?.(++loaded / total);
    return map;
  }
  await Promise.all(Array.from(families, async family => {
    const channels = ["base", "normal", "surface"];
    if (family === "emissive") channels.push("emission");
    atlases.set(family, await Promise.all(channels.map(channel => read(family, channel))));
  }));

  return originals => new Map(Array.from(originals, original => {
    const family = atlasFamilies.get(original.name);
    if (!family) throw new Error(`Missing stationery texture family: ${original.name}`);
    const [base, normal, surface, emission] = atlases.get(family);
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
}
