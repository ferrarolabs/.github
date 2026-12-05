// The punch mark (direction A) on a monospace grid, and its review page.
// Usage: node brand/studio/build-punzone.js
//
// Every character, the cursor included, sits in a cell of the same width, as in a terminal.
// Narrow letters (f, l, r) get terminal-style serifs so they fill their cell like the round ones.
// Vertical grid: ascender top y=0, x-height top y=19, baseline y=63 (outer edges of the stroke).
const fs = require('fs');
const path = require('path');

const OUT = path.join(__dirname, 'punzone');
fs.mkdirSync(OUT, { recursive: true });

const C = { ink: '#1A1C20', paper: '#F4F1EC', ember: '#E8562A' };
const SW = 8;
const H = SW / 2;
const ADV = 40; // cell width
const RX = 14; // bowl half-width (centerline)
const RX_STEM = 11; // a and b: narrower bowl, so their stem keeps clear of the cell edge
const RY = 18; // bowl half-height (centerline)
const CY = 41; // bowl centre
const XT = CY - RY; // x-height, centerline (23)
const BL = CY + RY; // baseline, centerline (59)

const f2 = (n) => +n.toFixed(2);
const ell = (cx, cy, rx, ry, a) => [f2(cx + rx * Math.cos((a * Math.PI) / 180)), f2(cy + ry * Math.sin((a * Math.PI) / 180))];
const bowl = (cx, rx = RX) => `M${cx - rx} ${CY}a${rx} ${RY} 0 1 0 ${2 * rx} 0a${rx} ${RY} 0 1 0 ${-2 * rx} 0`;

// Each glyph returns { d: stroked centerline path, rects: filled rects } for the cell starting at x.
function glyph(ch, x) {
  const cx = x + ADV / 2;
  switch (ch) {
    case 'o':
      return { d: bowl(cx) };
    case 'a':
      return { d: bowl(cx, RX_STEM) + `M${cx + RX_STEM} ${XT - H}V63` };
    case 'b':
      return { d: bowl(cx, RX_STEM) + `M${cx - RX_STEM} 0V63` };
    case 'e': {
      const [ex, ey] = ell(cx, CY, RX, RY, 40);
      return { d: `M${cx - RX - H} ${CY}H${cx + RX}A${RX} ${RY} 0 1 0 ${ex} ${ey}` };
    }
    case 's': {
      const rx = 12;
      const ry = 9;
      const [ax, ay] = ell(cx, CY - ry, rx, ry, -38);
      const [bx, by] = ell(cx, CY + ry, rx, ry, 142);
      return { d: `M${ax} ${ay}A${rx} ${ry} 0 1 0 ${cx} ${CY}A${rx} ${ry} 0 1 1 ${bx} ${by}` };
    }
    case 'f': {
      const sx = cx - 4;
      const r = 12;
      return { d: `M${sx} 63V${H + r}A${r} ${r} 0 0 1 ${sx + r} ${H}H${cx + 16}M${cx - 16} ${XT}H${cx + 14}` };
    }
    case 'l': {
      const sx = cx - 3;
      const r = 13;
      return { d: `M${cx - 15} ${H}H${sx}V${BL - r}A${r} ${r} 0 0 0 ${sx + r} ${BL}H${cx + 16}` };
    }
    case 'r': {
      const sx = cx - 6;
      return { d: `M${sx} ${XT - H}V${BL}M${sx} ${CY + 2}A${16} ${RY + 2} 0 0 1 ${sx + 16} ${XT}H${cx + 16}M${cx - 16} ${BL}H${cx + 4}` };
    }
    case '_': // underscore cursor: a full cell wide, sitting on the baseline
      return { rects: [{ x: cx - 18, y: 63 - SW, w: 36, h: SW, accent: true }] };
    case ' ':
      return {};
    default:
      throw new Error('no glyph ' + ch);
  }
}

function text(str, { fg, accent }, sw = SW) {
  let d = '';
  let rects = '';
  [...str].forEach((ch, i) => {
    const g = glyph(ch, i * ADV);
    if (g.d) d += g.d;
    for (const r of g.rects || []) rects += `<rect x="${r.x}" y="${63 - sw}" width="${r.w}" height="${sw}" fill="${r.accent ? accent : fg}"/>`;
  });
  return {
    w: str.length * ADV,
    body: `<path d="${d}" fill="none" stroke="${fg}" stroke-width="${sw}" stroke-linecap="butt" stroke-linejoin="miter"/>` + rects,
  };
}

// The die: a square with chamfered corners.
const DIE = 120;
const M = 4; // outer margin
const CH = 16; // chamfer
const WSW = 10; // stroke weight of the wordmark, matched to the letters cut in the die

// The logo: a solid die with "f_" cut out of it, like the print a punch leaves.
// One shape at every size. The cursor keeps the accent colour when there is one;
// in one-colour use it is cut out like the letter.
let maskId = 0;
function punch(colors, { content = 'f_', sw = 12, pad = 20 } = {}) {
  const t = text(content, { fg: '#000', accent: '#000' }, sw);
  const s = (DIE - 2 * M - 2 * pad) / (t.w + sw);
  const ox = (DIE - t.w * s) / 2;
  const oy = (DIE - 63 * s) / 2 + 1;
  const a = M;
  const b = DIE - M;
  const c = CH + 2;
  const die = `M${a + c} ${a}H${b - c}L${b} ${a + c}V${b - c}L${b - c} ${b}H${a + c}L${a} ${b - c}V${a + c}Z`;
  const id = `cut${++maskId}`;
  const g = `<g transform="translate(${f2(ox)} ${f2(oy)}) scale(${f2(s)})">`;
  const cursor = colors.accent !== colors.fg
    ? `${g}<rect x="${(content.length - 1) * ADV + 2}" y="${63 - sw}" width="36" height="${sw}" fill="${colors.accent}"/></g>`
    : '';
  return {
    vb: `0 0 ${DIE} ${DIE}`,
    body:
      `<defs><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${DIE}" height="${DIE}"><rect width="${DIE}" height="${DIE}" fill="#fff"/>${g}${t.body.replaceAll('#000', '#000')}</g></mask></defs>` +
      `<path d="${die}" fill="${colors.fg}" mask="url(#${id})"/>` + cursor,
  };
}

function wordmark(colors, str = 'ferrarolabs') {
  const t = text(str, colors, WSW);
  return { vb: `0 -4 ${t.w} 71`, body: t.body };
}

function lockup(colors) {
  const p = punch(colors);
  const t = text('ferrarolabs', colors, WSW);
  const ph = 100; // punch height in the lockup
  const ps = ph / DIE;
  const ts = 0.62; // wordmark scale: x-height matches the punch's inner weight
  const tx = ph + 22;
  const ty = (ph - 63 * ts) / 2;
  return {
    vb: `0 0 ${f2(tx + t.w * ts)} ${ph}`,
    body: `<g transform="scale(${f2(ps)})">${p.body}</g><g transform="translate(${tx} ${f2(ty)}) scale(${ts})">${t.body}</g>`,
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
  fs.writeFileSync(path.join(OUT, `scritta-${t}.svg`), svg(wordmark(c, 'ferrarolabs_')));
}

// Grid overlay: shows the cells, so equal spacing can be checked by eye
function gridOverlay(str) {
  let g = '';
  for (let i = 0; i <= str.length; i++) g += `<line x1="${i * ADV}" y1="-4" x2="${i * ADV}" y2="67" stroke="#3B82F6" stroke-width="0.6"/>`;
  for (const y of [0, 19, 63]) g += `<line x1="0" y1="${y}" x2="${str.length * ADV}" y2="${y}" stroke="#3B82F6" stroke-width="0.6" stroke-dasharray="3 3"/>`;
  return g;
}
const L = themes.chiaro;
const Dk = themes.scuro;
const gridded = (str) => {
  const t = text(str, L, WSW);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -6 ${t.w + 4} 76" style="width:100%;max-width:${t.w * 2.4}px;display:block">${gridOverlay(str)}${t.body}</svg>`;
};


const pix = (m, n, bg = C.paper) => `<canvas class="pix" width="${n}" height="${n}" data-bg="${bg}" data-svg="${encodeURIComponent(svg(m))}" style="width:${n * 5}px;height:${n * 5}px"></canvas>`;

const html = `<!DOCTYPE html>
<html lang="it"><head><meta charset="utf-8"><title>ferrarolabs · il punzone</title>
<style>
  body{margin:0;padding:32px 40px 80px;background:#E9E6E0;color:${C.ink};font:15px/1.5 system-ui,sans-serif}
  h1{margin:0 0 4px;font-size:26px} h3{margin:26px 0 8px;font-size:13px;text-transform:uppercase;letter-spacing:.06em;color:#6b6760}
  p{max-width:760px;color:#4a4740}
  section{background:#fff;border-radius:14px;padding:26px 28px;margin:22px 0;max-width:1100px}
  .row{display:flex;gap:14px;flex-wrap:wrap;align-items:center}
  .tile{width:220px;height:220px;border-radius:10px;display:grid;place-items:center}
  .wide{flex:1;min-width:380px;height:120px;border-radius:10px;display:grid;place-items:center}
  .light{background:${C.paper}} .dark{background:${C.ink}} .ember{background:${C.ember}}
  .pad{padding:16px 20px;border-radius:10px;display:flex;gap:18px;align-items:end}
  .use{display:flex;flex-direction:column;align-items:center;gap:8px;font-size:12px;color:#6b6760}
  .avatar{width:120px;height:120px;border-radius:14px;overflow:hidden;background:${C.ink};border:1px solid #d0ccc4}
  .sticker{width:120px;height:120px;border-radius:22px;background:${C.paper};box-shadow:0 0 0 7px #fff,0 3px 14px 7px rgba(0,0,0,.18);padding:6px;box-sizing:border-box}
  .shirt{width:150px;height:160px;background:#2E3440;clip-path:polygon(28% 0,72% 0,100% 18%,88% 34%,80% 28%,80% 100%,20% 100%,20% 28%,12% 34%,0 18%);display:grid;place-items:center}
  .post{width:240px;height:150px;position:relative;border-radius:8px;overflow:hidden;background:linear-gradient(135deg,#9AA7B2,#5E6B78)}
  .shot{position:absolute;inset:18px 30px 0 30px;background:#F7F7F7;border-radius:6px 6px 0 0;display:grid;place-items:center;color:#999;font-size:12px}
  .stamp{position:absolute;right:8px;bottom:8px;width:36px;height:36px;border-radius:7px;background:${C.ink}}
  .cmp{border-collapse:separate;border-spacing:10px 8px} .cmp th{font-size:12px;color:#6b6760;font-weight:500;text-align:left} .vn{font-size:14px;font-weight:600;width:150px}
  .pix{image-rendering:pixelated;display:block}
  .footer-demo{margin-top:18px;padding:12px 16px;border-top:1px solid #e5e2dc;color:#6b6760;font-size:14px}
</style></head><body>
<h1>ferrarolabs · il punzone</h1>
<p>Tutte le lettere stanno su una griglia monospace: ogni carattere, cursore compreso, occupa una cella della stessa larghezza, come in un terminale.
Le lettere strette (f, l, r) hanno le grazie dei font da terminale, così riempiono la cella. Le righe blu sono le celle e le linee di ascendente, x-height e base.</p>

<section>
  <h3>Deciso: il punzone pieno</h3>
  <p>Un solo logo a tutte le dimensioni: la matrice piena con "f_" ritagliata. È una forma, non una scritta in un quadrato, quindi resta riconoscibile anche a 16 px.
  Il contorno è scartato: due versioni con spessori diversi confondevano.</p>
</section>

<section>
  <h3>La griglia</h3>
  ${gridded('f_')}
  <div style="height:14px"></div>
  ${gridded('ferrarolabs_')}
</section>

<section>
  <h3>Il punzone</h3>
  <div class="row">
    <div class="tile light">${svg(punch(L), 'height:190px')}</div>
    <div class="tile dark">${svg(punch(Dk), 'height:190px')}</div>
    <div class="tile light">${svg(punch(themes.mono), 'height:190px')}</div>
    <div class="tile ember">${svg(punch(themes['mono-negativo']), 'height:190px')}</div>
  </div>
  <h3>Orizzontale e scritta</h3>
  <div class="row">
    <div class="wide light">${svg(lockup(L), 'height:64px')}</div>
    <div class="wide dark">${svg(lockup(Dk), 'height:64px')}</div>
  </div>
  <div class="row" style="margin-top:14px">
    <div class="wide light">${svg(wordmark(L, 'ferrarolabs_'), 'height:40px')}</div>
    <div class="wide dark">${svg(wordmark(Dk, 'ferrarolabs_'), 'height:40px')}</div>
  </div>
  <h3>In piccolo (16 · 24 · 32 · 64 px) e pixel reali a 16 e 24 px (×5)</h3>
  <div class="row">
    <div class="light pad">${pix(punch(L), 16)}${pix(punch(L), 24)}</div>
    <div class="dark pad">${pix(punch(Dk), 16, C.ink)}${pix(punch(Dk), 24, C.ink)}</div>
  </div>
  <div class="row" style="margin-top:14px">
    <div class="light pad">${[16, 24, 32, 64].map((s) => svg(punch(L), `height:${s}px;width:${s}px`)).join('')}</div>
    <div class="dark pad">${[16, 24, 32, 64].map((s) => svg(punch(Dk), `height:${s}px;width:${s}px`)).join('')}</div>
  </div>
  <h3>Nell'uso</h3>
  <div class="row" style="gap:22px;align-items:flex-start">
    <div class="use"><div class="avatar">${svg(punch(Dk), 'width:100%;height:100%')}</div><span>Avatar GitHub</span></div>
    <div class="use"><div class="sticker">${svg(punch(L), 'width:100%;height:100%')}</div><span>Sticker</span></div>
    <div class="use"><div class="shirt">${svg(punch(themes['mono-negativo']), 'width:46%')}</div><span>Maglietta, 1 colore</span></div>
    <div class="use"><div class="post"><div class="shot">screenshot di jamly</div><div class="stamp">${svg(punch(Dk), 'width:100%;height:100%')}</div></div><span>Post LinkedIn, timbro d'angolo</span></div>
  </div>
  <div class="footer-demo">© 2026 · fatto da ${svg(punch(L), 'height:18px;width:18px;vertical-align:-4px')} ferrarolabs</div>
</section>
<script>
for (const c of document.querySelectorAll('canvas.pix')) {
  const img = new Image();
  img.onload = () => { const x = c.getContext('2d'); x.fillStyle = c.dataset.bg; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height); };
  img.src = 'data:image/svg+xml;charset=utf-8,' + c.dataset.svg;
}
</script>
</body></html>`;
fs.writeFileSync(path.join(__dirname, '03-punzone.html'), html);
console.log('ok', fs.readdirSync(OUT).length, 'svg');
