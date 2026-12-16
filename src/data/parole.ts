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
    ],
  },
];
