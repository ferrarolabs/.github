// Generates the three logo directions as font-free SVG and the comparison page.
// Usage: node brand/studio/build-direzioni.js
// Letters are drawn as monoline strokes on a grid: ascender top y=0, x-height y=19, baseline y=63.
const fs = require('fs');
const path = require('path');

const OUT = path.join(__dirname, 'direzioni');
fs.mkdirSync(OUT, { recursive: true });

const C = { ink: '#1A1C20', paper: '#F4F1EC', ember: '#E8562A' };
const SW = 8; // stroke width
const H = SW / 2;
const R = 18; // bowl radius (centerline)
const CY = 41; // bowl centre
const GAP = 7; // space between letters, outside the stroke

// Each glyph: { w: advance width of its ink box, d: centerline path, x0 offset }
const deg = (a) => (a * Math.PI) / 180;
const pt = (cx, cy, r, a) => [cx + r * Math.cos(deg(a)), cy + r * Math.sin(deg(a))].map((n) => +n.toFixed(2));

function glyph(ch, x) {
  const cx = x + H + R;
  switch (ch) {
    case 'o':
      return { w: 2 * R + SW, d: `M${cx - R} ${CY}a${R} ${R} 0 1 0 ${2 * R} 0a${R} ${R} 0 1 0 ${-2 * R} 0` };
    case 'e': {
      const [ex, ey] = pt(cx, CY, R, 42);
      return { w: 2 * R + SW, d: `M${x + H} ${CY}H${cx + R}A${R} ${R} 0 1 0 ${ex} ${ey}` };
    }
    case 'a':
      return { w: 2 * R + SW, d: `M${cx - R} ${CY}a${R} ${R} 0 1 0 ${2 * R} 0a${R} ${R} 0 1 0 ${-2 * R} 0M${cx + R} ${CY - R - H}V${63}` };
    case 'b':
      return { w: 2 * R + SW, d: `M${cx - R} ${CY}a${R} ${R} 0 1 0 ${2 * R} 0a${R} ${R} 0 1 0 ${-2 * R} 0M${x + H} 0V63` };
    case 'l':
      return { w: SW, d: `M${x + H} 0V63` };
    case 'r':
      return { w: R + SW + 4, d: `M${x + H} ${CY - R - H}V63M${x + H} ${CY}A${R} ${R} 0 0 1 ${x + H + R} ${CY - R}H${x + H + R + 4}` };
    case 'f': {
      const r = 13;
      const sx = x + H + 4;
      return { w: 4 + SW + r + 6, d: `M${sx} 63V${H + r}A${r} ${r} 0 0 1 ${sx + r} ${H}H${sx + r + 6}M${x} ${CY - R}H${sx + r + 2}` };
    }
    case 's': {
      const r = 9.5;
      const sx = x + H + r;
      const tc = CY - r; // top bowl centre
      const bc = CY + r; // bottom bowl centre
      const [ax, ay] = pt(sx, tc, r, -35);
      const [bx, by] = pt(sx, bc, r, 145);
      return { w: 2 * r + SW, d: `M${ax} ${ay}A${r} ${r} 0 1 0 ${sx} ${CY}A${r} ${r} 0 1 1 ${bx} ${by}` };
    }
    case 'F':
      return { w: 34, d: `M${x + H} 63V${H}H${x + 34}M${x + H} ${CY - 6}H${x + 28}` };
    default:
      throw new Error('no glyph ' + ch);
  }
}

// Lays out a word, returns { d, width }
function word(text, x = 0) {
  let d = '';
  for (const ch of text) {
    const g = glyph(ch, x);
    d += g.d;
    x += g.w + GAP;
  }
  return { d, width: x - GAP };
}

const stroke = (d, color, sw = SW, extra = '') =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="butt" stroke-linejoin="miter"${extra}/>`;

// ---------- Direction A: the punch mark (fl + underscore cursor in a chamfered die) ----------
function markA({ fg, accent }) {
  // content: "fl" plus underscore cursor, centred in a 120x120 die
  const fl = word('fl', 0);
  const s = 1;
  const contentW = fl.width;
  const ox = 60 - contentW / 2 - 6;
  const oy = 22;
  const g = word('fl', ox);
  const die = 'M20 6H100L114 20V100L100 114H20L6 100V20Z';
  return {
    vb: '0 0 120 120',
    body:
      stroke(die, fg, 7) +
      `<g transform="translate(0 ${oy})">${stroke(g.d, fg)}</g>` +
      `<rect x="${ox + contentW + 6}" y="${oy + 63 - 8}" width="20" height="8" fill="${accent}"/>`,
  };
}

// ---------- Direction B: Fe + block cursor, flat ----------
function markB({ fg, accent }) {
  const F = glyph('F', 0);
  const e = glyph('e', 34 + GAP);
  const cx = 34 + GAP + 2 * R + SW + GAP + 2;
  return {
    vb: `-4 -4 ${cx + 22 + 8} 71`,
    body: stroke(F.d + e.d, fg) + `<rect x="${cx}" y="0" width="22" height="63" fill="${accent}"/>`,
  };
}

// Fits a mark into a square, content filling (1 - 2*pad) of the side
function square(m, pad = 0.14) {
  const [vx, vy, w, h] = m.vb.split(' ').map(Number);
  const side = Math.max(w, h) / (1 - 2 * pad);
  return { vb: `0 0 ${side.toFixed(2)} ${side.toFixed(2)}`, body: `<g transform="translate(${((side - w) / 2 - vx).toFixed(2)} ${((side - h) / 2 - vy).toFixed(2)})">${m.body}</g>` };
}
const markBsq = (colors) => square(markB(colors), 0.1);

// ---------- Direction C: the wordmark ----------
function markC({ fg, accent }) {
  const w = word('ferrarolabs', 0);
  const cx = w.width + GAP + 2;
  return {
    vb: `-4 -4 ${cx + 22 + 8} 71`,
    body: stroke(w.d, fg) + `<rect x="${cx}" y="19" width="22" height="44" fill="${accent}"/>`,
  };
}
// Square symbol of C: "f" + cursor
function markCsq({ fg, accent }) {
  const f = glyph('f', 0);
  const cx = f.w + GAP;
  return square({
    vb: `-4 -4 ${cx + 22 + 8} 71`,
    body: `${stroke(f.d, fg)}<rect x="${cx}" y="19" width="22" height="44" fill="${accent}"/>`,
  }, 0.16);
}

// Horizontal lockup: symbol + wordmark
function lockup(sym, colors) {
  const m = sym(colors);
  const [vx, vy, vw, vh] = m.vb.split(' ').map(Number);
  const scale = 90 / vh;
  const w = word('ferrarolabs', 0);
  const tx = vw * scale + 26;
  return {
    vb: `0 0 ${tx + w.width + 8} 90`,
    body:
      `<g transform="scale(${scale}) translate(${-vx} ${-vy})">${m.body}</g>` +
      `<g transform="translate(${tx + 4} ${(90 - 63) / 2 + 4}) scale(0.82)">${stroke(w.d, colors.fg)}</g>`,
  };
}

const svg = (m, extra = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${m.vb}"${extra}>${m.body}</svg>`;

const themes = {
  light: { fg: C.ink, accent: C.ember },
  dark: { fg: C.paper, accent: C.ember },
  mono: { fg: C.ink, accent: C.ink },
  monoInv: { fg: C.paper, accent: C.paper },
};

const dirs = {
  A: { name: 'A · Il punzone', sq: markA, wide: (c) => lockup(markA, c), note: 'Monogramma "fl" in una matrice smussata, come il timbro del fabbro. Il cursore è un trattino basso: il prompt che aspetta.' },
  B: { name: 'B · Fe + cursore', sq: markBsq, wide: (c) => lockup(markB, c), note: "L'idea attuale resa piatta: Fe disegnato a filo, cursore pieno color brace. Niente casella, numeri o bagliore." },
  C: { name: 'C · Solo il nome', sq: markCsq, wide: markC, note: 'Il nome scritto a filo con il cursore in fondo. Come simbolo quadrato resta solo "f" + cursore.' },
};

// Write the SVG files
for (const [k, d] of Object.entries(dirs)) {
  for (const [t, c] of Object.entries(themes)) {
    fs.writeFileSync(path.join(OUT, `${k}-simbolo-${t}.svg`), svg(d.sq(c)));
    fs.writeFileSync(path.join(OUT, `${k}-orizzontale-${t}.svg`), svg(d.wide(c)));
  }
}

// ---------- Comparison page ----------
const inline = (m, style) => svg(m, ` style="${style}"`);
let sections = '';
for (const [k, d] of Object.entries(dirs)) {
  const L = themes.light;
  const D = themes.dark;
  sections += `
<section>
  <h2>${d.name}</h2>
  <p class="note">${d.note}</p>
  <div class="row">
    <div class="tile light">${inline(d.sq(L), 'height:180px')}</div>
    <div class="tile dark">${inline(d.sq(D), 'height:180px')}</div>
    <div class="tile light">${inline(d.sq(themes.mono), 'height:180px')}</div>
    <div class="tile ember">${inline(d.sq(themes.monoInv), 'height:180px')}</div>
  </div>
  <div class="row">
    <div class="wide light">${inline(d.wide(L), 'height:56px')}</div>
    <div class="wide dark">${inline(d.wide(D), 'height:56px')}</div>
  </div>
  <h3>In piccolo (16 · 24 · 32 · 64 px)</h3>
  <div class="row sizes">
    <div class="light pad">${[16, 24, 32, 64].map((s) => inline(d.sq(L), `height:${s}px;width:${s}px`)).join('')}</div>
    <div class="dark pad">${[16, 24, 32, 64].map((s) => inline(d.sq(D), `height:${s}px;width:${s}px`)).join('')}</div>
  </div>
  <h3>Nell'uso</h3>
  <div class="row uses">
    <div class="use"><div class="avatar">${inline(d.sq(D), 'width:100%;height:100%')}</div><span>Avatar GitHub</span></div>
    <div class="use"><div class="sticker">${inline(d.sq(L), 'width:100%;height:100%')}</div><span>Sticker</span></div>
    <div class="use"><div class="shirt">${inline(d.sq(themes.monoInv), 'width:46%')}</div><span>Maglietta, stampa a 1 colore</span></div>
    <div class="use"><div class="post"><div class="shot">screenshot di jamly</div><div class="stamp">${inline(d.sq(D), 'width:100%;height:100%')}</div></div><span>Post LinkedIn, timbro d'angolo</span></div>
  </div>
  <div class="footer-demo">© 2026 · fatto da ${inline(d.sq(L), 'height:18px;width:18px;vertical-align:-4px')} ferrarolabs</div>
</section>`;
}

const html = `<!DOCTYPE html>
<html lang="it"><head><meta charset="utf-8"><title>ferrarolabs · direzioni del logo</title>
<style>
  body{margin:0;padding:32px 40px 80px;background:#E9E6E0;color:${C.ink};font:15px/1.5 system-ui,sans-serif}
  h1{margin:0 0 4px;font-size:26px} h2{margin:0 0 4px;font-size:21px} h3{margin:22px 0 8px;font-size:14px;text-transform:uppercase;letter-spacing:.06em;color:#6b6760}
  .lead{max-width:760px;color:#4a4740}
  section{background:#fff;border-radius:14px;padding:26px 28px;margin:26px 0;max-width:1100px}
  .note{margin:0 0 16px;color:#4a4740;max-width:760px}
  .row{display:flex;gap:14px;flex-wrap:wrap;margin-bottom:14px}
  .tile{width:220px;height:220px;border-radius:10px;display:grid;place-items:center}
  .wide{flex:1;min-width:380px;height:110px;border-radius:10px;display:grid;place-items:center}
  .light{background:${C.paper}} .dark{background:${C.ink}} .ember{background:${C.ember}}
  .pad{padding:16px 20px;border-radius:10px;display:flex;gap:18px;align-items:end}
  .uses{gap:22px;align-items:flex-start}
  .use{display:flex;flex-direction:column;align-items:center;gap:8px;font-size:12px;color:#6b6760}
  .avatar{width:120px;height:120px;border-radius:14px;overflow:hidden;background:${C.ink};border:1px solid #d0ccc4}
  .sticker{width:120px;height:120px;border-radius:22px;background:${C.paper};box-shadow:0 0 0 7px #fff,0 3px 14px 7px rgba(0,0,0,.18);padding:10px;box-sizing:border-box}
  .shirt{width:150px;height:160px;background:#2E3440;clip-path:polygon(28% 0,72% 0,100% 18%,88% 34%,80% 28%,80% 100%,20% 100%,20% 28%,12% 34%,0 18%);display:grid;place-items:center}
  .post{width:240px;height:150px;position:relative;border-radius:8px;overflow:hidden;background:linear-gradient(135deg,#9AA7B2,#5E6B78)}
  .shot{position:absolute;inset:18px 30px 0 30px;background:#F7F7F7;border-radius:6px 6px 0 0;display:grid;place-items:center;color:#999;font-size:12px}
  .stamp{position:absolute;right:8px;bottom:8px;width:34px;height:34px;border-radius:7px;background:${C.ink};padding:3px;box-sizing:border-box}
  .footer-demo{margin-top:18px;padding:12px 16px;border-top:1px solid #e5e2dc;color:#6b6760;font-size:14px}
</style></head><body>
<h1>ferrarolabs · tre direzioni del logo</h1>
<p class="lead">Brief in <code>01-brief.md</code>. Ogni direzione è mostrata su chiaro, su scuro, a un colore e in negativo su brace,
poi in piccolo e negli usi reali. Nessun font: sono tutti tracciati, quindi appaiono uguali ovunque.</p>
${sections}
</body></html>`;
fs.writeFileSync(path.join(__dirname, '02-direzioni.html'), html);
console.log('ok', fs.readdirSync(OUT).length, 'svg');
