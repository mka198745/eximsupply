import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isAuditSample, metricRating, publicAuditPath, readHistory, resourceTotals, type AuditSample } from '../src/wxm/performance/model';

const fixture: AuditSample = {
  path: '/', capturedAt: '2026-11-27T12:00:00.000Z',
  viewport: { width: 1440, height: 900, dpr: 1 },
  metrics: { FCP: 1234, TTFB: 52, CLS: 0 }, supported: ['paint', 'navigation'],
  navigation: { duration: 1650, domContentLoaded: 1100, responseStatus: 200, type: 'navigate' },
  resourceTimingBufferFull: false,
  resources: [
    { name: '/app.js', kind: 'script', duration: 200, transfer: 1200, encoded: 900, decoded: 2500 },
    { name: '/cached.css', kind: 'link', duration: 3, transfer: 0, encoded: 500, decoded: 900 },
    { name: 'https://external.example/image.jpg', kind: 'img', duration: 400, transfer: null, encoded: null, decoded: null }
  ],
  document: { title: 'Test', description: '', canonical: '', viewport: 'width=device-width', h1Count: 1, imageCount: 2, missingAlt: 0, brokenImages: 1, fontStatus: 'loaded' }
};

test('audit accepts public same-origin paths and removes the reserved token', () => {
  assert.equal(publicAuditPath('/', 'https://site.example'), '/');
  assert.equal(publicAuditPath('/urunlerimiz?category=metal&__wxm_audit=old', 'https://site.example'), '/urunlerimiz?category=metal');
  assert.equal(publicAuditPath('/kahve#contact', 'https://site.example'), '/kahve');
});
test('audit rejects cross-origin, executable, API and admin paths', () => {
  for (const path of ['https://elsewhere.example/', '//elsewhere.example', '/\\elsewhere.example', '/wxm', '/WXM/x', '/api/v1/test', '/php/api.php?action=test', '/login', '/file.zip', '/%61pi/test', '/\nunsafe', 'javascript:alert(1)']) {
    assert.equal(publicAuditPath(path, 'https://site.example'), null, path);
  }
});
test('metric thresholds use real CWV boundaries, including zero CLS', () => {
  assert.equal(metricRating('LCP', 2500), 'good');
  assert.equal(metricRating('LCP', 2501), 'needs-improvement');
  assert.equal(metricRating('LCP', 4001), 'poor');
  assert.equal(metricRating('CLS', 0), 'good');
  assert.equal(metricRating('CLS', 0.251), 'poor');
  assert.equal(metricRating('INP', 201), 'needs-improvement');
  assert.equal(metricRating('INP', 501), 'poor');
  assert.equal(metricRating('FCP', 1800), 'good');
  assert.equal(metricRating('TTFB', 1801), 'poor');
});
test('absent, invalid and unsupported measurements never become a passing score', () => {
  for (const value of [undefined, NaN, Infinity, -1]) assert.equal(metricRating('INP', value), 'unavailable');
  assert.ok(!('INP' in fixture.metrics));
});
test('resource totals distinguish cached known bytes from unknown external bytes', () => {
  assert.deepEqual(resourceTotals(fixture.resources), { transfer: 1200, encoded: 1400, decoded: 3400, unknown: 1 });
  assert.deepEqual(resourceTotals([]), { transfer: 0, encoded: 0, decoded: 0, unknown: 0 });
});
test('telemetry validates missing nested fields, bad numbers and unexpected metrics', () => {
  assert.ok(isAuditSample(fixture));
  for (const sample of [null, {}, { ...fixture, document: null }, { ...fixture, metrics: { LCP: -5 } }, { ...fixture, metrics: { SEO: 100 } }, { ...fixture, resources: [{ encoded: 10 }] }]) assert.ok(!isAuditSample(sample));
});
test('history contains only valid real records and is bounded to 20', () => {
  const records = Array.from({ length: 25 }, (_, i) => ({ id: String(i), profile: 'desktop', startedAt: fixture.capturedAt, sample: fixture }));
  assert.equal(readHistory(JSON.stringify(records)).length, 20);
  assert.deepEqual(readHistory('invalid json'), []);
  assert.deepEqual(readHistory(null), []);
  assert.deepEqual(readHistory('{}'), []);
  assert.deepEqual(readHistory(JSON.stringify([{ id: 'fake', sample: {} }])), []);
  assert.equal(readHistory(JSON.stringify(records))[0].sample.metrics.FCP, 1234);
});
