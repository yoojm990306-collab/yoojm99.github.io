import { applyLanguage, localize, onLanguageChange, translate } from "./locale.js?v=stationery-pan-v1";
import { modelingWorks, modelingText, renderModelingHours } from "./modeling-data.js?v=modeling-hours-v1";

applyLanguage();

const requested = new URLSearchParams(location.search).get("work");
const index = Math.max(0, modelingWorks.findIndex((entry) => entry.id === requested));
const work = modelingWorks[index];
const title = document.querySelector("#model-detail-title");
const intro = document.querySelector("#model-detail-intro");
const image = document.querySelector("#model-detail-image");
const back = [document.querySelector("#model-back-top"), document.querySelector("#model-back-bottom")];
const identity = document.querySelector("#model-identity");
const previous = document.querySelector("#model-detail-prev");
const next = document.querySelector("#model-detail-next");
const previousWork = modelingWorks[(index - 1 + modelingWorks.length) % modelingWorks.length];
const nextWork = modelingWorks[(index + 1) % modelingWorks.length];

title.textContent = work.title;
image.src = work.image;
image.alt = work.title;
renderModelingHours(document.querySelector("#model-detail-hours"), work);
document.querySelector("#model-detail-count").textContent = `${String(index + 1).padStart(2, "0")} / ${modelingWorks.length}`;

if (work.id === "game-controller") {
  image.classList.add("model-comparison-image");
  image.closest("figure").classList.add("shell", "model-comparison-render");
  const breakdown = document.querySelector("#model-breakdown");
  breakdown.append(document.querySelector("#stationery-breakdown").content.cloneNode(true));
  localize(breakdown);
  const stage = breakdown.querySelector("[data-scene-stage]");
  const loadViewer = async () => {
    try {
      const { showStationeryScene } = await import("./stationery-viewer.js?v=5");
      await showStationeryScene(stage, stage.parentElement);
    } catch {
      stage.querySelector("[data-scene-error]").hidden = false;
    } finally {
      stage.querySelector("[data-loading-scene]").hidden = true;
    }
  };
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      void loadViewer();
    }, { rootMargin: "240px" });
    observer.observe(stage);
  } else {
    void loadViewer();
  }
}

function setNeighbor(link, entry, label, lang) {
  link.href = `./model.html?work=${encodeURIComponent(entry.id)}&lang=${lang}`;
  link.setAttribute("aria-label", `${label} · ${entry.title}`);
  link.querySelector(".model-neighbor-preview img").src = entry.thumbnail;
  link.querySelector(".model-neighbor-preview span").textContent = entry.title;
}

function refresh() {
  const lang = document.documentElement.lang;
  intro.textContent = modelingText(work, lang);
  intro.hidden = !intro.textContent;
  for (const link of back) link.href = `./index.html?model=${encodeURIComponent(work.id)}&lang=${lang}#modeling`;
  identity.href = `./index.html?lang=${lang}#about`;
  setNeighbor(previous, previousWork, translate("modelPrevious", "이전 작품"), lang);
  setNeighbor(next, nextWork, translate("modelNext", "다음 작품"), lang);
  document.title = `${work.title} — 3D Modeling · Ja Min Yu`;
}

refresh();
onLanguageChange(refresh);
