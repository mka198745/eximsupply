# SEO-004 — Performance SEO

> **Version:** 1.0.0

---

## 1. Core Web Vitals Targets

| Metric | "Good" Threshold | EXIMERA Target |
|--------|-----------------|----------------|
| **LCP** (Largest Contentful Paint) | <2.5s | **<1.5s** |
| **FID** (First Input Delay) | <100ms | **<50ms** |
| **INP** (Interaction to Next Paint) | <200ms | **<150ms** |
| **CLS** (Cumulative Layout Shift) | <0.1 | **<0.05** |
| **TTFB** (Time to First Byte) | <800ms | **<300ms** |

## 2. Performance-Impact-on-SEO

| Factor | SEO Impact |
|--------|-----------|
| Page speed | Direct ranking factor (mobile-first index) |
| Core Web Vitals | Page experience ranking signal |
| Mobile-friendliness | Ranking factor since 2015 |
| HTTPS | Lightweight ranking signal |
| Intrusive interstitials | Negative ranking signal |
| Bounce rate | Indirect — slow sites have higher bounce |

## 3. Implementation

### 3.1 Image Optimization
```php
// Auto-generate WebP/AVIF on upload
add_filter( 'wp_handle_upload', function( array $upload ): array {
    $file = $upload['file'];
    $editor = wp_get_image_editor( $file );
    
    if ( ! is_wp_error( $editor ) ) {
        // Generate WebP
        $editor->save( $file . '.webp', 'image/webp' );
        
        // Generate responsive sizes
        add_image_size( 'eximera-sm', 400, 300, true );
        add_image_size( 'eximera-md', 800, 600, true );
    }
    
    return $upload;
} );
```

### 3.2 Critical CSS Extraction
```php
// Inline critical CSS in <head> for above-the-fold content
function eximera_output_critical_css(): void {
    if ( file_exists( get_template_directory() . '/dist/critical.css' ) ) {
        $critical = file_get_contents( get_template_directory() . '/dist/critical.css' );
        echo "<style id=\"critical-css\">{$critical}</style>";
    }
}
add_action( 'wp_head', 'eximera_output_critical_css', 1 );

// Defer full CSS
function eximera_defer_css( string $tag, string $handle ): string {
    if ( in_array( $handle, [ 'eximera-app' ] ) ) {
        $tag = str_replace( "rel='stylesheet'", "rel='preload' as='style' onload=\"this.onload=null;this.rel='stylesheet'\"", $tag );
    }
    return $tag;
}
add_filter( 'style_loader_tag', 'eximera_defer_css', 10, 2 );
```

### 3.3 Font Loading
```html
<!-- Preload primary font -->
<link rel="preload" href="/fonts/inter-regular.woff2" as="font" type="font/woff2" crossorigin>
```

```css
/* Font display swap — text visible immediately */
@font-face {
  font-family: 'Inter';
  font-display: swap;
  src: url('/fonts/inter-regular.woff2') format('woff2');
}
```

## 4. Mobile Performance

- Mobile-first responsive design (see DS-006)
- Touch targets ≥44×44px
- Font size minimum 16px (prevents iOS zoom)
- Compressed assets for mobile (smaller images)
- Conditional loading: no heavy animations on mobile

## 5. CI Performance Budget

```javascript
// .lighthouserc.js
module.exports = {
  ci: {
    assert: {
      assertions: {
        'categories:performance': ['error', { minScore: 0.95 }],
        'first-contentful-paint': ['error', { maxNumericValue: 1200 }],
        'largest-contentful-paint': ['error', { maxNumericValue: 1500 }],
        'total-blocking-time': ['error', { maxNumericValue: 100 }],
        'cumulative-layout-shift': ['error', { maxNumericValue: 0.05 }],
        'total-byte-weight': ['error', { maxNumericValue: 500000 }],
      },
    },
  },
};
```

## 6. Performance Audit Schedule

| Audit | Tool | Frequency |
|-------|------|-----------|
| Lighthouse | Chrome DevTools / CI | Per commit |
| PageSpeed Insights | Google PSI | Weekly |
| WebPageTest | webpagetest.org | Weekly |
| Core Web Vitals | Google Search Console | Continuous |
| Server response | New Relic / Datadog | Continuous |
