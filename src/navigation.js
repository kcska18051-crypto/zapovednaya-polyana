import { links, slides } from "./data.js";
const panel = document.querySelector("dialog");
const hint = document.querySelector(".hint");
let timer;
export function setLink(a, url, message) {
  if (url) {
    a.href = url;
    a.removeAttribute("aria-disabled");
    a.removeAttribute("aria-description");
    a.onclick = null;
    return;
  }
  a.removeAttribute("href");
  a.tabIndex = 0;
  a.setAttribute("role", "link");
  a.setAttribute("aria-disabled", "true");
  a.setAttribute("aria-description", message);
  a.onclick = (e) => {
    e.preventDefault();
    clearTimeout(timer);
    (panel.open ? panel : document.body).append(hint);
    hint.textContent = message;
    hint.hidden = false;
    timer = setTimeout(() => (hint.hidden = true), 2400);
  };
  a.onkeydown = (e) => {
    if (e.key === "Enter" && !a.href) a.click();
  };
}
export function setupNavigation(select) {
  document
    .querySelectorAll("[data-link]")
    .forEach((a) =>
      setLink(a, links[a.dataset.link], "Раздел пока недоступен"),
    );
  const input = panel.querySelector("input"),
    results = panel.querySelector(".results");
  function render() {
    results.replaceChildren();
    const q = input.value.trim().toLowerCase();
    slides.forEach((s, i) => {
      if (!(s.name + " " + s.description).toLowerCase().includes(q)) return;
      const b = document.createElement("button");
      const img = new Image();
      img.src = s.thumbnail;
      img.alt = "";
      b.append(img, s.name);
      b.onclick = () => {
        panel.close();
        select(i);
      };
      results.append(b);
    });
    if (!results.childElementCount) results.textContent = "Ничего не найдено";
  }
  input.oninput = render;
  input.onkeydown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      results.querySelector("button")?.click();
    }
  };
  document.querySelectorAll("[data-panel]").forEach((b) => {
    b.setAttribute("aria-haspopup", "dialog");
    b.onclick = () => {
      const mode = b.dataset.panel;
      panel.querySelector("h2").textContent = {
        menu: "Меню",
        catalog: "Каталог",
        search: "Поиск",
      }[mode];
      panel.querySelector("nav").hidden = mode !== "menu";
      input.hidden = mode !== "search";
      input.value = "";
      results.hidden = mode === "menu";
      render();
      if (!panel.open) panel.showModal();
      (input.hidden ? panel.querySelector("button") : input).focus();
    };
  });
  panel.onclick = (e) => {
    if (e.target === panel && !panel.matches(":hover")) panel.close();
  };
  panel.onclose = () => (hint.hidden = true);
}
