// Carte di "Completa la frase". Le frasi hanno uno spazio ___ da riempire con una carta risposta.
// Tutto scritto da zero. Il mazzo piccante è volgare e irriverente ma senza persone reali:
// chi vuole nomi veri li scrive sulle carte bianche.

const righe = (t: string) => t.trim().split('\n').map((r) => r.trim()).filter(Boolean);

export const frasi = righe(`
Il segreto della nonna per vivere fino a cent'anni: ___.
Stasera al telegiornale: «Arrestato uomo che girava con ___».
Il mio superpotere più inutile: ___.
Cosa non portare mai a un primo appuntamento: ___.
La nuova materia obbligatoria a scuola: ___.
Il vero motivo per cui sono in ritardo: ___.
Il nuovo gusto di gelato che nessuno ha chiesto: ___.
Il regalo di Natale peggiore di sempre: ___.
Tra mille anni gli archeologi troveranno nel mio garage ___.
L'app più scaricata del 2050: ___.
Il titolo della mia autobiografia: «Io e ___».
Per addormentarmi, al posto delle pecore, conto ___.
La regola numero uno del condominio: vietato ___.
Il nuovo reality: dieci concorrenti, un'isola deserta e ___.
La mia scusa per non andare in palestra: ___.
Cosa fa la Befana gli altri 364 giorni? ___.
Il nuovo sport olimpico: il lancio di ___.
Il piatto speciale della trattoria: ___ al forno.
La cosa più strana nel frigo di un single: ___.
Prima di morire voglio provare ___.
Il messaggio mandato per sbaglio al capo: «Mi manchi, ___».
Il segreto della felicità: ___.
In vacanza ho perso ___.
Recensione da una stella: «Tutto perfetto, tranne ___».
Il colloquio di lavoro è andato male per colpa di ___.
Cosa non deve mai mancare a una festa: ___.
La nuova moda dei ragazzi: ___.
I dinosauri si sono estinti per colpa di ___.
Il peggior nome per un cane: ___.
Il prof mi ha messo una nota per ___.
Il tema del mio matrimonio sarà ___.
Ho chiamato il pronto soccorso perché ___.
La nuova legge vieta ___ dopo le dieci di sera.
Il talento nascosto di mio zio: ___.
___: la causa di tutti i miei problemi.
Sul curriculum ho scritto che so gestire ___.
Durante il blackout la famiglia ha scoperto ___.
Da quando la nonna usa internet, ___.
Il mio ultimo acquisto online: ___.
___ è il motivo per cui non mi invitano più alle feste.
La password del mio wifi è «___».
A cena lo zio ha raccontato di ___.
La prima cosa che farei da invisibile: ___.
Il nuovo profumo di lusso sa di ___.
Babbo Natale quest'anno, al posto dei regali, porta ___.
Il mio animale guida è ___.
La gita scolastica è finita male per colpa di ___.
Il prossimo film di supereroi: «Capitan ___».
Ho chiesto un aumento e il capo mi ha dato ___.
Dopo la morte vorrei essere ricordato per ___.
`);

export const risposte = righe(`
Un piccione con un coltello
La nonna su TikTok
Il sugo della domenica
Un criceto depresso
Le ciabatte con i calzini
Trenta gatti
Il vicino del piano di sopra
Un bonifico sbagliato
La suocera
Un rutto molto lungo
Il karaoke delle tre di notte
Una piadina piena di Nutella
Il gruppo WhatsApp dei genitori
Una zanzara immortale
Un abbraccio non richiesto
Il bidet
Il mio ex
Una dieta a base di patatine
Un unicorno con l'ansia
Le infradito a dicembre
Un vocale di nove minuti
La pasta scotta
Un mutuo trentennale
Un fantasma timido
Il telecomando perso
La raccolta differenziata
Un sasso molto simpatico
Il pigiama di Natale
Dieci chili di parmigiano
Una festa a sorpresa fallita
Il latino
La lavatrice che balla
Un tatuaggio in cinese
Un piede nella pizza
Il wifi che non va
Un cinghiale in città
La tombola
Un elenco di buoni propositi
Una sagra della porchetta
L'ora legale
Un bambino che urla in aereo
La fila alle poste
Un manichino inquietante
Il dentista
Mille euro in monetine
Il giaccone della nonna
Il presepe vivente
Una pecora in ascensore
Il microonde che fa bip
Uno gnomo da giardino
Le tabelline
Il trapano della domenica mattina
Una pizza con l'ananas
Un mimo arrabbiato
Il cenone di Capodanno
La pagella di terza media
Un orso polare in vacanza
Un parcheggio libero
Le scarpe con le luci
Una cassetta degli attrezzi
Le meduse
Un lama che sputa
Una rana sulla tazza del water
La riunione che poteva essere una mail
Il mal di schiena
Un tostapane d'oro
Lo zio che parla di politica
Gli occhiali da sole di notte
Un gatto che ti giudica
Il ritornello che non esce dalla testa
Il caricabatterie sbagliato
Una pozzanghera profondissima
Il vicino che fa il barbecue
Il colpo della strega
Una giraffa in macchina
La sveglia alle cinque
Il gelato all'aglio
Un amico immaginario
La dichiarazione dei redditi
La zia che chiede quando ti sposi
Un'insalata triste
La carbonara con la panna
Un drone impazzito
I sandali con i calzini bianchi
Una bomboniera inutile
Una crociera in pedalò
Il discorso del testimone
Un pinguino imbucato
Un barattolo di Nutella vuoto
Un lunedì infinito
Un pollo di gomma
La batteria al 2%
Un compito in classe a sorpresa
La scatola di bottoni della nonna
Il pane di ieri
L'ultimo treno della notte
Un cuscino che russa
La tazza del capo
Una coda di quattro ore
Il papà con il marsupio
La piscina gonfiabile
Il clacson alle sei di mattina
La valigia che non si chiude
L'abbonamento in palestra mai usato
Il cugino che fa il DJ
Un caffè corretto alle nove di mattina
La riunione di condominio
Un panino con la frittata
Un costume da banana
Una capra in salotto
Il navigatore che ti odia
Un'ape in macchina
Il calzino spaiato
La nonna che guida
Un tuffo di pancia
Una sedia di plastica che si rompe
Un compleanno senza torta
Il professore di ginnastica
Un pacco che non arriva mai
La moka bruciata
Un pappagallo che dice parolacce
Lo scontrino lunghissimo
Un ombrello che si rovescia
La cena dai suoceri
Un'anguria intera
Il ballo di gruppo al matrimonio
Un cartello stradale rubato
Un ritardo del treno di tre ore
La foto della carta d'identità
Un criceto in fuga
Una zuppa misteriosa
La foto di gruppo con gli occhi chiusi
Un trolley con una ruota rotta
La mia playlist imbarazzante
Una dieta del pompelmo
Un influencer di uncinetto
`);

export const frasiPiccanti = righe(`
La vera ragione per cui il vicino urla di notte: ___.
Il mio fetish segreto: ___.
Cosa ho trovato nel comodino dei miei genitori? ___.
Il nuovo gusto di preservativo: ___.
Il titolo del film porno girato in ufficio: «___».
La frase peggiore da dire a letto: «___».
L'addio al celibato è finito con ___.
Al primo appuntamento ho tirato fuori ___ ed è scappato.
Il mio nome d'arte da spogliarellista: ___.
Cosa mi aiuta a dimenticare l'ex? ___.
Sul profilo dell'app di incontri ho scritto: «Amo ___».
Cosa è successo davvero nella sauna? ___.
Il nuovo sex toy della nonna: ___.
La mattina dopo, nel letto, ho trovato ___.
La cosa più imbarazzante nella mia cronologia: ___.
Il mio ultimo messaggio da ubriaco: «___».
Mi hanno cacciato dal locale per ___.
La nuova posizione del Kamasutra: ___.
Il vero motivo del divorzio: ___.
Cosa ho fatto in bagno al matrimonio di mia cugina? ___.
Il regalo perfetto per San Valentino: ___.
___: per questo non mi invitano più alle cene di famiglia.
La nuova app di incontri per chi ama ___.
Il mio corpo è un tempio, ma dentro c'è ___.
Il dottore ha detto: «È la prima volta che vedo ___».
Il segreto per durare di più: ___.
Cosa nasconde il bagnino sotto il costume? ___.
La serata di poker è degenerata in ___.
La mia ex mi ha lasciato per colpa di ___.
In luna di miele abbiamo scoperto ___.
`);

export const rispostePiccanti = righe(`
Due dita nel culo
Tre dita nel culo
Un vibratore a energia solare
Le mutande della nonna
Una scoreggia silenziosa ma letale
Un tanga leopardato
Un preservativo bucato
Le manette di peluche
Un massaggio con finale a sorpresa
La sorella dell'ex
Le ascelle sudate del personal trainer
Un idromassaggio pieno di schiuma sospetta
Il sesso tantrico di otto ore
Una cintura di castità
Le tette finte della zia
Un cetriolo con un nome proprio
Il lubrificante al gusto carbonara
Un selfie nudo con il flash
Il culo flaccido del bagnino
Un perizoma commestibile
Un'eiaculazione precoce
La mamma che entra in camera
Il materasso che cigola
Un succhiotto enorme
Un dildo dimenticato in valigia
Le chiappe al vento
Una sveltina in ascensore
Il porno sul computer di papà
Un vibratore che si accende durante la riunione
Il pacco del postino
Lo spogliarellista settantenne
Una sveltina in macchina
Una coppia di scambisti in pensione
La bambola gonfiabile
Il frustino da equitazione
Il bagno chimico del concerto
La diarrea del viaggiatore
Il pigiama con il buco dietro
Un capezzolo che spunta in diretta
Una macchia sospetta sul divano
Un pene minuscolo
Un pene gigantesco
Una scoreggia durante il sesso
Il gatto che guarda mentre lo fate
Un orgasmo finto molto convincente
La cronologia in incognito
Una cena romantica finita in bagno
Un pelo nel posto sbagliato
Una gara di rutti
Le emorroidi del nonno
Lo spogliatoio della piscina comunale
Un tanga che si infila ovunque
Lo strip poker con i parenti
Un video hot finito nel gruppo del calcetto
Il giornaletto porno del nonno
Le palle sudate
Il cesso intasato
La pipì sotto la doccia
Le mutande al contrario
Uno scambio di coppia andato male
Un sedere da urlo
Una notte di fuoco con l'idraulico
Un'erezione al funerale
Il preservativo nel portafoglio dal 2009
Il vibratore della suocera
Una depilazione andata malissimo
Una sauna mista
Un sexting con il numero sbagliato
Un tradimento in palestra
Le corna più lunghe d'Italia
Un'orgia di pensionati in crociera
Una scopata da cinque secondi
Il mal di pancia al primo appuntamento
Una tetta di fuori al matrimonio
Le mutande commestibili scadute
Un bacio con troppa lingua
Un frustino e tanta fantasia
Una notte in un motel a ore
La crema per le emorroidi al posto del dentifricio
Il catetere del nonno
`);

// Modalità Didascalie (stile meme): il giudice mostra una foto dal suo telefono, o descrive una scena,
// e gli altri giocano la didascalia più adatta.
export const scene = righe(`
Un gatto che fissa il vuoto
Un signore in giacca e cravatta su un monopattino
Una nonna che fa la verticale
Un cane con gli occhiali da sole
Un bambino che piange davanti al gelato caduto
Un piccione che ruba una patatina
Un tizio addormentato in metropolitana
Una mucca in spiaggia
Una capra in piedi sul tetto di una macchina
Un signore che balla da solo a un matrimonio
Un pinguino che scivola sul ghiaccio
Una torta di compleanno crollata
Un gatto incastrato in una scatola troppo piccola
Un uomo che rincorre l'autobus
Una famiglia in posa davanti a un monumento sbagliato
Un cane vestito da babbo Natale
Un frigorifero completamente vuoto
Una sposa che corre con i tacchi in mano
Un'auto parcheggiata malissimo
Un pesce rosso che guarda fuori dalla boccia
`);

export const didascalie = righe(`
Quando ti accorgi che è solo martedì
Io dopo il terzo piatto di lasagne
Quando la mamma dice «dobbiamo parlare»
La mia faccia quando hanno finito il caffè
Io che fingo di capire il commercialista
Quando il wifi torna dopo cinque minuti
Il mio conto in banca a fine mese
Io alle feste quando non conosco nessuno
Quando il prof dice «prendete un foglio»
Io che provo a fare yoga per la prima volta
Quando ti chiamano con nome e cognome
Io il primo giorno di dieta
Io il secondo giorno di dieta
Quando il piatto dell'altro sembra più buono
La faccia di chi ha appena pestato un mattoncino
Io quando la batteria è all'1%
Quando qualcuno ti spoilera il finale
Io che apro il frigo per la quinta volta
Quando la nonna ti dice «sei sciupato»
Io dopo aver detto «solo un episodio»
Il gruppo della famiglia alle sei di mattina
Quando apri la fotocamera frontale per sbaglio
Io che provo a piegare il lenzuolo con gli angoli
Quando arriva la bolletta della luce
Io in riunione dopo pranzo
Quando qualcuno dice «non mi offendo» e si offende
Io che torno indietro a controllare il gas
Quando ti chiedono «hai un minuto?»
Io all'esame di guida
Quando il pacco arriva e non eri a casa
Io che faccio il pane in casa per la prima volta
Quando il navigatore dice «ricalcolo»
Io a mezzanotte di Capodanno, già stanco
Il cane mentre mangi qualcosa
Il gatto quando lo chiami
Io quando passa il capo e fingo di lavorare
Quando dici «ultimo giro» per la quinta volta
Io quando sento la parola «pizza»
Quando ti svegli convinto che sia lunedì ed è sabato
Io che provo a sembrare sobrio
Quando qualcuno usa il tuo spazzolino
Il papà che dice «so io la strada»
Io che leggo le istruzioni dopo aver montato il mobile
Quando la zia chiede «e la fidanzata?»
Io in spiaggia il primo giorno di sole
Io sulla bilancia dopo le feste
Quando in macchina la musica la sceglie papà
Quando trovi dieci euro nei jeans
Io che cerco le chiavi che ho in mano
Quando il bancomat dice «saldo insufficiente»
Io che entro in cucina e non ricordo perché
Quando qualcuno parla durante il film
`);
