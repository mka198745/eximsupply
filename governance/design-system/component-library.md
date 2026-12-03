# DS-004 — Component Library

> **Version:** 1.0.0

---

## 1. Component Architecture

Components follow Atomic Design methodology:

```
Atoms → Molecules → Organisms → Templates → Pages
```

### Implementation
- **Atoms/Molecules**: Tailwind utility classes directly in markup
- **Organisms**: React components (for interactive) or PHP template parts (for static)
- **Templates**: WordPress block templates (FSE) + PHP template files
- **Pages**: WordPress pages assembled from templates

## 2. Component Catalog — Phase 1

### 2.1 Navigation
| Component | Type | Description |
|-----------|------|-------------|
| **Primary Header** | Organism | Logo, main nav, CTA, search, language switcher |
| **Mega Menu** | Organism | Services dropdown with icons and descriptions |
| **Mobile Menu** | Organism | Full-screen overlay with nested accordion |
| **Breadcrumbs** | Molecule | Schema-marked breadcrumb trail |
| **Footer** | Organism | Multi-column, logo, links, social, newsletter |

### 2.2 Hero
| Component | Type | Description |
|-----------|------|-------------|
| **Hero Banner** | Organism | Full-width, headline + subheadline + CTA + image/video |
| **Page Hero** | Organism | Smaller hero for inner pages, title + breadcrumbs |

### 2.3 Content
| Component | Type | Description |
|-----------|------|-------------|
| **Rich Text** | Atom | WordPress block editor content, styled |
| **Service Card** | Molecule | Icon + title + description + link |
| **Service Detail** | Organism | Full service page layout with sidebar |
| **Case Study Card** | Molecule | Image + industry + title + excerpt |
| **Testimonial** | Molecule | Quote + avatar + name + company |
| **Stats Counter** | Molecule | Animated number + label + icon |
| **CTA Banner** | Organism | Full-width call-to-action section |
| **Accordion / FAQ** | Molecule | Expandable Q&A items |
| **Table** | Molecule | Responsive data table with sorting |

### 2.4 Forms
| Component | Type | Description |
|-----------|------|-------------|
| **Text Input** | Atom | Label, input, error state, helper text |
| **Select** | Atom | Custom styled dropdown |
| **Textarea** | Atom | Multi-line input |
| **Checkbox / Radio** | Atom | Custom styled selection |
| **File Upload** | Molecule | Drag-and-drop with preview |
| **Submit Button** | Atom | Primary/secondary/loading/disabled states |
| **Contact Form** | Organism | Full contact form with validation |
| **Search Bar** | Molecule | Input + icon + suggestions dropdown |

### 2.5 Feedback
| Component | Type | Description |
|-----------|------|-------------|
| **Alert** | Molecule | Success, error, warning, info banners |
| **Toast** | Molecule | Corner notification (auto-dismiss) |
| **Modal** | Organism | Overlay dialog with focus trap |
| **Skeleton Loader** | Atom | Content placeholder animation |
| **Spinner** | Atom | Loading indicator |

### 2.6 Cards & Layout
| Component | Type | Description |
|-----------|------|-------------|
| **Card** | Molecule | Generic card container with variants |
| **Grid** | Molecule | Responsive grid layout (2-4 columns) |
| **Container** | Atom | Max-width centered wrapper |
| **Section** | Atom | Vertical spacing wrapper |
| **Sidebar** | Molecule | Sticky sidebar for service/insight pages |

## 3. Component States

Every interactive component must handle:
```
Default → Hover → Focus → Active → Disabled → Loading → Error → Empty
```

## 4. Component Props / API

### React Component Example
```typescript
interface ServiceCardProps {
  title: string;
  description: string;
  icon: IconName;
  href: string;
  variant?: 'default' | 'featured' | 'compact';
  className?: string;
}

// Usage
<ServiceCard
  title="Quality Inspection"
  description="Ensure product quality with AQL-based inspections..."
  icon="clipboard-check"
  href="/services/quality-inspection"
  variant="featured"
/>
```

### PHP Template Part Example
```php
<?php
// template-parts/service-card.php
$args = wp_parse_args( $args, [
    'title'       => '',
    'description' => '',
    'icon'        => 'default',
    'link'        => '',
    'variant'     => 'default',
] );
?>
<div class="service-card service-card--<?php echo esc_attr( $args['variant'] ); ?>">
    <div class="service-card__icon"><?php echo eximera_get_icon( $args['icon'] ); ?></div>
    <h3 class="service-card__title"><?php echo esc_html( $args['title'] ); ?></h3>
    <p class="service-card__description"><?php echo esc_html( $args['description'] ); ?></p>
    <a href="<?php echo esc_url( $args['link'] ); ?>" class="service-card__link">
        <?php esc_html_e( 'Learn More', 'eximera' ); ?>
    </a>
</div>
```

## 5. Storybook Integration (Phase 2+)

Components are documented and developed in Storybook:
```
Components/
├── Navigation/
│   ├── Header.stories.tsx
│   ├── MegaMenu.stories.tsx
│   └── MobileMenu.stories.tsx
├── Cards/
│   ├── ServiceCard.stories.tsx
│   └── CaseStudyCard.stories.tsx
└── Forms/
    ├── ContactForm.stories.tsx
    └── SearchBar.stories.tsx
```
