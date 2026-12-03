# AR-003 — Plugin Architecture

> **Version:** 1.0.0  
> **Scope:** Plugin Ecosystem Design

---

## 1. Plugin Ecosystem Map

```
┌─────────────────────────────────────────────────────────┐
│                   eximera-core                           │
│  Foundation: CPTs, Taxonomies, Roles, Shared Services   │
│  Dependency for all other eximera plugins               │
└────────────┬────────────────────────────┬───────────────┘
             │                            │
    ┌────────┴────────┐          ┌────────┴────────┐
    │  eximera-seo     │          │ eximera-multilingual│
    │  (Phase 1)       │          │ (Phase 1)          │
    └─────────────────┘          └─────────────────┘
             │                            │
    ┌────────┴────────┐          ┌────────┴────────┐
    │ eximera-procurement│        │ eximera-logistics │
    │ (Phase 2)         │        │ (Phase 2)         │
    └──────────────────┘          └──────────────────┘
             │                            │
    ┌────────┴────────┐          ┌────────┴────────┐
    │ eximera-supplier  │         │ eximera-inspection│
    │ (Phase 3)         │        │ (Phase 2)         │
    └──────────────────┘          └──────────────────┘
             │                            │
    ┌────────┴────────┐          ┌────────┴────────┐
    │ eximera-customs   │         │ eximera-warehouse │
    │ (Phase 2)         │        │ (Phase 3)         │
    └──────────────────┘          └──────────────────┘
             │                            │
             └────────────┬───────────────┘
                          │
                  ┌───────┴────────┐
                  │  eximera-ai    │
                  │  (Phase 4)     │
                  └────────────────┘
```

## 2. Plugin Standard Structure

```
eximera-{module}/
├── plugin.php                     # Main plugin file
├── composer.json                  # Dependencies
├── readme.txt                     # WordPress plugin readme
├── changelog.md                   # Version history
│
├── src/                           # PHP source (PSR-4 namespaced)
│   ├── Controllers/               # Request handling
│   ├── Models/                    # Data access layer
│   ├── Services/                  # Business logic
│   ├── Validators/                # Input validation
│   ├── DTOs/                      # Data Transfer Objects
│   ├── Middleware/                # Auth, rate limiting
│   └── Exceptions/                # Custom exceptions
│
├── inc/                           # WordPress-specific includes
│   ├── post-types.php             # CPT registration
│   ├── taxonomies.php             # Taxonomy registration
│   ├── roles.php                  # Role & capability setup
│   ├── hooks.php                  # Action/filter hooks
│   ├── assets.php                 # Script/style registration
│   └── ajax.php                   # AJAX handlers
│
├── templates/                     # Template overrides
│   ├── single-{cpt}.php
│   └── archive-{cpt}.php
│
├── assets/                        # Build source
│   ├── js/
│   │   ├── admin/                 # Admin-side JS
│   │   └── frontend/              # Frontend JS
│   ├── css/
│   │   ├── admin/
│   │   └── frontend/
│   └── blocks/                    # Gutenberg blocks
│
├── languages/                     # Translation files
│   └── eximera-{module}.pot
│
└── tests/                         # PHPUnit tests
    ├── Unit/
    ├── Integration/
    └── bootstrap.php
```

## 3. Plugin Bootstrap Pattern

```php
<?php
/**
 * Plugin Name: EXIMERA Core
 * Description: Core plugin for EXIMERA TRADE platform
 * Version: 1.0.0
 * Requires PHP: 8.1
 * Text Domain: eximera-core
 * Domain Path: /languages
 */

namespace Eximera\Core;

defined( 'ABSPATH' ) || exit;

// Constants
define( 'EXIMERA_CORE_VERSION', '1.0.0' );
define( 'EXIMERA_CORE_PATH', plugin_dir_path( __FILE__ ) );
define( 'EXIMERA_CORE_URL', plugin_dir_url( __FILE__ ) );

// Autoloader
if ( file_exists( EXIMERA_CORE_PATH . 'vendor/autoload.php' ) ) {
    require_once EXIMERA_CORE_PATH . 'vendor/autoload.php';
}

// Container
$container = Container::get_instance();

// Lifecycle hooks
register_activation_hook( __FILE__, [ __NAMESPACE__ . '\Lifecycle', 'activate' ] );
register_deactivation_hook( __FILE__, [ __NAMESPACE__ . '\Lifecycle', 'deactivate' ] );

// Bootstrap
add_action( 'plugins_loaded', function() use ( $container ) {
    // Load textdomain
    load_plugin_textdomain( 'eximera-core', false, dirname( plugin_basename( __FILE__ ) ) . '/languages' );
    
    // Initialize modules
    $container->get( PostTypes::class )->register();
    $container->get( Taxonomies::class )->register();
    $container->get( Roles::class )->register();
    $container->get( ApiRouter::class )->register();
    $container->get( AssetLoader::class )->register();
    
    // Fire ready hook
    do_action( 'eximera/core/ready', $container );
}, 5 );
```

## 4. Inter-Plugin Communication

### 4.1 Via WordPress Hooks
```php
// Plugin A fires event
do_action( 'eximera/shipment/status_changed', $shipment_id, $old_status, $new_status );

// Plugin B listens
add_action( 'eximera/shipment/status_changed', function( $shipment_id, $old_status, $new_status ) {
    if ( $new_status === 'shipped' ) {
        NotificationService::send( $shipment_id, 'shipment_departed' );
    }
}, 10, 3 );
```

### 4.2 Via Service Locator (Container)
```php
// Lazy-loaded, shared services
$container->get( \Eximera\Core\LoggingService::class )->log( 'shipment', $data );
```

### 4.3 Via REST API (Cross-plugin)
```php
$response = wp_remote_get( rest_url( 'eximera/v1/shipments/' . $id ) );
```

## 5. Plugin Dependency Declaration

```json
// eximera-logistics/composer.json
{
  "require": {
    "eximera/core": "^1.0"
  }
}
```

```php
// eximera-logistics/plugin.php — WordPress header
/*
 * Requires Plugins: eximera-core
 */
```

## 6. Feature Flag System (Phase 2+)

```php
// Enable features per environment/phase
if ( \Eximera\Core\FeatureFlags::is_enabled( 'customer_portal' ) ) {
    require_once EXIMERA_PROCUREMENT_PATH . 'inc/portal.php';
}
```
