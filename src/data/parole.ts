// Parole per l'Impostore. Ogni voce è una coppia [parola, parola simile]:
// la parola simile serve alla variante "Undercover", dove l'impostore riceve
// una parola vicina e non sa di essere l'impostore.
// Per aggiungere parole basta aggiungere coppie qui sotto.

export type Categoria = { id: string; nome: string; coppie: [string, string][] };

export const categorie: Categoria[] = [
  {
    id: 'cibo',
    nome: 'Cibo',
    coppie: [
      ['Pizza', 'Piadina'], ['Lasagne', 'Cannelloni'], ['Tiramisù', 'Zuppa inglese'], ['Gelato', 'Granita'],
      ['Sushi', 'Poke'], ['Hamburger', 'Hot dog'], ['Cornetto', 'Bombolone'], ['Risotto', 'Paella'],
      ['Carbonara', 'Amatriciana'], ['Polenta', 'Purè'], ['Nutella', 'Marmellata'], ['Popcorn', 'Patatine'],
      ['Tortellini', 'Ravioli'], ['Panettone', 'Pandoro'], ['Arancino', 'Supplì'], ['Cioccolata calda', 'Cappuccino'],
      ['Frittata', 'Uovo sodo'], ['Kebab', 'Gyros'], ['Mozzarella', 'Burrata'], ['Pesto', 'Ragù'],
      ['Tortellini in brodo', 'Passatelli'], ['Crescia', 'Crescione'], ['Cotoletta', 'Polpette'], ['Parmigiano', 'Pecorino'], ['Focaccia', 'Pizza bianca'], ['Insalata', 'Minestrone'], ['Croissant', 'Brioche'], ['Patatine fritte', 'Crocchette'], ['Prosciutto', 'Salame'], ['Yogurt', 'Budino'], ['Biscotti', 'Fette biscottate'],
    ],
  },
  {
    id: 'animali',
    nome: 'Animali',
    coppie: [
      ['Leone', 'Tigre'], ['Delfino', 'Squalo'], ['Gatto', 'Volpe'], ['Pinguino', 'Gabbiano'],
      ['Elefante', 'Ippopotamo'], ['Giraffa', 'Zebra'], ['Coccodrillo', 'Lucertola'], ['Ape', 'Vespa'],
      ['Gufo', 'Pipistrello'], ['Cavallo', 'Asino'], ['Lumaca', 'Tartaruga'], ['Polpo', 'Medusa'],
      ['Canguro', 'Koala'], ['Scimmia', 'Gorilla'], ['Pecora', 'Capra'], ['Formica', 'Ragno'],
      ['Orso polare', 'Foca'], ['Pappagallo', 'Pavone'], ['Criceto', 'Coniglio'], ['Balena', 'Orca'],
      ['Lupo', 'Cane'], ['Aquila', 'Falco'], ['Barracuda', 'Murena'], ['Mucca', 'Bufala'], ['Gallina', 'Anatra'], ['Riccio', 'Porcospino'], ['Scoiattolo', 'Topo'], ['Fenicottero', 'Cicogna'], ['Rana', 'Rospo'], ['Serpente', 'Verme'], ['Granchio', 'Aragosta'],
    ],
  },
  {
    id: 'luoghi',
    nome: 'Luoghi',
    coppie: [
      ['Spiaggia', 'Piscina'], ['Ospedale', 'Farmacia'], ['Scuola', 'Università'], ['Aeroporto', 'Stazione'],
      ['Cinema', 'Teatro'], ['Supermercato', 'Mercato'], ['Biblioteca', 'Libreria'], ['Palestra', 'Stadio'],
      ['Museo', 'Chiesa'], ['Discoteca', 'Pub'], ['Zoo', 'Acquario'], ['Campeggio', 'Rifugio'],
      ['Ristorante', 'Mensa'], ['Parrucchiere', 'Estetista'], ['Banca', 'Posta'], ['Castello', 'Palazzo'],
      ['Luna park', 'Circo'], ['Montagna', 'Collina'], ['Ascensore', 'Scala mobile'], ['Hotel', 'Ostello'],
      ['Spiaggia libera', 'Stabilimento balneare'], ['Gelateria', 'Pasticceria'], ['Archivio', 'Ufficio'], ['Faro', 'Porto'], ['Parco giochi', 'Giardino'], ['Cimitero', 'Cappella'], ['Autogrill', 'Benzinaio'], ['Carcere', 'Caserma'], ['Fattoria', 'Agriturismo'], ['Grotta', 'Miniera'], ['Isola deserta', 'Atollo'],
    ],
  },
  {
    id: 'casa',
    nome: 'Oggetti di casa',
    coppie: [
      ['Frigorifero', 'Congelatore'], ['Divano', 'Poltrona'], ['Forchetta', 'Cucchiaio'], ['Lavatrice', 'Lavastoviglie'],
      ['Spazzolino', 'Pettine'], ['Cuscino', 'Coperta'], ['Ombrello', 'Impermeabile'], ['Specchio', 'Finestra'],
      ['Phon', 'Piastra'], ['Candela', 'Torcia'], ['Forbici', 'Coltello'], ['Telecomando', 'Joystick'],
      ['Scopa', 'Aspirapolvere'], ['Tazza', 'Bicchiere'], ['Sveglia', 'Orologio'], ['Pentola', 'Padella'],
      ['Ciabatte', 'Calzini'], ['Tappeto', 'Zerbino'], ['Lampadina', 'Abat-jour'], ['Mattarello', 'Colino'],
      ['Lavandino', 'Vasca da bagno'], ['Ferro da stiro', 'Asse da stiro'], ['Tostapane', 'Microonde'], ['Persiana', 'Tenda'], ['Armadio', 'Cassettiera'], ['Lampadario', 'Applique'], ['Termosifone', 'Stufa'], ['Spugna', 'Strofinaccio'], ['Appendiabiti', 'Attaccapanni'], ['Comodino', 'Scrivania'], ['Caffettiera', 'Teiera'],
    ],
  },
  {
    id: 'mestieri',
    nome: 'Mestieri',
    coppie: [
      ['Medico', 'Infermiere'], ['Pompiere', 'Poliziotto'], ['Cuoco', 'Pizzaiolo'], ['Maestro', 'Professore'],
      ['Pilota', 'Hostess'], ['Idraulico', 'Elettricista'], ['Dentista', 'Oculista'], ['Barista', 'Cameriere'],
      ['Giornalista', 'Scrittore'], ['Fotografo', 'Pittore'], ['Contadino', 'Giardiniere'], ['Muratore', 'Architetto'],
      ['Avvocato', 'Giudice'], ['Astronauta', 'Scienziato'], ['Postino', 'Corriere'], ['Panettiere', 'Pasticcere'],
      ['Veterinario', 'Allevatore'], ['Calciatore', 'Allenatore'], ['Mago', 'Clown'], ['Sarto', 'Stilista'],
      ['Bagnino', 'Istruttore di nuoto'], ['Macellaio', 'Pescivendolo'], ['Farmacista', 'Erborista'], ['Tassista', 'Autista di autobus'], ['Meccanico', 'Gommista'], ['Parrucchiere', 'Barbiere'], ['Vigile del fuoco', 'Guardia forestale'], ['Attore', 'Regista'], ['Cantante', 'Ballerino'], ['Cassiere', 'Commesso'], ['Ingegnere', 'Geometra'],
    ],
  },
  {
    id: 'sport',
    nome: 'Sport e giochi',
    coppie: [
      ['Calcio', 'Rugby'], ['Tennis', 'Ping pong'], ['Pallavolo', 'Basket'], ['Nuoto', 'Pallanuoto'],
      ['Sci', 'Snowboard'], ['Scacchi', 'Dama'], ['Ciclismo', 'Motocross'], ['Boxe', 'Karate'],
      ['Golf', 'Minigolf'], ['Surf', 'Windsurf'], ['Bowling', 'Biliardo'], ['Freccette', 'Tiro con l\'arco'],
      ['Corsa', 'Maratona'], ['Pattinaggio', 'Skateboard'], ['Tombola', 'Bingo'], ['Monopoli', 'Risiko'],
      ['Nascondino', 'Acchiapparella'], ['Carte', 'Poker'], ['Yoga', 'Pilates'], ['Arrampicata', 'Trekking'],
      ['Sci di fondo', 'Biathlon'], ['Equitazione', 'Polo'], ['Canottaggio', 'Kayak'], ['Formula 1', 'Rally'], ['Hockey', 'Curling'], ['Scherma', 'Judo'], ['Badminton', 'Squash'], ['Paracadutismo', 'Parapendio'], ['Briscola', 'Scopa'], ['Sudoku', 'Cruciverba'], ['Calcio balilla', 'Air hockey'],
    ],
  },
  {
    id: 'trasporti',
    nome: 'Mezzi di trasporto',
    coppie: [
      ['Autobus', 'Tram'], ['Treno', 'Metropolitana'], ['Aereo', 'Elicottero'], ['Bicicletta', 'Monopattino'],
      ['Nave', 'Traghetto'], ['Moto', 'Motorino'], ['Taxi', 'Limousine'], ['Canoa', 'Gommone'],
      ['Camion', 'Furgone'], ['Mongolfiera', 'Dirigibile'], ['Funivia', 'Seggiovia'], ['Razzo', 'Navicella'],
      ['Ambulanza', 'Autopompa'], ['Trattore', 'Ruspa'], ['Gondola', 'Barca a remi'], ['Slitta', 'Bob'],
      ['Monopattino elettrico', 'Hoverboard'], ['Tandem', 'Risciò'], ['Pullman', 'Navetta'], ['Sottomarino', 'Batiscafo'], ['Jet ski', 'Motoscafo'], ['Carrozza', 'Calesse'], ['Deltaplano', 'Aliante'], ['Camper', 'Roulotte'], ['Teleferica', 'Cremagliera'], ['Treno a vapore', 'Freccia rossa'], ['Pattini', 'Skateboard'], ['Kart', 'Macchinina a pedali'], ['Ape Piaggio', 'Vespa'], ['Pedalò', 'Barca a vela'],
    ],
  },
  {
    id: 'natura',
    nome: 'Natura e tempo',
    coppie: [
      ['Vulcano', 'Montagna'], ['Neve', 'Grandine'], ['Arcobaleno', 'Tramonto'], ['Fulmine', 'Tuono'],
      ['Deserto', 'Savana'], ['Cascata', 'Fiume'], ['Lago', 'Mare'], ['Foresta', 'Giungla'],
      ['Isola', 'Penisola'], ['Ghiacciaio', 'Iceberg'], ['Nebbia', 'Nuvola'], ['Girasole', 'Margherita'],
      ['Quercia', 'Pino'], ['Luna', 'Sole'], ['Stella cadente', 'Cometa'], ['Terremoto', 'Tsunami'],
      ['Bosco', 'Pineta'], ['Duna', 'Scogliera'], ['Valanga', 'Frana'], ['Rugiada', 'Brina'], ['Tornado', 'Uragano'], ['Fungo', 'Muschio'], ['Ape', 'Farfalla'], ['Pianeta', 'Stella'], ['Eclissi', 'Aurora boreale'], ['Palude', 'Stagno'], ['Cactus', 'Aloe'], ['Corallo', 'Conchiglia'], ['Primavera', 'Autunno'], ['Rosa', 'Tulipano'],
    ],
  },
  {
    id: 'feste',
    nome: 'Feste e vacanze',
    coppie: [
      ['Natale', 'Capodanno'], ['Carnevale', 'Halloween'], ['Matrimonio', 'Battesimo'], ['Compleanno', 'Anniversario'],
      ['Pasqua', 'Pasquetta'], ['Ferragosto', 'Notte bianca'], ['Crociera', 'Gita in barca'], ['Addio al celibato', 'Festa di laurea'],
      ['Albero di Natale', 'Presepe'], ['Fuochi d\'artificio', 'Petardi'], ['Valigia', 'Zaino'], ['Abbronzatura', 'Scottatura'],
      ['Torta', 'Pasticcini'], ['Regalo', 'Biglietto d\'auguri'], ['Sagra', 'Fiera'], ['Karaoke', 'Concerto'],
      ['Cenone', 'Pranzo di Natale'], ['Tombolata', 'Gioco dell\'oca'], ['Uovo di Pasqua', 'Colomba'], ['Panettone', 'Torrone'], ['Calza della Befana', 'Carbone dolce'], ['Gita al mare', 'Gita in montagna'], ['Pigiama party', 'Festa a sorpresa'], ['Brindisi', 'Spumante'], ['Coriandoli', 'Stelle filanti'], ['Lanterna di carta', 'Lucine di Natale'], ['Prima comunione', 'Cresima'], ['Laurea', 'Diploma'], ['Viaggio di nozze', 'Weekend romantico'], ['Ombrellone', 'Sdraio'],
    ],
  },
  {
    id: 'scuola',
    nome: 'Scuola',
    coppie: [
      ['Lavagna', 'LIM'], ['Zaino', 'Astuccio'], ['Interrogazione', 'Verifica'], ['Ricreazione', 'Mensa'],
      ['Preside', 'Bidello'], ['Pagella', 'Registro'], ['Gita', 'Uscita didattica'], ['Compiti', 'Ripasso'],
      ['Matematica', 'Fisica'], ['Storia', 'Geografia'], ['Penna', 'Matita'], ['Gomma', 'Bianchetto'],
      ['Diario', 'Quaderno'], ['Palestra', 'Laboratorio'], ['Esame', 'Maturità'], ['Campanella', 'Appello'],
      ['Professore', 'Supplente'], ['Banco', 'Cattedra'], ['Lezione', 'Spiegazione'], ['Righello', 'Squadra'], ['Calcolatrice', 'Tabelline'], ['Dettato', 'Tema'], ['Assemblea', 'Collegio docenti'], ['Primo giorno', 'Ultimo giorno'], ['Bocciatura', 'Debito'], ['Merenda', 'Panino'], ['Libro di testo', 'Vocabolario'], ['Ricerca', 'Cartellone'], ['Coding', 'Robotica'], ['Settimana bianca', 'Campo scuola'],
    ],
  },
  {
    id: 'musica',
    nome: 'Musica',
    coppie: [
      ['Chitarra', 'Basso'], ['Pianoforte', 'Organo'], ['Violino', 'Violoncello'], ['Batteria', 'Tamburo'],
      ['Concerto', 'Festival'], ['Rap', 'Trap'], ['Opera', 'Musical'], ['Coro', 'Orchestra'],
      ['Tromba', 'Sassofono'], ['Flauto', 'Clarinetto'], ['Cuffie', 'Casse'], ['Vinile', 'Cassetta'],
      ['Ritornello', 'Strofa'], ['Microfono', 'Amplificatore'], ['Discoteca', 'Sala prove'], ['Ninna nanna', 'Serenata'],
      ['Sanremo', 'Eurovision'], ['Cantautore', 'Rapper'], ['Playlist', 'Album'], ['Radio', 'Podcast'], ['Arpa', 'Lira'], ['Fisarmonica', 'Armonica'], ['Ukulele', 'Mandolino'], ['Metronomo', 'Diapason'], ['Spartito', 'Testo'], ['Rock', 'Metal'], ['Jazz', 'Blues'], ['Liscio', 'Valzer'], ['Banda del paese', 'Fanfara'], ['Karaoke', 'Talent show'],
    ],
  },
  {
    id: 'vestiti',
    nome: 'Vestiti',
    coppie: [
      ['Maglione', 'Felpa'], ['Jeans', 'Pantaloni della tuta'], ['Cappotto', 'Piumino'], ['Sciarpa', 'Cravatta'],
      ['Scarpe da ginnastica', 'Stivali'], ['Infradito', 'Sandali'], ['Cappello', 'Berretto'], ['Guanti', 'Muffole'],
      ['Gonna', 'Vestito'], ['Pigiama', 'Accappatoio'], ['Costume', 'Bikini'], ['Cintura', 'Bretelle'],
      ['Occhiali da sole', 'Occhiali da vista'], ['Calzini', 'Collant'], ['Camicia', 'Polo'], ['Grembiule', 'Tuta da lavoro'],
      ['Canottiera', 'Maglietta'], ['Cardigan', 'Gilet'], ['Smoking', 'Abito da sera'], ['Pantaloncini', 'Bermuda'], ['Ciabatte', 'Pantofole'], ['Mocassini', 'Ballerine'], ['Zaino', 'Marsupio'], ['Orecchini', 'Collana'], ['Orologio', 'Braccialetto'], ['Impermeabile', 'Kway'], ['Tuta da sci', 'Giacca a vento'], ['Papillon', 'Foulard'], ['Tacchi', 'Zeppe'], ['Calzamaglia', 'Leggings'],
    ],
  },
];
