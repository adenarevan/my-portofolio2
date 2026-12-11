import test from 'node:test';
import assert from 'node:assert/strict';
import { EDITORIAL_REVIEW_REQUIRED, editorialBotSettings } from '../../src/lib/editorial.js';
import { DEFAULT_BOT_SETTINGS, scheduledSlot } from '../src/botConfig.js';
import { selectCandidates, titleTokens } from '../src/sources.js';

test('Editorial mode overrides legacy auto-publish settings without changing the saved input', () => {
  const saved = { ...DEFAULT_BOT_SETTINGS, enabled: true, autoPublish: true, time: '08:00' };
  const effective = editorialBotSettings(saved);
  assert.equal(EDITORIAL_REVIEW_REQUIRED, true);
  assert.equal(effective.autoPublish, false);
  assert.equal(saved.autoPublish, true);
  assert.equal(effective.enabled, true);
  // A legacy catch-up flag must not generate fresh batches of drafts every hour.
  const late = new Date('2026-12-11T03:00:00Z');
  assert.ok(scheduledSlot(saved, late));
  assert.equal(scheduledSlot(effective, late), null);
});

test('Kereta api and fire news are not classified as programming; REST API coverage remains eligible', () => {
  const date = new Date('2026-12-11T01:00:00Z');
  const items = title => ['antara', 'ctcorp'].map((publisher, index) => ({ publisher, url: `https://example.com/${index}`, title, summary: '', tokens: titleTokens(title), region: 'ID', publishedAt: date.toISOString() }));
  for (const title of ['Ketersediaan Tiket Kereta Api Tambahan Nataru dari Jakarta', 'Pemadam berhasil memadamkan api di pasar']) {
    assert.equal(selectCandidates(items(title), { ...DEFAULT_BOT_SETTINGS, categories: ['programming'] }, date).candidates.length, 0);
    assert.equal(selectCandidates(items(title), DEFAULT_BOT_SETTINGS, date).candidates.length, 1);
  }
  assert.equal(selectCandidates(items('Google rilis REST API untuk integrasi aplikasi'), { ...DEFAULT_BOT_SETTINGS, categories: ['programming'] }, date).candidates.length, 1);
});
