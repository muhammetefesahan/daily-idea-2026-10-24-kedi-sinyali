// Kedi Sinyali: ekrana dokunmayan hesaplar (test.mjs bunları sınar)
// Puanlar benim seçtiğim basit değerler; veteriner görüşü değil.

export const GROUPS = [
  { id: 'kulak', ad: 'Kulaklar', secenek: [
    { id: 'dik', ad: 'Dik, öne bakıyor', puan: 0 },
    { id: 'yan', ad: 'Yanlara açılmış (uçak kulak)', puan: 2 },
    { id: 'geri', ad: 'Başa yapışık, geriye yatık', puan: 3 }
  ] },
  { id: 'kuyruk', ad: 'Kuyruk', secenek: [
    { id: 'dik', ad: 'Dik, ucu kıvrık', puan: -1 },
    { id: 'sakin', ad: 'Sakin, aşağıda', puan: 0 },
    { id: 'cirpma', ad: 'Hızlı çırpıyor, yere vuruyor', puan: 3 },
    { id: 'kabarik', ad: 'Kabarmış', puan: 4 }
  ] },
  { id: 'goz', ad: 'Gözler', secenek: [
    { id: 'kirpma', ad: 'Yavaşça kırpıyor', puan: -2 },
    { id: 'normal', ad: 'Normal', puan: 0 },
    { id: 'buyuk', ad: 'Göz bebekleri büyümüş', puan: 2 },
    { id: 'sabit', ad: 'Elime sabit bakıyor', puan: 2 }
  ] },
  { id: 'govde', ad: 'Gövde', secenek: [
    { id: 'gevsek', ad: 'Gevşek uzanmış', puan: -1 },
    { id: 'donmus', ad: 'Birden kaskatı durdu', puan: 2 },
    { id: 'kambur', ad: 'Sırtı kambur, yan duruyor', puan: 4 }
  ] },
  { id: 'deri', ad: 'Sırt ve baş', secenek: [
    { id: 'normal', ad: 'Normal', puan: 0 },
    { id: 'segirme', ad: 'Sırt derisi seğiriyor', puan: 2 },
    { id: 'donus', ad: 'Başını hızla elime çeviriyor', puan: 3 }
  ] },
  { id: 'ses', ad: 'Ses', secenek: [
    { id: 'mirlama', ad: 'Mırlıyor', puan: -1 },
    { id: 'sessiz', ad: 'Sessiz', puan: 0 },
    { id: 'hirlama', ad: 'Hırlıyor ya da tıslıyor', puan: 5 }
  ] }
];

export const LEVELS = {
  rahat: { ad: 'Rahat', tavsiye: 'Kedim rahat görünüyor. Yine de kısa ve hafif seviyorum; baş ve yanaklar en güvenli yer.' },
  dikkat: { ad: 'Dikkat', tavsiye: 'İlk işaretler var. Elimi yavaşça çekiyorum ve sevmeye ara veriyorum.' },
  dur: { ad: 'Dur, dokunma', tavsiye: 'Kedim gerildi. Hemen dokunmayı bırakıyorum, hızlı hareket etmiyorum.' },
  uzaklas: { ad: 'Uzaklaş', tavsiye: 'Kedim kendini savunmaya hazır. Sakince uzaklaşıyor, ona alan bırakıyorum. Bakmıyor, bağırmıyorum.' }
};

const ORDER = ['rahat', 'dikkat', 'dur', 'uzaklas'];

export function findOption(groupId, optionId) {
  const g = GROUPS.find(x => x.id === groupId);
  return g ? g.secenek.find(o => o.id === optionId) || null : null;
}

// secim: { kulak: 'geri', kuyruk: 'cirpma', ... } (boş bırakılan grup sayılmaz)
export function assess(secim = {}) {
  const used = [];
  let toplam = 0;
  for (const g of GROUPS) {
    const o = findOption(g.id, secim[g.id]);
    if (!o) continue;
    toplam += o.puan;
    used.push({ grup: g.ad, ad: o.ad, puan: o.puan });
  }
  let seviye = toplam <= 0 ? 'rahat' : toplam <= 3 ? 'dikkat' : toplam <= 6 ? 'dur' : 'uzaklas';
  // Tek başına çok güçlü bir işaret varsa seviye en az "uzaklaş" olur
  const strongest = Math.max(-9, ...used.map(u => u.puan));
  if (strongest >= 4 && ORDER.indexOf(seviye) < ORDER.indexOf('uzaklas')) seviye = 'uzaklas';
  const uyarilar = used.filter(u => u.puan > 0).sort((a, b) => b.puan - a.puan);
  const notlar = [];
  if (secim.ses === 'mirlama' && uyarilar.length) notlar.push('Mırlama her zaman mutluluk değildir; diğer işaretlerle birlikte bakıyorum.');
  if (!used.length) notlar.push('Henüz hiçbir işaret seçmedim.');
  return { toplam, seviye, ad: LEVELS[seviye].ad, tavsiye: LEVELS[seviye].tavsiye, uyarilar, notlar, secilen: used.length };
}

/* ---------- sevme sayacı ---------- */

export function median(list) {
  const a = [...list].sort((x, y) => x - y);
  if (!a.length) return null;
  const m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
}

// Bir kedinin kayıtlarından güvenli sevme süresini önerir
export function safeTime(kayitlar, kedi) {
  const list = kayitlar.filter(k => k.kedi === kedi && k.saniye > 0);
  const gerildi = list.filter(k => k.sonuc === 'gerildi').map(k => k.saniye);
  const rahat = list.filter(k => k.sonuc === 'rahat').map(k => k.saniye);
  if (gerildi.length >= 2) {
    const m = median(gerildi);
    const oneri = Math.max(5, Math.floor((m * 0.75) / 5) * 5);
    return { oneri, neden: `${gerildi.length} denemede genelde ${Math.round(m)} sn sonra gerildi. Ben ${oneri} sn'de bırakıyorum.`, guven: gerildi.length >= 4 ? 'iyi' : 'az' };
  }
  if (gerildi.length === 1) {
    const oneri = Math.max(5, Math.floor((gerildi[0] * 0.75) / 5) * 5);
    return { oneri, neden: `Sadece 1 kez gerildi (${gerildi[0]} sn). Daha çok kayıt gerekiyor; şimdilik ${oneri} sn.`, guven: 'az' };
  }
  if (rahat.length) {
    const en = Math.max(...rahat);
    return { oneri: null, neden: `Hiç gerilmedi. En uzun ${en} sn rahat kaldı.`, guven: 'az' };
  }
  return { oneri: null, neden: 'Bu kedi için henüz kayıt yok.', guven: 'yok' };
}

export function formatSure(sn) {
  const s = Math.max(0, Math.round(sn));
  return s >= 60 ? `${Math.floor(s / 60)} dk ${s % 60} sn` : `${s} sn`;
}

export function cleanState(d) {
  const kediler = Array.isArray(d?.kediler) ? [...new Set(d.kediler.map(k => String(k).trim()).filter(Boolean))].slice(0, 12) : [];
  const kayitlar = Array.isArray(d?.kayitlar) ? d.kayitlar
    .filter(k => kediler.includes(k.kedi) && Number(k.saniye) > 0 && ['rahat', 'gerildi'].includes(k.sonuc))
    .map(k => ({ kedi: k.kedi, saniye: Math.round(Number(k.saniye)), sonuc: k.sonuc, tarih: String(k.tarih || '') })) : [];
  return { kediler: kediler.length ? kediler : ['Pamuk'], kayitlar };
}

export function exportBackup(state) { return JSON.stringify({ surum: 1, ...cleanState(state) }, null, 2); }
export function importBackup(text) {
  let d;
  try { d = JSON.parse(text); } catch { throw new Error('Bu dosya JSON değil.'); }
  if (!d || !Array.isArray(d.kediler)) throw new Error('Yedekte kedi listesi yok.');
  return cleanState(d);
}

// Örnek kayıtlar uydurmadır
export const SAMPLE = {
  kediler: ['Pamuk', 'Duman'],
  kayitlar: [
    { kedi: 'Pamuk', saniye: 40, sonuc: 'gerildi', tarih: '2026-10-20' },
    { kedi: 'Pamuk', saniye: 30, sonuc: 'rahat', tarih: '2026-10-21' },
    { kedi: 'Pamuk', saniye: 50, sonuc: 'gerildi', tarih: '2026-10-22' },
    { kedi: 'Pamuk', saniye: 45, sonuc: 'gerildi', tarih: '2026-10-23' },
    { kedi: 'Duman', saniye: 90, sonuc: 'rahat', tarih: '2026-10-22' }
  ]
};
