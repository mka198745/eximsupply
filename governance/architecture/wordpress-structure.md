# AR-002 — WordPress Structure

> **Version:** 1.0.0  
> **Scope:** Core, Theme, Plugin Organization

---

## 1. Directory Structure (Bedrock-Inspired)

```
eximera-trade/
├── composer.json                    # Root dependencies
├── composer.lock
├── .env                             # NOT committed
├── .env.example                     # Template
├── .gitignore
│
├── config/                          # Environment configs
│   ├── environments/
│   │   ├── development.php
│   │   ├── staging.php
│   │   └── production.php
│   └── application.php              # Shared config
│
├── web/                             # Web root (DOCUMENT_ROOT)
│   ├── wp/                          # WordPress core (Composer)
│   ├── wp-content/
│   │   ├── plugins/
│   │   │   ├── eximera-core/        # Core business plugin
│   │   │   ├── eximera-seo/         # SEO enhancements
│   │   │   └── eximera-multilingual/ # i18n plugin
│   │   ├── themes/
│   │   │   └── eximera/             # Custom theme
│   │   ├── uploads/                 # Media (not in repo)
│   │   └── languages/               # Translation files
│   ├── wp-config.php                # Auto-generated from config/
│   ├── index.php                    # WordPress bootstrap
│   └── .htaccess                    # Apache fallback
│
├── migrations/                      # Database migrations
│   ├── 20260120_001_init.sql
│   └── rollback/
│
├── scripts/                         # Utility scripts
│   ├── deploy.sh
│   ├── backup.sh
│   └── sync-uploads.sh
│
├── docker/                          # Docker configuration
│   ├── Dockerfile
│   ├── docker-compose.yml
│   └── nginx/
│       └── default.conf
│
└── docs/                            # Internal documentation
    └── governance/                  # ← ALL GOVERNANCE DOCS
```

## 2. wp-config.php Principles

```php
// NEVER hardcode secrets — all from environment
define( 'DB_NAME', env( 'DB_NAME' ) );
define( 'DB_USER', env( 'DB_USER' ) );
define( 'DB_PASSWORD', env( 'DB_PASSWORD' ) );

// Salts from environment
define( 'AUTH_KEY', env( 'AUTH_KEY' ) );
define( 'SECURE_AUTH_KEY', env( 'SECURE_AUTH_KEY' ) );
// ... etc

// Environment type
define( 'WP_ENVIRONMENT_TYPE', env( 'WP_ENV' ) ); // local|development|staging|production

// Security
define( 'DISALLOW_FILE_EDIT', true );
define( 'DISALLOW_FILE_MODS', env( 'WP_ENV' ) === 'production' );
define( 'WP_AUTO_UPDATE_CORE', false ); // Managed via Composer
define( 'FORCE_SSL_ADMIN', true );

// Performance
define( 'WP_CACHE', env( 'WP_ENV' ) !== 'local' );
define( 'WP_REDIS_DISABLED', env( 'WP_ENV' ) === 'local' );
define( 'COMPRESS_SCRIPTS', false ); // We do own bundling
define( 'COMPRESS_CSS', false );

// Custom
define( 'EXIMERA_ENV', env( 'WP_ENV' ) );
define( 'EXIMERA_API_URL', env( 'EXIMERA_API_URL' ) );
```

## 3. Composer Configuration

```json
{
  "name": "eximera/trade",
  "type": "project",
  "require": {
    "php": ">=8.1",
    "roots/wordpress": "^6.5",
    "wpackagist-plugin/wordpress-seo": "^23.0",
    "wpackagist-plugin/advanced-custom-fields-pro": "*",
    "wpackagist-plugin/wp-mail-smtp": "^4.0",
    "wpackagist-plugin/redis-cache": "^2.5",
    "eximera/core": "self.version",
    "eximera/seo": "self.version",
    "eximera/multilingual": "self.version"
  },
  "autoload": {
    "psr-4": {
      "Eximera\\": "web/wp-content/plugins/eximera-core/src/"
    }
  },
  "repositories": [
    {
      "type": "composer",
      "url": "https://wpackagist.org"
    }
  ],
  "extra": {
    "wordpress-install-dir": "web/wp",
    "installer-paths": {
      "web/wp-content/plugins/{$name}/": ["type:wordpress-plugin"],
      "web/wp-content/themes/{$name}/": ["type:wordpress-theme"]
    }
  }
}
```

## 4. Plugin Load Order

```php
// Priority loading in eximera-core
1. eximera-core/plugin.php            // Constants, autoloader
2. eximera-core/inc/setup.php          // CPTs, taxonomies, roles
3. eximera-core/inc/assets.php         // Shared CSS/JS
4. eximera-core/inc/security.php       // Security hardening
5. eximera-core/inc/api/               // REST API endpoints (Phase 1: contact, newsletter)
6. eximera-core/inc/shortcodes.php     // Gutenberg-safe shortcodes
7. eximera-core/inc/integrations/      // CRM, analytics, email
```

## 5. Must-Use Plugins (mu-plugins)

For critical, always-loaded functionality:
```
web/wp-content/mu-plugins/
├── eximera-autoloader.php    # PSR-4 autoloader bootstrap
├── eximera-security.php      # Security headers, login hardening
├── eximera-maintenance.php   # Maintenance mode customization
└── eximera-debug.php         # Debug helpers (dev only)
```
