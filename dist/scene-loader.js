import { modelSizes } from "./model-sizes.js?v=145";

function modelURL(name) {
  return new URL("./assets/modeling/" + name, import.meta.url);
}

// Start the active viewer while the visitor reads the preceding shot or render.
// A small margin on metered links avoids pulling in a distant second viewer.
export function whenApproaching(stage, start, distance = 1100) {
  if (!("IntersectionObserver" in window)) return void start();
  const net = navigator.connection;
  const metered = net?.saveData || /2g/.test(net?.effectiveType);
  const limit = Math.min(distance, metered ? 64 : net?.effectiveType === "3g" ? 360 : 900);
  // On a fresh detail page, keep bandwidth for the render. Once scrolling,
  // start the active model while its preceding wire shot is still in view.
  let observer;
  let started = false;
  function observe(ahead) {
    observer?.disconnect();
    observer = new IntersectionObserver(entries => {
      if (started || !entries.some(e => e.isIntersecting)) return;
      started = true;
      window.removeEventListener("scroll", approach);
      observer.disconnect();
      void start();
    }, { rootMargin: Math.min(180, ahead) + "px 0px " + ahead + "px" });
    observer.observe(stage);
  }
  function approach() { if (!started) observe(limit); }
  if (limit > 120 && !window.scrollY && !location.hash) {
    observe(120);
    window.addEventListener("scroll", approach, { once: true, passive: true });
  } else {
    approach();
  }
}

// Check the actual response bytes. Some servers already unpack GLB files,
// even when the URL ends in .gz and Content-Length is the compressed size.
async function downloadScene(url, refresh, report) {
  const response = await fetch(url, refresh ? { cache: "reload" } : {});
  if (!response.ok) throw new Error("Scene request failed (" + response.status + ")");
  const reader = response.body?.getReader();
  const header = new Uint8Array(12);
  const prefix = [];
  let count = 0;
  if (reader) {
    while (count < header.length) {
      const { value, done } = await reader.read();
      if (done) break;
      header.set(value.subarray(0, header.length - count), count);
      prefix.push(value);
      count += value.byteLength;
    }
  } else {
    const value = new Uint8Array(await response.arrayBuffer());
    header.set(value.subarray(0, header.length));
    prefix.push(value);
    count = value.byteLength;
  }
  if (count < 12) throw new Error("Incomplete scene response");
  const zipped = header[0] === 0x1f && header[1] === 0x8b;
  const total = zipped
    ? Number(response.headers.get("Content-Length")) || modelSizes[url.pathname.split("/").pop()]
    : new DataView(header.buffer).getUint32(8, true);
  let received = 0;
  function forward(controller, bytes) {
    received += bytes.byteLength;
    if (total) report(.82 * Math.min(1, received / total));
    controller.enqueue(bytes);
  }
  // Stream directly into the inflater instead of buffering a second full Blob.
  const stream = new ReadableStream({
    start(controller) { for (const chunk of prefix) forward(controller, chunk); },
    async pull(controller) {
      if (!reader) return controller.close();
      const { done, value } = await reader.read();
      if (done) return controller.close();
      forward(controller, value);
    },
    cancel(reason) { return reader?.cancel(reason); }
  });
  const decoded = zipped ? stream.pipeThrough(new DecompressionStream("gzip")) : stream;
  const bytes = await new Response(decoded).arrayBuffer();
  const view = new DataView(bytes);
  if (bytes.byteLength < 12 || view.getUint32(0, true) !== 0x46546c67 || view.getUint32(8, true) !== bytes.byteLength) {
    throw new Error("Incomplete GLB");
  }
  report(.89);
  return bytes;
}

export async function loadScene(loader, url, refresh = false, report = () => {}, prepared) {
  if (!url.pathname.endsWith(".glb.gz")) {
    const result = await loader.loadAsync(url.href, ({ loaded, total }) => {
      if (total) report(.82 * Math.min(1, loaded / total));
    });
    report(1);
    return result;
  }
  const bytes = await (prepared ?? downloadScene(url, refresh, report));
  const result = await loader.parseAsync(bytes, new URL(".", url).href);
  report(1);
  return result;
}

// Keep each transfer local to its viewer. Start the scene and optional second
// file alongside the JS engine. Never fetch other works or wire-only geometry.
export async function startViewer(stage, viewer, detail, camera, progress) {
  // Reuse this very context in Three.js. A browser without WebGL2 should
  // never have to download an engine and scene it cannot display.
  const surface = document.createElement("canvas");
  if (!surface.getContext("webgl2", { alpha: true, antialias: true })) {
    throw new Error("WebGL2 unavailable");
  }
  // Start independent modules in the same round trip. The module cache
  // shares the engine with the viewer and later modes on this page.
  const engine = Promise.all([
    import("./model-viewer.js?v=145"),
    import("./assets/modeling/three-viewer.min.js?v=studio-v3")
  ]);
  if (detail.laundryStudio) import("./laundry-materials.js?v=wire-5").catch(() => {});
  if (detail.stationeryTextures) import("./stationery-texture.js?v=145").catch(() => {});
  const urls = [detail.scene, detail.extraScene].filter(Boolean).map(modelURL);
  const weights = urls.map(url => modelSizes[url.pathname.split("/").pop()] || 1);
  const total = weights.reduce((a, b) => a + b, 0);
  const loaded = weights.map(() => 0);
  const jobs = urls.map((url, i) => {
    const report = fraction => {
      loaded[i] = Math.max(loaded[i], weights[i] * fraction);
      progress.update(3 + 80 * loaded.reduce((a, b) => a + b, 0) / total);
    };
    const transfer = fraction => report(detail.laundryStudio ? .97 * fraction : fraction);
    const prepared = url.pathname.endsWith(".glb.gz") ? downloadScene(url, false, transfer) : null;
    // loadScene awaits this promise once the module is ready, including on retry.
    prepared?.catch(() => {});
    return { url, prepared, transfer, report };
  });
  const [{ showModelScene }] = await engine;
  progress.update(3);
  return showModelScene(stage, viewer, detail, camera, progress, jobs, surface);
}

// A request can outlive a mode switch. Only the current operation may move the
// dial, and a retry of the same asset must never move the dial backwards.
export function createSceneProgress(stage) {
  const overlay = stage.querySelector("[data-loading-scene]");
  const ring = overlay.querySelector(".scene-leader");
  const value = ring.querySelector("[data-load-number]");
  const initial = overlay.querySelector("[data-initial-status]") ?? overlay.querySelector("#scene-load-label");
  const switching = overlay.querySelector("[data-mode-status]");
  let current;
  let last;
  function update(percent, task = "scene") {
    if (task !== current) return;
    const next = Math.max(0, Math.min(100, Math.floor(percent)));
    if (next <= last) return;
    last = next;
    value.textContent = String(next);
    ring.style.setProperty("--loaded", String(next));
    ring.setAttribute("aria-valuenow", String(next));
  }
  function start(task = "scene") {
    current = task;
    last = -1;
    initial.hidden = task !== "scene";
    switching.hidden = !initial.hidden;
    overlay.classList.toggle("is-switching", initial.hidden);
    ring.setAttribute("aria-labelledby", initial.hidden ? switching.id : initial.id);
    update(0, task);
    overlay.hidden = false;
  }
  function hide() {
    current = null;
    overlay.hidden = true;
  }
  return { start, update, hide };
}
