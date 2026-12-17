# Passamano

Giochi di gruppo da fare con **un solo telefono**: per le serate, l'autobus e tutte le volte che serve qualcosa da fare insieme. Funziona offline e si installa sulla schermata Home.

Sito: https://passamano.federicodiluca.com

## Giochi

| Gioco | Come funziona |
| --- | --- |
| **Impostore** | Tutti vedono la parola segreta tranne l'impostore. Variante *Undercover* (parola simile) e modalità "Le scriviamo noi". 12 categorie da 30 coppie. |
| **Lupi** | Il telefono distribuisce i ruoli e guida il narratore notte dopo notte. Ruoli: veggente, guardia, strega, medium, cacciatore, indemoniato, sindaco, gemelli, matto. Opzioni: prima notte senza vittime, ruolo rivelato alla morte. |
| **Chi sono?** | Un amico scrive di nascosto chi sei, tu tieni il telefono in fronte e indovini con domande sì o no. Oppure mazzo a tempo. |
| **Cos'è successo?** | 109 enigmi originali in 9 temi e 3 difficoltà: il narratore legge, gli altri fanno domande sì/no. |
| **Acqua in bocca** | A squadre: fai indovinare la parola senza dire le cinque proibite. 90 carte. |
| **Tre round** | A squadre: le parole scritte da voi, da far indovinare descrivendo, con una parola sola e a gesti. |
| **Nomi, cose, città** | Nomi, cose, città: un telefono fa da arbitro, gli altri si collegano con un codice e scrivono le risposte sul proprio. |
| **Sulla stessa onda** | Cooperativo: un indizio, una scala tra due estremi, una lancetta da centrare. |
| **La bomba** | Una sillaba, una parola, passa il telefono: esplode dopo un tempo a caso. |
| **La spia** | Tutti sanno il luogo tranne la spia: domande e sospetti. |
| **Occhiolino assassino** | Il telefono sceglie l'assassino, che uccide con un occhiolino. |
| **Chi è più probabile che** | Una domanda, al tre tutti indicano qualcuno. Anche piccante 18+. |
| **Scarabocchio** | Disegna sul telefono la parola segreta, gli altri indovinano. |
| **Completa la frase** | Carte da ridere su più telefoni (normale, piccante 18+, didascalie con le vostre foto) con carte bianche. |

Altro: gruppi di giocatori salvati; pagina **Dati e reset** per cancellare quello che si vuole o passare giocatori, gruppi e storie giocate a un altro telefono con un QR.

## Aggiungere contenuti

**Una storia**: crea un file in `src/content/storie/` (anche dal telefono, con "Add file" su GitHub), ad esempio `la-mia-storia.md`:

```yaml
---
titolo: "Titolo della storia"
difficolta: 2          # 1 facile, 2 media, 3 difficile
tema: classiche        # classiche | medievale | nere
enigma: |-
  Quello che il narratore legge ad alta voce.
soluzione: |-
  Cosa è successo davvero.
indizi:
  - "Primo indizio"
  - "Secondo indizio"
nota: |-
  Facoltativa: curiosità o "vero o leggenda?".
---
```

**Parole per l'Impostore**: aggiungi coppie `[parola, parola simile]` in `src/data/parole.ts`.

## Sviluppo

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # sito statico in dist/
```

Stack: Astro (statico) + isole Preact, PWA con service worker (vite-pwa), nessun backend e nessun dato inviato a server: i nomi dei giocatori restano nel browser. Il deploy su GitHub Pages parte da solo a ogni push su `main`.

Le storie sono scritte da zero; le meccaniche dei giochi sono quelle tradizionali dei giochi di società, senza nomi o testi di giochi commerciali.
