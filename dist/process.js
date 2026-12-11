import { applyLanguage, onLanguageChange, translate } from "./locale.js?v=project-detail-v1";
import { projects } from "./projects.js?v=detail-layout";

applyLanguage();

const requested = new URLSearchParams(location.search).get("project");
const projectId = Object.hasOwn(projects, requested) ? requested : "hangar";
const project = projects[projectId];
const mediaDirectory = "./assets/reel-2026-v02";
const title = document.querySelector("#process-project");
const summary = document.querySelector("#process-summary");
const period = document.querySelector("#process-period");
const tools = document.querySelector("#process-tools");
const video = document.querySelector("#process-video");
const steps = document.querySelector("#process-steps");
const backLinks = [document.querySelector("#process-back-top"), document.querySelector("#process-back-bottom")];
const identity = document.querySelector("#process-identity");

title.textContent = project.title;
period.textContent = project.period;
tools.textContent = project.tools.join(" · ");
video.poster = `${mediaDirectory}/${projectId}.webp`;
video.src = `${mediaDirectory}/${projectId}.mp4${project.videoVersion ? `?v=${project.videoVersion}` : ""}`;

function updateLanguage() {
  const copy = translate(projectId, project);
  summary.textContent = copy.summary;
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
  const lang = document.documentElement.lang;
  for (const link of backLinks) link.href = `./index.html?project=${encodeURIComponent(projectId)}&lang=${lang}#selected-work`;
  identity.href = `./index.html?lang=${lang}#about`;
  document.title = `${project.title} — ${translate("processTitle", "제작과정")} · Ja Min Yu`;
}

updateLanguage();
onLanguageChange(updateLanguage);
