# Performans paneli

Panel artık tahmini tema etkisi, sabit Lighthouse/SEO puanları veya örnek geçmiş üretmez.

## Kullanım

1. Yönetim panelinde **Performans & Core Web Vitals** bölümünü açın.
2. Bu sitedeki bir sayfa yolunu ve masaüstü/tablet veya mobil görünümü seçin.
3. **Ölçümü Başlat** düğmesine basın. Sayfa görünür bir test iframe'inde yüklenir.
4. INP için test sayfasında tıklama/klavye etkileşimi yapın. Ölçüm 20 saniye sonunda veya **Bitir** ile sona erer.
5. Ham sonuçları JSON olarak indirebilir, son 20 testi SQLite geçmişinde görebilirsiniz.

## Kaynak ve sınırlar

- `web-vitals`: LCP, CLS, INP, FCP ve TTFB. Desteklenmeyen veya henüz oluşmayan metrikler boş kalır; örneğin etkileşim yoksa INP verilmez.
- Navigation/Resource Timing: yükleme olayları, kaynak süreleri, aktarım ve gövde boyutları. Başlıklar dahil aktarım ile gövde boyutu ayrıdır. İzin verilmeyen dış kaynakların boyutu **bilinmiyor** olarak gösterilir. Sıfır bayt aktarım önbellek kullanımını ifade edebilir; eksik veri sıfır indirme olarak sunulmaz.
- DOM: başlık, meta açıklama, canonical, viewport, H1 ve görsel kontrolleri. Bunlar kapsamlı bir SEO/erişilebilirlik denetimi değildir.
- Ölçüm, gerçek kullanıcı alan verisi (CrUX), bağımsız Lighthouse testi veya 4G/CPU yavaşlatma değildir. Mobil seçimi yalnızca iframe boyutunu değiştirir. Tarayıcı önbelleği ve üst yönetim panelinin CPU kullanımı sonuçları etkiler. iframe ölçümleri üst düzey gezinme ile birebir aynı kabul edilmemelidir.
- LCP/CLS/INP sınırlı test oturumunun geçici gözlemleridir. Eşik değerlendirmeleri tek oturum değerlerini sınıflandırır; site genelinin Core Web Vitals geçme durumunu belirlemez.
- Panel sunucu sıkıştırması, CSS temizleme veya görsel dönüşümü uygulamaz. Sıkıştırma algoritmasını Resource Timing ile doğruladığını iddia etmez.
- iframe içinde form submit olayları ve başka sayfaya bağlantılar engellenir. Ağdaki mevcut salt-okuma sayfa istekleri normal olarak çalışır.
- Kolektör normal ziyaretçilerde başlatılmaz. Yalnızca aynı origin içindeki, oturuma özgü token taşıyan test iframe'inde çalışır. Mesajlar origin, pencere kaynağı, token, yol ve veri şeması ile doğrulanır.
- Geçmiş anahtarı: `wxm_performance_history_v1`. Veri sunucudaki SQLite veritabanında saklanır; kayıt hatası kullanıcıya gösterilir.

## Kontroller

```sh
npm run test:performance
npm run test:homepage
npx tsc --noEmit
npm run build
```

İsteğe bağlı tarayıcı entegrasyon testi `playwright-core` ve `@sparticuz/chromium` kurulumu ile çalışır (üretim bağımlılığı değildir):

```sh
BROWSER_TOOLS_DIR=/path/to/browser-tools TEST_BASE_URL=http://localhost:3001 TEST_ADMIN_USERNAME=test_admin TEST_ADMIN_PASSWORD_FILE=/private/test-password node tests/performance.browser.cjs
```

Chromium'un işletim sistemi kitaplıkları ve isteğe bağlı `BROWSER_EXECUTABLE` yolu test ortamında sağlanmalıdır. Test dış servis isteklerini engeller; bu nedenle ürettiği zamanlamalar üretim performansına ilişkin bir referans değildir. Akış, viewport, gerçek dosya boyutları, INP/eksik INP, otomatik bitirme, form engeli, JSON indirme ve geçmiş davranışı doğrulanır.

Tarayıcı testi ayrı bir SQLite test dosyasında, önceden oluşturulmuş gerçek yönetici hesabı ile çalıştırılır. Ayrıntılar: [SQLite geçiş rehberi](sqlite-migration.md).
