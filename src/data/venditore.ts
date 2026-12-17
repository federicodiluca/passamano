// Carte di "Il venditore": un oggetto più una caratteristica fanno un prodotto assurdo da vendere al cliente.
// Le caratteristiche sono invariabili (vanno bene con oggetti maschili e femminili). Tutto scritto da zero.

const righe = (t: string) =>
  t
    .trim()
    .split('\n')
    .map((r) => r.trim())
    .filter(Boolean);

export const oggetti = righe(`
Ombrello
Tostapane
Spazzolino da denti
Ciabatta
Frigorifero
Materasso
Lavatrice
Monopattino
Cuscino
Accendino
Forchetta
Calzino
Tappeto
Lampadario
Ventilatore
Asciugacapelli
Frullatore
Caffettiera
Scopa
Secchio
Sedia a dondolo
Divano
Zaino
Valigia
Portafoglio
Orologio da polso
Paio di occhiali da sole
Cappello
Sciarpa
Pigiama
Accappatoio
Ciuccio
Passeggino
Cuccia per cani
Lettiera per gatti
Acquario
Gabbia per criceti
Tenda da campeggio
Sacco a pelo
Canotto
Salvagente
Racchetta da tennis
Pallone
Bicicletta
Casco
Tapis roulant
Tappetino da yoga
Barbecue
Forno a microonde
Pentola a pressione
Grattugia
Mattarello
Cavatappi
Termometro
Bilancia
Specchio
Pettine
Rasoio
Tagliaunghie
Saponetta
Dentiera
Parrucca
Paio di baffi finti
Rossetto
Profumo
Deodorante
Sveglia
Telecomando
Televisore
Paio di cuffie
Microfono
Chitarra
Fischietto
Campanello
Citofono
Cassetta delle lettere
Zerbino
Nano da giardino
Tagliaerba
Annaffiatoio
Cactus
Albero di Natale
Presepe
Calendario
Agenda
Penna
Gomma da cancellare
Calcolatrice
Mappamondo
Dizionario
Lavagna
Banco di scuola
Astuccio
Trombetta da stadio
Bandiera
Palloncino
Torta nuziale
Bomboniera
Anello
Collana
Cravatta
Papillon
Giacca a vento
Infradito
Stivale di gomma
Scarpa col tacco
Cintura
Grembiule
Presina
Tovaglia
Piatto
Bicchiere
Tazza
Teiera
Borraccia
Cannuccia
Stuzzicadenti
Borsa frigo
Carrello della spesa
Salvadanaio
Lucchetto
Mazzo di chiavi
Torcia
Candela
Abat-jour
Caricabatterie
Prolunga
Drone
Robot aspirapolvere
Stampante
Tastiera
Chiavetta USB
Orologio intelligente
Bastone per i selfie
Slittino
Paio di sci
Altalena
Scivolo
Trampolino
Amaca
Sdraio
Ombrellone
Ventaglio
Borsa dell'acqua calda
Coperta
Termosifone
Stufa
Caminetto
Vasca da bagno
Water
Bidet
Carta igienica
Spugna
Mollette per i panni
Stendino
Ferro da stiro
Aspirapolvere
Bambola
Peluche
Trenino elettrico
Pallottoliere
Monociclo
Trattore
Motorino
Roulotte
Cassapanca
Armadio
Comodino
Attaccapanni
`);

export const caratteristiche = righe(`
che parla
che canta
che russa
che piange
che ride da solo
che si offende
che ti fa i complimenti
che dà consigli non richiesti
che racconta barzellette
che ti giudica
che chiama tua madre
che vibra quando dici una bugia
che si spegne se dici una parolaccia
che manda messaggi vocali
che legge l'oroscopo
che conta le calorie
che fischia
che balla
che ti segue ovunque
che scappa
che si nasconde
che morde
che profuma di bucato
che puzza di piedi
al profumo di ragù
al gusto di fragola
commestibile
gonfiabile
pieghevole
invisibile
trasparente
fosforescente
a energia solare
a pedali
a carbone
a vapore
a manovella
a gettoni
con il wifi
con il bluetooth
con le ruote
con le ali
con le zampe
con il motore di un motorino
con le luci da discoteca
con il navigatore
con la sirena
con l'aria condizionata
con il turbo
con la retromarcia
con la carta fedeltà
con l'abbonamento mensile
con la pubblicità ogni cinque minuti
con l'intelligenza artificiale
con la garanzia di un'ora
in edizione limitata
di lusso
usa e getta
riciclabile
da viaggio
da combattimento
da spiaggia
da ufficio
da matrimonio
da funerale
per gatti
per cani
per criceti
per nonni
per neonati
per single
per influencer
per vampiri
per dinosauri
per extraterrestri
per mancini
per chi russa
per chi ha paura del buio
per litigare
per fare pace
per il primo appuntamento
per la suocera
per il cenone di Natale
per lavorare da casa
per sopravvivere all'apocalisse
a forma di banana
a forma di cuore
a forma di nonna
gigante
in miniatura
formato famiglia
a rate
telecomandabile
impermeabile
antiproiettile
antifurto
antizanzare
antisudore
antiscivolo
autopulente
che si ripara da solo
che si monta da solo
che non si smonta più
con le istruzioni in svedese
con un criceto dentro
con l'eco
con il karaoke
con le risate registrate
che suona la marcia nuziale
con la voce del nonno
con i violini in sottofondo
che si scalda quando sei triste
che si scioglie al sole
che spara coriandoli
in saldo al 90%
a chilometro zero
senza glutine
senza lattosio
con il pilota automatico
con il telecomando che non si trova mai
che si ricarica con le lacrime
che funziona solo di notte
che funziona solo la domenica
che si accende battendo le mani
con il libretto delle istruzioni di 900 pagine
con lo sportello segreto
con il doppio fondo
a prova di bambino
a prova di suocera
a prova di ubriaco
con la modalità silenziosa
con la modalità romantica
con la modalità aereo
in versione natalizia
che si collega al frigorifero
che dice sempre la verità
che tifa per la tua squadra
che ricorda tutti i compleanni
che litiga con gli altri elettrodomestici
`);

export const clienti = righe(`
Un vampiro che soffre il sole
Una nonna che vuole diventare famosa sui social
Un pirata in pensione
Un astronauta appena tornato sulla Terra
Un cavaliere medievale finito per sbaglio nel presente
Un bambino di cinque anni con la paghetta
Una sposa nel panico il giorno del matrimonio
Un ladro molto maldestro
Un fantasma che vive in soffitta
Un orso che non vuole più andare in letargo
Un influencer senza follower
Un candidato sindaco in piena campagna elettorale
Un prete in vacanza
Uno chef stellato che ha perso il gusto
Un idraulico filosofo
Un professore in pensione che si annoia
Un gatto molto viziato
Un cane che vorrebbe essere un gatto
Un extraterrestre in incognito
Babbo Natale in crisi di vocazione
La Befana che vuole rinnovarsi
Un mago che ha perso i poteri
Un supereroe disoccupato
Un vigile urbano severissimo
Uno studente fuori sede senza un euro
Un nonno che non sa usare il telefono
Una mamma con quattro gemelli
Un single al suo primo appuntamento dopo dieci anni
Una coppia che litiga sempre
Un calciatore di terza categoria
Un tifoso disperato
Un pensionato che passa le giornate al bar
Un turista che non parla una parola di italiano
Un camionista che non dorme mai
Un bagnino che non sa nuotare
Un pescatore sfortunato
Un cacciatore di fantasmi
Uno zombie che vuole fare carriera
Una sirena che vuole camminare
Un drago freddoloso
Un robot che vuole provare emozioni
Un ladro gentiluomo
Un detective distratto
Un re senza regno
Una principessa che si annoia
Un cowboy appena arrivato in città
Un monaco che ha fatto voto di silenzio
Un dentista che ha paura del dentista
Un parrucchiere calvo
Un pompiere che ha paura del fuoco
Un postino inseguito dai cani
Un fattorino in bicicletta in salita
Una maestra il primo giorno di scuola
Il bidello della scuola
Un preside sull'orlo di una crisi di nervi
Il gruppo delle mamme della classe
Un condominio in assemblea
Un amministratore di condominio
Il vicino del piano di sopra
Una suocera esigente
Un testimone di nozze che ha perso le fedi
Un festeggiato che odia le feste
Un neonato molto esigente
Un adolescente che risponde solo a monosillabi
Un cane da guardia fifone
Un pinguino all'equatore
Un cammello al Polo Nord
Un piccione di città
Una mucca che sogna di fare la ballerina
Un leone vegetariano
Un criceto ambizioso
Una tartaruga che ha fretta
Una zanzara a dieta
Un orso polare in vacanza ai tropici
Un elfo licenziato da Babbo Natale
Una fatina dei denti in sciopero
Un genio della lampada con poca fantasia
Un pirata che soffre il mal di mare
Un esploratore che ha perso la bussola
Un archeologo che rompe tutto quello che tocca
Uno scienziato pazzo
Un inventore fallito
Un miliardario tirchio
Un sommelier astemio
Un critico gastronomico a dieta
Un viaggiatore che non è mai uscito dal suo paese
Un maratoneta pigro
Un allenatore senza squadra
Un arbitro odiato da tutti
Una cantante lirica raffreddata
Un rapper timidissimo
Un mimo che vorrebbe parlare
Un clown triste
Un prestigiatore distratto
Un domatore di pulci
Un trapezista che soffre di vertigini
Un astrologo sfortunato
Un uomo delle caverne appena scongelato
Un imperatore romano in gita scolastica
Una strega che ha perso la scopa
Un fantino troppo alto
Un sub che ha paura dei pesci
Un cuoco che non sa accendere il fuoco
`);
