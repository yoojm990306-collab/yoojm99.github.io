import { applyLanguage, onLanguageChange } from "./locale.js?v=contact-layout-137";
import { catalog, path, t, original, twoDigits, element, filmDates, filmCrew } from "./archive-shared.js?v=145";
import { pages } from "./archive-pages.js?v=2";

applyLanguage();
const root = document.getElementById("main");
const jumps = document.getElementById("work-jump");
const bar = document.querySelector(".reader-top");
const request = new URLSearchParams(location.search).get("work");
const source = original.find(group => group.works.some(work => work.id === request)) || original[0];
const grouped = source.id === "papa";
const initial = source.works.find(work => work.id === location.hash.slice(1))?.id;
let active = grouped ? initial || source.works.find(work => work.id === request)?.id || source.works[0].id : request;
let currentGroup;
const zoomed = new Map();

function heading(work, index) {
  const header = element("header", "", "reader-heading");
  const intro = element("div");
  const name = currentGroup.name + "　" + twoDigits(index + 1) + " / " + twoDigits(currentGroup.works.length);
  const title = element(!grouped || !index ? "h1" : "h2", work.title);
  title.id = "title-" + work.id;
  intro.append(element("p", name, "eyebrow"), title);
  const korean = source.works[index].title;
  if (korean !== work.title) {
    const subtitle = element("p", korean, "reader-original");
    subtitle.lang = "ko";
    intro.append(subtitle);
  }
  const details = element("dl");
  function row(label, value) {
    const line = element("div");
    line.append(element("dt", label), element("dd", value));
    details.append(line);
  }
  const kind = work.team ? t("팀 작업", "共同制作", "Team project") : t("개인 작업", "個人制作", "Individual project");
  row(t("담당", "担当", "Role"), [work.role, work.tasks].filter(Boolean).join(" · "));
  if (currentGroup.credits) {
    const { when, dates } = filmDates(work);
    row(when, dates);
    row(t("크레딧", "クレジット", "Credits"), filmCrew(work));
  }
  if (work.period) row(t("기간", "期間", "Dates"), work.period);
  row(t("구분", "区分", "Project"), [work.studio, kind].join(" · "));
  if (work.teamName) row(t("팀", "チーム", "Team"), work.teamName);
  row(t("도구", "ツール", "Tools"), work.tools);
  header.append(intro, details);
  return header;
}

// Banners and chapter labels follow the source boards without changing the page count.
const dividers = {
  "ark-film": ["ark-full-video", "Full Video"],
  "ark-3": ["ark-leveldesign", "Level Design"],
  "ark-loading": ["ark-uidesign", "UI Design"],
  "ark-core": ["ark-core-heading", "Core"]
};
const chapters = {
  "soul-2-references": "1. Reference Research",
  "soul-0925-conceptsketch": "2. Concept Sketch",
  "soul-15-white-2": "3. Dummy",
  "soul-1002-texture": "4. Modeling",
  "soul-1004-props2": "5. Props",
  "soul-8-animation": "6. Animation & Niagara System"
};
const paired = new Set(["ark-dungeon", "soul-6-texture", "soul-6-texturing", "soul-7-proplighting-4"]);
const clips = new Set(["ark-level-loghill", "ark-ui-level-up", "ark-core", "ark-core-bp",
  "soul-final", "soul-animation", "soul-niagara"]);
const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
const clipObserver = new IntersectionObserver(entries => {
  entries.forEach(({ target, isIntersecting }) => {
    if (!isIntersecting) target.pause();
    else if (!motion.matches && target.loop && target.isConnected) target.play().catch(() => {});
  });
}, { rootMargin: "0px", threshold: .12 });

function originalLabel(key) {
  const ko = text => document.documentElement.lang === "ko" ? text : "";
  const labels = {
    "ark-loading": "Loading UI",
    "ark-ui-level-up": "Ingame UI / Level up UI",
    "ark-dungeon": t("던전 입장 UI", "ダンジョン入場UI", "Dungeon entry UI"),
    "ark-kill": t("부활 UI", "復活UI", "Revival UI"),
    "soul-final": ko("마우스 좌클릭 → 양쪽 창호지에서 좀비팔이 등장하는 인터랙션"),
    "soul-0925-conceptsketch": "Tool _ Adobe Photoshop",
    "soul-15-white-2": "Tool _ Unreal Engine & Blender",
    "soul-1002-texture": ko("Construction Script - 하나의 복도 모듈이 반복되도록 하는 노드 작성"),
    "soul-animation": "Tool _ Blender",
    "soul-niagara": ko("Unreal Engine의 Niagara System을 활용해 팔 애니메이션을 랜덤하게 제작")
  };
  return labels[key];
}

function dimensions(key) {
  if (key === "pa-intro") return [1325, 935];
  if (key === "soul-15-white-2") return [1500, 689];
  if (key === "soul-1002-texture") return [1500, 720];
  if (key === "soul-1004-props2") return [1500, 679];
  if (key === "soul-1008-bp3") return [1500, 895];
  if (key === "soul-materials") return [1500, 811];
  if (key.startsWith("soul-7-")) return [1080, 1080];
  if (/^soul-[568]-/.test(key)) return [1500, 806];
  if (key === "ark-kill" || key === "ark-dungeon") return [640, 360];
  if (/^(ark-|soul-)/.test(key) && key !== "ark-title") return [1500, 844];
  if (!key.startsWith("pa-")) return [1362, 765];
  if (key === "pa-12") return [1362, 921];
  return [["pa-8", "pa-9", "pa-10"].includes(key) ? 1325 : 1324, 934];
}

// The original video has a direct play link even if YouTube cannot embed it here.
let youtubeReady;
let currentPlayer;
function appendFilm(figure, title) {
  const id = "c21gzLcg0m0";
  const stage = element("div", "", "reader-video reader-film");
  const mount = element("div");
  const link = element("a", t("YouTube에서 전체 영상 보기", "YouTubeで全編を見る", "Watch the full video on YouTube") + " ↗", "reader-label");
  link.href = "https://www.youtube.com/watch?v=" + id;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  const poster = link.cloneNode(false);
  poster.className = "reader-poster";
  poster.setAttribute("aria-label", link.textContent);
  const still = element("img");
  still.alt = title;
  still.src = path + "ark-ui-level-up-poster.webp";
  poster.append(still);
  stage.append(poster, mount);
  figure.append(stage, link);

  youtubeReady ??= new Promise(resolve => {
    if (window.YT?.Player) return resolve(window.YT);
    window.onYouTubeIframeAPIReady = () => resolve(window.YT);
    const api = element("script");
    api.src = "https://www.youtube.com/iframe_api";
    api.async = true;
    api.onerror = () => resolve(null);
    document.head.append(api);
  });
  youtubeReady.then(api => {
    if (!api || !mount.isConnected) return;
    currentPlayer = new api.Player(mount, {
      videoId: id,
      playerVars: { playsinline: 1, rel: 0, origin: location.origin },
      events: {
        onReady(event) {
          const iframe = event.target.getIframe();
          if (!iframe?.isConnected) return;
          iframe.title = title;
          stage.classList.add("has-player");
          poster.hidden = true;
        },
        onError(event) {
          stage.classList.remove("has-player");
          poster.hidden = false;
          event.target.destroy();
          if (currentPlayer === event.target) currentPlayer = null;
        }
      }
    });
  });
}

function page(work, key, position) {
  const figure = element("figure");
  figure.id = "page-" + key;
  const [alt, ja, en] = pages[key];
  const index = twoDigits(position + 1) + " / " + twoDigits(work.images.length);
  const title = t(alt, work.title + " " + index, work.title + " " + index);
  if (key === "ark-film") {
    appendFilm(figure, t(alt, "ロストアーク UE5 プレイ映像", "Lost Ark UE5 gameplay"));
  } else if (clips.has(key)) {
    const video = element("video", "", "reader-video");
    video.controls = true;
    video.playsInline = true;
    video.preload = "none";
    if (key.startsWith("ark-")) {
      video.loop = true;
      video.defaultMuted = video.muted = true;
    }
    video.poster = path + key + "-poster.webp";
    video.src = path + key + ".mp4";
    video.setAttribute("aria-label", t(alt, ja, en));
    figure.append(video);
    clipObserver.observe(video);
  } else {
    appendStill(figure, key, title, !position && work.id === active);
  }
  const label = originalLabel(key);
  if (label) figure.append(element("p", label, "reader-label"));
  if (document.documentElement.lang !== "ko") {
    const caption = element("figcaption");
    caption.append(element("span", index), element("p", t("", ja, en)));
    figure.append(caption);
  }
  return figure;
}

function appendStill(figure, key, title, first) {
  const frame = element("div", "", "page-frame");
  const button = element("button", "", "page-image");
  const img = element("img");
  img.alt = title;
  [img.width, img.height] = dimensions(key);
  if (first) img.fetchPriority = "high";
  else img.loading = "lazy";
  img.decoding = "async";
  img.src = path + key + ".webp";
  button.type = "button";
  button.append(img);
  frame.append(button);
  figure.append(frame);

  function resize(expand) {
    if (!expand) zoomed.delete(key);
    else if (!zoomed.has(key)) zoomed.set(key, 0);
    button.setAttribute("aria-expanded", String(expand));
    const label = expand ? t("축소", "縮小", "Zoom out") : t("확대", "拡大", "Zoom in");
    button.setAttribute("aria-label", label + " · " + img.alt);
  }
  resize(zoomed.has(key));
  frame.addEventListener("scroll", () => {
    if (zoomed.has(key) && frame.isConnected) zoomed.set(key, frame.scrollLeft);
  }, { passive: true });
  button.addEventListener("click", event => {
    const rect = img.getBoundingClientRect();
    const x = event.detail ? event.clientX : rect.left + rect.width / 2;
    const y = event.detail ? event.clientY : Math.max(bar.offsetHeight, rect.top) + 50;
    resize(button.getAttribute("aria-expanded") !== "true");
    const ratio = img.offsetWidth / rect.width;
    frame.scrollLeft = (x - rect.left) * ratio - (x - frame.getBoundingClientRect().left);
    window.scrollBy({ top: (y - rect.top) * (ratio - 1), behavior: "instant" });
  });
  button.addEventListener("keydown", event => {
    if (event.key === "Escape" && button.getAttribute("aria-expanded") === "true") button.click();
  });
}

function appendPages(section, work) {
  for (let i = 0; i < work.images.length; i++) {
    const key = work.images[i];
    if (dividers[key]) {
      const banner = element("h2", "", "reader-divider");
      const img = element("img");
      const [basename, label] = dividers[key];
      img.src = path + basename + ".webp";
      img.alt = label;
      img.width = 1500;
      img.height = 102;
      banner.append(img);
      section.append(banner);
    }
    if (chapters[key]) {
      if (key === "soul-2-references") section.append(element("h2", "Break Down", "reader-breakdown"));
      section.append(element("h3", chapters[key], "reader-chapter"));
    }
    if (key === "soul-1008-bp3" && document.documentElement.lang === "ko") {
      section.append(element("p", "마우스 좌클릭 → 양쪽에서 좀비팔이 등장하도록 하는 Blueprint", "reader-label blueprint-label"));
    }
    const sheet = page(work, key, i);
    if (paired.has(key)) {
      const row = element("div", "", "reader-pair");
      i++;
      row.append(sheet, page(work, work.images[i], i));
      section.append(row);
    } else section.append(sheet);
  }
}

function setCurrent(id) {
  active = id;
  jumps.value = id;
  const selected = currentGroup.works.find(work => work.id === id);
  document.title = selected.title + " — " + currentGroup.name + " — Ja Min Yu";
}

function render() {
  const lang = document.documentElement.lang;
  currentGroup = catalog(t).find(group => group.id === source.id);
  document.querySelector(".identity").href = "./?lang=" + lang + "#top";
  document.querySelectorAll(".process-back").forEach(a => {
    a.textContent = t("목록으로", "一覧に戻る", "Back to archive");
    a.href = "./index.html?archive=" + currentGroup.id + "&lang=" + lang + "#film-art";
  });
  jumps.setAttribute("aria-label", t("작품 선택", "作品を選択", "Select project"));
  jumps.replaceChildren();
  clipObserver.disconnect();
  currentPlayer?.destroy();
  currentPlayer = null;
  const fragment = document.createDocumentFragment();
  currentGroup.works.forEach((work, index) => {
    const option = element("option", twoDigits(index + 1) + "　" + work.title);
    option.value = work.id;
    jumps.append(option);
    if (!grouped && work.id !== active) return;
    const section = element("section", "", "reader-work");
    section.id = work.id;
    section.setAttribute("aria-labelledby", "title-" + work.id);
    section.append(heading(work, index));
    appendPages(section, work);
    if (work.id === "narki") {
      const title = element("h2", t("전시 기록 영상", "展示記録映像", "Exhibition Documentation"), "reader-chapter");
      title.id = "exhibition";
      title.style.scrollMarginTop = "6rem";
      const video = element("video", "", "reader-video");
      video.controls = video.playsInline = true;
      video.preload = "none";
      video.poster = path + "narki-poster.webp";
      video.src = path + "narki.mp4";
      video.setAttribute("aria-labelledby", title.id);
      section.append(title, video);
      clipObserver.observe(video);
    }
    fragment.append(section);
  });
  root.replaceChildren(fragment);
  for (const [key, offset] of zoomed) {
    document.getElementById("page-" + key).querySelector(".page-frame").scrollLeft = offset;
  }
  setCurrent(active);
}

jumps.addEventListener("change", () => {
  if (!grouped) {
    location.assign("./archive.html?work=" + jumps.value + "&lang=" + document.documentElement.lang);
    return;
  }
  setCurrent(jumps.value);
  history.replaceState(history.state, "", "#" + active);
  document.getElementById(active).scrollIntoView({ behavior: "instant" });
});

render();
if (grouped) {
  if (initial || active !== source.works[0].id) document.getElementById(active).scrollIntoView({ behavior: "instant" });
  let pending = false;
  function syncJump() {
    pending = false;
    const line = bar.offsetHeight + innerHeight * .24;
    let id = source.works[0].id;
    for (const work of root.children) {
      if (work.getBoundingClientRect().top > line) break;
      id = work.id;
    }
    if (id !== active) {
      setCurrent(id);
      history.replaceState(history.state, "", "#" + id);
    }
  }
  addEventListener("scroll", () => {
    if (!pending) requestAnimationFrame(syncJump);
    pending = true;
  }, { passive: true });
  addEventListener("resize", syncJump);
}

// Measure before the locale changes the line breaks and spacing of the earlier pages.
let anchor;
document.getElementById("site-language").addEventListener("change", () => {
  const edge = bar.offsetHeight;
  const heading = document.getElementById(active);
  const top = heading.getBoundingClientRect().top;
  if (top >= edge - 10 && top < innerHeight / 2) {
    anchor = { id: active, top };
    return;
  }
  const middle = (edge + innerHeight) / 2;
  const pages = Array.from(root.querySelectorAll("figure, #exhibition"));
  const page = pages.find(node => node.getBoundingClientRect().bottom > middle) || pages.at(-1);
  anchor = { id: page.id, top: page.getBoundingClientRect().top };
});

onLanguageChange(() => {
  render();
  const offset = document.getElementById(anchor.id).getBoundingClientRect().top - anchor.top;
  window.scrollBy({ top: offset, behavior: "instant" });
});
