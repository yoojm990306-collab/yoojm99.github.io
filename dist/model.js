import { applyLanguage, onLanguageChange, translate } from "./locale.js?v=modeling-gallery-v1";
import { modelingWorks, modelingText } from "./modeling-data.js?v=2";

applyLanguage();

const requested = new URLSearchParams(location.search).get("work");
const index = Math.max(0, modelingWorks.findIndex((entry) => entry.id === requested));
const work = modelingWorks[index];
const title = document.querySelector("#model-detail-title");
const intro = document.querySelector("#model-detail-intro");
const description = document.querySelector("#model-detail-description");
const image = document.querySelector("#model-detail-image");
const kind = document.querySelector("#model-detail-kind");
const back = [document.querySelector("#model-back-top"), document.querySelector("#model-back-bottom")];
const identity = document.querySelector("#model-identity");
const previous = document.querySelector("#model-detail-prev");
const next = document.querySelector("#model-detail-next");

title.textContent = work.title;
image.src = work.image;
document.querySelector("#model-detail-count").textContent = `/ ${String(index + 1).padStart(2, "0")} — ${modelingWorks.length}`;

function setNeighbor(link, entry, label, lang) {
  link.hidden = !entry;
  if (!entry) return;
  link.href = `./model.html?work=${encodeURIComponent(entry.id)}&lang=${lang}`;
  link.replaceChildren();
  const picture = document.createElement("img");
  picture.src = entry.thumbnail;
  picture.alt = "";
  picture.loading = "lazy";
  const copy = document.createElement("span");
  const eyebrow = document.createElement("small");
  eyebrow.textContent = label;
  const name = document.createElement("strong");
  name.textContent = entry.title;
  copy.append(eyebrow, name);
  link.append(picture, copy);
}

function refresh() {
  const lang = document.documentElement.lang;
  intro.textContent = description.textContent = modelingText(work, lang);
  kind.textContent = translate(work.kind === "environment" ? "modelEnvironment" : "modelProp", work.kind === "environment" ? "공간" : "소품");
  image.alt = `${work.title} — ${kind.textContent}`;
  for (const link of back) link.href = `./index.html?model=${encodeURIComponent(work.id)}&lang=${lang}#modeling`;
  identity.href = `./index.html?lang=${lang}#about`;
  setNeighbor(previous, modelingWorks[index - 1], translate("modelPrevious", "이전"), lang);
  setNeighbor(next, modelingWorks[index + 1], translate("modelNext", "다음"), lang);
  document.title = `${work.title} — 3D Modeling · Ja Min Yu`;
}

refresh();
onLanguageChange(refresh);
