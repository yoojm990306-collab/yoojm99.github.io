import { catalog, path, t, original, element, filmDates, filmCrew } from "./archive-shared.js?v=145";

function filmography(group) {
  const section = element("section", "", "filmography");
  const title = element("h3", t("그 외 참여 이력", "その他の参加作品", "Additional film credits"));
  title.id = "filmography-title";
  section.setAttribute("aria-labelledby", title.id);
  const list = element("ul");
  const koreanCredits = original.find(item => item.id === group.id).credits;
  group.credits.forEach(film => {
    if (group.works.some(work => work.id === film.id)) return;
    const item = element("li");
    const { when, dates } = filmDates(film);
    const date = element("div", "", "film-dates");
    date.append(element("span", dates), element("small", when));
    const project = element("div", "", "film-name");
    project.append(element("strong", film.title));
    const originalTitle = koreanCredits.find(item => item.id === film.id).title;
    if (film.title !== originalTitle) {
      const korean = element("span", originalTitle);
      korean.lang = "ko";
      project.append(korean);
    }
    project.append(element("small", filmCrew(film)));
    const contribution = element("div", "", "film-role");
    contribution.append(element("strong", film.role), element("small", film.tasks));
    item.append(date, project, contribution);
    for (const [label, href] of film.festivals || []) {
      const program = element("a", label, "film-selection");
      program.href = href;
      program.target = "_blank";
      program.rel = "noopener noreferrer";
      item.append(program);
    }
    list.append(item);
  });
  section.append(title, list);
  return section;
}

export function setupArchive() {
  const tabs = document.querySelector(".archive-tabs");
  const panel = document.getElementById("archive-works");

  const params = new URLSearchParams(location.search);
  let current = params.get("archive") || "films";
  let groups, groupIndex;

  function selectGroup(index, remember = true) {
    groupIndex = index;
    const group = groups[index];
    current = group.id;
    if (remember) {
      const url = new URL(location.href);
      url.searchParams.set("archive", current);
      url.hash = "film-art";
      history.replaceState(history.state, "", url);
    }
    for (const tab of tabs.children) {
      const active = tab === tabs.children[index];
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
    }
    const activeTab = tabs.children[index];
    panel.setAttribute("aria-labelledby", activeTab.id);
    const grid = element("div", "", "archive-grid");
    grid.dataset.size = String(group.works.length);
    grid.dataset.group = group.id;

    group.works.forEach(item => {
      const link = element("a", "", "archive-work");
      const grouped = current === "papa";
      link.href = "./archive.html?work=" + (grouped ? current : item.id) +
        "&lang=" + document.documentElement.lang + (grouped ? "#" + item.id : "");
      const frame = element("span", "", "archive-frame");
      const cover = element("img");
      cover.alt = "";
      cover.loading = "lazy";
      cover.decoding = "async";
      const firstPage = group.id === "hongik" || item.id === "ark";
      cover.src = path + (firstPage ? item.images[0] : "covers/" + item.id) + ".webp";
      frame.append(cover);
      const tagline = group.credits ? [item.role, item.tasks] : [item.label, item.role];
      link.append(frame, element("strong", item.title), element("span", tagline.filter(Boolean).join(" · "), "archive-role"));

      if (group.credits) link.append(element("small", filmDates(item).dates + "  ·  " + filmCrew(item), "archive-credit"));
      grid.append(link);
    });
    panel.replaceChildren(grid);
    if (group.credits) panel.append(filmography(group));
  }

  tabs.addEventListener("keydown", event => {
    const count = groups.length;
    const values = { Home: 0, End: count - 1, ArrowLeft: (groupIndex + count - 1) % count, ArrowRight: (groupIndex + 1) % count };
    if (!Object.hasOwn(values, event.key)) return;
    event.preventDefault();
    selectGroup(values[event.key]);
    tabs.children[groupIndex].focus();
  });

  function refresh() {
    groups = catalog(t).sort((a, b) => Number(b.id === "films") - Number(a.id === "films"));
    tabs.replaceChildren(...groups.map((group, index) => {
      const tab = element("button", group.name);
      tab.type = "button";
      tab.id = "archive-" + group.id;
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-controls", panel.id);
      const total = element("sup", String(group.credits?.length ?? group.works.length));
      total.setAttribute("aria-hidden", "true");
      tab.append(total);
      tab.addEventListener("click", () => { if (index !== groupIndex) selectGroup(index); });
      return tab;
    }));
    selectGroup(Math.max(0, groups.findIndex(group => group.id === current)), false);
  }
  refresh();
  return refresh;
}
