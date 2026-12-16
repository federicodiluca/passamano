# Passamano: note per Claude

- Lingua: italiano in UI, codice (nomi di variabili e componenti) e commit. Niente trattino lungo nei testi.
- Icone: solo SVG disegnati in `src/components/Icon.tsx`, mai emoji.
- Commit sempre come `Federico Di Luca <federico.diluca95@gmail.com>`. Lavoro tracciato con le issue GitHub.
- Ogni gioco è un'isola Preact in `src/components/<Gioco>.tsx` montata da `src/pages/<slug>.astro`; registra il gioco in `src/data/giochi.ts`.
- Componenti condivisi: `Giocatori` (elenco persistito e gruppi salvati), `PassaTelefono` (carta privata a turno con schermata neutra in mezzo), `Timer`, `Squadre` (`ComponiSquadre`, `TurnoATempo`, `turnoDi`), `Difficolta`.
- Ogni nuova chiave di localStorage va aggiunta ai gruppi di `src/components/Dati.tsx` (pagina Dati e reset).
- Categorie multi-telefono: niente server, tutto deriva dal codice partita (`src/lib/partitaCategorie.ts`). Non cambiare l'ordine di `CATEGORIE` o l'algoritmo del seme: romperebbe i codici già condivisi.
- Stato persistito con `usePersistito` (localStorage, prefisso `passamano:`). Partite lunghe (Lupi) vanno salvate così, per sopravvivere a un ricaricamento.
- Pagine in formato file (`build.format: 'file'`, `trailingSlash: 'never'`): i link sono `/impostore`, non `/impostore/`, altrimenti il service worker offline non li riconosce.
- Contenuti: niente nomi o testi di giochi commerciali (Lupus in Fabula, Black Stories, Taboo...). Storie originali, con `nota` "vero o leggenda?" quando citano fatti storici.
- Prima di chiudere un lavoro: `npm run build` e una prova da mobile (390px).
