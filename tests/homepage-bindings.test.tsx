import { applyServerSnapshot } from '../src/utils/databaseState';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { LanguageProvider } from '../src/utils/LanguageContext';
import { Hero } from '../src/components/sections/Hero';
import { EximeraTradeWhy } from '../src/components/sections/EximeraTradeWhy';
import { WhyEximera } from '../src/components/sections/WhyEximera';
import { Process } from '../src/components/sections/Process';
import { Industries } from '../src/components/sections/Industries';
import { LeadCTA } from '../src/components/sections/LeadCTA';
import { HomeKnowledgeCenter } from '../src/components/sections/HomeKnowledgeCenter';
import { ALL_SYSTEM_PAGES, mergeWithDefaultPages } from '../src/wxm/data/allSystemPages';
import type { SectionInstance } from '../src/wxm/types';

let language = 'en';
const home = ALL_SYSTEM_PAGES.find(p => p.id === 'page-home')!;
const components = [Hero, EximeraTradeWhy, WhyEximera, Process, Industries, LeadCTA, HomeKnowledgeCenter];
function render(index: number, cms?: Partial<SectionInstance>) {
  applyServerSnapshot({engine:'SQLite',user:null,rows:[{key:'eximera_lang',value:language,revision:1}]});
  const Component = components[index];
  return renderToStaticMarkup(<LanguageProvider><Component mode="turnkey" cms={cms} /></LanguageProvider>);
}
function text(html: string) { return html.replace(/<[^>]*>/g, '').replaceAll('&#x27;', "'").replaceAll('&amp;', '&'); }

test('all homepage blocks render edited heading, subtitle and eyebrow', () => {
  language = 'en';
  for (let i = 0; i < components.length; i++) {
    const html = text(render(i, {
      ...home.sections[i], title: `Changed title ${i}`, subtitle: `Changed subtitle ${i}`,
      content: { ...home.sections[i].content, tagline: `Changed eyebrow ${i}` }
    }));
    assert.ok(html.includes(`Changed title ${i}`), `title in block ${i}`);
    assert.ok(html.includes(`Changed subtitle ${i}`), `subtitle in block ${i}`);
    assert.ok(html.includes(`Changed eyebrow ${i}`), `eyebrow in block ${i}`);
  }
});

test('default CMS copy retains original bilingual content and SVG artwork count', () => {
  for (const lang of ['en', 'tr']) {
    language = lang;
    for (let i = 0; i < components.length; i++) {
      // Hero particle positions are intentionally randomized; compare visible text.
      assert.equal(text(render(i, home.sections[i])), text(render(i)), `${lang} block ${i}`);
      assert.equal((render(i, home.sections[i]).match(/<svg/g) || []).length, (render(i).match(/<svg/g) || []).length);
    }
  }
});

test('cards and steps honor add, remove, blank values and explicit empty arrays', () => {
  language = 'en';
  for (const [index, key] of [[2, 'cards'], [3, 'steps']] as const) {
    const rows = Array.from({ length: 8 }, (_, i) => ({ title: `Unique row ${i}`, desc: `Description ${i}`, phase: `P${i}` }));
    const html = text(render(index, { content: { [key]: rows } }));
    assert.ok(html.includes('Unique row 7'));
    assert.ok(html.includes('Description 7'));
    if (key === 'steps') assert.ok(html.includes('P7'));
    assert.ok(!text(render(index, { content: { [key]: [] } })).includes(rows[0].title));
    const empty = text(render(index, { content: { [key]: [{ title: '', desc: '' }] } }));
    assert.ok(!empty.includes(index === 2 ? 'Local Expert, Global Network' : 'Inquiry Intake'));
    const removed = text(render(index, { content: { [key]: rows.slice(1, 2) } }));
    assert.ok(!removed.includes('Unique row 0'));
    assert.ok(removed.includes('Unique row 1'));
  }
});

test('sector list and button labels consume CMS data, including clearing', () => {
  language = 'en';
  const sectors = text(render(4, { content: { sectors: ['Custom sector'] } }));
  assert.ok(sectors.includes('Custom sector'));
  assert.ok(!sectors.includes('Textile & Garment'));
  assert.ok(!text(render(4, { content: { sectors: [] } })).includes('Textile & Garment'));
  const hero = text(render(0, { content: { primaryBtnText: 'Primary edit', secondaryBtnText: 'Secondary edit' } }));
  assert.ok(hero.includes('Primary edit') && hero.includes('Secondary edit'));
  assert.ok(text(render(5, { content: { buttonLabel: 'Submit edit' } })).includes('Submit edit'));
});

test('reload preserves edits, deleted blocks and intentionally emptied homepage', () => {
  const saved = JSON.parse(JSON.stringify(home));
  saved.sections = saved.sections.filter((s: SectionInstance) => s.id !== 'sec-blog' && s.id !== 'sec-why-turnkey');
  saved.sections[0].title = 'Persistent title';
  const merged = mergeWithDefaultPages([saved]).find(p => p.id === home.id)!;
  assert.equal(merged.sections[0].title, 'Persistent title');
  assert.equal(merged.sections.length, 5);
  assert.equal(mergeWithDefaultPages([{ ...saved, sections: [] }])[0].sections.length, 0);
});


test('legacy factory copy upgrades without replacing customized fields', () => {
  const saved = JSON.parse(JSON.stringify(home));
  const sector = saved.sections.find((s: SectionInstance) => s.id === 'sec-industries-turnkey');
  sector.title = 'Hizmet Verdiğimiz 12 Endüstriyel Sektör';
  sector.subtitle = 'My custom description';
  sector.content.sectors = [];
  const upgraded = mergeWithDefaultPages([saved])[0].sections.find(s => s.id === sector.id)!;
  assert.equal(upgraded.title, home.sections[4].title);
  assert.equal(upgraded.subtitle, 'My custom description');
  assert.deepEqual(upgraded.content.sectors, []);
});
