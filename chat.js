/* =====================================================================
   CHAT CON CLAUDE + PROVA GUIDATA
   Nel prototipo Claude è simulato: riconosce poche richieste e risponde
   con testi preparati. Nel prodotto finale (fase 4) qui c'è Claude vero,
   via API, collegato agli stessi file.
   ===================================================================== */
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const WIDE=()=>innerWidth>=1180;
const pendingType=new Set();
let animP=Promise.resolve();
const chat={msgs:[{r:'c',t:'Ciao! Sono Claude, lavoro sulle pagine di Kore con voi.\nRaccontatemi una call, chiedetemi di un cliente, o fatemi riassumere una pagina.'}],busy:false};

/* ---------- apertura, contesto ---------- */
function chatOpen(){$('#chat').classList.add('on');document.body.classList.add('chat-open');chatCtx();drawChat();if(innerWidth>640)setTimeout(()=>$('#cin').focus({preventScroll:true}),230)}
function chatClose(){$('#chat').classList.remove('on');document.body.classList.remove('chat-open')}
function viewDoc(){const [,r,arg]=(location.hash||'').split('/');if(r==='doc')return docById(arg);if(r==='cliente'&&cl(arg))return clientDoc(arg);return null}
function viewClient(){const [,r,arg]=(location.hash||'').split('/');if(r==='cliente')return cl(arg);const d=viewDoc();return d&&d.c?cl(d.c):null}
function chatCtx(){const d=viewDoc(),c=viewClient();$('#cctx').textContent='Sta guardando con te: '+(d&&d.folder!=='clienti'?`${d.icon} ${d.title||'Senza titolo'}`:c?`${c.emoji} ${c.name}`:($('#crumbs').textContent.replace(/^Kore \/ /,'')||'Home'));drawChips()}

/* ---------- disegno ---------- */
const TOURMSG='Ho sentito Mario del Forno Bellucci. Il reel all\'alba lo giriamo giovedì alle 6. Abbiamo deciso di puntare tutto sul panettone fino a Natale. Ricordami di mandargli le domande per l\'intervista lunedì.';
function msgHTML(m){
  if(m.r==='u')return `<div class="msg u"><span class="mt">${esc(m.t)}</span></div>`;
  return `<div class="msg c"><div class="cav">✦</div><div class="mb">${m.wait?'<span class="dots"><i></i><i></i><i></i></span>':`<span class="mt">${esc(m.t)}</span>`}${(m.acts||[]).map(actHTML).join('')}</div></div>`;
}
const actHTML=a=>`<a class="act" href="${a.href}"><span class="ai">${a.ic}</span><span>${esc(a.t)}<small>${esc(a.s)}</small></span></a>`;
function drawChat(){$('#cmsgs').innerHTML=chat.msgs.map(msgHTML).join('');scrollChat()}
const scrollChat=()=>{const m=$('#cmsgs');m.scrollTop=m.scrollHeight};
function drawChips(){
  const d=viewDoc(),c=viewClient();const chips=[];
  if(!S.docs.some(x=>x.c==='bellucci'&&x.id.startsWith('call-')))chips.push(['☎️ Racconta una call',TOURMSG]);
  if(d)chips.push(['✦ Riassumi questa pagina','Riassumi questa pagina']);
  if(d&&d.blocks.some(b=>/^decisione:/i.test(b.text)))chips.push(['🧭 Estrai le decisioni','Estrai le decisioni da questa pagina']);
  chips.push([c?`🔎 Cosa so di ${c.name}?`:'🔎 Cosa so del Cortile?',c?`Cosa so di ${c.name}?`:'Cosa so del Cortile?']);
  chips.push(['⏰ Cosa c\'è questa settimana?','Cosa c\'è da fare questa settimana?']);
  chips.push(['＋ Nuovo cliente','Abbiamo un nuovo cliente: Gelateria Polare, referente Chiara.']);
  $('#chips').innerHTML=chips.map(([l,t])=>`<button class="chip" data-t="${esc(t)}">${esc(l)}</button>`).join('');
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
  if(res.go&&!opts.noGo){
    if(WIDE()){if(res.typeDoc)pendingType.add(res.typeDoc);if(location.hash===res.go)render();else location.hash=res.go}
  }else if(res.refresh!==false&&!opts.noGo){refreshView()}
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
const DED={bellucci:'Mario sembra più sciolto davanti alla camera quando racconta il suo lavoro che quando presenta i prodotti: conviene un\'intervista, non uno spot.',
  cortile:'Giulia ragiona a lungo termine: le proposte che parlano di clienti che tornano la convincono più di quelle sui numeri di una sera.'};

function claudeReply(text){
  const t=text.toLowerCase();const c=findClient(text);
  if(/nuovo cliente/.test(t))return intentNewClient(text);
  if(c&&/(ho sentito|ho chiamato|call|chiamat|incontrat|parlato con|sentito)/.test(t))return intentCall(text,c);
  if(/ricordami|promemoria|scadenza per/.test(t))return intentTask(text,c);
  if(/riassum|estratto/.test(t))return intentExtract();
  if(/decision/.test(t))return intentDecisions();
  if(/settimana|oggi|cosa devo|da fare/.test(t))return intentWeek();
  if(c||/cosa so|dimmi di|com'è/.test(t))return c?intentClient(c):{t:'Di quale cliente? Scrivimi il nome, per esempio "Cosa so del Cortile?".',refresh:false};
  return {t:'Nel prototipo so fare poche cose, quelle qui sotto: raccontarmi una call, chiedermi di un cliente, riassumere la pagina che stai guardando, creare una scadenza o un cliente.\n\nNel prodotto vero potete chiedermi quello che volete, e lavoro su tutte le pagine di Kore.',refresh:false};
}
function logLine(t){S.log.unshift({d:'2026-12-01 '+new Date().toTimeString().slice(0,5),who:S.me,t})}

function intentCall(text,c){
  let body=text.replace(/^[^.:]*?(ho sentito|ho chiamato|sentito|parlato con)[^.:]*[.:]\s*/i,'');
  const sents=body.split(/(?<=[.!?])\s+/).map(s=>s.trim()).filter(Boolean);
  const doc={id:'call-'+c.id+'-'+Date.now(),folder:'riunioni',c:c.id,icon:'☎️',title:`Call ${c.name} · 1 dicembre`,updated:TODAY_S,by:S.me,extract:null,blocks:[]};
  const blocks=[B('p',`Call con ${c.contatto}. Appunti di ${PEOPLE[S.me].n}, scritti da Claude.`,S.me)];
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
  logLine(`Con Claude: call con ${c.name}; scritta la pagina, ${tasks.length} scadenz${tasks.length===1?'a':'e'}, ${decs.length} decision${decs.length===1?'e':'i'} in memoria.`);
  guide.ctx={docId:doc.id,taskId:tasks[0]?.id,memId:mems[0]?.id};
  const acts=[{ic:'📄',t:doc.title,s:'Pagina scritta nella cartella Riunioni',href:'#/doc/'+doc.id}];
  tasks.forEach(k=>acts.push({ic:'⏰',t:k.t,s:`Scadenza creata · ${rel(k.d)}`,href:'#/scadenze'}));
  mems.forEach(k=>acts.push({ic:'🧭',t:k.t,s:'Decisione portata in Memoria · da confermare',href:'#/memoria'}));
  return {t:`Fatto. Ho scritto gli appunti della call con ${c.contatto.split(' ')[0]} in una pagina nuova${tasks.length?', ho creato la scadenza':''}${decs.length?' e ho portato la decisione nella memoria di '+c.name:''}.\n\nHo aggiunto anche una mia ipotesi su ${c.contatto.split(' ')[0]}: è in arancione, confermala solo se ti torna.`,acts,go:'#/doc/'+doc.id,typeDoc:doc.id};
}
function intentTask(text,c){
  const what=cap(stripDay(text.replace(/.*?(ricordami di|ricordami che|promemoria:?|scadenza per)\s*/i,'')))||'Promemoria';const d=parseDay(text);
  const task={id:Date.now(),t:what,c:c?.id||null,who:S.me,d,done:false};S.tasks.push(task);logLine('Con Claude: creata la scadenza "'+what+'".');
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
  if(!found.length)return {t:'In questa pagina non trovo righe che iniziano con "Decisione:". Se una frase è una decisione, scrivila così e la porto in memoria.',refresh:false};
  if(!nw.length)return {t:'Le decisioni di questa pagina sono già tutte in memoria.',refresh:false};
  return {t:`Ho portato ${nw.length} ${nw.length===1?'decisione':'decisioni'} nella memoria, con il link a questa pagina. Restano da confermare.`,acts:nw.map(m=>({ic:'🧭',t:m.t,s:'In Memoria · da confermare',href:'#/memoria'})),refresh:false};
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
  return {t:`${c.name}: ${STATI[c.stato][0].toLowerCase()}, la segue ${PEOPLE[c.ref].n}. Piano: ${c.piano}.\n\n`+(mem.length?'Cosa sappiamo:\n'+mem.slice(0,4).map(m=>`• ${m.t}${lab(m)}`).join('\n'):'In memoria non c\'è ancora niente.')+(next?`\n\nProssima scadenza: ${next.t}, ${rel(next.d)}.`:''),acts:[{ic:c.emoji,t:c.name,s:'Apri la pagina del cliente',href:'#/cliente/'+c.id}],refresh:false};
}
function intentNewClient(text){
  let name=(text.split(/nuovo cliente[:,]?\s*/i)[1]||'').split(/[,.;]/)[0].replace(/^(la|il|lo|l'|i|le|gli)\s+/i,'').trim();
  if(!name)return {t:'Come si chiama il nuovo cliente?',refresh:false};name=cap(name);
  const ref=(text.match(/referente\s+([A-ZÀ-Ü][\wà-ü]+)/i)||[])[1]||'—';
  let id=name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');if(cl(id))id+='-'+Date.now();
  S.clients.push({id,name,settore:'Food',stato:'nuovo',ref:S.me,contatto:ref,piano:'Da definire',da:'2026-12',emoji:'✨'});logLine(`Con Claude: nuovo cliente ${name}.`);
  return {t:`Ho creato ${name} come nuovo contatto, seguito da ${PEOPLE[S.me].n}${ref!=='—'?`, referente ${ref}`:''}. Il settore l'ho messo a caso: correggilo nella pagina.`,acts:[{ic:'✨',t:name,s:`Nuovo cliente · clienti/${id}.md`,href:'#/cliente/'+id}]};
}

/* ---------- pagina che si scrive davanti a te ---------- */
function animateDoc(doc){
  animP=new Promise(async res=>{
    const root=$('#blocks');if(!root)return res();root.innerHTML='';const by=$('#docby');if(by)by.innerHTML='<span class="writing"><i></i>Claude sta scrivendo…</span>';
    for(const b of doc.blocks){if(!document.body.contains(root))break;root.insertAdjacentHTML('beforeend',blockHTML({...b,text:''}));const bl=root.lastElementChild;bl.classList.add('typing');
      const rc=bl.getBoundingClientRect();if(rc.bottom>innerHeight-30)bl.scrollIntoView({block:'end',behavior:'smooth'});
      await new Promise(r=>typeInto(bl.querySelector('.bt'),b.text,r));bl.outerHTML=blockHTML(b);await sleep(90)}
    const m=$('#docby');if(m)m.innerHTML=`Modificata da ${who(doc.by)} · ${fd(doc.updated)}`;res()});
  return animP;
}

/* ---------- prova guidata ---------- */
const guide={i:-1,ctx:{},on:false,busy:false};
const GUIDE=[
 {h:'Prova guidata · 2 minuti',p:'Vi faccio vedere una giornata tipo: Domenico racconta una call a Claude, Claude scrive le pagine, voi controllate e correggete. Durante il giro potete toccare tutto.',go:'#/home',next:'Iniziamo'},
 {target:'#fab',h:'Qui parlate con Claude',p:'La chat è sempre qui in basso a destra, in ogni pagina, dal computer e dal telefono.',next:'Apri la chat',run:async()=>{chatOpen();await sleep(260)}},
 {target:'.cform',before:()=>{chatOpen()},h:'Raccontate, come a un collega',p:'Domenico ha appena sentito Mario del Forno Bellucci. Scrive quello che si sono detti, senza preoccuparsi di dove va.',next:'Scrivi e invia',
  run:async()=>{const ta=$('#cin');ta.value='';for(let i=0;i<=TOURMSG.length;i+=4){ta.value=TOURMSG.slice(0,i);autosize();await sleep(10)}ta.value=TOURMSG;autosize();await sleep(250);hideCoach();await send(TOURMSG,{noGo:true})}},
 {target:()=>[...$$('#cmsgs .msg.c')].pop(),h:'Claude ha fatto tre cose',p:'Ha scritto la pagina della call, creato la scadenza di lunedì e portato la decisione nella memoria. Ogni azione è un link: potete controllarla.',next:'Vedi la pagina'},
 {go:()=>'#/doc/'+guide.ctx.docId,pre:()=>{if(!WIDE())chatClose();pendingType.add(guide.ctx.docId)},before:async()=>{await sleep(50);await animP},target:'#blocks',h:'La pagina, scritta davanti a voi',p:'È un file nel vostro Drive. Le righe grigie sono le parole di Domenico, messe in ordine. Le decisioni iniziano con "Decisione:", le cose da fare hanno la casella.'},
 {target:'#blocks .o-ded',h:'Questa è un\'ipotesi, non un fatto',p:'Claude l\'ha dedotta: nessuno l\'ha detta. Confermatela con ✓, oppure cliccateci sopra e correggetela: diventa vostra.'},
 {target:'#addline',before:()=>{guide.ctx.n=docById(guide.ctx.docId).blocks.length},h:'Ora scrivete voi',p:'Cliccate qui e aggiungete una riga: per esempio cosa portare allo shooting. Voi e Claude scrivete sullo stesso file. Se preferite, la scrivo io al posto vostro.',next:'Avanti',
  run:async()=>{const d=docById(guide.ctx.docId);if(d.blocks.length>guide.ctx.n&&d.blocks.slice(guide.ctx.n).some(b=>b.text.trim()))return;
    const last=d.blocks[d.blocks.length-1];if(last&&!last.text&&last.type==='p'){d.blocks.pop();$('#blocks').lastElementChild?.remove()}
    const b=B('li','Portare due luci in più: all\'alba nel forno è buio.',S.me);d.blocks.push(b);touch(d);
    $('#blocks').insertAdjacentHTML('beforeend',blockHTML({...b,text:''}));const bl=$('#blocks').lastElementChild;bl.scrollIntoView({block:'center',behavior:'smooth'});
    await new Promise(r=>typeInto(bl.querySelector('.bt'),b.text,r));bl.outerHTML=blockHTML(b);await sleep(300)}},
 {target:'#extract',before:async()=>{const d=docById(guide.ctx.docId);d.extract={t:makeExtract(d),d:TODAY_S};save();$('#extract').outerHTML=extractHTML(d);bindHelp();
    const b=$('#extract');b.scrollIntoView({block:'center',behavior:'smooth'});await sleep(350);const et=b.querySelector('.et'),full=et.textContent;et.textContent='';b.classList.add('typing');await new Promise(r=>typeInto(et,full,r));b.classList.remove('typing')},
  h:'L\'estratto si scrive da solo',p:'Claude rilegge la pagina, anche la riga che avete aggiunto voi, e scrive in poche righe cosa c\'è dentro. Lo stesso estratto lo vedete in Home e tra i file.'},
 {go:'#/scadenze',target:()=>$(`[data-task="${guide.ctx.taskId}"]`),h:'La scadenza è già qui',p:'Claude l\'ha creata dalla frase "ricordami… lunedì", con il cliente giusto. Quando è fatta, si spunta.'},
 {go:'#/memoria',target:()=>$(`[data-mem="${guide.ctx.memId}"]`),h:'La decisione è nella memoria',p:'Con il link alla pagina da cui viene. Resta arancione finché qualcuno non la conferma. Fra sei mesi saprete perché avete puntato sul panettone.'},
 {go:'#/home',target:'.cards',h:'E tutto torna in Home',p:'Gli estratti delle ultime pagine, le scadenze, le cose da confermare. Fine del giro: adesso provate voi, scrivendo a Claude quello che volete.',next:'Fine',run:async()=>{if(!WIDE())return;chatOpen()}},
];
function guideStart(){closeModal();closeSide();hidePops();guide.on=true;guide.i=-1;guide.ctx={};guideNext()}
function guideEnd(){guide.on=false;hideCoach();$('#spot').style.display='none';try{localStorage.setItem('kore-tour','1')}catch(e){}}
async function guideNext(){
  if(guide.busy)return;guide.busy=true;
  const cur=GUIDE[guide.i];if(cur&&cur.run){setCoachBusy();await cur.run()}
  guide.i++;if(guide.i>=GUIDE.length){guide.busy=false;return guideEnd()}
  const s=GUIDE[guide.i];hideCoach();
  if(s.pre)s.pre();
  if(s.go){const h=typeof s.go==='function'?s.go():s.go;if(location.hash!==h){location.hash=h;await sleep(150)}}
  if(s.before)await s.before();
  await sleep(120);guide.busy=false;showCoach(s);
}
function coachTarget(s){if(!s.target)return null;return typeof s.target==='function'?s.target():$(s.target)}
function showCoach(s){
  const t=coachTarget(s);const n=GUIDE.length;
  const co=$('#coach');co.innerHTML=`<div class="bar"><i style="width:${Math.round((guide.i+1)/n*100)}%"></i></div><div class="cstep">PROVA GUIDATA · ${guide.i+1} DI ${n}</div><h4>${s.h}</h4><p>${s.p}</p>
   <div class="mfoot"><button class="btn sm" id="gExit">Esci</button><button class="btn primary" id="gNext">${s.next||'Avanti'} →</button></div>`;
  $('#gExit').onclick=guideEnd;$('#gNext').onclick=guideNext;
  if(t){const r=t.getBoundingClientRect();if(r.top<56||r.bottom>innerHeight-20){t.scrollIntoView({block:'center',behavior:'smooth'});setTimeout(placeCoach,380)}}
  co.classList.add('on');placeCoach();
}
function placeCoach(){
  if(!guide.on)return;const s=GUIDE[guide.i];if(!s)return;const t=coachTarget(s);const sp=$('#spot'),co=$('#coach');
  if(!t){sp.style.cssText='display:block;left:50%;top:40%;width:0;height:0';co.style.left=Math.max(12,(innerWidth-co.offsetWidth)/2)+'px';co.style.top=Math.max(12,innerHeight*0.4-co.offsetHeight/2)+'px';return}
  const r=t.getBoundingClientRect(),p=6;sp.style.cssText=`display:block;left:${r.left-p}px;top:${r.top-p}px;width:${r.width+2*p}px;height:${r.height+2*p}px`;
  if(innerWidth<=640)return;
  const w=co.offsetWidth,h=co.offsetHeight;let x=Math.min(Math.max(12,r.left),innerWidth-w-12),y=r.bottom+14;
  if(y+h>innerHeight-12){y=r.top-h-14;if(y<12){y=Math.max(12,Math.min(innerHeight-h-12,r.top));x=r.left>w+30?r.left-w-20:Math.min(innerWidth-w-12,r.right+20)}}
  co.style.left=x+'px';co.style.top=y+'px';
}
function hideCoach(){$('#coach').classList.remove('on')}
function setCoachBusy(){const b=$('#gNext');if(b){b.disabled=true;b.textContent='…'}}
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
