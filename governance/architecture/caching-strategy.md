# AR-008 — Caching Strategy

> **Version:** 1.0.0  
> **Scope:** Multi-Layer Caching Architecture

---

## 1. Caching Layers

```
┌─────────────────────────────────────────┐
│          LAYER 5: CDN / EDGE             │  ← Cloudflare/Bunny
│  Full-page cache, static assets, images  │
├─────────────────────────────────────────┤
│          LAYER 4: PAGE CACHE             │  ← Nginx FastCGI / Varnish
│  Rendered HTML pages (anon users)        │
├─────────────────────────────────────────┤
│          LAYER 3: OBJECT CACHE           │  ← Redis
│  DB query results, computed data, transients│
├─────────────────────────────────────────┤
│          LAYER 2: OPCODE CACHE           │  ← PHP OPcache
│  Compiled PHP bytecode                   │
├─────────────────────────────────────────┤
│          LAYER 1: BROWSER CACHE          │  ← HTTP Cache-Control
│  Static assets, fonts, images            │
└─────────────────────────────────────────┘
```

## 2. Layer-Specific Configuration

### 2.1 Browser Cache
```nginx
# Static assets — cache aggressively
location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff2?)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
    add_header Vary "Accept-Encoding";
}

# HTML — short cache, revalidate
location ~* \.(html)$ {
    expires 0;
    add_header Cache-Control "no-cache, must-revalidate";
}
```

### 2.2 PHP OPcache
```ini
opcache.enable=1
opcache.memory_consumption=256
opcache.interned_strings_buffer=64
opcache.max_accelerated_files=20000
opcache.revalidate_freq=2
opcache.validate_timestamps=1
opcache.fast_shutdown=1
```

### 2.3 Redis Object Cache

```php
// wp-config.php
define( 'WP_REDIS_SCHEME', 'tcp' );
define( 'WP_REDIS_HOST', env( 'REDIS_HOST' ) );
define( 'WP_REDIS_PORT', env( 'REDIS_PORT' ) );
define( 'WP_REDIS_PASSWORD', env( 'REDIS_PASSWORD' ) );
define( 'WP_REDIS_DATABASE', 0 );
define( 'WP_REDIS_PREFIX', 'eximera_' );
define( 'WP_REDIS_MAXTTL', 86400 ); // 24h max TTL
define( 'WP_REDIS_SELECTIVE_FLUSH', true ); // Don't flush entire DB on wp_cache_flush()
```

### 2.4 Cache Groups

| Group | TTL | Strategy |
|-------|-----|----------|
| `eximera:shipment` | 5 min | Invalidate on status change |
| `eximera:rates` | 1 hour | TTL-based, carrier updates trigger flush |
| `eximera:supplier` | 15 min | Invalidate on profile update |
| `eximera:menu` | 1 hour | Invalidate on menu save |
| `eximera:options` | 30 min | Invalidate on option update |
| `eximera:api_response` | Varies | Respect upstream cache headers |
| `transient` | Per transient | WordPress transient API |

## 3. Page Cache Rules

### 3.1 Nginx FastCGI Cache
```nginx
fastcgi_cache_path /var/cache/nginx/eximera levels=1:2 keys_zone=EXIMERA:100m inactive=60m;
fastcgi_cache_key "$scheme$request_method$host$request_uri";

# Skip cache for logged-in users (WordPress cookies)
set $skip_cache 0;
if ($http_cookie ~* "wordpress_logged_in_") {
    set $skip_cache 1;
}

# Skip cache for POST, PUT, DELETE
if ($request_method != GET) {
    set $skip_cache 1;
}

# Skip cache for admin, cart, checkout, account
if ($request_uri ~* "(wp-admin|wp-login|wp-json|cart|checkout|my-account)") {
    set $skip_cache 1;
}

fastcgi_cache_bypass $skip_cache;
fastcgi_no_cache $skip_cache;
```

### 3.2 Cache Invalidation Triggers
```
Post/Page published     → Clear page cache for that URL + related archives
Post/Page updated       → Clear page cache for that URL
Comment added           → Clear page cache for that post
Menu updated            → Clear entire page cache (menus appear everywhere)
Theme switched          → Clear entire page cache
Plugin activated        → Clear entire page cache
Widget updated          → Clear entire page cache
```

## 4. Fragment Caching (Phase 2+)

For pages that are mostly cached but have dynamic sections:
```php
// Cache expensive sidebar for 1 hour
$sidebar = wp_cache_get( 'sidebar_shipments', 'eximera_fragments' );
if ( false === $sidebar ) {
    $sidebar = eximera_render_shipment_sidebar();
    wp_cache_set( 'sidebar_shipments', $sidebar, 'eximera_fragments', HOUR_IN_SECONDS );
}
echo $sidebar;

// Dynamic part — always fresh
echo eximera_render_live_tracking( $shipment_id );
```

## 5. Cache Warming

```php
// Warm cache after deployment
function eximera_warm_cache(): void {
    $urls = [
        home_url( '/' ),
        home_url( '/services/' ),
        home_url( '/about/' ),
        home_url( '/contact/' ),
        home_url( '/insights/' ),
    ];
    
    foreach ( $urls as $url ) {
        wp_remote_get( $url, [ 'blocking' => false, 'timeout' => 1 ] );
    }
    
    // Also warm REST API endpoints
    $api_urls = [
        rest_url( 'eximera/v1/services' ),
        rest_url( 'eximera/v1/regions' ),
    ];
    
    foreach ( $api_urls as $url ) {
        wp_remote_get( $url, [ 'blocking' => false, 'timeout' => 1 ] );
    }
}

add_action( 'eximera_post_deploy', 'eximera_warm_cache' );
```

## 6. Cache Monitoring

| Metric | Tool | Alert |
|--------|------|-------|
| Redis hit rate | Redis INFO stats | <90% |
| Page cache hit rate | Nginx `$upstream_cache_status` | <80% |
| CDN hit rate | Cloudflare analytics | <85% |
| Cache size | Redis `used_memory` | >80% maxmemory |
| Eviction rate | Redis `evicted_keys` | >0 in 5 min window |
