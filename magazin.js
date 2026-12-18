"use strict";
const {articles, cards, timeline, books} = window.MAGAZIN;
const find = selector => document.querySelector(selector);
function element(tag, classes = "", ...parts) {
  const node = document.createElement(tag);
  if (classes) node.className = classes;
  node.append(...parts);
  return node;
}
function arrow(external = false) {
  const icon = element("span", external ? "pp-arrow pp-external" : "pp-arrow", external ? "" : "→");
  icon.setAttribute("aria-hidden", "true");
  return icon;
}
function photo(item, eager = false) {
  const img = element("img");
  img.alt = item.alt;
  img.loading = eager ? "eager" : "lazy";
  img.decoding = "async";
  img.src = item.image;
  return element("figure", "pp-photo", img, element("figcaption", "", "KI-generierte Illustration"));
}
function link(text, href, sponsored = false) {
  const a = element("a", "pp-text-link", text + " ", arrow(true));
  if (/^https:\/\//i.test(href)) a.href = href;
  a.target = "_blank";
  a.rel = sponsored ? "sponsored nofollow noopener noreferrer" : "noreferrer";
  return a;
}
function readButton(story, text, classes = "pp-text-link") {
  const button = element("button", classes, text);
  button.type = "button";
  if (classes !== "pp-card-link") button.append(" ", arrow());
  button.onclick = () => showArticle(story);
  return button;
}
const label = text => element("p", "pp-label", text);
const paragraph = text => element("p", "", text);

// Hauptmenü
const menu = find(".pp-menu");
const nav = find("#pp-main-nav");
function toggleMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  menu.firstElementChild.textContent = open ? "×" : "☰";
  nav.classList.toggle("pp-nav-open", open);
}
menu.onclick = () => toggleMenu(!nav.classList.contains("pp-nav-open"));
nav.onclick = () => toggleMenu(false);
nav.onkeydown = event => {
  if (event.key === "Escape") { toggleMenu(false); menu.focus(); }
};

// Lesefenster
const dialog = find("dialog");
function showArticle(story) {
  const title = element("h2", "", story.title);
  title.id = "pp-dialog-title";
  const article = find(".pp-article");
  article.replaceChildren(label(story.label), title, element("p", "pp-article-lead", story.lead),
    photo(story), ...story.body.map(paragraph));
  if (story.source?.url) article.append(link(story.source.label, story.source.url));
  dialog.showModal();
  dialog.scrollTop = 0;
  document.body.style.overflow = "hidden";
}
find(".pp-close").onclick = () => dialog.close();
dialog.onclick = event => { if (event.target === dialog) dialog.close(); };
dialog.onclose = () => { document.body.style.overflow = ""; };

// Titelgeschichte und Karten
const hero = articles.titel;
const headline = element("h1");
headline.id = "pp-hero-title";
if (hero.title === "Zwei Freunde. Ein Abstiegskampf.") {
  headline.append("Zwei Freunde.", element("br"), "Ein Abstiegs\u00adkampf.");
} else headline.textContent = hero.title;
find(".pp-hero-copy").append(
  element("p", "pp-label", element("span", "pp-marker", "Titelgeschichte"),
    element("span", "", hero.label.replace(/^Titelgeschichte · /, "").replace(/ (\d{4})$/, " · $1"))),
  headline, element("p", "pp-hero-lead", hero.lead), readButton(hero, "Geschichte lesen", "pp-button pp-dark"));
find(".pp-hero").append(photo(hero, true));
for (const id of cards) {
  const story = articles[id];
  find(".pp-story-grid").append(element("article", "pp-story-card", photo(story),
    element("div", "pp-story-body", label(story.label),
      element("h3", "", readButton(story, story.title, "pp-card-link")),
      paragraph(story.lead), element("span", "pp-story-arrow", arrow()))));
}

// Jubiläum und Zeitreisen
const special = articles.jubilaeum;
const heading = element("h3", "", special.title);
heading.id = "pp-anniversary-title";
find(".pp-anniversary-copy").append(label(special.label), heading, paragraph(special.lead),
  readButton(special, "Jubiläumsgeschichte lesen"));
find(".pp-anniversary").append(photo(special));
function selectEra(index) {
  const era = timeline[index];
  const story = articles[era.story];
  tabs.forEach((tab, i) => {
    tab.setAttribute("aria-selected", String(index === i));
    tab.tabIndex = index === i ? 0 : -1;
  });
  const panel = find("#pp-era-panel");
  panel.setAttribute("aria-labelledby", tabs[index].id);
  const year = element("p", "pp-year", era.year);
  year.setAttribute("aria-hidden", "true");
  panel.replaceChildren(element("div", "pp-era-copy", year, label(era.date),
    element("h3", "", story.title), paragraph(story.lead), readButton(story, "Zeitreise lesen")), photo(era));
}
const tabs = timeline.map((era, i) => {
  const tab = element("button", "", era.tab);
  tab.id = "pp-era-" + i;
  tab.setAttribute("role", "tab");
  tab.setAttribute("aria-controls", "pp-era-panel");
  tab.onclick = () => selectEra(i);
  tab.onkeydown = event => {
    const n = timeline.length;
    const target = {Home:0, End:n-1, ArrowLeft:(i+n-1)%n, ArrowRight:(i+1)%n}[event.key];
    if (Number.isInteger(target)) {
      event.preventDefault();
      selectEra(target);
      tabs[target].focus();
    }
  };
  return tab;
});
find(".pp-tabs").append(...tabs);
selectEra(Math.min(2, tabs.length - 1));

// Lesetipps mit optionaler Gebrauchtoption
function isPartnerLink(address) {
  try {
    const url = new URL(address);
    const params = url.searchParams;
    const target = new URL(params.get("ued"));
    return url.origin === "https://www.awin1.com" && url.pathname === "/cread.php" &&
      params.get("awinmid") === "11364" && params.get("awinaffid") === "3191596" &&
      [...params].length === 3 && target.origin === "https://www.medimops.de" &&
      /^\/[a-z0-9-]+-M[0-9X]+\.html$/i.test(target.pathname) &&
      !target.search && !target.hash && !url.username && !target.username;
  } catch { return false; }
}
for (const book of books) {
  const item = element("article", "", label(book.author), element("h3", "", book.title), paragraph(book.description));
  const publisher = link("Zum Verlag", book.href);
  publisher.setAttribute("aria-label", book.title + " beim Verlag ansehen");
  item.append(publisher);
  if (book.affiliate && book.edition && isPartnerLink(book.affiliate)) {
    item.append(element("div", "pp-ad",
      element("strong", "", "Werbung · Affiliate-Link"), element("br"),
      element("span", "pp-edition", book.edition), element("br"),
      link("Gebraucht bei medimops ansehen", book.affiliate, true), element("br"),
      "Bei einem Kauf über diesen Link können wir eine Provision erhalten."));
  }
  find(".pp-book-list").append(item);
}
