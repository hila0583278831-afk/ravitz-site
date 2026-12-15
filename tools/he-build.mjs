// Writes the Hebrew pages (he/index.html, he/services.html, he/projects.html) from the finished English pages:
// translates them with tools/he.mjs, turns them right-to-left with tools/rtl.css, and points the language switch the other way.
// Called by tools/build.mjs after the English pages are written.
import { readFileSync as rd, writeFileSync as wr, mkdirSync } from 'node:fs';
import { RAW, T, PATTERNS, KEEP } from './he.mjs';

const dir = new URL('..', import.meta.url);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const used = new Set();   // pieces of HTML found on at least one page
export const unused = () => RAW.filter(([en]) => !used.has(en)).map(([en]) => en.slice(0, 70));

// the big word in the hero of the inner pages, as one Hebrew word across the eight columns
const ADV = { ש: 1037, י: 282, ר: 752, ו: 295, ת: 945, ם: 928, פ: 847, ק: 817, ט: 872 };
const heroWord = (w) => { const width = [...w].reduce((a, c) => a + (ADV[c] || 800), 0) - 80;
  return `<div class="svh-w svh-he" aria-hidden="true"><svg viewBox="0 0 ${width} 578" preserveAspectRatio="none" style="left:0;width:100%;--i:0;overflow:visible"><text x="0" y="578" textLength="${width}" lengthAdjust="spacingAndGlyphs" style="direction:ltr">${w}</text></svg></div>`; };

export function hebrew(file, html, url) {
  const page = file === 'index.html' ? '' : file.replace('.html', '');
  let s = html, missing = [];
  // 1. language, direction, file paths (the Hebrew pages live one folder down)
  s = s.replace('<html lang="en">', '<html lang="he" dir="rtl">');
  s = s.replace(/(["'(]|,\s?)assets\//g, '$1../assets/');
  // 2. translation: pieces of HTML first, then whole texts (longest first, so a short word never breaks a sentence)
  for (const [en, he] of RAW) { if (s.includes(en)) { s = s.split(en).join(he); used.add(en); } }
  for (const [re, fn] of PATTERNS) s = s.replace(re, fn);
  const pairs = [...T].sort((a, b) => b[0].length - a[0].length);
  for (const [en, he] of pairs) {
    const e = esc(en);
    s = s.replace(new RegExp(`>(\\s*)${e}(\\s*)<`, 'g'), `>$1${he}$2<`)          // a text between tags
         .replace(new RegExp(`="${e}"`, 'g'), `="${he}"`)                          // an attribute
         .replace(new RegExp(`'${e}'`, 'g'), `'${he}'`)                            // a script string
         .replace(new RegExp(`"${e}"`, 'g'), `"${he}"`);
  }
  // arrows point the way Hebrew reads
  s = s.replaceAll('→', '←');
  // 3. the hero word of the inner pages
  if (file === 'services.html') s = s.replace(/<div class="svh-w" aria-hidden="true">[\s\S]*?<\/div>/, heroWord('שירותים'));
  if (file === 'projects.html') s = s.replace(/<div class="svh-w" aria-hidden="true">[\s\S]*?<\/div>/, heroWord('פרויקטים'));
  // 4. addresses: canonical and social links point to the Hebrew page; Open Graph says Hebrew
  s = s.replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${url}he/${page}">`)
       .replace(/(<meta property="og:url" content=")[^"]*/, `$1${url}he/${page}`)
       .replace('<meta property="og:type"', '<meta property="og:locale" content="he_IL">\n<meta property="og:locale:alternate" content="en_US">\n<meta property="og:type"');
  // 5. the language switch: here it leads back to English
  const en = '../' + (page ? file : '');
  s = s.replace(/<a class="lsw-he( ui)?"[^>]*>[^<]*<\/a>/g, `<a class="lsw-he$1" href="${en}" lang="en" hreflang="en" aria-label="EN, English version">EN</a>`)
       .replace(/<span class="lsw"><span aria-current="true">EN<\/span> \/ <a href="[^"]*" lang="he" hreflang="he" aria-label="[^"]*">עב<\/a><\/span>/g,
                `<span class="lsw"><a href="${en}" lang="en" hreflang="en" aria-label="EN, English version">EN</a> / <span aria-current="true">עב</span></span>`);
  // 6. right-to-left styles, last in the head so they win
  s = s.replace('</head>', `<style>\n${rd(new URL('tools/rtl.css', dir), 'utf8')}</style>\n</head>`);
  // the area chips: centre the pressed one the right-to-left way
  s = s.replace("l.scrollTo({ left: bs[i].offsetLeft - l.offsetLeft - (l.clientWidth - bs[i].offsetWidth) / 2, behavior: calm() ? 'auto' : 'smooth' });",
                "bs[i].scrollIntoView({ inline: 'center', block: 'nearest', behavior: calm() ? 'auto' : 'smooth' });");
  mkdirSync(new URL('he/', dir), { recursive: true });
  wr(new URL('he/' + file, dir), s);
  // what is still in English (outside scripts, styles and SVG drawings), so nothing is missed
  const left = new Set(), body = s.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, '').replace(/<style\b[^>]*>[\s\S]*?<\/style>/g, '').replace(/<svg\b[\s\S]*?<\/svg>/g, '');
  for (const m of body.matchAll(/>([^<>]+)</g)) { const t = m[1].replace(/\s+/g, ' ').trim(); if (/[A-Za-z]{3}/.test(t) && !/[\u0590-\u05FF]/.test(t) && !KEEP.includes(t)) left.add(t); }
  for (const m of body.matchAll(/\b(alt|aria-label|title|placeholder)="([^"]*[A-Za-z]{3}[^"]*)"/g)) if (!/^[֐-׿]/.test(m[2]) && !KEEP.includes(m[2]) && !/[֐-׿]/.test(m[2])) left.add(`[${m[1]}] ${m[2]}`);
  console.log(`he/${file} written` + (left.size ? `, still English: ${[...left].join(' | ')}` : ''));
}
