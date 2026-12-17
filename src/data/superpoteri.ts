// Carte di "Superpoteri inutili": un potere, una fregatura che lo rovina, una situazione da salvare.
// Tutto scritto da zero.

const righe = (t: string) =>
  t
    .trim()
    .split('\n')
    .map((r) => r.trim())
    .filter(Boolean);

export const poteri = righe(`
Puoi volare
Puoi diventare invisibile
Puoi leggere nel pensiero
Puoi fermare il tempo
Puoi teletrasportarti dove vuoi
Hai una forza sovrumana
Puoi parlare con gli animali
Puoi respirare sott'acqua
Puoi trasformarti in qualsiasi animale
Puoi viaggiare nel tempo
Puoi controllare il meteo
Puoi passare attraverso i muri
Puoi moltiplicarti in dieci copie
Puoi guarire qualsiasi ferita
Puoi spostare gli oggetti con il pensiero
Puoi correre a mille all'ora
Puoi allungare le braccia di dieci metri
Puoi vedere attraverso i muri
Puoi sentire i suoni a un chilometro di distanza
Puoi controllare il fuoco
Puoi congelare tutto quello che tocchi
Puoi lanciare fulmini dalle mani
Puoi crescere fino all'altezza di un palazzo
Puoi rimpicciolirti fino a diventare una formica
Puoi parlare tutte le lingue del mondo
Puoi far crescere le piante in un secondo
Puoi convincere chiunque di qualsiasi cosa
Puoi vedere il futuro
Puoi rivivere l'ultimo minuto
Puoi far addormentare chiunque
Puoi camminare sui muri e sul soffitto
Puoi sparare ragnatele
Puoi controllare l'elettricità
Puoi controllare l'acqua
Puoi trasformare qualsiasi cosa in oro
Puoi parlare con i fantasmi
Puoi copiare i poteri degli altri
Puoi fare esplodere le cose guardandole
Hai un'armatura indistruttibile
Puoi ringiovanire di vent'anni
Puoi far innamorare chiunque
Puoi far ridere chiunque
Puoi trovare qualsiasi oggetto perso
Puoi indovinare sempre la password del wifi
Puoi trovare sempre parcheggio
Puoi cucinare qualsiasi piatto alla perfezione
Puoi suonare qualsiasi strumento
Puoi cantare come un angelo
Puoi ballare come un professionista
Puoi vincere a qualsiasi gioco di carte
Puoi fermare un treno con una mano
Puoi saltare fino al decimo piano
Puoi scavare tunnel come una talpa
Puoi creare cibo dal nulla
Puoi creare soldi dal nulla
Puoi riparare qualsiasi oggetto toccandolo
Puoi resuscitare le piante morte
Puoi comandare gli insetti
Puoi comandare i piccioni
Puoi controllare i semafori
Puoi spegnere e accendere le luci schioccando le dita
Puoi far piovere caramelle
Puoi far scomparire le persone noiose
Puoi sapere sempre chi mente
Puoi ricordare tutto quello che hai letto
Puoi imparare qualsiasi cosa in cinque minuti
Puoi non dormire mai
Puoi dormire a occhi aperti
Puoi respirare nello spazio
Puoi cambiare faccia a piacere
Puoi imitare qualsiasi voce
Puoi rendere invisibili gli altri
Puoi far parlare gli oggetti
Puoi entrare nei sogni degli altri
Puoi trasformarti in liquido
Puoi trasformarti in fumo
Puoi rimbalzare come una palla
Puoi far levitare le persone
Puoi far crescere i capelli di chiunque
Puoi far sparire le macchie da qualsiasi vestito
Puoi far guarire le persone dal raffreddore
Puoi riportare in vita le batterie scariche
Puoi accelerare il tempo
Puoi tornare indietro di un giorno
Puoi richiamare una tempesta di sabbia
Puoi attirare tutti i gatti della città
Puoi produrre luce come una lampadina
Puoi produrre un profumo irresistibile
Puoi diventare di gomma
Puoi diventare di pietra
Puoi diventare di metallo
Puoi lanciare palle di neve infinite
Puoi evocare un drago
Puoi evocare un esercito di nonne
Puoi parlare con le macchine
Puoi far funzionare qualsiasi stampante
Puoi capire cosa pensano i neonati
Puoi far smettere di piangere i bambini
Puoi far smettere di litigare chiunque
Puoi sentire l'odore delle bugie
Puoi vedere al buio
Puoi vedere i colori che nessuno vede
Puoi scomparire in una nuvola di fumo
Puoi uscire da qualsiasi conversazione
Puoi far arrivare l'autobus quando vuoi
Puoi far finire le code alle poste
Puoi rispondere a tutte le domande dei quiz
Puoi far apparire un ombrello quando piove
Puoi trasformare l'acqua in vino
Puoi trasformare le verdure in patatine fritte
Puoi far ubbidire le lavatrici
Puoi teletrasportare gli altri
Puoi parlare con te stesso da bambino
Puoi far tornare a casa qualsiasi animale smarrito
Puoi creare una copia di qualsiasi oggetto
Puoi far piovere solo sul tuo nemico
`);

export const fregature = righe(`
ma solo all'indietro
ma solo quando nessuno ti guarda
ma ogni volta ti scappa un rutto
ma solo a tre centimetri da terra
ma solo per tre secondi
ma solo il martedì
ma solo senza vestiti
ma solo mentre canti l'inno nazionale
ma solo se tua madre ti dà il permesso
ma dopo devi dormire due giorni
ma ti dimentichi come ti chiami
ma ogni volta perdi una scarpa
ma solo con gli occhi chiusi
ma solo saltellando su un piede
ma solo con le mani in tasca
ma solo se hai fame
ma solo dopo aver mangiato tre cipolle
ma solo se qualcuno ti fa il solletico
ma solo urlando il nome del tuo ex
ma solo con il permesso del condominio
ma devi prima compilare un modulo in triplice copia
ma solo con il wifi
ma il telefono deve essere carico al 100%
ma ti cresce un baffo a ogni utilizzo
ma diventi verde per una settimana
ma ogni volta suona una sirena
ma ogni volta arriva tua nonna
ma tutti intorno a te iniziano a ballare
ma solo se piove
ma solo nei giorni pari
ma solo d'estate
ma solo a Natale
ma solo in bagno
ma solo in macchina
ma solo dentro un centro commerciale
ma solo con il costume da pollo
ma solo con un elmo da vichingo
ma solo con un piccione sulla testa
ma solo se c'è un gatto nei paraggi
ma solo se qualcuno applaude
ma solo dopo un discorso di dieci minuti
ma solo mentre fai la verticale
ma solo cantando in falsetto
ma solo parlando in rima
ma solo per gli altri, mai per te
ma solo sulle cose che non ti servono
ma solo sulle persone che odi
ma solo sui parenti
ma solo sui suoceri
ma il potere ha un ritardo di un'ora
ma funziona una volta sola nella vita
ma ogni volta devi pagare due euro
ma con l'abbonamento mensile
ma poi ti viene il singhiozzo per un giorno
ma poi starnutisci per dieci minuti
ma ti fa venire una fame tremenda
ma ti fa puzzare di aglio
ma perdi tutti i capelli per un giorno
ma ti fa cambiare voce per sempre
ma non puoi controllare dove
ma non puoi controllare quando
ma con tutto quello che hai addosso
ma mai con i vestiti addosso
ma ti porti dietro anche il divano
ma ti segue sempre un tizio che filma tutto
ma dopo arriva una multa
ma il potere ha la stessa batteria del tuo telefono
ma il potere va aggiornato ogni sera
ma ogni tanto si blocca e va riavviato
ma ti costringe a dire sempre la verità
ma ti viene l'allergia ai cani
ma per un'ora parli solo in dialetto
ma per un'ora parli solo in inglese maccheronico
ma ti si gonfia il naso
ma ti accorci di mezzo metro
ma ti dura una vita, e ti annoi
ma lo fanno anche tutti quelli intorno a te
ma solo se lo chiede un bambino
ma solo se qualcuno ti dice per favore
ma solo davanti a un pubblico pagante
ma solo in diretta televisiva
ma solo se pubblichi una foto prima
ma ogni volta perdi un amico
ma ogni volta tua madre riceve una notifica
ma ogni volta parte la sigla di un cartone animato
ma ogni volta piove sul tuo bucato
ma ogni volta dimentichi le chiavi
ma solo in ciabatte
ma solo con un cucchiaio in bocca
ma solo stando sdraiato
ma solo in retromarcia
ma solo trattenendo il respiro
ma solo a occhi incrociati
ma solo se indovini un indovinello
ma solo dopo aver fatto i compiti
ma solo dopo aver lavato i piatti
ma solo se hai pulito casa
ma solo se è il compleanno di qualcuno
ma solo a mezzanotte in punto
ma solo all'alba
ma solo in un raggio di due metri
ma solo per le cose rosse
ma solo per le cose più piccole di una noce
ma solo sui piccioni
ma solo sui gatti
ma i gatti ti odiano
ma i piccioni ti seguono ovunque
ma ti scambiano tutti per un supereroe famoso e ti chiedono autografi
ma devi indossare un mantello fucsia
ma il costume ti va stretto
ma devi gridare il nome del potere ogni volta
ma devi chiedere scusa a tutti dopo
ma ti fa venire una voglia matta di karaoke
ma ti mette di cattivo umore per una settimana
ma ti dura esattamente quanto una pubblicità
ma solo finché tieni in mano una banana
ma solo con le dita incrociate
ma solo se nessuno sbadiglia
`);

export const scenari = righe(`
Un meteorite sta per cadere sul paese
La nonna ha bruciato il ragù e tra un'ora arrivano trenta parenti
Il gatto è salito sull'albero più alto del parco e non scende
Hai chiuso le chiavi in macchina e sta per piovere
Il treno è in ritardo e tra mezz'ora hai il colloquio della vita
Un drago ha occupato il parcheggio del supermercato
Il wifi è saltato durante la finale dei mondiali
Lo sposo è sparito un'ora prima del matrimonio
Un'invasione di zanzare minaccia la grigliata di Ferragosto
La torta di compleanno è caduta per terra
Il professore sta per interrogarti e non hai aperto libro
Il cane ha mangiato il telecomando
I vicini fanno una festa alle tre di notte
Il condominio è rimasto senza acqua calda a gennaio
Un'onda gigante sta per arrivare sulla spiaggia
Un orso è entrato nella tua tenda in campeggio
Il ladro sta scappando con la borsa della signora
Gli alieni sono atterrati in piazza e chiedono di parlare con il capo
Il traghetto sta per partire senza di te
Hai mandato un messaggio imbarazzante al gruppo sbagliato
La suocera arriva tra cinque minuti e la casa è un disastro
Un'invasione di zombie al centro commerciale
La macchina è ferma in mezzo all'autostrada
Il pallone è finito nel giardino del vicino col cane cattivo
Hai perso l'anello di fidanzamento in spiaggia
Il bambino ha nascosto le chiavi di casa e non ricorda dove
La barca si sta riempiendo d'acqua
Un piccione ti ha rubato il panino
Il frigorifero si è rotto alla vigilia di Natale
Il cantante del concerto ha perso la voce
La squadra del paese gioca la finale e mancano due giocatori
Il palazzo è in fiamme e il gatto è al quinto piano
Si è bloccato l'ascensore con dentro tutto il consiglio comunale
Una mandria di mucche blocca la strada per il mare
La lavatrice ha allagato il bagno del vicino di sotto
Domani c'è l'esame e la biblioteca è chiusa
Il pullman della gita è partito senza la classe
Uno squalo è stato avvistato vicino alla riva
Il tuo capo sta per scoprire che stai guardando le partite in ufficio
Il criceto è scappato durante la cena elegante
Il ristorante ha perso la prenotazione per il tuo anniversario
La festa a sorpresa sta per essere scoperta
Il pallone aerostatico sta perdendo quota
Un vulcano si è risvegliato vicino al villaggio turistico
L'aereo deve atterrare e il pilota si è addormentato
Il treno merci sta per investire un gregge di pecore
Il presentatore è svenuto in diretta televisiva
Il tuo telefono è caduto nel water
Il robot da cucina si è ribellato
Il supermercato ha finito la carta igienica
La recita della scuola sta per iniziare e manca il protagonista
La nave da crociera ha finito il cibo
Un bambino si è perso al luna park
Il gelato si sta sciogliendo e sei in fila alla cassa
È scoppiata una rissa al matrimonio tra le due famiglie
Il cane del vicino abbaia da tre ore di fila
Hai invitato due persone che si odiano alla stessa cena
Un'astronave nemica minaccia la Terra
Il sindaco è stato rapito da un gruppo di oche
La neve ha bloccato tutti in rifugio e il cibo è finito
Il fiume sta per esondare sulla sagra della polenta
Il tuo migliore amico sta per fare una dichiarazione d'amore disastrosa
Hai il ciclo di lavaggio a 90 gradi con dentro il maglione di lana della nonna
Un'invasione di formiche in cucina
Il campanile del paese sta per crollare
La caldaia fa rumori sinistri
Il gatto del vicino è caduto in piscina e non sa nuotare
Sei rimasto chiuso fuori di casa in accappatoio
La band sta per salire sul palco e la chitarra è rotta
È tutto pronto per la cena e manca il sale
Il tuo cane è convinto di essere un lupo e guida un branco
`);
