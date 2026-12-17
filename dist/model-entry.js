// Start the requested render without waiting for the rest of the gallery and viewer.
import { modelingWorks } from "./modeling-data.js?v=modeling-collection-v3";

const params = new URLSearchParams(location.search);
const requested = params.get("work");
if (requested === "tape-measure") {
  const gallery = new URL("./index.html#modeling", location.href);
  if (params.has("lang")) gallery.searchParams.set("lang", params.get("lang"));
  location.replace(gallery);
}
export const index = Math.max(0, modelingWorks.findIndex(entry => entry.id === requested));
export const work = modelingWorks[index];
export const image = document.querySelector("#model-detail-image");
image.alt = work.title;
image.src = work.image;
document.querySelector("#model-detail-title").textContent = work.title;
