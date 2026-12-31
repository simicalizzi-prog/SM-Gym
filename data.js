/* Scheda, spiegazioni e figure.
   Figure: angoli assoluti in gradi (0 = destra, 90 = alto, -90 = basso).
   Posa laterale:  [busto, braccio, avambraccio, coscia, gamba, piede, coscia2, gamba2]
   Posa frontale:  { ua, fa, ua2, fa2 } con il lato opposto speculare */
"use strict";

const SEAT = [[58, 96, 92, 96, 6], [54, 92, 50, 48, 6], [74, 98, 74, 124, 3]];
const BENCH = [[48, 95, 124, 95, 6], [58, 97, 58, 122, 3], [116, 97, 116, 122, 3]];

const CAMMINO = { at: [102, 70], a: [86, -72, -30, -55, -85, 6, -100, -112], b: [86, -112, -70, -100, -112, 6, -55, -85], st: [[58, 134, 164, 123, 7], [156, 122, 166, 58, 4], [152, 58, 168, 54, 6]], hl: ["th"] };
const TAPIS_PASSI = [
  "Sali sul tappeto da fermo e aggancia la clip di sicurezza alla maglietta.",
  "Imposta la velocità a 5 km/h (il «passo 5») e porta la pendenza a 10.",
  "Cammina con il busto dritto e lo sguardo avanti, appoggiando tutto il piede.",
  "Per finire riporta la pendenza a 0, rallenta e scendi solo a tappeto fermo."
];
const TAPIS_ERR = ["Aggrapparsi ai corrimano: toglie gran parte del lavoro", "Piegarsi in avanti dalla schiena", "Scendere con il tappeto in movimento"];

const LIBRERIA = {
  tapis1: {
    n: "Tapis roulant, riscaldamento", tipo: "Cardio", m: "Gambe, cuore e fiato", cardio: [15, 20], inc: 10, vel: 5,
    s: 1, r: 15, rec: 0, passi: TAPIS_PASSI, err: TAPIS_ERR,
    nota: "Se 10 di pendenza è troppo da freddo, sali un po' alla volta nei primi 2-3 minuti.",
    libero: "Camminata veloce in salita, oppure sali e scendi da un gradino a ritmo costante.",
    fasi: ["Cammina a passo costante", "Cammina a passo costante"], dur: [0.6, 0.6], hold: 0.02, fig: CAMMINO
  },
  tapis2: {
    n: "Tapis roulant, fine allenamento", tipo: "Cardio", m: "Gambe, cuore e fiato", cardio: [10], inc: 10, vel: 5,
    s: 1, r: 10, rec: 0, passi: TAPIS_PASSI, err: TAPIS_ERR,
    nota: "Dopo le gambe può pesare: se perdi il passo, abbassa la pendenza e segna il valore reale.",
    libero: "Camminata in salita per 10 minuti.",
    fasi: ["Cammina a passo costante", "Cammina a passo costante"], dur: [0.6, 0.6], hold: 0.02, fig: CAMMINO
  },
  chest: {
    n: "Chest press", tipo: "Macchinario", m: "Petto, tricipiti e spalle",
    s: 3, r: 10, rec: 60, kg: "Peso sul pacco",
    passi: [
      "Regola il sedile: seduto, le maniglie devono stare all'altezza di metà petto.",
      "Appoggia bene schiena e testa, piedi a terra, scapole vicine tra loro.",
      "Spingi le maniglie in avanti buttando fuori l'aria, senza bloccare di colpo i gomiti.",
      "Torna indietro lentamente, in 2 secondi, finché senti il petto allungarsi."
    ],
    err: ["Staccare la schiena dallo schienale per spingere di più", "Alzare le spalle verso le orecchie", "Far sbattere i pesi al ritorno"],
    libero: "Piegamenti sulle braccia: mani poco più larghe delle spalle, corpo dritto, scendi con il petto verso terra e risali. Se sono troppo duri, appoggia le ginocchia.",
    fasi: ["Spingi, butta fuori l'aria", "Torna piano, inspira"],
    fig: { at: [70, 90], a: [95, -150, 5, 0, -90], b: [95, -5, 0, 0, -90], st: SEAT, lever: [112, 12], item: "grip", hl: ["ua"], floor: 126 }
  },
  croci: {
    n: "Croci con manubri", tipo: "Pesi liberi", m: "Petto",
    s: 3, r: 12, rec: 60, kg: "Kg di ogni manubrio",
    passi: [
      "Sdraiati sulla panca piana con un manubrio per mano, braccia sopra il petto e palmi che si guardano.",
      "Piega leggermente i gomiti e mantieni quella piega per tutto l'esercizio.",
      "Apri le braccia verso l'esterno, piano, fino all'altezza del petto.",
      "Richiudi come se abbracciassi un grosso tronco, buttando fuori l'aria."
    ],
    err: ["Scendere troppo in basso e stressare la spalla", "Piegare i gomiti trasformandolo in una spinta", "Usare un peso che non controlli in apertura"],
    fasi: ["Apri piano, inspira", "Richiudi, butta fuori l'aria"], vista: "Vista dai piedi della panca",
    fig: { v: "top", at: [100, 80], a: { ua: 78, fa: 95 }, b: { ua: 2, fa: 28 }, st: [[84, 93, 116, 93, 6], [100, 96, 100, 124, 4], [86, 124, 114, 124, 3]], item: "db", hl: ["chest"], floor: 126 }
  },
  pectoral: {
    n: "Pectoral machine 5 secondi", tipo: "Macchinario", m: "Petto",
    s: 3, r: 10, rec: 60, kg: "Peso sul pacco",
    nota: "«5 secondi»: chiudi le braccia, resta fermo in chiusura contando fino a 5, poi riapri. Se il tuo istruttore intendeva 5 secondi in apertura, segui la sua indicazione.",
    passi: [
      "Regola il sedile: le maniglie devono stare all'altezza del petto.",
      "Schiena appoggiata, petto in fuori, gomiti leggermente piegati.",
      "Porta le maniglie una verso l'altra davanti a te, buttando fuori l'aria.",
      "Tieni il petto contratto per 5 secondi, continuando a respirare.",
      "Riapri lentamente senza far toccare i pesi."
    ],
    err: ["Trattenere il respiro durante i 5 secondi", "Portare le braccia troppo indietro", "Spingere con le mani invece che chiudere con il petto"],
    libero: "Premi forte i palmi uno contro l'altro davanti al petto per 5 secondi, rilascia e ripeti.",
    fasi: ["Chiudi e tieni 5 secondi", "Riapri piano"], vista: "Vista dall'alto", hold: 2.2,
    fig: { v: "top", at: [100, 88], a: { ua: 0, fa: 20 }, b: { ua: 68, fa: 112 }, st: [[80, 103, 120, 103, 7]], item: "grip", hl: ["chest"] }
  },
  panca: {
    n: "Panca piana con negativa", tipo: "Bilanciere", m: "Petto, tricipiti e spalle",
    s: 3, r: 10, rec: 60, kg: "Kg totali, bilanciere incluso",
    nota: "«Negativa» è la discesa del peso. Qui va fatta lenta: conta 3-4 secondi mentre il bilanciere scende, poi risali normalmente.",
    passi: [
      "Sdraiati con gli occhi sotto il bilanciere, piedi ben piantati a terra e scapole strette.",
      "Impugna poco più largo delle spalle, con il pollice attorno alla barra, e stacca.",
      "Scendi in 3-4 secondi fino a sfiorare la parte bassa del petto.",
      "Spingi verso l'alto buttando fuori l'aria."
    ],
    err: ["Far rimbalzare la barra sul petto", "Allargare i gomiti ad angolo retto: tienili a circa 45 gradi dal busto", "Sollevare il sedere dalla panca"],
    sicurezza: "Fatti assistere da qualcuno o usa i fermi di sicurezza: da solo, un bilanciere bloccato sul petto è pericoloso.",
    libero: "Piegamenti sulle braccia scendendo in 4 secondi e risalendo normalmente.",
    fasi: ["Scendi in 3-4 secondi, inspira", "Spingi su, butta fuori l'aria"], dur: [3.2, 1.1],
    fig: { at: [118, 88], a: [180, 90, 90, 12, -88], b: [180, -32, 100, 12, -88], st: BENCH, item: "bar", hl: ["ua"], floor: 124 }
  },
  stretta: {
    n: "Tricipiti panca piana presa stretta", tipo: "Bilanciere", m: "Tricipiti e petto",
    s: 3, r: 12, rec: 60, kg: "Kg totali, bilanciere incluso",
    passi: [
      "Sdraiati come per la panca piana, piedi a terra.",
      "Impugna alla larghezza delle spalle. Più stretto non serve e affatica i polsi.",
      "Scendi verso la parte bassa del petto tenendo i gomiti vicini ai fianchi.",
      "Risali distendendo le braccia e buttando fuori l'aria."
    ],
    err: ["Mani quasi attaccate", "Gomiti che si aprono verso l'esterno", "Polsi piegati all'indietro"],
    sicurezza: "Anche qui usa i fermi di sicurezza o fatti assistere.",
    libero: "Piegamenti con le mani alla larghezza delle spalle e i gomiti che sfiorano i fianchi.",
    fasi: ["Scendi, gomiti vicini", "Spingi su, butta fuori l'aria"],
    fig: { at: [118, 88], a: [180, 90, 90, 12, -88], b: [180, -8, 102, 12, -88], st: BENCH, item: "bar", hl: ["ua"], floor: 124 }
  },
  pushdown: {
    n: "Push down inverso al cavo alto", tipo: "Cavi", m: "Tricipiti",
    s: 3, r: 10, rec: 60, kg: "Peso sul pacco",
    nota: "Sulla scheda è scritto «Push up inverso cavo alto». L'ho interpretato come la spinta in basso per i tricipiti con i palmi rivolti verso l'alto. Chiedi conferma al tuo istruttore.",
    passi: [
      "Aggancia una barra dritta al cavo alto e impugnala da sotto, con i palmi verso l'alto.",
      "In piedi davanti al cavo, ginocchia morbide, gomiti attaccati ai fianchi.",
      "Spingi la barra verso il basso muovendo solo gli avambracci, fino a distendere le braccia.",
      "Risali piano finché gli avambracci superano di poco l'orizzontale."
    ],
    err: ["Staccare i gomiti dai fianchi", "Dondolare con la schiena", "Caricare troppo: con questa presa si usa meno peso"],
    fasi: ["Spingi giù, butta fuori l'aria", "Risali piano, inspira"],
    fig: { at: [90, 74], a: [86, -92, 42, -88, -92], b: [86, -92, -82, -88, -92], st: [[128, 4, 128, 134, 4]], cable: [124, 8], item: "grip", hl: ["ua"], floor: 136 }
  },
  curl: {
    n: "Curl con manubri", tipo: "Pesi liberi", m: "Bicipiti",
    s: 3, r: 8, rec: 60, kg: "Kg di ogni manubrio",
    passi: [
      "In piedi, un manubrio per mano, braccia lungo i fianchi e palmi in avanti.",
      "Tieni i gomiti fermi accanto al busto.",
      "Piega le braccia portando i manubri verso le spalle, buttando fuori l'aria.",
      "Scendi lentamente fino a distendere quasi del tutto le braccia."
    ],
    err: ["Darsi slancio con la schiena", "Portare i gomiti in avanti", "Lasciar cadere il peso in discesa"],
    fasi: ["Sali, butta fuori l'aria", "Scendi piano, inspira"],
    fig: { at: [95, 74], a: [90, -92, -84, -88, -92], b: [90, -88, 62, -88, -92], item: "db", hl: ["ua"], floor: 136 }
  },
  martello: {
    n: "Curl con manubri a martello", tipo: "Pesi liberi", m: "Bicipiti e avambracci",
    s: 3, r: 10, rec: 60, kg: "Kg di ogni manubrio",
    nota: "«A martello» vuol dire con i palmi che si guardano, come se impugnassi due martelli.",
    passi: [
      "In piedi, manubri lungo i fianchi con i palmi rivolti verso le cosce.",
      "Gomiti fermi accanto al busto.",
      "Sali verso le spalle senza mai ruotare i polsi.",
      "Scendi lentamente e distendi."
    ],
    err: ["Ruotare il polso durante la salita", "Oscillare con il busto", "Alzare le spalle"],
    fasi: ["Sali, butta fuori l'aria", "Scendi piano, inspira"],
    fig: { at: [95, 74], a: [90, -92, -84, -88, -92], b: [90, -88, 62, -88, -92], item: "hammer", hl: ["ua", "fa"], floor: 136 }
  },
  concentrato: {
    n: "Curl concentrato con manubrio", tipo: "Pesi liberi", m: "Bicipiti",
    s: 3, r: 12, rec: 60, kg: "Kg del manubrio", lato: "braccio",
    passi: [
      "Siediti sulla panca a gambe larghe e piegati un po' in avanti.",
      "Appoggia il retro del braccio all'interno della coscia, manubrio verso terra.",
      "Piega il gomito portando il manubrio verso la spalla.",
      "Scendi lentamente. Finite le ripetizioni, cambia braccio."
    ],
    err: ["Staccare il braccio dalla coscia", "Tirare indietro il busto per aiutarsi", "Fermarsi a metà discesa"],
    fasi: ["Sali, butta fuori l'aria", "Scendi piano, inspira"],
    fig: { at: [72, 90], a: [50, -86, -82, 0, -90], b: [50, -86, 66, 0, -90], st: [[48, 96, 88, 96, 6], [56, 98, 56, 120, 3], [80, 98, 80, 120, 3]], item: "db", hl: ["ua"], floor: 126 }
  },
  plank: {
    n: "Plank", tipo: "Corpo libero", m: "Addome e zona lombare",
    s: 4, r: 60, tempo: true, rec: 60, kg: "Kg aggiunti, se ne usi",
    passi: [
      "Appoggia gli avambracci a terra, gomiti sotto le spalle.",
      "Distendi le gambe e solleva il corpo, in appoggio sulle punte dei piedi.",
      "Forma una linea dritta dalla testa ai talloni, stringendo pancia e glutei.",
      "Resta fermo per 1 minuto respirando normalmente."
    ],
    err: ["Lasciar cadere il bacino verso terra", "Alzare troppo il sedere", "Trattenere il respiro"],
    libero: "È già a corpo libero. Se 1 minuto è troppo, appoggia le ginocchia o dividi il tempo in due parti da 30 secondi.",
    fasi: ["Resta fermo e respira", "Resta fermo e respira"],
    fig: { at: [105, 100], a: [172, -90, 180, -8, -8, -90], b: [172, -90, 180, -8, -8, -90], hl: ["torso"], floor: 120 }
  },
  hyper: {
    n: "Hyperextension", tipo: "Panca per lombari", m: "Zona lombare e glutei",
    s: 3, r: 15, rec: 60, kg: "Kg aggiunti, se ne usi", corpo: true,
    passi: [
      "Regola il cuscino appena sotto le ossa del bacino, così puoi piegarti liberamente.",
      "Blocca i piedi e incrocia le braccia sul petto.",
      "Scendi piegandoti dai fianchi, con la schiena dritta.",
      "Risali stringendo i glutei finché busto e gambe sono in linea, non oltre."
    ],
    err: ["Inarcare la schiena in alto", "Salire di scatto", "Arrotondare la schiena in discesa"],
    libero: "«Superman»: a pancia in giù, solleva insieme di poco petto e gambe, tieni 2 secondi e scendi.",
    fasi: ["Sali fino alla linea dritta", "Scendi piano, inspira"],
    fig: { at: [100, 68], a: [-52, -182, -42, -135, -135, -45], b: [43, -87, 53, -135, -135, -45], st: [[86, 92, 102, 76, 7], [96, 84, 112, 124, 3], [48, 124, 122, 124, 3], [50, 122, 62, 104, 3]], hl: ["torso"], floor: 126 }
  },
  crunch: {
    n: "Crunch classico", tipo: "Corpo libero", m: "Addome",
    s: 3, r: 15, rec: 60, kg: "Kg aggiunti, se ne usi", corpo: true,
    passi: [
      "Sdraiati sulla schiena, ginocchia piegate e piedi a terra.",
      "Mani ai lati della testa o incrociate sul petto.",
      "Solleva solo testa e spalle, accorciando la pancia e buttando fuori l'aria.",
      "Scendi piano senza appoggiare del tutto la testa."
    ],
    err: ["Tirare il collo con le mani", "Sollevare tutta la schiena", "Usare lo slancio"],
    libero: "È già a corpo libero: ti serve solo un tappetino.",
    fasi: ["Solleva le spalle, butta fuori l'aria", "Scendi piano, inspira"],
    fig: { at: [108, 112], a: [178, 112, -125, 55, -62], b: [155, 89, -148, 55, -62], st: [[34, 120, 150, 120, 4]], hl: ["torso"], floor: 124 }
  },
  legext: {
    n: "Leg extension", tipo: "Macchinario", m: "Parte davanti della coscia",
    s: 3, r: 15, rec: 120, kg: "Peso sul pacco",
    passi: [
      "Regola lo schienale: il ginocchio deve stare in linea con il perno della macchina.",
      "Metti il rullo appena sopra la caviglia e afferra le maniglie laterali.",
      "Distendi le gambe buttando fuori l'aria e fermati un secondo in alto.",
      "Scendi lentamente senza far toccare i pesi."
    ],
    err: ["Calciare il peso di slancio", "Sollevare il sedere dal sedile", "Lasciar cadere le gambe"],
    libero: "Sedia al muro: schiena contro la parete, ginocchia ad angolo retto, tieni 30-45 secondi.",
    fasi: ["Distendi, butta fuori l'aria", "Scendi piano, inspira"],
    fig: { at: [72, 80], a: [100, -105, -65, 0, -98], b: [100, -105, -65, 0, -4], st: [[58, 87, 96, 87, 6], [58, 82, 50, 40, 6], [78, 89, 78, 124, 3]], item: "pad", on: "foot", hl: ["th"], floor: 126 }
  },
  squat: {
    n: "Squat con bilanciere", tipo: "Bilanciere", m: "Cosce e glutei",
    s: 3, r: 15, rec: 120, kg: "Kg totali, bilanciere incluso",
    passi: [
      "Appoggia il bilanciere sulla parte alta della schiena, non sul collo, e stacca dal supporto.",
      "Piedi larghi quanto le spalle, punte leggermente in fuori.",
      "Scendi come per sederti su una sedia, petto alto e schiena dritta.",
      "Arriva con le cosce circa parallele a terra, poi risali spingendo con tutto il piede."
    ],
    err: ["Ginocchia che cadono verso l'interno", "Talloni che si staccano da terra", "Schiena che si arrotonda in basso"],
    sicurezza: "Lavora nel rack con i fermi di sicurezza regolati poco sotto il punto più basso.",
    libero: "Squat senza peso, braccia tese in avanti per l'equilibrio. Se serve, siediti e rialzati da una panca.",
    fasi: ["Scendi, inspira", "Risali, butta fuori l'aria"],
    fig: { anchor: "foot", at: [98, 128], a: [88, -112, 70, -88, -92], b: [56, -125, 62, -6, -112], item: "bar", on: "sh", hl: ["th"], floor: 132 }
  },
  affondi: {
    n: "Affondi", tipo: "Pesi liberi o corpo libero", m: "Cosce e glutei",
    s: 3, r: 8, rec: 120, kg: "Kg di ogni manubrio, 0 se senza", lato: "gamba", corpo: true,
    passi: [
      "In piedi, busto dritto. Se vuoi carico, tieni un manubrio per mano.",
      "Fai un passo lungo in avanti.",
      "Scendi in verticale finché il ginocchio dietro sfiora il pavimento.",
      "Spingi con il tallone davanti per risalire. Finite le ripetizioni, cambia gamba."
    ],
    err: ["Passo troppo corto", "Ginocchio davanti che cade verso l'interno", "Busto che si piega in avanti"],
    libero: "Falli senza manubri, con le mani sui fianchi. Se perdi l'equilibrio, tieniti a un appoggio.",
    fasi: ["Scendi in verticale, inspira", "Risali, butta fuori l'aria"],
    fig: { anchor: "foot", at: [118, 126], a: [90, -92, -88, -60, -70, 0, -115, -130], b: [90, -92, -88, -5, -90, 0, -97, -172], item: "db", hl: ["th"], floor: 130 }
  },
  pressa: {
    n: "Pressa orizzontale monopodalica", tipo: "Macchinario", m: "Cosce e glutei",
    s: 3, r: 12, rec: 120, kg: "Peso sul pacco", lato: "gamba",
    nota: "«Monopodalica» vuol dire con una gamba sola. Parti con meno della metà del peso che useresti con due gambe.",
    passi: [
      "Siediti con la schiena ben appoggiata e metti un piede al centro della pedana.",
      "L'altra gamba resta a riposo, fuori dalla pedana.",
      "Spingi con tutto il piede fino a distendere quasi del tutto la gamba.",
      "Torna piano fino a circa 90 gradi al ginocchio. Poi cambia gamba."
    ],
    err: ["Bloccare di colpo il ginocchio a gamba tesa", "Ginocchio che cade verso l'interno", "Staccare il bacino dal sedile"],
    libero: "Step su un gradino: sali con una gamba sola, scendi piano, poi cambia.",
    fasi: ["Spingi, butta fuori l'aria", "Torna piano, inspira"],
    fig: { at: [66, 92], a: [112, -80, -40, 52, -38, 82, -8, -84], b: [112, -80, -40, 12, 3, 88, -8, -84], st: [[52, 99, 88, 99, 6], [52, 94, 34, 50, 6], [70, 101, 70, 124, 3]], item: "plate", on: "foot", hl: ["th"], floor: 126 }
  },
  legprono: {
    n: "Leg curl prono", tipo: "Macchinario", m: "Parte dietro della coscia",
    s: 3, r: 8, rec: 60, kg: "Peso sul pacco",
    nota: "«Prono» vuol dire sdraiato a pancia in giù.",
    passi: [
      "Sdraiati a pancia in giù con le ginocchia appena fuori dal cuscino.",
      "Metti il rullo appena sopra i talloni e afferra le maniglie.",
      "Piega le gambe portando i talloni verso i glutei, buttando fuori l'aria.",
      "Scendi lentamente fin quasi a gambe distese."
    ],
    err: ["Sollevare il bacino dal cuscino", "Usare lo slancio", "Lasciar cadere il peso"],
    libero: "Ponte con talloni scorrevoli: sulla schiena, bacino sollevato, fai scivolare i talloni avanti e indietro su un panno.",
    fasi: ["Piega, butta fuori l'aria", "Scendi piano, inspira"],
    fig: { at: [105, 84], a: [180, -78, -120, 0, -3, -80], b: [180, -78, -120, 0, 98, 10], st: [[44, 92, 128, 92, 6], [60, 94, 60, 124, 3], [116, 94, 116, 124, 3]], item: "pad", on: "foot", hl: ["th"], floor: 126 }
  },
  legseduto: {
    n: "Leg curl seduto", tipo: "Macchinario", m: "Parte dietro della coscia",
    s: 3, r: 10, rec: 60, kg: "Peso sul pacco",
    passi: [
      "Regola lo schienale: ginocchia in linea con il perno della macchina.",
      "Blocca le cosce con il cuscino sopra e metti il rullo dietro le caviglie.",
      "Porta i talloni sotto il sedile buttando fuori l'aria.",
      "Torna lentamente fin quasi a gambe distese."
    ],
    err: ["Staccare la schiena dallo schienale", "Muoversi a scatti", "Lasciar tornare il peso senza controllo"],
    libero: "Ponte per glutei: sulla schiena, talloni a terra lontani dal sedere, solleva il bacino e scendi piano.",
    fasi: ["Piega, butta fuori l'aria", "Torna piano, inspira"],
    fig: { at: [72, 80], a: [100, -105, -65, 0, -5], b: [100, -105, -65, 0, -112], st: [[58, 87, 96, 87, 6], [58, 82, 50, 40, 6], [78, 89, 78, 124, 3], [84, 72, 98, 72, 6]], item: "pad", on: "foot", hl: ["th"], floor: 126 }
  },
  polpacci: {
    n: "Polpacci alla pressa orizzontale", tipo: "Macchinario", m: "Polpacci",
    s: 4, r: 20, rec: 60, kg: "Peso sul pacco",
    passi: [
      "Siediti alla pressa e appoggia solo la parte davanti dei piedi sul bordo basso della pedana.",
      "Distendi le gambe lasciando le ginocchia appena morbide.",
      "Spingi con le punte allungando le caviglie più che puoi.",
      "Torna piano finché senti tirare il polpaccio."
    ],
    err: ["Piegare le ginocchia per spingere", "Movimento corto e veloce", "Piedi troppo sul bordo: rischiano di scivolare"],
    libero: "Sali sulle punte in piedi su un gradino, tieni un secondo in alto e scendi con i talloni sotto il livello del gradino.",
    fasi: ["Spingi con le punte", "Torna piano"],
    fig: { at: [58, 92], a: [112, -80, -40, 6, 2, 112], b: [112, -80, -40, 6, 2, 38], st: [[44, 99, 80, 99, 6], [44, 94, 26, 50, 6], [62, 101, 62, 124, 3]], item: "plate", on: "toe", hl: ["sh"], floor: 126 }
  },
  lat: {
    n: "Lat machine", tipo: "Macchinario", m: "Dorsali e bicipiti",
    s: 5, r: 5, rec: 90, kg: "Peso sul pacco",
    nota: "«5x5» vuol dire 5 serie da 5 ripetizioni: poche ripetizioni, quindi un peso più impegnativo del solito, sempre controllato.",
    passi: [
      "Blocca le cosce sotto i cuscini e impugna la barra più larga delle spalle.",
      "Petto in fuori e busto appena inclinato indietro.",
      "Tira la barra verso la parte alta del petto, portando i gomiti in basso.",
      "Risali lentamente fino a distendere le braccia."
    ],
    err: ["Tirare la barra dietro la nuca", "Dondolare con il busto", "Tirare solo di braccia"],
    libero: "Trazioni alla sbarra, anche con un elastico che ti aiuta a salire.",
    fasi: ["Tira giù, butta fuori l'aria", "Risali piano, inspira"],
    fig: { at: [80, 92], a: [93, 74, 82, 0, -90], b: [102, -62, 88, 0, -90], st: [[66, 99, 98, 99, 6], [82, 101, 82, 124, 3], [92, 84, 106, 84, 6]], cable: [90, -8], item: "grip", hl: ["torso", "ua"], floor: 126 }
  },
  pulley: {
    n: "Pulley con maniglia", tipo: "Cavi", m: "Dorsali e centro della schiena",
    s: 3, r: 10, rec: 60, kg: "Peso sul pacco",
    passi: [
      "Siediti con i piedi sulle pedane e le ginocchia leggermente piegate.",
      "Afferra la maniglia a braccia tese, schiena dritta.",
      "Tira la maniglia verso la pancia e avvicina le scapole.",
      "Torna piano fino a distendere le braccia, senza piegarti in avanti."
    ],
    err: ["Tirare buttandosi indietro con la schiena", "Schiena curva", "Spalle alte verso le orecchie"],
    libero: "Rematore inverso: appeso sotto una barra bassa, corpo dritto, porta il petto verso la barra.",
    fasi: ["Tira, butta fuori l'aria", "Torna piano, inspira"],
    fig: { at: [62, 98], a: [86, -14, -8, 12, -14, 80], b: [94, -132, 6, 12, -14, 80], st: [[42, 105, 104, 105, 6], [54, 107, 54, 124, 3], [96, 107, 96, 124, 3], [128, 82, 128, 112, 4], [178, 50, 178, 124, 4]], cable: [176, 76], item: "grip", hl: ["torso", "ua"], floor: 126 }
  },
  rematore: {
    n: "Rematore con bilanciere presa larga", tipo: "Bilanciere", m: "Dorsali e centro della schiena",
    s: 3, r: 12, rec: 60, kg: "Kg totali, bilanciere incluso",
    passi: [
      "In piedi, impugna il bilanciere più largo delle spalle con i palmi verso di te.",
      "Piega un po' le ginocchia e inclina il busto in avanti dai fianchi, schiena dritta.",
      "Tira il bilanciere verso la parte bassa del petto, stringendo le scapole.",
      "Scendi lentamente fino a distendere le braccia."
    ],
    err: ["Curvare la schiena", "Alzare il busto a ogni ripetizione", "Usare un peso che ti costringe allo slancio"],
    sicurezza: "Se senti fastidio alla zona lombare, fermati e riduci il peso.",
    libero: "Rematore inverso sotto una barra bassa, con presa larga.",
    fasi: ["Tira, butta fuori l'aria", "Scendi piano, inspira"],
    fig: { anchor: "foot", at: [92, 128], a: [24, -90, -90, -66, -102], b: [24, -188, -82, -66, -102], item: "bar", hl: ["torso", "ua"], floor: 132 }
  },
  trazioni: {
    n: "Trazioni controllate", tipo: "Corpo libero", m: "Dorsali e bicipiti",
    s: 3, r: 10, rec: 60, kg: "Kg aggiunti, se ne usi", corpo: true,
    nota: "«Controllate» vuol dire senza slancio: sali in circa 2 secondi e scendi in circa 3.",
    passi: [
      "Appenditi alla sbarra con le mani poco più larghe delle spalle.",
      "Stringi la pancia e porta le spalle lontano dalle orecchie.",
      "Tira finché il mento supera la sbarra.",
      "Scendi lentamente fino a braccia distese."
    ],
    err: ["Dondolare con le gambe", "Fermarsi a metà discesa", "Lasciarsi cadere"],
    libero: "È già a corpo libero. Se non arrivi a 10, usa un elastico o la macchina per trazioni assistite, oppure fai solo la discesa lenta.",
    fasi: ["Sali, butta fuori l'aria", "Scendi in 3 secondi, inspira"], dur: [1.8, 2.8],
    fig: { anchor: "hand", at: [100, 8], a: [90, 88, 90, -84, -165], b: [84, -52, 84, -84, -165], st: [[62, 8, 138, 8, 5]], item: "grip", hl: ["torso", "ua"] }
  },
  shoulder: {
    n: "Shoulder press", tipo: "Macchinario", m: "Spalle e tricipiti",
    s: 3, r: 12, rec: 60, kg: "Peso sul pacco",
    passi: [
      "Regola il sedile: le maniglie devono stare all'altezza delle spalle.",
      "Schiena appoggiata, pancia contratta, piedi a terra.",
      "Spingi verso l'alto buttando fuori l'aria, senza bloccare i gomiti.",
      "Scendi piano fino all'altezza delle orecchie o delle spalle."
    ],
    err: ["Inarcare la schiena", "Portare la testa in avanti", "Scendere troppo veloce"],
    libero: "Piegamenti a V: mani e piedi a terra, sedere in alto, porta la testa verso il pavimento e risali.",
    fasi: ["Spingi su, butta fuori l'aria", "Scendi piano, inspira"],
    fig: { at: [70, 90], a: [93, -58, 92, 0, -90], b: [93, 78, 92, 0, -90], st: SEAT, lever: [140, 40], item: "grip", hl: ["ua"], floor: 126 }
  },
  laterali: {
    n: "Alzate laterali ai cavi, un braccio", tipo: "Cavi", m: "Parte laterale della spalla",
    s: 3, r: 10, rec: 60, kg: "Peso sul pacco", lato: "braccio",
    passi: [
      "Metti il cavo in basso e mettiti di fianco alla macchina.",
      "Afferra la maniglia con la mano più lontana: il cavo passa davanti al corpo.",
      "Con il gomito appena piegato, solleva il braccio di lato fino all'altezza della spalla.",
      "Scendi lentamente. Finite le ripetizioni, cambia braccio."
    ],
    err: ["Salire oltre la spalla", "Alzare la spalla verso l'orecchio", "Inclinare il busto per aiutarsi"],
    fasi: ["Solleva, butta fuori l'aria", "Scendi piano, inspira"], vista: "Vista di fronte",
    fig: { v: "front", at: [100, 74], a: { ua: -80, fa: -88, ua2: -78, fa2: -88 }, b: { ua: 2, fa: 6, ua2: -78, fa2: -88 }, st: [[36, 20, 36, 134, 4]], cable: [38, 128], item: "grip", solo: true, hl: ["ua"], floor: 136 }
  },
  arnold: {
    n: "Arnold press", tipo: "Pesi liberi", m: "Spalle",
    s: 3, r: 8, rec: 60, kg: "Kg di ogni manubrio",
    passi: [
      "Seduto con la schiena appoggiata, manubri davanti al viso e palmi verso di te.",
      "Apri i gomiti verso l'esterno mentre inizi a salire, ruotando i polsi.",
      "Arriva in alto con le braccia quasi tese e i palmi in avanti.",
      "Scendi facendo il percorso inverso, fino a rivedere i palmi."
    ],
    err: ["Fare rotazione e spinta in due tempi staccati", "Inarcare la schiena", "Far sbattere i manubri in alto"],
    fasi: ["Ruota e spingi su", "Scendi e ruota indietro"], vista: "Vista di fronte",
    fig: { v: "front", sit: true, at: [100, 92], a: { ua: -84, fa: 86 }, b: { ua: 70, fa: 96 }, st: [[80, 99, 120, 99, 6]], item: "db", hl: ["ua"], floor: 126 }
  },
  deltpost: {
    n: "Pec deck deltoide posteriore", tipo: "Macchinario", m: "Parte dietro della spalla",
    s: 3, r: 10, rec: 60, kg: "Peso sul pacco",
    passi: [
      "Siediti al contrario, con il petto contro lo schienale.",
      "Regola le maniglie all'altezza delle spalle e afferrale a braccia quasi tese.",
      "Apri le braccia verso l'esterno finché sono in linea con le spalle.",
      "Torna piano senza far toccare i pesi."
    ],
    err: ["Staccare il petto dal cuscino", "Piegare i gomiti e tirare con la schiena", "Alzare le spalle"],
    libero: "A pancia in giù con le braccia a T, solleva le mani da terra stringendo le scapole e tieni 2 secondi.",
    fasi: ["Apri, butta fuori l'aria", "Torna piano, inspira"], vista: "Vista dall'alto",
    fig: { v: "top", at: [100, 88], a: { ua: 78, fa: 92 }, b: { ua: 2, fa: 10 }, st: [[84, 72, 116, 72, 7]], item: "grip", hl: ["shoulders"] }
  },
  frontali: {
    n: "Alzate frontali con disco", tipo: "Pesi liberi", m: "Parte davanti della spalla",
    s: 3, r: 12, rec: 60, kg: "Kg del disco",
    passi: [
      "In piedi, tieni un disco con due mani ai lati, davanti alle cosce.",
      "Pancia contratta e gomiti appena piegati.",
      "Solleva il disco davanti a te fino all'altezza delle spalle.",
      "Scendi lentamente, controllando il peso."
    ],
    err: ["Dondolare con la schiena", "Salire molto sopra le spalle", "Lasciar cadere il disco in discesa"],
    fasi: ["Solleva, butta fuori l'aria", "Scendi piano, inspira"],
    fig: { at: [88, 74], a: [90, -82, -74, -88, -92], b: [90, -4, 4, -88, -92], item: "disc", hl: ["ua"], floor: 136 }
  },
  abdominal: {
    n: "Abdominal machine", tipo: "Macchinario", m: "Addome",
    s: 4, r: 30, rec: 60, kg: "Peso sul pacco",
    passi: [
      "Regola il sedile e afferra le maniglie, con i piedi fermi.",
      "Parti con la schiena appoggiata.",
      "Chiudi il busto in avanti accorciando la pancia e buttando fuori l'aria.",
      "Torna indietro piano, senza lasciare la tensione."
    ],
    err: ["Tirare con le braccia", "Muoversi veloce con lo slancio", "Caricare troppo: con 30 ripetizioni serve un peso leggero"],
    libero: "Crunch a terra: solleva testa e spalle accorciando la pancia, poi scendi piano.",
    fasi: ["Chiudi, butta fuori l'aria", "Torna piano, inspira"],
    fig: { at: [70, 90], a: [97, 2, 118, 0, -90], b: [55, -40, 76, 0, -90], st: SEAT, item: "grip", hl: ["torso"], floor: 126 }
  },
  stretching: {
    n: "Stretching", tipo: "Corpo libero", m: "Muscoli allenati oggi", stretch: true,
    s: 1, r: 1, rec: 0,
    passi: [],
    err: ["Molleggiare", "Arrivare al dolore: devi sentire tirare, non far male", "Trattenere il respiro"],
    fasi: ["Allungati piano e respira", "Rilascia"],
    fig: { at: [70, 112], a: [95, -30, -10, 0, 0, 80], b: [48, -12, -22, 0, 0, 80], st: [[40, 120, 160, 120, 4]], hl: ["torso"], floor: 124 }
  }
};

const STRETCH = {
  A: [
    "Petto: avambraccio contro lo stipite di una porta, ruota il busto dalla parte opposta. 30 secondi per lato.",
    "Tricipiti: mano dietro la testa, spingi piano il gomito con l'altra mano. 30 secondi per braccio.",
    "Bicipiti: braccio teso indietro con la mano a una parete, palmo appoggiato. 30 secondi per braccio."
  ],
  B: [
    "Davanti della coscia: in piedi, tallone verso il gluteo. 30 secondi per gamba.",
    "Dietro della coscia: seduto a gambe tese, allungati verso i piedi. 30 secondi, 2 volte.",
    "Polpacci: mani al muro, gamba dietro tesa e tallone a terra. 30 secondi per gamba.",
    "Glutei: sdraiato, caviglia sul ginocchio opposto, tira la coscia verso di te. 30 secondi per lato."
  ],
  C: [
    "Dorsali: in ginocchio, siediti sui talloni e allunga le braccia in avanti a terra. 30 secondi, 2 volte.",
    "Spalle: porta un braccio teso davanti al petto e avvicinalo con l'altro. 30 secondi per braccio.",
    "Addome: a pancia in giù, solleva il petto appoggiandoti sugli avambracci. 30 secondi."
  ]
};

const SCHEDA_BASE = {
  A: { titolo: "Petto e braccia", es: ["tapis1", "chest", "croci", "pectoral", "panca", "stretta", "pushdown", "curl", "martello", "concentrato", "plank", "stretching", "tapis2"] },
  B: { titolo: "Gambe e addome", es: ["tapis1", "hyper", "crunch", "legext", "squat", "affondi", "pressa", "legprono", "legseduto", "polpacci", "stretching", "tapis2"] },
  C: { titolo: "Schiena e spalle", es: ["tapis1", "lat", "pulley", "rematore", "trazioni", "shoulder", "laterali", "arnold", "deltpost", "frontali", "abdominal", "stretching", "tapis2"] }
};

const GLOSSARIO = [
  ["Ripetizione", "Un movimento completo, andata e ritorno. Una spinta in avanti e il ritorno alla chest press è 1 ripetizione."],
  ["Serie", "Un gruppo di ripetizioni fatte di fila, senza fermarti."],
  ["3x10", "3 serie da 10 ripetizioni. Fai 10 movimenti, riposi, altri 10, riposi, ultimi 10. Il primo numero sono sempre le serie."],
  ["4x1 minuto", "4 serie da 1 minuto: qui conti il tempo, non i movimenti."],
  ["Recupero", "Il riposo tra una serie e l'altra. Sulla tua scheda è in minuti: 1 vuol dire 1 minuto, 2 vuol dire 2 minuti, 01.30.00 vuol dire 1 minuto e 30 secondi."],
  ["Carico", "Il peso che usi, in chili. Con i manubri scrivi il peso di uno solo. Con il bilanciere scrivi il totale, barra compresa: quella olimpica pesa di solito 20 kg."],
  ["Come scegliere il carico", "Prendi un peso con cui finisci tutte le ripetizioni con buona tecnica, sentendo che potresti farne ancora 2 circa. Se finisci facile tutte le serie, la volta dopo aumenta di poco."],
  ["Negativa", "La fase in cui il peso scende o torna indietro. «Con negativa» vuol dire farla lentamente, in 3-4 secondi."],
  ["P. piana, p. stretta, p. larga", "Panca piana, presa stretta e presa larga. La presa è la distanza tra le mani sulla barra."],
  ["Un br", "Un braccio alla volta. Fai tutte le ripetizioni con un braccio, poi con l'altro."],
  ["Monopodalica", "Con una gamba alla volta."],
  ["Prono", "Sdraiato a pancia in giù."],
  ["Macchinario", "Attrezzo che guida il movimento. Regola il sedile e scegli il peso spostando il perno nel pacco pesi."],
  ["Cavi", "Maniglie collegate ai pesi con un cavo. Il movimento è più libero, quindi devi stabilizzarti tu."],
  ["Riscaldamento", "15-20 minuti di tapis roulant prima dei pesi. Prima del primo esercizio pesante fai anche una serie leggera."],
  ["Pendenza 10, passo 5", "Sul tapis roulant: pendenza (INCLINE) a 10 e velocità (SPEED) a 5 km/h, cioè una camminata svelta in salita."]
];
