import { roomStudy } from "./room-study.js?v=126";
import { shotCopy } from "./shot-copy.js?v=143";
import { localize } from "./locale.js?v=contact-layout-137";
import { createSceneProgress, startViewer, whenApproaching } from "./scene-loader.js?v=portfolio-123";

const folder = "./assets/compositing-process/";
const span = key => `<span data-shot="${key}"></span>`;
const img = file => `<img loading="lazy" decoding="async" draggable="false" alt="" src="${folder}${file}${file.endsWith(".avif") ? "" : ".webp"}">`;
function finding(label, title, body) {
  return `<div class="finding"><b lang="en">${label}</b><h4 data-shot="${title}"></h4><p data-shot="${body}"></p></div>`;
}
function chapter(n, id, title, media) {
  const study = ["tracking","shadow","face"].includes(id);
  return `<section aria-labelledby="hg-${id}">
    <header class="hg-intro${study ? " case-heading" : ""}">
      <div><p class="eyebrow">0${n} &nbsp; / &nbsp; ${span(id)}</p>
        <h3 lang="en" id="hg-${id}">${title}</h3></div>
      ${study ? `<div class="solve">${finding("Problem",id+"Problem",id+"A")}${finding("Solution",id+"Solution",id+"B")}</div>` : `<div><p data-shot="${id}A"></p>${shotCopy[id+"B"] ? `<p data-shot="${id}B"></p>` : ""}</div>`}
    </header>
    ${media}
  </section>`;
}

function wipe(a, b, ratio, before=a, after=b, style="", cut=47) {
  return `<figure class="shot-pair ${style}">
    <div class="hg-wipe" style="--cut:${cut}%;aspect-ratio:${ratio}">
      ${img(a)}${img(b)}
      <span class="hg-divider" aria-hidden="true"><i></i></span>
      <input type="range" min="0" max="100" step="1" value="${cut}" data-compare="${before} ${after}">
    </div>
    <figcaption>${span(before)}${span(after)}</figcaption>
  </figure>`;
}

function strip(files, style, labels=files) {
  return `<div class="shot-strip ${style}">${files.map((f,i) => `<figure>${img(f)}
    <figcaption>${files.length>=3 ? '<b>0'+(i+1)+'</b>' : ''}${span(labels[i])}</figcaption>
  </figure>`).join("")}</div>`;
}

// Roto22 and Roto21 in Remove_YJM_v014. Map the reference splines with
// the same planar matrix to the common clean plate (breakdown frame 153).
// Coordinates are in the original full-HD gate. The viewBox crops to the wall.
const shapes = [
  "M353.3 -4.5C348.4 5.3 327.6 55.7 332.6 68.7C337.6 81.6 337.3 168.4 345.5 179.8C353.6 191.2 362.2 224.2 347.8 242.4C333.3 260.7 337.1 284.5 343.5 304.8C349.9 325.1 290.6 390.5 338.2 539.2C385.5 686.9 313.7 635.5 313.7 635.5C313.7 635.5 255.8 665.1 289 742C322.1 818.6 280.2 980.6 320.6 991.9C360.8 1003.1 381.5 954 362.6 1048.1C343.6 1142.6 334.5 1184.1 336.3 1184C338.1 1183.9 477.1 1164 477.1 1166.2C477.1 1168.3 446.5 1082.5 461.7 1073.3C476.9 1064 472.2 987.7 446.4 998.3C420.4 1009.1 415.8 992.2 428.3 942.6C440.8 893.2 457.2 889.9 486.6 896.3C515.8 902.7 518 838.8 513.5 823.1C509 807.4 536 682.6 464.4 700.6C391.9 718.8 418 707.7 422 643.3C424.6 600.3 446.8 479.1 445 438C443.1 396.8 410.9 281.9 417.1 247.2C423.3 212.6 430.5 188.6 421.4 93.6C412.3 -1.3 380.3 -9.6 380.3 -9.6C380.3 -9.6 358.3 -14.3 353.3 -4.5Z",
  "M887.6 110.9C874.4 101.3 824.4 75.5 826.8 62.4C829.2 49.3 822.5 -33.4 822.5 -33.4C822.5 -33.4 789.1 -51.3 788.4 -28C787.7 -4.6 782.2 73.4 798.1 87.2C814 101 881.2 138.9 881.2 138.9C881.2 138.9 900.8 120.4 887.6 110.9Z",
  "M990.9 910.7C987.5 893.6 980.9 870 971.6 881.5C962.3 893 965.9 961.9 978.4 954.8C991 947.7 994.2 927.8 990.9 910.7Z",
  "M1003.9 986.6C997.8 984.3 992.7 978 990.8 993.3C988.9 1008.6 984.3 1032.5 996.8 1025.3C1009.3 1018.1 1010 988.9 1003.9 986.6Z",
  "M891.8 977.3C886 974.9 873.7 991.9 875.9 1011.2C878.1 1030.6 884.7 1032.9 892.5 1019.7C900.2 1006.6 897.6 979.6 891.8 977.3Z"
];
function regions(later) {
  const key = later ? "late" : "early";
  return `<figure class="shot-${key}">
    <figcaption>
      <strong class="track-label" lang="en">Track ${later ? "B" : "A"}<small>${later ? "80–121 F" : "01–80 F"}</small></strong>
      ${span(key)}
    </figcaption>
    <svg viewBox="105 0 1056 1080" aria-hidden="true">
      <image href="${folder}plane.webp" x="105" width="1056" height="1080"/>
      <path d="${shapes.slice(0,2).join(' ')}" stroke="#ffd495" stroke-width="4" fill="#f7c16f" fill-opacity=".23"/>
      ${later ? `<g stroke="#89f5e1" fill="#75e4d6" stroke-linejoin="round">
        <path d="${shapes.slice(2).join(' ')}" stroke-width="4" fill-opacity=".36"/>
        <path d="M846 894v-36h36m120 0h36v36m0 125v36h-36m-120 0h-36v-36" stroke-width="3" fill="none"/>
      </g>` : ""}
    </svg>
  </figure>`;
}


// The two planar tracks share frame 80. Dissolve1's "which" is keyed
// at 0 on frame 80 and 1 on frame 81, so only the output is split 80:41.
function trackingFlow() {
  return `<div class="shot-strip shot-tracks">${regions(false)}${regions(true)}</div>
    <div class="track-flow" lang="en" aria-hidden="true">
      <div class="track-pins">
        <div>Planar Track A</div>
        <div>Planar Track B</div>
      </div>
      <div class="track-join">
        <svg width="24" height="16" viewBox="0 0 24 16" fill="none" stroke-width="2">
          <path d="M1 2H5C10 2 14 14 19 14H23" stroke="#ffd495"/>
          <path d="M1 14H5C10 14 14 2 19 2H23" stroke="#89ead6"/>
        </svg>Dissolve
      </div>
      <svg class="track-lead" viewBox="0 0 121 32" preserveAspectRatio="none">
        <path d="M60.5 0 C60.5 23 80 9 80 32" fill="none" stroke="currentColor" vector-effect="non-scaling-stroke"/>
      </svg>
      <div class="track-output">
        <div><span>01 F</span><b>A</b><span>80 F</span></div>
        <div><span>81 F</span><b>B</b><span>121 F</span></div>
      </div>
    </div>
    <p class="shot-note-line" data-shot="same"></p>`;
}

const matteStages = [
  ["matte","Luma Key"], ["grow","FilterErode"], ["shrink","FilterErode"],
  ["soften","Blur"], ["stabilize","TemporalMedian"]
];

function shadowSteps() {
  const arrow = '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M7 4l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
  return `<ol class="shadow-strip" aria-labelledby="hg-shadow">
    ${matteStages.map(([key],i) => `<li>
      <button type="button" aria-haspopup="dialog">
        ${img("shadow_"+(i+1))}
        <span class="shadow-tag"><b>0${i+1}</b>${span(key)}</span>
      </button>
    </li>`).join("")}
  </ol>
  <dialog class="shadow-detail" aria-labelledby="shadow-caption">
    <div class="shadow-header">
      <span lang="en">Shadow Recovery</span>
      <form method="dialog"><button data-shot="closeLight"></button></form>
    </div>
    <div class="shadow-screen"></div>
    <div class="shadow-controls">
      <button type="button" data-step="-1">${arrow}</button>
      <span id="shadow-caption" aria-live="polite" aria-atomic="true"></span>
      <button type="button" data-step="1">${arrow}</button>
    </div>
  </dialog>`;
}

function mountShadowSteps(root, t) {
  const dialog = root.querySelector(".shadow-detail");
  const caption = dialog.querySelector("#shadow-caption");
  const frames = dialog.querySelector(".shadow-screen");
  const buttons = [...root.querySelectorAll(".shadow-strip button")];
  let index = 0;
  function show(i) {
    index = (i + buttons.length) % buttons.length;
    const [key, node] = matteStages[index];
    caption.textContent = `0${index+1} / 0${buttons.length}　${node} · ${t(key)}`;
    for (const [j,frame] of [...frames.children].entries()) frame.hidden = j !== index;
  }
  buttons.forEach((button,i) => {
    button.addEventListener("click", () => {
      if (!frames.childElementCount) {
        for (const tile of buttons) {
          const full = tile.querySelector("img").cloneNode();
          full.loading = "eager";
          frames.append(full);
        }
      }
      show(i);
      dialog.showModal();
    });
  });
  for (const button of dialog.querySelectorAll("[data-step]")) {
    button.addEventListener("click", () => show(index + Number(button.dataset.step)));
  }
  dialog.addEventListener("keydown", e => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    show(index + (e.key === "ArrowLeft" ? -1 : 1));
  });
  dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
  return () => {
    dialog.querySelector('[data-step="-1"]').setAttribute("aria-label", t("prevMatte"));
    dialog.querySelector('[data-step="1"]').setAttribute("aria-label", t("nextMatte"));
    if (dialog.open) show(index);
  };
}

// Illustrative patch guides aligned to the 6.12 s source crop (414 x 474).
function patchPair() {
  return `<div class="shot-strip patch-pair">
    <figure>
      <div class="patch-frame">${img("source-612")}
        <svg id="patch-guides" viewBox="0 0 414 474" aria-hidden="true" focusable="false">
          <path d="M146 116 Q150 112 152 122 L149 158 Q147 165 143 159 Z"/>
          <path d="M157 118 Q161 111 164 121 L169 150 Q169 159 164 155 Z"/>
          <path d="M176 111 Q180 108 181 116 L184 137 Q182 146 178 137 Z"/>
          <path d="M82 209 Q99 218 132 202 Q140 202 135 209 Q106 227 83 217 Q77 213 82 209Z"/>
          <path d="M186 196 Q188 191 196 196 Q220 205 245 196 Q255 195 249 202 Q226 216 203 207 Q189 204 186 196Z"/>
          <path d="M245 195 Q263 184 267 186 Q273 190 253 198 Q245 201 245 195Z"/>
          <path d="M119 248 Q127 244 119 258 Q103 276 106 300 Q108 319 101 314 Q89 291 102 269 Z"/>
          <path d="M191 239 Q198 235 208 251 Q239 285 228 305 Q223 315 222 301 Q223 277 203 258 Q188 244 191 239Z"/>
          <path d="M136 265 Q156 270 175 263 Q184 264 176 270 Q158 277 138 272 Q132 270 136 265Z"/>
          <path d="M140 271 Q145 267 150 280 Q147 286 140 271Z M158 273 Q162 267 162 281 Q157 287 158 273Z M176 270 Q182 265 176 280 Q170 283 176 270Z"/>
        </svg>
      </div>
      <figcaption><span>${span("source")} · 6.12s</span>
        <button type="button" class="patch-toggle" aria-controls="patch-guides"
          aria-expanded="true" data-shot="hideAreas"></button>
      </figcaption>
    </figure>
    <figure>${img("whik-612")}<figcaption>${span("whikLabel")}</figcaption></figure>
    <figure>${img("final-612")}<figcaption><span>${span("retouched")} · 6.12s</span></figcaption></figure>
  </div>`;
}

function lightReferences() {
  const views = [["whik-studio", "WHIK Studio", "lightMood"], ["nuke-highlight", "Nuke", "highlights"]];
  return `<div class="shot-strip light-references">
    ${views.map(([file, tool, label]) => `<figure>
      <button type="button" aria-haspopup="dialog" aria-labelledby="label-${file}">${img(file)}</button>
      <figcaption id="label-${file}"><strong lang="en">${tool}</strong>${span(label)}</figcaption>
    </figure>`).join("")}
    <dialog class="light-detail" aria-labelledby="light-caption">
      <div><span id="light-caption"></span><form method="dialog"><button data-shot="closeLight"></button></form></div>
      <img alt="" width="799" height="426">
    </dialog>
  </div>`;
}

// The four plates share a 24 fps timebase, frame 122 (zero-based) and the
// same 424 × 368 crop. Rest each divider clear of the actor's face.
function relightPair() {
  return `<div class="shot-strip relight-pair">
    <div><h4>${span("day")}</h4>
      ${wipe("laundry-07.avif","laundry-08.avif","424/368","correction","lightingDetail","relight-wipe relight-day",24)}</div>
    <div><h4>${span("afterOutage")}</h4>
      ${wipe("laundry-10.avif","laundry-11.avif","424/368","lightReflection","humanLight","relight-wipe relight-night",24)}</div>
  </div>`;
}

function mountLightReferences(root) {
  const dialog = root.querySelector(".light-detail");
  for (const button of root.querySelectorAll(".light-references figure button")) {
    button.addEventListener("click", () => {
      dialog.querySelector("img").src = button.querySelector("img").src;
      dialog.querySelector("#light-caption").textContent =
        [...button.nextElementSibling.children].map(el => el.textContent).join(" · ");
      dialog.showModal();
    });
  }
  dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
}

// Corresponding frames in the no-text reel, original plate 1555 and final 1420.
// The original actor is revealed through an inset, feathered holdout. Keep the
// final background, fine edge hairs and column in place throughout the A/B.
function gradeStudy() {
  return `<figure class="grade-study">
    <button type="button" class="grade-screen" aria-describedby="grade-caption">
      <svg class="grade-frame" viewBox="0 0 960 540" aria-hidden="true">
        <defs>
          <filter id="grade-soften" x="-5%" y="-5%" width="110%" height="110%">
            <feGaussianBlur stdDeviation="1.65"/>
          </filter>
          <mask id="grade-subject" maskUnits="userSpaceOnUse" x="0" y="0" width="960" height="540">
            <path fill="white" filter="url(#grade-soften)" d="
              M349 547 L354 493 Q343 508 328 517 C300 535 268 501 274 470
              L280 436 278 420 288 405 288 382 298 395 308 363 319 331
              Q318 313 347 309 L356 289 378 278 392 269 410 255
              Q395 249 377 222 L376 243 388 274 370 268 356 250 347 272
              322 265 Q317 244 325 222 L321 153 Q321 117 345 94
              C354 65 373 39 410 42 C460 44 492 73 514 112
              Q550 163 541 213 L554 238 Q605 253 620 260
              Q635 266 642 289 C656 304 659 330 655 355
              Q664 359 662 371 L659 381 Q675 421 666 470 L655 527
              Q651 534 634 544 Z"/>
          </mask>
          <clipPath id="grade-band">
            <path data-sweep d="M0 0H302L842 540H540Z"/>
          </clipPath>
        </defs>
        <image id="grade-final" href="${folder}final.webp?v=105" width="960" height="540"/>
        <image href="${folder}street.webp?v=105" width="960" height="540" mask="url(#grade-subject)"/>
        <use href="#grade-final" clip-path="url(#grade-band)"/>
        <path data-sweep d="M0 0L540 540M302 0L842 540" stroke="currentColor"
              stroke-opacity=".87" stroke-width="1.3" vector-effect="non-scaling-stroke" fill="none"/>
      </svg>
      <span class="grade-play" aria-hidden="true">
        <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor">
          <path class="grade-pause-icon" d="M4 3h3v12H4zM11 3h3v12h-3z"/>
          <path class="grade-play-icon" d="M4 2L16 9 4 16Z"/>
        </svg>
      </span>
    </button>
    <figcaption id="grade-caption">
      <span class="grade-key">${span("gradeAfter")}</span>
      ${span("gradeNote")}
    </figcaption>
  </figure>`;
}

function mountGrade(grade, t) {
  const button = grade.querySelector(".grade-screen");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let paused = motion.matches;
  let visible = !("IntersectionObserver" in window);
  function sync() {
    grade.classList.toggle("is-running", visible && !paused && !document.hidden);
    button.classList.toggle("is-paused", paused);
    button.setAttribute("aria-label", t(paused ? "gradePlay" : "gradePause"));
  }
  button.addEventListener("click", () => { paused = !paused; sync(); });
  motion.addEventListener("change", () => { paused = motion.matches; sync(); });
  document.addEventListener("visibilitychange", sync);
  if (!visible) new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(button);
  sync();
  return sync;
}

function processLoop(file) {
  const version = file === "spline" ? "106" : "104";
  return `<video class="hg-loop" muted playsinline loop preload="metadata" tabindex="0" role="button"
    aria-keyshortcuts="Space Enter" width="1280" height="720"
    poster="${folder}${file}.webp?v=104" src="${folder}${file}.mp4?v=${version}"></video>`;
}

const chapters = {
  laundromat: () =>
    chapter(1, "model", "3D Modeling",
      wipe("wash-render.avif","wash-wire-aligned.avif","1920/1026","washRender","washWire","wash-compare",50) +
      '<div data-laundry></div><div data-room></div>') +
    chapter(2, "night", "Day for Night", wipe("day","outage","16/9","day","outage","day-night") + lightReferences()) +
    chapter(3, "relight", "Character Relighting", relightPair()),
  cleanup: () =>
    chapter(1, "tracking", "Segmented Tracking", trackingFlow()) +
    chapter(2, "shadow", "Shadow Recovery", wipe("flat","shadows","896/560") + shadowSteps()),
  "de-aging": () =>
    `<section class="test-flow" aria-labelledby="copycat-heading">
      <p class="eyebrow">01 &nbsp; / &nbsp; INITIAL APPROACH</p><h3 id="copycat-heading">CopyCat Test</h3>
      <div class="solve test-comparison">
        ${finding("Problem","testProblem","testIssue")}
        ${finding("Solution","testSolution","whikStep")}
      </div>
      <figure class="test-screen">
        <video class="copycat-film" muted playsinline loop controls preload="metadata" aria-label="CopyCat Test" src="${folder}copycat.mp4"></video>
      </figure>
    </section>` +
    chapter(2, "face", "Face Map", patchPair()) +
    chapter(3, "beauty", "Facial Patch & Beauty Retouch", processLoop("beauty") + strip(["neck","skin","lines","contour"], "shot-beauty")),
  roto: () =>
    chapter(1, "roto", "Rotoscoping", processLoop("spline")) +
    chapter(2, "color", "Color Matching", gradeStudy())
};

function showStill(viewer, stage) {
  stage.querySelector("canvas")?.remove();
  stage.classList.add("shot-static-view");
  viewer.querySelector("[data-texture-note]").hidden = true;
  viewer.querySelector("[data-still]").hidden = false;
  viewer.querySelector("#model-viewer-help").hidden = true;
  viewer.querySelector("[data-reset-view]").hidden = true;
  viewer.querySelector('[data-scene-mode="clay"]').hidden = true;
  const image = document.createElement("img");
  image.className = "hg-still";
  image.alt = "Everything Everywhere All at Once";
  stage.append(image);
  const modes = viewer.querySelectorAll('[data-scene-mode]:not([hidden])');
  function display(mode) {
    image.src = "./assets/modeling/laundry-" + (mode === "wire" ? "wire" : "full") + ".webp";
    for (const button of modes) button.setAttribute("aria-pressed", String(button.dataset.sceneMode===mode));
  }
  for (const button of modes) {
    button.disabled = false;
    button.addEventListener("click", () => display(button.dataset.sceneMode));
  }
  display("texture");
}

function mountLaundry(slot, study) {
  const viewer = document.querySelector("#hangar-viewer").content.firstElementChild.cloneNode(true);
  const info = viewer.querySelector("[data-texture-note]");
  info.removeAttribute("data-hcopy");
  info.dataset.i18n = "stationeryTextureNote";
  info.textContent = "Maya 씬의 UV에 원본 텍스처를 적용한 실시간 뷰입니다.";
  viewer.querySelector("[data-still]").dataset.shot = "fallback";
  const name = document.createElement("span");
  name.textContent = "Everything Everywhere All at Once";
  viewer.querySelector("h4").append(name);
  slot.append(viewer);
  localize(viewer);
  const stage = viewer.querySelector("[data-scene-stage]");
  const progress = createSceneProgress(stage);
  async function load() {
    progress.start();
    try {
      const [{modelingDetails},{modelCameras}] = await Promise.all([
        import("./modeling-details.js?v=portfolio-122"), import("./model-cameras.js?v=modeling-collection-v2")
      ]);
      await startViewer(stage, viewer, {...modelingDetails.laundry, study}, modelCameras.laundry, progress);
      progress.update(100);
    } catch {
      showStill(viewer, stage);
      const {modelingDetails} = await import("./modeling-details.js?v=portfolio-122");
      study.fallback(modelingDetails.laundry.scene);
    } finally { progress.hide(); }
  }
  whenApproaching(stage, load);
}

export function createShotBreakdown(root, id) {
  root.classList.add("hg", "shots");
  root.innerHTML = chapters[id]();
  const slot = root.querySelector("[data-laundry]");
  const study = slot && roomStudy(root.querySelector("[data-room]"), "laundry");
  if (slot) { mountLaundry(slot, study); mountLightReferences(root); }
  const grade = root.querySelector(".grade-study");
  const sliders = root.querySelectorAll("[data-compare]");
  for (const input of sliders) {
    input.addEventListener("input", () => input.parentElement.style.setProperty("--cut", input.value+"%"));
  }
  for (const player of root.querySelectorAll(".copycat-film")) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) continue;
    let resume = true;
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        if (resume) player.play().catch(() => {});
      } else if (!player.paused) {
        player.pause();
        resume = true;
      } else if (player.currentTime > 0) resume = false;
    }).observe(player);
  }
  const clip = root.querySelector(".hg-loop");
  let langIndex = 0;
  const t = key => shotCopy[key][langIndex];
  const updateGrade = grade && mountGrade(grade, t);
  const translateMatte = id === "cleanup" ? mountShadowSteps(root, t) : null;
  const guides = root.querySelector("#patch-guides");
  const toggleGuides = root.querySelector(".patch-toggle");
  toggleGuides?.addEventListener("click", () => {
    const show = guides.hasAttribute("hidden");
    guides.toggleAttribute("hidden", !show);
    toggleGuides.setAttribute("aria-expanded", String(show));
    toggleGuides.dataset.shot = show ? "hideAreas" : "showAreas";
    toggleGuides.textContent = t(toggleGuides.dataset.shot);
  });
  const clipLabel = () => clip?.setAttribute("aria-label",
    t((id === "de-aging" ? "beauty" : "") + (clip.paused ? "play" : "pause")));
  if (clip) {
    // Give each short face wipe time to read. The spline check runs at source speed.
    clip.defaultPlaybackRate = clip.playbackRate = id === "de-aging" ? .65 : 1;
    let enabled = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    let visible = !("IntersectionObserver" in window);
    const sync = () => {
      if (enabled && visible && !document.hidden) clip.play().catch(clipLabel);
      else clip.pause();
    };
    clip.addEventListener("play", clipLabel);
    clip.addEventListener("pause", clipLabel);
    const toggle = () => { enabled = clip.paused; sync(); };
    clip.addEventListener("click", toggle);
    clip.addEventListener("keydown", event => {
      if (event.key===" " || event.key==="Enter") { event.preventDefault(); toggle(); }
    });
    document.addEventListener("visibilitychange", sync);
    if (visible) sync();
    else new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(clip);
  }
  return lang => {
    langIndex = {ko:0,ja:1,en:2}[lang] ?? 0;
    translateMatte?.();
    updateGrade?.();
    if (slot) {
      study.language(lang);
      const category = document.querySelector("#process-category");
      category.lang = lang;
      category.textContent = t("room");
    }
    for (const el of root.querySelectorAll("[data-shot]")) el.textContent = t(el.dataset.shot);
    for (const input of sliders) {
      const [a,b] = input.dataset.compare.split(" ");
      input.setAttribute("aria-label", t("compare")+" · "+t(a)+" / "+t(b));
    }
    clipLabel();
  };
}
