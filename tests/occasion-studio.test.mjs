import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');
const html = read('occasion-studio.html');
const css = read('occasion-studio.css');
const js = read('occasion-studio.js');
const index = read('index.html');

test('occasion studio page is wired: css, vendor QR, page script', () => {
  assert.ok(existsSync(join(root, 'occasion-studio.html')));
  assert.match(html, /href="\.\/occasion-studio\.css"/);
  assert.match(html, /vendor\/qrcode-generator\.js/);
  assert.match(html, /vendor\/qrcode-generator-utf8\.js/);
  assert.match(html, /<script src="\.\/occasion-studio\.js"><\/script>/);
});

test('six occasions with bilingual wishes and a prayer each', () => {
  for (const id of ['birthday', 'anniversary', 'housewarming', 'baby', 'wedding', 'engagement']) {
    assert.match(js, new RegExp(`id: '${id}'`), id);
  }
  assert.match(js, /🙏/, 'prayer wishes present');
  assert.match(js, /जन्मदिन मुबारक/);
  assert.match(js, /गृह प्रवेश मुबारक/);
  assert.match(js, /Happy Baby Shower/);
  assert.match(js, /Happy Engagement/);
});

test('clean short links: default occasion/sender omitted, photo never propagated, message fitted', () => {
  assert.match(js, /state\.occasion !== 'birthday'/, 'default occasion stays out of the link');
  assert.match(js, /sender !== CONFIG\.defaultSender/, 'default sender stays out of the link');
  assert.doesNotMatch(js, /q\.set\('photo'/, 'photo never travels in the share link');
  assert.match(js, /function fitMessageForUrl/, 'long messages are trimmed to a URL-safe length');
  assert.match(js, /buildShareUrl\(\{ status: '1' \}\)/, 'status link built without a dangling & append');
  assert.match(js, /qrcode\(0, level\)/, 'QR generation falls back to a lower error-correction level');
});

test('flip card uses grid-stacked faces with visibility swap (no overlap)', () => {
  assert.match(css, /\.flip-inner \{\s*\n\s*display: grid;/, 'faces share one grid cell so heights always fit');
  assert.match(css, /\.card-face \{\s*\n\s*grid-area: 1 \/ 1;/, 'both faces stacked in one cell');
  assert.match(css, /\.flip-inner:not\(\.flipped\) \.card-face-back/, 'visibility swap hides the inactive face');
  assert.match(css, /@media \(max-width: 640px\)/, 'mobile rules present');
});

test('surprise overlay supports personal, status and remembered greetings', () => {
  for (const id of ['surpriseOverlay', 'surpriseGift', 'surpriseHeading', 'surpriseNameInput', 'surpriseOpenBtn', 'surpriseGenericBtn']) {
    assert.match(html, new RegExp(`id="${id}"`), id);
  }
  assert.match(js, /function maybeShowSurprise/);
  assert.match(js, /surpriseUseGeneric/);
  assert.match(js, /store\.set\('viewer_name'/, 'remembered name persists on this device');
  assert.match(js, /data-occasion/, 'occasion picker renders selectable cards');
});

test('homepage links the occasion studio and counts it', () => {
  assert.match(index, /href="\.\/occasion-studio\.html"/);
  assert.match(index, /id="studios">Studios, quiz &amp; extras <span>7<\/span>/);
});

test('forwarded personal links keep their receiver; status links stay pure', () => {
  const nyJs = read('new-year.js');
  assert.match(nyJs, /\|\| urlReceiver/, 'new-year forwarded links keep the opened ?to= receiver');
  assert.match(nyJs, /extra && extra\.status/, 'new-year status links exclude any fixed receiver');
  assert.match(js, /extra && extra\.status/, 'occasion status links exclude any fixed receiver');
});
