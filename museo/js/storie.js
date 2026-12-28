// ogni palazzo della piazza apre una scena
const PORTE = ['spazi', 'galleria', 'caffe', 'collezione', 'scuola', 'studio', 'recensioni', 'aste', 'libri', 'oggetti', 'riuso', 'piero', 'scuola', 'certificati', 'eredita', 'critici'];
// le città sorelle: raggiungibili a piedi dai ponti (i = punta della stella). Nomi di prova, da confermare.
const SORELLE = [
  { i: 2, id: 'vetro', nome: 'Città della Scienza', txt: 'Costole bianche, volte di vetro e specchi d’acqua. Al centro un occhio che guarda il cielo.', tinte: ['#e9d8c0', '#cfe0dc', '#e6bfa0', '#dcd2e2'] },
  { i: 4, id: 'mosaico', nome: 'Città Classica', txt: 'Colonne, timpani e pietra chiara. Al centro un tempio rotondo con la cupola di maioliche.', tinte: ['#f0dcae', '#e3a36e', '#f3ead6', '#c9b27e'] },
  { i: 6, id: 'legno', nome: 'Città del Legno', txt: 'Una torre d’assi intrecciate, senza un chiodo in vista. È la casa di ebanisti e intagliatori.', tinte: ['#d9b07a', '#b98352', '#e8d2a8', '#a86d48'] },
  { i: 8, id: 'luce', nome: 'Città Contemporanea', txt: 'Torri che ruotano piano dopo piano, volumi sfalsati, tetti verdi. Al centro gli anelli di luce che si accendono al tramonto.', tinte: ['#e6e3dc', '#c9cfd6', '#efe6d2', '#b7bfc9'] },
  { i: 10, id: 'seta', nome: 'Città Liberty', txt: 'Frontoni curvi, maioliche, bovindi e cupole a bulbo. Sopra la piazza le vele di seta si muovono nel vento.', tinte: ['#f0d2c2', '#dba39a', '#f3e4cf', '#c79ab0'] },
  { i: 12, id: 'collezionisti', nome: 'Città dei Grattacieli', txt: 'Torri a gradoni, taxi gialli e opere grandi come facciate. In cima agli attici si sale, si guardano le opere e ci si affaccia. Al centro la spirale dei collezionisti. Ognuno decide se la sua collezione è pubblica, privata o solo su invito.', tinte: ['#e3cfa6', '#c98f6c', '#efe2c8', '#a9b09a'] },
  { i: 14, id: 'giovani', nome: 'Città dei Giovani Artisti', txt: 'Tre quartierini in uno: mansarde grigie e caffè, una piazza porticata rossa, vicoli color ocra con i panni stesi. Al centro i cubi colorati, il primo spazio della vita.', tinte: ['#f4c95d', '#ec8a5e', '#7fb7b0', '#f3e6c8'] }
];
const FONTI = {
  nomisma: { n: 'Nomisma con Intesa Sanpaolo, 27 marzo 2025', d: '1.618 gallerie attive in Italia: il loro numero e il fatturato reale diminuiscono. Fra le cause indicate, i costi e l’IVA, allora al 22% e oggi al 5%.', u: 'https://www.nomisma.it/focus/mercato-arte-italia-aliquota-iva-piu-alta-in-europa/' },
  ubs: { n: 'Art Basel & UBS, Art Market Report 2026', d: 'Nel 2025: vendite −2% in Italia e −10% in Germania; costo delle fiere per le gallerie +9%. Nel mondo il mercato è cresciuto del 4%, in Francia del 9%.', u: 'https://theartmarket.artbasel.com/download/The-Art-Basel-and-UBS-Art-Market-Report-2026-by-Arts-Economics.pdf' },
  tan: { n: 'The Art Newspaper, 4 novembre 2026', d: 'Gallerie che chiudono o cambiano modello a Vienna.', u: 'https://www.theartnewspaper.com/2026/11/04/vienna-recession-four-galleries-in-austrian-capital-shut-shop-amid-a-tougher-market' },
  sole: { n: 'Il Sole 24 Ore, Arteconomy, 7 agosto 2026', d: 'Per le gallerie che hanno dato cifre al giornale, le fiere valgono dal 40 al 70% del fatturato annuo.', u: 'https://en.ilsole24ore.com/art/galleries-under-pressure-a-new-model-for-contemporary-art-AJY0TPe' },
  bbk: { n: 'bbk berlin, indagine sugli artisti di Berlino, aprile 2026', d: 'Solo il 5,3% di chi ha risposto è rappresentato da una galleria.', u: 'https://www.bbk-berlin.de/sites/default/files/2026-04/Paper%20Handout_ENG.pdf' }
};
// voce = registrazione di Senecio; film = scene vere del video I-Piero
const VOCI = {
 "ciao": {
  "t": "Benvenuto",
  "x": "Benvenuto. È un piacere averti qui. Io sono Senecio, la guida di I-Piero. Porto il nome di un quadro di Paul Klee, e il mio mestiere è ascoltare: gli artisti, i collezionisti, chi l’arte la guarda per la prima volta. Se vuoi, ti accompagno.",
  "d": 17.4
 },
 "mondo": {
  "t": "Un mondo da abitare",
  "x": "Le piattaforme digitali si sfogliano. I-Piero si abita. Qui cammini per le strade, entri nelle botteghe, incontri le persone. Tante città, ognuna con il suo carattere, formeranno una città sola. Gli spazi sono cinquantamila, e non ne verranno creati altri.",
  "d": 19.4
 },
 "ecosistema": {
  "t": "L’infosfera dell’arte",
  "x": "Ora guarda la città dall’alto. Non è una vetrina: è un ecosistema, un’infosfera digitale. Ogni luce è uno spazio. Artisti, collezionisti, visitatori, curatori, scuole, musei e mostre reali sono collegati fra loro, e quello che accade in un punto fa bene a tutti gli altri.",
  "d": 20.3
 },
 "crisi": {
  "t": "Perché serve un sistema nuovo",
  "x": "Ti parlo con sincerità, e con le fonti. Nomisma, con Intesa Sanpaolo, nel 2025 ha contato 1.618 gallerie in Italia e scrive che il loro numero e il loro fatturato reale diminuiscono. Il rapporto Art Basel e UBS del 2026 dice che nel 2025 le vendite sono scese del 2% in Italia e del 10% in Germania, mentre alle gallerie le fiere sono costate il 9% in più. The Art Newspaper, a novembre 2026, ha raccontato gallerie che chiudono a Vienna.",
  "d": 35.4
 },
 "esclusi": {
  "t": "Chi resta fuori",
  "x": "Il punto non è la bravura dei galleristi. È lo spazio che manca, il tempo che manca, il denaro che manca. A Berlino, una delle capitali dell’arte in Europa, l’associazione degli artisti bbk ha chiesto a chi ci lavora: solo il 5,3% ha una galleria che lo rappresenta. E gli altri? Per loro nasce I-Piero.",
  "d": 22.5
 },
 "possibilita": {
  "t": "Una possibilità per tutti",
  "x": "I-Piero non pretende di dire chi entrerà nella storia dell’arte. Vuole dare a tutti gli artisti la possibilità di mostrare le proprie opere a quanti più visitatori possibile, e di aumentare così le probabilità di vendere. La vendita non te la promette nessuno. La possibilità, sì.",
  "d": 18.5
 },
 "recensioni": {
  "t": "Il tuo giudizio conta",
  "x": "Qui la recensione del visitatore conta come il giudizio di critici e curatori, che in città ci saranno. Non serve un titolo per emozionarsi davanti a un’opera. Guardi, scrivi quello che senti, e la tua voce accompagna il percorso dell’artista.",
  "d": 15.6
 },
 "incontro": {
  "t": "Senecio presenta",
  "x": "Mi piace far incontrare le persone. Imparo i tuoi gusti, ti presento gli artisti che cercavi e forse non conoscevi. Poi mi faccio da parte: artista e collezionista si stringono la mano, e fra loro non c’è nessuno.",
  "d": 14.7
 },
 "aste": {
  "t": "La Casa d’Aste",
  "x": "Questa è la Casa d’Aste di I-Piero. Puoi partecipare in sala, oppure collegarti da qualunque parte del mondo. E quando l’asta è finita, il Market resta aperto: giorno e notte.",
  "d": 11.7
 },
 "piero": {
  "t": "Guadagnare Piero",
  "x": "In città il tempo ha un valore, e la moneta si chiama Piero. La guadagni frequentando la città, scrivendo recensioni, andando alle inaugurazioni, giocando, invitando gli amici. E quando trovi l’opera che ami, puoi pagarne fino a metà con i tuoi Piero. Non si cambiano in denaro: servono a vivere l’arte.",
  "d": 20.6
 },
 "semplice": {
  "t": "Comprare arte, con semplicità",
  "x": "Oggi prenoti un viaggio con pochi tocchi. Vogliamo che acquistare un’opera sia altrettanto semplice, e più vantaggioso. Il prezzo non sarà un mistero: la quotazione terrà conto delle mostre, degli anni di attività, dei cataloghi, e anche delle ore di lavoro che l’artista ha dedicato a quell’opera.",
  "d": 18.7
 },
 "certificati": {
  "t": "Autentico, per sempre",
  "x": "Ogni opera porta con sé la sua storia. Il certificato di autenticità con la firma dell’artista, la registrazione su blockchain, e per fotografie e sculture stampabili il numero di copie deciso dall’artista. Prima di acquistare, provi l’opera sulla parete di casa, a misura reale.",
  "d": 18.8
 },
 "galleria": {
  "t": "La tua galleria, aperta sempre",
  "x": "Il tuo spazio è una galleria aperta ventiquattro ore su ventiquattro. Mandi l’invito all’inaugurazione dal telefono e arriva in tutto il mondo. Quando un visitatore entra, l’app ti avvisa, e puoi parlargli. E se hai una mostra reale, con un codice QR continua qui, anche dopo la chiusura.",
  "d": 20.1
 },
 "spazi": {
  "t": "Gli spazi, oggi",
  "x": "Gli spazi si possono acquistare già oggi. Venti metri quadrati digitali costano mille euro più IVA, e puoi anche fermarli con metà della somma. È un diritto d’uso nella città digitale: si può lasciare in eredità, affittare a un artista, rivendere. Non è un investimento con un rendimento garantito: è una casa per la tua arte.",
  "d": 21.7
 },
 "saluto": {
  "t": "La città è tua",
  "x": "Adesso cammina, vola, scegli la musica che ti fa stare bene. Quando hai bisogno di me, chiamami: ti accompagno dove vuoi. Buona passeggiata.",
  "d": 10.4
 },
 "gallerie": {
  "t": "Spazi in cui entrare",
  "x": "Entra pure, la porta è aperta. Qui trovi spazi di ogni misura: venti, trenta, sessanta e novanta metri quadrati, e due palazzi da cinquecento. Contemporanei, liberty, classici con la boiserie, anche su due piani. Cammina, guarda, e immagina le tue opere alle pareti.",
  "d": 21.0
 },
 "gioco": {
  "t": "Tesori e giochi",
  "x": "In città ci sono tesori nascosti. Segui gli indizi, apri i forzieri, gioca con le opere: ogni scoperta vale qualche Piero. E mentre giochi, impari a guardare.",
  "d": 11.9
 },
 "agenzia": {
  "t": "I-Piero Art Estate",
  "x": "Benvenuto all’agenzia I-Piero Art Estate. Un consulente ti aiuta a scegliere il tuo spazio, dalla prima galleria al palazzo. Indica il giorno e l’ora che preferisci, e prepara la tua richiesta di appuntamento.",
  "d": 14.6
 },
 "edicola": {
  "t": "L’edicola",
  "x": "Questa è l’edicola. Qui arriveranno le riviste d’arte, di design e di cultura. Intanto puoi già sfogliare i cataloghi delle nostre fiere.",
  "d": 9.4
 }
};
// la registrazione degli spazi segue i prezzi della città nuova: qui parla quella della galleria
VOCI.spazi = VOCI.galleria;
const GIRO = [
  { v: 'ciao', film: ['gusti', 'artisti', 'portici', 'coppie'] },
  { v: 'mondo', film: ['piazza', 'via', 'portici', 'sala'] },
  { v: 'crisi', film: ['portici', 'studio', 'eredita', 'via', 'mondo', 'avatar'], fonti: ['nomisma', 'ubs', 'tan', 'sole'] },
  { v: 'esclusi', film: ['avatar', 'invito', 'studio', 'prima'], fonti: ['bbk'] },
  { v: 'possibilita', film: ['coppie', 'via', 'inaugurazione', 'visore', 'sala'] },
  { v: 'ecosistema', tre: 'mondo' },
  { v: 'recensioni', film: ['recensione', 'studio', 'inaugurazione'] },
  { v: 'incontro', film: ['gusti', 'artisti', 'coppie'] },
  { v: 'piero', film: ['amici', 'forziere', 'oggetti', 'prima'] },
  { v: 'semplice', film: ['prima', 'parete', 'visore', 'libri'] },
  { v: 'aste', film: ['asta', 'mercato'] },
  { v: 'certificati', film: ['certificato', 'parete', 'artisti'] },
  { v: 'galleria', film: ['invito', 'inviti', 'inaugurazione', 'sala'] },
  { v: 'spazi', film: ['modello', 'mercato', 'piazza', 'sala', 'via'], az: ['spazi', 'Vedi gli spazi di oggi'] },
  { v: 'saluto', tre: 'volo' }
];
const OPP = [
  { g: 'Per chi crea', c: [
    { id: 'galleria', t: 'Una galleria sempre aperta', film: ['sala', 'invito', 'inviti', 'inaugurazione'], v: 'galleria', p: ['Il tuo spazio espositivo personale, aperto 24 ore su 24.', 'Inviti con QR all’inaugurazione, in tutto il mondo.', 'L’app ti avvisa quando entra un visitatore e puoi parlargli.', 'Una mostra reale continua qui anche dopo la chiusura.'] },
    { id: 'possibilita', t: 'Farsi vedere', film: ['via', 'coppie', 'inaugurazione', 'mondo'], v: 'possibilita', p: ['I-Piero non decide chi entrerà nella storia dell’arte.', 'Ogni artista mostra le opere a quanti più visitatori possibile.', 'Più persone vedono, più aumentano le probabilità di vendita. La vendita non è garantita.'] },
    { id: 'studio', t: 'Critici nel tuo studio', film: ['studio', 'avatar'], p: ['Curatori, critici e collezionisti visitano lo studio anche se vivi lontano.', 'Il tuo avatar ti rappresenta quando non sei collegato.', 'L’Indice Senecio segue il percorso dell’artista, dal seme al canone.'] },
    { id: 'certificati', t: 'Opere certificate', film: ['certificato', 'parete'], v: 'certificati', p: ['Certificato di autenticità firmato dall’artista, digitale e su carta.', 'Registrazione su blockchain e originale digitale unico.', 'Per foto e sculture stampabili, le copie le decide l’artista.'] },
    { id: 'riuso', t: 'Progetto Riuso', film: ['oggetti', 'studio'], p: ['Un oggetto consumato torna in bottega e diventa un’opera.', 'Nuovo lavoro per gli artigiani, meno cose buttate.'] } ] },
  { g: 'Per chi colleziona', c: [
    { id: 'incontro', t: 'Senecio ti presenta l’artista', film: ['gusti', 'artisti'], v: 'incontro', p: ['Impara i tuoi gusti e ti fa conoscere artisti che non avresti trovato.', 'Artista e collezionista si parlano direttamente.'], az: ['senecio', 'Fatti consigliare'] },
    { id: 'aste', t: 'La Casa d’Aste', film: ['asta', 'mercato'], v: 'aste', p: ['Partecipi in sala o collegato da ogni parte del mondo.', 'Il Re d’ItalIA Market è aperto giorno e notte.'], az: ['asta', 'Prova un’asta'] },
    { id: 'collezione', t: 'La tua Wunderkammer', film: ['parete', 'coppie', 'sala'], p: ['Una stanza delle meraviglie per la tua collezione.', 'Pubblica, privata o aperta solo a chi inviti.', 'Se vuoi, ricevi offerte da altri collezionisti.'] },
    { id: 'eredita', t: 'Consulenza ed eredità', film: ['eredita'], p: ['Avvocati, commercialisti e fiscalisti che conoscono l’arte.', 'Anche per lasciare la collezione, o lo spazio, a chi viene dopo.'] } ] },
  { g: 'Per tutti', c: [
    { id: 'recensioni', t: 'Il tuo giudizio conta', film: ['recensione', 'studio'], v: 'recensioni', p: ['La recensione del visitatore conta come il giudizio di critici e curatori.', 'Critici e curatori in città ci saranno, e la loro voce sta accanto alla tua.', 'Ogni recensione ti fa guadagnare Piero.'], az: ['recensisci', 'Scrivi una recensione di prova'] },
    { id: 'piero', t: 'Guadagnare Piero', film: ['amici', 'forziere', 'oggetti'], v: 'piero', p: ['Si guadagnano con il tempo in città, le recensioni, le inaugurazioni, i giochi e gli inviti.', 'Pagano fino al 50% di un’opera, e poi cataloghi, e-book e oggetti d’artista.', 'Sono crediti della piattaforma: non si cambiano in denaro.'], az: ['caccia', 'Cerca le monete in piazza'] },
    { id: 'semplice', t: 'Comprare arte è semplice', film: ['prima', 'parete', 'visore'], v: 'semplice', p: ['Come Booking e Airbnb per i viaggi e Amazon per gli acquisti: un posto solo, dove scegliere è facile.', 'Con i Piero paghi fino al 50% del prezzo.', 'La quotazione tiene conto di mostre, anni di attività, cataloghi e ore di lavoro sull’opera.', 'Prima provi l’opera sulla tua parete, a misura reale.'], n: 'Booking, Airbnb e Amazon sono citati solo come paragone e non hanno rapporti con I-Piero.', az: ['conto', 'Calcola con i Piero'] },
    { id: 'oggetti', t: 'Oggetti d’artista', film: ['oggetti', 'libri'], p: ['L’artista sceglie una sua opera e vede subito i gadget: tazza, maglietta, borsa, foulard, ombrello, cover.', 'Si acquisteranno anche con i Piero.'], az: ['gadget', 'Crea i gadget da un’opera'] },
    { id: 'libri', t: 'Bookshop', film: ['libri'], p: ['Cataloghi e riviste d’arte, su carta o in e-book.', 'Anche questi si pagano con i Piero.'] },
    { id: 'caffe', t: 'Caffè Liberty', film: ['caffe'], p: ['Ci si siede, si chiacchiera, nascono collaborazioni.', 'La piazza serve a questo: incontrarsi.'] },
    { id: 'scuola', t: 'Scuole e masterclass', film: ['accademia', 'visore'], p: ['Le classi visitano il museo dal banco.', 'Corsi e masterclass, in sala o da casa.'] },
    { id: 'critici', t: 'Critici e curatori', film: ['studio', 'artisti'], v: 'recensioni', p: ['In città ci saranno critici e curatori.', 'Scelgono, scrivono, visitano gli studi. Il pubblico fa lo stesso, con lo stesso peso.'] },
    { id: 'spazi', t: 'Gli spazi, oggi', film: ['modello', 'mercato', 'piazza', 'via'], v: 'spazi', p: ['20 m² digitali a € 1.000 + IVA.', 'Prenoti con metà della somma.'], az: ['spazi', 'Vedi prezzi e condizioni'] } ] }
];
// i nodi dell'infosfera: che cosa dà e che cosa riceve ciascuno
const NODI = [
  { n: 'Artisti', da: 'Opere, mostre, studi aperti.', ha: 'Visitatori da tutto il mondo e più probabilità di vendere.', o: 'galleria' },
  { n: 'Collezionisti', da: 'Attenzione e acquisti.', ha: 'Artisti che non conoscevano, certificati, una Wunderkammer.', o: 'incontro' },
  { n: 'Visitatori', da: 'Tempo e recensioni.', ha: 'Piero, e una voce che conta come quella di un critico.', o: 'recensioni' },
  { n: 'Critici e curatori', da: 'Letture, scelte, visite agli studi.', ha: 'Artisti da scoprire, ovunque si trovino.', o: 'critici' },
  { n: 'Senecio', da: 'Ascolto, consigli, incontri.', ha: 'I gusti di chi passa, per presentare meglio la volta dopo.', o: 'incontro' },
  { n: 'Casa d’Aste e Market', da: 'Un luogo dove comprare e rivendere.', ha: 'Opere certificate e pubblico collegato.', o: 'aste' },
  { n: 'Piero', da: 'Fino al 50% del prezzo di un’opera.', ha: 'Torna in circolo a ogni acquisto.', o: 'piero' },
  { n: 'Museo', da: 'Memoria: le opere scelte restano.', ha: 'Le indicazioni di pubblico, mercato, critica e Senecio.', o: 'collezione' },
  { n: 'Scuole', da: 'Occhi nuovi.', ha: 'Il museo in classe, corsi e masterclass.', o: 'scuola' },
  { n: 'Mostre reali', da: 'Un QR accanto all’opera.', ha: 'La mostra continua in città anche dopo la chiusura.', o: 'galleria' }
];
// file, titolo, autore, anni, umore. Composizioni di pubblico dominio, spartiti CC0 di Mutopia, esecuzione al computer fatta per questa città.
const MUSICHE = [
  ['gymnopedie-1', 'Gymnopédie n. 1', 'Erik Satie', '1866–1925', 'calma'], ['chiaro-di-luna', 'Clair de lune', 'Claude Debussy', '1862–1918', 'calma'], ['sogno', 'Träumerei', 'Robert Schumann', '1810–1856', 'calma'], ['aria-bach', 'Aria sulla quarta corda', 'Johann Sebastian Bach', '1685–1750', 'calma'], ['per-elisa', 'Per Elisa', 'Ludwig van Beethoven', '1770–1827', 'calma'], ['gymnopedie-3', 'Gymnopédie n. 3', 'Erik Satie', '1866–1925', 'calma'], ['preludio-do', 'Preludio in do maggiore', 'Johann Sebastian Bach', '1685–1750', 'calma'], ['valzer-brahms', 'Valzer op. 39 n. 15', 'Johannes Brahms', '1833–1897', 'calma'], ['paesi-lontani', 'Di paesi e uomini stranieri', 'Robert Schumann', '1810–1856', 'calma'],
  ['goccia', 'Preludio «La goccia»', 'Fryderyk Chopin', '1810–1849', 'cuore'], ['improvviso-sol', 'Improvviso op. 90 n. 3', 'Franz Schubert', '1797–1828', 'cuore'], ['ave-maria', 'Ave Maria', 'Franz Schubert', '1797–1828', 'cuore'], ['preludio-mi-minore', 'Preludio in mi minore', 'Fryderyk Chopin', '1810–1849', 'cuore'], ['valzer-si-minore', 'Valzer in si minore', 'Fryderyk Chopin', '1810–1849', 'cuore'], ['improvviso-mi', 'Improvviso op. 90 n. 2', 'Franz Schubert', '1797–1828', 'cuore'], ['intermezzo-brahms', 'Intermezzo op. 118 n. 2', 'Johannes Brahms', '1833–1897', 'cuore'], ['romanza-senza-parole', 'Romanza senza parole op. 19 n. 1', 'Felix Mendelssohn', '1809–1847', 'cuore'], ['gennaio', 'Gennaio, dalle Stagioni', 'Pëtr Il’ič Čajkovskij', '1840–1893', 'cuore'], ['traviata-preludio', 'La traviata, preludio', 'Giuseppe Verdi', '1813–1901', 'cuore'], ['morte-di-ase', 'La morte di Åse', 'Edvard Grieg', '1843–1907', 'cuore'],
  ['vivaldi-allegro', 'Concerto in la minore, allegro', 'Antonio Vivaldi', '1678–1741', 'festa'], ['vivaldi-largo', 'Concerto in la minore, largo', 'Antonio Vivaldi', '1678–1741', 'festa'], ['due-violini', 'Concerto per due violini, largo', 'Johann Sebastian Bach', '1685–1750', 'festa'], ['marcia-turca', 'Rondò alla turca', 'Wolfgang Amadeus Mozart', '1756–1791', 'festa'], ['scarlatti-k11', 'Sonata K 11', 'Domenico Scarlatti', '1685–1757', 'festa'], ['the-entertainer', 'The Entertainer', 'Scott Joplin', '1868–1917', 'festa'], ['re-della-montagna', 'Nell’antro del re della montagna', 'Edvard Grieg', '1843–1907', 'festa'],
  ['suite-violoncello', 'Suite n. 1 per violoncello, preludio', 'Johann Sebastian Bach', '1685–1750', 'corde'], ['arabesque-1', 'Arabesque n. 1, per arpa', 'Claude Debussy', '1862–1918', 'corde'], ['berceuse-dolly', 'Berceuse da Dolly', 'Gabriel Fauré', '1845–1924', 'corde'], ['siciliana', 'Siciliana, per chitarra', 'Gabriel Fauré', '1845–1924', 'corde'], ['lagrima', 'Lágrima', 'Francisco Tárrega', '1852–1909', 'corde'], ['greensleeves', 'Greensleeves', 'Tradizionale inglese', 'XVI secolo', 'corde'], ['sanz', 'Preludio per chitarra', 'Gaspar Sanz', '1640–1710', 'corde'],
  // canzoni d'epoca: file, titolo, autori, interprete e anno, gruppo, fonte (nome del file su Wikimedia Commons, oppure loc: e numero nel National Jukebox della Library of Congress). Tutti gli autori morti entro il 1955; incisioni pubblicate prima del 1926 oppure donate al pubblico dominio.
  ['funiculi', 'Funiculì funiculà', 'Luigi Denza e Peppino Turco', 'canta Francesco Daddi, 1906', 'napoli', 'Funiculì Funiculà Daddi 3569e.ogg'],
  ['torna-a-surriento', 'Torna a Surriento', 'Ernesto e Giambattista De Curtis', 'canta Pasquale Amato, 1914', 'napoli', 'loc:jukebox-134456'],
  ['santa-lucia', 'Santa Lucia', 'Teodoro Cottrau', 'canta Emilio de Gogorza, 1904', 'napoli', 'loc:jukebox-120749'],
  ['core-ngrato', 'Core ’ngrato', 'Salvatore Cardillo e Riccardo Cordiferro', 'cantano i Singing Sergeants, 1995', 'napoli', 'Core \'ngrato - Singing Sergeants - United States Air Force Band.mp3'],
  ['la-danza', 'La danza, tarantella napoletana', 'Gioachino Rossini e Carlo Pepoli', 'canta Enrico Caruso, 1912', 'napoli', 'Caruso-Rossini-LaDanza.ogg'],
  ['donna-mobile', 'La donna è mobile', 'Giuseppe Verdi e Francesco Maria Piave', 'canta Enrico Caruso, 1908', 'napoli', 'La Donna E Mobile Rigoletto.ogg'],
  ['vesti-la-giubba', 'Vesti la giubba', 'Ruggero Leoncavallo', 'canta Enrico Caruso, 1904', 'napoli', 'loc:jukebox-119158'],
  ['avalon', 'Avalon', 'Vincent Rose, Al Jolson e Buddy DeSylva', 'canta Charles Harrison, 1920', 'jazz', 'loc:jukebox-38740'],
  ['silver-lining', 'Look for the Silver Lining', 'Jerome Kern e Buddy DeSylva', 'cantano Elsie Baker e Charles Harrison, 1921', 'jazz', 'loc:jukebox-39266'],
  ['japanese-sandman', 'The Japanese Sandman', 'Richard Whiting e Raymond Egan', 'canta Olive Kline, 1920', 'jazz', 'loc:jukebox-37661'],
  ['nobodys-business', '’Tain’t Nobody’s Bus’ness If I Do', 'Porter Grainger e Everett Robbins', 'Sara Martin con Fats Waller al piano, 1922', 'blues', '\'tain\'t Nobody\'s Bus\'ness If I Do.ogg'],
  ['some-changes', 'There’ll Be Some Changes Made', 'Benton Overstreet e Billy Higgins', 'canta Ethel Waters, 1921', 'blues', 'Ethel Waters & The Jazz Masters - There \'ll Be Some Changes Made (78RPM ON BLACK SWAN 2021-A).opus'],
  ['swing-low', 'Swing Low, Sweet Chariot', 'Tradizionale, Wallace Willis', 'cantano i Fisk Jubilee Singers, 1909', 'blues', 'Swing Low, Sweet Chariot - Fisk Jubilee Singers (1909).mp3'],
  ['go-down-moses', 'Go Down, Moses', 'Tradizionale, arrangiamento di Harry Burleigh', 'canta Marian Anderson, 1924', 'blues', 'Go down Moses-Victor 19370-Marian Anderson.mp3'],
  ['amazing-grace', 'Amazing Grace, versione jazz', 'Tradizionale, testo di John Newton', 'banda dell’Aeronautica USA', 'blues', 'Amazing Grace (USAFB jazz vocal).ogg'],
  ['nini', 'Nini peau d’chien', 'Aristide Bruant', 'canta Aristide Bruant, 1905', 'parigi', 'Aristide Bruant Nini, peau d\'chien 1905.ogg'],
  ['charleston', 'Charleston', 'James P. Johnson e Cecil Mack', 'Arthur Gibbs and His Gang, 1923', 'strum', 'Arthur Gibbs and His Gang - Charleston.mp3'],
  ['rhapsody-in-blue', 'Rhapsody in Blue, per pianoforte', 'George Gershwin', 'esecuzione al computer di hmscomp, 2018', 'strum', 'George Gershwin\'s "Rhapsody in Blue" piano solo.ogg'],
  ['reginella', 'Reginella', 'Gaetano Lama e Libero Bovio', 'versione strumentale al computer di Pracchia-78', 'strum', 'Libero Bovio, Gaetano Lama - Reginella.ogg'],
  ['jazzin-babies', 'Jazzin’ Babies Blues', 'Richard M. Jones', 'al piano Richard M. Jones, 1923', 'strum', 'Jazzin\' Babies Blues - Richard M Jones (1923).mp3'],
  ['st-james', 'St. James Infirmary', 'Tradizionale americano', 'ottoni dell’Accademia aeronautica USA, 2011', 'strum', 'St. James Infirmary - Stellar Brass - United States Air Force Academy Band.mp3']
];
const UMORI = { napoli: 'Napoli e Caruso', jazz: 'Canzoni americane', blues: 'Blues e spiritual', parigi: 'Parigi', strum: 'Solo strumentali', calma: 'Per passeggiare', cuore: 'Per emozionarsi', festa: 'Barocco e festa', corde: 'Arpa, chitarra, violoncello' };
