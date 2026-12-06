import assert from 'node:assert/strict';
import { GROUPS, assess, findOption, median, safeTime, formatSure, cleanState, exportBackup, importBackup, SAMPLE } from './core.mjs';

let checks = 0;
const ok = fn => { fn(); checks++; };

// 1. İşaret listesi
ok(() => assert.equal(GROUPS.length, 6));
ok(() => assert.equal(findOption('kulak', 'geri').puan, 3));
ok(() => assert.equal(findOption('kulak', 'yok'), null));

// 2. Seviyeler
ok(() => assert.equal(assess({}).secilen, 0));
ok(() => assert.equal(assess({ kuyruk: 'dik', goz: 'kirpma', ses: 'mirlama' }).seviye, 'rahat'));
ok(() => assert.equal(assess({ deri: 'segirme' }).seviye, 'dikkat'));
ok(() => assert.equal(assess({ kulak: 'yan', goz: 'buyuk' }).seviye, 'dur'));
ok(() => assert.equal(assess({ kulak: 'geri', kuyruk: 'cirpma', goz: 'buyuk' }).seviye, 'uzaklas'));
ok(() => assert.equal(assess({ kulak: 'geri', kuyruk: 'cirpma', goz: 'buyuk' }).toplam, 8));

// 3. Tek başına güçlü işaret yeter: tıslama ya da kabarmış kuyruk
ok(() => assert.equal(assess({ ses: 'hirlama' }).seviye, 'uzaklas'));
ok(() => assert.equal(assess({ kuyruk: 'kabarik', goz: 'kirpma' }).seviye, 'uzaklas'));

// 4. Rahat işaretler kötü işareti silmiyor ama azaltıyor; mırlama notu çıkıyor
const mix = assess({ deri: 'segirme', ses: 'mirlama' });
ok(() => assert.equal(mix.seviye, 'dikkat'));
ok(() => assert.ok(mix.notlar.some(n => n.includes('Mırlama'))));

// 5. Uyarılar en güçlüden zayıfa sıralı
const w = assess({ goz: 'buyuk', kulak: 'geri', deri: 'segirme' }).uyarilar;
ok(() => assert.equal(w[0].puan, 3));
ok(() => assert.equal(w.length, 3));

// 6. Ortanca
ok(() => assert.equal(median([40, 50, 45]), 45));
ok(() => assert.equal(median([10, 20]), 15));
ok(() => assert.equal(median([]), null));

// 7. Güvenli sevme süresi
const pam = safeTime(SAMPLE.kayitlar, 'Pamuk');
ok(() => assert.equal(pam.oneri, 30));               // 45 × 0,75 = 33,75 → 30
ok(() => assert.match(pam.neden, /3 denemede genelde 45 sn/));
ok(() => assert.equal(safeTime(SAMPLE.kayitlar, 'Duman').oneri, null));
ok(() => assert.match(safeTime(SAMPLE.kayitlar, 'Duman').neden, /90 sn rahat/));
ok(() => assert.equal(safeTime([{ kedi: 'X', saniye: 20, sonuc: 'gerildi' }], 'X').oneri, 15));
ok(() => assert.equal(safeTime([{ kedi: 'X', saniye: 4, sonuc: 'gerildi' }], 'X').oneri, 5));
ok(() => assert.equal(safeTime([], 'Yok').guven, 'yok'));

// 8. Süre yazımı
ok(() => assert.equal(formatSure(45), '45 sn'));
ok(() => assert.equal(formatSure(75), '1 dk 15 sn'));

// 9. Temizleme ve yedek
const c = cleanState({ kediler: ['A', 'A', ' ', 'B'], kayitlar: [{ kedi: 'A', saniye: 10, sonuc: 'rahat' }, { kedi: 'Z', saniye: 10, sonuc: 'rahat' }, { kedi: 'B', saniye: 0, sonuc: 'gerildi' }, { kedi: 'B', saniye: 5, sonuc: 'kızdı' }] });
ok(() => assert.deepEqual(c.kediler, ['A', 'B']));
ok(() => assert.equal(c.kayitlar.length, 1));
ok(() => assert.deepEqual(cleanState({}).kediler, ['Pamuk']));
const back = importBackup(exportBackup(SAMPLE));
ok(() => assert.deepEqual(back, cleanState(SAMPLE)));
ok(() => assert.throws(() => importBackup('miyav'), /JSON değil/));
ok(() => assert.throws(() => importBackup('{}'), /kedi listesi yok/));

console.log(`${checks} kontrol geçti.`);

// index.html tek dosya ve kaynaklarla güncel mi (çift tıklayınca çalışsın diye)
{
  const { uret } = await import('./yap.mjs');
  const { readFileSync } = await import('node:fs');
  const h = readFileSync(new URL('index.html', import.meta.url), 'utf8');
  if (h !== await uret()) throw new Error('index.html eski: node yap.mjs çalıştır');
  if (/<script[^>]+src=/.test(h) || /href="style\.css"/.test(h)) throw new Error('index.html ayrı dosya yüklüyor');
  console.log('index.html tek dosya ve güncel.');
}
