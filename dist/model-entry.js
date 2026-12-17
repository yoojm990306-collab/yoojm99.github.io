// Start the requested render without waiting for the rest of the gallery and viewer.
import { modelingWorks } from "./modeling-data.js?v=modeling-collection-v2";

const requested = new URLSearchParams(location.search).get("work");
export const index = Math.max(0, modelingWorks.findIndex(entry => entry.id === requested));
export const work = modelingWorks[index];
export const image = document.querySelector("#model-detail-image");
image.alt = work.title;
image.src = work.image;
document.querySelector("#model-detail-title").textContent = work.title;
