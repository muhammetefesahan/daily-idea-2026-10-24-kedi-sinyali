# Kedi Sinyali

![Benim çalışan Kedi Sinyali ekranım: işaretler, sonuç ve sevme sayacı](ekran.jpg)

![Benim Kedi Sinyali ekranım telefonda](ekran-telefon.jpg)

Aklıma bu geldi: Bugün yıllardır uysal olan kedisinin birden saldırdığını anlatan birini okudum. Ben de kedimi severken bazen birden ısırıldım. Ama kediler genelde birden saldırmaz; önce kuyruk çırpar, kulak geri yatar, göz bebekleri büyür. Ben bu işaretleri kaçırıyorum. Ben bu aracı bunun için yaptım. Kedimin o anki halini işaretliyorum, araç bana "rahat", "dikkat", "dur, dokunma" ya da "uzaklaş" diyor. Bir de sevme sayacı var: kedim kaç saniye sonra geriliyor, onu öğrenip bana güvenli bir süre öneriyor. Bu iki resim, benim çalıştırdığım uygulamanın gerçek ekranları.

**Önemli:** Bu bir veteriner aracı değil, benim gözlem defterim. Uysal bir kedi birden saldırgan olduysa ağrısı olabilir; önce veterinere gitmek gerekir.

## Ben nasıl kullanıyorum?

1. Ben `index.html` dosyasına çift tıklıyorum; sayfa tarayıcıda açılıyor, sunucu gerekmiyor.
2. Ben solda altı satıra bakıyorum: kulaklar, kuyruk, gözler, gövde, sırt ve baş, ses. Her satırda gördüğümü seçiyorum. Emin değilsem boş bırakıyorum. Seçiliye tekrar dokununca kalkıyor.
3. Ben sağda sonucu görüyorum: **Rahat**, **Dikkat**, **Dur, dokunma** ya da **Uzaklaş**. Altında ne yapmam gerektiği ve beni uyaran işaretler yazıyor. Renkli çubuk da kedimin ne kadar gergin olduğunu gösteriyor.
4. Ben kedimi sevmeye başlarken **Sevmeye başladım** diyorum. Bıraktığımda tekrar basıyorum. Sonra "Rahattı" ya da "Gerildi" seçiyorum.
5. Ben yeterince kayıt yapınca araç bana "Ben 30 sn'de bırakıyorum" gibi bir süre öneriyor. Sayaç bu süreye yaklaşınca çubuk sarı, geçince turuncu oluyor. Telefonda kısa bir titreşim de oluyor.
6. Ben birden fazla kedi ekleyebiliyorum. Her kedinin kayıtları ayrı.
7. Ben "Yedeğimi indir" ile kayıtlarımı JSON dosyasında saklıyorum. "Yedeğimi yükle" ile geri getiriyorum.

Ben "Örnek koy" ile hemen deneyebiliyorum. **Örnekteki kediler ve kayıtlar uydurma.** Örnekte Pamuk 3 denemede genelde **45 saniye** sonra geriliyor. Araç bana **30 saniyede** bırakmamı söylüyor.

## Ben içeride ne yaptım?

- **Tek dosya:** `index.html` her şeyin içine gömülü olduğu tek bir dosya, çift tıklayınca açılsın diye (tarayıcılar dosyadan açılan sayfada ayrı JavaScript modül dosyasını yüklemiyor). Sayfanın iskeleti `sayfa.html`'de, stiller `style.css`'te, kod `core.mjs` ve `app.mjs`'te; `node yap.mjs` bunları birleştirip `index.html`'i üretiyor. Kaynaklardan birini değiştirirsem `node yap.mjs`'i yeniden çalıştırıyorum.
Ben her işarete bir puan verdim. Rahat işaretler eksi, gergin işaretler artı puan aldı. Örneğin yavaşça göz kırpmak **-2**, kulakların geriye yatması **+3**, tıslamak **+5**. Puanları topladım:

- 0 ve altı: **Rahat**
- 1 ile 3 arası: **Dikkat**
- 4 ile 6 arası: **Dur, dokunma**
- 7 ve üstü: **Uzaklaş**

Bazı işaretler tek başına yeter. Kedim tıslıyorsa, kuyruğu kabarmışsa ya da sırtı kamburlaşmışsa, başka rahat işaretler olsa bile sonuç **Uzaklaş** oluyor. Mırlama her zaman mutluluk değildir; gergin bir işaretle birlikteyse araç bana bunu not olarak hatırlatıyor.

Sevme sayacında kedimin gerildiği süreleri sıraladım ve ortadaki değeri (ortanca) aldım. Bunun **%75'ini** 5 saniyenin katına aşağı yuvarladım. Böylece kedim gerilmeden önce bırakıyorum. Sadece bir kez gerildiyse araç "daha çok kayıt gerekiyor" diyor.

Ben `core.mjs` içinde bu hesapları, `app.mjs` içinde ekranı tuttum. Hiçbir şey sunucuya gitmiyor. Ben hesap ya da API anahtarı kullanmıyorum. Kayıtlarım sadece bu tarayıcıda duruyor.

## Ben neyi sınadım?

Ben `node test.mjs` komutunu çalıştırdım. **33 kontrol** geçti. Yavaş göz kırpma, dik kuyruk ve mırlama **Rahat** çıktı. Sadece sırt seğirmesi **Dikkat** çıktı. Yana açılmış kulak ve büyümüş göz bebekleri **Dur, dokunma** çıktı. Geriye yatık kulak, çırpan kuyruk ve büyük göz bebekleri **8 puanla Uzaklaş** çıktı. Tek başına tıslama ve kabarmış kuyruk da **Uzaklaş** verdi. Örnekte Pamuk için öneri **30 saniye** oldu. Bozuk kayıtlar temizlendi, yedeği indirip yükleyince aynı veri geldi.

Ben uygulamayı tarayıcıda da açtım. Örnekte sonuç **Uzaklaş** idi. Kuyruk seçimini kaldırınca **Dur, dokunma**, sonra gözleri "yavaşça kırpıyor" yapınca **Rahat** oldu. Sevme sayacını başlatıp 3 saniye sonra durdurdum, "Rahattı" dedim; kayıt listenin en üstüne geldi ve sayfayı yenileyince de duruyordu. "Tekir" adında yeni bir kedi ekledim; onun için "henüz kayıt yok" yazdı. Telefon boyutunda kartlar alt alta dizildi, sayfa yana taşmadı.

Benim sınırlarım var. Puanlar benim seçtiğim basit değerler; bilimsel bir ölçek değil. Her kedi farklıdır. Araç kediyi görmüyor; ne seçersem ona bakıyor. Ağrı, hastalık ya da korku gibi nedenleri ayırt edemez. İleride hangi işaretin en çok önce geldiğini kayıtlardan bulmak isterim.

## Ben bu işaretleri nereden öğrendim?

Ben [Cornell Feline Health Center'ın saldırganlık sayfasında](https://vet.cornell.edu/departments-centers-and-institutes/cornell-feline-health-center/health-information/feline-health-topics/feline-behavior-problems-aggression) sevme sırasında gelen saldırganlığın en önemli işaretlerinin büyüyen göz bebekleri, çırpan kuyruk ve geriye yatan kulaklar olduğunu okudum. [Toronto Humane Society'nin notunda](https://www.torontohumanesociety.com/wp-content/uploads/2023/11/Petting-Induced-Aggression.pdf) sırt derisinin seğirmesi ve elime bakması da yazıyordu; işaretlerin her kedide farklı olduğunu da söylüyordu. [Hawaiian Humane Society](https://hawaiianhumane.org/wp-content/uploads/2020/07/Feline-Behavior-Resources-Petting-Induced-Aggression.pdf) başını hızla ele çevirmeyi ekliyor ve ani saldırganlığın ağrıdan olabileceğini, önce veterinere gidilmesi gerektiğini yazıyor. Benim puanlarım bu yazıların aynısı değil; ben onları basit bir tabloya çevirdim.

## Ben bugünün kaynaklarına nasıl baktım?

Ben 24 Ekim 2026 saat 22.01 Türkiye vaktinde [GitHub Trending günlük listesine](https://github.com/trending?since=daily) baktım. Gördüğüm 10 repo arasında [cloudflare/security-audit-skill](https://github.com/cloudflare/security-audit-skill) için "bugün 2.271 yıldız" yazıyordu. Listede küçük, iki ayaklı bir ördek robotu olan [pollen-robotics/microduck](https://github.com/pollen-robotics/microduck) da vardı. Bu, bütün GitHub'ın kesin birincisi olduğu anlamına gelmez. Ben onların kodunu kopyalamadım.

Ben aynı anda [Trends24 dünya listesinde](https://trends24.in/) `Chelsea` sözcüğünü ilk sırada gördüm. Bu liste üçüncü taraf bir anlık görünümdür; bütün günün kesin en çok konuşulan konusu demem.

Ben [Reddit r/popular Top/Today listesinde](https://www.reddit.com/r/popular/top/?t=day) ilk sırada r/MadeMeSmile'daki [kör arkadaşını önce besleten köpek](https://www.reddit.com/r/MadeMeSmile/comments/1xdpq7z/true_friendship_he_politely_pushes_his_owners/) gönderisini gördüm. Sekizinci sırada r/interestingasfuck'ta [yıllardır uysal olan kedisinin saldırdığı kadın](https://www.reddit.com/r/interestingasfuck/comments/1xdo1wf/a_women_was_attacked_by_her_pet_cat_whod_been/) gönderisi vardı. Benim fikrim buradan çıktı. O olayın nedenini bilmiyorum; ben sadece işaretleri erken fark etmeyi kolaylaştırmak istedim. Bu tek görünüm, bütün Reddit'in en çok konuşulan konusunu kanıtlamaz.

Ben bu projeyi MIT lisansı ile paylaşıyorum.
