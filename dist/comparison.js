import { localize, translate } from "./locale.js?v=contact-layout-137";
import { projects } from "./projects.js?v=compositing-review-v1";

const mediaDirectory = "./assets/reel-2026-v02";
const template = document.createElement("template");
template.innerHTML = `
  <div class="comparison-stage">
      <canvas aria-hidden="true"></canvas>
      <video class="comparison-source" muted playsinline loop preload="none" aria-hidden="true" tabindex="-1"></video>
      <div class="comparison-divider" aria-hidden="true"><span>‹ ›</span></div>
      <input class="comparison-wipe" type="range" min="0" max="100" value="50" aria-label="원본과 합성 결과의 경계선"
        data-i18n="comparisonDivider" data-i18n-attribute="aria-label">
      <button class="viewer-control comparison-play" type="button" aria-label="재생" disabled>
        <span class="play-icon" aria-hidden="true"></span>
      </button>
    </div>
    <div class="comparison-transport">
      <input class="comparison-time" type="range" min="0" max="1" step="0.001" value="0" aria-label="비교 영상 재생 위치"
        data-i18n="comparisonPosition" data-i18n-attribute="aria-label" disabled>
      <span class="comparison-clock">0.00 / 0.00</span>
    </div>
    <p class="comparison-help" data-i18n="comparisonHelp">왼쪽은 원본, 오른쪽은 합성 결과예요. 재생 중에도 세로 바를 움직일 수 있어요.</p>
    <p class="comparison-error" role="status" data-i18n="comparisonError" hidden>비교 영상을 불러오지 못했어요.</p>
`;

export function createComparison(container) {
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
    const version = projects[projectId].videoVersion ?? "clean";
    clip.muted = true;
    clip.preload = "metadata";
    clip.src = `${path}.mp4?v=${version}`;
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
    poster.src = `${path}.webp?v=${version}`;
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
