# DEV-002 — JavaScript / TypeScript Standards

> **Version:** 1.0.0

---

## 1. TypeScript First

All JavaScript written as TypeScript. No plain `.js` files in theme or plugin source.

```typescript
// ✅ TypeScript — proper typing
interface ShipmentData {
  id: number;
  trackingNumber: string;
  status: ShipmentStatus;
  origin: string;
  destination: string;
  estimatedDelivery: Date | null;
}

async function fetchShipment(id: number): Promise<ShipmentData | null> {
  const response = await fetch(`/wp-json/eximera/v1/shipments/${id}`);
  
  if (!response.ok) {
    return null;
  }
  
  return response.json() as Promise<ShipmentData>;
}
```

## 2. ESLint Configuration

```javascript
// .eslintrc.cjs
module.exports = {
  extends: [
    '@wordpress/eslint-plugin/recommended',
    'plugin:@typescript-eslint/recommended',
  ],
  parser: '@typescript-eslint/parser',
  plugins: ['@typescript-eslint'],
  rules: {
    '@typescript-eslint/no-explicit-any': 'error',
    '@typescript-eslint/explicit-function-return-type': 'warn',
    'no-console': ['error', { allow: ['warn', 'error'] }],
    'no-var': 'error',
    'prefer-const': 'error',
    'no-unused-vars': 'off',
    '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
  },
};
```

## 3. React Component Standards

```typescript
// ✅ Function components with TypeScript
import { useState, useEffect, useCallback, type FC } from 'react';

interface ShipmentTrackerProps {
  shipmentId: number;
  onStatusChange?: (status: ShipmentStatus) => void;
  className?: string;
}

export const ShipmentTracker: FC<ShipmentTrackerProps> = ({
  shipmentId,
  onStatusChange,
  className = '',
}) => {
  const [tracking, setTracking] = useState<ShipmentData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const loadTracking = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const data = await fetchShipment(shipmentId);
      setTracking(data);
      onStatusChange?.(data?.status);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tracking');
    } finally {
      setIsLoading(false);
    }
  }, [shipmentId, onStatusChange]);
  
  useEffect(() => {
    loadTracking();
  }, [loadTracking]);
  
  if (isLoading) return <ShipmentTrackerSkeleton />;
  if (error) return <ErrorMessage message={error} onRetry={loadTracking} />;
  if (!tracking) return <EmptyState message="No tracking data available" />;
  
  return (
    <div className={`shipment-tracker ${className}`}>
      <ShipmentTimeline milestones={tracking.milestones} />
      <ShipmentDetails shipment={tracking} />
    </div>
  );
};
```

## 4. WordPress i18n for JavaScript

```typescript
import { __, _x, _n, sprintf } from '@wordpress/i18n';

// Simple translation
const label = __('Track Shipment', 'eximera-core');

// With context
const label2 = _x('Track', 'verb', 'eximera-core');

// Plurals
const countText = sprintf(
  _n('%d shipment', '%d shipments', count, 'eximera-core'),
  count
);
```

## 5. Data Fetching Pattern

```typescript
// Custom hook for WordPress REST API
import { useState, useEffect } from 'react';

interface UseEximeraApiOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  enabled?: boolean;
}

export function useEximeraApi<T>(
  endpoint: string,
  options: UseEximeraApiOptions = {},
) {
  const { method = 'GET', body, enabled = true } = options;
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  useEffect(() => {
    if (!enabled) return;
    
    const controller = new AbortController();
    
    async function fetchData() {
      setIsLoading(true);
      try {
        const response = await fetch(
          `${window.eximeraData.apiUrl}${endpoint}`,
          {
            method,
            headers: {
              'Content-Type': 'application/json',
              'X-WP-Nonce': window.eximeraData.nonce,
            },
            body: body ? JSON.stringify(body) : undefined,
            signal: controller.signal,
          },
        );
        
        if (!response.ok) {
          throw new Error(`API Error: ${response.status}`);
        }
        
        const result = await response.json();
        setData(result);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        setError(err instanceof Error ? err : new Error('Unknown error'));
      } finally {
        setIsLoading(false);
      }
    }
    
    fetchData();
    
    return () => controller.abort();
  }, [endpoint, method, JSON.stringify(body), enabled]);
  
  return { data, error, isLoading };
}
```

## 6. No jQuery

```typescript
// ❌ jQuery
$('.shipment-tracker').on('click', '.refresh-btn', function() {
  $(this).addClass('loading');
  $.get('/api/shipments', function(data) {
    $('.tracking-list').html(data);
  });
});

// ✅ Vanilla/React
const { data, isLoading, refetch } = useEximeraApi('/shipments');
<button onClick={refetch} disabled={isLoading}>
  {isLoading ? 'Loading...' : 'Refresh'}
</button>
```

## 7. File Organization

```
src/js/
├── app.ts                    # Entry point
├── components/               # React components
│   ├── ui/                   # Generic UI components
│   │   ├── Button.tsx
│   │   ├── Modal.tsx
│   │   └── Spinner.tsx
│   ├── layout/               # Layout components
│   │   ├── Header.tsx
│   │   └── Footer.tsx
│   └── features/             # Feature-specific components
│       ├── shipment/
│       │   ├── Tracker.tsx
│       │   └── Timeline.tsx
│       └── contact/
│           └── ContactForm.tsx
├── hooks/                    # Custom hooks
│   ├── useEximeraApi.ts
│   ├── useTranslation.ts
│   └── useScrollAnimation.ts
├── utils/                    # Utility functions
│   ├── cn.ts                 # Class name merger
│   ├── format.ts             # Date/number/currency formatting
│   └── validation.ts         # Form validation helpers
└── types/                    # Shared TypeScript types
    ├── shipment.ts
    ├── api.ts
    └── wordpress.ts
```
