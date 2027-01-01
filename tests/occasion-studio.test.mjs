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

test('audit P0: viewer name never overwrites the sender field (NY state separation)', () => {
  const nyJs = read('new-year.js');
  assert.doesNotMatch(nyJs, /customSenderInput\.value = cleanName/, 'viewer name must not overwrite the sender field');
  assert.doesNotMatch(nyJs, /if \(customSenderInput\) customSenderInput\.value = ''/, 'generic peek must not clear the sender field');
  assert.match(nyJs, /senderDisplay\.textContent = currentSender\(\)/, 'card sender always matches the share sender');
  assert.match(nyJs, /buildShareUrl\(null, \{ to: friendName, sender: bulkSender \}\)/, 'bulk links use the shared serializer (custom message included)');
});

test('audit P0/P1: reveal gating, single h1, occasion label/PNG/PWA, no fixed bg', () => {
  const nyCss = read('new-year.css');
  const nyHtml = read('new-year.html');
  assert.match(nyCss, /body\.reveal-on \.reveal \{/, 'reveal hidden state is JS-gated (visible without JS)');
  assert.match(read('new-year.js'), /classList\.add\('reveal-on'\)/);
  assert.equal((nyHtml.match(/<h1[\s>]/g) || []).length, 1, 'exactly one h1');
  assert.match(html, /for="personalNameInput"/, 'personal name input has an explicit label');
  assert.match(html, /id="downloadPngBtn"/, 'occasion PNG export button present');
  assert.match(js, /function downloadCardPng/, 'occasion PNG export implemented');
  assert.match(html, /rel="canonical"/);
  assert.match(html, /rel="manifest" href="\.\/occasion-studio\.webmanifest"/);
  assert.match(js, /navigator\.serviceWorker\.register\('\.\/new-year-sw\.js'\)/, 'occasion registers the shared SW');
  assert.doesNotMatch(css, /background-attachment:\s*fixed/, 'no fixed background attachment');
  assert.ok(existsSync(join(root, 'occasion-studio.webmanifest')), 'occasion manifest exists');
});

test('audit screenshots: receiver name chars always paint; no clipped emoji in surprise heading', () => {
  const nyCss = read('new-year.css');
  const nyJs = read('new-year.js');
  assert.match(nyCss, /\.name-char \{[^}]*-webkit-text-fill-color: var\(--accent\)/, 'name chars paint solid accent (immune to parent background-clip:text)');
  assert.doesNotMatch(nyJs, /surpriseTitle: '\u{1F386}/, 'no emoji inside the gradient-clipped surprise heading');
  assert.match(nyJs, /noVoiceNote/, 'devices without speechSynthesis get an honest surprise note');
});

test('sender vs receiver: editing options only for creator, receiver sees clean wish + CTA', () => {
  const nyJs = read('new-year.js');
  const nyHtml = read('new-year.html');
  const nyCss = read('new-year.css');
  assert.match(nyJs, /const isReceiverVisit = !isAdminMode && \(!!urlReceiver \|\| urlStatus\)/, 'NY: ?to=/?status=1 visit is a receiver visit');
  assert.match(nyJs, /function applyReceiverMode\(\)/, 'NY: receiver mode applied');
  for (const id of ['personalizePanel', 'shayariSection', 'effectsSection', 'gallerySection', 'photoSection', 'qrSection', 'festivalSection']) {
    assert.match(nyJs, new RegExp(`'${id}'`), `NY receiver mode hides #${id}`);
  }
  assert.match(nyCss, /body\.receiver-mode #personalizePanel/, 'NY CSS hides editor panels in receiver mode');
  assert.match(nyHtml, /id="receiverCta"/, 'NY receiver CTA present');
  assert.match(nyHtml, /href="\.\/new-year\.html" data-i18n="receiverCtaBtn"/, 'NY CTA links to clean creator page');
  assert.match(js, /const isReceiverVisit = !urlAdmin && \(!!urlReceiver \|\| urlStatus\)/, 'Occasion: ?to=/?status=1 visit is a receiver visit');
  assert.match(js, /function applyReceiverMode\(\)/, 'Occasion: receiver mode applied');
  assert.match(html, /id="creatorControls"/, 'Occasion creator controls have a hideable id');
  assert.match(html, /id="personalLinkPanel"/, 'Occasion personal-link panel have a hideable id');
  assert.match(css, /body\.receiver-mode #creatorControls/, 'Occasion CSS hides creator controls in receiver mode');
  assert.match(html, /id="receiverCta"/, 'Occasion receiver CTA present');
  assert.match(html, /href="\.\/occasion-studio\.html" data-i18n="receiverCtaBtn"/, 'Occasion CTA links to clean creator page');
});
