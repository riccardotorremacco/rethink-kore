/* Orbita — il mockup allineato all'app vera (~/orbita, main 3c2c47d).
   Le schermate rifanno i componenti dell'app con gli stessi nomi di classe: il disegno arriva da app.css
   (copiato con demo/sync-css.sh) e non si ridisegna qui. I dati stanno in index.html, in blocchi che le demo
   sostituiscono (demo/build.py). Tutto si salva solo in questo browser; «Ricomincia la demo» riparte da zero. */

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- date e numeri, come lib/format.ts ---------- */
const today = () => isoD(new Date());
const daysFrom = (s) => Math.round((new Date(s + 'T00:00') - new Date(today() + 'T00:00')) / 864e5);
function when(s) {
  if (!s) return 'senza data';
  const n = daysFrom(s);
  if (n === 0) return 'oggi'; if (n === 1) return 'domani'; if (n === -1) return 'ieri';
  if (n < 0) return `${-n} giorni fa`;
  if (n < 7) return new Date(s + 'T00:00').toLocaleDateString('it-IT', { weekday: 'long' });
  return new Date(s + 'T00:00').toLocaleDateString('it-IT', { day: 'numeric', month: 'short' });
}
const dateClass = (due, done = false) => { if (!due || done) return ''; const n = daysFrom(due); return n < 0 ? 'late' : n <= 1 ? 'soon' : ''; };
const eur = (n) => { const [i, d] = Math.abs(n).toFixed(2).split('.'); return (n < 0 ? '-€ ' : '€ ') + i.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (d === '00' ? '' : ',' + d); };
const day = (d) => new Date(d.length === 10 ? d + 'T00:00' : d).toLocaleDateString('it-IT', { day: 'numeric', month: 'short' });
function ago(iso) {
  if (!iso) return '';
  const d = new Date(iso), now = new Date(), min = Math.round((now - d) / 6e4);
  if (min < 2) return 'adesso'; if (min < 60) return `${min} minuti fa`;
  if (min < 1440 && d.getDate() === now.getDate()) { const h = Math.round(min / 60); return `${h} ${h === 1 ? 'ora' : 'ore'} fa`; }
  const days = Math.round((new Date(now.toDateString()) - new Date(d.toDateString())) / 864e5);
  if (days === 1) return 'ieri';
  if (days < 7) return d.toLocaleDateString('it-IT', { weekday: 'long' });
  return d.toLocaleDateString('it-IT', { day: 'numeric', month: 'short' });
}
const initials = (n) => n.split(' ').map((x) => x[0]).join('').slice(0, 2).toUpperCase();
const AV = ['#3f6fb5', '#3d7a55', '#b0603a', '#7a5ab8', '#2f7f86', '#a84a6a', '#6b6f2a'];
const avColor = (id) => AV[[...(id ?? '')].reduce((a, c) => a + c.charCodeAt(0) * 7, 0) % AV.length];
const nowIso = () => new Date().toISOString();
const newId = (p) => p + Math.random().toString(36).slice(2, 8);

/* ---------- tipi e stati, come lib/format.ts ---------- */
const KINDS = [['cliente', 'Clienti', 'Cliente'], ['progetto', 'Progetti', 'Progetto'], ['processo', 'Processi', 'Processo'], ['obiettivo', 'Obiettivi', 'Obiettivo'], ['altro', 'Altro', 'Altro']];
const KIND_COLOR = { cliente: '#2f6fd6', progetto: '#7a4fd8', processo: '#1f9d62', obiettivo: '#d9711c', altro: '#111111' };
const KIND_ICON = { cliente: 'pianeta', progetto: 'razzo', processo: 'ingranaggio', obiettivo: 'traguardo', altro: 'cervello' };
const FASI_CLIENTE = [['nuovo', 'Lead'], ['proposta', 'Proposta'], ['trattativa', 'Trattativa'], ['attivo', 'Cliente'], ['pausa', 'In pausa'], ['chiuso', 'Chiuso'], ['perso', 'Perso']];
const FASI_ALTRO = [['attivo', 'Attivo'], ['pausa', 'In pausa'], ['chiuso', 'Chiuso']];
const IN_VENDITA = ['proposta', 'trattativa'];
const EVENT_KINDS = [['call', 'Call'], ['mail', 'Mail'], ['incontro', 'Incontro'], ['preventivo', 'Preventivo'], ['whatsapp', 'WhatsApp'], ['nota', 'Nota']];
const FIELD_HINTS = ['Scadenza', 'Budget', 'Telefono', 'Mail', 'Link', 'Indirizzo'];
const PILL = { nuovo: 'c-blue', proposta: 'c-yellow', trattativa: 'c-yellow', attivo: 'c-green', pausa: 'c-gray', chiuso: 'c-gray', perso: 'c-gray' };
const kindLabel = (k) => KINDS.find(([x]) => x === k)?.[2] ?? k;
const fasiSpace = () => FASI_CLIENTE.map(([k, l]) => [k, S.fasi[k]?.label?.trim() || l, !!S.fasi[k]?.off]);
const fasiUsate = (keep) => fasiSpace().filter(([k, , off]) => !off || k === keep).map(([k, l]) => [k, l]);
const nomeFase = (f, kind = 'cliente') => (kind === 'cliente' ? fasiSpace().find(([k]) => k === f)?.[1] : FASI_ALTRO.find(([k]) => k === f)?.[1]) ?? f;
const CLIENTI = () => WORDS.clienti; // il nome della sezione: «Clienti» di base, una demo può chiamarla in un altro modo

/* ---------- lo stato: i dati di index.html, poi le modifiche fatte in questo browser ---------- */
let S;
function seed() {
  return { v: 1, sats: structuredClone(SATS), notes: structuredClone(NOTES), tasks: structuredClone(TASKS), events: structuredClone(EVENTS),
    manifest: MANIFEST, fasi: structuredClone(FASI), shortcuts: structuredClone(SHORTCUTS), keys: [], mini: false, entered: false, saved: [], neo: [], agentDone: false };
}
function load() { try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.v === 1) return s; } catch {} return seed(); }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} }
function resetDemo(to = '#/accesso') { localStorage.removeItem(KEY); localStorage.removeItem(KEY + '-splash'); S = seed(); save(); location.hash = to; render(); }
const sat = (id) => S.sats.find((x) => x.id === id);
const person = (k) => PEOPLE[k]?.n ?? '—';
const subtree = (id) => [id, ...S.sats.filter((y) => y.parent === id).flatMap((y) => subtree(y.id))];
const touch = (id) => { const x = sat(id); if (x) x.upd = nowIso(); };

/* ---------- icone, come components/icons.tsx e FolderIcon.tsx ---------- */
const Svg = (d, s = 22, w = 1.8) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const Ic = {
  home: (s) => Svg('<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>', s),
  clienti: (s) => Svg('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><path d="M15.5 4.8a3.3 3.3 0 0 1 0 6.4M17.5 14.7c2 .7 3.4 2.4 4 5.3"/>', s),
  agenda: (s = 24) => Svg('<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="m7.5 9 1.5 1.5L12 7.5M7.5 15.5 9 17l3-3M14.5 9h3M14.5 15.5h3"/>', s),
  brain: (s) => Svg('<path d="M12 5.2a3 3 0 0 0-5.4 1.3A3 3 0 0 0 4.4 11a3.1 3.1 0 0 0 1.4 4.8 3 3 0 0 0 4 2.6c.8.5 1.4.6 2.2.6z"/><path d="M12 5.2a3 3 0 0 1 5.4 1.3 3 3 0 0 1 2.2 4.5 3.1 3.1 0 0 1-1.4 4.8 3 3 0 0 1-4 2.6c-.8.5-1.4.6-2.2.6"/><path d="M12 5.2V19"/>', s),
  search: (s = 18) => Svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', s),
  menu: (s = 22) => Svg('<path d="M4 7h16M4 12h16M4 17h16"/>', s),
  clock: (s = 18) => Svg('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M5 3.5 2.5 6M19 3.5 21.5 6"/>', s),
  gear: (s = 18) => Svg('<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>', s),
  out: (s = 18) => Svg('<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M10 16l-4-4 4-4M6 12h10"/>', s),
  file: (s = 18) => Svg('<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/>', s),
  folder: (s = 18) => Svg('<path d="M3.5 7a2 2 0 0 1 2-2h4l2 2.5h7a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>', s),
  info: (s = 18) => Svg('<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6v.2"/>', s),
  pin: (s = 18) => Svg('<path d="M9 4h6l-1 5 3 3v2H7v-2l3-3zM12 14v6"/>', s),
  trash: (s = 18) => Svg('<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13M10 11v5M14 11v5"/>', s),
  back: () => Svg('<path d="m15 5-7 7 7 7"/>', 20, 2),
  rail: (mini) => Svg(`<rect x="3.5" y="4" width="17" height="16" rx="3"/><path d="${mini ? 'M9 4v16M13 10l2 2-2 2' : 'M9 4v16M15 10l-2 2 2 2'}"/>`, 20),
  plus: (s = 16) => Svg('<path d="M12 5v14M5 12h14"/>', s, 2),
  x: (s = 14) => Svg('<path d="M6 6l12 12M18 6 6 18"/>', s, 2),
  rete: (s = 20) => Svg('<path d="M3.5 15.2 16.6 8.8l1.9 3.8-13.1 6.4z"/><path d="m16.6 8.8 3-1.5 1.9 3.8-3 1.5"/><path d="m10.5 15.6-3 5.4M11.6 15.1l3.1 5.9"/>', s),
  people: (s = 20) => Svg('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5M16 11h6M19 8v6"/>', s),
  cal: (s = 20) => Svg('<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M9 3v4M15 3v4"/>', s),
  board: (s = 20) => Svg('<rect x="3.5" y="4" width="5" height="16" rx="1.5"/><rect x="9.5" y="4" width="5" height="11" rx="1.5"/><rect x="15.5" y="4" width="5" height="7" rx="1.5"/>', s),
  pen: (s = 20) => Svg('<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>', s),
  up: (s = 20) => Svg('<path d="M12 19V5M6 11l6-6 6 6"/>', s, 2.2),
};
const ROCKET = (s = 26) => Svg('<path d="M12 2.8c3 2 4.4 5.4 4.4 9.2l-1.9 3.2h-5L7.6 12c0-3.8 1.4-7.2 4.4-9.2z"/><circle cx="12" cy="9" r="1.7"/><path d="M7.7 11.8 5 15.4l3 1M16.3 11.8l2.7 3.6-3 1M10.4 18l1.6 3.2 1.6-3.2"/>', s, 1.6);
const NEO = `<svg class="neo" viewBox="0 0 24 24" aria-hidden="true"><path d="M2.2 9.2h19.6" stroke="#1d1b18" stroke-width="1.5" stroke-linecap="round" fill="none"/><path d="M3 9.2h7.6v2.1a3.3 3.3 0 0 1-3.3 3.3H6.3A3.3 3.3 0 0 1 3 11.3z" fill="#1d1b18"/><path d="M13.4 9.2H21v2.1a3.3 3.3 0 0 1-3.3 3.3h-1A3.3 3.3 0 0 1 13.4 11.3z" fill="#1d1b18"/><path d="M4.6 10.4l1.6 0M15 10.4l1.6 0" stroke="#fff" stroke-width=".9" stroke-linecap="round" opacity=".7"/></svg>`;
const ICONS = {
  pianeta: '<circle cx="12" cy="12" r="5"/><ellipse cx="12" cy="12" rx="10.5" ry="3.6" transform="rotate(-24.5 12 12)"/>',
  razzo: '<path d="M12 2.8c3 2 4.4 5.4 4.4 9.2l-1.9 3.2h-5L7.6 12c0-3.8 1.4-7.2 4.4-9.2z"/><circle cx="12" cy="9" r="1.7"/><path d="M7.7 11.8 5 15.4l3 1M16.3 11.8l2.7 3.6-3 1M10.4 18l1.6 3.2 1.6-3.2"/>',
  cervello: '<path d="M12 5.2a3 3 0 0 0-5.4 1.3A3 3 0 0 0 4.4 11a3.1 3.1 0 0 0 1.4 4.8 3 3 0 0 0 4 2.6c.8.5 1.4.6 2.2.6z"/><path d="M12 5.2a3 3 0 0 1 5.4 1.3 3 3 0 0 1 2.2 4.5 3.1 3.1 0 0 1-1.4 4.8 3 3 0 0 1-4 2.6c-.8.5-1.4.6-2.2.6"/><path d="M12 5.2V19M8.5 9.5c1 .3 1.8 1 2 2M15.5 9.5c-1 .3-1.8 1-2 2"/>',
  stella: '<path d="m12 3 2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>',
  traguardo: '<path d="M6 21V3.5M6 4.5h11.5l-2.4 4 2.4 4H6"/>',
  telescopio: '<path d="m3.5 13.5 11-5 1.6 3.6-11 5zM14.5 8.5l3.6-1.6 1.6 3.6-3.6 1.6"/><path d="m9.5 15.5-2.5 6M10.5 15l2.5 6.5"/>',
  cometa: '<circle cx="16.5" cy="7.5" r="3"/><path d="M14.3 9.7 4 20M13.6 7.4 6.5 14.5M16.6 10.5 9.5 17.6"/>',
  ingranaggio: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
  persone: '<circle cx="9" cy="8" r="3.2"/><path d="M3 19.5a6 6 0 0 1 12 0"/><circle cx="17" cy="9" r="2.4"/><path d="M15.5 14.2a4.6 4.6 0 0 1 6 4.3"/>',
  galassia: '<path d="M12 12a1 1 0 1 1 1-1 2.6 2.6 0 0 1-2.6 3.6A4.2 4.2 0 0 1 7 9.2a5.8 5.8 0 0 1 7-3.6 7.4 7.4 0 0 1 4.6 9.6 9 9 0 0 1-9 5.6"/>',
};
const iconSvg = (name, size) => Svg(ICONS[name] ?? ICONS.pianeta, size, 1.6);
function folderIcon(x, size = 'md') {
  const px = size === 'sm' ? 18 : size === 'lg' ? 54 : 34;
  return `<span class="ficon ${size}" style="color:${KIND_COLOR[x.kind] ?? '#111'}">${iconSvg(x.icon ?? KIND_ICON[x.kind], px)}</span>`;
}
const azMark = (big = false) => `<span class="azlogo${big ? ' big' : ''}" style="background:${SPACE.color}">${esc(SPACE.name[0].toUpperCase())}</span>`;

/* L'universo a inchiostro del login e della Home (components/Universe.tsx) */
function universe(rockets = []) {
  const all = [[8, 12], [22, 6], [37, 18], [64, 9], [78, 15], [92, 7], [12, 44], [88, 38], [6, 78], [30, 90], [70, 86], [94, 72], [52, 4], [46, 96]];
  const stars = all.filter(([x, y]) => !rockets.some(([a, b]) => a === x && b === y));
  const R = (x, y, s, w) => `<g transform="translate(${x} ${y}) rotate(35)${s ? ` scale(${s})` : ''}" fill="none" stroke="#111" stroke-width="${w}" stroke-linejoin="round"><path d="M0 -4c1.6 1.3 2.1 3.2 2.1 5.2v2.1h-4.2v-2.1c0-2 .5-3.9 2.1-5.2z" fill="#fff"/><path d="M-2.1 1.6l-1.5 2h1.5M2.1 1.6l1.5 2H2.1"/><path d="M-.8 4.4l.8 1.8.8-1.8" opacity=".6"/></g>`;
  return `<svg class="ob-sky" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  ${stars.map(([x, y], i) => `<path d="M${x} ${y - 0.9}L${x + 0.25} ${y - 0.25}L${x + 0.9} ${y}L${x + 0.25} ${y + 0.25}L${x} ${y + 0.9}L${x - 0.25} ${y + 0.25}L${x - 0.9} ${y}L${x - 0.25} ${y - 0.25}Z" fill="#111" opacity="${i % 3 ? 0.35 : 0.7}"><animate attributeName="opacity" values="${i % 3 ? '0.35;0.1;0.35' : '0.7;0.3;0.7'}" dur="${3 + (i % 4)}s" repeatCount="indefinite"/></path>`).join('')}
  <g transform="rotate(-24.5 16 70)" fill="none" stroke="#111"><ellipse cx="16" cy="70" rx="14" ry="4.5" stroke-width=".35" opacity=".5"/><circle cx="16" cy="70" r="3.4" fill="#fff" stroke-width=".5"/><circle cx="29.6" cy="69" r=".9" fill="#111" stroke="none"/></g>
  <g transform="rotate(-24.5 86 22)" fill="none" stroke="#111"><ellipse cx="86" cy="22" rx="10" ry="3.2" stroke-width=".3" stroke-dasharray="1 1" opacity=".45"/><circle cx="86" cy="22" r="2.2" fill="#111" stroke="none"/></g>
  ${R(84, 84, 0, 0.45)}${rockets.map(([x, y]) => R(x, y, 0.32, 1.2)).join('')}</svg>`;
}

/* ---------- markdown, quanto basta per i file del Brain e le risposte di Neo ---------- */
function inline(s) {
  return esc(s)
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[\s(«])_(.+?)_(?=[\s.,;:!?)»]|$)/g, '$1<i>$2</i>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, h) => `<a href="${h}"${h.startsWith('#') ? '' : ' target="_blank" rel="noreferrer"'}>${t}</a>`)
    .replace(/`([^`]+)`/g, '<code>$1</code>');
}
function md(text) {
  const out = []; let list = null, table = null;
  const close = () => { if (list) { out.push(`</${list}>`); list = null; } if (table) { out.push('</tbody></table>'); table = null; } };
  for (const raw of String(text ?? '').split('\n')) {
    const l = raw.trimEnd(); let m;
    if (!l.trim()) { close(); continue; }
    if ((m = l.match(/^(#{1,3})\s+(.*)/))) { close(); out.push(`<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`); continue; }
    if (/^\|.*\|$/.test(l)) {
      const cells = l.slice(1, -1).split('|').map((c) => c.trim());
      if (cells.every((c) => /^:?-+:?$/.test(c))) continue;
      if (!table) { close(); out.push(`<table><thead><tr>${cells.map((c) => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>`); table = 1; }
      else out.push(`<tr>${cells.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`);
      continue;
    }
    if ((m = l.match(/^\s*[-*]\s+\[( |x)\]\s+(.*)/))) { if (list !== 'ul') { close(); out.push('<ul class="chk">'); list = 'ul'; } out.push(`<li><input type="checkbox" ${m[1] === 'x' ? 'checked' : ''}> ${inline(m[2])}</li>`); continue; }
    if ((m = l.match(/^\s*[-*]\s+(.*)/))) { if (list !== 'ul') { close(); out.push('<ul>'); list = 'ul'; } out.push(`<li>${inline(m[1])}</li>`); continue; }
    if ((m = l.match(/^\s*\d+[.)]\s+(.*)/))) { if (list !== 'ol') { close(); out.push('<ol>'); list = 'ol'; } out.push(`<li>${inline(m[1])}</li>`); continue; }
    if ((m = l.match(/^>\s?(.*)/))) { close(); out.push(`<blockquote>${inline(m[1])}</blockquote>`); continue; }
    close(); out.push(`<p>${inline(l)}</p>`);
  }
  close(); return out.join('');
}
/* L'editor a blocchi (BlockNote nell'app): qui un'area scrivibile con lo stesso aspetto. Salva quando la lasci. */
const editor = (key, body, ph) => `<div class="ed mk" data-ed="${key}"><div class="md mk-in" contenteditable="true" spellcheck="false" data-ph="${esc(ph)}">${body && body.trim() ? md(body) : ''}</div><span class="ed-st"></span></div>`;

/* ---------- la barra in alto: «‹» e il percorso (components/Crumbs.tsx) ---------- */
const crumbs = (trail, here) => `<a class="tback" href="${trail[trail.length - 1]?.[1] ?? '#/'}" aria-label="Indietro" title="Indietro">${Ic.back()}</a><span class="tpath">${trail.map(([l, h]) => `<span><a href="${h}">${esc(l)}</a><i>/</i></span>`).join('')}<b>${esc(here)}</b></span>`;
const brainTrail = (x) => { const t = []; for (let p = sat(x.parent); p; p = sat(p.parent)) t.unshift(p); return [['Brain', '#/brain'], ...t.map((p) => [p.name, `#/brain/${p.id}`])]; };

/* ---------- le cose da fare (components/TaskList.tsx) ---------- */
function taskRow(t, showSat = true) {
  const who = t.who && PEOPLE[t.who], s = sat(t.sat), prop = t.prop && !t.done;
  const sub = [prop ? '<span class="tprop">✦ da confermare</span>' : '', showSat && s ? `<span>${prop ? ' · ' : ''}${esc(s.name)}</span>` : '', t.notes ? `<span>${(showSat && s) || prop ? ' · ' : ''}nota</span>` : ''].join('');
  return `<div class="li ${t.done ? 'done' : ''}"><form><input type="checkbox" ${t.done ? 'checked' : ''} aria-label="Fatto" data-done="${t.id}"></form>
    <button type="button" class="t tbtn-row" data-task="${t.id}">${esc(t.title)}${sub ? `<small>${sub}</small>` : ''}</button>
    ${who ? `<span class="hide-m av" title="${esc(who.n)}" style="background:${avColor(t.who)}">${initials(who.n)[0]}</span>` : ''}
    ${t.due ? `<span class="date ${dateClass(t.due, t.done)}">${when(t.due)}</span>` : ''}</div>`;
}
const taskList = (list, empty = 'Niente da fare qui.', showSat = true) => list.length ? `<div class="list">${list.map((t) => taskRow(t, showSat)).join('')}</div>` : `<div class="empty">${empty}</div>`;
const satOptions = (v) => `<option value="">Nessuna cartella</option>${S.sats.filter((x) => !x.parent).map((s) => `<option value="${s.id}" ${s.id === v ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}`;
const whoOptions = (v, none = false) => `${none ? '<option value="">Nessuno</option>' : ''}${Object.entries(PEOPLE).map(([k, p]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${esc(p.n)}</option>`).join('')}`;
const newTask = (satId, inputId = '') => `<form class="ob-new" data-newtask="${satId ?? ''}"><input class="ob-in" ${inputId ? `id="${inputId}"` : ''} name="title" placeholder="＋ Nuova cosa da fare…" required autocomplete="off">
  <div class="ob-row" hidden><select class="ob-in" name="who" aria-label="Chi">${whoOptions(SPACE.me)}</select><input class="ob-in" type="date" name="due" aria-label="Scadenza">
  ${satId ? '' : `<select class="ob-in" name="sat" aria-label="Cartella">${satOptions('')}</select>`}<button class="btn primary">Aggiungi</button></div></form>`;
function taskModal(t) {
  const s = sat(t.sat);
  openLayer(`<div class="tmscrim" data-close><div class="tmodal" role="dialog" aria-modal="true" aria-label="${esc(t.title)}"><form data-taskform="${t.id}">
    <div class="tm-top">${s ? `<a class="tm-sat" href="#/brain/${s.id}">${esc(s.name)} ›</a>` : '<span class="tm-sat muted">Nessuna cartella</span>'}<button type="button" class="tm-x" data-close aria-label="Chiudi">×</button></div>
    <textarea class="tm-title" name="title" rows="2" required aria-label="Cosa">${esc(t.title)}</textarea>
    ${t.prop && !t.done ? `<div class="ob-prop tm-prop"><span>✦ L'agente di ${esc(person(t.prop))} dice che è fatta.</span><button type="button" class="btn primary sm" data-confirm="${t.id}">Confermo</button><button type="button" class="btn sm" data-reject="${t.id}">Non ancora</button></div>` : ''}
    <div class="tm-props"><label><span>Chi</span><select name="who">${whoOptions(t.who, true)}</select></label>
      <label><span>Quando</span><input type="date" name="due" value="${t.due ?? ''}"></label>
      <label><span>Cartella</span><select name="sat">${satOptions(t.sat)}</select></label></div>
    <textarea class="tm-notes" name="notes" placeholder="Note" rows="4" aria-label="Note">${esc(t.notes ?? '')}</textarea>
    <div class="tm-foot"><span class="tm-more"><button type="button" class="btn sm ghost" data-more aria-label="Altre azioni">⋯</button><button type="button" class="btn sm ob-danger" data-deltask="${t.id}" hidden>Elimina</button></span><button class="btn primary">Salva</button></div>
  </form></div></div>`);
}

/* ---------- le viste ---------- */
const V = {};

V.accesso = () => ({ bare: true, html: `<div class="ob-login">${universe()}<form class="ob-box" data-login>
  <div class="ob-logo"><img src="../assets/app-orbita-180.png" alt=""><span><b>Orbita</b><small>clienti, satelliti e agenda della tua azienda</small></span></div>
  <h1>Bentornato</h1><p class="sub" style="margin-top:0">Entra nel tuo Space.</p>
  <div class="ob-field"><label for="email">Email</label><input class="ob-in" id="email" type="email" value="${esc(LOGIN.email)}" autocomplete="off"></div>
  <div class="ob-field"><label for="password">Password</label><input class="ob-in" id="password" type="password" value="demo-orbita" autocomplete="off"></div>
  <button class="btn primary">Entra in Orbita</button>
  <p style="text-align:center;margin-bottom:0"><button type="button" class="ob-switch" data-girostart>Guarda la demo guidata</button></p>
  <div class="ob-pow"><span>Orbita è un prodotto di</span><img src="../assets/rethink-logo-senza-sfondo.svg" alt="ReThink"></div>
</form></div>` });

V.home = () => {
  const open = S.tasks.filter((t) => !t.done).sort((a, b) => (a.due ?? '9').localeCompare(b.due ?? '9'));
  const week = open.filter((x) => x.due && daysFrom(x.due) <= 7), late = open.filter((x) => x.due && daysFrom(x.due) < 0);
  const mine = open.filter((x) => x.who === SPACE.me && (!x.due || daysFrom(x.due) <= 7));
  const lead = late.find((x) => x.who === SPACE.me) ?? late[0];
  const hour = new Date().getHours(), hello = hour < 13 ? 'Buongiorno' : hour < 18 ? 'Buon pomeriggio' : 'Buonasera';
  const date = new Date().toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' });
  const nLate = (k) => late.filter((x) => x.who === k).length;
  const recent = [
    ...S.notes.map((p) => ({ href: `#/brain/${p.sat}/f/${p.id}`, title: p.title || 'Senza titolo', sub: sat(p.sat)?.name ?? 'File', at: p.upd, ic: `<span class="ficon sm fgray">${Ic.file()}</span>`, agent: p.agent })),
    ...S.sats.filter((x) => !x.parent).map((x) => ({ href: `#/brain/${x.id}`, title: x.name, sub: kindLabel(x.kind), at: x.upd, ic: folderIcon(x, 'sm') })),
  ].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 4);
  return { section: 'Home', html: `<div class="hm">
  <div class="hm-sky">${universe([[64, 9], [88, 38]])}</div>
  <header class="hm-hi"><h1>${hello}, ${esc(person(SPACE.me).split(' ')[0])}</h1><p class="sub">${date[0].toUpperCase() + date.slice(1)}</p></header>
  <section class="hm-neo" id="neo">
    <div class="hm-neoh"><span class="nav1">${NEO}</span><b>Il punto di Neo</b></div>
    ${lead ? `<p class="hm-lead">${lead.who === SPACE.me ? 'Hai' : `${esc(person(lead.who))} ha`} <b>${nLate(lead.who)} ${nLate(lead.who) === 1 ? 'cosa' : 'cose'} in ritardo</b>: «${esc(lead.title)}»${sat(lead.sat) ? `, per ${esc(sat(lead.sat).name)}` : ''}.</p>`
      : `<p class="hm-lead">Niente in ritardo. Questa settimana avete <b>${week.length} ${week.length === 1 ? 'cosa' : 'cose'}</b> da fare.</p>`}
    <div class="hm-acts"><a class="hm-act main" href="#/neo">${ROCKET(18)}Chiedi a Neo</a><label class="hm-act" for="nuovo-task">Nuova scadenza</label><a class="hm-act" href="#/brain/nuova">Nuova cartella</a></div>
  </section>
  <section class="hm-sec"><div class="hm-sech"><h2>Da fare tu</h2><a href="#/agenda?chi=io">${mine.length > 4 ? `Tutte le ${mine.length}` : 'Agenda'}</a></div>
    ${newTask(null, 'nuovo-task')}${taskList(mine.slice(0, 4), 'Niente in scadenza per te nei prossimi 7 giorni.')}</section>
  <section class="hm-sec"><div class="hm-sech"><h2>La squadra</h2></div><div class="ob-team">
    ${Object.entries(PEOPLE).map(([k, p]) => { const o = open.filter((x) => x.who === k).length, l = nLate(k); return `<a href="#/agenda?chi=${k}"><span class="av" style="background:${avColor(k)};width:30px;height:30px;font-size:12px">${initials(p.n)}</span><span style="flex:1"><b>${esc(p.n)}</b></span><span class="date">${o} aperte</span>${l ? `<span class="date late">${l} in ritardo</span>` : ''}</a>`; }).join('')}
  </div></section>
  <section class="hm-sec"><div class="hm-sech"><h2>Ultime modifiche</h2><a href="#/brain">Brain</a></div><div class="list">
    ${recent.map((r) => `<a class="brow" href="${r.href}">${r.ic}<span class="bt2"><b>${esc(r.title)}</b><small>${esc(r.sub)}${r.agent ? ` · dall'agente di ${esc(person(r.agent))}` : ''}</small></span><span class="rdate">${ago(r.at)}</span></a>`).join('')}
  </div></section></div>` };
};

V.brain = (q) => {
  const tipo = q.get('tipo') ?? 'tutte', top = S.sats.filter((x) => !x.parent).sort((a, b) => b.upd.localeCompare(a.upd));
  const shown = tipo === 'tutte' ? top : top.filter((x) => x.kind === tipo), kinds = KINDS.filter(([k]) => top.some((x) => x.kind === k));
  const files = (x) => S.notes.filter((n) => subtree(x.id).includes(n.sat)).length;
  return { section: 'Brain', html: `<div class="bbar">${kinds.length > 1 ? `<div class="seg bfil"><a href="#/brain" class="${tipo === 'tutte' ? 'on' : ''}">Tutte</a>${kinds.map(([k, pl]) => `<a href="#/brain?tipo=${k}" class="${tipo === k ? 'on' : ''}">${pl === 'Clienti' ? CLIENTI() : pl}</a>`).join('')}</div>` : '<span class="sp"></span>'}<a class="nfbtn" href="#/brain/nuova">＋ Nuova</a></div>
  <div class="bgrid">${tipo === 'tutte' ? `<a href="#/brain/azienda" class="bcard"><span class="ficon md">${azMark()}</span><span class="bc-t"><b>${esc(SPACE.name)}</b><small>La tua azienda</small></span></a>` : ''}
  ${shown.map((x) => { const sub = x.kind === 'cliente' ? nomeFase(x.fase) : files(x) ? `${files(x)} file` : ''; return `<a href="#/brain/${x.id}" class="bcard" style="--fc:${KIND_COLOR[x.kind]}">${folderIcon(x)}<span class="bc-t"><b>${esc(x.name)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span></a>`; }).join('')}</div>` };
};

function donut(titolo, fette, vuoto) {
  const piene = fette.filter((f) => f.n > 0), tot = piene.reduce((s, f) => s + f.n, 0), R = 42, W = 14, C = 2 * Math.PI * R, gap = piene.length > 1 ? 2 : 0;
  let acc = 0;
  return `<figure class="dn"><figcaption class="dn-t">${titolo}</figcaption>${!tot ? `<p class="dn-vuoto">${vuoto}</p>` : `<div class="dn-body"><svg viewBox="0 0 100 100" class="dn-svg" role="img" aria-label="${titolo}"><circle cx="50" cy="50" r="${R}" fill="none" stroke="var(--line)" stroke-width="${W}"/>
  ${piene.map((f) => { const len = (f.n / tot) * C, s = `<circle cx="50" cy="50" r="${R}" fill="none" stroke="${f.colore}" stroke-width="${W}" stroke-dasharray="${Math.max(len - gap, 0.01)} ${C}" stroke-dashoffset="${-acc}" transform="rotate(-90 50 50)"><title>${f.nome}: ${f.n}</title></circle>`; acc += len; return s; }).join('')}
  <text x="50" y="50" text-anchor="middle" dominant-baseline="central" class="dn-tot">${tot}</text></svg>
  <ul class="dn-leg">${piene.map((f) => `<li><span class="dn-dot" style="background:${f.colore}"></span><span class="dn-n">${esc(f.nome)}</span><b>${f.n}</b><small>${Math.round((f.n / tot) * 100)}%</small></li>`).join('')}</ul></div>`}</figure>`;
}
const SERIE = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2', '#ec4647'];
let infoOpen = false;
function frame(head, actions, info, body) {
  return `<header class="rf-head">${head}<div class="rf-acts"><button type="button" class="ibtn ${infoOpen ? 'on' : ''}" aria-expanded="${infoOpen}" aria-label="Informazioni" title="Informazioni" data-info>${Ic.info(20)}</button>${actions}</div></header>
  ${infoOpen ? `<section class="rf-info" id="rf-info" aria-label="Informazioni">${info}</section>` : ''}${body}`;
}
V.azienda = () => {
  const cl = S.sats.filter((x) => x.kind === 'cliente' && !x.parent), open = S.tasks.filter((t) => !t.done);
  const perTipo = KINDS.map(([k, pl], i) => ({ nome: k === 'cliente' ? CLIENTI() : pl, n: S.sats.filter((x) => x.kind === k && !x.parent).length, colore: SERIE[i] }));
  const perFase = fasiSpace().filter(([, , off]) => !off).map(([f, l], i) => ({ nome: l, n: cl.filter((x) => x.fase === f).length, colore: SERIE[i] }));
  const perPersona = [...Object.entries(PEOPLE).map(([k, p], i) => ({ nome: p.n.split(' ')[0], n: open.filter((t) => t.who === k).length, colore: SERIE[i] })), { nome: 'Nessuno', n: open.filter((t) => !t.who).length, colore: '#bdbdbd' }];
  return { trail: [[['Brain', '#/brain']], 'La tua azienda'], section: 'Brain', html: frame(
    `<span class="ficon lg">${azMark(true)}</span><div class="rf-t"><h1>${esc(SPACE.name)}</h1></div>`,
    `<a class="ibtn" href="#/impostazioni" aria-label="Impostazioni" title="Impostazioni">${Ic.gear(19)}</a>`,
    `<p class="rf-why"><b>Manifest</b> · Chi siete e come lavorate. Lo scrivono gli admin; un agente può proporne uno nuovo, e ogni agente lo legge prima di scrivere nel Brain.</p>`,
    `<div class="rf-man">${editor('manifest', S.manifest, 'Chi siete e come lavorate. Gli agenti lo leggono prima di scrivere nel Brain.')}</div>
     <div class="dn-row">${donut('Il Brain', perTipo, 'Il Brain è vuoto.')}${donut(`${CLIENTI()}, per fase`, perFase, 'Nessuno ancora.')}${donut('Da fare, per persona', perPersona, 'Niente da fare.')}</div>`) };
};

function rotta(x) {
  const fasi = fasiUsate(x.fase), label = fasi.find(([f]) => f === x.fase)?.[1] ?? x.fase;
  return `<form class="rotta r-${x.fase}"><span class="rz" aria-hidden="true">${iconSvg('razzo', 20)}</span><span class="rt" aria-hidden="true"></span><span class="rd" aria-hidden="true"></span><b>${esc(label)}</b><span class="rv" aria-hidden="true">▾</span>
  <select data-fase="${x.id}" aria-label="Dove va"><optgroup label="In rotta">${fasi.filter(([f]) => f !== 'perso').map(([f, l]) => `<option value="${f}" ${f === x.fase ? 'selected' : ''}>${esc(l)}</option>`).join('')}</optgroup>${fasi.some(([f]) => f === 'perso') ? `<optgroup label="Fuori rotta"><option value="perso" ${x.fase === 'perso' ? 'selected' : ''}>${esc(nomeFase('perso'))}</option></optgroup>` : ''}</select><span class="savest"></span></form>`;
}
function props(x) {
  const cliente = x.kind === 'cliente';
  const sel = (f, opts, v) => `<select data-prop="${f}" data-id="${x.id}">${opts.map(([k, l]) => `<option value="${k}" ${k === (v ?? '') ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
  const inp = (f, v, ph, mode = 'text') => `<span class="savewrap"><input data-prop="${f}" data-id="${x.id}" value="${esc(v ?? '')}" placeholder="${ph}" inputmode="${mode}" autocomplete="off"><span class="savest"></span></span>`;
  return `<aside class="rc-props" aria-label="Dettagli">
    ${!cliente ? `<div class="rc-p"><span>Stato</span>${sel('fase', FASI_ALTRO, x.fase)}</div>` : ''}
    <div class="rc-p"><span>Chi la segue</span>${sel('owner', [['', 'Nessuno'], ...Object.entries(PEOPLE).map(([k, p]) => [k, p.n])], x.owner)}</div>
    ${cliente ? `<div class="rc-p"><span>Valore l'anno</span>${inp('valore', x.valore != null ? eur(x.valore) : '', '€', 'decimal')}</div><div class="rc-p"><span>Referente</span>${inp('contatto', x.contatto, 'Nome, ruolo')}</div>` : ''}
    ${(x.fields ?? []).map(([k, v], i) => `<div class="rc-p"><span>${esc(k)}</span><span class="savewrap"><input data-field="${i}" data-id="${x.id}" value="${esc(v)}" autocomplete="off"><span class="savest"></span></span></div>`).join('')}
    <details class="rc-add"><summary>＋ Campo</summary><form class="qaddf" data-addfield="${x.id}"><input name="k" list="field-hints" placeholder="Nome (es. Telefono)" required><input name="v" placeholder="Valore"><button class="btn sm primary">Aggiungi</button></form><datalist id="field-hints">${FIELD_HINTS.map((h) => `<option value="${h}">`).join('')}</datalist></details>
  </aside>`;
}
const pinBtn = (href, label) => { const on = S.shortcuts.some(([h]) => h === href); return `<button type="button" class="ibtn ${on ? 'on' : ''}" aria-pressed="${on}" title="${on ? 'Togli dalle scorciatoie' : 'Aggiungi alle scorciatoie'}" data-pin="${href}" data-label="${esc(label)}">${Ic.pin(19)}</button>`; };
const moreMenu = (x, kind = true) => `<details class="rc-more"><summary aria-label="Altre azioni" title="Altre azioni">⋯</summary><div class="rc-menu">
  ${kind ? `<div class="rc-mi"><span>Tipo</span><select data-prop="kind" data-id="${x.id}">${KINDS.map(([k, , l]) => `<option value="${k}" ${k === x.kind ? 'selected' : ''}>${l}</option>`).join('')}</select></div>` : ''}
  <div class="rc-mi"><button type="button" class="ob-danger" data-delsat="${x.id}">Elimina</button></div></div></details>`;
function fileList(x, canGroup) {
  const groups = S.sats.filter((y) => y.parent === x.id), files = S.notes.filter((n) => n.sat === x.id).sort((a, b) => b.upd.localeCompare(a.upd));
  const ev = S.events.filter((e) => e.sat === x.id).length, storico = x.kind === 'cliente' || ev ? ev : null;
  return `<section class="flist"><div class="list">
    ${groups.map((k) => { const n = S.notes.filter((p) => subtree(k.id).includes(p.sat)).length; return `<a class="frow" href="#/brain/${k.id}"><span class="fic">${Ic.folder()}</span><b>${esc(k.name)}</b><span class="rdate">${n ? `${n} file` : ''}</span></a>`; }).join('')}
    ${files.map((p) => `<a class="frow" href="#/brain/${x.id}/f/${p.id}"><span class="fic">${Ic.file()}</span><b>${esc(p.title || 'Senza titolo')}${p.agent ? ' <span class="fagent">✦ agente</span>' : ''}</b><span class="rdate">${day(p.upd)}</span></a>`).join('')}
    ${storico != null ? `<a class="frow" href="#/brain/${x.id}/storico"><span class="fic">${Ic.clock()}</span><b>Storico</b><span class="rdate">${storico ? `${storico} ${storico === 1 ? 'voce' : 'voci'}` : ''}</span></a>` : ''}
    ${!files.length && !groups.length && storico == null ? '<div class="empty">Ancora nessun file.</div>' : ''}
  </div><div class="fadd"><button class="btn sm ghost" data-newfile="${x.id}">＋ File</button>
    ${canGroup ? `<details class="gadd"><summary class="btn sm ghost">＋ Cartella</summary><form class="gaddf" data-newgroup="${x.id}"><input class="ob-in" name="name" placeholder="Nome della cartella" required autocomplete="off"><button class="btn sm primary">Crea</button></form></details>` : ''}</div></section>`;
}
V.cartella = (id) => {
  const x = sat(id); if (!x) return V.nonc();
  const back = `#/brain/${id}`;
  if (x.parent) return { trail: [brainTrail(x), x.name], section: 'Brain', html: `<header class="rf-head"><span class="ficon lg fgray">${Ic.folder(30)}</span><div class="rf-name"><span class="savewrap"><input data-prop="name" data-id="${x.id}" value="${esc(x.name)}" aria-label="Nome della cartella"><span class="savest"></span></span></div><div class="rf-acts">${pinBtn(back, `${sat(x.parent).name} / ${x.name}`)}${moreMenu(x, false)}</div></header>${fileList(x, false)}` };
  const cliente = x.kind === 'cliente';
  return { trail: [brainTrail(x), x.name], section: 'Brain', html: `<div class="rec" style="--fc:${KIND_COLOR[x.kind]}">${frame(
    `<button type="button" class="icbtn" data-icon="${x.id}" aria-label="Cambia icona" title="Cambia icona">${folderIcon(x, 'lg')}<span class="icedit">Cambia</span></button><div class="rf-t"><h1 ${x.name ? '' : 'class="ph"'} contenteditable="true" spellcheck="false" data-name="${x.id}" data-ph="Senza nome">${esc(x.name)}</h1>${cliente ? `<div class="rf-meta">${rotta(x)}<a href="#/clienti/${id}">Scheda cliente</a></div>` : ''}</div>`,
    `${pinBtn(back, x.name)}${moreMenu(x)}`,
    `<p class="rf-why"><b>Manifest</b> · Il testo in cima alla cartella: ${cliente ? 'chi è, cosa vuole da noi' : "cos'è"} e cosa conta sapere. Lo scrivono persone e agenti, e ogni agente lo legge prima di lavorare qui.</p>${props(x)}`,
    `<div class="rf-man">${editor('sat:' + id, x.body, cliente ? 'Chi è, cosa vuole da noi, cosa conta sapere' : "Cos'è e cosa conta sapere")}</div>${fileList(x, true)}`)}</div>` };
};
V.file = (id, fid) => {
  const x = sat(id), p = S.notes.find((n) => n.id === fid); if (!x || !p) return V.nonc();
  const back = `#/brain/${id}/f/${fid}`;
  return { trail: [[...brainTrail(x), [x.name, `#/brain/${id}`]], p.title || 'File'], section: 'Brain', html: `<div class="pghead fhead"><input class="pgtitle" data-title="${fid}" value="${esc(p.title)}" placeholder="Senza titolo" aria-label="Titolo"><div class="rf-acts">${pinBtn(back, p.title || 'File')}<button type="button" class="ibtn" data-delfile="${fid}" aria-label="Elimina il file" title="Elimina il file">${Ic.trash()}</button></div></div>
  ${p.agent ? `<p class="fby">✦ Scritto dall'agente di ${esc(person(p.agent))} · ${ago(p.upd)}. Le righe dedotte da lui sono segnate «da confermare».</p>` : ''}
  ${editor('note:' + fid, p.body, 'Scrivi, oppure «/» per i blocchi')}` };
};
function timeline(id) {
  const rows = S.events.filter((e) => e.sat === id).sort((a, b) => b.at.localeCompare(a.at));
  if (!rows.length) return '<div class="empty">Ancora niente. Il primo contatto si registra qui sopra.</div>';
  return `<ol class="rc-tl">${rows.slice(0, 12).map((r) => `<li><span class="rc-td">${day(r.at)}</span><div class="rc-tb"><b>${EVENT_KINDS.find(([k]) => k === r.kind)?.[1] ?? r.kind}</b> · ${esc(r.body)}${r.by ? `<small>${esc(person(r.by))}${r.agent ? ' · dal suo agente' : ''}</small>` : ''}</div><button class="rc-x" data-delev="${r.id}" aria-label="Elimina" title="Elimina">×</button></li>`).join('')}</ol>`;
}
const composer = (id, ph) => `<form class="rc-comp" data-event="${id}"><input name="body" placeholder="${ph}" autocomplete="off" required><select name="kind">${EVENT_KINDS.map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select><button class="btn primary sm">${ph.startsWith('＋') ? 'Registra' : 'Aggiungi'}</button></form>`;
V.storico = (id) => {
  const x = sat(id); if (!x) return V.nonc();
  return { trail: [[...brainTrail(x), [x.name, `#/brain/${id}`]], 'Storico'], section: 'Brain', html: `<h1 class="sth">Storico</h1>${composer(id, "Cos'è successo?")}${timeline(id)}` };
};
V.nuova = (q) => {
  const kind = q.get('kind') ?? 'altro', x = { id: newId('s'), kind, name: '', parent: null, fase: kind === 'cliente' ? 'nuovo' : 'attivo', owner: SPACE.me, body: '', fields: [], upd: nowIso() };
  S.sats.push(x); save(); infoOpen = false; history.replaceState(null, '', `#/brain/${x.id}`); return V.cartella(x.id);
};

V.clienti = (q) => {
  const vista = q.get('vista') === 'pipeline' ? 'pipeline' : 'elenco';
  const cl = S.sats.filter((x) => x.kind === 'cliente' && !x.parent).sort((a, b) => a.name.localeCompare(b.name));
  const next = (id) => S.tasks.filter((t) => t.sat === id && !t.done && t.due).sort((a, b) => a.due.localeCompare(b.due))[0];
  const tot = (...f) => cl.filter((c) => f.includes(c.fase)).reduce((a, c) => a + Number(c.valore ?? 0), 0);
  const head = `<div class="pghead cpg"><div><h1>${CLIENTI()}</h1><p class="sub">${cl.length} ${CLIENTI().toLowerCase()}${tot('attivo') ? ` · <b>${eur(tot('attivo'))}</b> l'anno dagli attivi` : ''}${tot(...IN_VENDITA) ? ` · <b>${eur(tot(...IN_VENDITA))}</b> in trattativa` : ''}</p></div></div>
  <div class="cbar"><div class="tabs ctabs"><a href="#/clienti?vista=elenco" class="${vista === 'elenco' ? 'on' : ''}">Elenco</a><a href="#/clienti?vista=pipeline" class="${vista === 'pipeline' ? 'on' : ''}">Pipeline</a></div><a class="nfbtn" href="#/brain/nuova?kind=cliente">＋ Nuovo</a></div>`;
  if (vista === 'elenco') return { section: CLIENTI(), html: head + `<div class="crows">${cl.map((c) => { const n = next(c.id); return `<a class="crow" href="#/clienti/${c.id}">${folderIcon(c, 'sm')}<span class="cmain"><b>${esc(c.name)}</b>${n ? `<small><span class="${dateClass(n.due) === 'late' ? 't-late' : ''}">${when(n.due)}</span> · ${esc(n.title)}</small>` : ''}</span><span class="cside"><span class="pill ${PILL[c.fase]}">${esc(nomeFase(c.fase))}</span><span class="hide-m cval">${c.valore != null ? eur(c.valore) : '—'}</span></span></a>`; }).join('')}</div>` };
  const cols = fasiUsate().filter(([f]) => f !== 'perso');
  return { section: CLIENTI(), html: head + `<div class="pipe">${cols.map(([f, label]) => { const list = cl.filter((x) => x.fase === f), t = list.reduce((a, x) => a + Number(x.valore ?? 0), 0);
    return `<section class="pcol" data-col="${f}" aria-label="${esc(label)}"><header><b>${esc(label)}</b><span>${list.length}</span>${t > 0 ? `<em>${eur(t)}</em>` : ''}</header><div class="pcards">${list.map((c) => { const n = next(c.id);
      return `<div class="pcard2" draggable="true" data-card="${c.id}"><div class="pcb"><div class="pcb-h">${folderIcon(c, 'sm')}<a href="#/clienti/${c.id}" draggable="false">${esc(c.name)}</a>${c.owner ? `<span class="av" title="${esc(person(c.owner))}" style="background:${avColor(c.owner)}">${initials(person(c.owner))[0]}</span>` : ''}</div>${c.valore != null ? `<div class="pcb-v">${eur(c.valore)} l'anno</div>` : ''}${n ? `<div class="pcb-n"><span class="date ${dateClass(n.due)}">${when(n.due)}</span> ${esc(n.title)}</div>` : ''}</div></div>`; }).join('')}${!list.length ? '<div class="pempty">Trascina qui</div>' : ''}</div></section>`; }).join('')}</div>` };
};
V.scheda = (id) => {
  const x = sat(id); if (!x || x.kind !== 'cliente') return V.nonc();
  const tasks = S.tasks.filter((t) => subtree(id).includes(t.sat)), open = tasks.filter((t) => !t.done).sort((a, b) => (a.due ?? '9').localeCompare(b.due ?? '9'));
  const ev = S.events.filter((e) => e.sat === id).sort((a, b) => b.at.localeCompare(a.at)), nx = open.find((t) => t.due), last = ev[0];
  const notes = S.notes.filter((n) => subtree(id).includes(n.sat)).sort((a, b) => b.upd.localeCompare(a.upd));
  return { trail: [[[CLIENTI(), '#/clienti']], x.name], section: CLIENTI(), html: `<div class="rec" style="--fc:${KIND_COLOR.cliente}">
  <header class="rc-head"><button type="button" class="icbtn" data-icon="${x.id}">${folderIcon(x, 'lg')}<span class="icedit">Cambia</span></button><div class="rc-ht"><h1>${esc(x.name)}</h1><div class="rc-meta">${rotta(x)}${x.valore != null ? `<span>${eur(x.valore)} l'anno</span>` : ''}${x.owner ? `<span>segue ${esc(person(x.owner))}</span>` : ''}</div></div>${moreMenu(x)}</header>
  <div class="rc-cols"><div class="rc-main">${composer(id, "＋ Registra un contatto: com'è andata?")}
    <div class="rc-nl"><div><span>Prossimo</span>${nx ? `<p><span class="date ${dateClass(nx.due)}">${when(nx.due)}</span> ${esc(nx.title)}</p>` : '<p class="muted">Niente in programma</p>'}</div><div><span>Ultimo contatto</span>${last ? `<p><b>${EVENT_KINDS.find(([k]) => k === last.kind)?.[1]}</b> · ${day(last.at)} · ${esc(last.body)}</p>` : '<p class="muted">Nessuno registrato</p>'}</div></div>
    <section class="pgsec rc-sec"><div class="rc-sh"><h2>Da fare<span>${open.length}</span></h2>${open.length ? `<a href="#/agenda?cartella=${id}">${open.length > 4 ? `Tutte le ${open.length}` : 'Agenda'}</a>` : ''}</div>${taskList(open.slice(0, 4), 'Niente da fare qui.', false)}${newTask(id)}</section>
    <section class="rc-sec"><div class="rc-sh"><h2>Contatti<span>${ev.length}</span></h2></div>${timeline(id)}</section></div>
  <div>${props(x)}<a class="rc-docs" href="#/brain/${id}"><b>Documenti nel Brain ›</b><small>${notes.length} file${notes[0] ? ` · ultimo ${day(notes[0].upd)}` : ''}</small></a></div></div></div>` };
};

V.agenda = (q) => {
  const chi = q.get('chi') ?? 'tutti', fatte = q.get('fatte') === '1', cartella = q.get('cartella'), folder = cartella && sat(cartella);
  const inF = folder ? subtree(cartella) : null;
  let tasks = S.tasks.filter((t) => (fatte || !t.done) && (chi === 'tutti' || t.who === (chi === 'io' ? SPACE.me : chi)) && (!inF || inF.includes(t.sat)));
  tasks.sort((a, b) => (a.due ?? '9').localeCompare(b.due ?? '9'));
  const prop = tasks.filter((t) => !t.done && t.prop), open = tasks.filter((t) => !t.done && !t.prop), d = (t) => (t.due ? daysFrom(t.due) : null);
  const groups = [['In ritardo', 'r', open.filter((t) => d(t) !== null && d(t) < 0)], ['Oggi e domani', 'o', open.filter((t) => d(t) !== null && d(t) >= 0 && d(t) <= 1)], ['Questa settimana', 'b', open.filter((t) => d(t) > 1 && d(t) <= 7)], ['Più avanti', 'g', open.filter((t) => d(t) > 7)], ['Senza data', 'g', open.filter((t) => d(t) === null)], ['Fatte', 'g', tasks.filter((t) => t.done)]];
  const cq = folder ? `&cartella=${cartella}` : '', tab = (id, l) => `<a href="#/agenda?chi=${id}${fatte ? '&fatte=1' : ''}${cq}" class="${chi === id ? 'on' : ''}">${esc(l)}</a>`;
  return { section: 'Agenda', html: `<div class="pghead cpg aghd"><div><h1>Agenda</h1><p class="sub">${folder ? `<a href="#/brain/${folder.id}">${esc(folder.name)}</a> · <a href="#/agenda">tutto</a> · ` : ''}<b>${open.length}</b> da fare${groups[0][2].length ? ` · <b class="t-late">${groups[0][2].length} in ritardo</b>` : ''}</p></div></div>
  <div class="seg" style="margin:6px 0 16px">${tab('tutti', 'Tutti')}${tab('io', 'Io')}${Object.entries(PEOPLE).filter(([k]) => k !== SPACE.me).map(([k, p]) => tab(k, p.n)).join('')}<a href="#/agenda?chi=${chi}${fatte ? '' : '&fatte=1'}${cq}" class="${fatte ? 'on' : ''}">${fatte ? 'Nascondi fatte' : 'Mostra fatte'}</a></div>
  ${newTask(folder ? folder.id : null)}
  ${prop.length ? `<section class="agg"><h3 class="agh">Da confermare</h3>${taskList(prop)}</section>` : ''}
  ${groups.filter(([, , l]) => l.length).map(([label, dot, l]) => `<section class="agg"><h3 class="agh ${dot === 'r' ? 'late' : ''}">${label}</h3>${taskList(l)}</section>`).join('')}
  ${!tasks.length ? '<div class="empty">Niente in agenda. Scrivi la prima cosa qui sopra.</div>' : ''}` };
};

V.cerca = (q) => {
  const k = (q.get('q') ?? '').trim(), lk = k.toLowerCase();
  const sats = k ? S.sats.filter((x) => x.name.toLowerCase().includes(lk)) : [], files = k ? S.notes.filter((n) => (n.title + ' ' + n.body).toLowerCase().includes(lk)) : [], tasks = k ? S.tasks.filter((t) => t.title.toLowerCase().includes(lk)) : [];
  const tot = sats.length + files.length + tasks.length;
  return { section: 'Cerca', html: `<div class="pghead cpg"><div><h1>Cerca</h1><p class="sub">In tutto ${esc(SPACE.name)}: cartelle, file e cose da fare.</p></div></div>
  <form class="cercaf" data-cerca role="search"><input class="ob-in" type="search" name="q" value="${esc(k)}" placeholder="Un cliente, un file, una cosa da fare…" autocomplete="off" autofocus><button class="btn primary">Cerca</button></form>
  ${k && !tot ? `<div class="empty">Niente per «${esc(k)}». Prova con una parola sola, o con il nome del cliente.</div>` : ''}
  ${sats.length ? `<section class="pgsec"><div class="hm-sech"><h2>Cartelle · ${sats.length}</h2></div><div class="list">${sats.map((x) => `<a class="brow" href="#/brain/${x.id}">${folderIcon(x, 'sm')}<span class="bt2"><b>${esc(x.name)}</b><small>${kindLabel(x.kind)}</small></span><span class="sgo">›</span></a>`).join('')}</div></section>` : ''}
  ${files.length ? `<section class="pgsec"><div class="hm-sech"><h2>File · ${files.length}</h2></div><div class="list">${files.map((p) => `<a class="brow" href="#/brain/${p.sat}/f/${p.id}"><span class="bi g bdi">▤</span><span class="bt2"><b>${esc(p.title)}</b></span><span class="sgo">›</span></a>`).join('')}</div></section>` : ''}
  ${tasks.length ? `<section class="pgsec"><div class="hm-sech"><h2>Cose da fare · ${tasks.length}</h2></div><div class="list">${tasks.map((t) => `<a class="brow ${t.done ? 'done' : ''}" href="${t.sat ? `#/brain/${t.sat}` : '#/agenda'}"><span class="bt2"><b>${esc(t.title)}</b><small>${t.done ? 'fatta' : when(t.due)}</small></span><span class="sgo">›</span></a>`).join('')}</div></section>` : ''}` };
};

/* ---------- Neo: la chat, a copione. Le risposte vengono dai dati di questa pagina, non da un modello ---------- */
function neoGeneric(q) {
  const open = S.tasks.filter((t) => !t.done), l = (t) => `- **${esc(t.title)}**${sat(t.sat) ? ` · [${sat(t.sat).name}](#/brain/${t.sat})` : ''} · ${when(t.due)}${t.who ? ` · ${person(t.who).split(' ')[0]}` : ''}`;
  if (/ritard/i.test(q)) { const late = open.filter((t) => t.due && daysFrom(t.due) < 0); return late.length ? `In ritardo ${late.length === 1 ? "c'è una cosa" : `ci sono ${late.length} cose`}:\n\n${late.map(l).join('\n')}\n\nLe trovi tutte in [Agenda](#/agenda).` : 'Niente in ritardo. Bene così.'; }
  if (/settimana|da fare|oggi/i.test(q)) { const w = open.filter((t) => t.due && daysFrom(t.due) <= 7 && (t.who === SPACE.me)).sort((a, b) => a.due.localeCompare(b.due)); return w.length ? `Questa settimana hai ${w.length} cose:\n\n${w.map(l).join('\n')}${open.some((t) => t.prop) ? "\n\nIn più c'è qualcosa che un agente dice fatto: lo confermi in [Agenda](#/agenda)." : ''}` : 'Questa settimana non hai niente in scadenza.'; }
  if (/punto|clienti|pipeline|trattativ|fornitor|contatti/i.test(q)) {
    const cl = S.sats.filter((x) => x.kind === 'cliente' && !x.parent);
    return `${fasiUsate().filter(([f]) => cl.some((c) => c.fase === f)).map(([f, lab]) => `- **${lab}**: ${cl.filter((c) => c.fase === f).map((c) => `[${c.name}](#/clienti/${c.id})`).join(', ')}`).join('\n')}\n\nLa vista per fasi è nella [pipeline](#/clienti?vista=pipeline).`;
  }
  return null;
}
async function neoAsk(q) {
  S.neo.push({ r: 'u', t: q }, { r: 'n', t: '' }); save(); drawNeo();
  const hit = NEO_QA.find((x) => x.k.test(q)), a = hit ? hit.a() : neoGeneric(q) ?? `Nella demo rispondo alle domande preparate per ${SPACE.name}. Prova con una di queste:\n\n${NEO_IDEE.map((i) => `- ${i}`).join('\n')}`;
  await new Promise((r) => setTimeout(r, 650));
  const words = a.split(/(\s+)/); let acc = '';
  for (let i = 0; i < words.length; i += 3) { acc += words.slice(i, i + 3).join(''); S.neo[S.neo.length - 1].t = acc; drawNeo(true); await new Promise((r) => setTimeout(r, 28)); }
  S.neo[S.neo.length - 1].t = a; save(); drawNeo();
}
function drawNeo(streaming) {
  const log = $('.nc-log'); if (!log) return;
  const empty = !S.neo.length;
  log.innerHTML = empty ? `<div class="nc-empty"><span class="nc-av big">${NEO}</span><h1>Ciao ${esc(person(SPACE.me).split(' ')[0])}, cosa ti serve?</h1><p>Neo legge il Brain, l'Agenda e ${CLIENTI().toLowerCase()}, e risponde con quello che c'è scritto.</p><div class="nc-ideas">${NEO_IDEE.map((i) => `<button type="button" data-ask="${esc(i)}">${esc(i)}</button>`).join('')}</div></div>`
    : S.neo.map((m) => m.r === 'u' ? `<div class="nc-u"><p>${esc(m.t)}</p></div>` : `<div class="nc-n"><span class="nc-av">${NEO}</span><div class="nc-b">${m.t ? `<div class="md">${md(m.t)}</div>` : '<span class="nc-dots" aria-label="Neo sta scrivendo"><i></i><i></i><i></i></span>'}</div></div>`).join('') + '<div id="nc-end"></div>';
  const nw = $('.nc-new'); if (nw) nw.hidden = empty;
  $('#nc-end')?.scrollIntoView({ block: 'end' });
}
V.neo = (q) => ({ trail: [[['Home', '#/']], 'Neo'], section: 'Neo', html: `<div class="neo-chat"><div class="nc-log" aria-live="polite"></div>
  <form class="nc-in" data-neo><button type="button" class="nc-new" title="Nuova chat" aria-label="Nuova chat" hidden>${Ic.pen()}</button><textarea rows="1" placeholder="Chiedi a Neo" aria-label="Chiedi a Neo"></textarea><button class="nc-send" disabled aria-label="Invia">${Ic.up()}</button></form></div>`,
  after: () => { drawNeo(); const ask = q.get('q'); if (ask) { history.replaceState(null, '', '#/neo'); neoAsk(ask); } } });

/* ---------- Impostazioni ---------- */
V.impostazioni = () => {
  const cl = S.sats.filter((x) => x.kind === 'cliente'), quanti = (f) => cl.filter((x) => x.fase === f).length;
  return { section: 'Impostazioni', html: `<div class="set"><nav class="set-nav"><a href="#tu" data-jump>Tu</a><a href="#azienda" data-jump>Azienda</a><a href="#clienti" data-jump>${CLIENTI()}</a><a href="#persone" data-jump>Persone</a><a href="#agenti" data-jump>Agenti</a><a href="#altro" data-jump>Altro</a></nav>
  <section id="tu" class="set-sec"><div class="set-h"><h2>Tu</h2></div><div class="ob-row"><input class="ob-in" value="${esc(person(SPACE.me))}" aria-label="Il tuo nome"><button class="btn" data-toast="Salvato ✓">Salva</button></div></section>
  <section id="azienda" class="set-sec"><div class="set-h"><h2>Azienda</h2></div><div class="ob-row"><input class="ob-in" value="${esc(SPACE.name)}" aria-label="Nome dell'azienda"><button class="btn" data-toast="Salvato ✓">Salva il nome</button></div>
    <div class="set-lab">Colore</div><div class="colpick"><span class="mark" style="background:${SPACE.color}">${esc(SPACE.name[0])}</span><small>Il colore dell'azienda: lo vede chi entra nel vostro Space.</small></div>
    <a class="set-link" href="#/brain/azienda">Le informazioni e i numeri dell'azienda stanno nel Brain</a></section>
  <section id="clienti" class="set-sec"><div class="set-h"><h2>${CLIENTI()}</h2><p>Gli stati: il razzo va verso uno di questi. Puoi cambiare i nomi e nascondere quelli che non usate.</p></div>
    <form class="set-fasi" data-fasi>${fasiSpace().map(([k, label, off]) => { const n = quanti(k), base = FASI_CLIENTE.find(([f]) => f === k)[1];
      return `<div class="set-fase ${off ? 'off' : ''}"><label class="set-on"><input type="checkbox" name="on_${k}" ${off ? '' : 'checked'} ${n ? 'disabled' : ''} aria-label="Usa lo stato ${esc(label)}"></label><input class="ob-in" name="label_${k}" value="${label === base ? '' : esc(label)}" placeholder="${base}" maxlength="40"><span class="set-n">${n ? `${n}` : k === 'perso' ? 'fuori rotta' : '—'}</span></div>`; }).join('')}
      <div class="ob-row"><button class="btn primary">Salva gli stati</button><span class="set-hint">Vuoto = nome di partenza. Uno stato in uso non si nasconde.</span></div></form></section>
  <section id="persone" class="set-sec"><div class="set-h"><h2>Persone</h2><p>Chi è nello Space vede tutto quello che c'è dentro. Gli admin cambiano nome, colore e persone.</p></div>
    <div class="set-list">${Object.entries(PEOPLE).map(([k, p]) => `<div class="set-row"><span class="av" style="background:${avColor(k)};width:32px;height:32px;font-size:12px">${initials(p.n)}</span><span class="set-who"><b>${esc(p.n)}${k === SPACE.me ? '<small> · sei tu</small>' : ''}</b><small>${p.admin ? 'Admin' : 'Membro'}</small></span></div>`).join('')}</div>
    <div class="set-inv"><div class="set-lab">Invita con un link</div><p class="sub">Mandalo su WhatsApp o per mail: chi lo apre si registra ed entra. Vale 14 giorni.</p><button class="btn primary" data-toast="Link copiato: nella demo non porta da nessuna parte">Crea un link d'invito</button></div></section>
  <section id="agenti" class="set-sec"><div class="set-h"><h2>Agenti</h2><p>Il tuo agente (Claude, Codex, Gemini, Cursor o un altro che parla MCP) lavora in ${esc(SPACE.name)} come te. Non cancella mai; «fatto» lo propone e lo confermi tu.</p></div>
    ${S.keys.length ? `<div class="set-list">${S.keys.map((k) => `<div class="set-row"><span class="set-who"><b>${esc(k.name)}</b><small>orb_${k.id.slice(1, 5)}… · creata oggi · ${S.agentDone ? 'usata oggi' : 'mai usata'}</small></span></div>`).join('')}</div>` : ''}
    <div class="ob-row"><button class="btn primary" data-agentkey>Collega un agente</button>${S.keys.length ? '<a class="btn" href="#/agente">Guarda il tuo agente al lavoro</a>' : ''}</div></section>
  <section id="altro" class="set-sec"><div class="set-h"><h2>Altro</h2><p>Questa è una demo: quello che cambi resta solo in questo browser.</p></div><div class="ob-row"><button class="btn" data-girostart>Rifai la demo guidata</button><button class="btn ob-danger" data-reset>Ricomincia la demo da zero</button></div></section></div>` };
};
function agentModal(step = 1, agent = AGENTE.nome) {
  const AG = ['Claude', 'Claude Code', 'Codex', 'Gemini CLI', 'Un altro'];
  const inner = step === 1 ? `<h3>Quale agente colleghi?</h3><p>Orbita parla MCP: va bene Claude, Codex, Gemini o un altro agente. L'agente lavora come te, e non cancella mai niente.</p>
    <div class="chipsrow" style="gap:6px">${AG.map((a) => `<button type="button" class="${a === agent ? 'on' : ''}" data-agpick="${a}">${a}</button>`).join('')}</div>
    <div class="aglab">Su quale computer? Ti serve a riconoscere la chiave nell'elenco</div><input class="ob-in" id="agname" value="PC dell'ufficio">
    <div class="ob-row" style="margin-top:18px;justify-content:flex-end"><button type="button" class="btn" data-close>Annulla</button><button type="button" class="btn primary" data-agstep="2">Crea la chiave</button></div>`
    : step === 2 ? `<h3>Collega ${esc(agent)}</h3><p>Apri ${esc(agent)} e aggiungi un <b>connettore personalizzato</b> (server MCP). Chiamalo «Orbita» e incolla l'indirizzo e la chiave.</p>
    <div class="aglab">Indirizzo del server</div><div class="ob-row"><input class="ob-in" readonly value="https://orbita.rethink.it/api/mcp" style="font-size:13px"></div>
    <div class="aglab">La chiave</div><div class="ob-row"><input class="ob-in" readonly value="orb_demo_••••••••••••••" style="font-size:13px"></div>
    <p style="margin-top:14px;font-size:14px"><b>La chiave la vedi solo adesso.</b> Non mandarla a nessuno: chi la ha agisce a tuo nome.</p>
    <div class="ob-row" style="margin-top:18px;justify-content:flex-end"><button type="button" class="btn primary" data-agstep="3">Fatto, avanti</button></div>`
    : `<h3>Prova</h3><p>Riavvia ${esc(agent)} e chiedigli una cosa vera, per esempio di salvare gli appunti di una call.</p><p>Se risponde e scrive nel Brain, è collegato. Qui la chiave passerà da «mai usata» a «usata oggi».</p>
    <div class="ob-row" style="margin-top:18px;justify-content:flex-end"><button type="button" class="btn" data-close>Chiudi</button><a class="btn primary" href="#/agente" data-close>Guardalo al lavoro</a></div>`;
  openLayer(`<div class="scrim on" data-close><div class="modal" role="dialog" aria-modal="true" aria-label="Collega un agente"><div class="inner"><div class="steps">${[1, 2, 3].map((n) => `<i class="${n === step ? 'on' : ''}"></i>`).join('')}</div>${inner}</div></div></div>`);
}

/* ---------- il tuo agente, collegato: una finestra finta che lavora in Orbita via MCP, a copione ---------- */
V.agente = () => ({ trail: [[['Impostazioni', '#/impostazioni']], 'Il tuo agente'], section: 'Impostazioni', html: `<div class="agw">
  <p class="ag-note">Questa finestra non è Orbita: è il tuo agente (${esc(AGENTE.nome)}, ChatGPT, Gemini, Cursor…) collegato a ${esc(SPACE.name)}. Nella demo lavora a copione.</p>
  <div class="ag-win"><div class="ag-bar"><i></i><i></i><i></i><span>${esc(AGENTE.nome)} · connettore Orbita attivo</span></div><div class="ag-log" id="aglog"></div>
  <form class="ag-in" data-agente><textarea rows="3" aria-label="Scrivi al tuo agente">${S.agentDone ? '' : esc(AGENTE.chiede)}</textarea><button class="nc-send" aria-label="Invia" ${S.agentDone ? 'disabled' : ''}>${Ic.up()}</button></form></div></div>`,
  after: () => { if (S.agentDone) drawAgent(AGENTE.passi.length, true); } });
function drawAgent(n, done) {
  const log = $('#aglog'); if (!log) return;
  log.innerHTML = `<div class="ag-u">${esc(AGENTE.chiede)}</div><div class="ag-steps">${AGENTE.passi.slice(0, n).map((p) => `<div class="ag-step"><span class="ag-tool">${esc(p[0])}</span>${esc(p[1])}<span class="ag-ok">✓</span></div>`).join('')}${!done ? '<div class="ag-step wait"><span class="nc-dots"><i></i><i></i><i></i></span></div>' : ''}</div>
  ${done ? `<div class="ag-a md">${md(AGENTE.risponde())}</div><div class="ob-row"><a class="btn primary" href="${AGENTE.apri()}">Apri in Orbita</a><a class="btn" href="#/">Torna alla Home</a></div>` : ''}`;
  log.scrollTop = log.scrollHeight;
}
async function runAgent() {
  for (let i = 1; i <= AGENTE.passi.length; i++) { drawAgent(i - 1, false); await new Promise((r) => setTimeout(r, 750)); }
  AGENTE.fa(); S.agentDone = true; S.keys.length || S.keys.push({ id: newId('k'), name: `${AGENTE.nome} · PC dell'ufficio` }); save();
  drawAgent(AGENTE.passi.length, true);
}

/* ---------- in arrivo: le schermate del prototipo che l'app vera non ha ancora ---------- */
const ARR = [['notizie', 'Notizie', Ic.rete(), 'Le notizie del vostro settore, scelte e spiegate. Quelle utili si salvano nel Brain.'], ['bacheca', 'Bacheca', Ic.people(), 'Le altre imprese che usano Orbita: idee, domande, contatti.'], ['piano', 'Piano editoriale', Ic.board(), 'I contenuti da fare, da approvare e pubblicati, cliente per cliente.'], ['calendario', 'Calendario', Ic.cal(), "Le scadenze dell'Agenda e gli appuntamenti, mese per mese."]];
V.arrivo = (k) => {
  const a = ARR.find(([x]) => x === k) ?? ARR[0], [key, nome, , sub] = a;
  let body = '';
  if (key === 'notizie') body = `<div class="arr-news">${ARRIVO.notizie.map((n, i) => `<article class="arr-card"><small>${esc(n.fonte)} · ${when(n.d)}</small><h3>${esc(n.titolo)}</h3><p>${esc(n.breve)}</p><p class="arr-why"><b>Per voi</b> · ${esc(n.perVoi)}</p><button class="btn sm" data-savenews="${i}" ${S.saved.includes(i) ? 'disabled' : ''}>${S.saved.includes(i) ? 'Salvata nel Brain ✓' : 'Salva nel Brain'}</button></article>`).join('')}</div>`;
  if (key === 'bacheca') body = `<div class="arr-news">${ARRIVO.bacheca.map((p) => `<article class="arr-card"><small><b>${esc(p.chi)}</b> · ${esc(p.cosa)} · ${when(p.d)}</small><p>${esc(p.t)}</p><small>${p.utile} lo trovano utile · ${p.risposte} risposte</small></article>`).join('')}</div>`;
  if (key === 'piano') { const cols = [['idea', 'Idea'], ['lavoro', 'In lavorazione'], ['approva', 'Da approvare'], ['prog', 'Programmato'], ['pub', 'Pubblicato']];
    body = `<div class="pipe">${cols.map(([c, l]) => { const list = ARRIVO.piano.filter((p) => p.s === c); return `<section class="pcol"><header><b>${l}</b><span>${list.length}</span></header><div class="pcards">${list.map((p) => `<div class="pcard2"><div class="pcb"><div class="pcb-h">${sat(p.c) ? folderIcon(sat(p.c), 'sm') : ''}<b>${esc(p.t)}</b></div><div class="pcb-n">${esc(p.ch)} · <span class="date ${dateClass(p.d)}">${when(p.d)}</span>${sat(p.c) ? ` · ${esc(sat(p.c).name)}` : ''}</div></div></div>`).join('')}</div></section>`; }).join('')}</div>`; }
  if (key === 'calendario') {
    const t0 = new Date(), y = t0.getFullYear(), m = t0.getMonth(), first = new Date(y, m, 1), start = (first.getDay() + 6) % 7, nd = new Date(y, m + 1, 0).getDate();
    const cells = [...Array(start).fill(null), ...Array.from({ length: nd }, (_, i) => isoD(new Date(y, m, i + 1)))];
    body = `<h2 class="arr-mese">${t0.toLocaleDateString('it-IT', { month: 'long', year: 'numeric' })}</h2><div class="arr-cal">${['lun', 'mar', 'mer', 'gio', 'ven', 'sab', 'dom'].map((g) => `<b>${g}</b>`).join('')}${cells.map((d) => d ? `<div class="${d === today() ? 'oggi' : ''}"><span>${+d.slice(8)}</span>${S.tasks.filter((t) => t.due === d && !t.done).slice(0, 3).map((t) => `<em class="${dateClass(t.due)}">${esc(t.title)}</em>`).join('')}</div>` : '<div class="vuoto"></div>').join('')}</div>`;
  }
  return { section: nome, html: `<div class="pghead cpg"><div><h1>${nome} <span class="arr-pill">in arrivo</span></h1><p class="sub">${sub} Qui vedi com'è pensata: nell'app arriva più avanti.</p></div></div>${body}` };
};
V.nonc = () => ({ section: '', html: '<div class="empty">Questa pagina non c\'è. <a href="#/">Torna alla Home</a></div>' });

/* ---------- il giro guidato: ti dice cosa toccare e aspetta che lo fai ---------- */
const vis = (el) => el && el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden' ? el : null;
const pick = (...sels) => { for (const x of sels) { for (const el of $$(x)) if (vis(el)) return el; } return null; };
const here = () => location.hash.split('?')[0];
const navTo = (r, dock) => pick(`.oside .snv[data-r="${r}"]`, `#dock a[href="${dock}"]`);
function giroPassi() {
  const g = GIRO, c = sat(g.cartella), f = S.notes.find((n) => n.id === g.file), tr = sat(g.trascina), cf = S.tasks.find((t) => t.id === g.conferma);
  const go = (h) => () => { location.hash = h; };
  return [
    { t: 'Il punto di Neo', x: `Appena entri, Neo ti dice cosa è in ritardo e cosa conta oggi. Sotto, le tue cose della settimana e le ultime modifiche.`, r: '#/', el: () => $('#neo') },
    { t: 'Il Brain', x: `Tutto quello che ${esc(SPACE.name)} sa sta nel Brain. <b>Aprilo.</b>`, el: () => navTo('brain', '#/brain'), ok: () => here() === '#/brain', fai: go('#/brain') },
    { t: 'Una cartella per ogni cosa', x: `${esc(CLIENTI())}, progetti, processi: ognuno ha la sua cartella. <b>Apri ${esc(c.name)}.</b>`, el: () => pick(`a.bcard[href="#/brain/${c.id}"]`), ok: () => here() === `#/brain/${c.id}`, fai: go(`#/brain/${c.id}`) },
    { t: 'Il manifest', x: `In cima alla cartella, chi è e cosa conta sapere. Lo leggono anche gli agenti, prima di scrivere.`, el: () => $('.rf-man') },
    { t: 'I file', x: `Sotto, i file: uno per argomento. <b>Apri «${esc(f.title)}».</b>`, el: () => pick(`a.frow[href="#/brain/${c.id}/f/${f.id}"]`), ok: () => here() === `#/brain/${c.id}/f/${f.id}`, fai: go(`#/brain/${c.id}/f/${f.id}`) },
    { t: 'Si scrive a blocchi', x: `Clicca e scrivi, come in Notion: titoli, liste, tabelle. Salva da solo.`, el: () => $('.mk-in') },
    { t: esc(CLIENTI()), x: `Le stesse cartelle, viste come ${esc(CLIENTI().toLowerCase())}. <b>Apri ${esc(CLIENTI())}.</b>`, el: () => navTo('clienti', '#/clienti'), ok: () => here() === '#/clienti', fai: go('#/clienti') },
    { t: 'La pipeline', x: `<b>Passa alla Pipeline:</b> una colonna per stato.`, el: () => pick('.ctabs a[href$="pipeline"]'), ok: () => location.hash.includes('vista=pipeline'), fai: go('#/clienti?vista=pipeline') },
    { t: 'Trascina', x: `Trascina <b>${esc(tr.name)}</b> in <b>${esc(nomeFase(g.fase))}</b>. Ogni colonna dice quanti sono e quanto valgono.`, el: () => pick(`[data-card="${tr.id}"]`), ok: () => tr.fase === g.fase, sotto: true, fai: () => { tr.fase = g.fase; touch(tr.id); save(); render(); toast(`${tr.name} → ${nomeFase(g.fase)}`); } },
    { t: "L'Agenda", x: `<b>Apri l'Agenda.</b> Il numero rosso sono le cose in ritardo.`, el: () => navTo('agenda', '#/agenda'), ok: () => here() === '#/agenda', fai: go('#/agenda') },
    { t: 'Da confermare', x: `L'agente dice che «${esc(cf.title)}» è fatta. «Fatto» lo decide una persona: <b>aprila e conferma.</b>`, el: () => $$('.agh').find((h) => h.textContent === 'Da confermare')?.parentElement, ok: () => cf.done, fai: () => { cf.done = true; cf.prop = null; save(); render(); toast('Confermata: è fatta'); } },
    { t: 'Neo', x: `Neo risponde con quello che c'è scritto nel Brain. <b>Aprilo.</b>`, el: () => pick('#dock .dneo', '.neo-btn'), ok: () => here() === '#/neo', fai: go('#/neo') },
    { t: 'Chiedi a Neo', x: `Chiedi: <b>«${esc(NEO_IDEE[0])}»</b>. La risposta porta ai file da cui viene.`, el: () => $('.nc-in'), ok: () => S.neo.length > 1 && !!S.neo[S.neo.length - 1].t, fai: () => neoAsk(NEO_IDEE[0]), dopo: 2600 },
    { t: 'Collega il tuo agente', x: `Claude, Codex, Gemini, Cursor: il tuo agente lavora in ${esc(SPACE.name)} come te, e non cancella mai. <b>Tocca «Collega un agente».</b>`, r: '#/impostazioni', el: () => $('#agenti'), ok: () => here() === '#/agente', fai: go('#/agente') },
    { t: "L'agente al lavoro", x: `La richiesta è già scritta: <b>mandala.</b> L'agente salva la call nel Brain, la registra nello storico e ti mette la cosa da fare in Agenda.`, el: () => $('.ag-in'), ok: () => S.agentDone, fai: () => runAgent(), dopo: 1800 },
    { t: 'Fatto', x: `Il file nuovo è nel Brain, segnato ✦ agente. Lo ritrovi in Home fra le ultime modifiche, e Neo lo sa già.<br><br>Ora è tutto tuo. La demo si rifà da Impostazioni.`, r: AGENTE.apri(), el: () => $('.fby'), fine: true },
  ];
}
let giro = null, giroOk = false, giroT = null;
function startGiro() {
  closeLayer(); resetDemo('#/'); S.entered = true; save(); localStorage.setItem(KEY + '-splash', '1'); goGiro(0);
}
function goGiro(i) {
  const P = giroPassi();
  if (i < 0 || i >= P.length) { giro = null; drawGiro(); return; }
  giro = i; giroOk = false; const p = P[i];
  if (p.r && location.hash !== p.r) location.hash = p.r; else drawGiro();
  setTimeout(() => { const el = p.el?.(); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); drawGiro(); }, 120);
}
function placeGiro() {
  const spot = $('#giro-spot'), box = $('#giro'); if (!spot || !box || giro == null) return;
  const el = $('#layer').innerHTML ? null : vis(giroPassi()[giro].el?.());
  const r = el?.getBoundingClientRect(), pad = 6, mob = innerWidth < 1024;
  if (!r) { spot.style.opacity = 0; } else Object.assign(spot.style, { opacity: 1, left: r.left - pad + 'px', top: r.top - pad + 'px', width: r.width + pad * 2 + 'px', height: r.height + pad * 2 + 'px' });
  const bw = box.offsetWidth, bh = box.offsetHeight;
  const P0 = giroPassi()[giro];
  if (!mob && r && P0.sotto) { Object.assign(box.style, { left: Math.max(16, (innerWidth + 270) / 2 - bw / 2) + 'px', top: innerHeight - bh - 20 + 'px', right: 'auto', bottom: 'auto' }); return; }
  if (mob || !r) { const up = r && r.top + r.height / 2 > innerHeight * 0.55; box.style.left = mob ? '12px' : '20px'; box.style.right = mob ? '12px' : 'auto'; box.style.top = up ? 'calc(64px + env(safe-area-inset-top))' : 'auto'; box.style.bottom = up ? 'auto' : mob ? 'calc(92px + env(safe-area-inset-bottom))' : '20px'; return; }
  let top = r.bottom + 14; if (top + bh > innerHeight - 12) top = r.top - bh - 14; if (top < 12) top = Math.min(innerHeight - bh - 12, r.top + 12);
  let left = r.left; if (r.width > 520 || left + bw > innerWidth - 12) left = Math.min(innerWidth - bw - 16, Math.max(16, r.left + r.width / 2 - bw / 2));
  if (r.left < 280 && r.width < 280) { left = r.right + 16; top = Math.max(12, Math.min(innerHeight - bh - 12, r.top - 10)); }
  Object.assign(box.style, { left: left + 'px', top: top + 'px', right: 'auto', bottom: 'auto' });
}
function drawGiro() {
  let box = $('#giro'), spot = $('#giro-spot');
  if (giro == null) { box?.remove(); spot?.remove(); clearInterval(giroT); giroT = null; document.body.classList.remove('giro-on'); return; }
  const P = giroPassi(), p = P[giro], wait = p.ok && !giroOk;
  if (!spot) { spot = document.createElement('div'); spot.id = 'giro-spot'; document.body.append(spot); }
  if (!box) { box = document.createElement('div'); box.id = 'giro'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Demo guidata'); document.body.append(box); }
  document.body.classList.add('giro-on');
  box.innerHTML = `<div class="giro-bar"><i style="width:${((giro + 1) / P.length) * 100}%"></i></div>
  <div class="giro-top"><span>${giro + 1} di ${P.length}</span><button type="button" data-giroesc aria-label="Esci dalla demo" title="Esci dalla demo">${Ic.x()}</button></div>
  <b>${p.t}</b><p>${p.x}</p>
  <div class="giro-acts">${giro > 0 && !p.fine ? '<button type="button" class="btn sm ghost" data-giroprev>Indietro</button>' : ''}<span class="sp"></span>
  ${p.fine ? '<button type="button" class="btn sm" data-girostart>Rifai la demo</button><button type="button" class="btn sm primary" data-giroesc>Esplora da solo</button>'
    : wait ? `<button type="button" class="btn sm" data-girofai>Fallo per me</button>` : `<button type="button" class="btn sm primary" data-gironext>${giroOk ? 'Avanti ✓' : 'Avanti'}</button>`}</div>`;
  placeGiro();
  if (!giroT) giroT = setInterval(() => {
    if (giro == null) return; const p = giroPassi()[giro];
    if (p.ok && !giroOk && p.ok()) { giroOk = true; const at = giro; setTimeout(() => { if (giro === at) goGiro(at + 1); }, p.dopo ?? 500); drawGiro(); }
    placeGiro();
  }, 250);
}
addEventListener('resize', placeGiro); addEventListener('scroll', placeGiro, { passive: true });

/* ---------- il benvenuto: dopo l'accesso, la demo o niente ---------- */
function welcome() {
  openLayer(`<div class="scrim on" data-close><div class="modal wel" role="dialog" aria-modal="true" aria-labelledby="wel-h"><div class="inner">
  <div class="wel-hero">${universe()}<img src="../assets/app-orbita-180.png" alt="" width="72" height="72"></div>
  <h2 id="wel-h">Benvenuto in Orbita</h2>
  <p>Questo è lo Space di <b>${esc(SPACE.name)}</b>: il Brain con tutto quello che sapete, ${esc(CLIENTI().toLowerCase())}, l'Agenda e Neo, che risponde leggendo i vostri file.</p>
  <ol class="wel-steps"><li>Una cartella e i suoi file</li><li>${esc(CLIENTI())} e pipeline</li><li>Neo e il tuo agente al lavoro</li></ol>
  <div class="wel-acts"><button type="button" class="btn primary" data-girostart autofocus>Fai la demo · 2 minuti</button><button type="button" class="btn ghost" data-close>Salta, esploro da solo</button></div>
  <small>La demo si rifà quando vuoi da Impostazioni.</small></div></div></div>`);
}

/* ---------- lo scheletro dell'app (components/Shell.tsx) e il router ---------- */
const NAV = [['#/', 'Home', Ic.home, 'home'], ['#/clienti', null, Ic.clienti, 'clienti'], ['#/agenda', 'Agenda', Ic.agenda, 'agenda'], ['#/brain', 'Brain', Ic.brain, 'brain']];
const isOn = (path, href) => (href === '#/' ? path === '#/' : path.startsWith(href));
function shell(path) {
  const late = S.tasks.filter((t) => !t.done && t.due && daysFrom(t.due) < 0).length;
  const lab = (l) => l ?? CLIENTI();
  const places = [['#/agenda', 'Agenda'], ['#/clienti?vista=pipeline', 'Trattative'], ['#/brain/azienda', SPACE.name], ...S.sats.map((x) => [`#/brain/${x.id}`, x.parent ? `${sat(x.parent)?.name ?? ''} / ${x.name}` : x.name])].filter(([h]) => !S.shortcuts.some(([x]) => x === h));
  $('#side').innerHTML = `<div class="shd"><div class="scard flat"><a class="sme" href="#/brain/azienda"><span class="slg"><span class="mark" style="background:${SPACE.color}">${esc(SPACE.name[0].toUpperCase())}</span></span><span class="snl"><b>${esc(SPACE.name)}</b><small>${esc(person(SPACE.me))}</small></span></a>
    <button class="sctl srail" data-mini aria-label="${S.mini ? 'Allarga il menu' : 'Stringi il menu'}" title="${S.mini ? 'Allarga il menu' : 'Stringi il menu'}">${Ic.rail(S.mini)}</button></div></div>
  <nav class="snav" aria-label="Sezioni">${NAV.map(([h, l, ic, r]) => `<a class="snv ${isOn(path, h) ? 'on' : ''}" href="${h}" data-r="${r}" title="${lab(l)}"><span class="sni">${ic()}</span><span class="snl">${lab(l)}</span>${h === '#/agenda' && late ? `<span class="snb">${late}</span>` : ''}</a>`).join('')}</nav>
  <div class="scut"><div class="ssh"><span>Scorciatoie</span><button type="button" class="scut-add" data-scadd aria-label="Aggiungi una scorciatoia" title="Aggiungi una scorciatoia">${Ic.plus()}</button></div>
    <div class="scut-pick" hidden><input class="ob-in" placeholder="Cerca una cartella" aria-label="Cerca una cartella" data-scq><div class="scut-res">${places.slice(0, 30).map(([h, l]) => `<button type="button" data-scpick="${h}" data-label="${esc(l)}">${esc(l)}</button>`).join('')}</div></div>
    ${S.shortcuts.length ? `<nav class="snav" aria-label="Scorciatoie">${S.shortcuts.map(([h, l]) => `<div class="scut-row"><a class="snv ${path === h ? 'on' : ''}" href="${h}" title="${esc(l)}"><span class="sni"><span class="scut-l">${esc((l.trim()[0] ?? '·').toUpperCase())}</span></span><span class="snl">${esc(l)}</span></a><button type="button" class="scut-x" data-scx="${h}" aria-label="Togli ${esc(l)} dalle scorciatoie" title="Togli">${Ic.x()}</button></div>`).join('')}</nav>` : '<p class="scut-empty">Le pagine che apri spesso, a un clic.</p>'}</div>
  <div class="scut arr"><div class="ssh"><span>In arrivo</span></div><nav class="snav" aria-label="In arrivo">${ARR.map(([k, l, ic]) => `<a class="snv ${path === '#/arrivo/' + k ? 'on' : ''}" href="#/arrivo/${k}" title="${l} · in arrivo"><span class="sni">${ic}</span><span class="snl">${l}</span><span class="arr-dot">in arrivo</span></a>`).join('')}</nav></div>
  <div class="sbot"><a class="snv ${isOn(path, '#/impostazioni') ? 'on' : ''}" href="#/impostazioni" title="Impostazioni"><span class="sni">${Ic.gear(20)}</span><span class="snl">Impostazioni</span></a>
    <a class="snv" href="#/accesso" title="Esci"><span class="sni">${Ic.out(20)}</span><span class="snl">Esci</span></a>
    <div class="ppow"><span>Orbita è un prodotto di</span><img src="../assets/rethink-logo-senza-sfondo.svg" alt="ReThink" height="30"></div></div>`;
  $('#dock').innerHTML = `<a href="#/" class="${isOn(path, '#/') ? 'on' : ''}"><span class="di">${Ic.home()}</span><span class="lb">Home</span></a>
    <a href="#/clienti" class="${isOn(path, '#/clienti') ? 'on' : ''}"><span class="di">${Ic.clienti()}</span><span class="lb">${CLIENTI()}</span></a>
    <a href="#/neo" class="dneo ${isOn(path, '#/neo') ? 'on' : ''}" aria-label="Chiedi a Neo"><span class="dav">${NEO}</span><span class="lb">Neo</span></a>
    <a href="#/agenda" class="${isOn(path, '#/agenda') ? 'on' : ''}"><span class="di">${Ic.agenda()}${late ? `<span class="dcount">${late}</span>` : ''}</span><span class="lb">Agenda</span></a>
    <a href="#/brain" class="${isOn(path, '#/brain') ? 'on' : ''}"><span class="di">${Ic.brain()}</span><span class="lb">Brain</span></a>`;
}
function resolve(h) {
  const [path, qs] = h.split('?'), q = new URLSearchParams(qs ?? ''), p = path.split('/').filter(Boolean);
  if (!p.length) return V.home(q);
  const [a, b, c, d] = p;
  if (a === 'accesso') return V.accesso();
  if (a === 'brain') { if (!b) return V.brain(q); if (b === 'azienda') return V.azienda(); if (b === 'nuova') return V.nuova(q); if (c === 'f') return V.file(b, d); if (c === 'storico') return V.storico(b); return V.cartella(b); }
  if (a === 'clienti') return b ? V.scheda(b) : V.clienti(q);
  if (a === 'arrivo') return V.arrivo(b);
  return (V[a] ?? V.nonc)(q);
}
let lastPath = '';
function render() {
  if (!location.hash || location.hash === '#') { location.replace(S.entered ? '#/' : '#/accesso'); return; }
  const h = location.hash.slice(1), path = '#' + h.split('?')[0];
  if (path !== lastPath) infoOpen = false;
  const v = resolve(h), root = $('#root');
  if (!v.bare && root.classList.contains('bare')) { document.body.classList.add('boot'); setTimeout(() => document.body.classList.remove('boot'), 400); }
  root.className = `ob-root rail ${S.mini ? 'mini' : ''} ${path.startsWith('#/neo') ? 'neo-on' : ''} ${v.bare ? 'bare' : ''}`;
  document.documentElement.style.setProperty('--accent', SPACE.color); document.documentElement.style.setProperty('--accent-soft', SPACE.color + '1a');
  closeLayer(); root.classList.remove('side-on');
  if (!v.bare) shell(path);
  $('#topnav').innerHTML = v.trail ? crumbs(...v.trail) : '';
  $('.top .crumbs').textContent = v.section ?? '';
  $('#view').innerHTML = v.bare ? '' : `<div class="page ${path !== lastPath ? 'enter' : ''}">${v.html}</div>`;
  $('#bare').innerHTML = v.bare ? v.html : '';
  if (path !== lastPath) scrollTo(0, 0);
  lastPath = path;
  // il razzo di Neo: su ogni pagina, in Home solo quando il riquadro del punto di Neo esce dallo schermo
  const nb = $('.neo-btn'); nb.hidden = path.startsWith('#/neo') || !!v.bare; nb.classList.toggle('off', path === '#/');
  v.after?.();
  if (giro != null) drawGiro();
}

/* ---------- livelli: finestre e scrim ---------- */
function openLayer(html) { $('#layer').innerHTML = html; document.body.style.overflow = 'hidden'; }
function closeLayer() { $('#layer').innerHTML = ''; document.body.style.overflow = ''; }
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 2200); }
function flash(el, text = 'Salvato ✓') { const st = el?.closest('.savewrap,form,.ed')?.querySelector('.savest,.ed-st'); if (!st) return; st.textContent = text; st.classList.add('on', 'ok', 'saved'); clearTimeout(st._t); st._t = setTimeout(() => st.classList.remove('on', 'ok', 'saved'), 1600); }

/* ---------- i gesti ---------- */
document.addEventListener('click', (e) => {
  if (e.target.classList?.contains('sidescrim')) { $('#root').classList.remove('side-on'); return; }
  const t = e.target.closest('button,a,input[type=checkbox],[data-close],summary'); if (!t) return;
  const d = t.dataset;
  if (d.close !== undefined && (e.target === t || t.matches('button,a'))) { if (t.tagName !== 'A') e.preventDefault(); closeLayer(); return; }
  if (t.id === 'meBtn') { $('#root').classList.add('side-on'); return; }
  if (t.closest('#side') && t.tagName === 'A') $('#root').classList.remove('side-on');
  if (d.mini !== undefined) { S.mini = !S.mini; save(); render(); return; }
  if (d.info !== undefined) { infoOpen = !infoOpen; render(); return; }
  if (d.task) { taskModal(S.tasks.find((x) => x.id === d.task)); return; }
  if (d.done) { const x = S.tasks.find((y) => y.id === d.done); x.done = t.checked; x.prop = x.done ? null : x.prop; save(); setTimeout(render, 250); return; }
  if (d.confirm) { const x = S.tasks.find((y) => y.id === d.confirm); x.done = true; x.prop = null; save(); toast('Confermata: è fatta'); render(); return; }
  if (d.reject) { const x = S.tasks.find((y) => y.id === d.reject); x.prop = null; save(); toast('Resta da fare'); render(); return; }
  if (d.more !== undefined) { t.nextElementSibling.hidden = !t.nextElementSibling.hidden; return; }
  if (d.deltask) { S.tasks = S.tasks.filter((y) => y.id !== d.deltask); save(); render(); return; }
  if (d.pin) { const i = S.shortcuts.findIndex(([h]) => h === d.pin); i >= 0 ? S.shortcuts.splice(i, 1) : S.shortcuts.push([d.pin, d.label]); save(); render(); toast(i >= 0 ? 'Tolta dalle scorciatoie' : 'Aggiunta alle scorciatoie'); return; }
  if (d.scadd !== undefined) { const pk = $('.scut-pick'); pk.hidden = !pk.hidden; if (!pk.hidden) $('[data-scq]').focus(); return; }
  if (d.scpick) { S.shortcuts.push([d.scpick, d.label]); save(); render(); return; }
  if (d.scx) { S.shortcuts = S.shortcuts.filter(([h]) => h !== d.scx); save(); render(); return; }
  if (d.newfile) { const n = { id: newId('n'), sat: d.newfile, title: '', body: '', by: SPACE.me, upd: nowIso() }; S.notes.push(n); touch(d.newfile); save(); location.hash = `#/brain/${d.newfile}/f/${n.id}`; setTimeout(() => $('.pgtitle')?.focus(), 50); return; }
  if (d.delfile) { const n = S.notes.find((x) => x.id === d.delfile); openLayer(`<div class="scrim on" data-close><div class="modal"><div class="inner"><h3>Eliminare «${esc(n.title || 'Senza titolo')}»?</h3><p>Il file sparisce per tutti. Nella demo si recupera solo ricominciando.</p><div class="ob-row" style="margin-top:18px;justify-content:flex-end"><button type="button" class="btn" data-close>Annulla</button><button type="button" class="btn primary" style="background:#c4402f;border-color:#c4402f" data-delfileok="${n.id}">Elimina</button></div></div></div></div>`); return; }
  if (d.delfileok) { const n = S.notes.find((x) => x.id === d.delfileok); S.notes = S.notes.filter((x) => x !== n); save(); location.hash = `#/brain/${n.sat}`; return; }
  if (d.delsat) { const x = sat(d.delsat); openLayer(`<div class="scrim on" data-close><div class="modal"><div class="inner"><h3>Eliminare ${esc(x.name || 'questa cartella')}?</h3><p>Spariscono anche i file e le cose da fare dentro. Per confermare scrivi il nome.</p><input class="ob-in" id="delname" placeholder="${esc(x.name)}"><div class="ob-row" style="margin-top:18px;justify-content:flex-end"><button type="button" class="btn" data-close>Annulla</button><button type="button" class="btn primary" style="background:#c4402f;border-color:#c4402f" data-delsatok="${x.id}">Elimina</button></div></div></div></div>`); return; }
  if (d.delsatok) { const x = sat(d.delsatok); if (($('#delname').value.trim() !== x.name.trim())) { toast('Il nome non corrisponde'); return; } const ids = subtree(x.id); S.sats = S.sats.filter((y) => !ids.includes(y.id)); S.notes = S.notes.filter((n) => !ids.includes(n.sat)); S.tasks = S.tasks.filter((n) => !ids.includes(n.sat)); S.shortcuts = S.shortcuts.filter(([h]) => !ids.some((i) => h.includes(i))); save(); location.hash = x.parent ? `#/brain/${x.parent}` : '#/brain'; return; }
  if (d.delev) { S.events = S.events.filter((x) => x.id !== d.delev); save(); render(); return; }
  if (d.icon) { const x = sat(d.icon); openLayer(`<div class="scrim on" data-close><div class="modal"><div class="inner"><h3>Scegli l'icona</h3><div class="icgrid" style="color:${KIND_COLOR[x.kind]}">${Object.keys(ICONS).map((k) => `<button type="button" class="${(x.icon ?? KIND_ICON[x.kind]) === k ? 'on' : ''}" data-iconpick="${k}" data-id="${x.id}">${iconSvg(k, 28)}</button>`).join('')}</div><div class="icsrc"><button type="button" class="btn sm" data-close style="margin-left:auto">Chiudi</button></div></div></div></div>`); return; }
  if (d.iconpick) { sat(d.id).icon = d.iconpick; save(); render(); return; }
  if (d.ask) { neoAsk(d.ask); return; }
  if (t.classList.contains('nc-new')) { S.neo = []; save(); drawNeo(); return; }
  if (d.agentkey !== undefined) { agentModal(1); return; }
  if (d.agpick) { agentModal(1, d.agpick); return; }
  if (d.agstep) { if (d.agstep === '2' && !S.keys.length) { S.keys.push({ id: newId('k'), name: `${$('.chipsrow .on')?.textContent ?? AGENTE.nome} · ${$('#agname')?.value || 'PC'}` }); save(); } agentModal(+d.agstep, $('.chipsrow .on')?.textContent ?? AGENTE.nome); return; }
  if (d.savenews) { const i = +d.savenews, n = ARRIVO.notizie[i]; S.saved.push(i); S.notes.push({ id: newId('n'), sat: ARRIVO.cartellaNotizie, title: n.titolo, body: `${n.breve}\n\n**Per voi:** ${n.perVoi}\n\nFonte: ${n.fonte}, salvata il ${day(today())}.`, by: SPACE.me, upd: nowIso() }); touch(ARRIVO.cartellaNotizie); save(); render(); toast(`Salvata in ${sat(ARRIVO.cartellaNotizie)?.name}`); return; }
  if (d.toast) { toast(d.toast); return; }
  if (d.reset !== undefined) { if (confirm('Ricominciare la demo? Tutto quello che hai cambiato si perde.')) { giro = null; drawGiro(); resetDemo(); } return; }
  if (d.giro !== undefined || d.girostart !== undefined) { e.preventDefault(); startGiro(); return; }
  if (d.girofai !== undefined) { giroPassi()[giro].fai?.(); return; }
  if (d.gironext !== undefined) { goGiro(giro + 1); return; }
  if (d.giroprev !== undefined) { goGiro(giro - 1); return; }
  if (d.giroesc !== undefined) { goGiro(-1); return; }
  if (d.jump !== undefined) { e.preventDefault(); document.getElementById(t.getAttribute('href').slice(1))?.scrollIntoView({ behavior: 'smooth' }); return; }
});
document.addEventListener('focusin', (e) => { const f = e.target.closest('.ob-new'); if (f) f.querySelector('.ob-row').hidden = false; });
document.addEventListener('submit', (e) => {
  const f = e.target; e.preventDefault(); const d = f.dataset, v = (n) => f.elements[n]?.value ?? '';
  if (d.login !== undefined) { const first = !localStorage.getItem(KEY + '-splash'); S.entered = true; save(); splash(); location.hash = '#/'; setTimeout(welcome, first ? 1950 : 350); return; }
  if (d.newtask !== undefined) { const title = v('title').trim(); if (!title) return; S.tasks.push({ id: newId('t'), sat: d.newtask || v('sat') || null, title, who: v('who') || SPACE.me, due: v('due') || null, done: false }); save(); render(); toast('Aggiunta in Agenda'); return; }
  if (d.taskform) { const x = S.tasks.find((y) => y.id === d.taskform); Object.assign(x, { title: v('title'), who: v('who') || null, due: v('due') || null, sat: v('sat') || null, notes: v('notes') }); save(); render(); return; }
  if (d.event) { S.events.push({ id: newId('e'), sat: d.event, kind: v('kind'), body: v('body'), at: today(), by: SPACE.me }); touch(d.event); save(); render(); toast('Registrato'); return; }
  if (d.newgroup) { S.sats.push({ id: newId('s'), kind: 'altro', name: v('name'), parent: d.newgroup, fase: 'attivo', body: '', fields: [], upd: nowIso() }); touch(d.newgroup); save(); render(); return; }
  if (d.addfield) { sat(d.addfield).fields.push([v('k'), v('v')]); save(); render(); return; }
  if (d.cerca !== undefined) { location.hash = `#/cerca?q=${encodeURIComponent(v('q'))}`; return; }
  if (d.fasi !== undefined) { FASI_CLIENTE.forEach(([k]) => { const lab = f.elements['label_' + k].value.trim(), on = f.elements['on_' + k]; S.fasi[k] = { label: lab || undefined, off: on.disabled ? false : !on.checked }; }); save(); render(); toast('Stati salvati'); return; }
  if (d.neo !== undefined) { const ta = f.querySelector('textarea'), q = ta.value.trim(); if (!q) return; ta.value = ''; f.querySelector('.nc-send').disabled = true; neoAsk(q); return; }
  if (d.agente !== undefined) { f.querySelector('textarea').value = ''; f.querySelector('button').disabled = true; runAgent(); return; }
});
document.addEventListener('input', (e) => {
  const t = e.target;
  if (t.closest('[data-neo]')) { t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight, 160) + 'px'; $('.nc-send').disabled = !t.value.trim(); }
  if (t.matches('[data-scq]')) { const k = t.value.toLowerCase(); $$('[data-scpick]').forEach((b) => (b.hidden = !b.textContent.toLowerCase().includes(k))); }
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { closeLayer(); $('#root').classList.remove('side-on'); }
  if (e.key === 'Enter' && !e.shiftKey && e.target.closest('[data-neo],[data-agente]') && e.target.tagName === 'TEXTAREA') { e.preventDefault(); e.target.form.requestSubmit(); }
  if (e.key === 'Enter' && e.target.matches('[data-name],.tm-title')) { e.preventDefault(); e.target.blur?.(); if (e.target.matches('.tm-title')) e.target.form.requestSubmit(); }
});
document.addEventListener('change', (e) => {
  const t = e.target, d = t.dataset;
  if (d.fase) { const x = sat(d.fase); x.fase = t.value; touch(x.id); save(); render(); toast(`${x.name}: ${nomeFase(x.fase)}`); return; }
  if (d.prop) { const x = sat(d.id); let val = t.value; if (d.prop === 'valore') { const n = Number(val.replace(/[^\d,]/g, '').replace(',', '.')); val = val.trim() ? n : null; } x[d.prop] = val === '' ? null : val; touch(x.id); save(); flash(t); if (['kind', 'fase', 'owner'].includes(d.prop) || (d.prop === 'name')) setTimeout(render, 300); return; }
  if (d.field) { sat(d.id).fields[+d.field][1] = t.value; save(); flash(t); return; }
  if (d.title) { const n = S.notes.find((x) => x.id === d.title); n.title = t.value; n.upd = nowIso(); save(); $('.tpath b').textContent = t.value || 'File'; return; }
});
document.addEventListener('focusout', (e) => {
  const t = e.target;
  if (t.matches('[data-name]')) { const x = sat(t.dataset.name); x.name = t.textContent.trim(); touch(x.id); save(); shell('#/brain/' + x.id); return; }
  const ed = t.closest('[data-ed]');
  if (ed && t.matches('.mk-in')) {
    const key = ed.dataset.ed, body = htmlToMd(t);
    if (key === 'manifest') S.manifest = body; else if (key.startsWith('sat:')) { sat(key.slice(4)).body = body; touch(key.slice(4)); } else { const n = S.notes.find((x) => x.id === key.slice(5)); if (n.body !== body) { n.body = body; n.upd = nowIso(); touch(n.sat); } }
    save(); const st = ed.querySelector('.ed-st'); st.textContent = 'Salvato ✓'; st.classList.add('saved'); setTimeout(() => st.classList.remove('saved'), 1500);
  }
});
/* da HTML dell'editor a markdown: quello che si salva è testo, come nell'app (lo leggono anche gli agenti) */
function htmlToMd(el) {
  const inl = (n) => [...n.childNodes].map((c) => c.nodeType === 3 ? c.textContent : c.tagName === 'B' || c.tagName === 'STRONG' ? `**${inl(c)}**` : c.tagName === 'I' || c.tagName === 'EM' ? `_${inl(c)}_` : c.tagName === 'A' ? `[${inl(c)}](${c.getAttribute('href')})` : c.tagName === 'CODE' ? '`' + c.textContent + '`' : c.tagName === 'INPUT' ? '' : c.tagName === 'BR' ? '' : inl(c)).join('');
  return [...el.childNodes].map((n) => {
    if (n.nodeType === 3) return n.textContent.trim();
    const tg = n.tagName;
    if (/^H[1-3]$/.test(tg)) return '#'.repeat(+tg[1]) + ' ' + inl(n);
    if (tg === 'UL') return [...n.children].map((li) => li.querySelector('input') ? `- [${li.querySelector('input').checked ? 'x' : ' '}] ${inl(li).trim()}` : `- ${inl(li)}`).join('\n');
    if (tg === 'OL') return [...n.children].map((li, i) => `${i + 1}. ${inl(li)}`).join('\n');
    if (tg === 'BLOCKQUOTE') return '> ' + inl(n);
    if (tg === 'TABLE') return [...n.querySelectorAll('tr')].map((r, i) => '| ' + [...r.children].map((c) => inl(c)).join(' | ') + ' |' + (i === 0 ? '\n|' + [...r.children].map(() => '---').join('|') + '|' : '')).join('\n');
    return inl(n);
  }).filter((s) => s.trim()).join('\n\n');
}

/* la pipeline si trascina: col mouse il trascina-e-lascia del browser, col dito tieni premuto e sposta */
let dragId = null;
document.addEventListener('dragstart', (e) => { const c = e.target.closest?.('[data-card]'); if (!c) return; dragId = c.dataset.card; c.classList.add('ghost'); e.dataTransfer.effectAllowed = 'move'; });
document.addEventListener('dragend', () => { dragId = null; $$('.pcol.over').forEach((x) => x.classList.remove('over')); $$('.ghost').forEach((x) => x.classList.remove('ghost')); });
document.addEventListener('dragover', (e) => { const col = e.target.closest?.('[data-col]'); if (!col || !dragId) return; e.preventDefault(); $$('.pcol.over').forEach((x) => x !== col && x.classList.remove('over')); col.classList.add('over'); });
document.addEventListener('drop', (e) => { const col = e.target.closest?.('[data-col]'); if (!col || !dragId) return; e.preventDefault(); const x = sat(dragId); if (x.fase !== col.dataset.col) { x.fase = col.dataset.col; touch(x.id); save(); toast(`${x.name}: ${nomeFase(x.fase)}`); } dragId = null; render(); });
let touchDrag = null;
document.addEventListener('touchstart', (e) => { const c = e.target.closest('[data-card]'); if (!c || e.target.closest('a')) return; touchDrag = { id: c.dataset.card, t: setTimeout(() => { touchDrag.on = true; c.classList.add('lifted'); navigator.vibrate?.(10); }, 260), el: c }; }, { passive: true });
document.addEventListener('touchmove', (e) => { if (!touchDrag) return; if (!touchDrag.on) { clearTimeout(touchDrag.t); touchDrag = null; return; } e.preventDefault(); const p = e.touches[0], col = document.elementFromPoint(p.clientX, p.clientY)?.closest('[data-col]'); $$('.pcol.over').forEach((x) => x.classList.remove('over')); col?.classList.add('over'); touchDrag.col = col?.dataset.col; }, { passive: false });
document.addEventListener('touchend', () => { if (!touchDrag) return; clearTimeout(touchDrag.t); if (touchDrag.on && touchDrag.col) { const x = sat(touchDrag.id); if (x.fase !== touchDrag.col) { x.fase = touchDrag.col; touch(x.id); save(); toast(`${x.name}: ${nomeFase(x.fase)}`); } render(); } touchDrag = null; });

/* il logo animato: solo al primo accesso da questo browser */
function splash() {
  if (localStorage.getItem(KEY + '-splash')) return; localStorage.setItem(KEY + '-splash', '1');
  const el = $('#splash'); el.style.display = ''; el.classList.remove('off');
  setTimeout(() => el.classList.add('off'), 1400); setTimeout(() => (el.style.display = 'none'), 1900);
}
// la Home: il razzo di Neo compare quando il riquadro del punto di Neo esce dallo schermo
addEventListener('scroll', () => { if (location.hash !== '#/' && location.hash !== '') return; const card = $('#neo'); if (card) $('.neo-btn').classList.toggle('off', card.getBoundingClientRect().bottom > 60); }, { passive: true });

S = load();
document.body.classList.add('boot'); setTimeout(() => document.body.classList.remove('boot'), 400);
addEventListener('hashchange', render);
render();
