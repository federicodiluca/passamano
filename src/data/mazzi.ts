// Mazzi di parole per "Chi sono?". Riusa le categorie dell'Impostore e aggiunge mazzi propri.
import { categorie } from './parole';

export type Mazzo = { id: string; nome: string; parole: string[] };

const daImpostore: Mazzo[] = categorie.map((c) => ({
  id: c.id,
  nome: c.nome,
  parole: [...new Set(c.coppie.flat())],
}));

const personaggi: Mazzo = {
  id: 'personaggi',
  nome: 'Fiabe e leggende',
  parole: [
    'Cappuccetto Rosso', 'Pinocchio', 'Biancaneve', 'Cenerentola', 'Peter Pan', 'Babbo Natale', 'La Befana',
    'Il lupo cattivo', 'Robin Hood', 'Re Artù', 'Mago Merlino', 'Dracula', 'Frankenstein', 'Sherlock Holmes',
    'Ulisse', 'Ercole', 'Alice', 'Aladino', 'Il genio della lampada', 'Il Gatto con gli stivali', 'Hansel e Gretel',
    'Pollicino', 'Raperonzolo', 'La Bella Addormentata', 'Il brutto anatroccolo', 'Il pifferaio magico',
    'Don Chisciotte', 'Tarzan', 'Romeo', 'Giulietta', 'La Sirenetta', 'Geppetto', 'Il Grillo Parlante',
    'Mangiafuoco', 'La fata turchina', 'Il principe azzurro', 'La strega cattiva', 'Il drago', 'Il fantasma',
    'La mummia', 'Il vampiro', 'Lo zombie', 'Il pirata', 'Il cavaliere', 'La regina', 'Il giullare',
  ],
};

const storici: Mazzo = {
  id: 'storici',
  nome: 'Personaggi storici',
  parole: [
    'Leonardo da Vinci', 'Cristoforo Colombo', 'Napoleone', 'Cleopatra', 'Giulio Cesare', 'Garibaldi',
    'Marco Polo', 'Dante Alighieri', 'Galileo Galilei', 'Michelangelo', 'Mozart', 'Beethoven', 'Einstein',
    'Marie Curie', 'Gandhi', 'Abramo Lincoln', 'Giovanna d\'Arco', 'Carlo Magno', 'Nerone', 'Annibale',
    'Socrate', 'Archimede', 'Shakespeare', 'Van Gogh', 'Picasso', 'Charlie Chaplin', 'Neil Armstrong',
    'Gioacchino Rossini', 'Raffaello', 'Giuseppe Verdi', 'San Francesco', 'Re Sole', 'Maria Antonietta',
  ],
};

const azioni: Mazzo = {
  id: 'azioni',
  nome: 'Azioni da mimare',
  parole: [
    'Lavarsi i denti', 'Fare la pizza', 'Guidare un autobus', 'Andare a cavallo', 'Pescare', 'Suonare la chitarra',
    'Fare surf', 'Cambiare un pannolino', 'Scattare un selfie', 'Stendere i panni', 'Fare yoga', 'Dirigere un\'orchestra',
    'Sciare', 'Remare', 'Fare la valigia', 'Scalare una montagna', 'Truccarsi', 'Fare un tuffo', 'Giocare a bowling',
    'Mungere una mucca', 'Cucire', 'Imbiancare una parete', 'Fare il karaoke', 'Ballare il tango', 'Tirare con l\'arco',
    'Montare un mobile', 'Fare la spesa', 'Portare a spasso il cane', 'Prendere il sole', 'Fare snowboard',
  ],
};

/** Icona per ogni mazzo o categoria (stessi id dell'Impostore). */
export const ICONE: Record<string, string> = {
  personaggi: 'corona', storici: 'clessidra', azioni: 'maschera2', cibo: 'forchetta', animali: 'zampa', luoghi: 'pin',
  casa: 'casa', mestieri: 'valigetta', sport: 'palla', trasporti: 'bus', natura: 'foglia', feste: 'regalo',
  scuola: 'libro', musica: 'onda', vestiti: 'stella', film: 'occhio', dolci: 'scintilla', bevande: 'ampolla',
  frutta: 'foglia', mare: 'nave', montagna: 'impronta', ufficio: 'valigetta', tecnologia: 'atomo', giochi: 'dado', marche: 'pin',
};

export const mazzi: Mazzo[] = [personaggi, storici, azioni, ...daImpostore];
