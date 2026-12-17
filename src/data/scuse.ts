// Carte di "Scuse pessime": una situazione da giustificare e degli elementi da infilare per forza nella scusa.
// Tutto scritto da zero.

const righe = (t: string) =>
  t
    .trim()
    .split('\n')
    .map((r) => r.trim())
    .filter(Boolean);

export const situazioni = righe(`
Sei arrivato con due ore di ritardo al tuo matrimonio
Hai dimenticato il compleanno della persona con cui stai
Non hai fatto i compiti per la terza volta di fila
Hai rotto il vaso preferito della nonna
Hai mangiato l'ultima fetta di torta, che non era tua
Ti sei addormentato durante la riunione con il capo
Ti hanno beccato a frugare nel frigorifero del vicino
Il tuo cane ha morso il postino
Hai sbagliato il nome della suocera davanti a tutti
Sei uscito dal bagno del ristorante con la carta igienica attaccata alla scarpa
Hai lasciato il tuo migliore amico solo alla festa
Hai risposto "anche tu" al cameriere che ti augurava buon appetito
Hai venduto la bicicletta di tuo fratello
Ti sei presentato alla cena elegante in pigiama
Hai mandato un vocale di dieci minuti al gruppo sbagliato
Sei sparito per tre giorni senza rispondere ai messaggi
Hai preso la macchina di papà senza chiedere e ora ha un'ammaccatura
Hai riciclato un regalo e la persona che te l'aveva fatto l'ha riconosciuto
Ti sei mangiato il pranzo del collega dal frigo dell'ufficio
Hai bucato il pallone della squadra il giorno della finale
Non ti sei presentato al trasloco del tuo amico
Hai pubblicato una foto in cui la tua amica è venuta malissimo
Ti sei dimenticato il carrello pieno alla cassa del supermercato
Hai perso le chiavi di casa per la quinta volta questo mese
Hai sbagliato aereo e sei atterrato in un altro paese
Hai fatto cadere il telefono del tuo amico nel water
Sei stato sorpreso a ballare da solo in ascensore
Hai rubato il parcheggio a una vecchietta
Hai detto il finale della serie a chi non l'aveva ancora vista
Ti sei addormentato al cinema e hai russato forte
Hai riportato i libri in biblioteca con due anni di ritardo
Ti sei presentato a un funerale vestito di giallo
Ti hanno trovato a cantare sotto la doccia in casa di altri
Hai usato lo spazzolino del coinquilino
Hai lasciato l'acqua aperta e hai allagato il palazzo
Hai dato buca all'esame di guida
Ti sei dimenticato di comprare il pane, unica cosa che ti avevano chiesto
Sei rimasto chiuso fuori di casa in mutande
Hai chiamato "mamma" la maestra
Hai pagato la cena con i buoni pasto scaduti
Hai fatto bruciare il pranzo di Natale
Sei arrivato alla laurea dell'amico a festa finita
Hai sbagliato a dire il voto all'assemblea di condominio
Hai fatto partire l'allarme del museo
Hai rotto la sedia del nonno appena restaurata
Ti hanno beccato a copiare al compito con un foglietto nel calzino
Hai dato da mangiare al pesce rosso del vicino per sbaglio fino a farlo diventare enorme
Hai tagliato i capelli a tua sorella mentre dormiva
Hai prenotato le vacanze nel mese sbagliato
Hai invitato l'ex alla festa di compleanno del tuo partner
Ti sei mangiato tutti i cioccolatini del calendario dell'avvento in un giorno
Hai chiamato il capo con un soprannome offensivo pensando di aver riattaccato
Ti sei messo le scarpe di un altro all'uscita dalla palestra
Hai dimenticato di fare il regalo alla festa di compleanno di un bambino
Hai fatto uno scherzo e ora è arrivata la polizia municipale
Hai cancellato tutte le foto delle vacanze dal computer di famiglia
Hai graffiato la macchina nuova del vicino
Ti sei presentato al colloquio di lavoro con un'ora di ritardo
Hai scambiato la lavatrice dei bianchi con quella dei colorati: ora è tutto rosa
Ti sei finito il vino buono che tuo padre conservava da vent'anni
Sei uscito di casa con due scarpe diverse
Hai rovesciato il caffè sul vestito della sposa
Hai fatto cadere la torta nuziale
Hai perso il cane dell'amico che ti aveva chiesto di tenerlo
Hai dato una festa in casa mentre i tuoi erano in vacanza
Hai bevuto il latte direttamente dal cartone e ti hanno visto
Hai usato la carta di credito dei tuoi per comprare un gioco
Ti sei dimenticato di andare a prendere tua nonna alla stazione
Hai rovinato la sorpresa della festa
Hai lasciato una recensione negativa al ristorante del tuo amico
Hai scambiato il sale con lo zucchero nella torta di compleanno
Ti hanno sorpreso a fare la spesa con la tuta del pigiama
Hai rotto il telecomando durante la partita
Hai dimenticato la fede nuziale al mare
Hai preso in prestito il vestito di tua sorella e l'hai macchiato
Ti sei addormentato al volante del pedalò e siete finiti al largo
Hai detto a tutti il segreto che ti avevano confidato
Hai dimenticato l'anniversario di matrimonio
Hai fatto il pieno di benzina a una macchina diesel
Hai lasciato la porta aperta e il gatto è scappato
Sei arrivato al matrimonio sbagliato e hai fatto un discorso
Hai confuso la data della cena e ti sei presentato un giorno prima
Hai mangiato l'ultimo pezzo di pizza mentre gli altri erano in bagno
Hai fatto saltare la corrente a tutto il condominio
Hai sbagliato il nome del bambino al battesimo
Ti hanno visto uscire dal supermercato con un carrello che non era tuo
Hai prestato un libro e l'hai rivenduto
Ti sei messo a piangere durante una pubblicità e ti hanno visto
Hai tirato il pallone nella finestra del preside
Sei rimasto incastrato nello scivolo del parco giochi
Ti sei presentato alla gita con le infradito sulla neve
Hai risposto al telefono durante il discorso del sindaco
Hai tagliato l'albero del giardino del vicino
Hai bevuto l'acqua dei fiori pensando fosse tisana
Hai chiamato gli amici a mezzanotte per un incubo
Hai fatto cadere l'anello di fidanzamento nel tombino
`);

export const elementi = righe(`
un piccione
tua nonna
un canotto
un mago
il vicino di casa
un criceto
una lasagna
la Guardia Costiera
il tuo sosia
un fantasma
gli alieni
un monopattino
un ombrello
uno sciame di api
una mucca
il prete del paese
un cugino di terzo grado
una scommessa persa
un sogno premonitore
un tatuaggio
il karaoke
un ingorgo di trattori
un cartello stradale
le previsioni del tempo
l'oroscopo
un incantesimo
una lavatrice impazzita
un gatto nero
un panino al tonno
uno sciopero
il wifi
la batteria del telefono
un monaco buddista
una gara di ballo
un cavallo
il tuo dentista
una suora
un pagliaccio
la sagra della porchetta
un furgone dei gelati
un elicottero
un sottomarino
una zia lontana
un gruppo di boy scout
un vigile urbano
il navigatore satellitare
una tempesta di sabbia
un'ape regina
un pinguino
un dinosauro
una banda musicale
una lumaca
una cassetta degli attrezzi
un forno a legna
un cappello magico
una pentola di fagioli
un telefono pubblico
una macchina del tempo
un pallone da calcio
un supereroe
un ladro
un orso
una giraffa
una rana
un gabbiano
un serpente
una tartaruga
un barboncino
il cane del vicino
un bambino di tre anni
il gruppo delle mamme
l'amministratore di condominio
il postino
un idraulico
uno chef
un personal trainer
un influencer
un tassista
un rapper
un astronauta
un pirata
un vampiro
uno zombie
una strega
un cavaliere medievale
un faraone
un samurai
un robot
un extraterrestre
un vescovo
Babbo Natale
la Befana
la fatina dei denti
un unicorno
un drago
un genio della lampada
un'anguria
una cipolla
un uovo sodo
un kebab
uno spaghetto
un tiramisù
una mozzarella
un barattolo di sottaceti
una tazza di camomilla
un caffè corretto
la sveglia
il telecomando
una scala
un ascensore
un trampolino
una piscina gonfiabile
un tombino
una rotatoria
il casello dell'autostrada
un parcheggio a pagamento
una multa
la dichiarazione dei redditi
un modulo da compilare
il comune
le poste
la banca
una fila infinita
un saldo al 90%
una lotteria
un gratta e vinci
un cruciverba
un indovinello
un'equazione di secondo grado
un dizionario
una poesia
un ballo di gruppo
un flash mob
una caccia al tesoro
una partita a carte
il torneo di briscola
il fantacalcio
una maratona
un corso di yoga
un corso di cucina
una lezione di tango
la palestra
il parrucchiere
il barbiere
il centro estetico
una crema miracolosa
un profumo troppo forte
un rutto
uno starnuto
il singhiozzo
un crampo
una zanzara
le formiche
un'invasione di cavallette
la luna piena
un'eclissi
un terremoto leggerissimo
un arcobaleno
la nebbia
la grandine
il vento
una pozzanghera
un vulcano
una cascata
la spiaggia
la montagna
un rifugio
una funivia
una barca a vela
un traghetto
un treno regionale
l'aereo
un pullman di pensionati
una gita scolastica
un matrimonio
un funerale
un battesimo
una comunione
una laurea
un compleanno
una festa a sorpresa
un trasloco
un'assemblea di condominio
un concerto
una partita di calcio
una sfilata di moda
un talent show
un telegiornale
una diretta sui social
un video virale
un messaggio vocale
un codice segreto
una mappa del tesoro
una lettera anonima
un diario segreto
un baule in soffitta
un passaggio segreto
una porta che non si apre
una chiave sbagliata
un lucchetto
un'amnesia improvvisa
un gemello malvagio
un complotto
una profezia
un errore di stampa
`);
