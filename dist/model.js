import { applyLanguage, localize, onLanguageChange, translate } from "./locale.js?v=stationery-pan-v1";
import { modelingWorks, modelingText, renderModelingHours } from "./modeling-data.js?v=modeling-collection-v2";
import { modelingDetails } from "./modeling-details.js?v=laundry-floor-v3";
import { modelCameras } from "./model-cameras.js?v=modeling-collection-v2";
import { createSceneProgress } from "./scene-loader.js?v=film-loader-1";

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

const detail = modelingDetails[work.id];
const breakdown = document.querySelector("#model-breakdown");
const wireAlt = { ko: "와이어프레임", en: "wireframe", ja: "ワイヤーフレーム" };
let wire;
if (detail) {
  const [width, height] = detail.frame;
  breakdown.append(document.querySelector("#model-breakdown-template").content.cloneNode(true));
  wire = breakdown.querySelector(".model-wire img");
  wire.src = `./assets/modeling/${detail.wire}`;
  image.closest("figure").classList.add("shell", "model-comparison-render");
  for (const frame of [image, wire]) {
    frame.classList.add("model-comparison-image");
    frame.style.setProperty("--model-frame", `${width} / ${height}`);
  }
  const stage = breakdown.querySelector("[data-scene-stage]");
  if (detail.scene) {
    localize(breakdown);
    const progress = createSceneProgress(stage);
    const loadViewer = async () => {
      progress.start();
      try {
        const { showModelScene } = await import("./model-viewer.js?v=film-loader-1");
        progress.update(3);
        await showModelScene(stage, stage.parentElement, detail, modelCameras[work.id], progress);
        progress.update(100);
      } catch {
        stage.querySelector("[data-scene-error]").hidden = false;
      } finally {
        progress.hide();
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
  } else {
    stage.closest("section").remove();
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
  if (wire) wire.alt = `${work.title} · ${wireAlt[lang] ?? wireAlt.en}`;
  for (const link of back) link.href = `./index.html?model=${encodeURIComponent(work.id)}&lang=${lang}#modeling`;
  identity.href = `./index.html?lang=${lang}#about`;
  setNeighbor(previous, previousWork, translate("modelPrevious", "이전 작품"), lang);
  setNeighbor(next, nextWork, translate("modelNext", "다음 작품"), lang);
  document.title = `${work.title} — 3D Modeling · Ja Min Yu`;
}

refresh();
onLanguageChange(refresh);
