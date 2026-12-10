// Builds services.html from tools/services.{html,css,js} plus the parts every page shares, taken from index.html:
// fonts, menu, accessibility panel, contact section, legal dialogs, WhatsApp button.
// Run after changing any of them:  node tools/build.mjs
import { readFileSync as rd, writeFileSync as wr } from 'node:fs';
const dir = new URL('..', import.meta.url), get = (f) => rd(new URL(f, dir), 'utf8').replace(/\r\n/g, '\n');
const ix = get('index.html');
const cut = (a, b) => { const i = ix.indexOf(a); if (i < 0) throw Error('not found: ' + a); const j = ix.indexOf(b, i + a.length); if (j < 0) throw Error('not found: ' + b); return ix.slice(i, j); };

const url = 'https://hila0583278831-afk.github.io/ravitz-site/', title = 'Services | RAVITZ Property Management, Jerusalem';
const desc = 'What RAVITZ includes for every property it manages in Jerusalem, and what it arranges on request for private apartments: airport pickup, service staff and a private chef.';
const head = cut('<meta charset', '<script type="application/ld+json">')
  .replace(/<title>.*?<\/title>/, `<title>${title}</title>`)
  .replace(/(<meta name="description" content=")[^"]*/, '$1' + desc)
  .replace(/(<meta (?:property="og|name="twitter):title" content=")[^"]*/g, '$1' + title)
  .replace(/(<meta (?:property="og|name="twitter):description" content=")[^"]*/g, '$1' + desc)
  .replace(/(<meta property="og:url" content=")[^"]*/, '$1' + url + 'services.html');
const css = cut('\nbody{margin:0;background:#1E332E}', '/* ---- About ---- */') + cut('/* ---- Contact ---- */', '</style>');
const chrome = cut('<!-- MENU:', '</section>')
  .replace(/href="#(?!contact)([\w-]+)"/g, 'href="index.html#$1"')
  .replace('href="services.html"', 'href="services.html" aria-current="page"');
const grid = cut('<svg aria-hidden="true" viewBox="0 0 1440 810"', '</svg>') + '</svg>';
const ci = ix.indexOf('<section class="sx kt"'), contact = ix.slice(ix.lastIndexOf('<div class="dcw"', ci), ix.indexOf('</main>', ci)).replace('08 — CONTACT', '05 — CONTACT');
const li = ix.indexOf('id="kt-logo"'), logo = ix.slice(ix.indexOf('>', li) + 1, ix.indexOf('</svg>', li)).replaceAll('ktG', 'svG');
const mount = "DC.mount(document.querySelector('[data-sec=\"Main\"]'), Component);";
const js0 = cut('// tiny runtime', mount) + mount + '\n})();';
const jc = ix.indexOf('// The giant RAVITZ wordmark'), js1 = ix.slice(ix.lastIndexOf('(function(){', jc), ix.indexOf('</script>', jc));
const wa = cut('<!-- WHATSAPP', '<!-- PROJECT TOUR');

// each glyph's own box in the 1000px font [left, width], so every letter fills its cell of the grid
const BOX = { S: [31, 703], E: [63, 625], R: [63, 718], V: [0, 859], I: [63, 171], C: [31, 735] };
const letters = [...'SERVICES'].map((l, i) => `<svg viewBox="0 0 ${BOX[l][1]} 578" preserveAspectRatio="none" style="${l === 'I' ? `left:${6.25 + 12.5 * i - 1.37}%;width:2.74%` : `left:${1.125 + 12.5 * i}%`};--i:${i}"><text x="${-BOX[l][0]}" y="578">${l}</text></svg>`).join('');
const body = get('tools/services.html')
  .replace('{{HEROGRID}}', () => grid.replace('<svg ', '<svg class="svh-grid" '))
  .replace('{{LETTERS}}', () => letters).replace('{{CHROME}}', () => chrome).replace('{{LOGO}}', () => logo);

wr(new URL('services.html', dir), `<!doctype html>
<html lang="en">
<head>
<!-- built by tools/build.mjs: edit tools/services.* or index.html, then run it again -->
${head}<style>
${css}
${get('tools/services.css')}</style>
<script>document.documentElement.classList.add('js')</script>
</head>
<body>
<main style="width:100%;background:#1E332E">
${body}
  ${contact}</main>
<script>
${js0}
${js1}
${get('tools/services.js')}</script>
${wa}</body>
</html>
`);
console.log('services.html written');
