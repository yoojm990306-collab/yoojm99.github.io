import { applyLanguage, onLanguageChange, translate } from "./locale.js?v=contact-layout-137";
import { projects } from "./projects.js?v=shot-notes-1";
import { createComparison } from "./comparison.js?v=contact-layout-137";

applyLanguage();

const requested = new URLSearchParams(location.search).get("project");
const projectId = Object.hasOwn(projects, requested) ? requested : "hangar";
const project = projects[projectId];
const isTool = Boolean(project.caseStudy);
const hasComparison = !isTool && project.comparison !== false;
const mediaDirectory = "./assets/reel-2026-v02";
const assetVersion = project.videoVersion ? `?v=${project.videoVersion}` : "";
const title = document.querySelector("#process-project");
const summary = document.querySelector("#process-summary");
const period = document.querySelector("#process-period");
const tools = document.querySelector("#process-tools");
// Comparison shots use the wipe player, without an extra full-length clip.
const film = document.querySelector(".process-film");
if (hasComparison) film.remove();
const video = document.querySelector("#process-video");
const videoCaption = document.querySelector("#process-video-caption");
const comparisonContainer = document.querySelector("#process-comparison");
const breakdownSection = document.querySelector("#compositing-breakdown");
const breakdownStages = document.querySelector("#compositing-breakdown-stages");
let updateBreakdown, updateStudy;
if (projectId === "hangar") {
  const { createHangarBreakdown } = await import("./hangar-breakdown.js?v=137");
  updateBreakdown = createHangarBreakdown(breakdownStages);
} else if (isTool) {
  const { createPrecomp } = await import("./precomp.js?v=137");
  updateBreakdown = createPrecomp(breakdownStages);
} else {
  const { createShotBreakdown } = await import("./compositing-breakdowns.js?v=143");
  updateBreakdown = createShotBreakdown(breakdownStages, projectId);
  const variant = new URLSearchParams(location.search).get("face");
  if (projectId === "de-aging" && ["motion", "focus", "matte"].includes(variant)) {
    const style = document.createElement("link");
    style.rel = "stylesheet";
    style.href = "./face-study.css?v=108b";
    document.head.append(style);
    const { setupFaceStudy } = await import("./face-study.js?v=108b");
    updateStudy = setupFaceStudy(breakdownStages, variant);
  }
}
breakdownSection.hidden = false;
const stepsTitle = document.querySelector("#compositing-breakdown-title");
const backLinks = [document.querySelector("#process-back-top"), document.querySelector("#process-back-bottom")];
const identity = document.querySelector("#process-identity");
let comparison;

title.textContent = project.title;
period.textContent = project.period ?? "";
period.parentElement.hidden = !project.period;
tools.textContent = project.tools.join(" · ");
if (video && !isTool) video.poster = `${mediaDirectory}/${projectId}.webp${assetVersion}`;
if (isTool) {
  document.querySelector(".process-main").classList.add("tool-process");
  document.querySelector("#process-category").textContent = project.category;
  stepsTitle.hidden = true;
  document.querySelector("#process-tool-download").hidden = false;
} else {
  document.querySelector(".process-main").classList.add("compositing-process");
  if (hasComparison) {
    comparisonContainer.hidden = false;
    comparison = createComparison(comparisonContainer);
    comparison.load(projectId);
  } else {
    video.src = `${mediaDirectory}/${projectId}.mp4${assetVersion}`;
  }
}

function updateDemo(lang) {
  const filename = project.demoVideos[lang] ?? project.demoVideos.ko;
  video.poster = `${mediaDirectory}/tool-cover-${project.demoVideos[lang] ? lang : "ko"}.webp`;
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
function setNeighbor(direction, offset, label, lang) {
  const id = projectOrder[(projectIndex + offset + projectOrder.length) % projectOrder.length];
  const entry = projects[id];
  const link = neighbors.querySelector(`[rel="${direction}"]`);
  link.href = `./process.html?project=${encodeURIComponent(id)}&lang=${lang}`;
  link.setAttribute("aria-label", `${label} · ${entry.title}`);
  link.querySelector("img").src = entry.overviewImage ?? `${mediaDirectory}/${id}.webp`;
  link.querySelector(".model-neighbor-preview span").textContent = entry.title;
}

function renderNeighbors(lang) {
  neighbors.setAttribute("aria-label", ({ko:"다른 Nuke 작품", ja:"他のNuke作品", en:"Other Nuke projects"})[lang]);
  setNeighbor("prev", -1, translate("modelPrevious", "이전 작품"), lang);
  setNeighbor("next", 1, translate("modelNext", "다음 작품"), lang);
}

function updateLanguage() {
  const copy = translate(projectId, project);
  const lang = document.documentElement.lang;
  renderNeighbors(lang);
  summary.textContent = copy.summary;
  if (videoCaption) videoCaption.textContent = isTool ? translate("toolDemo", "실행 영상") : translate("processVideo", "작품 영상");
  if (isTool) updateDemo(lang);
  updateBreakdown?.(lang);
  updateStudy?.(lang);
  comparison?.refreshLanguage();
  for (const link of backLinks) link.href = `./index.html?project=${encodeURIComponent(projectId)}&lang=${lang}#selected-work`;
  identity.href = `./?lang=${lang}#top`;
  document.title = `${project.title} — ${isTool ? videoCaption.textContent : stepsTitle.textContent} · Ja Min Yu`;
}

updateLanguage();
onLanguageChange(updateLanguage);

// These chapters are mounted asynchronously, after native fragment navigation.
if (updateBreakdown && /^#(hg-[a-z-]+|wipe-lens|wipe-glass)$/.test(location.hash)) {
  const anchor = document.getElementById(location.hash.slice(1));
  const target = anchor?.closest(".hg-feature") ??
    (location.hash.startsWith("#wipe-") ? anchor : anchor?.closest("section"));
  requestAnimationFrame(() => target?.scrollIntoView({block: "start"}));
}
