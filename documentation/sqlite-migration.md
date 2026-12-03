# SQLite veri katmanı ve geçiş

## Çalıştırma

Node.js **22.13 veya üzeri** gerekir. Node 22'de `node:sqlite` deneysel özellik uyarısı verebilir; kullanılan çalışma ortamında bağlantı, yeniden başlatma ve yedekleme test edilmiştir.

```sh
npm install
# İsteğe bağlı: .env içinde SQLITE_PATH=/kalici/disk/eximera.sqlite
npm run admin:create
npm run build
npm start
```

`admin:create` kullanıcı adı ve parolayı terminalde ister. Parola en az 12 karakter olmalıdır; düz metin olarak kaydedilmez. İlk kurulum otomasyonu için `WXM_ADMIN_USERNAME` ve `WXM_ADMIN_PASSWORD` ortam değişkenleri de kullanılabilir. Bu değişkenler yalnızca hiç kullanıcı yokken ilk hesabı oluşturur; mevcut hesapların parolasını değiştirmez. Ortak/hazır yönetici parolası veya tarayıcıda doğrulanan test girişi yoktur.

Varsayılan dosya **`data/eximera.sqlite`**. Sunucu bu dizine yazabilmelidir. Üretimde kalıcı disk/volume kullanın. Uygulamayı yalnızca statik HTML veya PHP hosting olarak yüklemek yeterli değildir: aynı origin altında Node.js API çalışmalıdır. `npm run preview`, üretim Node sunucusunu başlatır; önceden derleme gerekir.

## Kapsam

- Site sayfaları, SEO verileri, header/footer, tema konfigürasyonları, ikonlar, medya kayıtları, form tanımları ve başvurular.
- Blog yazıları, kategoriler, etiketler, yorumlar, eklenti/tema simülatörünün kayıtlı ayarları.
- Performans ölçüm geçmişi ve panel yapılandırması.
- Kahve RFQ, numune, iletişim ve danışman özeti kayıtları.
- API modüllerinin kalıcı ürün/teklif/hizmet kayıtları ile denetim/güvenlik olayları.
- Yönetici hesapları ve sunucu oturumları.
- Ziyaretçiye özel dil ve görünüm tercihleri.

SQLite şemasında `app_state` (sürümlü içerik/ayar JSON kümeleri ve tercihler), `records` (modül ve sahip kimliğiyle kayıtlar), `users`, `sessions`, `schema_migrations` tabloları bulunur. Her blog yazısı için ayrı ilişkisel tabloya dönüşüm yapılmamıştır; mevcut içerik modelleri JSON olarak SQLite içinde saklanır. MySQL sürücüsü, uzaktan MySQL bağlantı/SQL konsolu ve eski PHP/MySQL kurulum sihirbazı kaldırılmıştır. `/php/api.php` mevcut okuyucular için **Node/SQLite uyumluluk adresi** olarak kalır; ayrı PHP motoru veya JSON deposu değildir.

`src/panels/*/database.config.ts` artık hayali MySQL havuzu bildirmez. Bu modüller tek SQLite dosyasında isim alanları ve kayıt sahibi üzerinden ayrılır; fiziksel olarak ayrı veritabanları oldukları iddia edilmez.

## Tarayıcı davranışı

Uygulama, React başlamadan önce `/api/storage/bootstrap` üzerinden veriyi alır. Render sırasında okunan `databaseState` yalnızca RAM önbelleğidir; kalıcı veri kaynağı değildir. Değişiklikler kısa bir birleştirme aralığı ardından `/api/storage/state` üzerinden SQLite'a transaction ile yazılır. Panel genelinde kayıt durumu ve hata uyarısı vardır. Ağ/veritabanı hatasında localStorage veya başka çevrimdışı depoya geçilmez.

Aynı origin için HttpOnly çerezler yalnızca oturum tokenı ve rastgele ziyaretçi kimliği taşır; içerik/ayar verileri çerezlerde saklanmaz. Dil/tema tercihleri ziyaretçinin SQLite kapsamındadır; bir ziyaretçinin seçimi herkesi değiştirmez. Yönetim verileri ortak sunucu verisidir ve farklı tarayıcılardan görülebilir.

Her kayıt kümesinin `revision` değeri vardır. Eski sürümle yazma **409** döndürür; güncel veri sessizce ezilmez. Kullanıcı hata uyarısındaki yeniden yükleme seçeneğini kullanarak değişiklikleri gözden geçirmelidir. Kaydedilmemiş değişikliklerle sayfadan çıkışta tarayıcı uyarısı etkinleştirilir. 10 saniyelik/fokus yenilemeleri, sürmekte olan veya yeni tamamlanmış yerel değişiklikleri geri alamaz.

## Eski veriyi taşıma

1. Sunucudaki `data/blog_store.json` mevcutsa, **ilk SQLite başlatmasında** blog verisi aktarılır. Sonraki başlatmalar SQLite'daki düzenlemeleri boş listeler dahil korur.
2. `data/coffee_store.json` mevcutsa bir kez aktarılır. Kaynak JSON dosyaları otomatik silinmez; yedek olarak korunur. Normal kayıtlar artık bu dosyalara yazılmaz.
3. Kullanıcının tarayıcısındaki eski veriye sunucu doğrudan erişemez. Aynı tarayıcı/origin ile yönetici girişi yapın; **Veritabanı Yönetimi → Uygulama Verilerini Dışa Aktar** ile yedek alın, sonra **Eski Tarayıcı Verilerini Aktar** düğmesine basın.
4. Ayarların sunucudaki karşılıkları değişir; başvuru/günlük/yorum/geçmiş dizileri kimliğe göre birleştirilir. Başarılı sunucu kaydından sonra yalnızca aktarılan eski tarayıcı anahtarları temizlenir. Hata halinde eski kaynak korunur. Veritabanı parolası içerebilen eski `wxm_db_*` bağlantı ayarları içe aktarılmaz.

**Normal çalışma sırasında tarayıcı deposuna erişilmez.** Kaynak koddaki tek localStorage okuması, açık yönetici talebiyle çalışan `legacyStorageMigration.ts` içindedir. Sunucuda erişimimiz olmayan eski tarayıcı veya harici MySQL verileri otomatik taşındı diye kabul edilmemelidir. Bu geçiş önizleme/checkout içinde uygulanır; ayrı üretim sunucusuna dağıtım yapılmış değildir.

## Yedekleme ve güvenlik

```sh
npm run db:backup
# veya
npm run db:backup -- /guvenli/yedekler/eximera.sqlite
```

Komut SQLite backup API'sini kullanır ve WAL açıkken tutarlı yedek oluşturur. Canlı `.sqlite` dosyasını tek başına kopyalamak, WAL içindeki son yazmaları kaçırabilir. Geri yüklemede uygulamayı durdurun; hedefi tutarlı yedek kopyasına ayarlayıp yeniden başlatın. Eski WAL/SHM yan dosyalarını başka bir veritabanı kopyasıyla karıştırmayın. Yedeği ayrı bir dizinde açıp doğrulamak önerilir.

Paneldeki JSON dışa aktarımı yalnızca uygulama veri kümeleri ve modül kayıtları içindir; kullanıcı/oturum tablolarını içeren tam dosya yedeği değildir. Yedekler başvuru ve kişisel veri içerir: erişimi kısıtlayın, TLS kullanın, şifreli harici yedek ve saklama politikası belirleyin. SQLite dosyası bu uygulamada disk üzerinde şifrelenmez. Veritabanı, WAL/SHM ve yedek dosyaları Git'e ve çalışma alanı kod dışa aktarımına dahil edilmez.

Yönetici yazmaları gerçek SQLite oturumu gerektirir. Oturum tokenlarının yalnızca hash'i veritabanında tutulur. Public bootstrap taslak yazı, başvuru, günlük, eklenti ayarı veya yorum e-postasını vermez. Public form ve blog etkileşimleri sınırlı, doğrulanan uç noktalardır; ziyaretçi genel içerik dizilerini değiştiremez. Form kaydı tamamlanmadan başarı durumu gösterilmez. SQLite tek kalıcı diske bağlıdır; çok replikalı dağıtım/paylaşımsız ephemeral filesystem için uygun mimari değildir.

## Testler

```sh
npm run test:database
npm run test:homepage
npm run test:performance
npx tsc --noEmit
npm run build
```

HTTP entegrasyon testi için **ayrı bir test SQLite dosyası** ile sunucu başlatın. `TEST_BASE_URL`, `TEST_ADMIN_USERNAME`, `TEST_ADMIN_PASSWORD_FILE` tanımlayarak:

```sh
node --import tsx --test tests/database-api.test.ts
```

İsteğe bağlı Chromium/Playwright testleri için `BROWSER_TOOLS_DIR`, gerekli Chromium kitaplıkları ve aynı test hesabı değişkenleri sağlanmalıdır:

```sh
node tests/sqlite.browser.cjs
node tests/performance.browser.cjs
```

Testler normal tarayıcı depolarına erişimi kapatarak sayfa/panel açılmasını, iki tarayıcı arasında ortak veriyi, gerçek SQLite performans geçmişini, API izinlerini ve kayıt kalıcılığını doğrular. Test verileri gerçek üretim dosyasına yazılmamalıdır.

## İsteğe bağlı geçici yönetici ve otomatik giriş

Yalnızca kontrollü test/önizleme ortamında:

```sh
npm run admin:temporary
# Sunucuyu yeniden başlatın.
```

Komut `gecici_admin` isimli gerçek SQLite yöneticisi, rastgele parola ve **24 saatlik hesap süresi** oluşturur. Kullanıcı adı zaten varsa parolayı değiştirmek yerine hata verir; gerekirse komuta farklı bir kullanıcı adı verin. Parola terminalde bir kez gösterilir; otomatik giriş için sunucudaki Git dışı `.env` dosyasında da tutulur (0600 dosya izni). Parola kaynak koduna, istemci paketine veya metadata cevabına eklenmez. `.env` kaybolursa otomatik giriş kapalı kalır; normal hesap da SQLite'daki süresinin sonunda kapanır.

Giriş ekranındaki **Geçici Hesapla Otomatik Giriş** düğmesi kullanıcı tıklamasıyla gerçek parola doğrulama ve HttpOnly SQLite oturumu oluşturma akışını çalıştırır. Sayfa açılınca kendiliğinden yönetici yetkisi vermez. Ancak **bu düğmeye erişen herkes yönetici olarak girebilir**; üretimde açık bırakmayın. Normal başlangıçta özellik kapalıdır.

Kapatmak için `.env` içinde `WXM_TEMP_LOGIN_ENABLED=false` yapıp sunucuyu yeniden başlatın. Bu işlem otomatik giriş düğmesini/uç noktasını kapatır; var olan geçici hesap/oturumlar en geç hesabın 24 saatlik süresinde sona erer. Süre dolunca manuel parola ile giriş ve önceden açılan oturumlar da reddedilir. Kalıcı erişim gerekiyorsa süresi dolmadan farklı kullanıcı adıyla `npm run admin:create` komutunu kullanın.
