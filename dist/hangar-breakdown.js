import { hangarModels } from "./hangar-models.js?v=studio-98";
import { hangarCopy } from "./hangar-copy.js?v=glass-loop-2";
import { localize, translate } from "./locale.js?v=contact-layout-v1";
import { createSceneProgress } from "./scene-loader.js?v=frame-4";

const assets = "./assets/hangar/";

function chapter(number, name, key) {
  return `<header class="hg-intro">
    <div><p class="eyebrow" lang="en">${number} &nbsp; / &nbsp; <span data-hcopy="${key}"></span></p>
    <h3 lang="en" id="hg-${key}">${name}</h3></div>
    <div><p data-hcopy="${key === 'modeling' ? 'model' : key}Intro"></p>
    <p data-hcopy="${key === 'modeling' ? 'model' : key}Body"></p></div>
  </header>`;
}

// Zero-based source frames from the 23.976 fps reel, at native 1920 × 1080.
// Glass: breakdown 259 matches the clean take at 74 (not breakdown 269).
// Lens: 219 matches clean frame 33. Only reveal the lights from frame 229,
// keeping the people, foreground desk and camera framing locked to 219.
function comparison(id) {
  const plate = id === "lens" ? "lens-plate" : "glass-after";
  const frame = (file, className = "") =>
    `<img class="${className}" src="${assets}${file}.webp?v=wipe-6" width="1920" height="1080" alt="" loading="lazy" draggable="false">`;
  return `<div id="wipe-${id}" class="hg-wipe hg-${id}" style="--cut:45%">
    <div class="hg-frames" aria-hidden="true">
      ${frame(id + "-before")}
      <div class="hg-clean-top">${frame(plate)}</div>
      <div class="hg-clean-bottom">${frame(plate)}${frame("composite","hg-rail")}</div>
      <div class="hg-reveal">${frame(id + "-after")}</div>
    </div>
    <span class="hg-divider" aria-hidden="true"><i></i></span>
    <input type="range" min="0" max="100" step="0.1" value="45" data-wipe="${id}">
  </div>`;
}

// A still per mode keeps the actual Maya model visible when WebGL is unavailable.
function useStills(viewer, id, name) {
  const stage = viewer.querySelector("[data-scene-stage]");
  const image = new Image();
  image.alt = name;
  image.className = "hg-still";
  image.onerror = () => {
    image.hidden = true;
    stage.querySelector("[data-scene-error]").hidden = false;
  };
  image.onload = () => {
    image.hidden = false;
    stage.querySelector("[data-scene-error]").hidden = true;
  };
  stage.querySelector("canvas")?.remove();
  stage.append(image);
  viewer.querySelector("[data-reset-view]").hidden = true;
  viewer.querySelector(".model-viewer-help").hidden = true;
  viewer.querySelector("[data-still]").hidden = false;
  const buttons = viewer.querySelectorAll("[data-scene-mode]");
  const visor = viewer.querySelector("[data-visor]");
  let currentMode;
  function show(mode) {
    currentMode = mode;
    for (const b of buttons) b.setAttribute("aria-pressed", String(b.dataset.sceneMode === mode));
    viewer.querySelector("[data-texture-note]").hidden = mode !== "texture";
    const model = visor?.getAttribute("aria-pressed") === "true" ? "shades" : id;
    image.src = assets + model + (mode === "texture" ? "" : "-" + mode) + ".webp?v=studio-98";
  }
  for (const b of buttons) {
    b.disabled = false;
    b.addEventListener("click", () => show(b.dataset.sceneMode));
  }
  if (visor) {
    visor.disabled = false;
    visor.addEventListener("click", () => {
      visor.setAttribute("aria-pressed", String(visor.getAttribute("aria-pressed") !== "true"));
      show(currentMode);
    });
  }
  show("texture");
}

function addViewer(container, id, name) {
  const viewer = document.querySelector("#hangar-viewer").content.firstElementChild.cloneNode(true);
  // Scope assistive labels, mode switches, and progress to this viewer.
  for (const el of [viewer, ...viewer.querySelectorAll("[id],[aria-labelledby],[aria-describedby]")]) {
    for (const key of ["id", "aria-labelledby", "aria-describedby"]) {
      if (el.hasAttribute(key)) el.setAttribute(key, id + "-" + el.getAttribute(key));
    }
  }
  const heading = viewer.querySelector("h4");
  heading.textContent = name;
  heading.lang = "en";
  const tag = document.createElement("span");
  tag.textContent = "3D Viewer";
  heading.append(tag);
  if (hangarModels[id].visor) {
    const visor = document.createElement("button");
    visor.type = "button";
    visor.className = "model-viewer-button";
    visor.dataset.visor = "";
    visor.dataset.hcopy = "visor";
    visor.disabled = true;
    visor.setAttribute("aria-pressed", "false");
    viewer.querySelector("[data-reset-view]").before(visor);
  }
  container.append(viewer);
  const stage = viewer.querySelector("[data-scene-stage]");
  const progress = createSceneProgress(stage);
  async function start() {
    progress.start();
    try {
      const { showModelScene } = await import("./model-viewer.js?v=studio-98");
      progress.update(3);
      const model = hangarModels[id];
      await showModelScene(stage, viewer, model, model.camera, progress);
      progress.update(100);
    } catch (error) {
      console.warn("Viewer unavailable", id, error);
      useStills(viewer, id, name);
    } finally {
      progress.hide();
    }
  }
  if (!("IntersectionObserver" in window)) return void start();
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(e => e.isIntersecting)) return;
    observer.disconnect();
    void start();
  }, {rootMargin: "240px"});
  observer.observe(stage);
}

export function createHangarBreakdown(root) {
  root.classList.add("hg");
  root.innerHTML = `
    <section aria-labelledby="hg-modeling">${chapter("01","3D Modeling","modeling")}
      <div class="hg-scenes"></div>
    </section>
    <section aria-labelledby="hg-aov">${chapter("02","AOV Compositing","aov")}
      <video class="hg-loop" muted autoplay loop playsinline preload="metadata" width="1920" height="1080"
        tabindex="0" aria-keyshortcuts="Space Enter" poster="${assets}aov-poster.webp" src="${assets}aov.mp4"></video>
      ${comparison("lens")}
    </section>
    <section aria-labelledby="hg-glass">${chapter("03","Glass Reflection","glass")}
      <figure class="hg-mask">
        <svg class="hg-mask-frame" viewBox="0 0 1920 1080" role="img" id="hg-glass-mask">
          <defs>
            <mask id="hg-pane" maskUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080" mask-type="luminance">
              <image width="1920" height="1080" href="${assets}mask.webp" style="filter: invert(1)"/>
            </mask>
          </defs>
          <image class="hg-beauty" width="1920" height="1080" href="${assets}beauty.webp"/>
          <!-- Cut through the solid lower sill to exclude the floor from the inverted matte. -->
          <path class="hg-selection" d="M0 0H1920V961L0 935Z" mask="url(#hg-pane)"/>
        </svg>
        <figcaption><h4 lang="en">Cryptomatte</h4><p data-hcopy="mask"></p>
          <button type="button" class="model-viewer-button" aria-controls="hg-glass-mask" aria-pressed="false"></button>
        </figcaption>
      </figure>
      ${comparison("glass")}
    </section>`;
  const scenes = root.querySelector(".hg-scenes");
  addViewer(scenes, "robot", "Gurren Lagann");
  addViewer(scenes, "hangar", "Hangar");
  localize(root);

  const matte = root.querySelector(".hg-mask-frame");
  const overlay = root.querySelector(".hg-mask button");
  let copy = hangarCopy.ko;
  function updateMask() {
    const showRender = overlay.getAttribute("aria-pressed") === "true";
    matte.classList.toggle("is-overlay", showRender);
    matte.setAttribute("aria-label", showRender ? copy.overlayAlt : copy.maskAlt);
    overlay.textContent = showRender ? copy.maskOnly : copy.overlay;
  }
  overlay.addEventListener("click", () => {
    overlay.setAttribute("aria-pressed", String(overlay.getAttribute("aria-pressed") !== "true"));
    updateMask();
  });

  const clip = root.querySelector(".hg-loop");
  clip.muted = true;
  clip.defaultPlaybackRate = clip.playbackRate = 0.8;
  let inView = !("IntersectionObserver" in window);
  let userPaused = false;
  const updatePlayback = () => {
    const action = clip.paused ? translate("play", "재생") : translate("pause", "일시 정지");
    clip.setAttribute("aria-label", "AOV Compositing · " + action);
  };
  const syncPlayback = () => {
    if (!inView || document.hidden || userPaused) clip.pause();
    else clip.play().catch(updatePlayback);
  };
  const togglePlayback = () => {
    userPaused = !clip.paused;
    syncPlayback();
  };
  clip.addEventListener("play", updatePlayback);
  clip.addEventListener("pause", updatePlayback);
  clip.addEventListener("click", togglePlayback);
  clip.addEventListener("keydown", event => {
    if (event.key !== " " && event.key !== "Enter") return;
    event.preventDefault();
    if (!event.repeat) togglePlayback();
  });
  if ("IntersectionObserver" in window) {
    const visibility = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncPlayback();
    });
    visibility.observe(clip);
  }
  document.addEventListener("visibilitychange", syncPlayback);
  syncPlayback();

  const refresh = [...root.querySelectorAll(".hg-wipe")].map(figure => {
    const slider = figure.querySelector("input");
    // Reveal the stack as one piece so a slower image never flashes a caption.
    const frames = [...figure.querySelectorAll("img")];
    const ready = () => {
      if (!frames.every(img => img.complete)) return;
      if (frames.every(img => img.naturalWidth)) {
        figure.classList.add("is-ready");
      } else {
        // A partial download should never display misregistered footage.
        const plate = figure.querySelector(".hg-clean-top img");
        if (plate.naturalWidth) figure.replaceChildren(plate);
        else figure.hidden = true;
      }
    };
    for (const img of frames) {
      img.addEventListener("load", ready, {once: true});
      img.addEventListener("error", ready, {once: true});
    }
    ready();
    const update = () => {
      const position = slider.valueAsNumber;
      figure.style.setProperty("--cut", position + "%");
      slider.setAttribute("aria-label", copy[slider.dataset.wipe + "Compare"]);
      slider.setAttribute("aria-valuetext", copy.before + " " + Math.round(position) + "% · " + copy.after + " " + (100-Math.round(position)) + "%");
    };
    slider.addEventListener("input", update);
    slider.addEventListener("keydown", event => {
      if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
      event.preventDefault();
      const direction = event.key === "ArrowLeft" || event.key === "ArrowDown" ? -1 : 1;
      slider.valueAsNumber += direction * (event.shiftKey ? 10 : 1);
      update();
    });
    return update;
  });
  return lang => {
    copy = hangarCopy[lang] ?? hangarCopy.ko;
    updatePlayback();
    for (const node of root.querySelectorAll("[data-hcopy]")) node.textContent = copy[node.dataset.hcopy];
    for (const label of root.querySelectorAll(".eyebrow span")) label.lang = lang;
    updateMask();
    for (const update of refresh) update();
  };
}
