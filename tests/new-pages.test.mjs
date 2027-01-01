// Guards for the standalone root pages: the Happy New Year 2027 greeting
// card (new-year.html + new-year.css + new-year.js, Version 2.0) and the
// Design & UI Toolkit (design-tools.html).
//
// For the New Year page this checks that the markup stays one document
// loading only local assets, every element id its script looks up exists,
// the ?to=/?from=/?admin=1 personalisation and its 1200x630 WhatsApp preview
// image still ship, on-load routing still runs after the canvas engine is
// initialised (the TDZ regression), URL params are validated (theme
// whitelist, https-only photos, textContent-only rendering for names and
// custom messages), and the Version 2.0 features (themes, countdown,
// Hindi/English, wish templates, voice, QR/PNG export, PWA) are wired to
// files that actually ship. For the toolkit it checks the 16 resources link
// to their own sites rather than search-engine placeholders.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (name) => readFileSync(new URL(name, root), 'utf8');
const newYearHtml = read('new-year.html');
const newYearCss = read('new-year.css');
const newYearJs = read('new-year.js');
const newYearAll = newYearHtml + '\n' + newYearCss + '\n' + newYearJs;
const designTools = read('design-tools.html');
const home = read('index.html');
const PAGES = [
  ['new-year.html', newYearHtml],
  ['design-tools.html', designTools],
];
const NY_LOCAL_ASSETS = [
  'new-year.css',
  'vendor/qrcode-generator.js',
  'vendor/qrcode-generator-utf8.js',
  'new-year.js',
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

test('both pages are single documents loading no external assets', () => {
  for (const [name, html] of PAGES) {
    assert.equal((html.match(/<!DOCTYPE html>/gi) || []).length, 1, name + ': one doctype');
    assert.equal((html.match(/<\/html>/gi) || []).length, 1, name + ': one closing html');
    assert.doesNotMatch(html, /<script[^>]+src="https?:/, name + ': external script');
    // A canonical <link> is metadata, not a loaded asset; stylesheets and
    // icons must stay local.
    assert.doesNotMatch(html, /<link[^>]+rel="(stylesheet|icon|manifest)"[^>]+href="https?:/, name + ': external stylesheet/icon');
    assert.doesNotMatch(html, /<link[^>]+href="https?:[^"]+"[^>]+rel="(stylesheet|icon|manifest)"/, name + ': external stylesheet/icon');
    assert.match(html, /href="\.\/index\.html"/, name + ': links back home');
  }
  const nyScripts = [...newYearHtml.matchAll(/<script src="\.\/([^"]+)"><\/script>/g)].map(
    (m) => m[1],
  );
  NY_LOCAL_ASSETS.forEach((file) => {
    assert.ok(
      newYearHtml.includes(`./${file}`),
      'new-year.html should load ./' + file,
    );
    const path = new URL(file, root);
    assert.ok(existsSync(path), file + ' should ship');
    assert.ok(statSync(path).size > 0, file + ' looks empty');
  });
  assert.ok(nyScripts.length >= 3, 'expected vendor + app scripts, got ' + nyScripts.join(','));
});

test('every id the New Year script looks up exists in the markup', () => {
  const wanted = [
    ...newYearJs.matchAll(/(?:getElementById|\$\()\s*'([^']+)'/g),
  ]
    .map((m) => m[1])
    .filter((id) => id !== 'fxCanvas' || true);
  assert.ok(wanted.length > 20, 'expected many id lookups, got ' + wanted.length);
  [...new Set(wanted)].forEach((id) =>
    assert.match(newYearHtml, new RegExp(`id="${id}"`), 'new-year.html: missing #' + id),
  );
});

test('the New Year card personalises from ?to=, ?from= and ?admin=1', () => {
  assert.match(newYearJs, /params\.get\('to'\)/);
  assert.match(newYearJs, /params\.get\('from'\)/);
  assert.match(newYearJs, /params\.get\('admin'\) === '1'/);
  assert.match(newYearJs, /q\.set\('to', friendName\)/, 'bulk links carry ?to=');
  assert.match(newYearJs, /wa\.me\/\?text=/, 'WhatsApp share');
  // 6 Hindi + 6 English shayari, three <br/>-separated lines each.
  assert.ok((newYearJs.match(/<br\/>/g) || []).length >= 36, 'expected shayari lines in both languages');
});

test('on-load routing runs after the canvas engine is initialized (no TDZ error on ?to= links)', () => {
  // revealWish() fires launchGrandCelebration(), which reads the canvas
  // engine's `let confetti`/`let sparks` state. Routing used to run before
  // those declarations, so a direct ?to= link threw a ReferenceError and the
  // rest of the script (buttons, bulk generator, animate loop) never ran.
  const routing = newYearJs.indexOf('revealWish(urlReceiver)');
  assert.ok(routing > -1, 'expected the ?to= routing call');
  assert.ok(routing > newYearJs.indexOf("const canvas ="), 'routing must follow canvas setup');
  assert.ok(routing > newYearJs.indexOf('animate();'), 'routing must follow animate()');
});

test('the WhatsApp preview image the card advertises actually ships at 1200x630', () => {
  assert.match(newYearHtml, /property="og:image"\s+content="[^"]*\/new-year-preview\.jpg"/);
  const path = new URL('new-year-preview.jpg', root);
  assert.ok(existsSync(path), 'new-year-preview.jpg is missing');
  assert.ok(statSync(path).size > 10 * 1024, 'new-year-preview.jpg looks truncated');
  assert.deepEqual(jpegSize(readFileSync(path)), { width: 1200, height: 630 });
});

test('Version 2.0 themes: 10 whitelisted themes, param validated, CSS+JS in sync', () => {
  const keys = [...newYearJs.matchAll(/^\s{2}(\w+): \{ label:/gm)].map((m) => m[1]);
  assert.equal(keys.length, 10, 'expected 10 themes, got ' + keys.join(','));
  keys.forEach((key) =>
    assert.ok(
      newYearCss.includes(`body[data-theme='${key}']`),
      'missing CSS for theme ' + key,
    ),
  );
  assert.match(newYearJs, /THEMES\[params\.get\('theme'\)\]/, '?theme= must be whitelisted');
  assert.match(newYearJs, /document\.body\.dataset\.theme/, 'theme applied to body');
});

test('Version 2.0 features are wired: countdown, voice, music, QR, PNG, print, wish generator', () => {
  // Countdown (ids exist + 1s ticker).
  ['countdownLabel', 'cdD', 'cdH', 'cdM', 'cdS'].forEach((id) =>
    assert.match(newYearHtml, new RegExp(`id="${id}"`), 'missing #' + id),
  );
  assert.match(newYearJs, /setInterval\(tickCountdown, 1000\)/);

  // Hindi + English UI dictionaries cover every data-i18n key used in markup.
  const usedKeys = [...new Set([...newYearHtml.matchAll(/data-i18n="([^"]+)"/g)].map((m) => m[1]))];
  assert.ok(usedKeys.length > 30, 'expected many i18n keys, got ' + usedKeys.length);
  usedKeys.forEach((key) => {
    const occurrences = (newYearJs.match(new RegExp(`\\b${key}:`, 'g')) || []).length;
    assert.ok(occurrences >= 2, `i18n key ${key} must exist in both hi and en dictionaries`);
  });

  // Wish generator templates: 4 tones in each language.
  ['heartfelt', 'funny', 'formal', 'friends'].forEach((tone) => {
    assert.equal((newYearJs.match(new RegExp(`\\b${tone}: \\[`, 'g')) || []).length, 2, 'tone ' + tone);
  });
  assert.match(newYearHtml, /id="wishToneSelect"/);
  assert.match(newYearJs, /WISH_TEMPLATES\[state\.lang\]\[wishToneSelect\.value\]/);

  // Voice greeting + background music are device-local (no uploads).
  assert.match(newYearJs, /SpeechSynthesisUtterance/);
  assert.match(newYearJs, /webkitAudioContext/);

  // QR code from the vendored library, with its licence shipped.
  assert.match(newYearJs, /qrcode\(0, 'M'\)/);
  assert.match(newYearJs, /isDark\(/);
  assert.ok(statSync(new URL('vendor/qrcode-generator.js', root)).size > 10 * 1024);
  assert.ok(existsSync(new URL('vendor/qrcode-generator-LICENSE.md', root)), 'QR licence must ship');

  // PNG poster download + print/PDF sheet.
  assert.match(newYearJs, /toDataURL\('image\/png'\)/);
  assert.match(newYearJs, /populatePrint\(\)/);
  assert.match(newYearCss, /@media print/);

  // The page must never phone home: all statistics stay in localStorage.
  assert.doesNotMatch(newYearJs, /fetch\(|XMLHttpRequest|navigator\.sendBeacon/);
  assert.match(newYearJs, /ny_stats_v2/);
});

test('Version 2.0 security: names/messages render as text, photos are https-only', () => {
  assert.doesNotMatch(newYearJs, /receiverDisplay\.innerHTML/, 'receiver name must use textContent');
  assert.doesNotMatch(newYearJs, /customMsgDisplay\.innerHTML/, 'custom message must use textContent');
  assert.match(newYearJs, /u\.protocol !== 'https:'/);
  assert.match(newYearJs, /u\.username/);
  assert.match(newYearHtml, /id="photoInput"[^>]*accept="image\/\*"/);
  assert.match(newYearJs, /CONFIG\.maxMessageLength/);
  assert.match(newYearJs, /CONFIG\.maxPhotoBytes/);
});

test('Version 2.0 PWA: manifest, icons and a page-only service worker ship', () => {
  assert.match(newYearHtml, /rel="manifest" href="\.\/new-year\.webmanifest"/);
  const manifest = JSON.parse(read('new-year.webmanifest'));
  assert.equal(manifest.start_url, './new-year.html');
  manifest.icons.forEach((icon) => {
    const path = new URL(icon.src.replace(/^\.\//, ''), root);
    assert.ok(existsSync(path), 'missing icon ' + icon.src);
  });
  const sw = read('new-year-sw.js');
  ['new-year.html', 'new-year.css', 'new-year.js', 'vendor/qrcode-generator.js'].forEach((file) =>
    assert.ok(sw.includes(file), 'service worker should cache ' + file),
  );
  assert.match(sw, /toolkit-new-year-v2/);
  assert.match(newYearJs, /serviceWorker.*register\('\.\/new-year-sw\.js'\)/s);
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
