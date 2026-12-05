# Kit del marchio ferrarolabs

Il logo è un **punzone**: un quadrato smussato pieno, con `f_` ritagliato dentro.
Il cursore `_` ha la stessa posizione, lo stesso spessore e la stessa lunghezza del piede della `l` di Geist Mono.
È l'unico elemento color brace.

Tutti i file sono generati da `brand/studio/` (vedi [Rigenerare](#rigenerare)): non modificarli a mano.

## Le tre forme

| Forma | File | Quando |
|---|---|---|
| **Punzone** | `ferrarolabs-punzone-*` | avatar, favicon, sticker, timbro, ricamo; ovunque lo spazio è quadrato o piccolo |
| **Orizzontale** | `ferrarolabs-orizzontale-*` | punzone + nome: intestazioni, slide, anteprime, piè di pagina |
| **Scritta** | `ferrarolabs-scritta-*` | solo `ferrarolabs_`: dove il punzone c'è già o servirebbe troppo spazio |

## I quattro temi

| Tema | Su che sfondo | Colori |
|---|---|---|
| `chiaro` | chiaro (carta, bianco) | punzone Inchiostro, lettere trasparenti, cursore Brace |
| `scuro` | scuro (inchiostro, nero) | punzone Carta, lettere trasparenti, cursore Brace |
| `mono` | chiaro, stampa a un colore | tutto Inchiostro, cursore ritagliato come la lettera |
| `mono-negativo` | scuro, stampa a un colore | tutto Carta, cursore ritagliato come la lettera |

Le lettere del punzone sono **ritagliate**, non disegnate: lasciano vedere il materiale sotto (stoffa, legno, metallo).

## Cartelle

| Cartella | Contenuto |
|---|---|
| `svg/` | i 12 originali vettoriali (3 forme × 4 temi), senza font: solo tracciati |
| `png/` | punzone a 256, 512 e 1024 px; orizzontale e scritta larghi 2000 px; sfondo trasparente |
| `web/` | `favicon.svg`, `favicon.ico` (16, 32, 48), `apple-touch-icon.png` (180), `icon-192.png`, `icon-512.png` |
| `social/` | `avatar-github-1024.png`, `anteprima-repo-1280x640.png`, `copertina-linkedin-1584x396.png` |
| `sfondi/` | sfondo desktop 3840×2160 (va bene anche su schermi 1920×1080) |
| `palette/` | tavola dei 6 colori con HEX e RGB, in SVG e PNG (generata da `build-palette.js`) |

Per il sito:

```html
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
```

## Palette

| Nome | Ruolo | HEX | RGB | CMYK (indicativo) |
|---|---|---|---|---|
| **Inchiostro** | punzone e testo su chiaro, fondo delle anteprime | `#1A1C20` | 26 28 32 | 19 12 0 87 |
| **Carta** | sfondo chiaro, punzone e testo su scuro | `#F4F1EC` | 244 241 236 | 0 1 3 4 |
| **Brace** | solo il cursore, unico accento | `#E8562A` | 232 86 42 | 0 63 82 9 |
| Fondo | sfondi desktop e copertine scure | `#121418` | 18 20 24 | 25 17 0 91 |
| Matrice | punzone tono su tono sugli sfondi | `#1C1F25` | 28 31 37 | 24 16 0 85 |
| Cenere | scritta discreta sugli sfondi | `#6F6B64` | 111 107 100 | 0 4 10 56 |

I primi tre sono il marchio; gli ultimi tre servono solo per sfondi e copertine.
Il CMYK è una conversione indicativa: per la stampa vera (magliette, sticker) fai una prova colore o scegli il Pantone su una mazzetta fisica.

### Contrasto (WCAG)

| Coppia | Rapporto | Uso |
|---|---|---|
| Inchiostro su Carta | 15,1 : 1 | qualsiasi testo |
| Carta su Fondo | 16,4 : 1 | qualsiasi testo |
| Brace su Inchiostro | 4,7 : 1 | testo normale (AA) |
| Cenere su Fondo | 3,5 : 1 | solo testo grande o decorativo |
| Brace su Carta | 3,2 : 1 | solo grafica e testo grande, non testo corrente |

## Regole

- Il cursore è **sempre** Brace, oppure dello stesso colore del punzone nelle versioni a un colore. Mai un altro colore.
- Niente gradienti, ombre, contorni o rotazioni sul logo.
- Spazio libero attorno al logo: almeno un quarto del lato del punzone.
- Il punzone sotto i 16 px non si usa; sotto i 32 px solo come favicon.
- Non ridisegnare la scritta con un altro font, nemmeno con Geist Mono installato: usa gli SVG, che sono già tracciati.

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

```powershell
node build-kit.js <cartella temporanea> --ico
```

Lo sfondo desktop: `node build-sfondo.js 1920 1080`, poi screenshot di `sfondo-1920x1080.html` con Edge a fattore di scala 2.
