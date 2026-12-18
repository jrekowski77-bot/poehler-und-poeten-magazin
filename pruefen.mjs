// Nach dem Build ausführen. --live vergleicht jede öffentliche Datei mit dist/.
import {relative,join} from 'node:path';
import {strict as assert} from 'node:assert';
import {readFileSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const origin = 'https://poehlerundpoeten.de';
const base = new URL('./dist/',import.meta.url);
const files = readdirSync(base,{recursive:true,withFileTypes:true}).filter(f=>f.isFile())
  .map(f=>relative(base.pathname,join(f.parentPath,f.name)));
const {articles,books} = JSON.parse(readFileSync('inhalte.json'));
const pages = files.filter(f=>f.endsWith('index.html'));
const publicPath = file => '/'+file.replace(/index\.html$/,'');
const read = file=>readFileSync(new URL(file,base),'utf8');
const bookLinks = list => list.filter(b=>b.available !== false).map(b=>b.affiliate.replaceAll('&','&amp;'));
const ads = html=>Array.from(html.matchAll(/href="([^"]+)"[^>]*rel="sponsored /g),m=>m[1]);
const archive = read('archiv/index.html');
const sitemap = read('sitemap.xml');
assert.equal(pages.length,Object.keys(articles).length+2);
function checkBooks(html,list) {
  const links=bookLinks(list);
  assert.deepEqual(ads(html),links);
  for(const b of list) assert(html.includes('href="'+b.href.replaceAll('&','&amp;')+'"'),b.title);
  assert.equal((html.match(/Werbung · Affiliate-Link/g)||[]).length,links.length);
  assert.equal((html.match(/Bei einem Kauf über diesen Link können wir eine Provision erhalten\./g)||[]).length,links.length);
}
checkBooks(read('index.html'),books);
for (const a of Object.values(articles)) {
  const path = 'geschichten/'+a.slug+'/';
  const html = read(path+'index.html');
  assert(archive.includes('href="/'+path+'"'));
  checkBooks(html,books.filter(b=>b.title===a.book));
  assert.equal((html.match(/<h1>/g)||[]).length,1);
  assert(!html.includes('{{MAIN}}') && !html.includes('undefined'));
}
for (const page of pages) {
  const url=origin+publicPath(page);
  const html=read(page);
  assert(sitemap.includes('<loc>'+url+'</loc>'));
  assert(html.includes('rel="canonical" href="'+url+'"'));
  for (const [,path] of html.matchAll(/(?:href|src)="(\/[^"]*|#[^"]*)"/g)) {
    const link=new URL(path,url);
    const file=link.pathname.slice(1)+(link.pathname.endsWith('/')?'index.html':'');
    assert(files.includes(file),file);
    if(link.hash) assert(read(file).includes('id="'+link.hash.slice(1)+'"'),path);
  }
}
console.log(pages.length,'Seiten, alle internen Ziele und Lesetipps geprüft.');
if(process.argv.includes('--live')){
  let badges=0;
  for (const file of files) {
    const url = origin+publicPath(file);
    const body = execFileSync('curl',['--max-time','20','--retry','2','-fsS','-H','Accept-Encoding: identity',url],{maxBuffer:10e6});
    const local=readFileSync(new URL(file,base));
    if (body.equals(local)) continue;
    // Netlify ergänzt bei manchen HTML-Antworten sein öffentliches Badge.
    assert(file.endsWith('.html') && body.subarray(0,local.length).equals(local),url);
    const suffix=body.subarray(local.length).toString();
    assert(/^<script async src="\/\.netlify\/scripts\/hud\?variant=public"(?: data-[a-z-]+="[\w.-]+")+><\/script>\s*$/.test(suffix),url);
    badges++;
  }
  console.log(files.length,'Dateien stimmen überein. Netlify-Badge auf',badges,'Seiten.');
}
