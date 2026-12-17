// Luoghi per La spia: ognuno ha i suoi ruoli. Chi non è la spia riceve luogo e ruolo.

export type Luogo = { nome: string; ruoli: string[] };

const righe = `
Ospedale: Chirurgo, Infermiera, Paziente, Visitatore, Addetto alle pulizie, Anestesista
Aereo: Pilota, Hostess, Passeggero in prima classe, Bambino che piange, Steward, Passeggero con la paura di volare
Spiaggia: Bagnino, Venditore di cocco, Turista scottato, Bambino con il secchiello, Gestore del bar, Surfista
Scuola: Preside, Professore, Studente, Bidello, Supplente, Genitore
Ristorante: Chef, Cameriere, Cliente difficile, Lavapiatti, Critico gastronomico, Sommelier
Supermercato: Cassiera, Cliente, Magazziniere, Guardia, Addetto alla salumeria, Bambino perso
Nave da crociera: Capitano, Animatore, Turista, Cuoco, Mozzo, Cantante del piano bar
Banca: Direttore, Cassiere, Cliente, Guardia giurata, Rapinatore pentito, Consulente
Circo: Clown, Domatore, Acrobata, Spettatore, Mago, Venditore di zucchero filato
Stazione spaziale: Comandante, Ingegnere, Scienziato, Turista spaziale, Medico, Pilota
Treno notturno: Controllore, Passeggero, Macchinista, Addetto al vagone ristorante, Studente in Erasmus, Viaggiatore senza biglietto
Cinema: Proiezionista, Spettatore, Venditore di popcorn, Coppia al primo appuntamento, Critico, Maschera
Matrimonio: Sposa, Sposo, Prete, Fotografo, Suocera, Invitato imbucato
Discoteca: DJ, Buttafuori, Barista, Ballerino, Festeggiato, Chi è venuto per accompagnare
Castello medievale: Re, Regina, Cavaliere, Giullare, Cuoco, Prigioniero
Commissariato: Commissario, Agente, Sospettato, Avvocato, Testimone, Giornalista
Palestra: Personal trainer, Culturista, Principiante, Receptionist, Istruttore di spinning, Signora che chiacchiera
Zoo: Guardiano, Veterinario, Visitatore, Venditore di gelati, Fotografo, Bambino in gita
Museo: Guida, Custode, Turista, Restauratrice, Ladro di quadri, Studente annoiato
Teatro: Attore, Regista, Suggeritore, Spettatore, Costumista, Tecnico delle luci
Campeggio: Campeggiatore, Gestore, Bambino scout, Turista tedesco, Cuoco del barbecue, Chi ha dimenticato la tenda
Parrucchiere: Parrucchiera, Cliente, Apprendista, Signora abituale, Sposa del giorno dopo, Chi aspetta il turno
Pista da sci: Maestro di sci, Principiante, Gestore della baita, Snowboarder, Addetto alla seggiovia, Soccorritore
Ufficio postale: Impiegato, Pensionato in fila, Postino, Chi deve spedire un pacco, Direttore, Chi ha sbagliato fila
Sottomarino: Capitano, Sonarista, Cuoco, Marinaio, Ingegnere, Medico di bordo
Fattoria: Contadino, Veterinario, Mungitore, Bambino in gita, Trattorista, Venditore al mercato
Matrimonio in spiaggia: Sposa, Sposo, Testimone, Bagnino, Cameriere, Invitato scottato
Festa di compleanno per bambini: Festeggiato, Animatore, Mamma organizzatrice, Clown, Bambino che piange, Papà con la telecamera
Stadio: Calciatore, Arbitro, Tifoso, Allenatore, Venditore di panini, Giornalista
Sagra di paese: Cuoco della porchetta, Volontario, Turista, Banda del paese, Sindaco, Chi vince alla pesca
`;

export const luoghi: Luogo[] = righe
  .trim()
  .split('\n')
  .map((r) => {
    const [nome, ruoli] = r.split(':');
    return { nome: nome.trim(), ruoli: ruoli.split(',').map((x) => x.trim()) };
  });
