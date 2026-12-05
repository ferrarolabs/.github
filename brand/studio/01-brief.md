# 01 — Brief del logo ferrarolabs

Stato: **DECISO** (5/12/2026): punzone con `f_` in Geist Mono. Kit finale in [../kit/](../kit/README.md).

## Cosa è ferrarolabs

L'organizzazione GitHub dove Elia costruisce prodotti insieme a un gruppo di agenti AI.
Non è un'azienda e non deve sembrarlo: è il banco di lavoro di una persona.

## A cosa serve il logo

Il logo è la **firma dell'autore**, come il punzone che il fabbro imprimeva su ogni pezzo forgiato.
Non è il marchio dei prodotti: jamly e le altre app hanno la loro identità e non mostrano ferrarolabs
nella loro interfaccia.

Dove si usa:

| Uso | Dimensione tipica | Note |
|---|---|---|
| Avatar dell'org su GitHub | 40–460 px, ritagliato quadrato | spesso su sfondo chiaro o scuro a scelta dell'utente |
| Favicon del portfolio | 16–32 px | deve restare riconoscibile |
| Piè di pagina di portfolio e app ("fatto da …") | 16–24 px di altezza | accanto a testo |
| Immagini dei post LinkedIn, anteprime dei repo | timbro d'angolo, 40–80 px | sopra foto o screenshot |
| Sticker, maglietta, sfondo desktop | grande | stampa a un colore, anche incisione o timbro |

## Requisiti

- **R1** · Funziona **a un solo colore**, senza gradienti né ombre: stampa, timbro, incisione.
- **R2** · Leggibile a **16 px** (favicon).
- **R3** · Versione su **chiaro e su scuro**.
- **R4** · Una versione **quadrata** (simbolo) e una **orizzontale** (simbolo + nome).
- **R5** · SVG senza font: tutte le forme sono tracciati, così appare uguale ovunque.
- **R6** · Tono: sobrio, artigianale, senza pretese. Niente effetto startup.

## Cosa si tiene dal logo attuale

- L'idea del **ferro** (Ferraro = il fabbro, Fe = il ferro) e del **cursore** (dove lavorano gli agenti).
- Il colore **brace** come unico accento (`#E8562A` circa), da usare a tinta piatta.

## Cosa si lascia

- La casella della tavola periodica con numero e massa atomica: illeggibile in piccolo.
- Gradiente, bagliore, sfondo obbligatorio.
- Il font di sistema (Bahnschrift).

## Direzioni da confrontare

- **A. Il punzone**: un monogramma pensato per essere impresso.
- **B. Fe + cursore**: l'idea attuale, piatta e semplificata.
- **C. Solo il nome**: "ferrarolabs" disegnato, con il cursore come unico dettaglio.

Confronto in [02-direzioni.html](02-direzioni.html).

## Carattere

Le lettere del logo sono quelle di **Geist Mono** (Vercel, con basement.studio), convertite in tracciati con
`extract-geist.py`: punzone in Bold, scritta in SemiBold. Licenza SIL Open Font License 1.1, copia in
[OFL-GeistMono.txt](OFL-GeistMono.txt): permette l'uso in un logo, anche commerciale; non si rivende il font.
Per i testi accanto al logo (portfolio, README) si usa Geist Mono stesso, gratuito su Google Fonts.

Tavola: [04-geist.html](04-geist.html), generata da `build-geist.js`.
