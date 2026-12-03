#!/usr/bin/env bash
#
# EXIMERA NEXUS — Package Builder
# Creates installable ZIP files for the theme and all plugins,
# plus a complete distributable package.
#
# Usage:  bash build-package.sh
# Output: dist-wordpress/ containing all ZIPs + demo + docs
#
# @version 2.0.0

set -euo pipefail

DIST="dist-wordpress"
echo "🚀 Building EXIMERA NEXUS WordPress package..."

# Clean & prepare
rm -rf "$DIST"
mkdir -p "$DIST/plugins"

# ── 1. Theme ZIP ──────────────────────────────────────────────
echo "📦 Packaging theme: eximera-nexus..."
zip -r -q "$DIST/eximera-nexus.zip" eximera-nexus \
    -x "*.DS_Store" -x "*/node_modules/*"

# ── 2. Plugin ZIPs ────────────────────────────────────────────
for plugin in eximera-core eximera-leads eximera-careers eximera-chat; do
    if [ -d "plugins/$plugin" ]; then
        echo "🔌 Packaging plugin: $plugin..."
        (cd plugins && zip -r -q "../$DIST/plugins/$plugin.zip" "$plugin" -x "*.DS_Store")
    fi
done

# ── 3. Demo Content ───────────────────────────────────────────
echo "📄 Copying demo content..."
mkdir -p "$DIST/demo-content"
cp demo-content/*.xml "$DIST/demo-content/" 2>/dev/null || true

# ── 4. Documentation ──────────────────────────────────────────
echo "📚 Copying documentation..."
mkdir -p "$DIST/documentation"
cp documentation/*.md "$DIST/documentation/" 2>/dev/null || true
cp PACKAGE-README.md "$DIST/README.md" 2>/dev/null || true

# ── 5. Final bundle ZIP ───────────────────────────────────────
echo "🎁 Creating final bundle..."
(cd "$DIST" && zip -r -q "../eximera-nexus-complete-package.zip" .)

echo ""
echo "✅ DONE! Package built successfully."
echo ""
echo "📂 Output:"
echo "   $DIST/eximera-nexus.zip              → WordPress Theme"
echo "   $DIST/plugins/eximera-core.zip       → Core Plugin"
echo "   $DIST/plugins/eximera-leads.zip      → Leads Plugin"
echo "   $DIST/plugins/eximera-careers.zip    → Careers Plugin"
echo "   $DIST/plugins/eximera-chat.zip       → Chat Plugin"
echo "   $DIST/demo-content/*.xml             → Demo Import Files"
echo "   $DIST/documentation/                 → Docs"
echo "   eximera-nexus-complete-package.zip   → Everything bundled"
echo ""
echo "🌐 Install: Upload theme → activate plugins → import demo XML"
