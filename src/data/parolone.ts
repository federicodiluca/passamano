// Carte di "Parolone": parole italiane rare con la loro definizione vera (riassunta con parole nostre).
// Formato: "Parola: definizione". Chi aggiunge parole sue usa lo stesso formato.

const righe = (t: string) =>
  t
    .trim()
    .split('\n')
    .map((r) => r.trim())
    .filter(Boolean);

export const parole = righe(`
Abbacinare: abbagliare con una luce troppo forte; in senso figurato, ingannare.
Abbiosciarsi: accasciarsi, perdersi d'animo.
Acribia: scrupolo e rigore estremo nello studio di un testo.
Adusto: bruciato, inaridito dal sole.
Afrore: odore acre e pungente, come quello del sudore o del mosto che fermenta.
Agnizione: in un racconto o a teatro, il riconoscimento improvviso della vera identità di un personaggio.
Alare: ciascuno dei due sostegni di ferro su cui si appoggia la legna nel camino.
Alterco: litigio, discussione animata.
Ambage: giro di parole tortuoso; si usa soprattutto al plurale, come in "senza ambagi".
Ammennicolo: oggetto di poco conto, aggeggio; anche cavillo.
Apotropaico: che serve ad allontanare il malocchio e la sfortuna.
Arcolaio: attrezzo girevole su cui si mette la matassa per dipanarla.
Arzigogolo: ragionamento cavilloso e contorto.
Atarassia: stato di perfetta tranquillità dell'animo, senza turbamenti.
Attaccabottoni: persona che trattiene gli altri con chiacchiere lunghe e noiose.
Bacchio: lunga pertica per battere i rami e far cadere olive o noci.
Bagatella: cosa di poco conto, inezia.
Barbassoro: persona saccente che si dà arie da gran sapiente.
Baratro: abisso, voragine profonda.
Bazzecola: cosa da nulla, sciocchezza.
Becero: rozzo, volgare e maleducato.
Bellimbusto: giovanotto vanitoso, tutto preso dalla propria eleganza.
Bighellonare: andare in giro senza meta, perdendo tempo.
Bigoncia: recipiente di legno a doghe usato per trasportare l'uva durante la vendemmia.
Bislacco: strambo, stravagante.
Bolso: detto di cavallo, che respira a fatica; in generale fiacco, senza energia.
Borborigmo: brontolio della pancia dovuto ai gas intestinali.
Brumaio: secondo mese del calendario della Rivoluzione francese, tra ottobre e novembre.
Buggerare: imbrogliare, fregare.
Burbanza: arroganza ostentata, boria.
Cachinno: risata fragorosa e sguaiata.
Cagnara: chiasso, baccano di gente che litiga o scherza.
Caligine: nebbia fitta o fumo che offusca l'aria.
Callifugo: preparato per eliminare i calli.
Camerlengo: cardinale che amministra i beni della Santa Sede, soprattutto quando manca il papa.
Capestro: corda con il nodo scorsoio per impiccare; anche fune per legare gli animali per il collo.
Caracollare: muoversi saltellando, a balzi irregolari.
A catafascio: in disordine, alla rinfusa, tutto all'aria.
Cavedio: piccolo cortile interno di un palazzo che dà aria e luce a scale e bagni.
Cerusico: chirurgo, soprattutto quello di una volta, poco istruito.
Ciancia: chiacchiera vana, discorso senza importanza.
Cicisbeo: nel Settecento, il cavaliere che accompagnava e serviva una dama sposata.
Cimasa: cornice che corona la parte alta di un mobile, di una porta o di un muro.
Cincischiare: perdere tempo in cose da nulla; anche tagliuzzare male.
Codazzo: seguito di persone che va dietro a qualcuno.
Concione: discorso lungo e solenne, spesso noioso.
Coreuta: componente del coro nel teatro greco antico.
Cornamusa: strumento a fiato con un otre di pelle, simile alla zampogna.
Crapula: abbuffata, eccesso nel mangiare e nel bere.
Dabbenaggine: ingenuità eccessiva, credulità.
Darsena: parte interna e riparata di un porto dove stanno le barche.
Dileggio: scherno, presa in giro offensiva.
Discettare: discutere a lungo e con pignoleria.
Ditirambo: componimento poetico di tono entusiasta, in origine in onore di Dioniso.
Efelide: lentiggine.
Elzeviro: articolo letterario in apertura della terza pagina di un quotidiano.
Endiadi: figura retorica che esprime un solo concetto con due parole coordinate.
Epigono: seguace e imitatore di un grande maestro.
Esiziale: rovinoso, che porta alla distruzione.
Facezia: battuta spiritosa, motto arguto.
Facinoroso: violento, pronto a fare disordini.
Falpalà: balza increspata che orna l'orlo di una veste o di una tenda.
Fanfaluca: frottola, fandonia.
Farraginoso: confuso, complicato e disordinato.
Fellone: traditore, sleale.
Fiocina: arpione con più punte usato per pescare.
Fomite: ciò che alimenta o provoca qualcosa di negativo, come in "un fomite di discordia".
Funambolo: equilibrista che cammina sulla fune.
Gabbano: ampio soprabito da lavoro con cappuccio, usato da contadini e pastori.
Gaglioffo: buono a nulla, furfante.
Galoppino: chi fa commissioni e piccoli servizi per conto di altri.
Garbuglio: groviglio, faccenda intricata.
Gattabuia: prigione, detto per scherzo.
Gerla: grande cesto a forma di cono che si porta sulle spalle.
Ghiribizzo: capriccio, idea strana che salta in testa.
Gnomone: asta della meridiana che proietta l'ombra per segnare l'ora.
Gomena: grossa fune usata per ormeggiare le navi.
Gozzoviglia: baldoria con grandi mangiate e bevute.
Gramaglie: abiti da lutto.
Grinfia: artiglio; al plurale, le mani di chi vuole impadronirsi di qualcosa.
Guazzabuglio: mescolanza confusa di cose diverse.
Iattura: disgrazia, sventura.
Idiosincrasia: avversione istintiva verso qualcosa o qualcuno.
Ignavo: pigro, privo di volontà e di coraggio.
Imberbe: senza barba; per estensione, giovane e inesperto.
Incunabolo: libro stampato nei primi decenni della stampa, prima del 1501.
Infingardo: pigro, che evita la fatica.
Lapalissiano: così evidente da essere ovvio.
Lazzarone: fannullone, mascalzone.
Lemure: nella mitologia romana, spirito di un morto; anche una proscimmia del Madagascar.
Lestofante: imbroglione, truffatore.
Lezioso: affettato, pieno di vezzi e smancerie.
Lucignolo: lo stoppino della candela o della lampada a olio.
Madia: mobile da cucina in cui si impasta e si conserva il pane.
Malia: incantesimo; fascino irresistibile.
Malmostoso: scontroso, di malumore.
Malloppo: involto, fagotto; il bottino di un furto.
Manigoldo: mascalzone; anticamente, il boia.
Menagramo: iettatore, persona che porta sfortuna.
Mentecatto: stolto, privo di senno.
Mezzadro: contadino che coltiva il podere dividendo i prodotti a metà con il proprietario.
Moccolo: mozzicone di candela; in senso figurato, imprecazione.
Monile: gioiello, collana.
Nepente: bevanda magica che faceva dimenticare il dolore; anche una pianta carnivora.
Nocchiero: chi guida un'imbarcazione, timoniere.
Nottivago: che va in giro di notte.
Nugolo: grande quantità, folla fitta, come in "un nugolo di mosche".
Obnubilare: offuscare, annebbiare la mente.
Orpello: lega di rame che imita l'oro; ornamento vistoso e di poco valore.
Palinodia: ritrattazione di quello che si era detto o scritto.
Panegirico: discorso di lode, elogio sperticato.
Pastoia: fune che lega le zampe degli animali al pascolo; in senso figurato, impedimento.
Pattume: spazzatura, immondizia.
Peculato: reato del pubblico ufficiale che si appropria di denaro pubblico.
Piaggeria: adulazione servile.
Pigolio: il verso dei pulcini.
Pleonastico: superfluo, ridondante.
Polena: figura scolpita sulla prua delle antiche navi.
Prebenda: rendita legata a un incarico ecclesiastico; guadagno ottenuto senza fatica.
Prosopopea: figura retorica che fa parlare cose o persone assenti; anche boria, sussiego.
Pusillanime: vigliacco, di animo debole.
Querimonia: lamentela insistente e noiosa.
Quisquilia: cosa di nessuna importanza, inezia.
Rabberciare: aggiustare alla meglio, rattoppare.
Raffazzonare: mettere insieme in fretta e male.
Ramazza: scopa di rami secchi, scopa grossolana.
Ribobolo: modo di dire popolare e arguto, tipico del toscano.
Rigattiere: chi compra e rivende oggetti usati.
Sbafare: mangiare a spese degli altri.
Scafandro: tuta stagna con casco dei palombari.
Scherano: sgherro, sicario.
Sciabordare: agitare un liquido in un recipiente; detto delle onde, sbattere con rumore.
Sciamannato: trasandato, sciatto nel vestire.
Scilinguagnolo: parlantina, come in "sciogliere lo scilinguagnolo".
Sicofante: delatore, spia calunniatrice.
Sinecura: incarico ben pagato che non richiede fatica.
Sinestesia: figura retorica che accosta sensazioni di sensi diversi, come in "una voce calda".
Sodale: compagno, amico fidato.
In sollucchero: in uno stato di gioia e di compiacimento.
Spocchia: boria, superbia.
Stamberga: abitazione misera e cadente.
Stantuffo: pistone che scorre dentro un cilindro.
Stentoreo: detto di voce, potentissima.
Stolido: stupido, ottuso.
Strapuntino: sedile ribaltabile che si trova in treni, auto o teatri.
Struscio: passeggiata lenta lungo il corso per farsi vedere.
Tafferuglio: rissa, zuffa confusa tra più persone.
Tapino: misero, infelice.
Tergere: asciugare, pulire.
Tetragono: saldo, irremovibile, come in "tetragono ai colpi della sorte".
Tonsura: rasatura dei capelli sulla sommità del capo dei religiosi.
Torpedone: grande autobus da turismo, parola d'altri tempi.
Tracotanza: arroganza, prepotenza.
Traccheggiare: prendere tempo, temporeggiare.
Tremebondo: tremante per la paura.
Trogolo: vasca in cui mangiano i maiali.
Turibolo: incensiere appeso a catenelle, usato nelle funzioni religiose.
Uggia: noia, fastidio; tempo grigio che mette malinconia.
Usbergo: armatura che proteggeva il busto, cotta di maglia.
Uzzolo: voglia capricciosa, desiderio improvviso.
Vaniloquio: discorso vuoto e inconcludente.
Vanesio: vanitoso.
Verecondia: pudore, modestia.
Vespasiano: orinatoio pubblico.
Vetusto: antico, vecchissimo.
Zacchera: schizzo di fango sui vestiti.
Zibaldone: raccolta disordinata di appunti e scritti diversi.
Zimarra: ampia veste lunga, da camera o da prete.
Zirlo: il verso del tordo; anche il richiamo usato dai cacciatori.
Zufolo: piccolo flauto rustico.
Zuzzurellone: adulto che si comporta come un ragazzino.
`);

/** Divide "Parola: definizione". */
export function dividi(carta: string): { parola: string; definizione: string } {
  const i = carta.indexOf(':');
  if (i < 0) return { parola: carta.trim(), definizione: '' };
  return { parola: carta.slice(0, i).trim(), definizione: carta.slice(i + 1).trim() };
}
