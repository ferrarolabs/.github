// Illustrated mockups of the ferrarolabs logo in real settings, to try the "vibes".
// Usage: node brand/studio/build-mockup.js   (reads the SVGs made by build-geist.js)
// Every scene is an SVG with procedural textures (wood, cork, cotton, paper, metal) and light.
const fs = require('fs');
const path = require('path');

const LOGO = path.join(__dirname, 'logo');
const C = { ink: '#1A1C20', paper: '#F4F1EC', ember: '#E8562A' };

// ---------- Logo embedding ----------
let uid = 0;
// kind: punzone | orizzontale | scritta. Recolours ink -> fg and ember -> accent.
function logo(kind, x, y, w, { fg = C.ink, accent = C.ember, attrs = '', mono = false } = {}) {
  let s = fs.readFileSync(path.join(LOGO, `${kind}-${mono ? 'mono' : 'chiaro'}.svg`), 'utf8');
  const vb = s.match(/viewBox="([^"]+)"/)[1];
  const [, , vw, vh] = vb.split(' ').map(Number);
  const inner = s.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
  const n = ++uid;
  const body = inner
    .replace(/id="cut(\d+)"/g, `id="cut$1_${n}"`).replace(/url\(#cut(\d+)\)/g, `url(#cut$1_${n})`)
    .replaceAll('#1A1C20', '§FG§').replaceAll('#E8562A', '§AC§').replaceAll('§FG§', fg).replaceAll('§AC§', accent);
  const h = (w * vh) / vw;
  return `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vb}" ${attrs}>${body}</svg>`;
}

// ---------- Textures ----------
// Multiplies a grey noise onto the shape: amount 0..1 is how strong the texture is.
const texture = (id, freq, oct, amount, seed = 2, type = 'fractalNoise') => `
<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
  <feTurbulence type="${type}" baseFrequency="${freq}" numOctaves="${oct}" seed="${seed}" result="n"/>
  <feColorMatrix in="n" type="saturate" values="0" result="g"/>
  <feComponentTransfer in="g" result="t"><feFuncR type="linear" slope="${amount}" intercept="${1 - amount * 0.6}"/><feFuncG type="linear" slope="${amount}" intercept="${1 - amount * 0.6}"/><feFuncB type="linear" slope="${amount}" intercept="${1 - amount * 0.6}"/></feComponentTransfer>
  <feComposite in="t" in2="SourceGraphic" operator="in" result="ti"/>
  <feBlend in="SourceGraphic" in2="ti" mode="multiply"/>
</filter>`;
const shadow = (id, dx, dy, blur, op) => `<filter id="${id}" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="${dx}" dy="${dy}" stdDeviation="${blur}" flood-color="#000" flood-opacity="${op}"/></filter>`;
const blur = (id, s) => `<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${s}"/></filter>`;

const W = 600, H = 420;
const scene = (title, note, defs, body) => ({ title, note, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"><defs>${defs}</defs>${body}</svg>` });
const scenes = [];

// 1. Branded into wood, like a smith's mark
scenes.push(scene('Marchio a fuoco', 'Il punzone impresso a caldo su un tagliere di rovere. È la storia del nome: il fabbro che marchia il suo lavoro.',
  texture('wood', '0.006 0.16', 4, 0.75, 7) + texture('wood2', '0.004 0.22', 3, 0.5, 3) + blur('scorch', 5) + shadow('board', 0, 14, 16, 0.45) +
  `<filter id="rough"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="r"/><feDisplacementMap in="SourceGraphic" in2="r" scale="2.2"/></filter>
   <radialGradient id="woodlight" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></radialGradient>`,
  `<rect width="600" height="420" fill="#2b2522"/><rect width="600" height="420" fill="#3a302a" filter="url(#wood2)"/>
   <g filter="url(#board)"><rect x="70" y="40" width="460" height="330" rx="26" fill="#b07a48" filter="url(#wood)"/></g>
   <rect x="70" y="40" width="460" height="330" rx="26" fill="url(#woodlight)"/>
   <circle cx="490" cy="80" r="12" fill="#2b2522"/><circle cx="490" cy="80" r="12" fill="none" stroke="#7a4f2c" stroke-width="3"/>
   <g opacity=".45" filter="url(#scorch)" style="mix-blend-mode:multiply">${logo('punzone', 225, 130, 150, { fg: '#4a250e', mono: true })}</g>
   <g filter="url(#rough)" opacity=".88" style="mix-blend-mode:multiply">${logo('punzone', 230, 135, 140, { fg: '#2a1308', mono: true })}</g>`));

// 2. Rubber stamp on kraft paper
scenes.push(scene('Timbro a inchiostro', 'Il punzone come timbro di gomma su una busta kraft, inchiostro color brace. Per spedizioni, ringraziamenti, packaging.',
  texture('kraft', '0.7', 3, 0.35, 5) + texture('kraft2', '0.02', 2, 0.25, 9) + shadow('env', 0, 10, 12, 0.35) +
  `<filter id="ink" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.35" numOctaves="3" seed="11" result="n"/>
     <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.1 1.45" result="m"/>
     <feComposite in="SourceGraphic" in2="m" operator="in"/></filter>`,
  `<rect width="600" height="420" fill="#d9d3c7"/><rect width="600" height="420" fill="#cfc8ba" filter="url(#kraft)"/>
   <g transform="rotate(-4 300 210)" filter="url(#env)"><rect x="80" y="70" width="440" height="280" fill="#c39a6b" filter="url(#kraft)"/>
     <path d="M80 70 L300 220 L520 70" fill="none" stroke="#a98055" stroke-width="2" opacity=".7"/>
     <rect x="420" y="95" width="70" height="86" fill="#efe9dd" stroke="#b08b5e" stroke-dasharray="3 3"/>
     <g transform="rotate(7 455 140)" filter="url(#ink)" opacity=".85">${logo('punzone', 425, 110, 60, { fg: '#c8401c', mono: true })}</g>
     <g transform="rotate(-3 210 285)" filter="url(#ink)" opacity=".9">${logo('orizzontale', 120, 255, 220, { fg: '#c8401c', mono: true })}</g></g>`));

// 3. Business cards, letterpress
scenes.push(scene('Biglietti da visita', 'Fronte in carta cotone con il punzone impresso a secco (letterpress), retro pieno con la scritta.',
  texture('slate', '0.9', 3, 0.3, 3) + texture('cotton', '0.9', 4, 0.18, 6) + shadow('card', 2, 12, 10, 0.5),
  `<rect width="600" height="420" fill="#3c4148" filter="url(#slate)"/>
   <g transform="rotate(-9 190 150)" filter="url(#card)"><rect x="40" y="60" width="300" height="172" rx="4" fill="${C.ink}" filter="url(#cotton)"/>
     ${logo('scritta', 80, 130, 220, { fg: C.paper })}
     <text x="80" y="202" font-family="'Geist Mono',ui-monospace,monospace" font-size="10" fill="#9a958d" letter-spacing="1">github.com/ferrarolabs</text></g>
   <g transform="rotate(6 410 290)" filter="url(#card)"><rect x="270" y="200" width="300" height="172" rx="4" fill="#efeae1" filter="url(#cotton)"/>
     <g transform="translate(1.2 1.6)" opacity=".7">${logo('punzone', 380, 246, 80, { fg: '#ffffff', mono: true })}</g>
     <g transform="translate(-1 -1.2)" opacity=".35">${logo('punzone', 380, 246, 80, { fg: '#6d6558', mono: true })}</g>
     ${logo('punzone', 380, 246, 80, { fg: '#e6e0d5', mono: true })}</g>`));

// 4. T-shirts, front and back
function shirt(x, color) {
  return `<path transform="translate(${x} 0)" d="M95 58 Q130 78 165 58 L222 80 Q236 86 244 100 L270 160 Q262 172 236 178 L220 150 L222 372 Q130 386 38 372 L40 150 L24 178 Q-2 172 -10 160 L16 100 Q24 86 38 80 Z" fill="${color}" filter="url(#tee)"/>`;
}
scenes.push(scene('Maglietta, fronte e retro', 'Fronte: punzone piccolo sul petto, lato cuore. Retro: punzone sotto il collo e scritta grande sulle spalle. Stampa serigrafica a due colori.',
  texture('tee', '1.1', 2, 0.22, 4) + shadow('floor', 0, 18, 18, 0.35) + blur('fold', 9) +
  `<linearGradient id="studio" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9e6e0"/><stop offset="1" stop-color="#cfcac2"/></linearGradient>
   <filter id="print"><feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="2" seed="8" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.7 1.3" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter>`,
  `<rect width="600" height="420" fill="url(#studio)"/>
   <g filter="url(#floor)">${shirt(30, '#24272e')}${shirt(330, '#24272e')}</g>
   <path d="M125 58 Q160 92 195 58" fill="none" stroke="#15171b" stroke-width="7"/><path d="M425 58 Q460 70 495 58" fill="none" stroke="#15171b" stroke-width="7"/>
   <g opacity=".35" filter="url(#fold)"><path d="M90 200 Q120 260 100 340" stroke="#000" stroke-width="10" fill="none"/><path d="M220 210 Q200 280 225 350" stroke="#fff" stroke-width="6" fill="none" opacity=".4"/>
     <path d="M400 210 Q420 280 395 350" stroke="#000" stroke-width="10" fill="none"/><path d="M520 200 Q505 270 530 345" stroke="#fff" stroke-width="6" fill="none" opacity=".4"/></g>
   <g filter="url(#print)">${logo('punzone', 186, 122, 30, { fg: C.paper })}</g>
   <g filter="url(#print)">${logo('punzone', 446, 82, 28, { fg: C.paper })}${logo('scritta', 382, 150, 156, { fg: C.paper })}</g>
   <text x="160" y="405" text-anchor="middle" font-family="system-ui" font-size="12" fill="#6b6760">fronte</text><text x="460" y="405" text-anchor="middle" font-family="system-ui" font-size="12" fill="#6b6760">retro</text>`));

// 5. Mug on a desk
scenes.push(scene('Tazza', 'Tazza in ceramica smaltata avorio, punzone su un lato. La luce della finestra arriva da sinistra.',
  texture('desk', '0.008 0.2', 3, 0.5, 12) + shadow('mug', 10, 14, 12, 0.35) + blur('steam', 6) +
  `<linearGradient id="cyl" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset=".18" stop-color="#fff" stop-opacity=".55"/><stop offset=".32" stop-color="#fff" stop-opacity=".1"/><stop offset=".8" stop-color="#000" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></linearGradient>
   <linearGradient id="wall" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d7d2c8"/><stop offset="1" stop-color="#a9a399"/></linearGradient>
   <clipPath id="mugclip"><path d="M190 120 H390 V330 Q390 352 368 352 H212 Q190 352 190 330 Z"/></clipPath>`,
  `<rect width="600" height="260" fill="url(#wall)"/><rect y="250" width="600" height="170" fill="#9b6b43" filter="url(#desk)"/><rect y="250" width="600" height="3" fill="#000" opacity=".15"/>
   <g filter="url(#mug)"><path d="M385 160 Q450 160 450 225 Q450 290 385 292" fill="none" stroke="#efe9df" stroke-width="22"/>
     <path d="M190 120 H390 V330 Q390 352 368 352 H212 Q190 352 190 330 Z" fill="#f1ece3"/></g>
   <path d="M385 160 Q450 160 450 225 Q450 290 385 292" fill="none" stroke="#000" stroke-opacity=".15" stroke-width="22" transform="translate(3 2)" clip-path="none" opacity=".4"/>
   <g clip-path="url(#mugclip)"><g transform="translate(290 236) scale(.86 1) translate(-290 -236)">${logo('punzone', 238, 184, 104)}</g>
     <rect x="190" y="110" width="200" height="250" fill="url(#cyl)"/></g>
   <ellipse cx="290" cy="120" rx="100" ry="15" fill="#e2dbcf"/><ellipse cx="290" cy="122" rx="90" ry="11" fill="#3a2316"/>
   <g filter="url(#steam)" opacity=".5" stroke="#fff" stroke-width="7" fill="none"><path d="M270 100 Q255 70 275 45 Q290 25 275 0"/><path d="M310 100 Q325 72 305 48 Q292 30 308 6"/></g>`));

// 6. Steel bottle, laser engraved
scenes.push(scene('Borraccia', 'Borraccia in acciaio spazzolato, punzone e scritta incisi al laser in verticale.',
  shadow('bottle', 0, 16, 14, 0.4) + texture('brushed', '0.004 0.9', 2, 0.25, 3) +
  `<linearGradient id="steel" x1="0" x2="1"><stop offset="0" stop-color="#5d6268"/><stop offset=".15" stop-color="#c9cdd1"/><stop offset=".28" stop-color="#f4f6f7"/><stop offset=".45" stop-color="#9aa0a6"/><stop offset=".75" stop-color="#6c7177"/><stop offset=".9" stop-color="#b9bec3"/><stop offset="1" stop-color="#4c5056"/></linearGradient>
   <linearGradient id="backdrop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f4a4a"/><stop offset="1" stop-color="#1d2b2c"/></linearGradient>
   <linearGradient id="cap" x1="0" x2="1"><stop offset="0" stop-color="#111"/><stop offset=".3" stop-color="#3a3d42"/><stop offset="1" stop-color="#0c0d0f"/></linearGradient>`,
  `<rect width="600" height="420" fill="url(#backdrop)"/><ellipse cx="300" cy="392" rx="120" ry="14" fill="#000" opacity=".35"/>
   <g filter="url(#bottle)"><rect x="250" y="40" width="100" height="44" rx="10" fill="url(#cap)"/><rect x="262" y="78" width="76" height="16" fill="#2a2c30"/>
     <path d="M232 120 Q232 96 262 92 H338 Q368 96 368 120 V370 Q368 390 346 390 H254 Q232 390 232 370 Z" fill="url(#steel)"/>
     <path d="M232 120 Q232 96 262 92 H338 Q368 96 368 120 V370 Q368 390 346 390 H254 Q232 390 232 370 Z" fill="#888" opacity=".25" filter="url(#brushed)"/></g>
   <g opacity=".7" style="mix-blend-mode:multiply">${logo('punzone', 272, 132, 56, { fg: '#4a4f55', mono: true })}
     <g transform="rotate(-90 300 300)">${logo('scritta', 222, 290, 156, { fg: '#4a4f55', mono: true })}</g></g>`));

// 7. Cork coaster
scenes.push(scene('Poggiatazze in sughero', 'Sughero con il punzone stampato a fuoco, e l\'alone del caffè di stamattina.',
  texture('cork', '0.55', 3, 0.85, 21) + texture('linen', '0.9 0.25', 2, 0.2, 5) + shadow('coaster', 2, 6, 5, 0.35) + blur('ring', 1.6) +
  `<filter id="rough2"><feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="9" result="r"/><feDisplacementMap in="SourceGraphic" in2="r" scale="2"/></filter>`,
  `<rect width="600" height="420" fill="#d8d4cc" filter="url(#linen)"/>
   <g filter="url(#coaster)"><circle cx="300" cy="210" r="150" fill="#b9895a" filter="url(#cork)"/></g>
   <circle cx="300" cy="210" r="150" fill="none" stroke="#000" stroke-opacity=".12" stroke-width="3"/>
   <circle cx="332" cy="190" r="84" fill="none" stroke="#6b3d1e" stroke-width="5" opacity=".28" filter="url(#ring)"/>
   <g filter="url(#rough2)" opacity=".85" style="mix-blend-mode:multiply">${logo('punzone', 240, 150, 120, { fg: '#3a1d0b', mono: true })}</g>`));

// 8. Laptop lid with stickers
scenes.push(scene('Sticker sul portatile', 'Sticker fustellato con bordo bianco, tra gli altri sul coperchio del portatile.',
  shadow('lid', 0, 14, 16, 0.4) + shadow('stk', 1, 2, 1.6, 0.35) + texture('alu', '0.004 0.7', 2, 0.12, 2) + texture('desk2', '0.008 0.2', 3, 0.45, 15) +
  `<filter id="diecut" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="5" result="d"/><feFlood flood-color="#fff"/><feComposite in2="d" operator="in" result="w"/><feMerge><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
   <linearGradient id="lidg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a4e55"/><stop offset="1" stop-color="#2d3036"/></linearGradient>`,
  `<rect width="600" height="420" fill="#7d5a3c" filter="url(#desk2)"/>
   <g filter="url(#lid)"><rect x="80" y="45" width="440" height="300" rx="16" fill="url(#lidg)"/><rect x="80" y="45" width="440" height="300" rx="16" fill="#555" opacity=".3" filter="url(#alu)"/></g>
   <g filter="url(#stk)"><g transform="rotate(-8 175 120)" filter="url(#diecut)"><circle cx="175" cy="120" r="34" fill="#3b82f6"/><path d="M158 120 l12 12 l22 -24" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/></g>
     <g transform="rotate(12 420 270)" filter="url(#diecut)"><rect x="380" y="250" width="86" height="40" rx="20" fill="#f5c542"/><text x="423" y="276" text-anchor="middle" font-family="system-ui" font-weight="700" font-size="15" fill="#3a2b00">hello</text></g>
     <g transform="rotate(5 420 120)" filter="url(#diecut)"><path d="M420 88 l12 25 l28 4 l-20 19 l5 28 l-25 -13 l-25 13 l5 -28 l-20 -19 l28 -4 z" fill="#e8f0e6" stroke="#5b8c5a" stroke-width="4"/></g>
     <g transform="rotate(-6 250 230)" filter="url(#diecut)">${logo('punzone', 200, 180, 104)}</g></g>`));

// 9. Embroidered patch on denim
scenes.push(scene('Toppa ricamata', 'Toppa con bordo a cordoncino e lettere a punto raso, cucita su una giacca di jeans.',
  texture('denim', '0.9 0.3', 3, 0.5, 3) + shadow('patch', 1, 5, 4, 0.45) +
  `<pattern id="twill" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="6" height="6" fill="#33507a"/><rect width="3" height="6" fill="#3d5f8e"/></pattern>
   <pattern id="satin" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(-40)"><rect width="3" height="3" fill="#24262b"/><rect width="1.4" height="3" fill="#30333a"/></pattern>
   <filter id="thread"><feTurbulence type="fractalNoise" baseFrequency="2" numOctaves="1" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.3"/></filter>`,
  `<rect width="600" height="420" fill="url(#twill)"/><rect width="600" height="420" fill="#2c4770" opacity=".5" filter="url(#denim)"/>
   <path d="M0 330 H600" stroke="#d29b4c" stroke-width="2" stroke-dasharray="7 5" opacity=".8"/><path d="M0 342 H600" stroke="#d29b4c" stroke-width="2" stroke-dasharray="7 5" opacity=".8"/>
   <g filter="url(#patch)"><path d="M232 84 H368 L396 112 V248 L368 276 H232 L204 248 V112 Z" fill="url(#satin)" stroke="#2a2c31" stroke-width="12"/>
     <path d="M232 84 H368 L396 112 V248 L368 276 H232 L204 248 V112 Z" fill="none" stroke="#3a3d44" stroke-width="10" stroke-dasharray="1.5 2.2"/></g>
   ${(() => { // the letter cut-out, filled with cream thread
     const p = fs.readFileSync(path.join(LOGO, 'punzone-mono.svg'), 'utf8');
     const g = p.match(/<mask[^>]*>.*?<rect[^>]*\/>(.*)<\/mask>/)[1].replaceAll('#000', 'url(#cream)');
     return `<pattern id="cream" width="2.4" height="2.4" patternUnits="userSpaceOnUse" patternTransform="rotate(50)"><rect width="2.4" height="2.4" fill="#efe7d6"/><rect width="1" height="2.4" fill="#d9cfbb"/></pattern><g filter="url(#thread)"><svg x="214" y="94" width="172" height="172" viewBox="0 0 120 120">${g}</svg></g>`;
   })()}
   <g filter="url(#thread)">${logo('punzone', 214, 94, 172, { fg: 'none', accent: C.ember })}</g>`));

// 10. Enamel pin
scenes.push(scene('Spilla smaltata', 'Spilla in smalto duro con bordi dorati, appuntata su una tela di cotone.',
  texture('canvas', '0.8', 3, 0.35, 7) + shadow('pin', 3, 7, 5, 0.45) +
  `<linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7e3a3"/><stop offset=".35" stop-color="#c99a3e"/><stop offset=".6" stop-color="#fff1c2"/><stop offset="1" stop-color="#9c7326"/></linearGradient>
   <linearGradient id="gloss" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".35" stop-color="#fff" stop-opacity=".06"/><stop offset=".36" stop-color="#fff" stop-opacity="0"/></linearGradient>`,
  `<rect width="600" height="420" fill="#b9b2a4" filter="url(#canvas)"/>
   <g filter="url(#pin)"><path d="M228 98 H372 L402 128 V272 L372 302 H228 L198 272 V128 Z" fill="url(#gold)"/></g>
   ${logo('punzone', 206, 106, 188, { fg: C.ink, accent: C.ember })}
   ${(() => {
     const p = fs.readFileSync(path.join(LOGO, 'punzone-mono.svg'), 'utf8');
     const g = p.match(/<mask[^>]*>.*?<rect[^>]*\/>(.*)<\/mask>/)[1].replaceAll('#000', 'url(#gold)');
     return `<svg x="206" y="106" width="188" height="188" viewBox="0 0 120 120">${g.replace(/<path transform="translate\(600 0\)"[^>]*\/>/, '')}</svg>`;
   })()}
   <path d="M228 98 H372 L402 128 V272 L372 302 H228 L198 272 V128 Z" fill="url(#gloss)"/>`));

// 11. Conference talk
scenes.push(scene('Talk', 'Slide di apertura su un palco: sfondo scuro, punzone e titolo in Geist Mono.',
  blur('glow', 30) + blur('soft', 2) +
  `<radialGradient id="hall" cx="50%" cy="35%" r="75%"><stop offset="0" stop-color="#1f2530"/><stop offset="1" stop-color="#07080b"/></radialGradient>`,
  `<rect width="600" height="420" fill="url(#hall)"/>
   <rect x="110" y="40" width="380" height="214" fill="#e8562a" opacity=".22" filter="url(#glow)"/>
   <rect x="110" y="40" width="380" height="214" fill="${C.ink}"/><rect x="110" y="40" width="380" height="214" fill="none" stroke="#2b2f38" stroke-width="3"/>
   ${logo('punzone', 136, 66, 44, { fg: C.paper })}
   <text x="136" y="168" font-family="'Geist Mono',ui-monospace,monospace" font-weight="600" font-size="22" fill="${C.paper}">Agenti che scrivono,</text>
   <text x="136" y="196" font-family="'Geist Mono',ui-monospace,monospace" font-weight="600" font-size="22" fill="${C.paper}">io che decido<tspan fill="${C.ember}">_</tspan></text>
   <text x="136" y="232" font-family="'Geist Mono',ui-monospace,monospace" font-size="10" fill="#8b8780">ferrarolabs · 2026</text>
   <rect x="0" y="300" width="600" height="8" fill="#14171d"/>
   <g fill="#000" filter="url(#soft)">${Array.from({ length: 13 }, (_, i) => `<ellipse cx="${20 + i * 47 + (i % 2) * 8}" cy="${392 + (i % 3) * 6}" rx="21" ry="26"/><rect x="${-6 + i * 47 + (i % 2) * 8}" y="${400 + (i % 3) * 6}" width="52" height="40" rx="18"/>`).join('')}
     ${Array.from({ length: 11 }, (_, i) => `<ellipse cx="${45 + i * 52}" cy="355" rx="16" ry="20" opacity=".8"/>`).join('')}</g>
   <g fill="#0b0d11"><rect x="500" y="250" width="44" height="52" rx="3"/><circle cx="522" cy="226" r="11"/><path d="M508 238 Q522 232 536 238 L540 262 H504 Z"/></g>`));

// 12. Desktop wallpaper
scenes.push(scene('Sfondo del desktop', 'Sfondo scuro con il punzone grande e tagliato, e la scritta piccola in basso.',
  texture('desk3', '0.008 0.2', 3, 0.45, 18) + shadow('mon', 0, 16, 18, 0.45) +
  `<clipPath id="screen"><rect x="100" y="40" width="400" height="236" rx="4"/></clipPath>
   <linearGradient id="room" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfcac1"/><stop offset="1" stop-color="#b6b0a6"/></linearGradient>`,
  `<rect width="600" height="420" fill="url(#room)"/><rect y="320" width="600" height="100" fill="#8a6141" filter="url(#desk3)"/>
   <g filter="url(#mon)"><rect x="90" y="30" width="420" height="256" rx="10" fill="#0d0e11"/><rect x="280" y="286" width="40" height="34" fill="#2a2c31"/><rect x="230" y="316" width="140" height="8" rx="4" fill="#2a2c31"/></g>
   <g clip-path="url(#screen)"><rect x="100" y="40" width="400" height="236" fill="#121418"/>
     <g opacity=".9">${logo('punzone', 300, 20, 300, { fg: '#1d2027', accent: C.ember })}</g>
     ${logo('scritta', 122, 248, 90, { fg: '#8b8780', accent: C.ember })}
     <rect x="100" y="40" width="400" height="12" fill="#000" opacity=".35"/></g>
   <rect x="170" y="352" width="200" height="38" rx="6" fill="#2a2c31"/><rect x="400" y="360" width="34" height="50" rx="16" fill="#2a2c31"/>`));

// 13. Profile banner
scenes.push(scene('Banner e profilo', 'Copertina del profilo: pattern di cursori in tono, punzone come immagine del profilo.',
  shadow('card2', 0, 8, 14, 0.18) +
  `<pattern id="cursors" width="48" height="40" patternUnits="userSpaceOnUse"><rect width="48" height="40" fill="${C.ink}"/><rect x="8" y="26" width="22" height="4" fill="#262a31"/></pattern>`,
  `<rect width="600" height="420" fill="#e9e6e0"/>
   <g filter="url(#card2)"><rect x="40" y="40" width="520" height="340" rx="12" fill="#fff"/></g>
   <path d="M40 52 Q40 40 52 40 H548 Q560 40 560 52 V170 H40 Z" fill="url(#cursors)"/>
   ${logo('scritta', 300, 120, 220, { fg: C.paper })}
   <rect x="70" y="128" width="92" height="92" rx="14" fill="#fff"/>${logo('punzone', 74, 132, 84)}
   <rect x="70" y="240" width="200" height="14" rx="4" fill="#2a2c31"/><rect x="70" y="264" width="300" height="10" rx="4" fill="#c9c5bd"/><rect x="70" y="282" width="250" height="10" rx="4" fill="#c9c5bd"/>
   <rect x="70" y="318" width="92" height="30" rx="15" fill="${C.ink}"/><rect x="172" y="318" width="92" height="30" rx="15" fill="none" stroke="#c9c5bd" stroke-width="2"/>`));

// ---------- Page ----------
const html = `<!DOCTYPE html>
<html lang="it"><head><meta charset="utf-8"><title>ferrarolabs · mockup</title>
<style>
  body{margin:0;padding:36px 40px 80px;background:#E9E6E0;color:${C.ink};font:15px/1.5 system-ui,sans-serif}
  h1{margin:0 0 6px;font-size:28px} .lead{max-width:780px;color:#4a4740;margin:0 0 26px}
  .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(480px,1fr));gap:26px;max-width:1500px}
  figure{margin:0;background:#fff;border-radius:14px;overflow:hidden;box-shadow:0 2px 10px rgba(0,0,0,.06)}
  figure svg{display:block;width:100%;height:auto}
  figcaption{padding:14px 18px 18px} figcaption b{display:block;font-size:16px;margin-bottom:2px} figcaption span{color:#6b6760;font-size:14px}
</style></head><body>
<h1>ferrarolabs · mockup</h1>
<p class="lead">Il logo nelle sue applicazioni, per sentirne il carattere. Scene illustrate con materiali e luce generati al computer:
legno, sughero, cotone, carta, acciaio. Non sono fotografie.</p>
<div class="grid">${scenes.map((s) => `<figure>${s.svg}<figcaption><b>${s.title}</b><span>${s.note}</span></figcaption></figure>`).join('')}</div>
</body></html>`;
fs.writeFileSync(path.join(__dirname, '05-mockup.html'), html);
console.log('ok', scenes.length, 'scene');
