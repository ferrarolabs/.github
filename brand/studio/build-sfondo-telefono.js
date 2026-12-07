// Phone wallpaper: same ground, colours and grain as the desktop one (build-sfondo.js), recomposed for a tall screen.
// Usage: node brand/studio/build-sfondo-telefono.js [width] [height]   (default 720 1600, a 20:9 screen)
// Writes brand/studio/sfondo-telefono-<w>x<h>.html; screenshot it at device scale factor 2 for 1440x3200.
const fs = require('fs');
const path = require('path');

const W = +process.argv[2] || 720;
const H = +process.argv[3] || 1600;
const LOGO = path.join(__dirname, 'logo');
const C = { ground: '#121418', die: '#1C1F25', word: '#6F6B64', ember: '#E8562A' };

function logo(kind, x, y, w, fg, accent) {
  const s = fs.readFileSync(path.join(LOGO, `${kind}-chiaro.svg`), 'utf8');
  const vb = s.match(/viewBox="([^"]+)"/)[1];
  const [, , vw, vh] = vb.split(' ').map(Number);
  const inner = s.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '').replaceAll('#1A1C20', fg).replaceAll('#E8562A', accent);
  return `<svg x="${x}" y="${y}" width="${w}" height="${(w * vh) / vw}" viewBox="${vb}">${inner}</svg>`;
}

// Sizes follow the width, positions follow the height, so 19.5:9 and 20:9 phones keep the same composition.
// Phones crop a little top and bottom to fit their ratio: nothing that matters sits in the outer 3%.
const u = W / 720;
const punchSize = 960 * u; // wider than the screen: the die is cut by both sides, as the desktop one is cut by the top and right
const punchX = W - punchSize * 0.85; // same off-centre as the desktop: the cursor (ends at 0.78) stays whole
// The lock-screen clock sits in the top quarter. The die is tone on tone, so it can pass under the clock,
// but the f starts below it and the ember cursor lands just past the middle of the screen.
const punchY = 0.52 * H - 0.64 * punchSize;
// Wordmark bottom left like on the desktop, above the home indicator and the lock-screen buttons' row.
const wordW = 170 * u;
const wordY = H * 0.835;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <radialGradient id="v" cx="55%" cy="58%" r="80%"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient>
    <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3"/><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .035 0"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="${C.ground}"/>
  ${logo('punzone', punchX, punchY, punchSize, C.die, C.ember)}
  ${logo('scritta', 52 * u, wordY, wordW, C.word, C.ember)}
  <rect width="${W}" height="${H}" fill="url(#v)"/>
  <rect width="${W}" height="${H}" filter="url(#grain)"/>
</svg>`;

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{margin:0;background:${C.ground};overflow:hidden}svg{display:block}</style></head><body>${svg}</body></html>`;
const out = path.join(__dirname, `sfondo-telefono-${W}x${H}.html`);
fs.writeFileSync(out, html);
console.log(out);
