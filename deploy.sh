#!/bin/bash
# ═════════════════════════════════════════════════════════════════════
# EXIMERA Supply Chain — Canlıya Deployment Script
# GitHub'tan çek → bağımlılık kurulumu → build → veritabanı migration → başlat
#
# Kullanım:
#   1) Bu script'i sunucuya kopyalayın
#   2) Env dosyasını oluşturun: cp .env.example .env
#   3) .env içinde MySQL/SQLite ayarlarını yapın
#   4) Chmod: chmod +x deploy.sh
#   5) Çalıştırın: ./deploy.sh
# ═════════════════════════════════════════════════════════════════════

set -e

# ── 1. GİRİŞ BİLGİLERİ (iensa buraya düzenleyin) ───────────────────
REPO_URL="https://github.com/mka198745/eximsupply.git"
BRANCH="arena/d1fc1bc2-eximsupply"
APP_DIR="$(cd "$(dirname "$0")" && pwd)"

# ── 2. GİT KONTROLÜ & CHECKOUT ─────────────────────────────────────
cd "$APP_DIR"

if [ -d ".git" ]; then
  echo ">>> Mevcut repo güncelleniyor..."
  git fetch origin
  git checkout "$BRANCH"
  git reset --hard "origin/$BRANCH"
else
  echo ">>> GitHub'tan repo çekiliyor: $REPO_URL ($BRANCH)"
  git clone --branch "$BRANCH" --single-branch "$REPO_URL" "$APP_DIR"
  cd "$APP_DIR"
fi

# ── 3. ENV DOSYASI ─────────────────────────────────────────────────
if [ ! -f ".env" ]; then
  echo ">>> .env dosyası yok — .env.example kopyalanıyor."
  cp .env.example .env
  echo ">>> Lütfen .env dosyasını düzenleyin ve tekrar çalıştırın: nano .env"
  exit 1
fi

# ── 4. BAĞLILIKLARIN KURULUMU ─────────────────────────────────────
echo ">>> Node.js sürüm kontrolü..."
NODE_MAJOR=$(node -p "process.versions.node.split('.')[0]")
if [ "$NODE_MAJOR" -lt 22 ]; then
  echo "ERROR: Node.js 22+ gerektirir (mevcut: $(node --version))"
  exit 1
fi

echo ">>> Bağımlılıklar kuruluyor (npm ci)..."
if [ -f package-lock.json ]; then
  npm ci
else
  npm install
fi

# ── 5. BUILD ───────────────────────────────────────────────────────
echo ">>> Next.js production build oluşturuluyor..."
npm run build

# ── 6. VERİTABANI MIGRATION (MySQL seçilmişse) ─────────────────────
DB_ENGINE=$(grep -E '^DB_ENGINE=' .env | cut -d'=' -f2 | tr -d ' ')
if [ "$DB_ENGINE" = "mysql" ]; then
  echo ">>> MySQL migration script'i çalıştırlıyor..."
  npm run migrate:mysql
else
  echo ">>> SQLite modu — migration gerekmiyor."
fi

# ── 7. VERİTABANI YÖNETİMİ ─────────────────────────────────────────
# Admin hesabı yoksa oluştur (interaktif değil, env veya default)
if [ -n "$WXM_ADMIN_USERNAME" ] && [ -n "$WXM_ADMIN_PASSWORD" ]; then
  echo ">>> Admin hesabı oluşturuluyor: $WXM_ADMIN_USERNAME"
  npm run admin:create || true
fi

# ── 8. BAŞLAT ───────────────────────────────────────────────────────
echo ">>> Sistem başlatılıyor (production)..."
echo ">>> Kullanıcı adı: http://localhost:${PORT:-3000}"
exec npm run start
