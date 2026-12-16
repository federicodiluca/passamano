# Passamano

Giochi di gruppo da fare con **un solo telefono**: per le serate, l'autobus e tutte le volte che serve qualcosa da fare insieme. Funziona offline e si installa sulla schermata Home.

Sito: https://passamano.federicodiluca.com

## Giochi

| Gioco | Come funziona |
| --- | --- |
| **Impostore** | Tutti vedono la parola segreta tranne l'impostore. Variante *Undercover*: l'impostore riceve una parola simile e non sa di esserlo. |
| **Storie Nere** | Il narratore legge un enigma e tiene per sé la soluzione; gli altri fanno domande a cui si risponde sì o no. Difficoltà, temi e indizi. |
| **Lupi** | Il telefono distribuisce i ruoli a passaggio di mano e poi guida il narratore notte dopo notte: cosa leggere, chi è morto, chi ha vinto. |
| **Chi sono?** | Telefono sulla fronte, gli altri danno indizi: tocco a destra per indovinato, a sinistra per passo. Mazzi di personaggi, azioni da mimare e altro. |
| **Categorie** | Nomi, cose, città: lettera a caso, categorie a scelta, timer e segnapunti. |

In arrivo: Parole vietate, Tre round, Lunghezza d'onda (vedi le issue).

L'anteprima per i link condivisi (`public/og.png`) si rigenera con `python3 scripts/og.py`.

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
