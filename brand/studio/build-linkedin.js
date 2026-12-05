// LinkedIn images in the ferrarolabs style: the profile cover and the two featured cards.
// Usage: node brand/studio/build-linkedin.js <folder with GeistMono-*.ttf>
// Writes brand/studio/linkedin/*.html; screenshot each with headless Edge at the size in its name.
const fs = require('fs');
const path = require('path');

const fontDir = process.argv[2];
if (!fontDir) throw new Error('usage: node build-linkedin.js <folder with GeistMono-*.ttf>');
const OUT = path.join(__dirname, 'linkedin');
fs.mkdirSync(OUT, { recursive: true });
const LOGO = path.join(__dirname, 'logo');
const C = { ink: '#1A1C20', paper: '#F4F1EC', ember: '#E8562A', ground: '#121418', die: '#1C1F25', ash: '#6F6B64' };

const face = (w, f) => `@font-face{font-family:'Geist Mono';font-weight:${w};src:url('file:///${path.join(fontDir, f).replaceAll('\\', '/')}')}`;
const fonts = face(400, 'GeistMono-Medium.ttf') + face(600, 'GeistMono-SemiBold.ttf') + face(700, 'GeistMono-Bold.ttf');

function logo(kind, x, y, w, fg, accent, variant = 'chiaro') {
  const s = fs.readFileSync(path.join(LOGO, `${kind}-${variant}.svg`), 'utf8');
  const vb = s.match(/viewBox="([^"]+)"/)[1];
  const [, , vw, vh] = vb.split(' ').map(Number);
  const id = `m${Math.random().toString(36).slice(2, 8)}`;
  const inner = s.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '').replaceAll('#1A1C20', fg).replaceAll('#E8562A', accent).replace(/id="([^"]+)"/g, `id="${id}$1"`).replace(/url\(#([^)]+)\)/g, `url(#${id}$1)`);
  return `<svg style="position:absolute;left:${x}px;top:${y}px" width="${w}" height="${(w * vh) / vw}" viewBox="${vb}">${inner}</svg>`;
}

const page = (name, w, h, bg, body) => {
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${fonts}
html,body{margin:0;width:${w}px;height:${h}px;overflow:hidden;background:${bg}}
body{position:relative;font-family:'Geist Mono',monospace;color:${C.paper};-webkit-font-smoothing:antialiased}
.cur{color:${C.ember}}
</style></head><body>${body}</body></html>`;
  fs.writeFileSync(path.join(OUT, `${name}-${w}x${h}.html`), html);
};

// Cover 1584x396. The profile photo covers the bottom left, so the text sits on the right.
// The punch, one-colour (cursor cut like the f) and tone on tone, and cut by the top edge, sits behind the photo like on the desktop wallpaper.
page('copertina', 1584, 396, C.ground, `
  ${logo('punzone', 150, -150, 520, C.die, C.die, 'mono')}
  <div style="position:absolute;right:96px;top:74px;text-align:right">
    <div style="font-size:17px;font-weight:600;letter-spacing:.14em;color:${C.ash}">FRONTEND SOFTWARE ENGINEER</div>
    <div style="margin-top:20px;font-size:36px;font-weight:600;line-height:1.32;letter-spacing:-.01em">I build web apps people use every day,<br>from factory-floor screens to smartphones<span class="cur">_</span></div>
    <div style="margin-top:30px;font-size:17px;font-weight:400;color:${C.ash}">React · TypeScript · Angular &nbsp;/&nbsp; Design systems · Real-time dashboards · UX research</div>
  </div>`);

// Featured cards 1200x627 (LinkedIn shows them at about 1.91:1).
const card = (slug, title, line) => page(`in-primo-piano-${slug}`, 1200, 627, C.ink, `
  <div style="position:absolute;left:88px;top:78px;font-size:24px;font-weight:400;color:${C.ash}">ferrarolabs/${slug}</div>
  <div style="position:absolute;left:84px;top:208px;font-size:128px;font-weight:600;letter-spacing:-.02em;line-height:1">${title}<span class="cur">_</span></div>
  <div style="position:absolute;left:88px;top:380px;font-size:34px;font-weight:400;color:${C.paper};opacity:.72">${line}</div>
  ${logo('punzone', 1200 - 88 - 64, 627 - 78 - 64, 64, C.paper, C.ember)}`);
card('jamly', 'jamly', 'A mobile app for bands.');
card('agent-kit', 'agent-kit', 'A harness for working with AI coding agents.');

console.log(fs.readdirSync(OUT).join('\n'));
