import { applyLanguage, localize, onLanguageChange, translate } from "./locale.js?v=work-details-v1";
import { projects } from "./projects.js?v=detail-layout";
import { setupModelingGallery } from "./modeling-gallery.js?v=modeling-hours-v1";

applyLanguage();

const mediaDirectory = "./assets/reel-2026-v02";
const template = document.querySelector("#comparison-template");

function projectVideoSource(projectId) {
  const version = projects[projectId].videoVersion;
  return `${mediaDirectory}/${projectId}.mp4${version ? `?v=${version}` : ""}`;
}

function createComparison(container) {
  container.append(template.content.cloneNode(true));
  localize(container);
  const stage = container.querySelector(".comparison-stage");
  const clip = container.querySelector(".comparison-source");
  const canvas = container.querySelector("canvas");
  const context = canvas.getContext("2d");
  const wipe = container.querySelector(".comparison-wipe");
  const play = container.querySelector(".comparison-play");
  const time = container.querySelector(".comparison-time");
  const clock = container.querySelector(".comparison-clock");
  const help = container.querySelector(".comparison-help");
  const error = container.querySelector(".comparison-error");

  help.id = `${container.id}-help`;
  wipe.setAttribute("aria-describedby", help.id);
  let poster;
  let frameRequest = null;

  function render() {
    const frame = clip.readyState >= 2 ? clip : poster;
    if (!frame) return;

    // Each source stores the synchronized before frame above the after frame.
    const width = frame.videoWidth ?? frame.naturalWidth;
    const height = (frame.videoHeight ?? frame.naturalHeight) / 2;
    if (!width || !height) return;
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }

    const split = Math.round(width * wipe.valueAsNumber / 100);
    context.drawImage(frame, 0, height, width, height, 0, 0, width, height);
    if (split > 0) {
      context.drawImage(frame, 0, 0, split, height, 0, 0, split, height);
    }
  }

  function updateTime() {
    if (!Number.isFinite(clip.duration) || clip.duration <= 0) return;
    time.max = String(clip.duration);
    time.value = String(clip.currentTime);
    setClock(clip.currentTime, clip.duration);
  }

  function setClock(current = 0, duration = 0) {
    clock.textContent = `${current.toFixed(2)} / ${duration.toFixed(2)}${translate("seconds", "초")}`;
  }

  function drawNextFrame() {
    frameRequest = null;
    render();
    if (clip.paused) return;
    frameRequest = clip.requestVideoFrameCallback
      ? clip.requestVideoFrameCallback(drawNextFrame)
      : requestAnimationFrame(drawNextFrame);
  }

  function stopFrames() {
    if (frameRequest === null) return;
    if (clip.cancelVideoFrameCallback) clip.cancelVideoFrameCallback(frameRequest);
    else cancelAnimationFrame(frameRequest);
    frameRequest = null;
  }

  function updateWipe() {
    stage.style.setProperty("--wipe", `${wipe.value}%`);
    render();
  }

  function updatePlayButton(playing) {
    play.classList.toggle("is-playing", playing);
    play.setAttribute("aria-label", playing ? translate("pause", "일시정지") : translate("play", "재생"));
  }

  function refreshLanguage() {
    updatePlayButton(!clip.paused);
    if (time.disabled) setClock();
    else updateTime();
  }

  function unload() {
    stopFrames();
    clip.pause();
    clip.removeAttribute("src");
    clip.load();
    poster = undefined;
  }

  function load(projectId, autoplay = false) {
    stopFrames();
    clip.pause();
    const path = `${mediaDirectory}/comparison/${projectId}`;
    clip.muted = true;
    clip.preload = "metadata";
    clip.src = `${path}.mp4?v=clean`;
    play.disabled = true;
    updatePlayButton(false);
    time.disabled = true;
    time.value = "0";
    setClock();
    error.hidden = true;
    wipe.value = "50";
    context.clearRect(0, 0, canvas.width, canvas.height);
    poster = new Image();
    poster.addEventListener("load", render, { once: true });
    poster.src = `${path}.webp?v=clean`;
    updateWipe();
    if (autoplay) clip.play().catch(() => {});
  }

  wipe.addEventListener("input", updateWipe);
  play.addEventListener("click", () => {
    if (clip.paused) clip.play().catch(() => {});
    else clip.pause();
  });
  time.addEventListener("input", () => { clip.currentTime = time.valueAsNumber; });
  clip.addEventListener("loadedmetadata", () => {
    play.disabled = false;
    time.disabled = false;
    updateTime();
  });
  clip.addEventListener("playing", () => {
    if (clip.paused) return;
    updatePlayButton(true);
    stopFrames();
    drawNextFrame();
  });
  clip.addEventListener("pause", () => {
    if (!clip.paused) return;
    updatePlayButton(false);
    stopFrames();
    render();
  });
  clip.addEventListener("loadeddata", render);
  clip.addEventListener("seeked", render);
  clip.addEventListener("timeupdate", updateTime);
  clip.addEventListener("error", () => {
    if (!clip.hasAttribute("src")) return;
    stopFrames();
    play.disabled = true;
    time.disabled = true;
    error.hidden = false;
  });

  refreshLanguage();
  return {
    load,
    unload,
    pause: () => clip.pause(),
    refreshLanguage
  };
}

function replaceSteps(list, steps) {
  list.replaceChildren(...steps.map((text) => {
    const item = document.createElement("li");
    item.textContent = text;
    return item;
  }));
}

function updateBreakdown(projectId, description, list) {
  const copy = translate(projectId, projects[projectId]);
  description.textContent = copy.summary;
  if (list) replaceSteps(list, copy.steps);
}

function addVideoPlayOverlay(clip) {
  const frame = clip.closest(".video-frame");
  const play = frame.querySelector(".video-play-overlay");

  function syncPlayOverlay() {
    if (!clip.paused && document.activeElement === play) clip.focus({ preventScroll: true });
    play.hidden = !clip.paused || Boolean(clip.error);
  }

  for (const event of ["play", "pause", "ended", "emptied", "error"]) {
    clip.addEventListener(event, syncPlayOverlay);
  }
  play.addEventListener("click", () => clip.play().catch(syncPlayOverlay));
  syncPlayOverlay();
  return frame;
}

const inlineComparisonContainer = document.querySelector("#inline-comparison");
const inlineComparison = createComparison(inlineComparisonContainer);
const inlineVideo = document.querySelector("#inline-video");
const inlineVideoFrame = addVideoPlayOverlay(inlineVideo);
const projectButtons = [...document.querySelectorAll("[data-project]")];
const selectedWork = document.querySelector("#selected-work");
const workCategory = document.querySelector("#work-category");
const workName = document.querySelector("#work-name");
const workTools = document.querySelector("#work-tools");
const workPeriod = document.querySelector("#work-period");
const workSummary = document.querySelector("#work-summary");
const processLink = document.querySelector("#process-link");
let selectedProject;

function selectProject(projectId) {
  if (projectId === selectedProject) return;
  selectedProject = projectId;
  const project = projects[projectId];
  for (const button of projectButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.project === projectId));
  }
  workCategory.textContent = "Compositing";
  workName.textContent = project.title;
  workPeriod.textContent = project.period;
  workTools.textContent = project.tools.join(" · ");
  updateBreakdown(projectId, workSummary);
  processLink.href = `./process.html?project=${encodeURIComponent(projectId)}&lang=${document.documentElement.lang}`;
  const canCompare = project.comparison !== false;
  inlineComparisonContainer.hidden = !canCompare;
  inlineVideoFrame.hidden = canCompare;
  inlineVideo.pause();
  if (canCompare) {
    inlineComparison.load(projectId);
  } else {
    inlineComparison.unload();
    inlineVideo.poster = `${mediaDirectory}/${projectId}.webp`;
    const source = projectVideoSource(projectId);
    if (inlineVideo.getAttribute("src") !== source) inlineVideo.src = source;
  }
}

for (const button of projectButtons) {
  button.addEventListener("click", (event) => {
    selectProject(button.dataset.project);
    seekPreview(Number(button.dataset.previewFrame) * 1001 / 24000);
    if (event.detail === 0) selectedWork.focus({ preventScroll: true });
    if (selectedWork.getBoundingClientRect().top > document.querySelector(".site-header").offsetHeight + 16) {
      selectedWork.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
}
const requestedProject = new URLSearchParams(location.search).get("project");
selectProject(Object.hasOwn(projects, requestedProject) ? requestedProject : "hangar");
const refreshModelingGallery = setupModelingGallery();

const viewer = document.querySelector("#viewer");
const video = document.querySelector("#viewer-video");
const viewerFrame = addVideoPlayOverlay(video);
const details = document.querySelector("#viewer-details");
const category = document.querySelector("#viewer-category");
const title = document.querySelector("#viewer-title");
const summary = document.querySelector("#viewer-summary");
const steps = document.querySelector("#viewer-steps");
const viewerToolbar = document.querySelector(".viewer-toolbar");
const comparisonToggle = document.querySelector("#comparison-toggle");
const comparisonContainer = document.querySelector("#dialog-comparison");
const dialogComparison = createComparison(comparisonContainer);
const shotPicker = document.querySelector("#comparison-shot-picker");
const shotSelect = document.querySelector("#comparison-shot");
const reelShots = Object.entries(projects).filter(([, project]) => project.comparison !== false);
let trigger;
let activeProject;
let resumeOnReturn = false;

for (const [id, project] of reelShots) {
  shotSelect.add(new Option(project.title, id));
}

function updateComparisonLabel() {
  if (comparisonContainer.hidden) comparisonToggle.textContent = translate("compare", "합성 전후 비교");
  else if (activeProject) comparisonToggle.textContent = translate("backToShot", "작업 영상으로 돌아가기");
  else comparisonToggle.textContent = translate("backToReel", "쇼릴로 돌아가기");
}

function closeComparison() {
  dialogComparison.unload();
  comparisonContainer.hidden = true;
  shotPicker.hidden = true;
  viewerFrame.hidden = false;
  updateComparisonLabel();
}

comparisonToggle.addEventListener("click", () => {
  if (!comparisonContainer.hidden) {
    closeComparison();
    if (resumeOnReturn) video.play().catch(() => {});
    return;
  }

  resumeOnReturn = !video.paused;
  const currentShot = reelShots.findLast(([, project]) => video.currentTime >= project.reelStart);
  const projectId = activeProject ?? currentShot?.[0] ?? reelShots[0][0];
  video.pause();
  viewerFrame.hidden = true;
  comparisonContainer.hidden = false;
  shotPicker.hidden = Boolean(activeProject);
  shotSelect.value = projectId;
  updateComparisonLabel();
  dialogComparison.load(projectId, true);
});
shotSelect.addEventListener("change", () => dialogComparison.load(shotSelect.value, true));

function openViewer(button, projectId) {
  const project = projects[projectId];
  trigger = button;
  activeProject = projectId;
  viewer.classList.toggle("viewer--showreel", !project);
  viewerToolbar.hidden = project?.comparison === false;
  title.textContent = project?.title ?? "Compositing Showreel";
  category.textContent = project?.category ?? "VFX Portfolio · 2026";
  details.hidden = !project;
  if (project) updateBreakdown(projectId, summary, steps);
  video.poster = `${mediaDirectory}/${projectId ?? "hero"}.webp`;
  video.src = projectId ? projectVideoSource(projectId) : `${mediaDirectory}/showreel.mp4?v=007`;
  inlineComparison.pause();
  inlineVideo.pause();
  hideViewfinder();
  viewer.scrollTop = 0;
  viewer.showModal();
  viewer.append(viewfinder);
  syncHero();
  video.play().catch(() => {});
}

const showreelButton = document.querySelector("[data-showreel]");
showreelButton.addEventListener("click", () => openViewer(showreelButton));
viewer.addEventListener("click", (event) => {
  if (event.target === viewer) viewer.close();
});
viewer.addEventListener("close", () => {
  hideViewfinder();
  document.body.append(viewfinder);
  if (!comparisonContainer.hidden) closeComparison();
  video.pause();
  video.removeAttribute("src");
  video.load();
  trigger?.focus({ preventScroll: true });
  syncHero();
});

const hero = document.querySelector("#showreel");
const viewfinder = document.querySelector(".viewfinder-focus");
const viewfinderPointer = window.matchMedia("(any-pointer: fine) and (forced-colors: none)");
const viewfinderControls = "a, button, input:not(.comparison-wipe), select, textarea, summary, label, video[controls], [contenteditable]";
let viewfinderPoint;
let viewfinderFrame;

function viewfinderMode(target, x, y) {
  if (!target || (viewer.open && (target === viewer || !viewer.contains(target)))) return;
  if (target === showreelButton) return "focus";
  if (target.closest(".project-card")) return "thumbnail";

  const playSurface = target.closest("[data-play-surface]");
  if (playSurface) {
    const rect = playSurface.querySelector(".play-button-disc").getBoundingClientRect();
    if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) {
      return "play";
    }
  }
  if (!target.closest(viewfinderControls)) return "focus";
}

function hideViewfinder() {
  viewfinderPoint = undefined;
  document.body.classList.remove("has-viewfinder");
}

document.addEventListener("pointermove", (event) => {
  if (!viewfinderPointer.matches || event.pointerType !== "mouse" || event.buttons) {
    hideViewfinder();
    return;
  }

  const mode = viewfinderMode(event.target, event.clientX, event.clientY);
  if (!mode) {
    hideViewfinder();
    return;
  }
  viewfinderPoint = { x: event.clientX, y: event.clientY, mode };
  if (viewfinderFrame !== undefined) return;

  viewfinderFrame = requestAnimationFrame(() => {
    viewfinderFrame = undefined;
    if (!viewfinderPoint) return;

    viewfinder.style.setProperty("--focus-x", `${viewfinderPoint.x}px`);
    viewfinder.style.setProperty("--focus-y", `${viewfinderPoint.y}px`);
    viewfinder.dataset.mode = viewfinderPoint.mode;
    document.body.classList.add("has-viewfinder");
  });
}, { passive: true });

document.documentElement.addEventListener("pointerleave", hideViewfinder);
document.addEventListener("pointerdown", hideViewfinder, { passive: true });
document.addEventListener("pointercancel", hideViewfinder);
window.addEventListener("blur", hideViewfinder);
document.addEventListener("scroll", () => {
  if (!viewfinderPoint) return;
  const { x, y } = viewfinderPoint;
  const mode = viewfinderMode(document.elementFromPoint(x, y), x, y);
  if (!mode) hideViewfinder();
  else {
    viewfinderPoint.mode = mode;
    viewfinder.dataset.mode = mode;
  }
}, { capture: true, passive: true });
viewfinderPointer.addEventListener("change", hideViewfinder);

const heroClip = document.querySelector("#hero-preview");
const previewControls = document.querySelector(".preview-controls");
const previewSeek = document.querySelector("#preview-seek");
const previewElapsed = document.querySelector("#preview-elapsed");
const previewDuration = document.querySelector("#preview-duration");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let heroEnabled = !reduceMotion.matches;
let heroVisible = false;
let pendingPreviewTime;

function loadPreview() {
  if (heroClip.hasAttribute("src")) return;
  heroClip.preload = "metadata";
  heroClip.src = `${mediaDirectory}/hero-preview.mp4?v=007`;
}

function syncHero() {
  const visible = heroVisible && !viewer.open && !document.hidden;
  if (visible) loadPreview();
  if (visible && heroEnabled) heroClip.play().catch(() => {});
  else heroClip.pause();
}

function formatPreviewTime(time) {
  const seconds = Math.floor(time);
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

function updatePreviewTimeline() {
  const duration = heroClip.duration;
  if (!Number.isFinite(duration) || duration <= 0) return;

  const current = heroClip.currentTime;
  if (!previewSeek.matches(":active")) previewSeek.value = String(current);
  previewElapsed.textContent = formatPreviewTime(current);
  const unit = translate("seconds", "초");
  previewSeek.setAttribute("aria-valuetext", `${Math.floor(current)}${unit} / ${Math.round(duration)}${unit}`);
}

function seekPreview(time) {
  loadPreview();
  if (heroClip.readyState < 1) {
    pendingPreviewTime = time;
    return;
  }
  heroClip.currentTime = time;
  updatePreviewTimeline();
}

previewControls.hidden = false;
previewSeek.addEventListener("keydown", (event) => {
  if (event.key !== " " || event.repeat) return;
  event.preventDefault();
  heroEnabled = heroClip.paused;
  syncHero();
});
previewSeek.addEventListener("input", () => seekPreview(previewSeek.valueAsNumber));
heroClip.addEventListener("loadedmetadata", () => {
  previewSeek.max = String(heroClip.duration);
  previewSeek.disabled = false;
  previewDuration.textContent = formatPreviewTime(Math.round(heroClip.duration));
  if (pendingPreviewTime !== undefined) {
    seekPreview(pendingPreviewTime);
    pendingPreviewTime = undefined;
  }
  updatePreviewTimeline();
});
heroClip.addEventListener("timeupdate", updatePreviewTimeline);
reduceMotion.addEventListener("change", () => {
  heroEnabled = !reduceMotion.matches;
  syncHero();
});
document.addEventListener("visibilitychange", syncHero);
new IntersectionObserver(([entry]) => {
  heroVisible = entry.isIntersecting;
  syncHero();
}, { threshold: .15 }).observe(document.querySelector(".showcase"));

const menuLinks = [...document.querySelectorAll(".section-nav a")];
const sections = [...document.querySelectorAll("#compositing, #modeling, #film-art, #about")];
const header = document.querySelector(".site-header");
let menuFrame;

function updateMenu() {
  menuFrame = undefined;
  const headerHeight = header.offsetHeight;
  const overHero = hero.getBoundingClientRect().bottom > headerHeight + 20;
  header.classList.toggle("over-hero", overHero);
  const currentSection = sections.findLast((section) => section.getBoundingClientRect().top <= headerHeight + 40);
  const atBottom = document.documentElement.scrollHeight - window.innerHeight - window.scrollY <= 2;
  const active = atBottom ? "about" : overHero ? "" : currentSection?.id;
  menuLinks.forEach((link) => {
    if (link.hash === `#${active}`) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}

function requestMenuUpdate() {
  if (menuFrame === undefined) menuFrame = requestAnimationFrame(updateMenu);
}

window.addEventListener("scroll", requestMenuUpdate, { passive: true });
window.addEventListener("resize", requestMenuUpdate);
window.addEventListener("hashchange", requestMenuUpdate);
updateMenu();
updateComparisonLabel();
onLanguageChange(() => {
  updateBreakdown(selectedProject, workSummary);
  const processUrl = new URL(processLink.href);
  processUrl.searchParams.set("lang", document.documentElement.lang);
  processLink.href = processUrl;
  if (viewer.open && activeProject) updateBreakdown(activeProject, summary, steps);
  updateComparisonLabel();
  inlineComparison.refreshLanguage();
  dialogComparison.refreshLanguage();
  updatePreviewTimeline();
  refreshModelingGallery();
  requestMenuUpdate();
});
