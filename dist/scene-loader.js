import { modelSizes } from "./model-sizes.js?v=frame-4";

// Report real download progress, leaving the last part for decoding and parsing.
// Some hosts send the gzip bytes as-is, others decompress before we see them.
export async function loadScene(loader, url, refresh = false, report = () => {}) {
  if (!url.pathname.endsWith(".glb.gz")) {
    const result = await loader.loadAsync(url.href, ({ loaded, total }) => {
      if (total) report(.82 * Math.min(1, loaded / total));
    });
    report(1);
    return result;
  }
  const response = await fetch(url, refresh ? { cache: "reload" } : {});
  if (!response.ok) throw new Error("Scene request failed (" + response.status + ")");

  let payload;
  if (response.body && typeof TransformStream !== "undefined") {
    let total = Number(response.headers.get("Content-Length")) || modelSizes[url.pathname.split("/").pop()];
    let received = 0;
    const stream = response.body.pipeThrough(new TransformStream({
      transform(chunk, controller) {
        // Uncompressed GLB headers include their own uncompressed byte length.
        if (!received && chunk.length >= 12 && chunk[0] === 0x67 && chunk[1] === 0x6c) {
          total = new DataView(chunk.buffer, chunk.byteOffset, 12).getUint32(8, true);
        }
        received += chunk.byteLength;
        if (total) report(.82 * Math.min(1, received / total));
        controller.enqueue(chunk);
      }
    }));
    payload = await new Response(stream).blob();
  } else {
    payload = await response.blob();
  }
  report(.82);
  const header = new Uint8Array(await payload.slice(0, 2).arrayBuffer());
  const bytes = header[0] === 0x1f && header[1] === 0x8b
    ? await new Response(payload.stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()
    : await payload.arrayBuffer();
  report(.89);
  const result = await loader.parseAsync(bytes, new URL(".", url).href);
  report(1);
  return result;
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
