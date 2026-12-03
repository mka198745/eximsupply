# AR-004 — Theme Architecture

> **Version:** 1.0.0  
> **Scope:** Frontend Architecture

---

## 1. Theme Technology Stack

| Technology | Purpose | Version |
|------------|---------|---------|
| WordPress Block Theme | Templates, theme.json | 6.5+ |
| Vite | Build tooling, HMR | 5.x |
| React | Interactive components | 18.x |
| TypeScript | Type safety | 5.x |
| Tailwind CSS | Utility-first CSS | 3.x |
| Alpine.js | Lightweight interactivity (optional) | 3.x |

## 2. Theme Directory Structure

```
eximera/
├── style.css                     # Theme header (name, description, version)
├── theme.json                    # Global styles + block settings
├── functions.php                 # Bootstrap (thin — delegates to inc/)
├── index.php                     # Fallback template
├── screenshot.png                # Theme preview (1200x900)
│
├── inc/                          # PHP includes
│   ├── setup.php                 # Theme setup: menus, supports, image sizes
│   ├── assets.php                # Script/style enqueue with Vite manifest
│   ├── security.php              # Remove WP version, disable XML-RPC
│   ├── block-editor.php          # Editor styles, block patterns, allowed blocks
│   ├── navigation.php            # Menu walkers, mega menu logic
│   ├── template-helpers.php      # Template tag functions
│   └── integrations/             # Third-party integration glue
│       ├── acf.php
│       └── yoast-seo.php
│
├── src/                          # Frontend source (Vite)
│   ├── js/
│   │   ├── app.ts                # Entry point
│   │   ├── components/           # React components
│   │   │   ├── Header.tsx
│   │   │   ├── Footer.tsx
│   │   │   ├── Navigation.tsx
│   │   │   ├── HeroBanner.tsx
│   │   │   ├── ServiceCard.tsx
│   │   │   ├── ContactForm.tsx
│   │   │   └── LanguageSwitcher.tsx
│   │   ├── hooks/                # Custom React hooks
│   │   │   ├── useFetch.ts
│   │   │   ├── useTranslation.ts
│   │   │   └── useScrollAnimation.ts
│   │   └── utils/                # Utility functions
│   │       ├── api.ts
│   │       └── cn.ts             # clsx/twMerge helper
│   │
│   └── css/
│       ├── tailwind.css          # Tailwind directives + custom layers
│       ├── base/                 # Base styles
│       │   ├── typography.css
│       │   └── reset.css
│       └── blocks/               # Block-specific styles
│           └── core-overrides.css
│
├── templates/                    # Block templates (FSE)
│   ├── index.html                # Blog index
│   ├── home.html                 # Front page
│   ├── page.html                 # Default page
│   ├── page-about.html           # About page
│   ├── page-services.html        # Services overview
│   ├── single.html               # Single post
│   ├── single-service.html       # Single service
│   ├── archive.html              # Archive
│   ├── search.html               # Search results
│   └── 404.html                  # Not found
│
├── parts/                        # Template parts (FSE)
│   ├── header.html
│   ├── footer.html
│   ├── sidebar.html
│   └── mega-menu.html
│
├── patterns/                     # Block patterns
│   ├── hero-banner.php
│   ├── services-grid.php
│   ├── testimonials.php
│   ├── cta-banner.php
│   └── stats-counter.php
│
├── languages/                    # Translation files
│   ├── eximera.pot
│   ├── eximera-tr.po
│   └── eximera-tr.mo
│
├── vite.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── package.json
└── postcss.config.js
```

## 3. theme.json Architecture

```json
{
  "$schema": "https://schemas.wp.org/trunk/theme.json",
  "version": 2,
  "settings": {
    "color": {
      "palette": [
        { "slug": "primary-600", "color": "#0066CC", "name": "Primary" },
        { "slug": "primary-700", "color": "#004D99", "name": "Primary Dark" },
        { "slug": "secondary-500", "color": "#FF6B35", "name": "Secondary" },
        { "slug": "neutral-50",  "color": "#F8FAFC", "name": "Neutral 50" },
        { "slug": "neutral-900", "color": "#0F172A", "name": "Neutral 900" }
      ]
    },
    "typography": {
      "fontFamilies": [
        { "slug": "heading", "fontFamily": "Inter, sans-serif", "name": "Heading" },
        { "slug": "body",    "fontFamily": "Inter, sans-serif", "name": "Body" }
      ],
      "fontSizes": [
        { "slug": "xs",   "size": "0.75rem", "name": "Extra Small" },
        { "slug": "sm",   "size": "0.875rem", "name": "Small" },
        { "slug": "base", "size": "1rem", "name": "Base" },
        { "slug": "lg",   "size": "1.125rem", "name": "Large" },
        { "slug": "xl",   "size": "1.25rem", "name": "Extra Large" },
        { "slug": "2xl",  "size": "1.5rem", "name": "2XL" },
        { "slug": "3xl",  "size": "1.875rem", "name": "3XL" },
        { "slug": "4xl",  "size": "2.25rem", "name": "4XL" }
      ]
    },
    "spacing": {
      "spacingScale": { "steps": 0 },
      "spacingSizes": [
        { "slug": "xs", "size": "0.25rem", "name": "XS" },
        { "slug": "sm", "size": "0.5rem", "name": "S" },
        { "slug": "md", "size": "1rem", "name": "M" },
        { "slug": "lg", "size": "1.5rem", "name": "L" },
        { "slug": "xl", "size": "2rem", "name": "XL" },
        { "slug": "2xl", "size": "3rem", "name": "2XL" },
        { "slug": "3xl", "size": "4rem", "name": "3XL" }
      ]
    },
    "custom": {
      "eximera": {
        "containerMaxWidth": "1280px",
        "headerHeight": "80px",
        "borderRadius": "8px"
      }
    }
  },
  "styles": {
    "color": {
      "background": "var(--wp--preset--color--neutral-50)",
      "text": "var(--wp--preset--color--neutral-900)"
    },
    "typography": {
      "fontFamily": "var(--wp--preset--font-family--body)",
      "fontSize": "var(--wp--preset--font-size--base)"
    },
    "elements": {
      "heading": {
        "typography": {
          "fontFamily": "var(--wp--preset--font-family--heading)"
        }
      },
      "link": {
        "color": {
          "text": "var(--wp--preset--color--primary-600)"
        }
      }
    }
  }
}
```

## 4. Vite Integration with WordPress

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  build: {
    manifest: true,               // Generate manifest.json for PHP
    rollupOptions: {
      input: 'src/js/app.ts',
    },
    outDir: 'dist',
    assetsDir: 'assets',
  },
  server: {
    origin: 'http://localhost:5173',
    port: 5173,
    strictPort: true,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src/js'),
    },
  },
});
```

## 5. PHP Vite Asset Loader

```php
// inc/assets.php
function eximera_enqueue_assets(): void {
    $is_dev = defined( 'WP_ENV' ) && WP_ENV === 'local';
    
    if ( $is_dev ) {
        // Dev: Vite dev server
        wp_enqueue_script( 'eximera-app', 'http://localhost:5173/src/js/app.ts', [], null, true );
    } else {
        // Production: use manifest
        $manifest = json_decode( file_get_contents( get_template_directory() . '/dist/manifest.json' ), true );
        $entry = $manifest['src/js/app.ts'];
        
        wp_enqueue_script( 'eximera-app', get_template_directory_uri() . '/dist/' . $entry['file'], [], null, true );
        
        if ( isset( $entry['css'] ) ) {
            foreach ( $entry['css'] as $css ) {
                wp_enqueue_style( 'eximera-app', get_template_directory_uri() . '/dist/' . $css, [], null );
            }
        }
    }
    
    // Pass WordPress data to React
    wp_localize_script( 'eximera-app', 'eximeraData', [
        'apiUrl'    => rest_url( 'eximera/v1' ),
        'nonce'     => wp_create_nonce( 'wp_rest' ),
        'locale'    => get_locale(),
        'themeUrl'  => get_template_directory_uri(),
        'isLoggedIn'=> is_user_logged_in(),
    ] );
}
add_action( 'wp_enqueue_scripts', 'eximera_enqueue_assets' );
```
