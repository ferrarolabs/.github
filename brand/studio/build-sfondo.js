// Desktop wallpaper: dark ground, the punch large and cropped at the bottom right, the wordmark small at the bottom left.
// Usage: node brand/studio/build-sfondo.js [width] [height]   (default 1920 1080)
// Writes brand/studio/sfondo-<w>x<h>.html; export it to PNG with a headless browser screenshot.
const fs = require('fs');
const path = require('path');

const W = +process.argv[2] || 1920;
const H = +process.argv[3] || 1080;
const LOGO = path.join(__dirname, 'logo');
const C = { ground: '#121418', die: '#1C1F25', word: '#6F6B64', ember: '#E8562A' };

function logo(kind, x, y, w, fg, accent) {
  const s = fs.readFileSync(path.join(LOGO, `${kind}-chiaro.svg`), 'utf8');
  const vb = s.match(/viewBox="([^"]+)"/)[1];
  const [, , vw, vh] = vb.split(' ').map(Number);
  const inner = s.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '').replaceAll('#1A1C20', fg).replaceAll('#E8562A', accent);
  return `<svg x="${x}" y="${y}" width="${w}" height="${(w * vh) / vw}" viewBox="${vb}">${inner}</svg>`;
}

// Proportions follow the height, so other screen ratios keep the same composition.
const u = H / 1080;
const taskbar = 48 * u; // Windows taskbar covers the bottom strip
const punchSize = 1100 * u;
const punchX = W - punchSize * 0.85; // off-centre to the right: the die is cut by the edge, the cursor (ends at 0.78) stays whole
const punchY = -0.11 * punchSize - 70 * u; // pushed up: the top edge of the die is cut by the screen
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <radialGradient id="v" cx="70%" cy="60%" r="85%"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient>
    <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3"/><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .035 0"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="${C.ground}"/>
  ${logo('punzone', punchX, punchY, punchSize, C.die, C.ember)}
  ${logo('scritta', 72 * u, H - taskbar - 90 * u, 230 * u, C.word, C.ember)}
  <rect width="${W}" height="${H}" fill="url(#v)"/>
  <rect width="${W}" height="${H}" filter="url(#grain)"/>
</svg>`;

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{margin:0;background:${C.ground};overflow:hidden}svg{display:block}</style></head><body>${svg}</body></html>`;
const out = path.join(__dirname, `sfondo-${W}x${H}.html`);
fs.writeFileSync(out, html);
console.log(out);
