// Builds the brand kit in brand/kit/ from the SVGs made by build-geist.js.
// Usage: node brand/studio/build-kit.js <scratch folder>
//   1. copies the master SVGs into kit/svg/
//   2. writes one HTML page per PNG into <scratch>/pages and a list of them in <scratch>/renders.json
//   3. export-kit.ps1 screenshots each page with headless Edge, then `node build-kit.js <scratch> --ico` builds favicon.ico
const fs = require('fs');
const path = require('path');

const STUDIO = __dirname;
const LOGO = path.join(STUDIO, 'logo');
const KIT = path.join(STUDIO, '..', 'kit');
const scratch = process.argv[2];
if (!scratch) throw new Error('usage: node build-kit.js <scratch folder> [--ico]');

const P = { ink: '#1A1C20', paper: '#F4F1EC', ember: '#E8562A', ground: '#121418', die: '#1C1F25', ash: '#6F6B64' };
const THEMES = ['chiaro', 'scuro', 'mono', 'mono-negativo'];
const KINDS = ['punzone', 'orizzontale', 'scritta'];

// ---------- favicon.ico from the PNGs (ICO with PNG payloads) ----------
if (process.argv.includes('--ico')) {
  const sizes = [16, 32, 48];
  const pngs = sizes.map((s) => fs.readFileSync(path.join(KIT, 'web', `favicon-${s}.png`)));
  const head = Buffer.alloc(6 + 16 * sizes.length);
  head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(sizes.length, 4);
  let offset = head.length;
  sizes.forEach((s, i) => {
    const e = 6 + 16 * i;
    head.writeUInt8(s, e); head.writeUInt8(s, e + 1); head.writeUInt8(0, e + 2); head.writeUInt8(0, e + 3);
    head.writeUInt16LE(1, e + 4); head.writeUInt16LE(32, e + 6);
    head.writeUInt32LE(pngs[i].length, e + 8); head.writeUInt32LE(offset, e + 12);
    offset += pngs[i].length;
  });
  fs.writeFileSync(path.join(KIT, 'web', 'favicon.ico'), Buffer.concat([head, ...pngs]));
  sizes.forEach((s) => fs.unlinkSync(path.join(KIT, 'web', `favicon-${s}.png`)));
  console.log('favicon.ico ok');
  process.exit(0);
}

for (const d of ['svg', 'png', 'web', 'social', 'sfondi']) fs.mkdirSync(path.join(KIT, d), { recursive: true });

// ---------- 1. master SVGs ----------
for (const k of KINDS) for (const t of THEMES) fs.copyFileSync(path.join(LOGO, `${k}-${t}.svg`), path.join(KIT, 'svg', `ferrarolabs-${k}-${t}.svg`));
fs.copyFileSync(path.join(LOGO, 'punzone-chiaro.svg'), path.join(KIT, 'web', 'favicon.svg'));

// ---------- 2. pages to render ----------
const read = (k, t) => fs.readFileSync(path.join(LOGO, `${k}-${t}.svg`), 'utf8');
const ratio = (svg) => { const [, , w, h] = svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number); return w / h; };
// places a logo SVG at x,y with width w inside a page
const place = (svg, x, y, w, recolor = {}) => {
  let s = svg;
  for (const [a, b] of Object.entries(recolor)) s = s.replaceAll(a, b);
  return s.replace('<svg ', `<svg style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${w / ratio(svg)}px" `);
};
const page = (w, h, bg, body) => `<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{margin:0;width:${w}px;height:${h}px;overflow:hidden;background:${bg}}body{position:relative}</style></head><body>${body}</body></html>`;

const renders = [];
// Headless Edge has a minimum window size, so small images are rendered k times larger
// and shrunk back with a device scale factor of 1/k.
const add = (out, w, h, html, transparent = true) => {
  const k = w < 500 ? Math.ceil(500 / w) : 1;
  if (k > 1) html = html.replace('<body>', `<body style="transform:scale(${k});transform-origin:0 0">`).replace(/html,body\{margin:0;width:\d+px;height:\d+px/, `html{margin:0;width:${w * k}px;height:${h * k}px}body{margin:0;width:${w}px;height:${h}px`);
  const file = path.join(scratch, 'pages', out.replaceAll('/', '__') + '.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
  renders.push({ html: file, out: path.join(KIT, out), win: [w * k, h * k], dsf: 1 / k, transparent });
};

// Logo PNGs, transparent background
for (const t of THEMES) {
  for (const s of [256, 512, 1024]) add(`png/ferrarolabs-punzone-${t}-${s}.png`, s, s, page(s, s, 'transparent', place(read('punzone', t), 0, 0, s)));
  for (const k of ['orizzontale', 'scritta']) {
    const svg = read(k, t);
    const w = 2000, h = Math.ceil(w / ratio(svg));
    add(`png/ferrarolabs-${k}-${t}-${w}.png`, w, h, page(w, h, 'transparent', place(svg, 0, 0, w)));
  }
}

// Web: favicon sizes (packed into favicon.ico later), apple touch icon, PWA icons
for (const s of [16, 32, 48]) add(`web/favicon-${s}.png`, s, s, page(s, s, 'transparent', place(read('punzone', 'chiaro'), 0, 0, s)));
for (const s of [180, 192, 512]) {
  const name = s === 180 ? 'apple-touch-icon.png' : `icon-${s}.png`;
  const m = Math.round(s * 0.12);
  add(`web/${name}`, s, s, page(s, s, P.paper, place(read('punzone', 'chiaro'), m, m, s - 2 * m)), false);
}

// Social
// GitHub org avatar: punch on paper, with room for GitHub's rounded crop
add('social/avatar-github-1024.png', 1024, 1024, page(1024, 1024, P.paper, place(read('punzone', 'chiaro'), 112, 112, 800)), false);
// GitHub repository social preview 1280x640: lockup centred on ink
{
  const svg = read('orizzontale', 'scuro');
  const w = 760;
  add('social/anteprima-repo-1280x640.png', 1280, 640, page(1280, 640, P.ink, place(svg, (1280 - w) / 2, (640 - w / ratio(svg)) / 2, w)), false);
}
// LinkedIn cover 1584x396: tone-on-tone cursor pattern, wordmark on the right (the profile photo covers the bottom left)
{
  let cursors = '';
  for (let y = 46; y < 396; y += 64) for (let x = 40 + ((y / 64) % 2) * 32; x < 1584; x += 64) cursors += `<div style="position:absolute;left:${x}px;top:${y}px;width:26px;height:5px;background:${P.die}"></div>`;
  const svg = read('scritta', 'scuro');
  const w = 520;
  add('social/copertina-linkedin-1584x396.png', 1584, 396, page(1584, 396, P.ground, cursors + `<div style="position:absolute;left:${1584 - w - 110}px;top:${(396 - w / ratio(svg)) / 2 - 20}px;width:${w + 40}px;height:${w / ratio(svg) + 40}px;background:${P.ground}"></div>` + place(svg, 1584 - w - 90, (396 - w / ratio(svg)) / 2, w)), false);
}

fs.writeFileSync(path.join(scratch, 'renders.json'), JSON.stringify(renders, null, 1));
console.log('pages', renders.length);
