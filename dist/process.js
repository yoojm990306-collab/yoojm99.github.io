import { compositingNotes, notesLabels } from "./compositing-notes.js?v=hangar-1";
import { applyLanguage, onLanguageChange, translate } from "./locale.js?v=contact-layout-v1";
import { projects } from "./projects.js?v=shot-notes-1";
import { createComparison } from "./comparison.js?v=contact-layout-v1";
import { compositingBreakdowns } from "./compositing-breakdowns.js?v=hangar-1";

applyLanguage();

const requested = new URLSearchParams(location.search).get("project");
const projectId = Object.hasOwn(projects, requested) ? requested : "hangar";
const project = projects[projectId];
const isTool = Boolean(project.caseStudy);
const breakdown = compositingBreakdowns[projectId];
const mediaDirectory = "./assets/reel-2026-v02";
const assetVersion = project.videoVersion ? `?v=${project.videoVersion}` : "";
const title = document.querySelector("#process-project");
const summary = document.querySelector("#process-summary");
const period = document.querySelector("#process-period");
const tools = document.querySelector("#process-tools");
const video = document.querySelector("#process-video");
const videoCaption = document.querySelector("#process-video-caption");
const comparisonContainer = document.querySelector("#process-comparison");
const breakdownSection = document.querySelector("#compositing-breakdown");
const breakdownStages = document.querySelector("#compositing-breakdown-stages");
const stageTemplate = document.querySelector("#compositing-stage-template");
let updateHangar;
if (projectId === "hangar") {
  const { createHangarBreakdown } = await import("./hangar-breakdown.js?v=wipe-6");
  updateHangar = createHangarBreakdown(breakdownStages);
  document.querySelector(".shot-notes").remove();
}
const steps = document.querySelector("#process-steps");
const stepsTitle = document.querySelector("#process-stages-title");
const caseSections = document.querySelectorAll("[data-tool-case]");
const backLinks = [document.querySelector("#process-back-top"), document.querySelector("#process-back-bottom")];
const identity = document.querySelector("#process-identity");
let comparison;

title.textContent = project.title;
period.textContent = project.period ?? "";
period.parentElement.hidden = !project.period;
tools.textContent = project.tools.join(" · ");
video.poster = `${mediaDirectory}/${projectId}.webp${assetVersion}`;
if (isTool) {
  document.querySelector(".process-main").classList.add("tool-process");
  document.querySelector("#process-category").textContent = project.category;
  document.querySelector("#process-stages-label").hidden = true;
  document.querySelector("#process-intro").hidden = true;
  document.querySelector("#tool-case-background").hidden = false;
  document.querySelector("#tool-case-chapters").hidden = false;
  document.querySelector("#process-tool-download").hidden = false;
  document.querySelector("#process-instructions").hidden = false;
} else {
  document.querySelector(".process-main").classList.add("compositing-process");
  breakdownSection.hidden = false;
  if (project.comparison !== false) {
    comparisonContainer.hidden = false;
    comparison = createComparison(comparisonContainer);
    comparison.load(projectId);
    const film = video.closest(".process-film");
    film.classList.add("process-secondary-film");
    video.preload = "none";
    breakdownSection.after(film);
  }
  video.src = `${mediaDirectory}/${projectId}.mp4${assetVersion}`;
}

function renderBreakdown(lang) {
  breakdownStages.replaceChildren(...breakdown.map((stage) => {
    const fragment = stageTemplate.content.cloneNode(true);
    const [heading, description, caption] = stage[lang] ?? stage.ko;
    fragment.querySelector("h3").textContent = heading;
    fragment.querySelector("p").textContent = description;
    fragment.querySelector("figcaption").textContent = caption;
    fragment.querySelector(".stage-stills").append(...stage.stills.map((still) => {
      const image = document.createElement("img");
      image.src = `./assets/compositing-process/${still}.webp`;
      image.alt = "";
      image.width = 960;
      image.height = 540;
      image.loading = "lazy";
      image.decoding = "async";
      return image;
    }));
    return fragment;
  }));
}

function updateToolCase(copy, lang) {
  for (const section of caseSections) {
    const content = copy.caseStudy[section.dataset.toolCase];
    section.querySelector("h2").textContent = content.title;
    section.querySelector("p").textContent = content.description;
    section.querySelector("figcaption").textContent = content.caption;
  }

  const filename = project.demoVideos[lang] ?? project.demoVideos.ko;
  const source = `${mediaDirectory}/${filename}?v=final`;
  if (video.getAttribute("src") === source) return;
  const time = video.currentTime;
  const wasPlaying = !video.paused && !video.ended;
  video.src = source;
  if (time > 0) video.currentTime = time;
  if (wasPlaying) video.play().catch(() => {});
}

const projectOrder = Object.keys(projects);
const projectIndex = projectOrder.indexOf(projectId);
const neighbors = document.querySelector("#process-neighbors");
const noteTemplate = document.querySelector("#shot-note-template");

function setNeighbor(direction, offset, label, lang) {
  const id = projectOrder[(projectIndex + offset + projectOrder.length) % projectOrder.length];
  const entry = projects[id];
  const link = neighbors.querySelector(`[rel="${direction}"]`);
  link.href = `./process.html?project=${encodeURIComponent(id)}&lang=${lang}`;
  link.setAttribute("aria-label", `${label} · ${entry.title}`);
  link.querySelector("img").src = entry.overviewImage ?? `${mediaDirectory}/${id}.webp`;
  link.querySelector(".model-neighbor-preview span").textContent = entry.title;
}

function renderNotes(lang) {
  const labels = notesLabels[lang] ?? notesLabels.ko;
  const heading = document.querySelector("#shot-notes-title");
  if (!heading) return;
  heading.textContent = labels[0];
  const entries = compositingNotes[projectId].map((entry, index) => {
    const [title, ...paragraphs] = entry[lang] ?? entry.ko;
    const article = noteTemplate.content.cloneNode(true);
    article.querySelector(".shot-number").textContent = String(index + 1).padStart(2, "0");
    article.querySelector(".shot-topic").textContent = title;
    article.querySelectorAll("dl > div").forEach((row, i) => {
      row.querySelector("dt").textContent = labels[i + 1];
      row.querySelector("dd").textContent = paragraphs[i];
    });
    return article;
  });
  document.querySelector("#shot-notes-list").replaceChildren(...entries);
}

function renderNeighbors(lang) {
  neighbors.setAttribute("aria-label", (notesLabels[lang] ?? notesLabels.ko)[4]);
  setNeighbor("prev", -1, translate("modelPrevious", "이전 작품"), lang);
  setNeighbor("next", 1, translate("modelNext", "다음 작품"), lang);
}

function updateLanguage() {
  const copy = translate(projectId, project);
  const lang = document.documentElement.lang;
  renderNotes(lang);
  renderNeighbors(lang);
  summary.textContent = copy.summary;
  videoCaption.textContent = isTool ? translate("toolDemo", "실행 영상") : translate("processVideo", "작품 영상");
  stepsTitle.textContent = isTool ? translate("toolSteps", "사용 방법") : translate("processTitle", "제작과정");
  if (isTool) {
    steps.replaceChildren(...copy.steps.map((step, index) => {
      const item = document.createElement("li");
      const number = document.createElement("span");
      number.className = "process-step-number";
      number.setAttribute("aria-hidden", "true");
      number.textContent = String(index + 1).padStart(2, "0");
      const text = document.createElement("p");
      text.textContent = step;
      item.append(number, text);
      return item;
    }));
    updateToolCase(copy, lang);
  } else {
    if (updateHangar) updateHangar(lang);
    else renderBreakdown(lang);
    comparison?.refreshLanguage();
  }
  for (const link of backLinks) link.href = `./index.html?project=${encodeURIComponent(projectId)}&lang=${lang}#selected-work`;
  identity.href = `./index.html?lang=${lang}#about`;
  document.title = `${project.title} — ${isTool ? videoCaption.textContent : stepsTitle.textContent} · Ja Min Yu`;
}

updateLanguage();
onLanguageChange(updateLanguage);
