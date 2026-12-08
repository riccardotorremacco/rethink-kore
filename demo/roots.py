"""ROOTS by Esposito Brothers: l'Orbita di un marchio di profumi e styling a Londra. demo/build.py sostituisce questi blocchi.
Dal dossier del vault (03-Resources/ROOTS dossier completo.md, al 2026-11-21): i fratelli Angelo e Gennaro Esposito, Vito Barbers
a Putney (1977, dal 2021 dei fratelli), catalogo e prezzi dal sito, campagna «Ciò che resta» senza sconti, prima il Regno Unito.
Tutto il resto (fornitori, rivenditori, stampa, numeri, file) è inventato per la demo.
Scelta della demo: al posto dei clienti ci sono i «Contatti» (fornitori, rivenditori, stampa), con gli stati rinominati.
"""
SLUG = 'roots'
TITLE = 'ROOTS · Orbita — demo di ReThink'
NEVER = ['Kore', 'Cortile', 'Giulia', 'Domenico', 'Luca Gallo']

JS = [
    ("['cliente', 'Clienti', 'Cliente']", "['cliente', 'Contatti', 'Contatto']"),
    ("(n < 0 ? '-€ ' : '€ ')", "(n < 0 ? '-£ ' : '£ ')"),
    ("inp('valore', x.valore != null ? eur(x.valore) : '', '€', 'decimal')", "inp('valore', x.valore != null ? eur(x.valore) : '', '£', 'decimal')"),
    ('>Scheda cliente</a>', '>Scheda</a>'),
    ('Un cliente, un file, una cosa da fare…', 'Un contatto, un file, una cosa da fare…'),
    ('o con il nome del cliente.', 'o con il nome del contatto.'),
    ("composer(id, \"＋ Registra un contatto: com'è andata?\")", "composer(id, \"＋ Registra una call o una mail: com'è andata?\")"),
    ("<h2>Contatti<span>${ev.length}", "<h2>Cronologia<span>${ev.length}"),
    ('<div><span>Ultimo contatto</span>', '<div><span>Ultima volta</span>'),
    ("Ancora niente. Il primo contatto si registra qui sopra.", "Ancora niente. La prima call si registra qui sopra."),
]

BLOCKS = {
'KEY': "const KEY='roots-demo-v41';",
'SPACE': "const SPACE={name:'ROOTS',color:'#111111',me:'A'};",
'PEOPLE': "const PEOPLE={A:{n:'Angelo Esposito',admin:true},G:{n:'Gennaro Esposito',admin:true}};",
'WORDS': "const WORDS={clienti:'Contatti'};",
'LOGIN': "const LOGIN={email:'angelo@rootsbyesposito.com'};",
'FASI': "const FASI={nuovo:{label:'Da contattare'},proposta:{label:'Primo contatto'},trattativa:{label:'In trattativa'},attivo:{label:'Attivo'}};",
'SHORTCUTS': "const SHORTCUTS=[['#/brain/northbox','Northbox Packaging'],['#/brain/campagna','Campagna «Ciò che resta»']];",
'MANIFEST': r"""const MANIFEST=`ROOTS by Esposito Brothers: profumi e prodotti per capelli, fatti per restare. Lo hanno fondato Angelo e Gennaro Esposito, che dal 2021 portano avanti anche Vito Barbers, la bottega di Putney.

## Cosa vendiamo
- Eau de parfum 50 ml a £45: Rouge, Bloom, Dolce, Noir, Amalfi. Mini 10 ml a £12.
- Styling e cura da £15 a £21: clay, paste, pomade, oli.
- Online sul nostro sito, in bottega da Vito e da pochi rivenditori scelti.

## Come lavoriamo
- **Niente sconti.** Non in saldo: fatto per restare. Al posto del prezzo, un regalo o la confezione.
- Prima il Regno Unito, poi l'Italia.
- La bottega dimostra, il marchio vende.

## Per gli agenti
- Scrivete in italiano, frasi brevi. I nomi di prodotti e persone restano come sono.
- Quello che deducete lo segnate «da confermare». Mai una data di consegna a un cliente senza l'ok di Angelo o Gennaro.`;""",
'SATS': r"""const SATS=[
 {id:'northbox',kind:'cliente',name:'Northbox Packaging',parent:null,fase:'attivo',owner:'A',valore:null,contatto:'Tom Hale, account manager',upd:H(3),fields:[['Tipo','Fornitore'],['Cosa','Scatole regalo e astucci']],
  body:`Fa le nostre scatole regalo e gli astucci dei profumi, a Londra. Lavoriamo con loro da un anno.

- **Chi decide:** Tom Hale, l'account manager.
- **Cosa ci serve:** le scatole regalo per le feste, con il biglietto scritto a mano.
- **Cosa non si fa:** cambiare la carta senza una prova stampata (deciso il ${GM(-14)}).
- **Da sapere:** i tempi si allungano sotto le feste. Le ultime consegne sono arrivate con circa tre giorni di ritardo _(da confermare)_.`},
 {id:'prove-northbox',kind:'altro',name:'Prove di stampa',parent:'northbox',fase:'attivo',upd:H(30),fields:[],body:''},
 {id:'lantier',kind:'cliente',name:'Maison Lantier',parent:null,fase:'attivo',owner:'A',valore:null,contatto:'Claire Moreau',upd:H(50),fields:[['Tipo','Fornitore'],['Cosa','Essenze dei profumi']],
  body:`Le essenze delle eau de parfum, da Grasse.\n\n- **Chi decide:** Claire Moreau.\n- **Da sapere:** per Noir servono otto settimane.`},
 {id:'grooming',kind:'cliente',name:'The Grooming Room',parent:null,fase:'trattativa',owner:'G',valore:3600,contatto:'Sam Okafor, titolare',upd:H(26),fields:[['Tipo','Rivenditore'],['Dove','Richmond']],
  body:`Barbiere di alto livello a Richmond. Vuole tenere profumi e styling in negozio.\n\n- **Chi decide:** Sam Okafor.\n- **Cosa vuole:** un espositore piccolo e i tester.\n- **A che punto siamo:** proposta mandata, aspettiamo la risposta.`},
 {id:'baldi',kind:'cliente',name:'Vetreria Baldi',parent:null,fase:'attivo',owner:'G',valore:null,contatto:'Marco Baldi',upd:H(75),fields:[['Tipo','Fornitore'],['Cosa','Flaconi da 50 e 10 ml']],
  body:`I flaconi, dalla Toscana.\n\n- **Chi decide:** Marco Baldi.\n- **Da sapere:** ordine minimo 1.000 pezzi.`},
 {id:'hartley',kind:'cliente',name:'Hartley & Sons',parent:null,fase:'proposta',owner:'G',valore:2400,contatto:'James Hartley',upd:H(98),fields:[['Tipo','Rivenditore'],['Dove','Clapham']],
  body:`Barbiere di famiglia a Clapham. Interessato allo styling, non ai profumi.`},
 {id:'ledger',kind:'cliente',name:'The Gent\'s Ledger',parent:null,fase:'pausa',owner:'A',valore:null,contatto:'Olivia Price, redazione',upd:H(400),fields:[['Tipo','Stampa'],['Cosa','Newsletter di stile maschile']],
  body:`Newsletter di stile maschile. Ci risentiamo a gennaio per la guida ai profumi.`},
 {id:'lowe',kind:'cliente',name:'Studio Lowe',parent:null,fase:'chiuso',owner:'A',valore:null,contatto:'Hannah Lowe, fotografa',upd:H(120),fields:[['Tipo','Collaborazione'],['Cosa','Foto prodotto']],
  body:`Le foto prodotto del sito. Lavoro finito e pagato.`},
 {id:'vomero',kind:'cliente',name:'Salone Vomero',parent:null,fase:'nuovo',owner:'G',valore:null,contatto:'Ciro Amato',upd:H(150),fields:[['Tipo','Rivenditore'],['Dove','Napoli']],
  body:`Barbiere a Napoli, amico di famiglia. Primo rivenditore in Italia, se va.`},
 {id:'vito',kind:'altro',name:'Vito Barbers, la bottega',parent:null,fase:'attivo',owner:'G',icon:'persone',upd:H(40),fields:[['Dove','Putney, Londra SW15'],['Instagram','@vito_barbers']],
  body:`Il barbiere di Putney aperto nel 1977 da Vito, dal 2021 di Angelo e Gennaro. Vende anche ROOTS al banco.`},
 {id:'campagna',kind:'progetto',name:'Campagna «Ciò che resta»',parent:null,fase:'attivo',owner:'A',upd:H(28),fields:[['Scadenza','6 gennaio']],
  body:`La campagna delle feste: niente sconti, un regalo al posto del prezzo. Prima il Regno Unito, poi l'Italia.`},
 {id:'spedizioni',kind:'processo',name:'Come spediamo un ordine',parent:null,fase:'attivo',owner:'G',upd:H(300),fields:[],
  body:`Dall'ordine sul sito al pacco con il biglietto scritto a mano.`},
 {id:'riunioni',kind:'altro',name:'Riunioni del lunedì',parent:null,fase:'attivo',owner:'A',upd:H(20),fields:[],
  body:`Il lunedì, prima di aprire la bottega. Un file per riunione.`},
 {id:'rete',kind:'altro',name:'Salvati dalla Rete',parent:null,fase:'attivo',owner:null,icon:'telescopio',upd:H(500),fields:[],
  body:`Le notizie utili salvate dalla Rete. Una per file.`},
];""",
'NOTES': r"""const NOTES=[
 {id:'ordine',sat:'northbox',title:'Ordine scatole regalo',by:'A',upd:H(3),
  body:`L'ordine delle scatole regalo per le feste.

| Cosa | Quante | Stato |
|---|---|---|
| Scatola regalo grande (EDP + styling) | 300 | In produzione |
| Scatola piccola (mini) | 200 | In produzione |
| Biglietti | 500 | Consegnati |

- [x] Prova di stampa approvata
- [ ] Data di consegna confermata`},
 {id:'incontro',sat:'northbox',title:'Incontro con Tom, '+GM(-14),by:'A',upd:H(14*24),
  body:`Da Northbox, con Tom.

## Decisioni
- **Niente cambi di carta senza una prova stampata.**
- Il nero della scatola è quello del flacone di Noir.

## Da fare
- Confermare le quantità entro la settimana.`},
 {id:'vendite',sat:'northbox',title:'Scatole e vendite',by:'A',agent:'A',upd:H(20),
  body:`Scritto dall'agente di Angelo dagli ordini del sito.

- Negli ultimi trenta giorni, 4 ordini su 10 hanno chiesto la confezione regalo.
- Le ultime due consegne di Northbox sono arrivate con **circa tre giorni di ritardo** _(da confermare)_.`},
 {id:'prova-nero',sat:'prove-northbox',title:'Prova del nero, scatola grande',by:'A',upd:H(30),
  body:`Tre prove di stampa.\n\n1. Nero troppo caldo\n2. Nero giusto, carta troppo lucida\n3. Approvata: carta opaca, nero di Noir`},
 {id:'misure',sat:'prove-northbox',title:'Misure degli astucci',by:'G',upd:H(200),body:`EDP 50 ml: 6 × 6 × 12 cm. Mini 10 ml: 3 × 3 × 8 cm.`},
 {id:'proposta-grooming',sat:'grooming',title:'Proposta per The Grooming Room',by:'G',upd:H(26),
  body:`Espositore da banco, tester dei cinque profumi, styling.\n\n- **£ 300 al mese** di ordine minimo\n- Risposta attesa per ${GM(1)}`},
 {id:'noir',sat:'lantier',title:'Riordino essenza Noir',by:'A',upd:H(75),body:`Otto settimane. Noir resta in lista d'attesa fino all'arrivo.`},
 {id:'piano',sat:'campagna',title:'Piano editoriale',by:'A',upd:H(28),
  body:`| Settimana | Contenuto |\n|---|---|\n| 1 | La mano in bottega |\n| 2 | Guida al profumo, per chi lo regala |\n| 3 | Il pacco da Napoli |\n| 4 | Ultima chiamata regalo |`},
 {id:'spedire',sat:'spedizioni',title:'Un ordine, passo per passo',by:'G',upd:H(300),
  body:`1. L'ordine arriva dal sito\n2. Si prepara in bottega, con il biglietto scritto a mano\n3. Confezione regalo se richiesta\n4. Spedizione tracciata, la mail parte da sola`},
 {id:'lunedi',sat:'riunioni',title:'Riunione di lunedì '+GM(-((new Date().getDay()+6)%7)),by:'A',upd:H(20),
  body:`- Grooming Room: aspettiamo la risposta.\n- Northbox: confermare la data delle scatole.\n- Salone Vomero: Gennaro lo chiama.`},
];""",
'TASKS': r"""const TASKS=[
 {id:'t1',sat:'northbox',title:'Confermare a Tom le quantità',who:'A',due:D(0),done:false},
 {id:'t2',sat:'hartley',title:'Mandare a James il listino styling',who:'A',due:D(-1),done:false},
 {id:'t3',sat:'campagna',title:'Reel «Il pacco da Napoli»',who:'G',due:D(2),done:false},
 {id:'t4',sat:'northbox',title:'Ritirare le scatole regalo',who:'A',due:D(3),done:false},
 {id:'t5',sat:'baldi',title:'Ordine flaconi da 10 ml',who:'G',due:D(4),done:false},
 {id:'t6',sat:'grooming',title:'Call con Sam per l\'espositore',who:'A',due:D(1),done:false},
 {id:'t7',sat:'vito',title:'Vetrina delle feste in bottega',who:'G',due:D(6),done:false},
 {id:'t8',sat:'vomero',title:'Chiamare Ciro del Salone Vomero',who:'G',due:D(9),done:false},
 {id:'t9',sat:'northbox',title:'Controllo scatole e vendite del mese',who:'A',due:D(1),done:false,prop:'A'},
 {id:'t10',sat:'lowe',title:'Pagare la fattura delle foto',who:'A',due:D(-5),done:true},
];""",
'EVENTS': r"""const EVENTS=[
 {id:'e1',sat:'northbox',kind:'mail',body:'Mandata la prova di stampa approvata',at:D(-3),by:'A'},
 {id:'e2',sat:'northbox',kind:'incontro',body:'Incontro da Northbox: niente cambi di carta senza prova',at:D(-14),by:'A'},
 {id:'e3',sat:'northbox',kind:'call',body:'Tom chiede le quantità per le feste',at:D(-30),by:'A'},
 {id:'e4',sat:'grooming',kind:'preventivo',body:'Mandata la proposta per l\'espositore',at:D(-2),by:'G'},
 {id:'e5',sat:'grooming',kind:'incontro',body:'Sam è passato in bottega a provare i profumi',at:D(-12),by:'G'},
 {id:'e6',sat:'hartley',kind:'call',body:'James vuole solo lo styling, mandare il listino',at:D(-8),by:'A'},
 {id:'e7',sat:'lantier',kind:'mail',body:'Claire conferma otto settimane per Noir',at:D(-4),by:'A'},
];""",
'NEO_IDEE': "const NEO_IDEE=['Cosa devo sapere prima della call con Tom?','Cosa c\\'è in ritardo?','Cosa ho da fare questa settimana?','A che punto sono i contatti?'];",
'NEO_QA': r"""const NEO_QA=[
 {k:/tom|northbox|scatol|call/i,a:()=>`Prima della call con **Tom Hale** ([Northbox Packaging](#/brain/northbox)):

- **Decide lui** per tempi e quantità.
- Il ${GM(-14)} avete deciso **niente cambi di carta senza una prova stampata** ([Incontro con Tom](#/brain/northbox/f/incontro)).
- Da confermargli **oggi**: le quantità ([Ordine scatole regalo](#/brain/northbox/f/ordine)): 300 grandi e 200 piccole.
- Il ritiro delle scatole è ${when(D(3))}.

Una cosa aspetta te: il controllo su scatole e vendite l'ha scritto il tuo agente e va confermato in [Agenda](#/agenda).`},
 {k:/consegn|regalo|vendit/i,a:()=>`Dal file [Scatole e vendite](#/brain/northbox/f/vendite): negli ultimi trenta giorni **4 ordini su 10** hanno chiesto la confezione regalo, e le ultime consegne di Northbox sono arrivate con **circa tre giorni di ritardo**.

Attenzione: il ritardo è una deduzione dell'agente, segnata **da confermare**. Chiedilo a Tom prima di decidere le date.`},
];""",
'AGENTE': r"""const AGENTE={nome:'Claude',
 chiede:'Ho sentito Tom di Northbox. Le scatole regalo grandi arrivano giovedì, ma sono 250 e non 300: le altre la settimana dopo. Salvalo in Orbita e ricordami di dire a Gennaro di tenerne 30 da parte per la bottega.',
 passi:[['orbita_chi_sono','Legge le regole di ROOTS'],['orbita_satellite','Legge «Northbox Packaging»: manifest, file, da fare'],['orbita_nota','Scrive il file «Call con Tom»'],['orbita_registra','Aggiunge allo storico: Call'],['orbita_nuovo_task','Crea «Dire a Gennaro: 30 scatole per la bottega»']],
 fa(){
  if(S.notes.some(n=>n.id==='call-oggi'))return;
  S.notes.push({id:'call-oggi',sat:'northbox',title:'Call con Tom, '+GM(0),by:'A',agent:'A',upd:nowIso(),body:`Call con Tom Hale, ${GM(0)}.

- Le scatole regalo grandi arrivano **giovedì**.
- Sono **250, non 300**: le altre 50 la settimana dopo.
- 30 scatole restano da parte per la bottega di Vito.
- Con 250 scatole si coprono le prime due settimane di ordini _(da confermare)_.`});
  S.events.push({id:'e-oggi',sat:'northbox',kind:'call',body:'Giovedì 250 scatole grandi, le altre 50 la settimana dopo',at:D(0),by:'A',agent:true});
  S.tasks.push({id:'t-oggi',sat:'vito',title:'Dire a Gennaro: 30 scatole per la bottega',who:'A',due:D(VEN()),done:false});
  sat('northbox').upd=nowIso();},
 risponde:()=>`Fatto. In **Northbox Packaging** ho scritto il file «Call con Tom, ${GM(0)}», ho registrato la call nello storico e ti ho messo in Agenda «Dire a Gennaro: 30 scatole per la bottega» per ${when(D(VEN()))}.

Una riga l'ho dedotta io: «con 250 scatole si coprono le prime due settimane». Nel file è segnata **da confermare**.`,
 apri:()=>'#/brain/northbox/f/call-oggi'};""",
'ARRIVO': r"""const ARRIVO={cartellaNotizie:'rete',
 notizie:[
  {fonte:'La Rete di ReThink',d:D(-1),titolo:'Nel Regno Unito il regalo vale più dello sconto',breve:'Sotto le feste, i marchi piccoli che offrono confezione e biglietto al posto dello sconto tengono il prezzo e il margine.',perVoi:'Va nella direzione di «Ciò che resta»: niente saldi, la confezione al posto del prezzo.'},
  {fonte:'La Rete di ReThink',d:D(-3),titolo:'I barbieri diventano rivenditori',breve:'Sempre più barbieri vendono profumi e styling al banco: il cliente prova in poltrona e compra all\'uscita.',perVoi:'Il caso di Vito Barbers, e quello di The Grooming Room e Hartley & Sons.'},
 ],
 bacheca:[
  {chi:'Sofia · candele artigianali, Londra',cosa:'cerco',d:D(0),t:'Cerco un fornitore di scatole regalo piccole, anche 200 pezzi. Qualcuno ha un contatto?',utile:7,risposte:2},
  {chi:'Luca · pasticceria, Napoli',cosa:'idea',d:D(-2),t:'Il biglietto scritto a mano nel pacco: le recensioni che lo citano sono un terzo del totale.',utile:21,risposte:5},
 ],
 piano:[
  {t:'La mano in bottega',c:'vito',ch:'Reel',d:D(1),s:'prog'},
  {t:'Guida al profumo, per chi lo regala',c:'campagna',ch:'Carosello',d:D(2),s:'approva'},
  {t:'Il pacco da Napoli',c:'campagna',ch:'Reel',d:D(6),s:'lavoro'},
  {t:'Noir torna disponibile',c:'lantier',ch:'Storie',d:D(20),s:'idea'},
  {t:'Non in saldo. Fatto per restare.',c:'campagna',ch:'Reel',d:D(-4),s:'pub'},
 ]};""",
'GIRO': r"""const GIRO=[
 {r:'#/accesso',t:'Il primo accesso',x:'Si entra con mail e password. Il logo animato si vede solo la prima volta.'},
 {r:'#/',t:'La Home',x:'Il punto di Neo dice cosa è in ritardo. Sotto: le tue cose della settimana, voi due e le ultime modifiche nel Brain.',prima(){S.entered=true;save();splash()}},
 {r:'#/brain',t:'Il Brain',x:'Tutto quello che ROOTS sa. Prima il marchio, poi le cartelle: fornitori, rivenditori, stampa, la campagna, la bottega.'},
 {r:'#/brain/northbox',t:'Una cartella: Northbox Packaging',x:'In cima il manifest: chi è e cosa conta sapere. Lo leggono anche gli agenti. Sotto i file, le prove di stampa e lo storico. La «i» tiene le proprietà.'},
 {r:'#/brain/northbox/f/incontro',t:'Un file',x:'La decisione sulle prove di stampa, scritta a blocchi. Si clicca e si scrive, come in Notion.'},
 {r:'#/clienti/northbox',t:'La scheda del contatto',x:'Prossimo passo, ultima volta, cronologia. Il razzo dice a che punto è il rapporto: si cambia con un clic.'},
 {r:'#/clienti?vista=pipeline',t:'Contatti per stato',x:'Trascina <b>The Grooming Room</b> da In trattativa ad Attivo. Gli stati li avete chiamati voi, in Impostazioni.'},
 {r:'#/agenda',t:'L\'Agenda',x:'In cima, <b>Da confermare</b>: l\'agente dice che il controllo su scatole e vendite è fatto. Aprilo e conferma: «fatto» lo decide una persona.'},
 {r:'#/neo',t:'Neo',x:'Chiedi: <b>«Cosa devo sapere prima della call con Tom?»</b> Neo risponde con quello che c\'è scritto, e porta ai file.'},
 {r:'#/impostazioni',t:'Collega il tuo agente',x:'In <b>Agenti</b>: Claude, Codex, Gemini, Cursor. Il tuo agente lavora in Orbita come te, e non cancella mai.',prima(){setTimeout(()=>document.getElementById('agenti')?.scrollIntoView({behavior:'smooth'}),300)}},
 {r:'#/agente',t:'L\'agente al lavoro',x:'Manda la richiesta: l\'agente salva la call con Tom nel Brain, la registra nello storico e ti mette la cosa da fare in Agenda.'},
 {r:'#/brain/northbox',t:'Il giro si chiude',x:'Il file nuovo è in Northbox, segnato ✦ agente. Lo ritrovi in Home fra le ultime modifiche, e Neo lo sa già.'},
];""",
}
