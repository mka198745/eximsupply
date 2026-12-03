# EXIMERA — SQLite sürümü

Uygulamanın kalıcı veri kaynağı sunucu tarafındaki SQLite veritabanıdır. Aktif çalışma sırasında localStorage/sessionStorage kullanılmaz.

**Gereksinim:** Node.js 22.13+ ve yazılabilir kalıcı disk.

```sh
npm install
npm run admin:create
npm run build
npm start
```

Varsayılan dosya `data/eximera.sqlite`; `SQLITE_PATH` ile değiştirilebilir. Yönetici hesabı terminalden oluşturulur; hazır/demo parola yoktur. Eski tarayıcı verileri giriş yaptıktan sonra **Veritabanı Yönetimi → Eski Tarayıcı Verilerini Aktar** üzerinden taşınır. Mevcut sunucu JSON verileri ilk başlangıçta aktarılır.

Tam kurulum, kapsam, güvenlik, yedekleme ve geçiş ayrıntıları: [SQLite geçiş rehberi](documentation/sqlite-migration.md).

---

## Önceki proje bilgileri

<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/c65714d5-ae46-42d1-8255-792a3eeff17b

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`
