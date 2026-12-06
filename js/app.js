{
const CATS = {adoracion:'Adoración', alabanza:'Alabanza', especial:'Especial', ministracion:'Ministración'};
const KEYS = ['C','C#','Db','D','D#','Eb','E','F','F#','Gb','G','G#','Ab','A','A#','Bb','B','Cm','C#m','Dm','D#m','Ebm','Em','Fm','F#m','Gm','G#m','Am','A#m','Bbm','Bm'];
const LS = 'beraca-alabanza-v1';
const S = {songs:[], services:[], mode:'local', db:null, canWrite:true, cat:'todas', q:'', view:'canciones', svc:null, picked:null};
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const safe = u => /^https:\/\//i.test(String(u || '').trim()) ? String(u).trim() : '';
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const songById = id => S.songs.find(s => s.id === id);
const ICON = {
  yt:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8ZM9.7 15.1V8.9l5.8 3.1-5.8 3.1Z"/></svg>',
  sp:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 1a11 11 0 1 0 0 22 11 11 0 0 0 0-22Zm5 15.9a.7.7 0 0 1-.9.2c-2.6-1.6-5.9-1.9-9.7-1a.7.7 0 1 1-.3-1.3c4.2-1 7.8-.6 10.7 1.2.3.2.4.6.2.9Zm1.3-3a.9.9 0 0 1-1.2.3c-3-1.8-7.5-2.4-11-1.3a.9.9 0 1 1-.5-1.7c4-1.2 9-.6 12.4 1.5.4.3.5.8.3 1.2Zm.1-3.1C14.8 8.7 8.9 8.5 5.5 9.5a1 1 0 1 1-.6-2c3.9-1.2 10.4-1 14.5 1.5a1 1 0 0 1-1 1.8Z"/></svg>'
};

/* ---------- teclas del piano en la banda ---------- */
(() => {
  const g = $('bk'); let h = '';
  for (let i = 0; i < 70; i++) { const p = i % 7; if (p === 2 || p === 6) continue; h += `<rect x="${i * 17.2 + 11}" y="0" width="10" height="21" rx="1.5"/>`; }
  for (let i = 1; i < 70; i++) h += `<rect x="${i * 17.2}" y="0" width="1" height="34" opacity=".35"/>`;
  g.innerHTML = h;
})();

/* ---------- acordes ---------- */
const SH = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'], FL = ['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'];
const ALIAS = {Db:'C#',Eb:'D#',Gb:'F#',Ab:'G#',Bb:'A#',Cb:'B',Fb:'E','E#':'F','B#':'C'};
const CHORD = /^\(?[A-G][#b]?(?:maj|min|dim|aug|sus|add|m|M|°|ø|\+)?\d{0,2}(?:(?:sus|add|maj|b|#|-)\d{1,2})*(?:\/[A-G][#b]?)?\)?$/;
const FILL = /^(\||-|\/|%|x\d|\(x\d\)|\.{2,}|…)$/i;
const SEC = /^\s*\[?(intro|verso|estrofa|coro|pre-?coro|precoro|puente|final|outro|interludio|instrumental|tag|vamp|bridge|chorus|verse)(?:\s*\d+)?(?:\s*\(?x\d\)?)?\]?\s*:?\s*$/i;
const noteIdx = n => { n = ALIAS[n] || n; return SH.indexOf(n); };
function trChord(c, n, flat) {
  if (!n) return c;
  return c.replace(/([A-G])([#b]?)/g, (m, a, b) => { const i = noteIdx(a + b); if (i < 0) return m; return (flat ? FL : SH)[(i + n + 1200) % 12]; });
}
function prefFlat(k, n) { const m = String(k || '').match(/^([A-G][#b]?)(.*)$/); if (!m) return false; const i = (noteIdx(m[1]) + n + 1200) % 12; return /^m(?!aj)/.test(m[2]) ? [10, 3].includes(i) : [10, 3, 8, 1].includes(i); }
function trKey(k, n) { if (!k) return ''; return k.split(/\s*-\s*/).map(x => trChord(x, n, prefFlat(x, n))).join(' – '); }
function semis(from, to) {
  const a = String(from || '').match(/^([A-G][#b]?)/), b = String(to || '').match(/^([A-G][#b]?)/);
  if (!a || !b) return 0; let d = (noteIdx(b[1]) - noteIdx(a[1]) + 12) % 12; if (d > 6) d -= 12; return d;
}
function isChordLine(l) { const t = l.trim().split(/\s+/).filter(Boolean); if (!t.length) return false; let c = 0; for (const x of t) { if (CHORD.test(x)) c++; else if (!FILL.test(x)) return false; } return c > 0; }
function hasChords(b) { return String(b || '').split('\n').some(l => isChordLine(l) || /\[[A-G][#b]?[^\]]*\]/.test(l)); }
function overWord(ch, text, roomy) {
  const t = (text || '').trim() ? text : '\u00a0', extra = ch.length * 0.62 + 0.35 - t.length * 0.52, w = roomy !== false && extra > 0 ? ` style="padding-right:${extra.toFixed(2)}em"` : '';
  return `<span class="ic"${w}><b>${esc(ch)}</b>${esc(t)}</span>`;
}
function mergeChords(cl, lyr, n, flat) {
  const toks = []; cl.replace(/\S+/g, (t, c) => { toks.push({t: CHORD.test(t) ? trChord(t, n, flat) : t, c}); return t; });
  let h = '', pos = 0;
  toks.forEach((k, j) => {
    if (k.c >= lyr.length || pos >= lyr.length) {
      if (pos < lyr.length) { h += esc(lyr.slice(pos)); pos = lyr.length; }
      h += ' ' + `<span class="ic tail"><b>${esc(k.t)}</b>${'\u00a0'.repeat(k.t.length + 1)}</span>`; return;
    }
    const c = Math.max(k.c, pos), next = j + 1 < toks.length ? toks[j + 1].c : Infinity;
    if (c > pos) h += esc(lyr.slice(pos, c));
    let end = c; while (end < lyr.length && end < next && !/\s/.test(lyr[end])) end++;
    if (end === c && c < lyr.length && c < next) end = c + 1;
    h += overWord(k.t, lyr.slice(c, end), next - c <= k.t.length); pos = Math.max(end, c);
  });
  return h + esc(lyr.slice(pos));
}
function renderBody(body, n, flat) {
  const lines = String(body || '').split('\n'), out = [];
  const isLyric = l => l !== undefined && l.trim() && !isChordLine(l) && !SEC.test(l) && !/\[[A-G][^\]]*\]/.test(l);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lm = line.match(/^(\s*\[?(?:intro|interludio|instrumental|final|outro|puente|coro|verso|tag|vamp)[^:\]]*\]?:\s*)(\S.*)$/i);
    if (lm && isChordLine(lm[2])) { out.push(`<span class="sec">${esc(lm[1].trim().replace(/^\[|\]?:$/g, ''))}</span> <span class="chl"><span class="ch">${esc(lm[2].replace(/\S+/g, t => CHORD.test(t) ? trChord(t, n, flat) : t))}</span></span>`); continue; }
    if (SEC.test(line) && !isChordLine(line)) { out.push(`<span class="sec">${esc(line.trim().replace(/^\[|\]$|:$/g, ''))}</span>`); continue; }
    if (isChordLine(line)) {
      if (isLyric(lines[i + 1])) { out.push(`<span class="cline">${mergeChords(line, lines[i + 1], n, flat)}</span>`); i++; continue; }
      out.push(`<span class="chl"><span class="ch">${esc(line.replace(/\S+/g, t => CHORD.test(t) ? trChord(t, n, flat) : t))}</span></span>`); continue;
    }
    if (/\[[A-G][^\]]*\]/.test(line)) {
      const parts = line.split(/(\[[^\]]+\])/); let h = '', pend = null;
      for (const p of parts) {
        const m = p.match(/^\[([^\]]+)\]$/);
        if (m && CHORD.test(m[1])) { if (pend !== null) h += overWord(pend, ''); pend = trChord(m[1], n, flat); continue; }
        if (pend !== null) { const w = p.match(/^(\S*)([\s\S]*)$/); h += overWord(pend, w[1]) + esc(w[2]); pend = null; }
        else h += esc(p);
      }
      if (pend !== null) h += overWord(pend, '');
      out.push(`<span class="cline">${h}</span>`); continue;
    }
    out.push(esc(line));
  }
  return out.join('\n');
}

/* ---------- almacenamiento ---------- */
function saveLocal() { if (S.mode !== 'local') return; try { localStorage.setItem(LS, JSON.stringify({songs:S.songs, services:S.services})); } catch (e) { toast('No se pudo guardar en este navegador'); } }
function loadLocal() {
  let d = null; try { d = JSON.parse(localStorage.getItem(LS) || 'null'); } catch (e) {}
  if (d && Array.isArray(d.songs)) { S.songs = d.songs; S.services = d.services || []; return; }
  if (window.CANCIONERO) { S.songs = window.CANCIONERO.songs.slice(); S.services = window.CANCIONERO.services.slice(); saveLocal(); }
}
const queue = {};
function remote(col, id, data) {
  const key = col + '/' + id;
  queue[key] = (queue[key] || Promise.resolve()).then(async () => {
    try { data ? await S.remote.set(col, id, data) : await S.remote.del(col, id); }
    catch (e) {
      const c = String(e && (e.code || e.message) || '');
      if (/permission/i.test(c)) { toast('Tu cuenta no tiene permiso para editar'); }
      else toast('No se pudo guardar. Revisa tu conexión.');
    }
  });
}
function upsert(arr, obj) { const i = arr.findIndex(x => x.id === obj.id); if (i < 0) arr.push(obj); else arr[i] = obj; }
function putSong(s) { s.updatedAt = Date.now(); upsert(S.songs, s); if (S.mode === 'remote') remote('songs', s.id, s); else saveLocal(); render(); }
function delSong(id) { S.songs = S.songs.filter(s => s.id !== id); if (S.mode === 'remote') remote('songs', id, null); else saveLocal(); render(); }
function putSvc(v) { v.updatedAt = Date.now(); upsert(S.services, v); if (S.mode === 'remote') remote('services', v.id, v); else saveLocal(); render(); }
function delSvc(id) { S.services = S.services.filter(s => s.id !== id); if (S.svc === id) S.svc = null; if (S.mode === 'remote') remote('services', id, null); else saveLocal(); render(); }
const clone = o => JSON.parse(JSON.stringify(o));

function setStatus(text, ok) { const s = $('status'); s.classList.toggle('ok', !!ok); s.lastElementChild.textContent = text; }

/* ---------- interfaz ---------- */
let toastT;
function toast(m) { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }
function linkBtns(s, full) {
  const yt = safe(s.youtube), sp = safe(s.spotify), qq = encodeURIComponent(s.title + (s.artist ? ' ' + s.artist : ''));
  let h = '';
  h += yt ? `<a class="lk yt" href="${esc(yt)}" target="_blank" rel="noopener">${ICON.yt}YouTube</a>` : (full ? `<a class="lk yt dim" href="https://www.youtube.com/results?search_query=${qq}" target="_blank" rel="noopener">${ICON.yt}Buscar en YouTube</a>` : '');
  h += sp ? `<a class="lk sp" href="${esc(sp)}" target="_blank" rel="noopener">${ICON.sp}Spotify</a>` : (full ? `<a class="lk sp dim" href="https://open.spotify.com/search/${qq}" target="_blank" rel="noopener">${ICON.sp}Buscar en Spotify</a>` : '');
  return h;
}
const firstLine = b => (String(b || '').split('\n').find(l => l.trim() && !isChordLine(l) && !SEC.test(l)) || '').replace(/\[[^\]]*\]/g, '');
function filtered() {
  const q = norm(S.q.trim());
  return S.songs.filter(s => (S.cat === 'todas' || s.category === S.cat) && (!q || norm(s.title + ' ' + s.artist + ' ' + s.body + ' ' + s.key).includes(q)))
    .sort((a, b) => a.title.localeCompare(b.title, 'es'));
}
function renderSongs() {
  const counts = {todas: S.songs.length}; for (const k in CATS) counts[k] = S.songs.filter(s => s.category === k).length;
  $('chips').innerHTML = [['todas', 'Todas'], ...Object.entries(CATS)].map(([k, l]) =>
    `<button class="chip c-${k}" type="button" data-cat="${k}" aria-pressed="${S.cat === k}">${k !== 'todas' ? '<span class="dot"></span>' : ''}${l} <b>${counts[k]}</b></button>`).join('');
  const list = filtered();
  $('grid').innerHTML = list.length ? list.map(s => `
    <article class="song">
      <button class="open" type="button" data-open="${esc(s.id)}">
        <h3>${esc(s.title)}</h3>
        <span class="meta c-${esc(s.category)}"><span class="dot"></span>${esc(CATS[s.category] || 'Sin categoría')}${s.artist ? ' · ' + esc(s.artist) : ''}${s.bpm ? ' · ' + esc(s.bpm) + ' bpm' : ''}</span>
        <span class="first">${esc(firstLine(s.body))}</span>
      </button>
      ${s.key ? `<span class="keyb" title="Tono">${esc(s.key)}</span>` : ''}
      <div class="links">${linkBtns(s, false)}</div>
    </article>`).join('') :
    `<div class="empty"><h3>${S.songs.length ? 'Sin resultados' : (S.loading ? 'Cargando cancionero…' : 'Aún no hay canciones')}</h3><p>${S.songs.length ? 'Prueba con otra palabra o categoría.' : (S.loading ? '' : 'Agrega la primera canción con su tono, letra y acordes.')}</p>${!S.songs.length && !S.loading && S.canWrite && S.mode === 'remote' && window.CANCIONERO ? `<p><button class="btn" type="button" id="seedBtn">Cargar el cancionero del campamento (${window.CANCIONERO.songs.length} canciones)</button></p>` : ''}</div>`;
}
function fmtDate(d) { if (!d) return ''; const [y, m, dd] = d.split('-').map(Number); if (!y) return ''; return new Date(y, m - 1, dd).toLocaleDateString('es-CO', {weekday:'long', day:'numeric', month:'long'}); }
function sortedSvcs() { return S.services.slice().sort((a, b) => (a.order ?? 1e9) - (b.order ?? 1e9) || (a.date || '9999').localeCompare(b.date || '9999') || (a.time || '').localeCompare(b.time || '') || a.name.localeCompare(b.name, 'es')); }
function moveSvc(id, dir) {
  const L = sortedSvcs(), i = L.findIndex(v => v.id === id), j = i + dir;
  if (i < 0 || j < 0 || j >= L.length) return;
  [L[i], L[j]] = [L[j], L[i]];
  L.forEach((v, k) => { if (v.order !== k + 1) { const n = clone(v); n.order = k + 1; putSvc(n); } });
}
function renderSvcs() {
  const list = sortedSvcs();
  if (S.svc && !S.services.some(v => v.id === S.svc)) S.svc = null;
  if (!S.svc && list.length && innerWidth > 860) S.svc = list[0].id;
  $('svcLayout').classList.toggle('detail', !!S.svc);
  $('svcList').innerHTML = list.length ? list.map((v, i) => `
    <div class="svcrow">
    <button class="svc" type="button" data-svc="${esc(v.id)}" aria-current="${S.svc === v.id}">
      <span class="disc">${i + 1}</span>
      <span><strong>${esc(v.name)}</strong><span>${esc([fmtDate(v.date), v.time].filter(Boolean).join(' · ') || 'Sin fecha')} · ${v.items.length} ${v.items.length === 1 ? 'canción' : 'canciones'}</span></span>
    </button>${S.canWrite && list.length > 1 ? `<span class="svcmv"><button class="ib" type="button" data-svup="${esc(v.id)}" aria-label="Subir ${esc(v.name)}" ${i ? '' : 'disabled'}>↑</button><button class="ib" type="button" data-svdown="${esc(v.id)}" aria-label="Bajar ${esc(v.name)}" ${i < list.length - 1 ? '' : 'disabled'}>↓</button></span>` : ''}
    </div>`).join('') : `<div class="empty"><h3>Sin cultos</h3><p>Crea un culto y agrega las canciones del cancionero.</p></div>`;
  const v = S.services.find(x => x.id === S.svc), P = $('svcPanel');
  if (!v) { P.innerHTML = `<div class="empty"><h3>Elige un culto</h3><p>O crea uno nuevo para programar sus canciones.</p></div>`; return; }
  const w = S.canWrite;
  P.innerHTML = `
    <button class="btn alt sm backbtn" type="button" data-act="back">← Todos los cultos</button>
    <h2 style="margin-top:8px">${esc(v.name)}</h2>
    <div class="sub">${v.date ? `<span>${esc(fmtDate(v.date))}</span>` : ''}${v.time ? `<span>${esc(v.time)}</span>` : ''}${v.leader ? `<span>Dirige: ${esc(v.leader)}</span>` : ''}${v.notes ? `<span>${esc(v.notes)}</span>` : ''}</div>
    <div class="actions">
      ${v.items.length ? `<button class="btn" type="button" data-act="present">▶ Modo presentación</button>` : ''}
      ${w ? `<button class="btn alt" type="button" data-act="add">+ Agregar canciones</button>` : ''}
      <button class="btn alt" type="button" data-act="copy">Copiar lista</button>
      ${w ? `<button class="btn alt" type="button" data-act="editsvc">Editar datos</button><button class="btn alt" type="button" data-act="dup">Duplicar</button>` : ''}
    </div>
    ${v.items.length ? `<ol class="set">${v.items.map((it, i) => {
      const s = songById(it.songId);
      if (!s) return `<li class="item"><span class="n">${i + 1}</span><div><span class="t">Canción eliminada</span></div><div class="ctl">${w ? `<button class="ib" type="button" data-rm="${i}" aria-label="Quitar">✕</button>` : ''}</div></li>`;
      const k = it.key || s.key;
      return `<li class="item" data-row="${i}">
        <span class="n">${i + 1}</span>
        <div><button class="t" type="button" data-play="${i}">${esc(s.title)}</button>
          <small class="c-${esc(s.category)}"><span class="dot"></span>${esc(CATS[s.category] || '')}${s.key ? ' · original ' + esc(s.key) : ''}</small></div>
        <div class="ctl">
          ${w ? `<label class="sr" for="k${i}">Tono para este culto</label><select id="k${i}" data-key="${i}">${['', ...KEYS].map(x => `<option value="${x}" ${x === (it.key || '') ? 'selected' : ''}>${x || (s.key ? 'Tono ' + esc(s.key) : 'Tono')}</option>`).join('')}</select>
          <button class="ib" type="button" data-up="${i}" aria-label="Subir" ${i ? '' : 'disabled'}>↑</button>
          <button class="ib" type="button" data-down="${i}" aria-label="Bajar" ${i < v.items.length - 1 ? '' : 'disabled'}>↓</button>
          <button class="ib" type="button" data-rm="${i}" aria-label="Quitar">✕</button>` : (k ? `<span class="keyb" style="position:static">${esc(k)}</span>` : '')}
        </div>
        ${w ? `<input class="note" data-note="${i}" value="${esc(it.note)}" placeholder="Nota: quién canta, repeticiones, entrada…" aria-label="Nota">` : (it.note ? `<small style="grid-column:2/4">${esc(it.note)}</small>` : '')}
      </li>`; }).join('')}</ol>` : `<div class="empty"><h3>Lista vacía</h3><p>Agrega canciones del cancionero a este culto.</p></div>`}
    ${w ? `<div class="foot"><button class="btn danger sm" type="button" data-act="delsvc">Eliminar culto</button></div>` : ''}`;
}
function render() {
  for (const t of document.querySelectorAll('.tab')) t.setAttribute('aria-selected', t.dataset.view === S.view);
  $('v-canciones').hidden = S.view !== 'canciones'; $('v-cultos').hidden = S.view !== 'cultos';
  for (const id of ['newSong', 'newSongTop', 'newSvc', 'expBtn', 'cpyBtn', 'impLbl']) $(id).hidden = !S.canWrite;
  renderSongs(); renderSvcs();
  if (modalKind === 'viewer') drawViewer();
  if (modalKind === 'picker') drawPicker();
}
function go(view) { S.view = view; try { history.replaceState(null, '', '#' + view); } catch (e) { location.hash = view; } render(); scrollTo({top: 0}); }

/* ---------- modal ---------- */
let modalKind = null, lastFocus = null;
function openModal(kind, html, wide) {
  modalKind = kind; lastFocus = document.activeElement;
  const sh = $('sheet'); sh.className = 'sheet' + (wide ? ' wide' : '') + (kind === 'viewer' ? ' viewer' : ''); sh.innerHTML = html;
  $('modal').classList.add('on'); document.body.style.overflow = 'hidden';
  const f = sh.querySelector('[autofocus]') || sh.querySelector('.x'); f && f.focus();
}
let backToViewer = false;
function reopenViewer() { backToViewer = false; openModal('viewer', '', true); drawViewer(); }
function closeModal() { if (backToViewer && modalKind === 'edit') return reopenViewer(); backToViewer = false; $('modal').classList.remove('on'); modalKind = null; document.body.style.overflow = ''; $('sheet').innerHTML = ''; lastFocus && lastFocus.focus && lastFocus.focus(); }
function confirmBox(msg, okText, fn) {
  openModal('confirm', `<div class="shead"><h2 id="mTitle" style="font-size:30px">¿Seguro?</h2><button class="x" type="button" data-close aria-label="Cerrar">×</button></div>
    <p>${esc(msg)}</p><div class="foot"><button class="btn alt" type="button" data-close>Cancelar</button><button class="btn" type="button" id="okBtn" autofocus>${esc(okText)}</button></div>`);
  $('okBtn').onclick = () => { closeModal(); fn(); };
}

/* editor de canción */
function editSong(id) {
  const fromViewer = modalKind === 'viewer'; backToViewer = fromViewer;
  const s = id ? clone(songById(id)) : {id: uid('s'), title:'', artist:'', category: S.cat !== 'todas' ? S.cat : 'adoracion', key:'', bpm:'', youtube:'', spotify:'', body:'', notes:''};
  openModal('edit', `
    <div class="shead"><h2 id="mTitle">${id ? 'Editar canción' : 'Nueva canción'}</h2><button class="x" type="button" data-close aria-label="Cerrar">×</button></div>
    <form class="form" id="songForm" novalidate>
      <label class="full">Título<input name="title" required value="${esc(s.title)}" autofocus></label>
      <label>Categoría<select name="category">${Object.entries(CATS).map(([k, l]) => `<option value="${k}" ${s.category === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      <label>Tono<input name="key" list="keylist" value="${esc(s.key)}" placeholder="Ej. G, Em, F - G"></label>
      <label>Autor o intérprete<input name="artist" value="${esc(s.artist)}"></label>
      <label>BPM<input name="bpm" inputmode="numeric" value="${esc(s.bpm)}" placeholder="Ej. 72"></label>
      <label>Link de YouTube<input name="youtube" type="url" inputmode="url" value="${esc(s.youtube)}" placeholder="https://youtube.com/…"></label>
      <label>Link de Spotify<input name="spotify" type="url" inputmode="url" value="${esc(s.spotify)}" placeholder="https://open.spotify.com/…"></label>
      <label class="full">Letra y acordes
        <span class="hint">Escribe los acordes en la línea de arriba de la letra, o dentro de la letra entre corchetes: [G]Grande es [D]Dios. Marca secciones con “Coro:”, “Verso 1:”, “Puente:”.</span>
        <textarea name="body" spellcheck="false">${esc(s.body)}</textarea></label>
      <label class="full">Notas para la banda<input name="notes" value="${esc(s.notes)}" placeholder="Ej. entra solo piano, coro x2 al final"></label>
    </form>
    <datalist id="keylist">${KEYS.map(k => `<option value="${k}">`).join('')}</datalist>
    <div class="foot">${id ? '<button class="btn danger" type="button" id="delSong">Eliminar</button>' : ''}<span class="sp"></span>
      <button class="btn alt" type="button" data-close>Cancelar</button><button class="btn" type="submit" form="songForm">Guardar canción</button></div>`, true);
  $('songForm').onsubmit = e => {
    e.preventDefault(); const f = new FormData(e.target);
    for (const k of ['title','category','key','artist','bpm','youtube','spotify','body','notes']) s[k] = String(f.get(k) || '').trim();
    s.body = String(f.get('body') || '').replace(/\s+$/, '');
    if (!s.title) { toast('Escribe el título de la canción'); e.target.title.focus(); return; }
    for (const k of ['youtube', 'spotify']) if (s[k] && !safe(s[k])) { toast('El link debe empezar por https://'); e.target[k].focus(); return; }
    putSong(s); toast('Canción guardada');
    if (fromViewer && V.list.some(x => x.songId === s.id)) return reopenViewer();
    backToViewer = false;
    const list = filtered().map(x => ({songId: x.id, key: ''}));
    let i = list.findIndex(x => x.songId === s.id); if (i < 0) { list.unshift({songId: s.id, key: ''}); i = 0; }
    openViewer(list, i);
  };
  if (id) $('delSong').onclick = () => confirmBox(`Se eliminará “${s.title}” del cancionero.`, 'Eliminar', () => { delSong(id); toast('Canción eliminada'); });
}

/* visor */
let V = {list: [], i: 0, n: 0, fs: 18, chords: false, svc: null};
try { const p = JSON.parse(localStorage.getItem(LS + '-view') || '{}'); if (p.fs) V.fs = p.fs; if (p.chords === true) V.chords = true; } catch (e) {}
function openViewer(list, i, svcId) { V.list = list; V.i = i; V.svc = svcId || null; setStart(); openModal('viewer', '', true); drawViewer(); }
function setStart() {
  const e = V.list[V.i], s = e && songById(e.songId);
  V.n = s && e.key ? semis(s.key, e.key) : 0;
}
function drawViewer() {
  const e = V.list[V.i], s = e && songById(e.songId), sh = $('sheet');
  if (!s) { closeModal(); return; }
  const flat = prefFlat(s.key || 'C', V.n);
  const key = trKey(s.key, V.n);
  const total = V.list.length;
  sh.innerHTML = `
    <div class="shead"><div>
      ${V.svc ? `<div class="hint" style="margin-bottom:4px">${esc((S.services.find(x => x.id === V.svc) || {}).name || '')} · ${V.i + 1} de ${total}</div>` : ''}
      <div class="vt"><h2 id="mTitle">${esc(s.title)}</h2>${key ? `<span class="vkey" title="Tono"><small>Tono</small>${esc(key)}</span>` : ''}</div>
      <div class="meta c-${esc(s.category)}" style="display:flex;gap:8px;align-items:center;color:var(--mute);font-size:14px;margin-top:6px;flex-wrap:wrap"><span class="dot"></span>${esc(CATS[s.category] || '')}${s.artist ? ' · ' + esc(s.artist) : ''}${s.bpm ? ' · ' + esc(s.bpm) + ' bpm' : ''}</div>
    </div><button class="x" type="button" data-close aria-label="Cerrar">×</button></div>
    <div class="vtop">
      <span class="tp" aria-label="Tamaño de letra"><button type="button" data-fs="-1" aria-label="Letra más pequeña">A−</button><button type="button" data-fs="1" aria-label="Letra más grande">A+</button></span>
      ${S.canWrite ? `<button class="btn alt sm" type="button" data-edit="${esc(s.id)}">Editar</button>` : ''}
      ${S.canWrite ? `<button class="btn alt sm" type="button" data-addto="${esc(s.id)}">+ A un culto</button>` : ''}
    </div>
    ${V.svc && total > 1 ? `<nav class="jump" aria-label="Canciones del culto">${V.list.map((it, j) => { const so = songById(it.songId); return so ? `<button type="button" class="jb" data-jump="${j}" aria-current="${j === V.i}"><span>${j + 1}</span>${esc(so.title)}</button>` : ''; }).join('')}</nav>` : ''}
    <div class="links" style="margin-bottom:12px">${linkBtns(s, true)}</div>
    <div class="vtabs" role="tablist" aria-label="Vista de la canción">
      <button type="button" role="tab" data-mode="letra" aria-selected="${!V.chords}">Letra</button>
      <button type="button" role="tab" data-mode="musicos" aria-selected="${V.chords}">Músicos<span class="lg"> · letra y acordes</span></button>
    </div>
    ${V.chords ? `<div class="mbar">
      <span class="tp" aria-label="Transponer"><button type="button" data-tp="-1" aria-label="Bajar medio tono">−</button><output aria-live="polite">${esc(key || '—')}</output><button type="button" data-tp="1" aria-label="Subir medio tono">+</button></span>
      ${V.n ? `<button class="btn alt sm" type="button" data-tp="0">Tono original ${esc(s.key)}</button>` : ''}
      ${hasChords(s.body) ? '' : '<span class="hint">Esta canción aún no tiene acordes. Agrégalos con “Editar”.</span>'}
    </div>` : ''}
    <pre class="lyr ${V.chords ? '' : 'nochords'}" style="--fs:${V.fs}px">${s.body ? renderBody(s.body, V.n, flat) : '<span style="color:var(--mute)">Esta canción aún no tiene letra.</span>'}</pre>
    ${s.notes || (e.note) ? `<div class="notes">${esc([e.note, s.notes].filter(Boolean).join('\n'))}</div>` : ''}
    ${total > 1 ? `<div class="vnav"><button class="btn alt" type="button" data-step="-1" ${V.i ? '' : 'disabled'}>← ${V.i ? esc((songById(V.list[V.i - 1].songId) || {}).title || 'Anterior') : 'Inicio'}</button><button class="btn" type="button" data-step="1" ${V.i < total - 1 ? '' : 'disabled'}>${V.i < total - 1 ? esc((songById(V.list[V.i + 1].songId) || {}).title || 'Siguiente') : 'Fin'} →</button></div>` : ''}`;
  centerJump();
  fitChords();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitChords);
}
function fitChords() {
  const pre = document.querySelector('#sheet pre.lyr'); if (!pre || pre.classList.contains('nochords')) return;
  const cs = getComputedStyle(pre), box = pre.getBoundingClientRect();
  const minX = box.left + parseFloat(cs.paddingLeft) - 2, maxX = box.right - parseFloat(cs.paddingRight) + 2;
  for (const b of pre.querySelectorAll('.ic b')) {
    b.style.left = '0px';
    const r = b.getBoundingClientRect();
    if (r.right > maxX) b.style.left = Math.max(minX - r.left, maxX - r.right) + 'px';
    else if (r.left < minX) b.style.left = (minX - r.left) + 'px';
  }
}
let fitT; addEventListener('resize', () => { clearTimeout(fitT); fitT = setTimeout(() => { if (modalKind === 'viewer') fitChords(); }, 120); });
function centerJump() { const a = document.querySelector('.jump [aria-current=true]'); if (a) { const n = a.parentElement; n.scrollLeft = a.offsetLeft - (n.clientWidth - a.offsetWidth) / 2; } }
function saveViewPrefs() { try { localStorage.setItem(LS + '-view', JSON.stringify({fs: V.fs, chords: V.chords})); } catch (e) {} }

/* agregar a culto desde el visor */
function addToSvc(songId) {
  if (!S.services.length) { toast('Primero crea un culto'); return; }
  openModal('addto', `<div class="shead"><h2 id="mTitle" style="font-size:30px">Agregar a un culto</h2><button class="x" type="button" data-close aria-label="Cerrar">×</button></div>
    <div class="pick">${sortedSvcs().map(v => `<button class="prow" type="button" data-into="${esc(v.id)}"><span class="disc" style="width:12px;height:12px;border-radius:50%;background:var(--wine)"></span><span><strong>${esc(v.name)}</strong><br><small style="color:var(--mute)">${v.items.length} canciones</small></span><span class="ok">${v.items.some(it => it.songId === songId) ? 'Ya está' : 'Agregar'}</span></button>`).join('')}</div>`);
  $('sheet').querySelectorAll('[data-into]').forEach(b => b.onclick = () => {
    const v = clone(S.services.find(x => x.id === b.dataset.into)); v.items.push({songId, key:'', note:''}); putSvc(v); closeModal(); toast('Agregada a ' + v.name);
  });
}

/* selector de canciones para un culto */
let P = {q: '', cat: 'todas'};
function openPicker() { P = {q: '', cat: 'todas'}; openModal('picker', '', true); drawPicker(true); }
function drawPicker(first) {
  const v = S.services.find(x => x.id === S.svc); if (!v) { closeModal(); return; }
  const sh = $('sheet');
  if (first || !sh.querySelector('#pq')) {
    sh.innerHTML = `<div class="shead"><div><h2 id="mTitle" style="font-size:32px">Agregar canciones</h2><div class="hint">${esc(v.name)} · toca para agregar o quitar</div></div><button class="x" type="button" data-close aria-label="Cerrar">×</button></div>
      <label class="search"><span class="sr">Buscar</span><input id="pq" type="search" placeholder="Buscar canción" autocomplete="off"></label>
      <div class="chips" id="pchips" style="margin:12px 0 0"></div><div class="pick" id="plist"></div>
      <div class="foot"><button class="btn" type="button" data-close>Listo</button></div>`;
    $('pq').oninput = e => { P.q = e.target.value; drawPicker(); };
  }
  $('pchips').innerHTML = [['todas', 'Todas'], ...Object.entries(CATS)].map(([k, l]) => `<button class="chip c-${k}" type="button" data-pcat="${k}" aria-pressed="${P.cat === k}">${k !== 'todas' ? '<span class="dot"></span>' : ''}${l}</button>`).join('');
  const q = norm(P.q.trim());
  const list = S.songs.filter(s => (P.cat === 'todas' || s.category === P.cat) && (!q || norm(s.title + ' ' + s.body).includes(q))).sort((a, b) => a.title.localeCompare(b.title, 'es'));
  $('plist').innerHTML = list.map(s => { const inn = v.items.some(it => it.songId === s.id); return `<button class="prow c-${esc(s.category)}" type="button" data-pick="${esc(s.id)}" aria-pressed="${inn}"><span class="dot"></span><span><strong>${esc(s.title)}</strong><br><small style="color:var(--mute)">${esc(CATS[s.category] || '')}</small></span><span>${s.key ? `<span class="k">${esc(s.key)}</span> ` : ''}<span class="ok">${inn ? '✓ En la lista' : '+'}</span></span></button>`; }).join('') || '<div class="empty">Sin resultados</div>';
}

/* editor de culto */
function editSvc(id) {
  const v = id ? clone(S.services.find(x => x.id === id)) : {id: uid('c'), name:'', date:'', time:'', leader:'', notes:'', order: Math.max(0, ...S.services.map(x => +x.order || 0)) + 1, items: []};
  openModal('svc', `<div class="shead"><h2 id="mTitle">${id ? 'Editar culto' : 'Nuevo culto'}</h2><button class="x" type="button" data-close aria-label="Cerrar">×</button></div>
    <form class="form" id="svcForm" novalidate>
      <label class="full">Nombre<input name="name" value="${esc(v.name)}" placeholder="Ej. Culto domingo mañana" autofocus></label>
      <label>Fecha<input name="date" type="date" value="${esc(v.date)}"></label>
      <label>Hora<input name="time" type="time" value="${esc(v.time)}"></label>
      <label>Dirige<input name="leader" value="${esc(v.leader)}" placeholder="Nombre de quien dirige"></label>
      <label>Notas<input name="notes" value="${esc(v.notes)}" placeholder="Lugar, tema, predicador…"></label>
    </form>
    <div class="foot"><button class="btn alt" type="button" data-close>Cancelar</button><button class="btn" type="submit" form="svcForm">Guardar culto</button></div>`);
  $('svcForm').onsubmit = e => {
    e.preventDefault(); const f = new FormData(e.target);
    for (const k of ['name','date','time','leader','notes']) v[k] = String(f.get(k) || '').trim();
    if (!v.name) { toast('Ponle un nombre al culto'); return; }
    putSvc(v); S.svc = v.id; closeModal(); if (S.view !== 'cultos') go('cultos'); toast('Culto guardado');
  };
}
function svcText(v) {
  const head = [v.name, fmtDate(v.date), v.time, v.leader && 'Dirige: ' + v.leader].filter(Boolean).join(' · ');
  return head + '\n\n' + v.items.map((it, i) => { const s = songById(it.songId); if (!s) return ''; return `${i + 1}. ${s.title}${(it.key || s.key) ? ' (' + (it.key || s.key) + ')' : ''}${it.note ? ' – ' + it.note : ''}${safe(s.youtube) ? '\n   ' + s.youtube : ''}`; }).filter(Boolean).join('\n');
}
async function copyText(t, okMsg) {
  try { await navigator.clipboard.writeText(t); toast(okMsg); }
  catch (e) { openModal('copy', `<div class="shead"><h2 id="mTitle" style="font-size:30px">Copia el texto</h2><button class="x" type="button" data-close aria-label="Cerrar">×</button></div><div class="form"><textarea class="full" readonly style="min-height:260px" id="cpt"></textarea></div>`); $('cpt').value = t; $('cpt').select(); }
}

/* ---------- eventos ---------- */
document.querySelector('.nav').onclick = e => { const t = e.target.closest('[data-view]'); if (t) go(t.dataset.view); };
$('newSong').onclick = $('newSongTop').onclick = () => editSong(null);
$('newSvc').onclick = () => editSvc(null);
$('q').oninput = e => { S.q = e.target.value; renderSongs(); };
$('chips').onclick = e => { const c = e.target.closest('[data-cat]'); if (c) { S.cat = c.dataset.cat; renderSongs(); } };
$('grid').onclick = e => { const o = e.target.closest('[data-open]'); if (o) { const list = filtered().map(s => ({songId: s.id, key: ''})); openViewer(list, list.findIndex(x => x.songId === o.dataset.open)); } };
$('svcList').onclick = e => {
  const m = e.target.closest('[data-svup],[data-svdown]');
  if (m) { moveSvc(m.dataset.svup || m.dataset.svdown, m.dataset.svup ? -1 : 1); return; }
  const b = e.target.closest('[data-svc]'); if (b) { S.svc = b.dataset.svc; renderSvcs(); if (innerWidth <= 860) scrollTo({top: $('v-cultos').offsetTop - 60}); } };
$('svcPanel').onclick = e => {
  const v0 = S.services.find(x => x.id === S.svc); if (!v0) return;
  const t = e.target.closest('button');
  if (!t) {
    const row = e.target.closest('[data-row]');
    if (row && !e.target.closest('select, input, label, .ctl')) { const L = v0.items.filter(it => songById(it.songId)); openViewer(L, L.indexOf(v0.items[+row.dataset.row]), v0.id); }
    return;
  }
  const d = t.dataset;
  if (d.play) return openViewer(v0.items.filter(it => songById(it.songId)), v0.items.filter(it => songById(it.songId)).indexOf(v0.items[+d.play]), v0.id);
  if (d.act === 'present') return openViewer(v0.items.filter(it => songById(it.songId)), 0, v0.id);
  if (d.act === 'back') { S.svc = null; return renderSvcs(); }
  if (d.act === 'add') return openPicker();
  if (d.act === 'copy') return copyText(svcText(v0), 'Lista copiada');
  if (d.act === 'editsvc') return editSvc(v0.id);
  if (d.act === 'dup') { const n = clone(v0); n.id = uid('c'); n.name = v0.name + ' (copia)'; n.order = Math.max(0, ...S.services.map(x => +x.order || 0)) + 1; putSvc(n); S.svc = n.id; renderSvcs(); return toast('Culto duplicado'); }
  if (d.act === 'delsvc') return confirmBox(`Se eliminará “${v0.name}” y su lista. Las canciones siguen en el cancionero.`, 'Eliminar culto', () => { delSvc(v0.id); toast('Culto eliminado'); });
  const v = clone(v0);
  if (d.up) { const i = +d.up; [v.items[i - 1], v.items[i]] = [v.items[i], v.items[i - 1]]; putSvc(v); }
  else if (d.down) { const i = +d.down; [v.items[i + 1], v.items[i]] = [v.items[i], v.items[i + 1]]; putSvc(v); }
  else if (d.rm) { v.items.splice(+d.rm, 1); putSvc(v); }
};
$('svcPanel').onchange = e => {
  const v = S.services.find(x => x.id === S.svc); if (!v) return; const t = e.target;
  if (t.dataset.key !== undefined) { const n = clone(v); n.items[+t.dataset.key].key = t.value; putSvc(n); }
  if (t.dataset.note !== undefined) { const n = clone(v); n.items[+t.dataset.note].note = t.value.trim(); putSvc(n); }
};
$('modal').onclick = e => {
  if (e.target === $('modal') || e.target.closest('[data-close]')) return closeModal();
  const t = e.target.closest('button'); if (!t) return; const d = t.dataset;
  if (modalKind === 'viewer') {
    if (d.tp !== undefined) { V.n = d.tp === '0' ? 0 : ((V.n + +d.tp + 18) % 12) - 6; if (V.n === -6 && +d.tp > 0) V.n = 6; drawViewer(); }
    else if (d.fs) { V.fs = Math.max(13, Math.min(34, V.fs + 2 * d.fs)); saveViewPrefs(); drawViewer(); }
    else if (d.mode) { V.chords = d.mode === 'musicos'; saveViewPrefs(); drawViewer(); }
    else if (d.jump !== undefined) { V.i = +d.jump; setStart(); drawViewer(); $('modal').scrollTo({top: 0}); }
    else if (d.step) { V.i = Math.max(0, Math.min(V.list.length - 1, V.i + +d.step)); setStart(); drawViewer(); $('modal').scrollTo({top: 0}); }
    else if (d.edit) editSong(d.edit);
    else if (d.addto) addToSvc(d.addto);
  } else if (modalKind === 'picker') {
    if (d.pcat) { P.cat = d.pcat; drawPicker(); }
    else if (d.pick) {
      const v = clone(S.services.find(x => x.id === S.svc)); const i = v.items.findIndex(it => it.songId === d.pick);
      if (i >= 0) v.items.splice(i, 1); else v.items.push({songId: d.pick, key: '', note: ''});
      putSvc(v);
    }
  }
};
document.addEventListener('keydown', e => {
  if (!modalKind) return;
  if (e.key === 'Escape') closeModal();
  if (modalKind === 'viewer' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
    if (e.key === 'ArrowRight' && V.i < V.list.length - 1) { V.i++; setStart(); drawViewer(); }
    if (e.key === 'ArrowLeft' && V.i > 0) { V.i--; setStart(); drawViewer(); }
  }
});
let tx = null;
$('modal').addEventListener('touchstart', e => { if (modalKind === 'viewer') tx = [e.touches[0].clientX, e.touches[0].clientY]; }, {passive: true});
$('modal').addEventListener('touchend', e => {
  if (!tx || modalKind !== 'viewer') return; const dx = e.changedTouches[0].clientX - tx[0], dy = e.changedTouches[0].clientY - tx[1]; tx = null;
  if (Math.abs(dx) > 80 && Math.abs(dx) > 2 * Math.abs(dy)) { const ni = V.i + (dx < 0 ? 1 : -1); if (ni >= 0 && ni < V.list.length) { V.i = ni; setStart(); drawViewer(); } }
});
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h === 'canciones' || h === 'cultos') { S.view = h; render(); } });

/* respaldo */
const backup = () => JSON.stringify({app: 'alabanza-beraca', version: 1, exportedAt: new Date().toISOString(), songs: S.songs, services: S.services}, null, 1);
$('expBtn').onclick = () => {
  try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([backup()], {type: 'application/json'})); a.download = 'respaldo-alabanza-beraca.json'; document.body.appendChild(a); a.click(); a.remove(); toast('Respaldo descargado'); }
  catch (e) { copyText(backup(), 'Respaldo copiado'); }
};
$('cpyBtn').onclick = () => copyText(backup(), 'Respaldo copiado al portapapeles');
$('impFile').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  let d; try { d = JSON.parse(await f.text()); } catch (er) { return toast('Ese archivo no es un respaldo válido'); }
  if (!d || !Array.isArray(d.songs)) return toast('Ese archivo no es un respaldo válido');
  if (!S.canWrite) return toast('No tienes permiso para editar');
  confirmBox(`Se agregarán o actualizarán ${d.songs.length} canciones y ${(d.services || []).length} cultos.`, 'Importar', () => {
    const clean = s => ({id: String(s.id || uid('s')).replace(/[^\w.~:@+-]/g, '').slice(0, 60) || uid('s'), title: String(s.title || 'Sin título'), artist: String(s.artist || ''), category: CATS[s.category] ? s.category : 'adoracion', key: String(s.key || ''), bpm: String(s.bpm || ''), youtube: safe(s.youtube), spotify: safe(s.spotify), body: String(s.body || ''), notes: String(s.notes || ''), updatedAt: Date.now()});
    for (const s of d.songs) putSong(clean(s));
    for (const v of d.services || []) putSvc({id: String(v.id || uid('c')).replace(/[^\w.~:@+-]/g, '').slice(0, 60) || uid('c'), name: String(v.name || 'Culto'), date: String(v.date || ''), time: String(v.time || ''), leader: String(v.leader || ''), notes: String(v.notes || ''), order: +v.order || 0, items: (v.items || []).map(it => ({songId: String(it.songId || ''), key: String(it.key || ''), note: String(it.note || '')}))});
    toast('Respaldo importado');
  });
};

/* ---------- arranque ---------- */
{ const h = location.hash.slice(1); if (h === 'cultos') S.view = 'cultos'; }
loadLocal(); render();

/* conexión con la base de datos en línea (js/firebase.js llama a Beraca.connect) */
function updateAuth() {
  const b = $('authBtn'); if (!b) return;
  b.hidden = S.mode !== 'remote';
  b.textContent = S.user ? 'Salir' : 'Entrar para editar';
  b.title = S.user ? S.user.email : '';
  const eb = $('edBtn'); if (eb) eb.hidden = !(S.user && S.user.admin);
  const who = $('who'); if (who) { who.hidden = !S.user; who.textContent = S.user ? (S.user.editor ? 'Editando como ' : 'Solo lectura: ') + S.user.email : ''; }
}
function editorsModal(list) {
  let L = list.slice();
  const draw = () => {
    $('edList').innerHTML = L.length ? L.map((c, i) => `<div class="prow" style="grid-template-columns:minmax(0,1fr) auto"><span>${esc(c)}</span><button class="ib" type="button" data-edrm="${i}" aria-label="Quitar">✕</button></div>`).join('') : '<div class="empty" style="padding:20px">Aún no hay editores. Tú (administradora) siempre puedes editar.</div>';
  };
  openModal('editores', `<div class="shead"><div><h2 id="mTitle" style="font-size:32px">Editores</h2><div class="hint">Correos de Google que pueden agregar y cambiar canciones y cultos. Todos los demás solo pueden ver.</div></div><button class="x" type="button" data-close aria-label="Cerrar">×</button></div>
    <form class="form" id="edForm" style="grid-template-columns:minmax(0,1fr) auto;align-items:end" novalidate><label>Agregar correo<input name="c" type="email" inputmode="email" placeholder="nombre@gmail.com" autofocus></label><button class="btn" type="submit">Agregar</button></form>
    <div class="pick" id="edList"></div>
    <div class="foot"><button class="btn alt" type="button" data-close>Cancelar</button><button class="btn" type="button" id="edSave">Guardar editores</button></div>`);
  draw();
  $('edForm').onsubmit = e => { e.preventDefault(); const c = String(e.target.c.value || '').trim().toLowerCase(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c)) return toast('Escribe un correo válido'); if (!L.includes(c)) L.push(c); e.target.c.value = ''; draw(); };
  $('edList').onclick = e => { const b = e.target.closest('[data-edrm]'); if (b) { L.splice(+b.dataset.edrm, 1); draw(); } };
  $('edSave').onclick = async () => { try { await S.remote.setEditors(L); closeModal(); toast('Editores guardados'); } catch (e) { toast('No se pudieron guardar los editores'); } };
}
$('edBtn').onclick = async () => { try { editorsModal(await S.remote.getEditors()); } catch (e) { toast('No se pudo leer la lista de editores'); } };
$('authBtn').onclick = () => { if (!S.remote) return; S.user ? S.remote.signOut() : S.remote.signIn().catch(e => toast('No se pudo iniciar sesión')); };
$('grid').addEventListener('click', e => {
  if (!e.target.closest('#seedBtn')) return;
  confirmBox('Se cargarán las canciones y los cultos del Cancionero Beraca 2026.', 'Cargar', () => {
    for (const s of window.CANCIONERO.songs) putSong(clone(s));
    for (const v of window.CANCIONERO.services) putSvc(clone(v));
    toast('Cancionero cargado');
  });
});
window.Beraca = {
  connect(ad) {
    S.remote = ad; S.mode = 'remote'; S.canWrite = false; S.loading = true; S.songs = []; S.services = [];
    setStatus('Conectando…'); updateAuth(); render();
    const got = {songs: false, services: false};
    const timer = setTimeout(() => { S.loading = false; setStatus(S.songs.length ? 'Sin conexión: mostrando la última copia' : 'Sin conexión'); render(); }, 10000);
    const sub = col => ad.subscribe(col, (docs, fromCache) => {
      S[col] = docs.map(x => col === 'services' ? Object.assign({name: 'Culto', items: []}, x) : Object.assign({title: '', body: '', key: '', category: 'adoracion'}, x));
      if (!fromCache) { got[col] = true; if (got.songs && got.services) { clearTimeout(timer); S.loading = false; setStatus('Sincronizado en línea', true); } }
      else if (S[col].length) S.loading = false;
      render();
    }, () => { clearTimeout(timer); S.loading = false; setStatus('No se pudo conectar con el cancionero'); render(); });
    sub('songs'); sub('services');
  },
  setUser(u) { S.user = u || null; S.canWrite = !!(u && u.editor); updateAuth(); render(); if (u && !u.editor) toast('Tu correo no está autorizado para editar'); }
};
}
