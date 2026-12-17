import { shotCopy } from "./shot-copy.js?v=107";
import { localize } from "./locale.js?v=contact-layout-v1";
import { createSceneProgress, startViewer, whenApproaching } from "./scene-loader.js?v=portfolio-104";

const folder = "./assets/compositing-process/";
const span = key => `<span data-shot="${key}"></span>`;
const img = file => `<img loading="lazy" decoding="async" draggable="false" alt="" src="${folder}${file}${file.endsWith(".avif") ? "" : ".webp"}">`;
function chapter(n, id, title, media) {
  return `<section aria-labelledby="hg-${id}">
    <header class="hg-intro">
      <div><p class="eyebrow">0${n} &nbsp; / &nbsp; ${span(id)}</p>
        <h3 lang="en" id="hg-${id}">${title}</h3></div>
      <div><p data-shot="${id}A"></p><p data-shot="${id}B"></p></div>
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
        <div>CornerPin2D <span>Stabilize</span></div>
        <div>CornerPin2D <span>Stabilize</span></div>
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

// Patch guides from anti_age_v006_Final: tracked splines projected into
// the 512 x 560 crop. Only active regions for this still, without feather.
function patchPair() {
  // Ship the patch positioning with its markup. Older cached sheets
  // still define a three-column layout for the retired face strip.
  return `<style>
.shots .patch-pair { grid-template-columns: repeat(2, minmax(0,1fr)); row-gap: 0; align-items: start; }
.patch-pair img { aspect-ratio: 512/560; }
.patch-pair figure + figure figcaption { color: var(--accent); }
.patch-pair .patch-frame { position: relative; }
.patch-pair .patch-frame svg {
  position: absolute; inset: 0; pointer-events: none;
  stroke: #ffda97; stroke-width: 1.05; fill: #f1b568; fill-opacity: .18;
}
.patch-pair .patch-frame svg[hidden] { display: none; }
.patch-toggle {
  grid-column: 1; grid-row: 1; align-self: end; justify-self: end;
  padding: 7px 12px; font: inherit; font-size: .83rem; color: var(--ink);
  background: transparent; border: 1px solid var(--line); cursor: pointer;
  min-height: 34px; margin-bottom: -5px;
}
.patch-toggle:hover, .patch-toggle[aria-expanded="true"] { color: var(--accent); border-color: var(--accent); }
.patch-pair figure:first-child { grid-area: 1 / 1; }
@media (max-width: 700px) {
  .patch-toggle { grid-column: 1/-1; grid-row: 2; justify-self: center; margin: 16px 0 0; min-height: 40px; }
  .patch-pair .patch-frame svg { stroke-width: 2.3; }
  .patch-pair figcaption { margin-top: 8px; }
  .patch-pair { column-gap: 8px; }
}
</style>
  <div class="shot-strip patch-pair">
    <figure>
      <div class="patch-frame">${img("face-src")}
        <svg id="patch-guides" viewBox="0 0 512 560" aria-hidden="true" focusable="false">
          <path d="M213.1 155.5C211.7 155.8 208.3 154.9 209.1 166.2C209.8 177.6 208.9 205.9 209.1 207.1C209.3 208.2 214.4 211 215.4 206C216.4 201 215.3 172.2 215.3 169.9C215.3 167.7 214.5 155.2 213.1 155.5Z"/>
          <path d="M232.4 155.3C231.7 159.6 236.8 188 240 188.7C243.2 190.2 245.1 185 245.4 183C245.7 181.1 239.9 158.9 239.1 155.9C238.2 152.9 233 151.7 232.4 155.3Z"/>
          <path d="M223 164.7C219.2 166.9 220.8 175 222.8 182C224.8 188.9 228 202.6 231.1 200.5C235.5 197.9 232.6 190.6 230.3 183.2C228.1 175.7 226.8 162.4 223 164.7Z"/>
          <path d="M259.1 304.3C258.3 305.5 255 311.6 254 314.8C253.1 318 249.2 327.7 251.9 327.5C254.6 327.4 257.8 325.3 260.1 319.4C264.4 308.2 265.5 305.6 263.9 303.8C262.7 302.4 259.9 303.1 259.1 304.3Z"/>
          <path d="M248.1 315.8C246.8 315.8 243.2 322.3 243.3 324.2C243.4 326 246 326.7 247.3 324.6C248.7 322.4 250 320.2 250.1 318.3C250.2 316.4 249.4 315.8 248.1 315.8Z"/>
          <path d="M230.2 311.8C227.2 310.1 227.1 320.8 227.3 323.2C227.4 325.6 229.8 328.4 231.2 325.4C232.6 322.3 233.5 313.6 230.2 311.8Z"/>
          <path d="M205.1 311.7C204.9 314.5 210.8 328 213 327.5C216.4 326.7 215.5 322.8 214.5 321C214 320.2 211.3 312.3 209.2 310.2C206.7 307.8 205.1 310.2 205.1 311.7Z"/>
          <path d="M239.1 306.4C236.6 306.9 221.3 309.1 214.7 307.9C208 306.7 202.9 309.7 206.5 312C210.1 314.3 226.6 315.6 235.5 314.2C243.8 312.9 250.6 310 251.9 306.6C253.2 303.2 241.6 305.9 239.1 306.4Z"/>
          <path d="M172.7 325C168.7 329.1 166.7 336.3 169.7 343.2C172.8 350.1 176.7 335 178.4 332.1C180.2 329.2 176.7 320.9 172.7 325Z"/>
          <path d="M194 295.4C191.7 295.9 178.4 316.6 177.1 330.3C175.8 343.9 181.4 368.5 187.4 368.5C193.4 368.5 192 356.9 190.3 351.3C185.7 339.9 192.5 326 193.8 320C194.6 316.8 198.6 311.2 199.5 304.2C200.3 298.2 196.8 294.8 194 295.4Z"/>
          <path d="M208.5 238C205.8 238 194.8 245.8 188.5 249.2C182.2 252.6 161.9 255.8 159.1 258.8C156.3 261.8 160.7 266.2 164.8 266.1C169 266 188.6 260.1 194.9 256.2C201.2 252.3 210.2 246.3 210.6 242.7C210.8 239.7 211.2 238 208.5 238Z"/>
          <path d="M151.9 249.4C150 249.4 145.9 250.3 147.1 254.3C148.3 258.3 152.8 273.5 161.6 271.6C170.4 269.8 162.3 259.5 162.3 259.5C162.3 259.5 153.7 249.4 151.9 249.4Z"/>
          <path d="M314.9 225.6C313.4 225.6 311.7 228.8 311.5 232.3C311.1 235.5 307.2 242.7 303.8 246C299.7 248.8 284.5 254 292.4 255.9C299.8 256.6 309.5 249.5 312 246.1C315.2 241.8 317.4 237.7 317.3 232.7C317.2 227.2 315.6 225.6 314.9 225.6Z"/>
          <path d="M253.1 235.4C250.9 234.2 244.8 231.8 244.6 234.8C244.3 237.9 252.4 250.1 256.3 252.3C260.1 254.4 285.2 265 291.9 258.8C299.6 252.1 279.5 252.8 267.6 247.2C259.7 243.5 253.9 235.8 253.1 235.4Z"/>
          <path d="M273.2 297.3C269.6 297.9 266.1 300.2 268.8 306.8C276.5 315.4 291.8 331.1 291.5 338.4C291.2 345.8 288.5 365.4 293.2 364.1C304.8 361.4 301.4 334.8 299.5 326.4C294.5 314.8 276.9 296.6 273.2 297.3Z"/>
        </svg>
      </div>
      <figcaption>${span("source")}</figcaption>
    </figure>
    <figure>${img("contour")}<figcaption>${span("retouched")}</figcaption></figure>
    <button type="button" class="patch-toggle" aria-controls="patch-guides"
      aria-expanded="true" data-shot="hideAreas"></button>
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
    <button type="button" class="grade-toggle" aria-pressed="true"
        aria-labelledby="grade-label" aria-describedby="grade-note">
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
        </defs>
        <image href="${folder}final.webp?v=105" width="960" height="540"/>
        <image class="grade-plate" href="${folder}street.webp?v=105" width="960" height="540" mask="url(#grade-subject)"/>
      </svg>
      <span class="grade-action">
        <svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6">
          <path d="M1.5 12Q12-3 22.5 12Q12 27 1.5 12Z"/><circle cx="12" cy="12" r="3"/>
          <path class="grade-slash" d="M3 3L21 21"/>
        </svg>
        <span id="grade-label" data-shot="subjectGrade"></span>
        <span class="grade-state" aria-hidden="true"></span>
      </span>
    </button>
    <figcaption id="grade-note" data-shot="gradeNote"></figcaption>
  </figure>`;
}

function processLoop(file) {
  const version = file === "spline" ? "106" : "104";
  return `<video class="hg-loop" muted playsinline loop preload="metadata" tabindex="0" role="button"
    aria-keyshortcuts="Space Enter" width="1280" height="720"
    poster="${folder}${file}.webp?v=104" src="${folder}${file}.mp4?v=${version}"></video>`;
}

const chapters = {
  laundromat: () =>
    chapter(1, "model", "3D Modeling", '<div data-laundry></div>') +
    chapter(2, "night", "Day for Night", wipe("day","outage","16/9","day","outage","day-night") + lightReferences()) +
    chapter(3, "relight", "Character Relighting", relightPair()),
  cleanup: () =>
    chapter(1, "tracking", "Segmented Tracking", trackingFlow()) +
    chapter(2, "shadow", "Shadow Recovery", wipe("flat","shadows","896/560") + shadowSteps()),
  "de-aging": () =>
    chapter(1, "face", "Face Map", patchPair()) +
    chapter(2, "beauty", "Facial Patch & Beauty Retouch", processLoop("beauty") + strip(["neck","skin","lines","contour"], "shot-beauty")),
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

function mountLaundry(slot) {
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
        import("./modeling-details.js?v=portfolio-104"), import("./model-cameras.js?v=modeling-collection-v2")
      ]);
      await startViewer(stage, viewer, modelingDetails.laundry, modelCameras.laundry, progress);
      progress.update(100);
    } catch {
      showStill(viewer, stage);
    } finally { progress.hide(); }
  }
  whenApproaching(stage, load);
}

export function createShotBreakdown(root, id) {
  root.classList.add("hg", "shots");
  root.innerHTML = chapters[id]();
  const slot = root.querySelector("[data-laundry]");
  if (slot) { mountLaundry(slot); mountLightReferences(root); }
  const grade = root.querySelector(".grade-toggle");
  grade?.addEventListener("click", () => {
    grade.setAttribute("aria-pressed", String(grade.getAttribute("aria-pressed") !== "true"));
  });
  const sliders = root.querySelectorAll("[data-compare]");
  for (const input of sliders) {
    input.addEventListener("input", () => input.parentElement.style.setProperty("--cut", input.value+"%"));
  }
  const clip = root.querySelector(".hg-loop");
  let langIndex = 0;
  const t = key => shotCopy[key][langIndex];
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
    if (slot) {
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
