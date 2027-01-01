// Guards for the two standalone root pages: the Happy New Year 2027 surprise
// card (new-year.html) and the Design & UI Toolkit (design-tools.html). Both
// are single files with inline CSS/JS, so this file checks that each one
// stays a single self-contained document, every element id its script looks
// up actually exists, the New Year card keeps its ?to=/?from=/?admin=1
// personalisation and its 1200x630 WhatsApp preview image, and the toolkit
// really lists 16 resources linking to their own sites (not search engines).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (name) => readFileSync(new URL(name, root), 'utf8');
const newYear = read('new-year.html');
const designTools = read('design-tools.html');
const home = read('index.html');
const PAGES = [
  ['new-year.html', newYear],
  ['design-tools.html', designTools],
];

function jpegSize(buffer) {
  assert.equal(buffer[0], 0xff, 'missing JPEG SOI marker');
  assert.equal(buffer[1], 0xd8, 'missing JPEG SOI marker');
  let offset = 2;
  while (offset < buffer.length) {
    if (buffer[offset] !== 0xff) {
      offset++;
      continue;
    }
    const marker = buffer[offset + 1];
    // Standalone markers (TEM, RSTn, SOI, EOI) carry no length field.
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd9)) {
      offset += 2;
      continue;
    }
    const length = buffer.readUInt16BE(offset + 2);
    // SOF0/SOF1/SOF2: precision(1) height(2) width(2) after the length.
    if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
      return { height: buffer.readUInt16BE(offset + 5), width: buffer.readUInt16BE(offset + 7) };
    }
    offset += 2 + length;
  }
  throw new Error('no JPEG start-of-frame marker found');
}

test('both pages are single self-contained documents with no external assets', () => {
  for (const [name, html] of PAGES) {
    assert.equal((html.match(/<!DOCTYPE html>/gi) || []).length, 1, name + ': one doctype');
    assert.equal((html.match(/<\/html>/gi) || []).length, 1, name + ': one closing html');
    assert.doesNotMatch(html, /<script[^>]+\bsrc=/, name + ': no external script');
    assert.doesNotMatch(html, /<link[^>]+stylesheet/, name + ': no external stylesheet');
    assert.match(html, /href="\.\/index\.html"/, name + ': links back home');
  }
});

test('every id a script looks up exists in its page', () => {
  for (const [name, html] of PAGES) {
    const wanted = [...html.matchAll(/getElementById\('([^']+)'\)/g)].map((m) => m[1]);
    assert.ok(wanted.length >= 5, name + ': expected getElementById calls');
    wanted.forEach((id) =>
      assert.match(html, new RegExp(`id="${id}"`), `${name}: missing #${id}`),
    );
  }
});

test('the New Year card personalises from ?to=, ?from= and ?admin=1', () => {
  assert.match(newYear, /params\.get\('to'\)/);
  assert.match(newYear, /params\.get\('from'\)/);
  assert.match(newYear, /params\.get\('admin'\) === '1'/);
  assert.match(newYear, /\?to=\$\{encodeURIComponent\(friendName\)\}/, 'bulk links carry ?to=');
  assert.match(newYear, /wa\.me\/\?text=/, 'WhatsApp share');
  // Six shayari, three <br/>-separated lines each.
  assert.ok((newYear.match(/<br\/>/g) || []).length >= 18, 'expected the shayari lines');
});

test('on-load routing runs after the canvas engine is initialized (no TDZ error on ?to= links)', () => {
  // revealWish() fires launchGrandCelebration(), which reads the canvas
  // engine's `let confetti`/`let sparks` state. Routing used to run before
  // those declarations, so a direct ?to= link threw a ReferenceError and the
  // rest of the script (buttons, bulk generator, animate loop) never ran.
  const routing = newYear.indexOf('revealWish(urlReceiver)');
  assert.ok(routing > -1, 'expected the ?to= routing call');
  assert.ok(routing > newYear.indexOf("const canvas ="), 'routing must follow canvas setup');
  assert.ok(routing > newYear.indexOf('animate();'), 'routing must follow animate()');
});

test('the WhatsApp preview image the card advertises actually ships at 1200x630', () => {
  assert.match(newYear, /property="og:image"\s+content="[^"]*\/new-year-preview\.jpg"/);
  const path = new URL('new-year-preview.jpg', root);
  assert.ok(existsSync(path), 'new-year-preview.jpg is missing');
  assert.ok(statSync(path).size > 10 * 1024, 'new-year-preview.jpg looks truncated');
  assert.deepEqual(jpegSize(readFileSync(path)), { width: 1200, height: 630 });
});

test('the design toolkit lists 16 resources with real outbound links', () => {
  const block = designTools.split('const RESOURCES = [')[1].split('];')[0];
  assert.equal((block.match(/group: 'design'/g) || []).length, 8, '8 design sites');
  assert.equal((block.match(/group: 'ui'/g) || []).length, 8, '8 UI libraries');
  const urls = [...block.matchAll(/url: '([^']+)'/g)].map((m) => m[1]);
  assert.equal(urls.length, 16, '16 resource URLs');
  urls.forEach((url) => {
    assert.match(url, /^https:\/\//, url + ' should be an https link');
    assert.doesNotMatch(url, /google\.com\/search/, url + ' is a search placeholder');
  });
  ['all', 'design', 'ui', 'Websites', 'Motion', 'Assets'].forEach((filter) =>
    assert.ok(
      designTools.includes(`data-filter="${filter}"`),
      'missing filter button ' + filter,
    ),
  );
});

test('the homepage links both pages', () => {
  const anchors = [...home.matchAll(/<a\b[^>]*href="([^"]*)"/g)].map((m) => m[1]);
  assert.ok(anchors.includes('./new-year.html'), 'homepage should link new-year.html');
  assert.ok(anchors.includes('./design-tools.html'), 'homepage should link design-tools.html');
});
