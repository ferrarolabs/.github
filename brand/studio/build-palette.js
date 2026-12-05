// Palette sheet: the six colours as squares, each with its name and HEX.
// Usage: node brand/studio/build-palette.js <folder with GeistMono-*.ttf>
// Writes kit/palette/ferrarolabs-palette.svg (text uses Geist Mono if installed, else any monospace)
// and brand/studio/palette.html, to screenshot into the PNG with headless Edge.
const fs = require('fs');
const path = require('path');

const fontDir = process.argv[2];
const KIT = path.join(__dirname, '..', 'kit', 'palette');
fs.mkdirSync(KIT, { recursive: true });

const COLORS = [
  ['Inchiostro', '#1A1C20', 'marchio'],
  ['Carta', '#F4F1EC', 'marchio'],
  ['Brace', '#E8562A', 'marchio'],
  ['Fondo', '#121418', 'sfondi'],
  ['Matrice', '#1C1F25', 'sfondi'],
  ['Cenere', '#6F6B64', 'sfondi'],
];
const INK = '#1A1C20', PAPER = '#F4F1EC';

const S = 400, GAP = 32, M = 72, HEAD = 120;
const W = M * 2 + S * 3 + GAP * 2;
const H = M * 2 + HEAD + S * 2 + GAP + 20;

const lum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(' ');

let body = '';
COLORS.forEach(([name, hex, group], i) => {
  const x = M + (i % 3) * (S + GAP);
  const y = M + HEAD + Math.floor(i / 3) * (S + GAP + 20);
  const text = lum(hex) > 0.4 ? INK : PAPER;
  const border = hex === PAPER ? ` stroke="${INK}" stroke-opacity=".18" stroke-width="2"` : '';
  body += `
  <rect x="${x}" y="${y}" width="${S}" height="${S}" fill="${hex}"${border}/>
  <text x="${x + 32}" y="${y + 64}" fill="${text}" font-size="34" font-weight="600">${name}</text>
  <text x="${x + 32}" y="${y + S - 72}" fill="${text}" font-size="48" font-weight="700">${hex}</text>
  <text x="${x + 32}" y="${y + S - 32}" fill="${text}" font-size="22" font-weight="500" opacity=".7">RGB ${rgb(hex)} · ${group}</text>`;
});

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="'Geist Mono', ui-monospace, Consolas, monospace">
  <rect width="${W}" height="${H}" fill="${PAPER}"/>
  <text x="${M}" y="${M + 40}" fill="${INK}" font-size="40" font-weight="600">ferrarolabs<tspan fill="#E8562A">_</tspan> palette</text>
  <text x="${M}" y="${M + 76}" fill="${INK}" font-size="22" font-weight="500" opacity=".6">riga 1: marchio · riga 2: solo sfondi e copertine</text>${body}
</svg>`;
fs.writeFileSync(path.join(KIT, 'ferrarolabs-palette.svg'), svg);

if (fontDir) {
  const face = (w, f) => `@font-face{font-family:'Geist Mono';font-weight:${w};src:url('file:///${path.join(fontDir, f).replaceAll('\\', '/')}')}`;
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${face(500, 'GeistMono-Medium.ttf')}${face(600, 'GeistMono-SemiBold.ttf')}${face(700, 'GeistMono-Bold.ttf')}html,body{margin:0;overflow:hidden}svg{display:block}</style></head><body>${svg}</body></html>`;
  fs.writeFileSync(path.join(__dirname, 'palette.html'), html);
}
console.log(W, H);
