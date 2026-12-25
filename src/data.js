export const links = { about: null, blog: null, wb: null, ozon: null };
function series(order, id, name, description, theme) {
  const path = "assets/" + id;
  return {
    order,
    id,
    name,
    description,
    theme,
    url: null,
    stores: {},
    desktopImage: path + "-desktop.webp",
    mobileImage: path + "-mobile.webp",
    thumbnail: path + "-thumb.webp",
  };
}
export const slides = [
  series(
    1,
    "EverySkin",
    "Every Skin",
    "Ночной крем с эффектом ботокса",
    "#303A20",
  ),
  series(
    2,
    "Liposome",
    "Liposome",
    "Крем-гель для кожи вокруг глаз",
    "#522432",
  ),
  series(3, "PDRN", "PDRN", "Гоммаж и лосьон для лица", "#572F36"),
].sort((a, b) => a.order - b.order);
