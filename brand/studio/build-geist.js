// The punch mark and wordmark drawn with Geist Mono's own letter shapes, and the review page.
// Usage: node brand/studio/build-geist.js   (needs geist-glyphs.json, made by extract-geist.py)
//
// Geist Mono (c) The Geist Project Authors, SIL Open Font License 1.1 (https://github.com/vercel/geist-font).
// Only the outlines are used, as paths: no font file is embedded or shipped.
const fs = require('fs');
const path = require('path');

const G = JSON.parse(fs.readFileSync(path.join(__dirname, 'geist-glyphs.json'), 'utf8'));
const OUT = path.join(__dirname, 'logo');
fs.mkdirSync(OUT, { recursive: true });

const C = { ink: '#1A1C20', paper: '#F4F1EC', ember: '#E8562A' };
const ADV = 600; // Geist Mono cell width
const f2 = (n) => +n.toFixed(2);

// The cursor is the foot of the "l", lifted out: same place on the baseline, same thickness, same length.
// Read from the outline of "l" (its first two points are the foot's bottom-left and top-left corners).
function cursorGlyph(weight) {
  const l = G[weight].glyphs.l;
  const [x0, , x1] = l.bbox;
  const t = +l.d.match(/^M[\d.]+ 0V([\d.]+)/)[1];
  return { d: `M${x0} 0V${t}H${x1}V0Z`, bbox: [x0, 0, x1, t] };
}

// Lays out a string in a weight. Font units, y up; the group flips it to SVG's y down.
// Returns the body (in font units, baseline at y=0, ink above is negative y) and the ink box.
function text(str, weight, { fg, accent }) {
  const font = G[weight];
  let body = '';
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  [...str].forEach((ch, i) => {
    const g = ch === '_' ? cursorGlyph(weight) : font.glyphs[ch];
    const ox = i * ADV;
    const fill = ch === '_' ? accent : fg;
    body += `<path transform="translate(${ox} 0)" d="${g.d}" fill="${fill}"/>`;
    const [bx0, by0, bx1, by1] = g.bbox;
    x0 = Math.min(x0, ox + bx0); x1 = Math.max(x1, ox + bx1);
    y0 = Math.min(y0, by0); y1 = Math.max(y1, by1);
  });
  // flipped: SVG y = -font y
  return { body: `<g transform="scale(1 -1)">${body}</g>`, box: { x: x0, y: -y1, w: x1 - x0, h: y1 - y0 }, cells: str.length };
}

// ---------- The punch: a solid die with "f_" cut out ----------
const DIE = 120;
const M = 4;
const CH = 18;
const PUNCH_WEIGHT = 'Bold';
let maskId = 0;
function punch(colors, { weight = PUNCH_WEIGHT, pad = 18 } = {}) {
  const t = text('f_', weight, { fg: '#000', accent: '#000' });
  const avail = DIE - 2 * M - 2 * pad;
  const s = avail / Math.max(t.box.w, t.box.h);
  // centre the ink box of "f_" in the die
  const ox = DIE / 2 - (t.box.x + t.box.w / 2) * s;
  const oy = DIE / 2 - (t.box.y + t.box.h / 2) * s;
  const a = M, b = DIE - M;
  const die = `M${a + CH} ${a}H${b - CH}L${b} ${a + CH}V${b - CH}L${b - CH} ${b}H${a + CH}L${a} ${b - CH}V${a + CH}Z`;
  const id = `cut${++maskId}`;
  const g = `<g transform="translate(${f2(ox)} ${f2(oy)}) scale(${f2(s)})">`;
  const cur = cursorGlyph(weight);
  const cursor = colors.accent !== colors.fg
    ? `${g}<g transform="scale(1 -1)"><path transform="translate(${ADV} 0)" d="${cur.d}" fill="${colors.accent}"/></g></g>`
    : '';
  return {
    vb: `0 0 ${DIE} ${DIE}`,
    body:
      `<defs><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${DIE}" height="${DIE}"><rect width="${DIE}" height="${DIE}" fill="#fff"/>${g}${t.body}</g></mask></defs>` +
      `<path d="${die}" fill="${colors.fg}" mask="url(#${id})"/>` + cursor,
  };
}

// ---------- Wordmark and horizontal lockup ----------
const WORD_WEIGHT = 'SemiBold';
function wordmark(colors, str = 'ferrarolabs_', weight = WORD_WEIGHT) {
  const t = text(str, weight, colors);
  const top = -760, h = 760 + 160; // room for ascenders and the underscore
  return { vb: `0 ${top} ${str.length * ADV} ${h}`, body: t.body };
}
function lockup(colors, weight = WORD_WEIGHT) {
  const p = punch(colors);
  const t = text('ferrarolabs', weight, colors);
  const ph = 100;
  const ts = 50 / 710; // wordmark: ascender height 50 units next to a 100-unit punch
  const tx = ph + 20;
  const baseline = ph / 2 + (710 * ts) / 2 - 3;
  return {
    vb: `0 0 ${f2(tx + t.box.x * ts + 11 * ADV * ts)} ${ph}`,
    body: `<g transform="scale(${f2(ph / DIE)})">${p.body}</g><g transform="translate(${tx} ${f2(baseline)}) scale(${f2(ts)})">${t.body}</g>`,
  };
}

const svg = (m, style = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${m.vb}"${style ? ` style="${style}"` : ''}>${m.body}</svg>`;

const themes = {
  chiaro: { fg: C.ink, accent: C.ember },
  scuro: { fg: C.paper, accent: C.ember },
  mono: { fg: C.ink, accent: C.ink },
  'mono-negativo': { fg: C.paper, accent: C.paper },
};
for (const [t, c] of Object.entries(themes)) {
  fs.writeFileSync(path.join(OUT, `punzone-${t}.svg`), svg(punch(c)));
  fs.writeFileSync(path.join(OUT, `orizzontale-${t}.svg`), svg(lockup(c)));
  fs.writeFileSync(path.join(OUT, `scritta-${t}.svg`), svg(wordmark(c)));
}

// ---------- Review page ----------
const L = themes.chiaro, Dk = themes.scuro;
const pix = (m, n, bg = C.paper) => `<canvas class="pix" width="${n}" height="${n}" data-bg="${bg}" data-svg="${encodeURIComponent(svg(m))}" style="width:${n * 5}px;height:${n * 5}px"></canvas>`;
function gridded(str, weight) {
  const t = text(str, weight, L);
  const w = str.length * ADV;
  let g = '';
  for (let i = 0; i <= str.length; i++) g += `<line x1="${i * ADV}" y1="-760" x2="${i * ADV}" y2="160" stroke="#3B82F6" stroke-width="6"/>`;
  for (const y of [-710, -G[weight].xHeight, 0]) g += `<line x1="0" y1="${y}" x2="${w}" y2="${y}" stroke="#3B82F6" stroke-width="6" stroke-dasharray="30 30"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -770 ${w + 20} 940" style="width:100%;max-width:${str.length * 64}px;display:block">${g}${t.body}</svg>`;
}

const html = `<!DOCTYPE html>
<html lang="it"><head><meta charset="utf-8"><title>ferrarolabs · logo in Geist Mono</title>
<style>
  body{margin:0;padding:32px 40px 80px;background:#E9E6E0;color:${C.ink};font:15px/1.5 system-ui,sans-serif}
  h1{margin:0 0 4px;font-size:26px} h3{margin:26px 0 8px;font-size:13px;text-transform:uppercase;letter-spacing:.06em;color:#6b6760}
  p{max-width:780px;color:#4a4740}
  section{background:#fff;border-radius:14px;padding:26px 28px;margin:22px 0;max-width:1100px}
  .row{display:flex;gap:14px;flex-wrap:wrap;align-items:center}
  .tile{width:220px;height:220px;border-radius:10px;display:grid;place-items:center}
  .wide{flex:1;min-width:380px;height:110px;border-radius:10px;display:grid;place-items:center}
  .light{background:${C.paper}} .dark{background:${C.ink}} .ember{background:${C.ember}}
  .pad{padding:16px 20px;border-radius:10px;display:flex;gap:18px;align-items:end}
  .use{display:flex;flex-direction:column;align-items:center;gap:8px;font-size:12px;color:#6b6760}
  .avatar{width:120px;height:120px;border-radius:14px;overflow:hidden;background:${C.paper};border:1px solid #d0ccc4}
  .sticker{width:120px;height:120px;border-radius:22px;background:#fff;box-shadow:0 3px 14px 4px rgba(0,0,0,.18)}
  .shirt{width:150px;height:160px;background:#2E3440;clip-path:polygon(28% 0,72% 0,100% 18%,88% 34%,80% 28%,80% 100%,20% 100%,20% 28%,12% 34%,0 18%);display:grid;place-items:center}
  .post{width:240px;height:150px;position:relative;border-radius:8px;overflow:hidden;background:linear-gradient(135deg,#9AA7B2,#5E6B78)}
  .shot{position:absolute;inset:18px 30px 0 30px;background:#F7F7F7;border-radius:6px 6px 0 0;display:grid;place-items:center;color:#999;font-size:12px}
  .stamp{position:absolute;right:8px;bottom:8px;width:36px;height:36px}
  .pix{image-rendering:pixelated;display:block}
  .wl{font-size:12px;color:#6b6760;width:90px}
  .footer-demo{margin-top:18px;padding:12px 16px;border-top:1px solid #e5e2dc;color:#6b6760;font-size:14px}
</style></head><body>
<h1>ferrarolabs · il logo in Geist Mono</h1>
<p>Le lettere sono quelle di <b>Geist Mono</b> (Vercel, licenza SIL Open Font License 1.1), convertite in tracciati: nel logo non c'è nessun font.
Il cursore è il piede della \"l\": stessa posizione sulla linea di base, stesso spessore, stessa lunghezza, cambia solo il colore. La spaziatura è quella del font.</p>

<section>
  <h3>Il punzone · Geist Mono ${PUNCH_WEIGHT}</h3>
  <div class="row">
    <div class="tile light">${svg(punch(L), 'height:190px')}</div>
    <div class="tile dark">${svg(punch(Dk), 'height:190px')}</div>
    <div class="tile light">${svg(punch(themes.mono), 'height:190px')}</div>
    <div class="tile ember">${svg(punch(themes['mono-negativo']), 'height:190px')}</div>
  </div>
  <h3>In piccolo (16 · 24 · 32 · 64 px) e pixel reali a 16 e 24 px (×5)</h3>
  <div class="row">
    <div class="light pad">${[16, 24, 32, 64].map((n) => svg(punch(L), `height:${n}px;width:${n}px`)).join('')}</div>
    <div class="dark pad">${[16, 24, 32, 64].map((n) => svg(punch(Dk), `height:${n}px;width:${n}px`)).join('')}</div>
    <div class="light pad">${pix(punch(L), 16)}${pix(punch(L), 24)}</div>
    <div class="dark pad">${pix(punch(Dk), 16, C.ink)}${pix(punch(Dk), 24, C.ink)}</div>
  </div>
</section>

<section>
  <h3>La scritta · tre pesi a confronto</h3>
  ${['Medium', 'SemiBold', 'Bold'].map((w) => `<div class="row" style="margin-bottom:10px"><span class="wl">${w}${w === WORD_WEIGHT ? ' (proposto)' : ''}</span><div class="wide light">${svg(wordmark(L, 'ferrarolabs_', w), 'height:44px')}</div></div>`).join('')}
  <h3>Orizzontale · punzone + scritta ${WORD_WEIGHT}</h3>
  <div class="row">
    <div class="wide light">${svg(lockup(L), 'height:60px')}</div>
    <div class="wide dark">${svg(lockup(Dk), 'height:60px')}</div>
  </div>
  <h3>La griglia di Geist Mono</h3>
  ${gridded('ferrarolabs_', WORD_WEIGHT)}
</section>

<section>
  <h3>Nell'uso</h3>
  <div class="row" style="gap:22px;align-items:flex-start">
    <div class="use"><div class="avatar">${svg(punch(L), 'width:100%;height:100%')}</div><span>Avatar GitHub</span></div>
    <div class="use"><div class="sticker">${svg(punch(L), 'width:100%;height:100%')}</div><span>Sticker</span></div>
    <div class="use"><div class="shirt">${svg(punch(themes['mono-negativo']), 'width:50%')}</div><span>Maglietta, 1 colore</span></div>
    <div class="use"><div class="post"><div class="shot">screenshot di jamly</div><div class="stamp">${svg(punch(L), 'width:100%;height:100%')}</div></div><span>Post LinkedIn, timbro d'angolo</span></div>
  </div>
  <div class="footer-demo">© 2026 · fatto da ${svg(punch(L), 'height:18px;width:18px;vertical-align:-4px')} ferrarolabs &nbsp;·&nbsp; scheda del browser: ${svg(punch(L), 'height:16px;width:16px;vertical-align:-3px')} ferrarolabs</div>
</section>
<script>
for (const c of document.querySelectorAll('canvas.pix')) {
  const img = new Image();
  img.onload = () => { const x = c.getContext('2d'); x.fillStyle = c.dataset.bg; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height); };
  img.src = 'data:image/svg+xml;charset=utf-8,' + c.dataset.svg;
}
</script>
</body></html>`;
fs.writeFileSync(path.join(__dirname, '04-geist.html'), html);
console.log('ok', fs.readdirSync(OUT).length, 'svg');
