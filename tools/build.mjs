// Builds services.html and projects.html from tools/services.* and tools/projects.*, tools/page.* (shared by both)
// and the parts every page shares, taken from index.html: fonts, menu, accessibility panel, contact, dialogs, WhatsApp, tours.
// Run after changing any of them:  node tools/build.mjs
import { readFileSync as rd, writeFileSync as wr } from 'node:fs';
import * as pj from './projects.mjs';
import { hebrew, unused } from './he-build.mjs';
const dir = new URL('..', import.meta.url), get = (f) => rd(new URL(f, dir), 'utf8').replace(/\r\n/g, '\n');
const ix = get('index.html');
const cut = (a, b) => { const i = ix.indexOf(a); if (i < 0) throw Error('not found: ' + a); const j = ix.indexOf(b, i + a.length); if (j < 0) throw Error('not found: ' + b); return ix.slice(i, j); };

const url = 'https://zravitz.com/';   // the address search engines should use; becomes https://zravitz.com/ when the domain is connected
const head = (file, title, desc) => cut('<meta charset', '<script type="application/ld+json">').replace(/<link rel="preload" as="image"[^\n]*\n/, '')
  .replace(/<title>.*?<\/title>/, `<title>${title}</title>`)
  .replace(/(<meta name="description" content=")[^"]*/, '$1' + desc)
  .replace(/(<meta (?:property="og|name="twitter):title" content=")[^"]*/g, '$1' + title)
  .replace(/(<meta (?:property="og|name="twitter):description" content=")[^"]*/g, '$1' + desc)
  .replace(/(<meta property="og:url" content=")[^"]*/, '$1' + url + file.replace('.html', ''))
  .replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${url}${file.replace('.html', '')}">`)
  .replace(/(hreflang="(?:en|x-default)" href=")[^"]*/g, '$1' + url + file.replace('.html', '')).replace(/(hreflang="he" href=")[^"]*/, '$1' + url + 'he/' + file.replace('.html', ''))
  .replaceAll('og-hero.jpg?v=2', 'og-' + file.replace('.html', '.jpg'))
  .replace(/(<meta property="og:image:alt" content=")[^"]*/, '$1' + desc)
  + `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': [{ '@type': 'WebPage', '@id': url + file.replace('.html', ''), url: url + file.replace('.html', ''), name: title, description: desc, about: { '@id': url + '#org' } }, { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: url }, { '@type': 'ListItem', position: 2, name: title.split(' |')[0], item: url + file.replace('.html', '') }] }] })}</script>\n`;
const css = cut('\nbody{margin:0;background:#1E332E}', '/* ---- About ---- */') + cut('/* ---- Contact ---- */', '</style>');
const chrome = (file) => cut('<!-- MENU:', '</section>')
  .replace(/href="#(?!contact)([\w-]+)"/g, 'href="./#$1"')
  .replaceAll(`href="${file}"`, `href="${file}" aria-current="page"`)
  .replaceAll('href="he/"', `href="he/${file}"`);   // the language switch leads to the same page in Hebrew
const grid = cut('<svg aria-hidden="true" viewBox="0 0 1440 810"', '</svg>') + '</svg>';
const ci = ix.indexOf('<section class="sx kt"'), contact = ix.slice(ix.lastIndexOf('<div class="dcw"', ci), ix.indexOf('</main>', ci)).replace('08 — CONTACT', '05 — CONTACT');
const li = ix.indexOf('id="kt-logo"'), logo = ix.slice(ix.indexOf('>', li) + 1, ix.indexOf('</svg>', li)).replaceAll('ktG', 'svG');
const mount = "DC.mount(document.querySelector('[data-sec=\"Main\"]'), Component);";
const js0 = cut('// tiny runtime', mount) + mount + '\n})();';
const jc = ix.indexOf('// The giant RAVITZ wordmark'), js1 = ix.slice(ix.lastIndexOf('(function(){', jc), ix.indexOf('</script>', jc));
const wa = cut('<!-- WHATSAPP', '<!-- PROJECT TOUR'), tour = cut('<!-- PROJECT TOUR', '</body>');

// each glyph's own box in the 1000px font [left, width], so every letter fills its cell of the grid
const BOX = { S: [31, 703], E: [63, 625], R: [63, 718], V: [0, 859], I: [63, 171], C: [31, 735], P: [63, 703], O: [31, 781], J: [16, 578], T: [31, 703] };
const letters = (word) => [...word].map((l, i) => `<svg viewBox="0 0 ${BOX[l][1]} 578" preserveAspectRatio="none" style="${l === 'I' ? `left:${6.25 + 12.5 * i - 1.37}%;width:2.74%` : `left:${1.125 + 12.5 * i}%`};--i:${i}"><text x="${-BOX[l][0]}" y="578">${l}</text></svg>`).join('');
const hero = (file, word, label, bg, text, skip) => `<a class="skip" href="#${skip}">Skip to the content</a>
<div class="dcw" data-sec="Main">
<section class="hg svh" aria-labelledby="svh-h">
  <h1 id="svh-h" class="sr-only">${label}</h1>
  ${bg}
  <div class="svh-sh" aria-hidden="true"></div>
  ${grid.replace('<svg ', '<svg class="svh-grid" ')}
  <div class="svh-w" aria-hidden="true">${letters(word)}</div>
  <a class="svh-logo" href="./" aria-label="RAVITZ, home page"><span style="display: block; width: 100%"><img src="assets/ravitz-word.png" alt=""><svg class="lg-s" viewBox="0 0 948 78" aria-hidden="true" style="display: block; width: 100%; height: auto; margin-top: 7%; overflow: visible"><text x="0" y="66" textLength="948" lengthAdjust="spacing" fill="#EBCF9A" style="font-family: 'Ping HL', sans-serif; font-weight: 500; font-size: 71px">MANAGED TO PERFECTION</text></svg></span></a>
  <p class="svh-st ui">${text}</p>
  <a class="svh-cta" href="#contact">Book a private meeting</a>
  ${chrome(file)}
</section>
</div>
`;
const page = (file, o) => { wr(new URL(file, dir), `<!doctype html>
<html lang="en">
<head>
<!-- built by tools/build.mjs: edit tools/* or index.html, then run it again -->
${head(file, o.title, o.desc)}<style>
${css}
${get('tools/page.css')}${get(`tools/${o.name}.css`)}</style>
<script>document.documentElement.classList.add('js')</script>
</head>
<body>
<main style="width:100%;background:#1E332E">
${hero(file, o.word, o.label, o.bg, o.text, o.skip)}${o.body}
  ${contact}</main>
<script>
${js0}
${js1}
${get('tools/page.js')}${get(`tools/${o.name}.js`)}</script>
${wa}${o.tour || ''}</body>
</html>
`); console.log(file + ' written'); };

page('services.html', { name: 'services', skip: 'included', word: 'SERVICES', title: 'Services | RAVITZ Property Management, Jerusalem',
  desc: 'What RAVITZ includes for every property it manages in Jerusalem, and what it arranges on request for private apartments: airport pickup, a full fridge, service staff and a private chef.',
  label: 'Services: what RAVITZ does for every property, and what we arrange on request', bg: '<img class="svh-bg" src="assets/services/hero.jpg" alt="" fetchpriority="high">',
  text: 'The care every property receives.<br>And the comforts kept for our residences.', body: get('tools/services.html').replace('{{LOGO}}', () => logo) });
page('projects.html', { name: 'projects', skip: 'spirit', word: 'PROJECTS', title: 'Projects | RAVITZ Property Management, Jerusalem',
  desc: 'Spirit Tower and three private residences in Jerusalem, managed by RAVITZ. Walk through every area and see what each project receives, including a sukkah terrace inside the tower.',
  label: 'Projects: Spirit Tower and three private residences in Jerusalem', bg: pj.hero, text: 'One tower. Three private residences.<br>Each with extras of its own.', body: pj.body, tour });

// the Hebrew site: the same three pages, translated and right-to-left (tools/he.mjs, tools/he-build.mjs, tools/rtl.css)
for (const f of ['index.html', 'services.html', 'projects.html']) hebrew(f, get(f), url);
if (unused().length) console.log('Hebrew pieces not found on any page:', unused());
