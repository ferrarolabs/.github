// Kit overview: every file in brand/kit with the reason it exists, plus what was dropped.
// Usage: node brand/studio/build-tavola-kit.js   -> writes brand/studio/06-kit.html
const fs = require('fs');
const path = require('path');

const INK = '#1A1C20', PAPER = '#F4F1EC', EMBER = '#E8562A', GROUND = '#121418';
const K = '../kit/';

// [image, background behind it, title, files, reason]
const groups = [
  ['Forme', [
    [K + 'svg/ferrarolabs-punzone-chiaro.svg', PAPER, 'Punzone', 'svg · png', 'Il logo vero. Dove lo spazio è quadrato o piccolo: avatar, sticker, timbro, ricamo.'],
    [K + 'svg/ferrarolabs-orizzontale-chiaro.svg', PAPER, 'Orizzontale', 'svg · png', 'Dove chi guarda non sa chi sei: anteprime dei link, prima slide, documenti. Il punzone da solo non dice "ferrarolabs".'],
    [K + 'svg/ferrarolabs-scritta-chiaro.svg', PAPER, 'Scritta', 'svg · png', 'Dove il punzone c\'è già o non ci sta: retro della maglietta, copertina LinkedIn accanto alla tua foto.'],
  ]],
  ['Versioni', [
    [K + 'svg/ferrarolabs-punzone-chiaro.svg', PAPER, 'Chiaro', 'schermi chiari', 'Punzone Inchiostro, cursore Brace.'],
    [K + 'svg/ferrarolabs-punzone-scuro.svg', GROUND, 'Scuro', 'schermi scuri', 'Un punzone Inchiostro sul nero sparisce (contrasto 1,1:1), quindi si inverte.'],
    [K + 'svg/ferrarolabs-punzone-mono.svg', PAPER, 'Mono', 'stampa a un inchiostro', 'Timbro, incisione, serigrafia, ricamo. Il cursore è ritagliato perché non c\'è un secondo colore; l\'inchiostro lo sceglie lo stampatore.'],
  ]],
  ['Usi', [
    [K + 'social/avatar-github-1024.png', null, 'Avatar GitHub', 'in uso', 'GitHub mostra lo stesso avatar in tema chiaro e scuro: il fondo Carta lo rende leggibile su entrambi.'],
    [K + 'social/anteprima-repo-1280x640.png', null, 'Anteprima di agent-kit', '1280×640', 'L\'immagine che compare quando condividi il link di agent-kit. Non va sui prodotti, che hanno la loro identità.'],
    [K + 'social/linkedin-copertina-1584x396.png', null, 'Copertina LinkedIn', 'in uso', 'Il tuo messaggio da frontend engineer in stile ferrarolabs. Testo a destra: la foto profilo copre il basso a sinistra.'],
    [K + 'social/linkedin-in-primo-piano-jamly-1200x627.png', null, 'In primo piano LinkedIn', 'in uso', 'Miniature di jamly e agent-kit nella sezione in primo piano del profilo.'],
    [K + 'sfondi/ferrarolabs-sfondo-3840x2160.png', null, 'Sfondo desktop', '3840×2160', 'Il tuo desktop.'],
    [K + 'palette/ferrarolabs-palette.png', null, 'Palette', 'png · svg', 'Per riconoscere i colori a colpo d\'occhio e passarli a chi stampa.'],
  ]],
];

const dropped = [
  ['Versione mono-negativo', 'Stessa forma di mono in un altro colore: l\'inchiostro lo sceglie lo stampatore.'],
  ['PNG a 256 e 512 px', 'Doppioni del 1024: le app rimpiccioliscono da sole.'],
  ['PNG delle versioni mono', 'Chi stampa usa gli SVG; a schermo si usano chiaro e scuro.'],
  ['Favicon e icone web', 'Il sito non c\'è ancora. Si rigenerano quando esiste.'],
  ['Logo nel README del profilo', 'Ripeteva l\'avatar a pochi centimetri, e in tema scuro in un\'altra versione.'],
];

const card = ([img, bg, title, files, why]) => `
  <div class="card">
    <div class="thumb" style="background:${bg || 'transparent'}"><img src="${img}"></div>
    <div class="t">${title} <span>${files}</span></div>
    <p>${why}</p>
  </div>`;

const html = `<!DOCTYPE html><html lang="it"><head><meta charset="utf-8"><title>ferrarolabs · kit</title>
<style>
@import url('https://fonts.googleapis.com/css2?family=Geist+Mono:wght@400;500;600&display=swap');
*{box-sizing:border-box}
body{margin:0;background:${PAPER};color:${INK};font:15px/1.5 'Geist Mono',ui-monospace,Consolas,monospace;padding:56px 64px;width:1400px}
h1{font-size:30px;font-weight:600;margin:0 0 4px}h1 b{color:${EMBER}}
.sub{opacity:.6;margin:0 0 36px}
h2{font-size:13px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;opacity:.55;margin:36px 0 14px}
.row{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
.row.u{grid-template-columns:repeat(3,1fr)}
.card{background:#fff;border:1px solid rgba(26,28,32,.1);padding:14px}
.thumb{height:150px;display:flex;align-items:center;justify-content:center;margin-bottom:12px;border:1px solid rgba(26,28,32,.08)}
.thumb img{max-width:82%;max-height:78%}
.u .thumb{height:120px}.u .thumb img{max-width:100%;max-height:100%}
.t{font-weight:600}.t span{font-weight:400;opacity:.5;font-size:12px;margin-left:6px}
p{margin:6px 0 0;font-size:13px;opacity:.8}
table{border-collapse:collapse;width:100%;font-size:13px}
td{padding:8px 12px;border-top:1px solid rgba(26,28,32,.12);vertical-align:top}
td:first-child{font-weight:600;width:300px;text-decoration:line-through;text-decoration-color:${EMBER}}
.rule{margin-top:28px;padding:14px 18px;background:${INK};color:${PAPER}}
</style></head><body>
<h1>ferrarolabs<b>_</b> kit</h1>
<p class="sub">Ogni pezzo ha un uso. Se l'uso sparisce, sparisce anche il pezzo.</p>
${groups.map(([name, items]) => `<h2>${name}</h2><div class="row${items.length > 3 ? ' u' : ''}">${items.map(card).join('')}</div>`).join('')}
<div class="rule">Regola: in uno stesso posto si vede una sola versione. Chiaro e scuro non stanno mai uno accanto all'altro.</div>
<h2>Scartati</h2>
<table>${dropped.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</table>
</body></html>`;

fs.writeFileSync(path.join(__dirname, '06-kit.html'), html);
console.log('06-kit.html');
