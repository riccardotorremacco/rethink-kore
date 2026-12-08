"""Zen Color: l'Orbita di un distributore di vernici. demo/build.py sostituisce questi blocchi in index.html.
Dal sito (zencolor.it, letto il 2026-12-02): Napoli, dal 1990, distributore Cromax/Axalta e Lechler in Campania;
carrozzerie, industria e nautica; consulenza e formazione; portale ordini; risposta entro 24 ore.
Tutto il resto (persone, clienti, numeri, file) è inventato per la demo.
"""
SLUG = 'zencolor'
TITLE = 'Zen Color · Orbita — demo di ReThink'
NEVER = ['Kore', 'Cortile', 'Giulia', 'Domenico', 'Luca Gallo']

BLOCKS = {
'KEY': "const KEY='zencolor-demo-v41';",
'SPACE': "const SPACE={name:'Zen Color',color:'#0f527a',me:'D'};",
'PEOPLE': "const PEOPLE={D:{n:'Giuseppe Iorio',admin:true},L:{n:'Anna Ferrara'}};",
'LOGIN': "const LOGIN={email:'giuseppe@zencolor.it'};",
'SHORTCUTS': "const SHORTCUTS=[['#/brain/russo','Carrozzeria Russo'],['#/brain/prova-colore','Come facciamo una prova colore']];",
'MANIFEST': r"""const MANIFEST=`Zen Color distribuisce vernici e prodotti complementari in Campania dal 1990: Cromax (Axalta) e Lechler. Clienti: carrozzerie, industria e nautica.

## Cosa facciamo
- Vernici e complementari, ordini dal portale o al telefono.
- Prove colore in cabina con lo spettrofotometro.
- Formazione: colorimetria, sfumatura, lucidatura, passaggio al ciclo acqua.

## Come lavoriamo
- Ogni cliente ha un referente fisso: Giuseppe o Anna.
- Rispondiamo entro 24 ore.
- Una visita o una prova colore diventa un file, con la data nel titolo.

## Per gli agenti
- Scrivete in italiano, frasi brevi. Quello che deducete lo segnate «da confermare».
- Mai un prezzo o uno sconto a un cliente senza l'ok di Giuseppe.
- «Fatto» lo propone l'agente, lo conferma una persona.`;""",
'SATS': r"""const SATS=[
 {id:'russo',kind:'cliente',name:'Carrozzeria Russo',parent:null,fase:'attivo',owner:'D',valore:38000,contatto:'Ciro Russo, titolare',upd:H(3),fields:[['Telefono','081 000 0000'],['Ordine','ogni lunedì, dal portale']],
  body:`Carrozzeria e soccorso stradale, convenzionata con le assicurazioni. Due cabine. Cliente dal 2019, Cromax.

- **Chi decide:** Ciro Russo, il titolare. Per le prove colore c'è Salvatore, il verniciatore.
- **Cosa vuole:** consegna in giornata e una prova in cabina quando il colore è difficile.
- **Cosa non si fa:** cambiare prodotto senza una prova in cabina (deciso il ${GM(-14)}).
- **Da sapere:** vuole passare al ciclo acqua. Il trasparente consumato è cresciuto di circa un quinto _(da confermare)_.`},
 {id:'prove-russo',kind:'altro',name:'Prove colore',parent:'russo',fase:'attivo',upd:H(30),fields:[],body:''},
 {id:'golfo',kind:'cliente',name:'Autocarrozzeria Del Golfo',parent:null,fase:'attivo',owner:'L',valore:22000,contatto:'Paolo Marino',upd:H(50),fields:[],
  body:`Carrozzeria a Pozzuoli, una cabina.\n\n- **Chi decide:** Paolo Marino.\n- **Cosa vuole:** passare al ciclo acqua entro la primavera.`},
 {id:'capo-miseno',kind:'cliente',name:'Cantiere Nautico Capo Miseno',parent:null,fase:'trattativa',owner:'D',valore:45000,contatto:'Sara Conte, acquisti',upd:H(26),fields:[],
  body:`Cantiere con rimessaggio, 80 barche l'inverno.\n\n- **Chi decide:** Sara Conte, con il titolare.\n- **Cosa vuole:** un solo fornitore per tutta la stagione: antivegetative e smalti.\n- **A che punto siamo:** preventivo mandato, aspettiamo la risposta.`},
 {id:'esposito',kind:'cliente',name:'Carrozzeria Esposito',parent:null,fase:'attivo',owner:'L',valore:30000,contatto:'Gennaro Esposito',upd:H(75),fields:[],
  body:`Carrozzeria di famiglia dal 1984, tre cabine, auto storiche e moderne.\n\n- **Chi decide:** Gennaro Esposito.\n- **Da sapere:** manda due ragazzi al corso di colorimetria.`},
 {id:'ferraro',kind:'cliente',name:'Officine Ferraro',parent:null,fase:'proposta',owner:'D',valore:18000,contatto:'Ing. Ferraro, direttore tecnico',upd:H(98),fields:[],
  body:`Carpenteria metallica. Proposta: vernici per carpenteria, fornitura annuale.\n\n- **Chi decide:** l'ingegnere Ferraro.\n- **Da sapere:** le vernici gli servono per febbraio.`},
 {id:'querce',kind:'cliente',name:'Rimessaggio Le Querce',parent:null,fase:'pausa',owner:'L',valore:9000,contatto:'Anna Bassi',upd:H(400),fields:[],
  body:`Rimessaggio stagionale. Si riparte a marzo con le antivegetative.`},
 {id:'vesuvio',kind:'cliente',name:'Vesuvio Auto',parent:null,fase:'attivo',owner:'L',valore:26000,contatto:'Enzo Amato, responsabile carrozzeria',upd:H(120),fields:[],
  body:`Concessionaria con carrozzeria interna, tre sedi. Vuole la fatturazione unica.`},
 {id:'partenope',kind:'cliente',name:'Carrozzeria Nuova Partenope',parent:null,fase:'nuovo',owner:'D',valore:null,contatto:'Fabio Neri',upd:H(150),fields:[],
  body:`Carrozzeria appena aperta. Ci richiama per fissare la prima visita.`},
 {id:'ciclo-acqua',kind:'progetto',name:'Passaggio al ciclo acqua',parent:null,fase:'attivo',owner:'D',upd:H(28),fields:[['Scadenza','primavera']],
  body:`Accompagnare le carrozzerie dal solvente all'acqua: prova in cabina, corso, primo lavoro. Oggi: Russo e Del Golfo.`},
 {id:'prova-colore',kind:'processo',name:'Come facciamo una prova colore',parent:null,fase:'attivo',owner:'D',upd:H(300),fields:[],
  body:`Dalla lettura con lo spettrofotometro al pannello approvato dal cliente.`},
 {id:'formazione',kind:'progetto',name:'Corsi di formazione',parent:null,fase:'attivo',owner:'L',upd:H(60),fields:[],
  body:`Colorimetria, sfumatura, lucidatura, ciclo acqua. Un corso al mese in sede.`},
 {id:'riunioni',kind:'altro',name:'Riunioni del lunedì',parent:null,fase:'attivo',owner:'D',upd:H(20),fields:[],
  body:`Il lunedì mattina, mezz'ora: ordini, visite, corsi.`},
 {id:'rete',kind:'altro',name:'Salvati dalla Rete',parent:null,fase:'attivo',owner:null,icon:'telescopio',upd:H(500),fields:[],
  body:`Le notizie utili salvate dalla Rete. Una per file.`},
];""",
'NOTES': r"""const NOTES=[
 {id:'ordini',sat:'russo',title:'Ordini di '+MESE(0),by:'D',upd:H(3),
  body:`Gli ordini del mese di Carrozzeria Russo, dal portale.

| Settimana | Cosa | Stato |
|---|---|---|
| 1 | Base opaca e trasparente | Consegnato |
| 2 | Fondo e diluente | Consegnato |
| 3 | Trasparente, carta abrasiva | Da confermare |
| 4 | Ordine anticipato, chiusura per ferie | Da fare |

- [x] Prezzi del listino aggiornati
- [ ] Ok di Ciro all'ordine della settimana 3`},
 {id:'visita',sat:'russo',title:'Visita in carrozzeria, '+GM(-14),by:'D',upd:H(14*24),
  body:`In carrozzeria con Ciro e Salvatore.

## Decisioni
- **Niente cambi di prodotto senza una prova in cabina.**
- Il passaggio al ciclo acqua parte con una prova sul grigio metallizzato.

## Da fare
- Portare il kit di prova ciclo acqua.`},
 {id:'consumi',sat:'russo',title:'Consumi del trimestre',by:'D',agent:'D',upd:H(20),
  body:`Scritto dall'agente di Giuseppe dagli ordini del portale.

- 38 ordini negli ultimi tre mesi.
- Il trasparente è cresciuto di **circa un quinto** rispetto al trimestre prima _(da confermare)_.
- Il diluente è stabile.`},
 {id:'grigio',sat:'prove-russo',title:'Grigio metallizzato, prova in cabina',by:'D',upd:H(30),
  body:`Lettura con lo spettrofotometro, tre pannelli.\n\n1. Formula dal database: troppo scura\n2. Correzione: più alluminio fine\n3. Approvata da Salvatore al terzo pannello`},
 {id:'schede',sat:'prove-russo',title:'Schede tecniche usate',by:'L',upd:H(200),body:`Base opaca, trasparente rapido, fondo grigio. Le schede stanno sul portale.`},
 {id:'preventivo-miseno',sat:'capo-miseno',title:'Preventivo stagione nautica',by:'D',upd:H(26),
  body:`Antivegetative, smalti e primer per tutta la stagione.\n\n- **€ 45.000** l'anno\n- Risposta attesa per ${GM(1)}`},
 {id:'kit-golfo',sat:'golfo',title:'Kit di prova ciclo acqua',by:'L',upd:H(75),body:`Base all'acqua, additivi, pistola dedicata. Da lasciare due settimane.`},
 {id:'calendario-corsi',sat:'formazione',title:'Calendario dei corsi',by:'L',upd:H(60),
  body:`| Corso | Quando |\n|---|---|\n| Colorimetria digitale | ${GM(6)} |\n| Ciclo acqua | ${GM(20)} |\n| Lucidatura | ${GM(34)} |`},
 {id:'passi-prova',sat:'prova-colore',title:'La prova colore, passo per passo',by:'D',upd:H(300),
  body:`1. Lettura con lo spettrofotometro sul pezzo vero\n2. Formula dal database, poi correzione\n3. Pannelli in cabina, uno alla volta\n4. Il cliente approva il pannello: la formula si salva nel suo file`},
 {id:'lunedi',sat:'riunioni',title:'Riunione di lunedì '+GM(-((new Date().getDay()+6)%7)),by:'D',upd:H(20),
  body:`- Capo Miseno: aspettiamo la risposta sul preventivo.\n- Corsi: Anna segue le iscrizioni.\n- Nuova Partenope: fissare la prima visita.`},
];""",
'TASKS': r"""const TASKS=[
 {id:'t1',sat:'russo',title:'Confermare a Ciro l\'ordine della settimana',who:'D',due:D(0),done:false},
 {id:'t2',sat:'ferraro',title:'Richiamare l\'ingegnere per i tempi di consegna',who:'D',due:D(-1),done:false},
 {id:'t3',sat:'golfo',title:'Ritirare il kit ciclo acqua da Del Golfo',who:'L',due:D(2),done:false},
 {id:'t4',sat:'russo',title:'Prova ciclo acqua in cabina',who:'D',due:D(3),done:false},
 {id:'t5',sat:'vesuvio',title:'Rinnovo accordo di fornitura',who:'L',due:D(4),done:false},
 {id:'t6',sat:'capo-miseno',title:'Visita in cantiere con Sara',who:'D',due:D(1),done:false},
 {id:'t7',sat:'formazione',title:'Corso di colorimetria: confermare gli iscritti',who:'L',due:D(6),done:false},
 {id:'t8',sat:'partenope',title:'Fissare la prima visita',who:'D',due:D(9),done:false},
 {id:'t9',sat:'russo',title:'Riepilogo consumi del trimestre',who:'D',due:D(1),done:false,prop:'D'},
 {id:'t10',sat:'capo-miseno',title:'Campioni di antivegetativa',who:'L',due:D(-5),done:true},
];""",
'EVENTS': r"""const EVENTS=[
 {id:'e1',sat:'russo',kind:'mail',body:'Mandato il riepilogo ordini del mese scorso',at:D(-3),by:'D'},
 {id:'e2',sat:'russo',kind:'incontro',body:'Visita in carrozzeria: niente cambi senza prova in cabina',at:D(-14),by:'D'},
 {id:'e3',sat:'russo',kind:'call',body:'Ciro chiede i tempi del passaggio al ciclo acqua',at:D(-30),by:'D'},
 {id:'e4',sat:'capo-miseno',kind:'preventivo',body:'Mandato il preventivo per la stagione nautica',at:D(-2),by:'D'},
 {id:'e5',sat:'capo-miseno',kind:'incontro',body:'Visita in cantiere: vogliono un solo fornitore',at:D(-12),by:'D'},
 {id:'e6',sat:'ferraro',kind:'call',body:'L\'ingegnere vuole i tempi di consegna, richiamare',at:D(-8),by:'D'},
 {id:'e7',sat:'esposito',kind:'whatsapp',body:'Gennaro iscrive due ragazzi al corso di colorimetria',at:D(-4),by:'L'},
];""",
'NEO_IDEE': "const NEO_IDEE=['Cosa devo sapere prima della call con Ciro?','Cosa c\\'è in ritardo?','Cosa ho da fare questa settimana?','A che punto sono i clienti?'];",
'NEO_QA': r"""const NEO_QA=[
 {k:/ciro|russo|call|visita/i,a:()=>`Prima della call con **Ciro Russo** ([Carrozzeria Russo](#/brain/russo)):

- **Decide lui**. Per le prove colore c'è Salvatore, il verniciatore.
- Il ${GM(-14)} avete deciso **niente cambi di prodotto senza una prova in cabina** ([Visita in carrozzeria](#/brain/russo/f/visita)).
- Da confermargli **oggi**: l'ordine della settimana ([Ordini di ${MESE(0)}](#/brain/russo/f/ordini)).
- La prova ciclo acqua in cabina è ${when(D(3))}.

Una cosa aspetta te: il riepilogo dei consumi l'ha scritto il tuo agente e va confermato in [Agenda](#/agenda).`},
 {k:/consum|trasparente|ordin|quanto/i,a:()=>`Dal file [Consumi del trimestre](#/brain/russo/f/consumi): il **trasparente** di Carrozzeria Russo è cresciuto di **circa un quinto** rispetto al trimestre prima, su 38 ordini.

Attenzione: è una deduzione dell'agente, segnata **da confermare**. Controlla gli ordini prima di parlarne con Ciro.`},
];""",
'AGENTE': r"""const AGENTE={nome:'Claude',
 chiede:'Ho sentito Ciro della Carrozzeria Russo. Chiude per ferie a fine mese e vuole anticipare l\'ordine a venerdì. Per il ciclo acqua vuole fare la prova con Salvatore. Salvalo in Orbita e ricordami di preparargli l\'ordine.',
 passi:[['orbita_chi_sono','Legge le regole di Zen Color'],['orbita_satellite','Legge «Carrozzeria Russo»: manifest, file, da fare'],['orbita_nota','Scrive il file «Call con Ciro»'],['orbita_registra','Aggiunge allo storico: Call'],['orbita_nuovo_task','Crea «Preparare l\'ordine anticipato di Ciro»']],
 fa(){
  if(S.notes.some(n=>n.id==='call-oggi'))return;
  S.notes.push({id:'call-oggi',sat:'russo',title:'Call con Ciro, '+GM(0),by:'D',agent:'D',upd:nowIso(),body:`Call con Ciro Russo, ${GM(0)}.

- Chiude per **ferie a fine mese**.
- Vuole **anticipare l'ordine a venerdì**.
- Per il ciclo acqua vuole fare la prova in cabina con **Salvatore**.
- L'ordine anticipato è simile a quello del mese scorso _(da confermare)_.`});
  S.events.push({id:'e-oggi',sat:'russo',kind:'call',body:'Ferie a fine mese: ordine anticipato a venerdì',at:D(0),by:'D',agent:true});
  S.tasks.push({id:'t-oggi',sat:'russo',title:'Preparare l\'ordine anticipato di Ciro',who:'D',due:D(VEN()),done:false});
  sat('russo').upd=nowIso();},
 risponde:()=>`Fatto. In **Carrozzeria Russo** ho scritto il file «Call con Ciro, ${GM(0)}», ho registrato la call nello storico e ti ho messo in Agenda «Preparare l'ordine anticipato di Ciro» per ${when(D(VEN()))}.

Una riga l'ho dedotta io: «l'ordine anticipato è simile a quello del mese scorso». Nel file è segnata **da confermare**.`,
 apri:()=>'#/brain/russo/f/call-oggi'};""",
'ARRIVO': r"""const ARRIVO={cartellaNotizie:'rete',
 notizie:[
  {fonte:'La Rete di ReThink',d:D(-1),titolo:'Le carrozzerie usano l\'AI per stimare i danni dalle foto',breve:'Il cliente manda le foto dell\'auto, un assistente propone una prima stima. Il carrozziere la controlla e risponde in minuti invece che in giorni.',perVoi:'Le carrozzerie che servite: chi stima prima, ordina prima. Un argomento per le visite.'},
  {fonte:'La Rete di ReThink',d:D(-3),titolo:'Ciclo acqua: il collo di bottiglia è la formazione',breve:'Chi passa all\'acqua si ferma meno sul prodotto che sulle abitudini in cabina: tempi, temperatura, pistola.',perVoi:'Va nella direzione dei vostri corsi: il passaggio si vende con la prova e il corso insieme.'},
 ],
 bacheca:[
  {chi:'Elena · carrozzeria a Pozzuoli',cosa:'cerco',d:D(0),t:'Cerco un corso pratico sulla verniciatura ad acqua per due ragazzi, in cabina. Chi mi consigliate?',utile:6,risposte:1},
  {chi:'Paolo · officina a Nola',cosa:'idea',d:D(-2),t:'Mandiamo al cliente su WhatsApp la foto del lavoro finito prima della consegna. Le recensioni sono raddoppiate.',utile:18,risposte:4},
 ],
 piano:[
  {t:'Video: la prova colore in cabina',c:'russo',ch:'Instagram',d:D(1),s:'prog'},
  {t:'Corso di colorimetria: iscrizioni aperte',c:'formazione',ch:'Facebook',d:D(2),s:'approva'},
  {t:'Ciclo acqua, prima e dopo',c:'golfo',ch:'Reel',d:D(6),s:'lavoro'},
  {t:'La stagione nautica riparte',c:'capo-miseno',ch:'Instagram',d:D(20),s:'idea'},
  {t:'Trent\'anni di colore',c:null,ch:'Instagram',d:D(-4),s:'pub'},
 ]};""",
'GIRO': r"""const GIRO=[
 {r:'#/accesso',t:'Il primo accesso',x:'Si entra con mail e password. Il logo animato si vede solo la prima volta.'},
 {r:'#/',t:'La Home',x:'Il punto di Neo dice cosa è in ritardo. Sotto: le tue cose della settimana, la squadra e le ultime modifiche nel Brain.',prima(){S.entered=true;save();splash()}},
 {r:'#/brain',t:'Il Brain',x:'Tutto quello che Zen Color sa. Prima l\'azienda, poi le cartelle: clienti, progetti, processi.'},
 {r:'#/brain/russo',t:'Una cartella: Carrozzeria Russo',x:'In cima il manifest: chi è e cosa conta sapere. Lo leggono anche gli agenti. Sotto i file, le prove colore e lo storico. La «i» tiene le proprietà.'},
 {r:'#/brain/russo/f/visita',t:'Un file',x:'La decisione sulle prove in cabina, scritta a blocchi. Si clicca e si scrive, come in Notion.'},
 {r:'#/clienti/russo',t:'La scheda del cliente',x:'Contatti, prossimo passo, cronologia. Il razzo dice dove va il cliente: si cambia con un clic.'},
 {r:'#/clienti?vista=pipeline',t:'La pipeline',x:'Trascina <b>Cantiere Nautico Capo Miseno</b> da Trattativa a Cliente. Ogni colonna dice quanti sono e quanto valgono.'},
 {r:'#/agenda',t:'L\'Agenda',x:'In cima, <b>Da confermare</b>: l\'agente dice che il riepilogo dei consumi è fatto. Aprilo e conferma: «fatto» lo decide una persona.'},
 {r:'#/neo',t:'Neo',x:'Chiedi: <b>«Cosa devo sapere prima della call con Ciro?»</b> Neo risponde con quello che c\'è scritto, e porta ai file.'},
 {r:'#/impostazioni',t:'Collega il tuo agente',x:'In <b>Agenti</b>: Claude, Codex, Gemini, Cursor. Il tuo agente lavora in Orbita come te, e non cancella mai.',prima(){setTimeout(()=>document.getElementById('agenti')?.scrollIntoView({behavior:'smooth'}),300)}},
 {r:'#/agente',t:'L\'agente al lavoro',x:'Manda la richiesta: l\'agente salva la call con Ciro nel Brain, la registra nello storico e ti mette la cosa da fare in Agenda.'},
 {r:'#/brain/russo',t:'Il giro si chiude',x:'Il file nuovo è in Carrozzeria Russo, segnato ✦ agente. Lo ritrovi in Home fra le ultime modifiche, e Neo lo sa già.'},
];""",
}
