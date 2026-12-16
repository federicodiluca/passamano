// Carte di "Parole vietate": la parola da far indovinare e le cinque parole che non si possono dire.
// Formato: "Parola: vietata1, vietata2, vietata3, vietata4, vietata5". Carte scritte da zero.

const righe = `
Pizza: forno, mozzarella, Napoli, pomodoro, margherita
Spiaggia: mare, sabbia, ombrellone, sole, estate
Natale: dicembre, regali, albero, Babbo Natale, panettone
Scuola: insegnante, studenti, classe, compiti, lezione
Calcio: pallone, gol, squadra, partita, porta
Gatto: miagola, animale, felino, topo, cane
Telefono: chiamare, cellulare, smartphone, numero, squillo
Caffè: tazzina, bar, espresso, moka, colazione
Neve: bianco, freddo, inverno, fiocchi, sci
Matrimonio: sposi, chiesa, anello, abito, nozze
Dentista: denti, carie, trapano, bocca, medico
Compleanno: torta, candeline, festa, anni, regali
Ombrello: pioggia, aprire, bagnato, riparo, piove
Treno: binario, stazione, vagone, biglietto, viaggio
Luna: notte, cielo, piena, satellite, stelle
Gelato: cono, coppetta, freddo, gusti, estate
Pinocchio: naso, bugie, burattino, Geppetto, legno
Vampiro: sangue, Dracula, denti, aglio, notte
Supermercato: spesa, carrello, cassa, prodotti, comprare
Bicicletta: pedali, ruote, sella, pedalare, catena
Ospedale: medico, malato, infermiere, letto, pronto soccorso
Montagna: alta, cima, neve, scalare, valle
Cinema: film, schermo, popcorn, biglietto, sala
Libro: pagine, leggere, autore, copertina, storia
Aereo: volare, pilota, aeroporto, ali, cielo
Pane: forno, farina, fornaio, mollica, crosta
Sveglia: mattina, suona, dormire, orologio, ora
Vacanze: viaggio, ferie, estate, mare, riposo
Fantasma: lenzuolo, spirito, paura, morto, castello
Ape: miele, pungere, insetto, alveare, fiori
Specchio: riflesso, immagine, guardare, vetro, bagno
Piscina: nuotare, acqua, cloro, tuffo, costume
Chitarra: corde, suonare, strumento, musica, accordi
Frigorifero: freddo, cucina, cibo, conservare, freezer
Pirata: nave, tesoro, benda, pappagallo, mare
Arcobaleno: colori, pioggia, cielo, sole, sette
Banca: soldi, conto, prestito, bancomat, sportello
Zaino: spalle, scuola, portare, borsa, montagna
Tartaruga: guscio, lenta, animale, verde, rettile
Polizia: agenti, ladro, arresto, sirena, carabinieri
Cioccolato: dolce, cacao, tavoletta, fondente, latte
Tramonto: sole, sera, arancione, cielo, orizzonte
Nonna: anziana, nipoti, mamma, vecchia, famiglia
Spaghetti: pasta, forchetta, sugo, lunghi, carbonara
Elefante: proboscide, grande, Africa, orecchie, grigio
Mago: magia, bacchetta, cappello, trucco, coniglio
Pigiama: dormire, notte, letto, vestito, sera
Fotografia: foto, macchina, scattare, immagine, ricordo
Calendario: giorni, mesi, anno, data, settimana
Robot: macchina, metallo, intelligenza, automatico, futuro
Barbiere: capelli, barba, tagliare, forbici, rasoio
Castello: re, principessa, torre, mura, medioevo
Influencer: social, Instagram, follower, video, famoso
Karaoke: cantare, canzone, microfono, testo, serata
Ufficio: lavoro, scrivania, colleghi, capo, computer
Funghi: bosco, porcini, raccogliere, velenosi, autunno
Dinosauro: estinto, preistoria, T-Rex, fossile, grande
Vulcano: lava, eruzione, Etna, fuoco, montagna
Spazzolino: denti, dentifricio, lavare, bagno, setole
Selfie: foto, telefono, faccia, scattare, social
Lavatrice: panni, lavare, bucato, centrifuga, detersivo
Sirena: mare, coda, pesce, ambulanza, canto
Cuscino: dormire, letto, testa, morbido, federa
Fragola: rossa, frutto, panna, primavera, dolce
Orologio: ore, tempo, polso, lancette, minuti
Befana: scopa, calza, carbone, Epifania, vecchia
Carnevale: maschere, coriandoli, costumi, festa, Venezia
Fuochi d'artificio: Capodanno, botti, cielo, colori, esplosione
Mozzarella: formaggio, bufala, latte, pizza, bianca
Biblioteca: libri, prestito, silenzio, leggere, scaffali
Ascensore: piano, salire, scendere, bottone, palazzo
Pompiere: fuoco, incendio, camion, acqua, salvare
Valigia: viaggio, vestiti, ruote, bagaglio, aeroporto
Coccodrillo: denti, fiume, rettile, verde, alligatore
Formica: piccola, insetto, colonia, lavoratrice, cicala
Sushi: giapponese, pesce, riso, crudo, bacchette
Tombola: numeri, cartella, Natale, cinquina, tabellone
Semaforo: rosso, verde, giallo, strada, incrocio
Farfalla: ali, colorata, bruco, volare, insetto
Palestra: allenamento, pesi, muscoli, sport, tapis roulant
Pagliaccio: circo, naso rosso, ridere, trucco, scarpe
Microonde: scaldare, cucina, forno, minuti, piatto
Abbronzatura: sole, pelle, crema, spiaggia, scura
Zanzara: puntura, estate, prurito, sangue, insetto
Ghiacciolo: freddo, estate, gelato, bastoncino, leccare
Tatuaggio: pelle, inchiostro, ago, disegno, braccio
Pasticceria: dolci, paste, torte, bignè, vetrina
Wi-Fi: internet, rete, password, connessione, router
Domenica: settimana, riposo, pranzo, messa, festa
Uovo: gallina, guscio, tuorlo, frittata, Pasqua
`;

export type Carta = { parola: string; vietate: string[] };

export const carte: Carta[] = righe
  .trim()
  .split('\n')
  .map((r) => {
    const [parola, resto] = r.split(':');
    return { parola: parola.trim(), vietate: resto.split(',').map((x) => x.trim()) };
  });
