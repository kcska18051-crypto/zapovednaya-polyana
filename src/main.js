import { links, slides } from "./data.js";
import { setupNavigation, setLink } from "./navigation.js";
import { setupCta } from "./cta.js";
const $ = (selector) => document.querySelector(selector);
const hero = $(".hero"),
  track = $(".track");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const animateCta = setupCta($(".cta"), reduced);
let current = -1,
  request = 0;
const pictures = slides.map((slide, i) => {
  const picture = document.createElement("picture");
  picture.dataset.series = slide.id;
  const source = document.createElement("source");
  source.media = "(max-width:619px)";
  const img = new Image();
  img.alt = "";
  img.fetchPriority = i ? "low" : "high";
  picture.append(source, img);
  $(".photos").append(picture);
  return {
    picture,
    img,
    load() {
      if (!img.hasAttribute("src")) {
        source.srcset = slide.mobileImage;
        img.src = slide.desktopImage;
      }
    },
  };
});
const buttons = slides.map((slide, i) => {
  const button = document.createElement("button");
  const thumb = new Image();
  thumb.alt = "";
  thumb.src = slide.thumbnail;
  button.append(thumb, slide.name);
  button.onclick = () => select(i);
  track.append(button);
  return button;
});
function position() {
  const active = buttons[current];
  if (!active) return;
  const pill = $(".pill");
  pill.style.width = active.offsetWidth + "px";
  pill.style.transform = "translateX(" + active.offsetLeft + "px)";
  if (track.scrollWidth > track.clientWidth)
    track.scrollTo({
      left: active.offsetLeft - (track.clientWidth - active.offsetWidth) / 2,
      behavior: reduced.matches ? "instant" : "smooth",
    });
}
new ResizeObserver(position).observe(track);
async function select(i) {
  const ticket = ++request;
  if (i === current) return;
  const item = pictures[i],
    slide = slides[i];
  item.load();
  if (current !== -1) {
    try {
      await item.img.decode();
    } catch {
      if (!item.img.naturalWidth) return;
    }
    if (ticket !== request) return;
  }
  pictures.forEach(({ picture }, j) =>
    picture.classList.toggle("previous", j === current),
  );
  item.picture.ontransitionend = () => {
    if (current === i)
      pictures.forEach(({ picture }) => picture.classList.remove("previous"));
  };
  animateCta(current === -1 ? 480 : 120);
  current = i;
  pictures.forEach(({ picture }, j) =>
    picture.classList.toggle("active", i === j),
  );
  buttons.forEach((b, j) => b.setAttribute("aria-pressed", i === j));
  hero.style.setProperty("--theme", slide.theme);
  $("h1").textContent = slide.name;
  $(".copy p").textContent = slide.description;
  setLink($(".cta"), slide.url, "Страница серии пока недоступна");
  document
    .querySelectorAll("[data-store]")
    .forEach((a) =>
      setLink(
        a,
        slide.stores[a.dataset.store] ?? links[a.dataset.store],
        "Ссылка на магазин пока недоступна",
      ),
    );
  position();
  if (!reduced.matches)
    $(".copy div").animate(
      [
        { opacity: 0, transform: "translateY(6px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 400, easing: "ease-out" },
    );
}
function move(delta) {
  return (current + delta + slides.length) % slides.length;
}
track.onkeydown = (e) => {
  const i = {
    ArrowLeft: move(-1),
    ArrowRight: move(1),
    Home: 0,
    End: slides.length - 1,
  }[e.key];
  if (i === undefined) return;
  e.preventDefault();
  buttons[i].focus({ preventScroll: true });
  select(i);
};
let start;
hero.ontouchstart = (e) => {
  start =
    e.touches.length === 1 && !e.target.closest("header,footer")
      ? e.touches[0]
      : null;
};
hero.ontouchend = (e) => {
  if (!start) return;
  const dx = e.changedTouches[0].clientX - start.clientX,
    dy = e.changedTouches[0].clientY - start.clientY;
  if (Math.abs(dx) > Math.max(42, 1.5 * Math.abs(dy)))
    select(move(dx < 0 ? 1 : -1));
  start = null;
};
pictures[0].img.onload = () => pictures.slice(1).forEach((p) => p.load());
select(0);
setupNavigation(select);
