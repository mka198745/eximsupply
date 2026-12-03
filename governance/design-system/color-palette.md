# DS-003 — Color Palette

> **Version:** 1.0.0

---

## 1. Primary Palette

| Token | Hex | CSS Variable | Tailwind | Usage |
|-------|-----|-------------|----------|-------|
| Primary 50 | `#EFF6FF` | `--color-primary-50` | `primary-50` | Light backgrounds |
| Primary 100 | `#DBEAFE` | `--color-primary-100` | `primary-100` | Hover states (light) |
| Primary 200 | `#BFDBFE` | `--color-primary-200` | `primary-200` | Borders, dividers |
| Primary 300 | `#93C5FD` | `--color-primary-300` | `primary-300` | Focus rings |
| Primary 400 | `#60A5FA` | `--color-primary-400` | `primary-400` | Secondary icons |
| Primary 500 | `#3B82F6` | `--color-primary-500` | `primary-500` | Interactive elements |
| **Primary 600** | **`#2563EB`** | **`--color-primary-600`** | **`primary-600`** | **Primary action, brand** |
| Primary 700 | `#1D4ED8` | `--color-primary-700` | `primary-700` | Hover on primary |
| Primary 800 | `#1E40AF` | `--color-primary-800` | `primary-800` | Active/pressed |
| Primary 900 | `#1E3A8A` | `--color-primary-900` | `primary-900` | Dark backgrounds |
| Primary 950 | `#172554` | `--color-primary-950` | `primary-950` | Darkest accents |

## 2. Secondary (Accent) Palette

| Token | Hex | Usage |
|-------|-----|-------|
| Accent 50–950 | Based on `#F97316` (Orange) | CTAs, highlights, badges |

## 3. Neutral Palette

| Token | Hex | Usage |
|-------|-----|-------|
| Neutral 50 | `#F8FAFC` | Page background |
| Neutral 100 | `#F1F5F9` | Card backgrounds, table stripes |
| Neutral 200 | `#E2E8F0` | Borders, dividers |
| Neutral 300 | `#CBD5E1` | Disabled states |
| Neutral 400 | `#94A3B8` | Placeholder text |
| Neutral 500 | `#64748B` | Secondary text, icons |
| Neutral 600 | `#475569` | Body text (slightly muted) |
| Neutral 700 | `#334155` | Subheadings |
| Neutral 800 | `#1E293B` | Headings |
| Neutral 900 | `#0F172A` | Primary text |
| Neutral 950 | `#020617` | Darkest text |

## 4. Semantic Colors

| Token | Hex | Usage |
|-------|-----|-------|
| **Success** | `#10B981` (Emerald 500) | Success messages, confirmed status |
| **Warning** | `#F59E0B` (Amber 500) | Warnings, pending status |
| **Error** | `#EF4444` (Red 500) | Errors, cancelled, critical alerts |
| **Info** | `#3B82F6` (Blue 500) | Informational messages, in-progress |

## 5. Supply Chain Status Colors

| Status | Color | Usage |
|--------|-------|-------|
| Draft | `neutral-400` | Initial, not yet submitted |
| Confirmed | `primary-600` | Order confirmed, in processing |
| In Transit | `info` (blue) | Shipment on the move |
| At Port | `amber-500` | Waiting at port |
| Customs Clearance | `purple-500` | Under customs review |
| Delivered | `success` (green) | Successfully delivered |
| Delayed | `warning` (amber) | Behind schedule |
| Cancelled | `error` (red) | Order/shipment cancelled |
| Disputed | `red-700` | Under dispute |

## 6. Accessibility Requirements

| Requirement | Standard |
|-------------|----------|
| **Normal text contrast** | ≥4.5:1 against background |
| **Large text contrast** (≥24px / ≥18.7px bold) | ≥3:1 |
| **UI components** | ≥3:1 against adjacent colors |
| **Focus indicators** | ≥3:1 against background, 2px+ thick |
| **Do not rely on color alone** | Always pair with icon, text, or pattern |

### Contrast Verification Matrix
| Foreground | Background | Ratio | Pass AA? |
|-----------|------------|-------|-----------|
| `neutral-900` (#0F172A) | White | 15.3:1 | ✅ AAA |
| `neutral-600` (#475569) | White | 5.6:1 | ✅ AA |
| `primary-600` (#2563EB) | White | 5.0:1 | ✅ AA |
| White | `primary-600` | 5.0:1 | ✅ AA |
| `neutral-500` (#64748B) | White | 4.7:1 | ✅ AA |
| `neutral-400` (#94A3B8) | White | 2.9:1 | ❌ FAIL |

❌ **Never use `neutral-400` on white for body text.**

## 7. Tailwind Configuration

```typescript
// tailwind.config.ts
colors: {
  primary: {
    50: '#EFF6FF',
    100: '#DBEAFE',
    200: '#BFDBFE',
    300: '#93C5FD',
    400: '#60A5FA',
    500: '#3B82F6',
    600: '#2563EB',  // Brand color
    700: '#1D4ED8',
    800: '#1E40AF',
    900: '#1E3A8A',
    950: '#172554',
  },
  accent: {
    500: '#F97316',
    600: '#EA580C',
    700: '#C2410C',
  },
  neutral: {
    50: '#F8FAFC',
    100: '#F1F5F9',
    200: '#E2E8F0',
    300: '#CBD5E1',
    400: '#94A3B8',
    500: '#64748B',
    600: '#475569',
    700: '#334155',
    800: '#1E293B',
    900: '#0F172A',
    950: '#020617',
  },
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',
}
```

## 8. Dark Mode (Phase 3+)

Dark mode color tokens planned but not implemented in Phase 1. Architecture supports dark mode via CSS custom properties and Tailwind `dark:` variants.
