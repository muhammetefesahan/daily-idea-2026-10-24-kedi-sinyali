// Kedi Sinyali: ekran ve düğmeler
import { GROUPS, assess, safeTime, formatSure, cleanState, exportBackup, importBackup, SAMPLE } from './core.mjs';

const $ = id => document.getElementById(id);
const STORE = 'kedi-sinyali-v1';
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let secim = {};
let data = { kediler: ['Pamuk'], kayitlar: [] };
let cat = 'Pamuk';
let timer = { on: false, start: 0, sn: 0, id: 0, uyarildi: false };

function save() { try { localStorage.setItem(STORE, JSON.stringify({ ...data, cat })); } catch { /* gizli sekme */ } }
function load() {
  try {
    const d = JSON.parse(localStorage.getItem(STORE));
    if (!d) return false;
    data = cleanState(d); cat = data.kediler.includes(d.cat) ? d.cat : data.kediler[0];
    return true;
  } catch { return false; }
}

/* ---------- işaretler ---------- */
function renderGroups() {
  $('groups').innerHTML = GROUPS.map(g => `<div class="group"><h4>${g.ad}</h4><div class="chips">${g.secenek.map(o => {
    const on = secim[g.id] === o.id;
    const tone = o.puan > 0 ? 'bad' : o.puan < 0 ? 'good' : '';
    return `<button type="button" class="chip ${on ? 'on ' + tone : ''}" data-g="${g.id}" data-o="${o.id}" aria-pressed="${on}">${o.ad}</button>`;
  }).join('')}</div></div>`).join('');
}

function renderResult() {
  const r = assess(secim);
  $('result').className = 'result ' + (r.secilen ? r.seviye : '');
  $('rName').textContent = r.secilen ? r.ad : 'Seçim bekliyor';
  $('rAdvice').textContent = r.secilen ? r.tavsiye : 'Soldaki işaretlerden gördüklerimi seçiyorum.';
  const pos = Math.max(0, Math.min(1, (r.toplam + 3) / 13));
  $('rMeter').style.left = `${(pos * 100).toFixed(1)}%`;
  $('rWarn').innerHTML = r.uyarilar.map(u => `<li>${esc(u.ad)} <span>(${esc(u.grup)})</span></li>`).join('');
  $('rNotes').textContent = r.notlar.join(' ');
}

$('groups').addEventListener('click', e => {
  const b = e.target.closest('.chip'); if (!b) return;
  secim[b.dataset.g] = secim[b.dataset.g] === b.dataset.o ? undefined : b.dataset.o;
  renderGroups(); renderResult();
});
$('bClearSig').onclick = () => { secim = {}; renderGroups(); renderResult(); };

/* ---------- sevme sayacı ---------- */
function currentSafe() { return safeTime(data.kayitlar, cat); }

function renderCats() {
  $('sCat').innerHTML = data.kediler.map(k => `<option${k === cat ? ' selected' : ''}>${esc(k)}</option>`).join('');
}

function renderTimer() {
  const s = currentSafe();
  $('tTime').textContent = formatSure(timer.sn);
  const bar = $('tBar');
  bar.className = '';
  $('tTime').classList.remove('over');
  if (s.oneri) {
    const ratio = timer.sn / s.oneri;
    bar.style.width = `${Math.min(100, ratio * 100)}%`;
    if (ratio >= 1) { bar.classList.add('over'); $('tTime').classList.add('over'); }
    else if (ratio >= 0.75) bar.classList.add('near');
  } else bar.style.width = '0%';
  $('tSafe').textContent = s.oneri && timer.on && timer.sn >= s.oneri ? `Süre doldu! ${cat} için şimdi bırakıyorum.` : s.neden;
}

function renderLog() {
  const list = data.kayitlar.filter(k => k.kedi === cat).slice(-6).reverse();
  $('log').innerHTML = list.length ? list.map(k => `<li><span>${esc(k.tarih)}</span><span>${formatSure(k.saniye)}</span>
    <span class="${k.sonuc === 'rahat' ? 'ok' : 'no'}">${k.sonuc === 'rahat' ? 'Rahattı' : 'Gerildi'}</span></li>`).join('')
    : `<li class="empty">${esc(cat)} için henüz kayıt yok.</li>`;
}

function tick() {
  timer.sn = (performance.now() - timer.start) / 1000;
  const s = currentSafe();
  if (s.oneri && timer.sn >= s.oneri && !timer.uyarildi) {
    timer.uyarildi = true;
    if (navigator.vibrate) navigator.vibrate(200);
  }
  renderTimer();
}

$('bTimer').onclick = () => {
  if (!timer.on) {
    timer = { on: true, start: performance.now(), sn: 0, id: setInterval(tick, 200), uyarildi: false };
    $('bTimer').textContent = '⏹ Sevmeyi bıraktım'; $('bTimer').classList.add('on');
    $('ask').hidden = true;
  } else {
    clearInterval(timer.id); tick(); timer.on = false;
    $('bTimer').textContent = '▶ Sevmeye başladım'; $('bTimer').classList.remove('on');
    if (timer.sn >= 1) $('ask').hidden = false;
  }
  renderTimer();
};

function record(sonuc) {
  data.kayitlar.push({ kedi: cat, saniye: Math.round(timer.sn), sonuc, tarih: new Date().toISOString().slice(0, 10) });
  data = cleanState(data);
  $('ask').hidden = true; timer.sn = 0;
  save(); renderTimer(); renderLog(); toast('Kaydettim');
}
$('bRelaxed').onclick = () => record('rahat');
$('bTense').onclick = () => record('gerildi');
$('bSkip').onclick = () => { $('ask').hidden = true; timer.sn = 0; renderTimer(); };

$('sCat').onchange = e => { cat = e.target.value; save(); renderTimer(); renderLog(); };
$('bAddCat').onclick = () => {
  const ad = $('iCat').value.trim(); if (!ad) return;
  if (!data.kediler.includes(ad)) data.kediler.push(ad);
  data = cleanState(data); cat = ad; $('iCat').value = '';
  save(); renderCats(); renderTimer(); renderLog();
};

$('bSample').onclick = () => {
  if (data.kayitlar.length && !confirm('Örnek, şu anki kayıtlarımın yerine geçsin mi?')) return;
  data = cleanState(structuredClone(SAMPLE)); cat = 'Pamuk';
  secim = { kulak: 'yan', kuyruk: 'cirpma', goz: 'buyuk' };
  save(); renderAll(); toast('Örnek kondu (kayıtlar uydurma)');
};
$('bExport').onclick = () => {
  const blob = new Blob([exportBackup(data)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = 'kedi-sinyali-yedek.json'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
$('iImport').addEventListener('change', async e => {
  const f = e.target.files[0]; if (!f) return;
  try {
    const d = importBackup(await f.text());
    if (data.kayitlar.length && !confirm('Yedek, şu anki kayıtlarımın yerine geçsin mi?')) return;
    data = d; cat = data.kediler[0]; save(); renderAll(); toast('Yedek yüklendi');
  } catch (err) { toast(err.message); }
  e.target.value = '';
});

function toast(text) {
  const t = $('toast'); t.textContent = text; t.classList.add('show');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => t.classList.remove('show'), 1800);
}

function renderAll() { renderGroups(); renderResult(); renderCats(); renderTimer(); renderLog(); }
if (!load()) { data = cleanState(structuredClone(SAMPLE)); cat = 'Pamuk'; secim = { kulak: 'yan', kuyruk: 'cirpma', goz: 'buyuk' }; }
renderAll();
