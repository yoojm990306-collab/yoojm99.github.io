import { catalog } from "./archive-catalog.js?v=145";

const path = "./assets/archive/";
const t = (ko, ja, en) => ({ ko, ja, en }[document.documentElement.lang] || ko);
const original = catalog(ko => ko);
const twoDigits = n => String(n).padStart(2, "0");

function element(tag, text = "", className = "") {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function filmDates(film) {
  const when = film.days
    ? t("촬영 · " + film.days + "회차", "撮影 " + film.days + "日間", film.days + " shooting days")
    : t("참여 기간", "参加期間", "Project dates");
  return { when, dates: film.start + " – " + film.end };
}

function filmCrew(film) {
  if (film.director === film.producer) return t("연출·제작", "監督・製作", "Director & producer") + " " + film.director;
  return t("연출", "監督", "Director") + " " + film.director + "  ·  " + t("제작", "製作", "Producer") + " " + film.producer;
}

export { catalog, path, t, original, twoDigits, element, filmDates, filmCrew };
