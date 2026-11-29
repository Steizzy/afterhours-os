import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
test('portable HTML needs no module loader, external script, font files or city image', () => {
  const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.equal(html, fs.readFileSync(new URL('../OPEN-AFTERHOURS.html', import.meta.url), 'utf8'));
  assert.doesNotMatch(html, /<script[^>]+src=|<script[^>]+type="module"|<link[^>]+rel="stylesheet"|\.\/assets\/city-night\.png/);
  assert.match(html, /data:image\/png;base64,/);
  assert.match(html, /data:font\/woff2;base64,/);
  assert.doesNotMatch(html, /new URL\("[^"\n]+\.woff2?"/);
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.equal(scripts.length, 1);
  assert.ok(html.indexOf('id="root"') < html.indexOf('<script>'));
  assert.doesNotThrow(() => new Function(scripts[0][1]));
});
