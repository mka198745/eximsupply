# ML-003 — Locale Configuration

> **Version:** 1.0.0

---

## 1. Locale Registry

| Language | WP Locale | ISO 639-1 | ISO 3166 | Decimal | Thousands | Date Format |
|----------|-----------|-----------|----------|---------|-----------|-------------|
| English | `en_US` | `en` | `US` | `.` | `,` | `F j, Y` |
| Turkish | `tr_TR` | `tr` | `TR` | `,` | `.` | `j F Y` |
| Chinese | `zh_CN` | `zh` | `CN` | `.` | `,` | `Y年n月j日` |
| Spanish | `es_ES` | `es` | `ES` | `,` | `.` | `j \d\e F \d\e Y` |
| Arabic | `ar` | `ar` | `SA` | `٫` | `٬` | `j F Y` |
| Russian | `ru_RU` | `ru` | `RU` | `,` | ` ` | `j F Y` |

## 2. Locale-Specific Formatting

### 2.1 Numbers
```php
// Always use number_format_i18n() — respects locale
echo number_format_i18n( 1234567.89 );
// en_US: 1,234,567.89
// tr_TR: 1.234.567,89
// de_DE: 1.234.567,89
```

### 2.2 Dates
```php
// Always use wp_date() — respects locale + WordPress timezone
echo wp_date( 'F j, Y', strtotime( '2026-01-20' ) );
// en_US: January 20, 2026
// tr_TR: 20 Ocak 2026

echo wp_date( 'j F Y', strtotime( '2026-01-20' ) );
// en_US: 20 January 2026
```

### 2.3 Currencies
```php
// Phase 2+ — multi-currency
function eximera_format_currency( float $amount, string $currency = 'USD' ): string {
    $symbols = [
        'USD' => '$',
        'EUR' => '€',
        'TRY' => '₺',
        'CNY' => '¥',
        'GBP' => '£',
    ];
    
    $symbol = $symbols[ $currency ] ?? $currency;
    return $symbol . ' ' . number_format_i18n( $amount, 2 );
}
```

## 3. Locale Switching

```php
// Temporarily switch locale for email/content
$original_locale = get_locale();
switch_to_locale( 'tr_TR' );

// Send Turkish email
wp_mail( $to, __( 'Gönderi Durumu', 'eximera-core' ), $message );

// Restore original locale
switch_to_locale( $original_locale );
```

## 4. WordPress Locale Configuration

```php
// wp-config.php — always set
define( 'WPLANG', '' ); // Empty = use site setting, not hardcoded

// Set in database per language via WPML
// Each language has its own WPLANG option
```

## 5. PHP Intl Extension (Required)

```ini
; Ensure intl extension is loaded
extension=intl
```

```php
// Use Intl for complex formatting (Phase 2+)
$formatter = new NumberFormatter( 'tr_TR', NumberFormatter::DECIMAL );
echo $formatter->format( 1234567.89 ); // 1.234.567,89

$date_formatter = new IntlDateFormatter( 'zh_CN', IntlDateFormatter::FULL, IntlDateFormatter::NONE );
echo $date_formatter->format( new DateTime() ); // 2026年1月20日星期二
```

## 6. Timezone Configuration

```php
// wp-config.php
define( 'WP_TIMEZONE_STRING', 'UTC' ); // Store everything in UTC

// Display in local timezone per user/office
function eximera_get_local_time( string $datetime, string $timezone = 'UTC' ): string {
    $dt = new DateTime( $datetime, new DateTimeZone( 'UTC' ) );
    $dt->setTimezone( new DateTimeZone( $timezone ) );
    return $dt->format( 'Y-m-d H:i:s' );
}
```

## 7. Per-Language Admin Settings

```php
// WPML: some wp_options vary by language
$email_settings = [
    'en' => [ 'from_name' => 'EXIMERA TRADE', 'from_email' => 'info@eximeratrade.com' ],
    'tr' => [ 'from_name' => 'EXIMERA TRADE', 'from_email' => 'bilgi@eximeratrade.com' ],
];

// Retrieve current language's setting
$current_lang = apply_filters( 'wpml_current_language', 'en' );
$settings = $email_settings[ $current_lang ] ?? $email_settings['en'];
```
