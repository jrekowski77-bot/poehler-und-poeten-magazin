import { readFileSync, writeFileSync, cpSync, mkdirSync, existsSync } from 'node:fs';
import { strict as assert } from 'node:assert';
const data = JSON.parse(readFileSync('inhalte.json', 'utf8'));
const template = readFileSync('vorlage.html', 'utf8');
const { articles, cards, timeline, books, questions } = data;
const stories = Object.values(articles).sort((a,b) => b.published.localeCompare(a.published));
const origin = 'https://poehlerundpoeten.de';
const paths = [];
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const href = a => `/geschichten/${a.slug}/`;
const date = value => new Date(value).toLocaleDateString('de-DE',{dateStyle:'long', timeZone:'UTC'});
const published = a => `<time datetime="${a.published}">${date(a.published)}</time>`;
const arrow = '<span class="pp-arrow" aria-hidden="true">→</span>';
const section = (title,aside='') => `<div class="pp-section-head"><h2>${esc(title)}<span>.</span></h2>${aside}</div>`;
const read = (a,text='Geschichte lesen',style='pp-text-link') => `<a class="${style}" href="${href(a)}">${text} ${arrow}</a>`;
const photo = (a,eager=false) => `<figure class="pp-photo"><img loading="${eager?'eager':'lazy'}" src="${esc(a.image.slice(1))}" alt="${esc(a.alt)}"><figcaption>KI-generierte Illustration</figcaption></figure>`;
const external = (url,title,sponsored=false) => {
  assert.equal(new URL(url).protocol, 'https:');
  return `<a class="pp-text-link" href="${esc(url)}" target="_blank" rel="${sponsored?'sponsored nofollow ':''}noopener noreferrer">${esc(title)} <span class="pp-arrow pp-external" aria-hidden="true"></span></a>`;
};
const send = q => 'mailto:jr@poehlerundpoeten.de?subject=' + encodeURIComponent('Eure Geschichten – ' + q);
const validDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s) && new Date(s).toISOString().slice(0,10) === s;
assert.equal(new Set(stories.map(a=>a.slug)).size, stories.length);
assert.equal(cards.length,3);
assert.equal(new Set([data.hero,...cards]).size,4);
assert(questions.length && timeline.length);
assert.equal(articles[data.hero].published, stories[0].published);
assert(stories[0].published <= new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Berlin'}).format(new Date()), 'Noch nicht veröffentlichen');
for (const a of stories) {
  assert(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(a.slug) && a.title && a.lead && a.body.length);
  assert(validDate(a.published) && (!a.event || validDate(a.event)));
  assert(/^\.\/images\/[a-zA-Z0-9._-]+$/.test(a.image) && existsSync(a.image) && a.alt);
  if (a.category==='Eure Geschichten') assert(a.approved===true,'Leserpost ohne Freigabe');
  if (a.book) assert(books.some(b=>b.title===a.book));
}
mkdirSync('dist',{recursive:true});
for (const file of ['fonts','images','magazin.js','site.css']) cpSync(file,'dist/'+file,{recursive:true});
// Die bisherige Datenadresse bleibt für ältere Links verfügbar.
writeFileSync('dist/inhalte.js','window.MAGAZIN = '+JSON.stringify(data,null,2)+';\n');

function page(path,title,description,main,a) {
  const canonical=origin+path;
  const meta=`<title>${esc(title)} · Pöhler &amp; Poeten</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${canonical}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:locale" content="de_DE">
  <meta property="og:type" content="${a?'article':'website'}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:image" content="${origin+(a??articles[data.hero]).image.slice(1)}">
  ${a?`<meta property="article:published_time" content="${a.published}">`:''}`;
  mkdirSync('dist'+path,{recursive:true});
  writeFileSync('dist'+path+'index.html',template.replace('{{META}}',()=>meta).replace('{{MAIN}}',()=>main));
  paths.push(canonical);
}

function book(b) {
  assert(b.available === undefined || typeof b.available === 'boolean');
  return `<article><p class="pp-label">${esc(b.author)}</p>
    <h3>${esc(b.title)}</h3><p>${esc(b.description)}</p>
    ${external(b.href,'Zum Verlag')}${b.available === false ? '' : offer(b)}</article>`;
}
function offer(b) {
  const url = new URL(b.affiliate), params=url.searchParams;
  const target = new URL(params.get('ued'));
  assert(url.origin==='https://www.awin1.com' && url.pathname==='/cread.php' &&
    params.get('awinmid')==='11364' && params.get('awinaffid')==='3191596' && params.size===3 &&
    target.origin==='https://www.medimops.de' && /^\/[a-z0-9-]+-M[0-9X]+\.html$/i.test(target.pathname) &&
    !target.search && !target.hash && !url.username && !target.username && b.edition);
  return `
    <div class="pp-ad"><strong>Werbung · Affiliate-Link</strong><br>
    <span class="pp-edition">${esc(b.edition)}</span><br>
    ${external(b.affiliate,'Gebraucht bei medimops ansehen',true)}<br>
    Bei einem Kauf über diesen Link können wir eine Provision erhalten.</div>`;
}
const card = a => `<article class="pp-story-card">${photo(a)}<div class="pp-story-body">
  <p class="pp-label">${esc(a.label)}</p>
  <h3><a class="pp-card-link" href="${href(a)}">${esc(a.title)}</a></h3>
  <p>${esc(a.lead)}</p><span class="pp-story-arrow">${arrow}</span></div></article>`;
const intro = articles[data.hero];
const selected = new Set([intro,...cards.map(id=>articles[id])]);
const rotation = stories.filter(a=>a.event && !selected.has(a) && !timeline.some(t=>articles[t.story]===a));
const calendar = [...rotation,...stories.filter(a=>a.event && !rotation.includes(a))];
function feature(a,i) {
  return `<article class="pp-anniversary" data-day="${a.event}" ${i?'hidden':''}>
    <div class="pp-anniversary-copy"><p class="pp-label"><span>Aus dem Archiv</span> · ${date(a.event)}</p>
    <h3>${esc(a.title)}</h3><p>${esc(a.lead)}</p>${read(a)}</div>${photo(a)}</article>`;
}
const eraPanel = (t,i) => {
  const a=articles[t.story];
  return `<div class="pp-era" id="zeit-${i}" aria-labelledby="tab-${i}">
    <div class="pp-era-copy"><p class="pp-year" aria-hidden="true">${t.year}</p>
    <p class="pp-label">${esc(t.date)}</p><h3>${esc(a.title)}</h3>
    <p>${esc(a.lead)}</p>${read(a,'Zeitreise lesen')}</div>${photo(t)}</div>`;
};
const archiveLink = `<a class="pp-text-link" href="/archiv/">Alle ${stories.length} Geschichten ${arrow}</a>`;
const shelf = {image:'./images/buch-farbe-OAEFBQQ3.jpg',alt:'Leinengebundenes Buch, Lesebrille und Fanschal auf dunklem Holz'};
const fan = {image:'./images/kurve-farbe-7KF2HYXK.jpg',alt:'Fans mit einem gestreiften Schal auf der Tribüne'};
page('/','Magazin für Fußballgeschichten','Geschichten von damals. Für alle, die sich erinnern. Fußballgeschichten, historische Zeitreisen und Lesetipps.',`
<section class="pp-shell pp-hero">
  <div class="pp-hero-copy">
    <p class="pp-label"><span class="pp-marker">Neu im Magazin</span> <span>${published(intro)} · ${esc(intro.category)}</span></p>
    <h1>${esc(intro.title)}</h1>
    <p class="pp-hero-lead">${esc(intro.lead)}</p>${read(intro,'Geschichte lesen','pp-button pp-dark')}
  </div>${photo(intro,true)}
</section>
<section class="pp-shell pp-section" id="geschichten">
  ${section('Fußballgeschichten',archiveLink)}
  <div class="pp-story-grid">${cards.map(id=>card(articles[id])).join('')}</div>
</section>
<section class="pp-timeline" id="zeitreisen"><div class="pp-shell">
  ${section('Zeitreisen','<p>Ein Jahrzehnt, ein Moment.</p>')}
  <div id="jubilaeum-betzenberg-1976" data-rotation="${rotation.length}">${calendar.map(feature).join('')}</div>
  <div class="pp-tabs" aria-label="Jahrzehnt wählen" hidden>${timeline.map((t,i)=>`<button id="tab-${i}" aria-controls="zeit-${i}">${esc(t.tab)}</button>`).join('')}</div>
  ${timeline.map(eraPanel).join('')}
</div></section>
<section class="pp-shell pp-letter" id="leserpost" data-questions="${esc(JSON.stringify(questions))}">
  <div><p class="pp-label"><span class="pp-marker">Eure Geschichten</span> Frage der Woche</p>
  <h2>${esc(questions[0])}</h2></div>
  <div><p>Erzähl uns von deinem Fußballmoment. Ein paar Sätze genügen. Wir veröffentlichen deine Geschichte erst, wenn du Text und Namensnennung freigegeben hast.</p>
  <a class="pp-button pp-dark" href="${send(questions[0])}">Geschichte einsenden ${arrow}</a>
  <p class="pp-address">jr@poehlerundpoeten.de · <a href="#datenschutz">Datenschutz</a></p></div>
</section>
<section class="pp-shell pp-section" id="empfehlungen">
  ${section('Empfehlungen','<p>Lesestoff für die Zeit zwischen zwei Spieltagen.</p>')}
  <div class="pp-books">${photo(shelf)}<div class="pp-book-list">${books.map(book).join('')}</div></div>
</section>
<section class="pp-partner" id="kooperationen"><div class="pp-shell pp-partner-grid"><div>
  <p class="pp-label">Kooperationen</p><h2>Gemeinsam Fußball erzählen.</h2>
  <p>Ihr habt ein Vereinsarchiv, eine gute Geschichte oder eine Idee für einen Film? Wir arbeiten mit Vereinen, Medien und Partnern, die etwas zur Fußballkultur beitragen.</p>
  <a class="pp-button pp-lime" href="mailto:jr@poehlerundpoeten.de">Kooperation per E-Mail anfragen ${arrow}</a>
</div>${photo(fan)}</div></section>`);

page('/archiv/','Geschichtenarchiv','Alle Fußballgeschichten im Archiv. Nach Themen filtern und Spieler, Orte oder Jahre suchen.',`
<section class="pp-shell pp-archive">
  <p class="pp-label">Pöhler &amp; Poeten</p><h1>Geschichtenarchiv</h1>
  <div class="pp-filter" hidden>
    <label>Suche <input type="search" placeholder="Name, Verein oder Jahr"></label>
    <label>Rubrik <select><option value="">Alle Rubriken</option>
    ${[...new Set(stories.map(a=>a.category))].map(c=>`<option>${esc(c)}</option>`).join('')}</select></label>
    <button class="pp-text-link" type="button">Zurücksetzen</button>
  </div>
  <p class="pp-count" role="status">${stories.length} Geschichten</p>
  <div class="pp-list">${stories.map(a=>`<a href="${href(a)}" data-category="${esc(a.category)}" data-keywords="${esc([a.event,...a.body].join(' '))}">
    <span class="pp-label">${esc(a.category)}<br>${published(a)}</span>
    <div><p class="pp-label">${esc(a.label)}</p><h2>${esc(a.title)}</h2><p>${esc(a.lead)}</p></div>${arrow}</a>`).join('')}</div>
  <a class="pp-text-link" href="/#leserpost">Deine Geschichte einsenden ${arrow}</a>
</section>`);

for (const [i,a] of stories.entries()) {
  const sources = a.sources ?? (a.source ? [a.source] : []);
  const next = stories.slice(i+1).concat(stories.slice(0,i));
  const other = next.find(row=>row.category===a.category) || next[0];
  const tip = books.find(b=>b.title===a.book);
  page(href(a),a.title,a.lead,`
  <article class="pp-shell pp-article">
    <a class="pp-text-link" href="/archiv/">← Zum Geschichtenarchiv</a>
    <p class="pp-label">${esc(a.label)} · ${published(a)}</p>
    <h1>${esc(a.title)}</h1><p class="pp-article-lead">${esc(a.lead)}</p>
    ${photo(a,true)}
    <div class="pp-prose">${a.body.map(p=>`<p>${esc(p)}</p>`).join('\n')}</div>
    ${sources.length?`<aside class="pp-sources"><h2>Quellen</h2>${sources.map(s=>external(s.url,s.label)).join('')}</aside>`:''}
    <div class="pp-actions">
      <a class="pp-text-link" href="${a.question?send(a.question):'/#leserpost'}">${esc(a.question||'Deine Geschichte erzählen')} ${arrow}</a>
      <button type="button" class="pp-text-link" id="copy" hidden>Link kopieren</button>
      <span role="status"></span>
    </div>
  </article>
  <div class="pp-shell pp-related">
    <section><h2>Weiterlesen</h2>${card(other)}</section>
    ${tip?`<section><h2>Passender Lesetipp</h2><div class="pp-book-list">${book(tip)}</div></section>`:''}
  </div>`,a);
}
writeFileSync('dist/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map(url=>`<url><loc>${url}</loc></url>`).join('\n')}
</urlset>\n`);
writeFileSync('dist/robots.txt',`User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
console.log(paths.length,'Seiten erstellt');
