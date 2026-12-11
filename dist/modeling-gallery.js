import { translate } from "./locale.js?v=modeling-gallery-v1";
import { modelingWorks, modelingText } from "./modeling-data.js?v=2";

export function setupModelingGallery() {
  const stage = document.querySelector("#modeling-stage");
  const indexLabel = document.querySelector("#modeling-index");
  const kindLabel = document.querySelector("#modeling-kind");
  const nameLabel = document.querySelector("#modeling-name");
  const description = document.querySelector("#modeling-description");
  const previous = document.querySelector("#modeling-previous");
  const next = document.querySelector("#modeling-next");
  const position = document.querySelector("#modeling-position");
  const detail = document.querySelector("#modeling-open");
  const selectedId = new URLSearchParams(location.search).get("model");
  const requestedIndex = modelingWorks.findIndex((work) => work.id === selectedId);
  let current = requestedIndex < 0 ? modelingWorks.findIndex((work) => work.id === "tricycle") : requestedIndex;
  let pointerStart;
  let suppressClick = false;
  const wrap = (index) => (index + modelingWorks.length) % modelingWorks.length;

  const cards = modelingWorks.map((item, index) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "modeling-slide";
    card.setAttribute("aria-label", `${item.title} · ${index + 1} / ${modelingWorks.length}`);
    const image = document.createElement("img");
    image.src = item.thumbnail;
    image.alt = "";
    image.loading = "lazy";
    image.draggable = false;
    const setRatio = () => {
      if (image.naturalWidth && image.naturalHeight) {
        card.style.setProperty("--model-ratio", String(image.naturalWidth / image.naturalHeight));
      }
    };
    image.addEventListener("load", setRatio);
    if (image.complete) setRatio();
    const caption = document.createElement("span");
    caption.textContent = item.title;
    card.append(image, caption);
    card.addEventListener("click", () => {
      if (suppressClick) { suppressClick = false; return; }
      if (index === current) location.assign(detail.href);
      else select(index);
    });
    return card;
  });
  stage.append(...cards);

  function update() {
    const work = modelingWorks[current];
    for (let index = 0; index < cards.length; index++) {
      let offset = (index - current + cards.length) % cards.length;
      if (offset > cards.length / 2) offset -= cards.length;
      const card = cards[index];
      card.hidden = Math.abs(offset) > 3;
      card.tabIndex = Math.abs(offset) > 2 ? -1 : 0;
      if (Math.abs(offset) > 2) card.setAttribute("aria-hidden", "true");
      else card.removeAttribute("aria-hidden");
      card.dataset.offset = String(offset);
      if (offset === 0) card.setAttribute("aria-current", "true");
      else card.removeAttribute("aria-current");
    }
    indexLabel.textContent = String(current + 1).padStart(2, "0");
    kindLabel.textContent = translate(work.kind === "environment" ? "modelEnvironment" : "modelProp", work.kind === "environment" ? "공간" : "소품");
    nameLabel.textContent = work.title;
    description.textContent = modelingText(work);
    position.value = String(current);
    position.setAttribute("aria-valuetext", `${current + 1} / ${modelingWorks.length} · ${work.title}`);
    detail.href = `./model.html?work=${encodeURIComponent(work.id)}&lang=${document.documentElement.lang}`;
  }

  function select(index) {
    const nextIndex = wrap(index);
    if (current === nextIndex) return;
    current = nextIndex;
    update();
  }

  previous.addEventListener("click", () => select(current - 1));
  next.addEventListener("click", () => select(current + 1));
  position.addEventListener("input", () => select(position.valueAsNumber));
  stage.addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    select(event.key === "Home" ? 0 : event.key === "End" ? modelingWorks.length - 1 : current + (event.key === "ArrowRight" ? 1 : -1));
    cards[current].focus({ preventScroll: true });
  });
  stage.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    pointerStart = { id: event.pointerId, x: event.clientX, y: event.clientY, dragging: false };
  });
  stage.addEventListener("pointermove", (event) => {
    if (!pointerStart || event.pointerId !== pointerStart.id) return;
    const dx = event.clientX - pointerStart.x;
    const dy = event.clientY - pointerStart.y;
    if (!pointerStart.dragging && (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy))) return;
    if (!pointerStart.dragging) {
      pointerStart.dragging = true;
      stage.setPointerCapture(event.pointerId);
      stage.classList.add("is-dragging");
    }
    stage.style.setProperty("--drag-x", `${dx}px`);
    event.preventDefault();
  });
  stage.addEventListener("pointerup", (event) => {
    if (!pointerStart || event.pointerId !== pointerStart.id) return;
    const dx = event.clientX - pointerStart.x;
    const wasDragging = pointerStart.dragging;
    pointerStart = undefined;
    if (stage.hasPointerCapture(event.pointerId)) stage.releasePointerCapture(event.pointerId);
    if (!wasDragging) return;
    suppressClick = true;
    stage.classList.remove("is-dragging");
    // Start the settling animation at the position where the pointer was released.
    void stage.offsetWidth;
    stage.style.removeProperty("--drag-x");
    if (Math.abs(dx) >= 45) {
      select(current + (dx < 0 ? 1 : -1));
    }
    setTimeout(() => { suppressClick = false; }, 250);
  });
  stage.addEventListener("pointercancel", () => {
    pointerStart = undefined;
    stage.classList.remove("is-dragging");
    stage.style.removeProperty("--drag-x");
  });

  update();
  return update;
}
