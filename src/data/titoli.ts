// Carte di "Titoli di giornale": un soggetto, un'azione e (se vuoi) un complemento fanno un titolo da prima pagina.
// Soggetti al singolare, azioni alla terza persona singolare, complementi invariabili. Tutto scritto da zero.

const righe = (t: string) =>
  t
    .trim()
    .split('\n')
    .map((r) => r.trim())
    .filter(Boolean);

export const testate = ['La Gazzetta del Divano', "L'Eco del Pianerottolo", 'Il Corriere della Sagra', 'La Voce del Bar Sport', 'Il Quotidiano del Cortile', 'Notizie dal Pollaio', 'La Tribuna del Tinello', 'Il Bollettino del Condominio'];

export const rubriche = ['Cronaca', 'Sport', 'Gossip', 'Esteri', 'Economia', 'Meteo', 'Cultura', 'Scienza', 'Motori', 'Cucina', 'Animali', 'Spettacoli'];

export const soggetti = righe(`
Un piccione
Una nonna di 93 anni
Il sindaco di un paese di 300 abitanti
Un criceto in fuga
Uno studente fuori corso
Il parroco
Un gruppo di pensionati
Una mucca
Un influencer
Il vicino del piano di sopra
Un orso bruno
Una suora in monopattino
Il bidello della scuola
Un gatto in sovrappeso
Un ladro pentito
Un astronauta in pensione
La squadra di calcio del paese
Un camionista
Un mago di paese
Un idraulico
Un fantasma
Un alieno
Una zanzara gigante
Il barista sotto casa
La maestra di terza elementare
Il professore di matematica
Un cinghiale
Un gabbiano
Un tassista
Un vigile urbano
Uno chef stellato
Un sommelier
Una cartomante
Un pescatore
Un cercatore di funghi
L'amministratore di condominio
Una sposa
Lo sposo
Il testimone di nozze
Un neonato
Un bambino di sei anni
Un adolescente annoiato
Un pensionato
La zia di Mario
Un cugino di terzo grado
La suocera
Un robot aspirapolvere
Un monopattino elettrico
Un drone
Una nave da crociera
Un pullman di turisti
Un trattore
Una mongolfiera
La Befana
Babbo Natale
Un elfo
Un dinosauro
Uno zombie
Un vampiro
Un supereroe
Un ninja
Un pirata
Un cowboy
Un vichingo
Un gladiatore
Una fata
Un unicorno
Un drago
Un panettone
Una lasagna
Una forma di parmigiano
Un tortellino gigante
Una piadina
Una pizza margherita
Un'anguria
Il wifi del comune
Una stampante
Un telecomando
Un frigorifero
Una lavatrice
Il semaforo della piazza
La campana della chiesa
Un nano da giardino
Un pupazzo di neve
La statua del paese
Il pesce rosso
Un pappagallo
Un barboncino
Una gallina
Un maiale
Una capra
Un'oca
Una pecora
Un asino
Una lumaca
Una talpa
Un riccio
Una volpe
Un orso polare
Un pinguino
Una giraffa
Un elefante
Un canguro
Uno squalo
Una medusa
Un polpo
Una balena
Un coccodrillo
Uno struzzo
Un fenicottero
Un gufo
Un'intera classe in gita
Un coro di alpini
Una banda musicale
Il comitato della sagra
Una squadra di bocce
Un gruppo di mamme
Il gruppo di ballo liscio
Un esercito di formiche
Un clown
Un mimo
Un prestigiatore
Un domatore di pulci
Un uomo delle caverne
Un robot da cucina
Il navigatore satellitare
Il cane del sindaco
Una tartaruga centenaria
Un gatto nero
Un postino
Un cameriere
Un bagnino
Una parrucchiera
Un dentista
Un benzinaio
`);

export const azioni = righe(`
conquista il Senato
vince il festival della canzone
chiede asilo politico in Svizzera
apre un'agenzia matrimoniale
si candida a sindaco
fonda una nuova religione
rapina una banca armato di banana
scala l'Everest in ciabatte
attraversa l'oceano in pedalò
batte il record mondiale di sonnellini
scrive un libro di ricette
va in pensione a 23 anni
vince alla lotteria e regala tutto ai piccioni
dichiara guerra al condominio accanto
occupa la scuola
proclama uno sciopero generale
viene arrestato per eccesso di simpatia
denuncia la suocera
scopre la cura per il lunedì
inventa il teletrasporto
parte per Marte
atterra sulla Luna
diventa famoso sui social
impara il cinese in una notte
mangia trecento arrosticini
si fidanza con un robot
litiga con il navigatore
resta chiuso in ascensore per una settimana
dirige l'orchestra
conduce il telegiornale
allena la Nazionale
viene nominato cavaliere
sfida a duello il vicino
organizza una festa in parrocchia
vince la gara di torte
scappa con la cassa della sagra
ruba la statua della piazza
sostituisce il sindaco per un giorno
viene scambiato per un divo del cinema
si laurea in ingegneria
apre una pizzeria
trova il tesoro dei pirati
inventa un nuovo gusto di gelato
si rifiuta di pagare il parcheggio
attraversa la città a nuoto
costruisce un razzo in garage
scopre un nuovo pianeta
prende la patente al trentesimo tentativo
esce dal letargo in anticipo
blocca il traffico per un selfie
fa crollare il ponte con un rutto
canta il gallo all'alba
balla il liscio in piazza
vince la maratona in retromarcia
fugge dallo zoo
chiede la mano della vicina
si iscrive a un sito di incontri
diventa milionario vendendo uova
fonda un partito
vince il premio Nobel
parla per la prima volta
smette di parlare per sempre
aggiusta il wifi
batte il computer a scacchi
mangia il panettone a Ferragosto
vende il Colosseo a un turista
compra la Torre di Pisa
rapisce la mascotte della squadra
si iscrive in palestra
va in palestra davvero
salta la fila alle poste
risponde al telefono fisso
accende il riscaldamento a luglio
compila la dichiarazione dei redditi in rima
sposa il suo grande amore
divorzia dopo tre ore
partecipa a un reality
vince un reality
viene eliminato da un reality
apre un canale di cucina
recensisce tutti i ristoranti del paese
chiede il risarcimento al meteo
fa causa alla luna piena
convoca una conferenza stampa
annuncia il ritiro
torna dal ritiro
scrive al Presidente della Repubblica
chiede scusa a tutta la nazione
sbaglia matrimonio
si presenta al funerale sbagliato
dà fuoco al barbecue del condominio
salva un gattino dall'albero
salva il paese dall'invasione di cavallette
viene rapito dagli alieni
rapisce un alieno
apre un museo dedicato a se stesso
si fa un tatuaggio in fronte
si rasa a zero
compra un'isola
vende la casa per un cammello
gira il mondo in monopattino
apre un bed and breakfast in cantina
scopre di essere un principe
eredita un castello
trova un dinosauro in giardino
coltiva una zucca da 300 chili
vince la sagra della polenta
inaugura una rotatoria
taglia il nastro del nuovo parcheggio
sbaglia il rigore decisivo
segna in rovesciata
viene espulso per proteste
arbitra la partita del secolo
entra nel libro dei record
chiama i pompieri per un ragno
ordina cento pizze a domicilio
si addormenta al volante del trattore
ottiene la cittadinanza onoraria
riceve le chiavi della città
viene bandito dal supermercato
blocca l'autostrada per una partita a carte
mette in fuga i ladri con una padella
viene eletto re del carnevale
dichiara l'indipendenza del condominio
trasforma il panettone in pandoro
`);

export const complementi = righe(`
durante la messa
in diretta televisiva
alla sagra della porchetta
a Ferragosto
la notte di Natale
davanti al sindaco
in mutande
senza un motivo
per amore
per una scommessa persa
con la complicità della nonna
sotto la pioggia
a bordo di un trattore
in sella a un monopattino
con un costume da pollo
con un megafono
in piena notte
all'alba
alle tre del mattino
a reti unificate
in un centro commerciale
al casello dell'autostrada
in fila alle poste
dal balcone di casa
sul tetto della chiesa
in un'assemblea di condominio
durante la finale dei Mondiali
al matrimonio della cugina
al funerale del pesce rosso
durante un temporale
con l'aiuto di un mago
in diretta sui social
senza autorizzazione
per la terza volta
per la prima volta in cinquant'anni
nel silenzio generale
tra gli applausi
tra le lacrime dei presenti
e nessuno se ne accorge
e il paese è in festa
e scoppia lo scandalo
e ora rischia la multa
e chiede un risarcimento
e diventa virale
e la suocera non approva
e il parroco benedice
e i vicini protestano
e il sindaco dichiara festa nazionale
e la Borsa crolla
e gli esperti sono divisi
e il condominio chiede le dimissioni
e la mamma lo viene a sapere dal telegiornale
nonostante il divieto
contro il parere dei medici
con il permesso dei genitori
con un'ora di ritardo
in anticipo di dieci anni
a sua insaputa
con il navigatore spento
in infradito
con il pigiama di flanella
dopo tre spritz
a stomaco vuoto
alla fine del pranzo di Natale
durante l'interrogazione
mentre tutti dormivano
in un paese di 12 abitanti
nel bagno di un autogrill
sul pullman della gita
in un rifugio di montagna
in spiaggia con l'ombrellone
in mezzo alla rotatoria
durante il cenone di Capodanno
dentro una lavatrice
e lancia una nuova moda
e la scienza non sa spiegarlo
e i carabinieri ridono
e l'Europa interviene
e il mondo trattiene il fiato
`);
