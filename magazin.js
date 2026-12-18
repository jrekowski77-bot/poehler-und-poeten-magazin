"use strict";
const find = selector => document.querySelector(selector);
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

const tabs = [...document.querySelectorAll(".pp-tabs button")];
function selectEra(index) {
  tabs.forEach((tab, i) => {
    tab.setAttribute("aria-selected", String(index === i));
    tab.tabIndex = index === i ? 0 : -1;
    const panel = document.getElementById(tab.getAttribute("aria-controls"));
    panel.setAttribute("role", "tabpanel");
    panel.hidden = i !== index;
  });
}
if (tabs.length) {
  const bar = find(".pp-tabs");
  bar.hidden = false;
  bar.setAttribute("role","tablist");
  tabs.forEach((tab, i) => {
    tab.setAttribute("role","tab");
    tab.onclick = () => selectEra(i);
    tab.onkeydown = event => {
      const n = tabs.length;
      const target = {Home:0, End:n-1, ArrowLeft:(i+n-1)%n, ArrowRight:(i+1)%n}[event.key];
      if (Number.isInteger(target)) {
        event.preventDefault();
        selectEra(target);
        tabs[target].focus();
      }
    };
  });
  selectEra(Math.min(2,tabs.length-1));
}

function rotateFeatures() {
  // Berliner Kalendertag statt Zeitabstand in Stunden, auch bei Sommerzeit.
  const day = new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Berlin"}).format(new Date());
  const count = (Date.parse(day) - Date.parse("2026-12-14")) / 86400000;
  const week = Math.floor(count / 7);
  const cycle = (index,n) => ((index%n)+n)%n;
  const block = find("[data-rotation]");
  const items = [...block.children];
  const anniversary = items.find(row=>row.dataset.day.slice(5)===day.slice(5) && row.dataset.day<day);
  const weekend = cycle(count,7)>=5;
  const pool = Number(block.dataset.rotation) || items.length;
  const pinned = location.hash === "#jubilaeum-betzenberg-1976" && items.find(row=>row.dataset.day==="1976-11-27");
  const featured = pinned || anniversary || items[cycle(week+(weekend?1:0),pool)];
  for (const row of items) row.hidden = row!==featured;
  const years = Number(day.slice(0,4))-Number(featured.dataset.day.slice(0,4));
  featured.querySelector(".pp-label span").textContent = featured===anniversary
    ? "Heute vor "+years+(years===1?" Jahr":" Jahren")
    : weekend?"Wochenendlektüre":"Aus dem Archiv";
  const letter = find("#leserpost");
  const questions = JSON.parse(letter.dataset.questions);
  const q = questions[cycle(week,questions.length)];
  letter.querySelector("h2").textContent=q;
  letter.querySelector("a").href="mailto:jr@poehlerundpoeten.de?subject="+encodeURIComponent("Eure Geschichten – "+q);
}
if (find("[data-rotation]")) {
  rotateFeatures();
  window.addEventListener("hashchange",rotateFeatures);
  window.addEventListener("pageshow",rotateFeatures);
  document.addEventListener("visibilitychange",()=>{ if (!document.hidden) rotateFeatures(); });
}

const filters = find(".pp-filter");
if (filters) {
  filters.hidden=false;
  const search = filters.querySelector("input");
  const select = filters.querySelector("select");
  const list = [...document.querySelectorAll(".pp-list a")];
  const normal = text => text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replaceAll("ß","ss");
  function filter() {
    const terms=normal(search.value.trim()).split(/\s+/);
    let n=0;
    for (const link of list) {
      const text=normal(link.textContent+" "+link.dataset.keywords);
      link.hidden=!!(select.value && select.value!==link.dataset.category) || !terms.every(w=>text.includes(w));
      if (!link.hidden) n++;
    }
    find(".pp-count").textContent = n===0?"Kein Treffer. Probiere einen anderen Namen oder ein anderes Jahr.":n+(n===1?" Geschichte":" Geschichten");
  }
  search.oninput=select.onchange=filter;
  filters.querySelector("button").onclick=()=>{ search.value=select.value=""; filter(); search.focus(); };
  window.addEventListener("pageshow",filter);
}
const copy=find("#copy");
if (copy && navigator.clipboard) {
  copy.hidden=false;
  copy.onclick=async()=>{
    const url = find('link[rel="canonical"]').href;
    try {
      await navigator.clipboard.writeText(url);
      copy.nextElementSibling.textContent="Link kopiert";
    } catch { copy.nextElementSibling.textContent=url; }
  };
}
