// The projects page, built from this list. An area: [name, picture]; its place in the list is its place in the tour.
const f = (p, n) => `assets/tour/${p}/${n}.webp?v=4`;
const SPIRIT = [['The tower', f('spirit/1', 75)], ['Park & city view', f('spirit/2', 38)], ['The entrance', f('spirit/3', 20)], ['The lounge', f('spirit/4', 20)], ['The lobby', f('spirit/5', 70)], ['Typical floor lobby', f('spirit/6', 75)], ['Games rooms', f('spirit/7', 75)], ['Pilates & gym', f('spirit/8', 75)], ['Playroom', f('spirit/9', 70)], ['Parking', f('spirit/10', 38)]];
const HOMES = [
  { k: 'res1', n: 1, text: 'Stone, dark wood and a slatted screen that separates the kitchen from the lounge.',
    areas: [['Living room', f('res1/1', '01')], ['Kitchen', f('res1/2', '01')], ['Lounge', f('res1/3', '01')], ['Bedroom', f('res1/4', 38)], ['En suite', f('res1/5', 75)], ['Shower', f('res1/6', 38)]] },
  { k: 'res2', n: 2, text: 'Ivory rooms, a curved sofa and brass details from the kitchen to the hallway.',
    areas: [['Kitchen', f('res2/1', 75)], ['Living room', f('res2/2', 38)], ['Hallway', f('res2/3', '01')]], first: 1 },
  { k: 'res3', n: 3, text: 'Marble, dark cabinetry and generous kitchens, made for hosting.',
    areas: [['Living room', f('res3', 1)], ['Kitchen', f('res3', 2)], ['Family kitchen', f('res3', 3)], ['Kitchen island', f('res3', 4)], ['Dining area', f('res3', 5)], ['Breakfast bar', f('res3', 6)], ['Marble kitchen', f('res3', 7)], ['Bedroom', f('res3', 8)]] },
];
const esc = (s) => s.replace(/&/g, '&amp;');
const pics = (a, first, eager) => a.map(([n, src], i) => `<img ${i === first ? 'class="on" ' : ''}${i === first ? `src="${src}"` : `data-src="${src}"`} alt="${i === first ? esc(n) : ''}"${eager ? '' : ' loading="lazy"'} decoding="async">`).join('');
const list = (k, name, a, first) => `<ol class="pw-l">${a.map(([n], i) => `<li><button type="button" data-tour="${k}" data-area="${i}" data-i="${i}"${i === first ? ' class="on"' : ''} aria-haspopup="dialog" aria-label="${esc(n)}, open the tour of ${name} here">${esc(n)}</button></li>`).join('')}</ol>`;
const BASE = (rep) => `<ul><li>Ongoing management</li><li>Bills and payments</li><li>Maintenance</li><li>${rep}</li><li>One contact</li></ul>`;   // the tower reports every six months, the residences every month

const strips = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `assets/projects/strip-${n}.webp`);   // column cut-outs of: spirit/1/75, res1/1/01, spirit/5/70, res2/2/38, spirit/4/20, res3/1, res1/4/38, res3/5
export const hero = `<div class="pjh" aria-hidden="true">${strips.map((s, i) => `<span style="--i:${i}"><img src="${s}" alt="" onload="this.parentNode.classList.add('in')"${i % 2 ? ' loading="lazy"' : ' fetchpriority="high"'}></span>`).join('')}</div>`;

export const body = `
<div class="dcw"><section class="sv pw pw-full" id="spirit" aria-labelledby="pw-spirit">
  <div class="pw-st">
    <div class="pw-im">${pics(SPIRIT, 0)}</div>
    <div class="pw-sh" aria-hidden="true"></div>
    <div class="pw-b">
      <div><span class="sv-lab">01 — RESIDENTIAL TOWER, JERUSALEM</span>
        <h2 class="sv-h gold" id="pw-spirit">SPIRIT <br>TOWER</h2>
        <p class="sv-p">Arched lobbies, a lounge, games rooms, a gym and a playroom, all inside the building.</p>
        <button type="button" class="sv-go sv-gold" data-tour="spirit" aria-haspopup="dialog">TAKE THE TOUR</button></div>
      <div>${list('spirit', 'Spirit Tower', SPIRIT, 0)}<a class="pw-su" href="#sukkah">The sukkah terrace</a></div>
    </div>
  </div>
  <div class="pw-x">
    <div><h3>INCLUDED</h3>${BASE('Reports every six months')}</div>
    <div class="pw-only"><h3>ONLY AT SPIRIT</h3><p>A terrace set aside for Sukkot, inside the building.</p></div>
  </div>
</section></div>

<div class="dcw"><section class="sv pk" id="sukkah" aria-labelledby="pk-h">
  <div class="pk-st" id="pk-st">
    <p class="pk-a"><span>IN MOST TOWERS,</span><span>THERE IS NO PLACE</span><span>FOR A SUKKAH.</span></p>
    <div class="pk-f"><canvas id="pk-cv" role="img" aria-label="The sukkah terrace: rows of tables with white chairs on a long wooden deck under strips of light"></canvas></div>
    <svg class="pk-o" aria-hidden="true"><rect pathLength="1"></rect></svg>
    <div class="pk-b">
      <h2 class="sv-h gold" id="pk-h">AT SPIRIT, <br>THERE IS.</h2>
      <ul>
        <li><b>A full deck</b>Set aside for Sukkot, so families celebrate without leaving the building.</li>
        <li><b>Long tables</b>Room to sit together, with neighbours or with guests.</li>
        <li><b>Light and heaters</b>For evenings that go on after dark.</li>
      </ul>
      <button type="button" class="sv-go sv-gold" data-tour="spirit" data-area="10" aria-haspopup="dialog">WALK THROUGH IT</button>
    </div>
  </div>
</section></div>
${HOMES.map((h) => `
<div class="dcw"><section class="sv pw pw-home${h.n % 2 ? '' : ' pw-dark'}" id="residence-${h.n}" aria-labelledby="pw-${h.k}">
  <div class="pw-im sv-w">${pics(h.areas, h.first || 0)}</div>
  <div class="pw-b">
    <span class="sv-lab">0${h.n + 1} — PRIVATE RESIDENCE</span>
    <h2 class="sv-h sv-in" id="pw-${h.k}">RESIDENCE ${h.n}</h2>
    <p class="sv-p">${h.text}</p>
    ${list(h.k, 'Residence ' + h.n, h.areas, h.first || 0)}
    <button type="button" class="sv-go" data-tour="${h.k}" aria-haspopup="dialog">TAKE THE TOUR</button>
  </div>
  <div class="pw-x">
    <div><h3>INCLUDED</h3>${BASE('A monthly report')}</div>
    <div class="pw-only"><h3>ON REQUEST</h3><ul><li><a href="services.html#request">Airport pickup</a></li><li><a href="services.html#request">A full fridge</a></li><li><a href="services.html#request">Service staff</a></li><li><a href="services.html#request">Private chef</a></li></ul><p>Billed separately.</p></div>
  </div>
</section></div>`).join('\n')}
`;
