/* =====================================================================
   CHAT CON CLAUDE + DEMO GUIDATA
   Nel prototipo Claude è simulato: riconosce poche richieste e risponde
   con testi preparati. Nel prodotto finale (fase 4) qui c'è Claude vero,
   via API, collegato agli stessi file.
   ===================================================================== */
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const WIDE=()=>innerWidth>=1180;
const pendingType=new Set();
let animP=Promise.resolve();
const chat={msgs:[{r:'c',t:'Ciao! Sono Neo e conosco il vostro Space.\nRaccontatemi una call, chiedetemi di un cliente, o fatemi riassumere una pagina.'}],busy:false};

/* ---------- apertura, contesto ---------- */
function chatOpen(){$('#chat').classList.add('on');document.body.classList.add('chat-open');chatCtx();drawChat();if(innerWidth>640)setTimeout(()=>$('#cin').focus({preventScroll:true}),230)}
function chatClose(){$('#chat').classList.remove('on');document.body.classList.remove('chat-open')}
function viewDoc(){const [,r,arg]=(location.hash||'').split('/');if(r==='doc')return docById(arg);if(r==='cliente'&&cl(arg))return clientDoc(arg);return null}
function viewClient(){const [,r,arg]=(location.hash||'').split('/');if(r==='cliente')return cl(arg);const d=viewDoc();return d&&d.c?cl(d.c):null}
function chatCtx(){const d=viewDoc(),c=viewClient();$('#cctx').textContent='Sta guardando con te: '+(d&&d.folder!=='clienti'?`${d.icon} ${d.title||'Senza titolo'}`:c?`${c.emoji} ${c.name}`:($('#crumbs').textContent.replace(/^Zen Color \/ /,'')||'Home'));drawChips()}

/* ---------- disegno ---------- */
const TOURMSG='Ho sentito Gennaro della Carrozzeria Esposito. Il corso per i due ragazzi lo fanno giovedì alle 9. Abbiamo deciso di passare alla formula nuova per i grigi metallizzati. Ricordami di mandargli le schede tecniche lunedì.';
function msgHTML(m){
  if(m.r==='u')return `<div class="msg u"><span class="mt">${esc(m.t)}</span></div>`;
  return `<div class="msg c"><div class="cav">${NEO}</div><div class="mb">${m.wait?'<span class="writing">'+ROCKET+'Neo sta lavorando…</span>':`<span class="mt">${esc(m.t)}</span>`}${(m.acts||[]).map(actHTML).join('')}</div></div>`;
}
const actHTML=a=>`<a class="act" href="${a.href}"><span class="ai">${a.ic}</span><span>${esc(a.t)}<small>${esc(a.s)}</small></span></a>`;
function drawChat(){$('#cmsgs').innerHTML=chat.msgs.map(msgHTML).join('');scrollChat()}
const scrollChat=()=>{const m=$('#cmsgs');m.scrollTop=m.scrollHeight};
const noEmo=l=>String(l).replace(/^[^\p{L}\p{N}«"(]+/u,'');
function drawChips(){
  const oc=typeof ossChips==='function'&&ossChips();
  if(oc){$('#chips').innerHTML=oc.map(([l,x])=>`<button class="chip" data-t="${esc(x)}">${esc(noEmo(l))}</button>`).join('');$$('#chips .chip').forEach(b=>b.onclick=()=>{if(chat.busy)return;send(b.dataset.t)});return}
  const d=viewDoc(),c=viewClient();const chips=[];
  if(!S.docs.some(x=>x.c==='bellucci'&&x.id.startsWith('call-')))chips.push(['☎️ Racconta una call',TOURMSG]);
  if(d)chips.push(['🕶️ Riassumi questa pagina','Riassumi questa pagina']);
  if(d&&d.blocks.some(b=>/^decisione:/i.test(b.text)))chips.push(['🧭 Estrai le decisioni','Estrai le decisioni da questa pagina']);
  chips.push([c?`🔎 Cosa so di ${c.name}?`:'🔎 Cosa so della Russo?',c?`Cosa so di ${c.name}?`:'Cosa so della Carrozzeria Russo?']);
  chips.push(['⏰ Cosa c\'è questa settimana?','Cosa c\'è da fare questa settimana?']);
  chips.push(['＋ Nuovo cliente','Abbiamo un nuovo cliente: Gelateria Polare, referente Chiara.']);
  $('#chips').innerHTML=chips.map(([l,t])=>`<button class="chip" data-t="${esc(t)}">${esc(noEmo(l))}</button>`).join('');
  $$('#chips .chip').forEach(b=>b.onclick=()=>{if(chat.busy)return;$('#cin').value=b.dataset.t;autosize();send(b.dataset.t)});
}

/* ---------- invio e risposta ---------- */
async function send(text,opts={}){
  text=(text||'').trim();if(!text||chat.busy)return;chat.busy=true;$('#csend').disabled=true;
  $('#cin').value='';autosize();
  chat.msgs.push({r:'u',t:text});const m={r:'c',t:'',wait:true,acts:[]};chat.msgs.push(m);drawChat();
  await sleep(700);
  let res;try{res=claudeReply(text)}catch(e){res={t:'Qui mi sono inceppato: è un prototipo. Riprova con una delle proposte qui sotto.'};console.error(e)}
  m.wait=false;drawChat();
  const el=[...$$('#cmsgs .msg.c')].pop().querySelector('.mt');
  await new Promise(r=>{let i=0;const step=()=>{i=Math.min(res.t.length,i+3);el.textContent=res.t.slice(0,i);scrollChat();if(i<res.t.length)setTimeout(step,12);else r()};step()});
  m.t=res.t;
  for(const a of res.acts||[]){await sleep(220);m.acts.push(a);el.parentElement.insertAdjacentHTML('beforeend',actHTML(a));scrollChat()}
  save();drawNav(curKey());chatCtx();
  if(res.go&&!opts.noGo&&!guide.on){
    if(WIDE()){if(res.typeDoc)pendingType.add(res.typeDoc);if(location.hash===res.go)render();else location.hash=res.go}
  }else if(res.refresh!==false&&!opts.noGo&&!guide.on){refreshView()}
  chat.busy=false;$('#csend').disabled=false;
  return res;
}
/* ridisegna la pagina sotto la chat senza farla saltare, ma non mentre si scrive in una pagina */
function refreshView(){const a=document.activeElement;if(a&&a.closest&&a.closest('#view [contenteditable]'))return;render()}

/* ---------- capire la richiesta (simulato) ---------- */
const GIORNISET=[['domenica',0],['lunedì',1],['lunedi',1],['martedì',2],['martedi',2],['mercoledì',3],['mercoledi',3],['giovedì',4],['giovedi',4],['venerdì',5],['venerdi',5],['sabato',6]];
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
function parseDay(s){const t=s.toLowerCase();if(/\bdomani\b/.test(t)){const d=new Date(TODAY);d.setDate(d.getDate()+1);return iso(d)}
  for(const [w,n] of GIORNISET){if(t.includes(w)){const d=new Date(TODAY);let k=(n-d.getDay()+7)%7;if(k===0)k=7;d.setDate(d.getDate()+k);return iso(d)}}
  const d=new Date(TODAY);d.setDate(d.getDate()+3);return iso(d)}
const stripDay=s=>s.replace(/\s*(entro |per |di |il )?(lunedì|lunedi|martedì|martedi|mercoledì|mercoledi|giovedì|giovedi|venerdì|venerdi|sabato|domenica|domani)(?![a-zà-ü])/gi,'').replace(/[.!]+$/,'').trim();
const PRON={mandargli:'Mandare a X',mandarle:'Mandare a X',inviargli:'Inviare a X',inviarle:'Inviare a X',scrivergli:'Scrivere a X',scriverle:'Scrivere a X',chiamarlo:'Chiamare X',chiamarla:'Chiamare X'};
const unPron=(s,c)=>s.replace(/^(\S+)/,w=>{const k=w.toLowerCase();return PRON[k]&&c?PRON[k].replace('X',c.contatto.split(' ')[0]):w});
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
function findClient(t){t=t.toLowerCase();
  for(const c of S.clients){const words=c.name.toLowerCase().split(/\s+/);const keys=[c.name.toLowerCase(),words[words.length-1],(c.contatto||'').toLowerCase().split(/\s+/)[0]].filter(k=>k&&k.length>3&&!['dott.ssa','—'].includes(k));
    if(keys.some(k=>new RegExp('\\b'+k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b').test(t)))return c}
  return null}
const DED={bellucci:'Gennaro sembra disposto a cambiare prodotto quando vede il risultato in cabina, non quando legge la scheda: conviene una prova, non un listino.',
  cortile:'Ciro ragiona sulla puntualità: le proposte che parlano di consegne certe lo convincono più di quelle sul prezzo.'};

function claudeReply(text){
  const o=typeof ossReply==='function'&&ossReply(text);if(o)return o;
  const t=text.toLowerCase();const c=findClient(text);
  if(/nuovo cliente/.test(t))return intentNewClient(text);
  if(c&&/(ho sentito|ho chiamato|call|chiamat|incontrat|parlato con|sentito)/.test(t))return intentCall(text,c);
  if(/ricordami|promemoria|scadenza per/.test(t))return intentTask(text,c);
  if(/riassum|estratto/.test(t))return intentExtract();
  if(/decision/.test(t))return intentDecisions();
  if(/settimana|oggi|cosa devo|da fare/.test(t))return intentWeek();
  if(c||/cosa so|dimmi di|com'è/.test(t))return c?intentClient(c):{t:'Di quale cliente? Scrivimi il nome, per esempio "Cosa so della Carrozzeria Russo?".',refresh:false};
  return {t:'Nel prototipo so fare poche cose, quelle qui sotto: raccontarmi una call, chiedermi di un cliente, riassumere la pagina che stai guardando, creare una scadenza o un cliente.\n\nNel prodotto vero potete chiedermi quello che volete, e lavoro su tutte le pagine di Zen Color.',refresh:false};
}
function logLine(t){S.log.unshift({d:'2026-12-01 '+new Date().toTimeString().slice(0,5),who:S.me,t})}

function intentCall(text,c){
  let body=text.replace(/^[^.:]*?(ho sentito|ho chiamato|sentito|parlato con)[^.:]*[.:]\s*/i,'');
  const sents=body.split(/(?<=[.!?])\s+/).map(s=>s.trim()).filter(Boolean);
  const doc={id:'call-'+c.id+'-'+Date.now(),folder:'riunioni',c:c.id,icon:'☎️',title:`Call ${c.name} · 1 dicembre`,updated:TODAY_S,by:S.me,extract:null,blocks:[]};
  const blocks=[B('p',`Call con ${c.contatto}. Appunti di ${PEOPLE[S.me].n}, scritti da Neo.`,S.me)];
  const tasks=[],decs=[];
  for(const s of sents){
    if(/ricordami di|ricordami che/i.test(s)){const what=unPron(cap(stripDay(s.replace(/.*ricordami (di|che)\s*/i,''))),c);const d=parseDay(s);
      const task={id:Date.now()+tasks.length,t:what,c:c.id,who:S.me,d,done:false};tasks.push(task);blocks.push(B('todo',`${what} · ${rel(d)}`,S.me,'ut',{checked:false}))}
    else if(/(abbiamo deciso|decidiamo|deciso)/i.test(s)){const what=cap(s.replace(/.*?(abbiamo deciso di|abbiamo deciso che|decidiamo di|deciso di)\s*/i,'').replace(/[.!]+$/,''));const b=B('li','Decisione: '+what.charAt(0).toLowerCase()+what.slice(1)+'.',S.me);blocks.push(b);decs.push(b)}
    else blocks.push(B('li',cap(s.replace(/[.!]+$/,''))+'.',S.me));
  }
  blocks.push(B('p',DED[c.id]||`${c.contatto.split(' ')[0]} sembra soddisfatto di come stanno andando le cose: può essere il momento di proporre qualcosa in più.`,'C','ded'));
  doc.blocks=blocks;S.docs.push(doc);S.tasks.push(...tasks);
  const mems=decs.map((b,i)=>({id:Date.now()+100+i,c:c.id,kind:'Decisione',t:cap(b.text.replace(/^decisione:\s*/i,'')),o:'ded',who:'C',d:TODAY_S,src:doc.id,srcBlock:b.id}));
  S.memory.push(...mems);openFolders.riunioni=true;
  logLine(`Con Neo: call con ${c.name}; scritta la pagina, ${tasks.length} scadenz${tasks.length===1?'a':'e'}, ${decs.length} decision${decs.length===1?'e':'i'} nei Ricordi.`);
  guide.ctx={docId:doc.id,taskId:tasks[0]?.id,memId:mems[0]?.id};
  const acts=[{ic:'📄',t:doc.title,s:'Pagina scritta nella cartella Riunioni',href:'#/doc/'+doc.id}];
  tasks.forEach(k=>acts.push({ic:'⏰',t:k.t,s:`Scadenza creata · ${rel(k.d)}`,href:'#/scadenze'}));
  mems.forEach(k=>acts.push({ic:'🧭',t:k.t,s:'Decisione portata nei Ricordi · da confermare',href:'#/memoria'}));
  return {t:`Fatto. Ho scritto gli appunti della call con ${c.contatto.split(' ')[0]} in una pagina nuova${tasks.length?', ho creato la scadenza':''}${decs.length?' e ho portato la decisione nei Ricordi di '+c.name:''}.\n\nHo aggiunto anche una mia ipotesi su ${c.contatto.split(' ')[0]}: è in arancione, confermala solo se ti torna.`,acts,go:'#/doc/'+doc.id,typeDoc:doc.id};
}
function intentTask(text,c){
  const what=cap(stripDay(text.replace(/.*?(ricordami di|ricordami che|promemoria:?|scadenza per)\s*/i,'')))||'Promemoria';const d=parseDay(text);
  const task={id:Date.now(),t:what,c:c?.id||null,who:S.me,d,done:false};S.tasks.push(task);logLine('Con Neo: creata la scadenza "'+what+'".');
  return {t:`Segnato per ${rel(d)}${c?`, sul cliente ${c.name}`:''}.`,acts:[{ic:'⏰',t:what,s:`Scadenza · ${rel(d)}`,href:'#/scadenze'}]};
}
function intentExtract(){
  const d=viewDoc();if(!d)return {t:'Apri una pagina (dalla sezione File o da un cliente) e chiedimelo lì: riassumo quella che stai guardando.',refresh:false};
  d.extract={t:makeExtract(d),d:TODAY_S};
  const box=$('#extract');if(box){box.outerHTML=extractHTML(d);bindHelp();const b=$('#extract'),et=b.querySelector('.et'),full=et.textContent;et.textContent='';b.classList.add('typing');typeInto(et,full,()=>b.classList.remove('typing'))}
  return {t:`Ecco l'estratto di "${d.title}":\n\n${d.extract.t}\n\nL'ho scritto anche in cima alla pagina.`,acts:[],refresh:false};
}
function intentDecisions(){
  const d=viewDoc();if(!d)return {t:'Apri la pagina di una riunione o di una call, e chiedimelo lì.',refresh:false};
  const found=d.blocks.filter(b=>/^decisione:/i.test(b.text));const nw=[];
  for(const b of found){if(S.memory.some(m=>m.srcBlock===b.id))continue;const m={id:Date.now()+nw.length,c:d.c||null,kind:'Decisione',t:b.text.replace(/^decisione:\s*/i,''),o:'ded',who:'C',d:TODAY_S,src:d.id,srcBlock:b.id};S.memory.push(m);nw.push(m)}
  if(!found.length)return {t:'In questa pagina non trovo righe che iniziano con "Decisione:". Se una frase è una decisione, scrivila così e la porto nei Ricordi.',refresh:false};
  if(!nw.length)return {t:'Le decisioni di questa pagina sono già tutte nei Ricordi.',refresh:false};
  return {t:`Ho portato ${nw.length} ${nw.length===1?'decisione':'decisioni'} nei Ricordi, con il link a questa pagina. Restano da confermare.`,acts:nw.map(m=>({ic:'🧭',t:m.t,s:'Nei Ricordi · da confermare',href:'#/memoria'})),refresh:false};
}
function intentWeek(){
  const l=S.tasks.filter(x=>!x.done&&days(x.d)<=7).sort((a,b)=>a.d.localeCompare(b.d));
  if(!l.length)return {t:'Questa settimana non c\'è niente in scadenza.',refresh:false};
  const late=l.filter(x=>days(x.d)<0).length;
  return {t:`Ci sono ${l.length} cose entro 7 giorni${late?`, ${late} già in ritardo`:''}:\n\n`+l.map(x=>`• ${rel(x.d)} — ${x.t}${x.c?` (${cl(x.c)?.name})`:''}`).join('\n'),acts:[{ic:'⏰',t:'Apri le scadenze',s:'Tutte, divise per settimana',href:'#/scadenze'}],refresh:false};
}
function intentClient(c){
  const mem=S.memory.filter(m=>m.c===c.id);const next=S.tasks.filter(x=>x.c===c.id&&!x.done).sort((a,b)=>a.d.localeCompare(b.d))[0];
  const lab=m=>m.o==='ded'?' (mia ipotesi, da confermare)':m.o==='ok'?' (confermato)':` (detto da ${PEOPLE[m.who].n})`;
  return {t:`${c.name}: ${STATI[c.stato][0].toLowerCase()}, la segue ${PEOPLE[c.ref].n}. Piano: ${c.piano}.\n\n`+(mem.length?'Cosa sappiamo:\n'+mem.slice(0,4).map(m=>`• ${m.t}${lab(m)}`).join('\n'):'Nei Ricordi non c\'è ancora niente.')+(next?`\n\nProssima scadenza: ${next.t}, ${rel(next.d)}.`:''),acts:[{ic:c.emoji,t:c.name,s:'Apri la pagina del cliente',href:'#/cliente/'+c.id}],refresh:false};
}
function intentNewClient(text){
  let name=(text.split(/nuovo cliente[:,]?\s*/i)[1]||'').split(/[,.;]/)[0].replace(/^(la|il|lo|l'|i|le|gli)\s+/i,'').trim();
  if(!name)return {t:'Come si chiama il nuovo cliente?',refresh:false};name=cap(name);
  const ref=(text.match(/referente\s+([A-ZÀ-Ü][\wà-ü]+)/i)||[])[1]||'—';
  let id=name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');if(cl(id))id+='-'+Date.now();
  S.clients.push({id,name,settore:'Automotive',stato:'nuovo',ref:S.me,contatto:ref,piano:'Da definire',da:'2026-12',emoji:'✨'});logLine(`Con Neo: nuovo cliente ${name}.`);
  return {t:`Ho creato ${name} come nuovo contatto, seguito da ${PEOPLE[S.me].n}${ref!=='—'?`, referente ${ref}`:''}. Il settore l'ho messo a caso: correggilo nella pagina.`,acts:[{ic:'✨',t:name,s:`Nuovo cliente · clienti/${id}.md`,href:'#/cliente/'+id}]};
}

/* ---------- pagina che si scrive davanti a te ---------- */
function animateDoc(doc){
  animP=new Promise(async res=>{
    const root=$('#blocks');if(!root)return res();root.innerHTML='';const by=$('#docby');if(by)by.innerHTML='<span class="writing">'+ROCKET+'Neo sta leggendo lo Space…</span>';
    for(const b of doc.blocks){if(!document.body.contains(root))break;root.insertAdjacentHTML('beforeend',blockHTML({...b,text:''}));const bl=root.lastElementChild;bl.classList.add('typing');
      const rc=bl.getBoundingClientRect();if(rc.bottom>innerHeight-30)bl.scrollIntoView({block:'end',behavior:'smooth'});
      await new Promise(r=>typeInto(bl.querySelector('.bt'),b.text,r));bl.outerHTML=blockHTML(b);await sleep(90)}
    const m=$('#docby');if(m)m.innerHTML=`Modificata da ${who(doc.by)} · ${fd(doc.updated)}`;res()});
  return animP;
}

/* ---------- prova guidata: l'utente tocca, la guida aspetta ---------- */
const guide={i:-1,ctx:{},on:false,busy:false};
let gTimer=null;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const chatIsOpen=()=>$('#chat').classList.contains('on');
const tourDoc=()=>docById(guide.ctx.docId);
const MOBILE=()=>innerWidth<=900;
/* sul telefono il menu è chiuso: prima si indica ☰, poi la voce */
/* su desktop le sezioni sono nella colonna a sinistra, sul telefono nel dock */
const RAIL=()=>document.body.classList.contains('rail');
function navTarget(key){return RAIL()?$(`#side .snav [data-r="${key}"]`):$(`#dock [data-r="${key}"]`)}
const WHERE=()=>RAIL()?'nel menu a sinistra':'nel menu in basso';
const navText=(name)=>()=>`Toccate «${name}» ${WHERE()}.`;
/* Brain ha le sue voci: prima il dock, poi la voce giusta in alto */
const inBrain=()=>BRAIN.includes((location.hash||'').split('/')[1]);
const brainTarget=k=>()=>inBrain()?$(`#subnav [data-r="${k}"]`):navTarget('brain');
const brainText=(name)=>()=>inBrain()?`Ora toccate «${name}», qui in alto.`:`Toccate «Brain» ${WHERE()}.`;
const GUIDE=[
 {go:'#/home',target:()=>RAIL()?$('#side .sneo'):$('#fab'),h:'Chiamate Neo',p:()=>RAIL()?'Toccate «Chiedi a Neo», nel menu a sinistra. È sempre lì, in ogni pagina, se il modulo è acceso.':'Toccate Neo, quello con gli occhiali, al centro del menu in basso. È sempre lì, in ogni pagina, se il modulo è acceso.',
  done:chatIsOpen,auto:()=>chatOpen()},
 {target:'#csend',before:async()=>{if(!chatIsOpen())chatOpen();await sleep(250);const ta=$('#cin');for(let i=0;i<=TOURMSG.length;i+=5){ta.value=TOURMSG.slice(0,i);autosize();await sleep(8)}ta.value=TOURMSG;autosize()},
  h:'Mandate il racconto della call',p:'Abbiamo scritto noi quello che Giuseppe direbbe dopo aver sentito Gennaro della Carrozzeria Esposito. Toccate la freccia per inviarlo.',
  done:()=>!!guide.ctx.docId&&!chat.busy,auto:()=>send($('#cin').value.trim()?$('#cin').value:TOURMSG)},
 {target:()=>{const m=[...$$('#cmsgs .msg.c')].pop();return m?.querySelector('.act')||m},before:()=>{pendingType.add(guide.ctx.docId)},
  h:'Neo ha fatto tre cose',p:'Ha scritto la pagina della call, creato la scadenza e portato la decisione nei Ricordi. Ogni azione è un link: toccate la prima, la pagina.',
  done:()=>location.hash==='#/doc/'+guide.ctx.docId,auto:()=>{if(!WIDE())chatClose();location.hash='#/doc/'+guide.ctx.docId}},
 {target:'#blocks',before:async()=>{await sleep(60);await animP},h:'La pagina si è scritta da sola',
  p:'È un file nel vostro Drive. Le righe grigie sono le parole di Giuseppe, messe in ordine: la decisione inizia con "Decisione:", la cosa da fare ha la casella.',next:'Continua'},
 {target:'#blocks .o-ded',h:'Confermate o correggete l\'ipotesi',p:'Questa riga l\'ha dedotta Neo: nessuno l\'ha detta. Toccate ✓ se vi torna, oppure cliccateci sopra e cambiatela: diventa vostra.',
  done:()=>!!tourDoc()&&!tourDoc().blocks.some(b=>b.o==='ded'),auto:()=>$('#blocks .o-ded [data-ok]')?.click()},
 {target:'#addline',before:()=>{guide.ctx.n=tourDoc().blocks.filter(b=>b.text.trim()).length},h:'Ora scrivete voi una riga',
  p:'Toccate qui e scrivete, per esempio cosa portare al corso. Voi e Neo scrivete sullo stesso file. Quando avete finito, «Ho finito, continua».',
  next:'Ho finito, continua',ready:()=>tourDoc().blocks.filter(b=>b.text.trim().length>2).length>guide.ctx.n,
  auto:async()=>{const d=tourDoc();const last=d.blocks[d.blocks.length-1];if(last&&!last.text&&last.type==='p'){d.blocks.pop();$('#blocks').lastElementChild?.remove()}
    const b=B('li','Portare i campioni del grigio metallizzato.',S.me);d.blocks.push(b);touch(d);
    $('#blocks').insertAdjacentHTML('beforeend',blockHTML({...b,text:''}));const bl=$('#blocks').lastElementChild;bl.scrollIntoView({block:'center',behavior:'smooth'});
    await new Promise(r=>typeInto(bl.querySelector('.bt'),b.text,r));bl.outerHTML=blockHTML(b);await sleep(250)}},
 {target:()=>$('#extract .btn.claude')||$('#extract'),before:()=>{document.activeElement?.blur?.();const d=tourDoc();const ex=$('#extract');if(ex){ex.outerHTML=extractHTML(d);bindHelp()}},
  h:'Generate l\'estratto',p:'In cima alla pagina, toccate il pulsante arancione: Neo rilegge tutto, anche la vostra riga, e lo riassume in poche righe.',
  done:()=>{const d=tourDoc(),ex=$('#extract');return !!d.extract&&!extractStale(d)&&!!ex&&!ex.classList.contains('typing')},auto:()=>claudeExtract(guide.ctx.docId)},
 {target:()=>navTarget('agenda'),h:'Aprite l\'Agenda',p:navText('Agenda'),done:()=>location.hash==='#/scadenze',auto:()=>{location.hash='#/scadenze'}},
 {target:()=>$(`[data-task="${guide.ctx.taskId}"] input`)||$(`[data-task="${guide.ctx.taskId}"]`),h:'Ecco la scadenza di lunedì',
  p:'Neo l\'ha creata dalla frase «ricordami… lunedì», sul cliente giusto. Facciamo finta che sia fatta: spuntatela.',
  done:()=>!!S.tasks.find(x=>x.id===guide.ctx.taskId)?.done,auto:()=>toggleTask(guide.ctx.taskId)},
 {target:brainTarget('memoria'),h:'Aprite i Ricordi',p:brainText('Ricordi'),done:()=>location.hash==='#/memoria',auto:()=>{location.hash='#/memoria'}},
 {target:()=>$(`[data-mem="${guide.ctx.memId}"]`),h:'Confermate la decisione',
  p:'Viene dalla pagina della call: il link è sotto. È arancione perché l\'ha estratta Neo. Toccate «Conferma»: diventa un fatto, con il vostro nome.',
  done:()=>S.memory.find(m=>m.id===guide.ctx.memId)?.o!=='ded',auto:()=>confirmMem(guide.ctx.memId)},
 {target:()=>navTarget('home'),h:'Tornate alla Home',p:navText('Home'),done:()=>location.hash==='#/home',auto:()=>{location.hash='#/home'}},
 {target:'.cards .fcard',h:'Fine del giro',p:'In Home ritrovate tutto: la pagina che avete scritto con Neo, le scadenze, le cose da controllare. Adesso provate voi: scrivete a Neo quello che volete.',next:'Chiudi la demo'},
];
function guideStart(){MOD.neo=true;MOD.sat=true;applyMods();closeModal();closeSide();hidePops();guide.on=true;guide.i=-1;guide.ctx={};guide.busy=false;guideNext()}
function guideEnd(){guide.on=false;guide.autoplay=false;clearTimeout(guide.autoT);clearInterval(gTimer);hideCoach();$('#spot').style.display='none'}
async function guideNext(){
  if(guide.busy||!guide.on)return;guide.busy=true;clearInterval(gTimer);clearTimeout(guide.autoT);
  guide.i++;if(guide.i>=GUIDE.length){guide.busy=false;return guideEnd()}
  const s=GUIDE[guide.i];hideCoach();$('#spot').style.display='none';
  if(s.go&&location.hash!==s.go){location.hash=s.go;await sleep(150)}
  if(s.before)await s.before();
  await sleep(120);guide.busy=false;if(guide.on)showCoach(s);
}
/* modalità automatica: la demo va avanti da sola, con il tempo di leggere; si mette in pausa quando si vuole */
async function guideAuto(){const s=GUIDE[guide.i];if(!s||guide.busy||!guide.on)return;
  if(!s.auto){guideNext();return}
  guide.busy=true;setCoachBusy();try{await s.auto()}catch(e){console.error(e)}guide.busy=false;if(!s.done&&GUIDE[guide.i]===s)guideNext()}
function scheduleAuto(ms){clearTimeout(guide.autoT);if(!guide.autoplay||!guide.on)return;const s=GUIDE[guide.i];
  if(ms==null){const txt=typeof s.p==='function'?s.p():s.p;ms=Math.min(7000,2600+txt.replace(/<[^>]+>/g,'').length*20)}
  guide.autoT=setTimeout(()=>{if(guide.autoplay&&GUIDE[guide.i]===s)guideAuto()},ms)}
function toggleAuto(){guide.autoplay=!guide.autoplay;drawAutoBtn();if(guide.autoplay)scheduleAuto(900);else clearTimeout(guide.autoT)}
function drawAutoBtn(){const b=$('#gPlay');if(!b)return;b.textContent=guide.autoplay?'❚❚ Pausa':'▶ Modalità auto';b.title=guide.autoplay?'Ferma la riproduzione automatica':'La demo va avanti da sola: potete metterla in pausa quando volete';
  const st=$('#coach .cstep');if(st&&!st.dataset.done)st.innerHTML=stepLabel()}
const stepLabel=()=>{const s=GUIDE[guide.i];return `DEMO GUIDATA · PASSO ${guide.i+1} DI ${GUIDE.length}`+(guide.autoplay?' · IN AUTOMATICO':s.done?' · AZIONE RICHIESTA':'')}
function coachTarget(s){if(!s.target)return null;const t=typeof s.target==='function'?s.target():$(s.target);return t&&t.getClientRects().length?t:null}
function showCoach(s){
  const n=GUIDE.length;const co=$('#coach');const p=typeof s.p==='function'?s.p():s.p;
  const main=s.done?'':`<button class="btn primary" id="gNext">${s.next||'Continua'} →</button>`;
  co.innerHTML=`<div class="bar"><i style="width:${Math.round((guide.i+1)/n*100)}%"></i></div><div class="cstep">${stepLabel()}</div><h4>${s.h}</h4><p id="gText">${p}</p>
   <div class="mfoot"><button class="btn sm ghost" id="gExit">Esci</button><div class="row"><button class="btn sm" id="gPlay"></button>${main}</div></div>`;
  $('#gExit').onclick=guideEnd;$('#gNext')&&($('#gNext').onclick=guideNext);$('#gPlay').onclick=toggleAuto;drawAutoBtn();scheduleAuto();
  co.classList.add('on');
  /* sul telefono la finestra sta in basso: il punto da toccare si porta in alto, sopra di lei */
  const t=coachTarget(s);if(t){const r=t.getBoundingClientRect();
    if(innerWidth<=640){const room=innerHeight-co.offsetHeight-24;if(r.top<56||r.bottom>room)scrollBy({top:r.top-64,behavior:'smooth'})}
    else if(r.top<56||r.bottom>innerHeight-20)t.scrollIntoView({block:'center',behavior:'smooth'})}
  placeCoach();
  gTimer=setInterval(()=>{
    if(!guide.on||GUIDE[guide.i]!==s){clearInterval(gTimer);return}
    placeCoach();
    if(typeof s.p==='function'){const nt=s.p();if($('#gText').textContent!==nt)$('#gText').textContent=nt}
    if(s.ready&&$('#gNext'))$('#gNext').disabled=!s.ready()&&!guide.autoplay;
    if(s.done&&!guide.busy&&s.done()){clearInterval(gTimer);guide.busy=true;const st=$('#coach .cstep');st.dataset.done='1';st.textContent='✓ COMPLETATO';setTimeout(()=>{guide.busy=false;guideNext()},500)}
  },200);
}
/* la finestra della guida non copre mai quello che va toccato, né la chat */
function placeCoach(){
  if(!guide.on)return;const s=GUIDE[guide.i];if(!s)return;const t=coachTarget(s);const sp=$('#spot'),co=$('#coach');
  const W=innerWidth,H=innerHeight,w=co.offsetWidth,h=co.offsetHeight;
  if(!t){sp.style.cssText='display:block;left:50%;top:45%;width:0;height:0';co.style.left=Math.max(12,(W-w)/2)+'px';co.style.top=Math.max(12,H*0.45-h/2)+'px';return}
  const r=t.getBoundingClientRect(),p=6;sp.style.cssText=`display:block;left:${r.left-p}px;top:${r.top-p}px;width:${r.width+2*p}px;height:${r.height+2*p}px`;
  const m=14;const avoid=[{l:r.left-p-m,t:r.top-p-m,r:r.right+p+m,b:r.bottom+p+m}];
  const ch=$('#chat');const chatOn=chatIsOpen();const cr=ch.getBoundingClientRect();const inChat=chatOn&&ch.contains(t);
  if(chatOn&&!inChat&&cr.left>0)avoid.push({l:cr.left,t:0,r:W,b:H});
  const cy=clamp(r.top,12,H-h-12),cx=clamp(r.left,12,W-w-12);const c=[];
  if(W<=640){c.push([12,H-h-12],[12,52])}
  else{if(inChat&&cr.left>w+28)c.push([cr.left-w-20,clamp(r.top+r.height/2-h/2,12,H-h-12)]);
    c.push([cx,r.bottom+16],[cx,r.top-h-16],[r.left-w-20,cy],[r.right+20,cy],[12,56],[W-w-12,56],[12,H-h-12],[W-w-12,H-h-12])}
  const fits=([x,y])=>x>=8&&y>=8&&x+w<=W-8&&y+h<=H-8;
  const hit=([x,y])=>avoid.some(a=>x<a.r&&x+w>a.l&&y<a.b&&y+h>a.t);
  /* la finestra resta dov'è finché può: si sposta solo se smette di starci o copre il punto da toccare */
  const cur=guide.pos&&guide.pos.i===guide.i&&guide.pos.W===W&&guide.pos.h===h?[guide.pos.x,guide.pos.y]:null;
  const best=cur&&fits(cur)&&!hit(cur)?cur:(c.find(k=>fits(k)&&!hit(k))||c.find(k=>!hit(k))||c[0]);
  guide.pos={i:guide.i,x:best[0],y:best[1],W,h};
  co.style.left=best[0]+'px';co.style.top=best[1]+'px';
}
function hideCoach(){$('#coach').classList.remove('on')}
function setCoachBusy(){const b=$('#gNext');if(b)b.disabled=true}
addEventListener('scroll',()=>{if(guide.on)placeCoach()},{passive:true});
addEventListener('resize',()=>{if(guide.on)placeCoach()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&guide.on)guideEnd()});

/* ---------- collegamenti ---------- */
function autosize(){const ta=$('#cin');ta.style.height='auto';ta.style.height=Math.min(140,ta.scrollHeight)+'px'}
$('#fab').onclick=chatOpen;$('#chatX').onclick=chatClose;
$('#cin').addEventListener('input',autosize);
$('#cin').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();send($('#cin').value)}});
$('#cform').onsubmit=e=>{e.preventDefault();send($('#cin').value)};
$('#chat').addEventListener('click',e=>{const a=e.target.closest('a.act');if(a&&!WIDE()){chatClose()}});
addEventListener('hashchange',()=>{if($('#chat').classList.contains('on'))setTimeout(chatCtx,30)});
