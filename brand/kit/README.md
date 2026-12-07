# Kit del marchio ferrarolabs

Il logo è un **punzone**: un quadrato smussato pieno, con `f_` ritagliato dentro.
Il cursore `_` ha la stessa posizione, lo stesso spessore e la stessa lunghezza del piede della `l` di Geist Mono.
È l'unico elemento color brace.

Ogni file qui dentro esiste per un uso preciso, scritto accanto. Se un uso sparisce, sparisce anche il file.
Tutto è generato da `brand/studio/` (vedi [Rigenerare](#rigenerare)): non modificare i file a mano.

## Le tre forme

| Forma | Perché esiste |
|---|---|
| **Punzone** | Dove lo spazio è quadrato o piccolo: avatar, sticker, timbro, ricamo. È il logo vero; le altre forme lo accompagnano. |
| **Orizzontale** (punzone + nome) | Dove chi guarda non sa ancora chi sei: anteprime dei link, prima slide, documenti. Il punzone da solo non dice "ferrarolabs". |
| **Scritta** (`ferrarolabs_`) | Dove il punzone c'è già o non ci sta: retro della maglietta sotto il punzone sul petto, copertina LinkedIn accanto alla tua foto. |

## Le tre versioni

| Versione | Perché esiste |
|---|---|
| `chiaro` | Schermi chiari. Punzone Inchiostro, cursore Brace. |
| `scuro` | Schermi scuri. Un punzone Inchiostro su fondo scuro sparisce (contrasto 1,1:1), quindi si inverte: punzone Carta. |
| `mono` | Stampa a un solo inchiostro (timbro, incisione, serigrafia a un colore, ricamo a un filo). Il cursore è ritagliato come la `f`, perché non c'è un secondo colore. L'inchiostro lo sceglie lo stampatore: lo stesso file va in nero, bianco o rosso. |

**Regola: in uno stesso posto si vede una sola versione.** Chiaro e scuro non compaiono mai uno accanto all'altro.
Per questo il README del profilo GitHub non ha più il logo: l'avatar dell'org è già lì sopra.

## File

| File | Perché esiste |
|---|---|
| `svg/ferrarolabs-{forma}-{versione}.svg` (9) | Originali vettoriali per stampa e grafica: si ingrandiscono senza perdere qualità e sono gli unici da dare a uno stampatore. |
| `png/…-punzone-{chiaro,scuro}-1024.png` | Per app che non accettano SVG (Google Slides, Word, Canva, post LinkedIn). Una sola misura: le app rimpiccioliscono da sole. |
| `png/…-{orizzontale,scritta}-{chiaro,scuro}-2000.png` | Come sopra, per le forme larghe. |
| `social/avatar-github-1024.png` | **In uso**: avatar dell'org su GitHub. Il punzone sta su un quadrato Carta perché GitHub mostra lo stesso avatar sia in tema chiaro sia scuro: il fondo Carta lo rende leggibile su entrambi. |
| `social/anteprima-repo-1280x640.png` | Anteprima dei link di **agent-kit** quando lo condividi su LinkedIn o in chat. Non va sui prodotti (jamly ha la sua identità). |
| `social/linkedin-copertina-1584x396.png` | **In uso**: copertina del tuo profilo LinkedIn, dove l'org compare accanto al CV. Tiene il tuo messaggio da frontend engineer in stile ferrarolabs; testo a destra perché la foto profilo copre il basso a sinistra. |
| `social/linkedin-in-primo-piano-{jamly,agent-kit}-1200x627.png` | **In uso**: miniature dei due elementi in primo piano su LinkedIn, che portano ai repo. |
| `sfondi/ferrarolabs-sfondo-3840x2160.png` | Sfondo del tuo desktop. |
| `sfondi/ferrarolabs-sfondo-telefono-1440x3200.png` | Sfondo del tuo smartphone, stesso stile del desktop. Formato 20:9: va bene su qualsiasi telefono recente (iPhone e Android), che ritaglia solo pochi pixel sopra e sotto. Orologio e notifiche cadono sul fondo e sul punzone tono su tono, mai sul cursore. |
| `palette/ferrarolabs-palette.{png,svg}` | Tavola dei colori, per riconoscerli a colpo d'occhio e passarli a chi stampa. |

### Scartati

| Cosa | Perché è stato tolto |
|---|---|
| Versione `mono-negativo` | Stessa forma di `mono`, solo in un altro colore. Nella stampa a un colore è lo stampatore a scegliere l'inchiostro. |
| PNG a 256 e 512 px | Doppioni del 1024: qualsiasi app rimpicciolisce da sola. |
| PNG delle versioni `mono` | Chi stampa usa gli SVG; a schermo si usano chiaro e scuro. |
| Favicon e icone web (`favicon.ico`, `favicon.svg`, icone 180/192/512) | Il sito ancora non c'è. Si rigenerano quando esiste: lo script è nella storia git. |
| Logo nel README del profilo GitHub | Ripeteva l'avatar a pochi centimetri, e in tema scuro in un'altra versione. |

## Palette

| Nome | Ruolo | HEX | RGB | CMYK (indicativo) |
|---|---|---|---|---|
| **Inchiostro** | punzone e testo su chiaro | `#1A1C20` | 26 28 32 | 19 12 0 87 |
| **Carta** | sfondo chiaro, punzone e testo su scuro | `#F4F1EC` | 244 241 236 | 0 1 3 4 |
| **Brace** | solo il cursore, unico accento | `#E8562A` | 232 86 42 | 0 63 82 9 |
| Fondo | sfondo desktop e copertine scure | `#121418` | 18 20 24 | 25 17 0 91 |
| Matrice | punzone tono su tono nello sfondo | `#1C1F25` | 28 31 37 | 24 16 0 85 |
| Cenere | scritta discreta sullo sfondo | `#6F6B64` | 111 107 100 | 0 4 10 56 |

I primi tre sono il marchio; gli ultimi tre servono solo per sfondo e copertine.
Il CMYK è una conversione indicativa: per la stampa vera fai una prova colore o scegli il Pantone su una mazzetta fisica.

### Contrasto (WCAG)

| Coppia | Rapporto | Uso |
|---|---|---|
| Inchiostro su Carta | 15,1 : 1 | qualsiasi testo |
| Carta su Fondo | 16,4 : 1 | qualsiasi testo |
| Brace su Inchiostro | 4,7 : 1 | testo normale (AA) |
| Cenere su Fondo | 3,5 : 1 | solo testo grande o decorativo |
| Brace su Carta | 3,2 : 1 | solo grafica e testo grande, non testo corrente |

## Regole

- Il cursore è **sempre** Brace, oppure dello stesso colore del punzone nella versione `mono`.
- Niente gradienti, ombre, contorni o rotazioni sul logo.
- Spazio libero attorno al logo: almeno un quarto del lato del punzone.
- Sotto i 16 px il punzone non si usa.
- Non riscrivere la scritta con il font: usa gli SVG, che sono già tracciati.

## Carattere

Le lettere sono di **Geist Mono** (Vercel, con basement.studio): punzone in Bold, scritta in SemiBold.
Licenza SIL Open Font License 1.1 ([testo](../studio/OFL-GeistMono.txt)): uso nel logo consentito, anche commerciale.
Per i testi accanto al logo usa Geist Mono stesso, gratuito su Google Fonts.

## Rigenerare

Da `brand/studio/`, con Node e Microsoft Edge installati:

```powershell
node build-geist.js
```

```powershell
node build-kit.js <cartella temporanea>
```

```powershell
powershell -File export-kit.ps1 <cartella temporanea>
```

Sfondo: `node build-sfondo.js 1920 1080`, poi screenshot di `sfondo-1920x1080.html` con Edge a fattore di scala 2.
Sfondo telefono: `node build-sfondo-telefono.js 720 1600`, poi screenshot di `sfondo-telefono-720x1600.html` con Edge a fattore di scala 2.
Palette: `node build-palette.js <cartella con i font Geist Mono>`, poi screenshot di `palette.html`.
