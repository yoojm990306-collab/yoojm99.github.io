import { index, work, image } from "./model-entry.js?v=139";
import { applyLanguage, localize, onLanguageChange, translate } from "./locale.js?v=stationery-pan-v1";
import { modelingWorks, modelingText, renderModelingHours } from "./modeling-data.js?v=modeling-collection-v3";
import { modelingDetails } from "./modeling-details.js?v=portfolio-139";
import { modelCameras } from "./model-cameras.js?v=138";
import { createSceneProgress, startViewer, whenApproaching } from "./scene-loader.js?v=portfolio-139";

applyLanguage();

const intro = document.querySelector("#model-detail-intro");
const back = [document.querySelector("#model-back-top"), document.querySelector("#model-back-bottom")];
const identity = document.querySelector("#model-identity");
const previous = document.querySelector("#model-detail-prev");
const next = document.querySelector("#model-detail-next");
const previousWork = modelingWorks[(index - 1 + modelingWorks.length) % modelingWorks.length];
const nextWork = modelingWorks[(index + 1) % modelingWorks.length];

renderModelingHours(document.querySelector("#model-detail-hours"), work);
document.querySelector("#model-detail-count").textContent = `${String(index + 1).padStart(2, "0")} / ${modelingWorks.length}`;

const detail = modelingDetails[work.id];
const breakdown = document.querySelector("#model-breakdown");
const wireAlt = { ko: "와이어프레임", en: "wireframe", ja: "ワイヤーフレーム" };
let wire, stillMode;
function enableStills(stage) {
  // In place of a failed WebGL panel, let the existing wire shot switch
  // between the full-sized render and the artist's original wire image.
  const viewer = stage.closest("section");
  const heading = viewer.querySelector(".model-viewer-heading");
  const note = viewer.querySelector(".model-viewer-help");
  note.removeAttribute("data-i18n");
  heading.querySelector("h2").textContent = "Render / Wireframe";
  heading.querySelector("[data-reset-view]").remove();
  heading.querySelector('[data-scene-mode="clay"]').remove();
  const render = heading.querySelector('[data-scene-mode="texture"]');
  render.removeAttribute("data-i18n");
  render.textContent = "Render";
  const controls = heading.querySelectorAll("[data-scene-mode]");
  const wireURL = wire.src;
  const display = mode => {
    stillMode = mode;
    wire.src = mode === "wire" ? wireURL : image.src;
    for (const button of controls) {
      button.setAttribute("aria-pressed", String(button.dataset.sceneMode === mode));
    }
    refresh();
  };
  for (const button of controls) {
    button.disabled = false;
    button.addEventListener("click", () => display(button.dataset.sceneMode));
  }
  const section = wire.closest("section");
  section.setAttribute("aria-labelledby", "model-viewer-title");
  section.querySelector("h2").replaceWith(heading);
  section.append(note);
  viewer.remove();
  display("wire");
}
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
        await startViewer(stage, stage.parentElement, detail, modelCameras[work.id], progress);
        progress.update(100);
      } catch {
        enableStills(stage);
      } finally {
        progress.hide();
      }
    };
    whenApproaching(stage, loadViewer, 1550);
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
  if (detail?.reconstructed && !stillMode) {
    const titles = work.id === "tape-measure" ? { ko: "3D Viewer · 재구성 미리보기", en: "3D Viewer · Reconstructed Preview", ja: "3D Viewer · 再構成プレビュー" } : { ko: "3D Viewer · 재구성", en: "3D Viewer · Reconstruction", ja: "3D Viewer · 再構成" };
    breakdown.querySelector("#model-viewer-title").textContent = titles[lang] ?? titles.en;
  }
  if (stillMode) {
    const fallback = {
      ko: "이 환경에서는 렌더와 와이어 이미지를 전환해 볼 수 있습니다.",
      ja: "この環境ではレンダリング画像とワイヤーフレーム画像を切り替えて表示できます。",
      en: "In this browser, switch between the render and wireframe stills."
    };
    breakdown.querySelector(".model-viewer-help").textContent = fallback[lang] ?? fallback.en;
  }
  if (wire) wire.alt = stillMode === "texture" ? work.title : `${work.title} · ${wireAlt[lang] ?? wireAlt.en}`;
  for (const link of back) link.href = `./index.html?model=${encodeURIComponent(work.id)}&lang=${lang}#modeling`;
  identity.href = `./?lang=${lang}#top`;
  setNeighbor(previous, previousWork, translate("modelPrevious", "이전 작품"), lang);
  setNeighbor(next, nextWork, translate("modelNext", "다음 작품"), lang);
  document.title = `${work.title} — 3D Modeling · Ja Min Yu`;
}

refresh();
onLanguageChange(refresh);
