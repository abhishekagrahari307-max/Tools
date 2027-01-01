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
  assert.match(newYearJs, /buildShareUrl\(null, \{ to: friendName, sender: bulkSender \}\)/, 'bulk links carry ?to= via the shared serializer');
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
  const themesBlock = newYearJs.slice(
    newYearJs.indexOf('const THEMES = {'),
    newYearJs.indexOf('\n};', newYearJs.indexOf('const THEMES = {')),
  );
  const keys = [...themesBlock.matchAll(/^\s{2}(\w+): \{ label:/gm)].map((m) => m[1]);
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
  assert.match(newYearJs, /qrcode\(0, level\)/);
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
  assert.match(sw, /toolkit-new-year-v14/);
  assert.match(newYearJs, /serviceWorker.*register\('\.\/new-year-sw\.js'\)/s);
});


test('Version 3.0 studio: font/alignment/background params are whitelisted and wired', () => {
  assert.match(newYearJs, /FONTS\[params\.get\('font'\)\]/);
  assert.match(newYearJs, /TEXT_ALIGNS\.includes\(params\.get\('align'\)\)/);
  assert.match(newYearJs, /CARD_BGS\.includes\(params\.get\('bg'\)\)/);
  assert.match(newYearJs, /wishCard\.dataset\.font/);
  assert.match(newYearJs, /wishCard\.dataset\.align/);
  assert.match(newYearJs, /wishCard\.dataset\.cardBg/);
  ['elegant', 'display', 'hand'].forEach((font) =>
    assert.ok(newYearCss.includes(`[data-font='${font}']`), 'missing CSS font ' + font),
  );
  ['left', 'center', 'right'].forEach((align) =>
    assert.ok(newYearCss.includes(`[data-align='${align}']`), 'missing CSS align ' + align),
  );
  ['glow', 'stars', 'frame'].forEach((bg) =>
    assert.ok(newYearCss.includes(`[data-card-bg='${bg}']`), 'missing CSS card-bg ' + bg),
  );
  ['fontSelect', 'alignSelect', 'bgSelect'].forEach((id) =>
    assert.match(newYearHtml, new RegExp(`id="${id}"`), 'missing #' + id),
  );
});

test('Version 3.0 festivals: whitelisted modes reuse the card engine', () => {
  const keys = [...newYearJs.matchAll(/^  (\w+): \{\n    emoji:/gm)].map((m) => m[1]);
  assert.deepEqual([...keys].sort(), ['christmas', 'diwali', 'eid', 'holi']);
  assert.match(newYearJs, /FESTIVALS\[params\.get\('festival'\)\]/);
  assert.match(newYearJs, /function applyFestival\(/);
  assert.match(newYearJs, /function getCardTexts\(/);
  assert.match(newYearHtml, /id="festivalGrid"/);
  assert.match(newYearHtml, /id="festivalResetBtn"/);
});

test('Version 3.0 sections exist and no static button is dead', () => {
  ['premiumNav', 'navIndicator', 'heroCreateBtn', 'heroCelebrateBtn', 'heroExploreBtn', 'heroShareBtn', 'scrollDownBtn', 'shayariSection', 'shayariGrid', 'shayariFilters', 'effectsSection', 'fxIntensity', 'fxIntensityVal', 'fxFireworksBtn', 'fxConfettiBtn', 'particlesToggleBtn', 'soundToggleBtn', 'fullscreenBtn', 'gallerySection', 'galleryTrack', 'galleryPrev', 'galleryNext', 'photoSection', 'photoThumbSection', 'photoPickBtn2', 'qrSection', 'qrImgSection', 'festivalSection', 'shareCenterSection', 'cardBadge', 'photoFrame', 'printYear'].forEach(
    (id) => assert.match(newYearHtml, new RegExp(`id="${id}"`), 'missing #' + id),
  );
  // Gallery is generated from the same THEMES table the picker uses.
  assert.match(newYearJs, /function renderGallery\(/);
  assert.match(newYearJs, /Object\.entries\(THEMES\)\.forEach/);
  // Every static <button> must carry an id or an action/shared class that
  // new-year.js wires up — no decorative dead buttons.
  const buttons = [...newYearHtml.matchAll(/<button\b([^>]*)>/g)].map((m) => m[1]);
  assert.ok(buttons.length > 25, 'expected the V3 control surface, got ' + buttons.length);
  buttons.forEach((attrs) => {
    assert.ok(
      /\bid="/.test(attrs) ||
        /act-|music-toggle-btn|remove-photo-btn/.test(attrs),
      'button without id/action class: ' + attrs.trim().slice(0, 80),
    );
  });
  // Motion systems are present and reduced-motion aware.
  assert.match(newYearJs, /initAmbientParticles/);
  assert.match(newYearJs, /IntersectionObserver/);
  assert.match(newYearCss, /\.hero-word/);
  assert.match(newYearCss, /@keyframes wordReveal/);
  assert.match(newYearCss, /\.reveal\.in-view/);
  assert.match(newYearCss, /body\.celebrating #fxCanvas/);
});

test('prayer shayari: per-name personalized entries in Hindi and English', () => {
  const prayers = [...newYearJs.matchAll(/cat: 'prayer', text: '([^']+)'/g)].map((m) => m[1]);
  assert.equal(prayers.length, 8, 'expected 4 Hindi + 4 English prayer shayari');
  assert.ok(prayers.every((text) => text.includes('{name}')), 'every prayer shayari carries the {name} placeholder');
  assert.match(newYearJs, /function personalizeShayari\(/);
  assert.match(newYearJs, /function personalizeShayariHtml\(/);
  assert.match(newYearJs, /function escapeHtmlText\(/, 'receiver name must be HTML-escaped before innerHTML');
  assert.match(newYearJs, /'prayer'\]/, 'prayer is a filterable collection category');
  assert.match(newYearJs, /catPrayer:/, 'prayer category label exists in both dictionaries');
});

test('Version 4.0 redesign: navy/gold theme, unclipped nav, animated controls', () => {
  // Midnight Navy + Champagne Gold default theme.
  assert.match(newYearCss, /--bg1: #101b3c/, 'midnight navy background');
  assert.match(newYearCss, /--accent: #f6d488/, 'champagne gold accent');
  // Sticky-nav anchor offsets so sections never hide behind the navbar.
  assert.match(newYearCss, /scroll-margin-top: 104px/);
  assert.match(newYearCss, /scroll-padding-top: 104px/);
  // Cinematic layers: nebula glows + floating hero ornaments.
  assert.match(newYearHtml, /class="bg-glow g1"/);
  assert.match(newYearHtml, /class="bg-glow g2"/);
  assert.equal((newYearHtml.match(/float-orn fo\d/g) || []).length, 5);
  assert.match(newYearCss, /@keyframes floatY/);
  assert.match(newYearCss, /@keyframes glowDrift/);
  // Animated gradient panel rings.
  assert.match(newYearCss, /\.panel::before/);
  assert.match(newYearCss, /@keyframes gradShift/);
  // Music equalizer, download progress, rolling wish text, bulk stagger.
  assert.match(newYearJs, /class="eq"/, 'music button renders equalizer bars');
  assert.match(newYearCss, /\.music-toggle-btn\.playing \.eq/);
  assert.match(newYearJs, /classList\.add\('is-busy'\)/, 'PNG busy progress wired');
  assert.match(newYearCss, /\.is-busy::after/);
  assert.match(newYearJs, /classList\.add\('roll-in'\)/, 'generated wish rolls in');
  assert.match(newYearCss, /@keyframes rollIn/);
  assert.match(newYearJs, /row\.style\.animationDelay/, 'bulk rows stagger');
  assert.match(newYearCss, /@keyframes bulkIn/);
  assert.match(newYearCss, /@keyframes photoIn/);
});

test('Version 5.0 polish: animated icons everywhere, theme morph, control jewellery', () => {
  // Every button icon is wrapped for animation; music equalizer is exempt.
  assert.match(newYearJs, /function iconizeButtons\(/);
  assert.match(newYearJs, /btn\.classList\.contains\('music-toggle-btn'\)/, 'equalizer button is never re-wrapped');
  assert.match(newYearJs, /iconizeButtons\(\);\s*\n\s*renderQR\(\);/, 'language switch re-iconizes buttons');
  assert.match(newYearCss, /\.btn-icon/);
  assert.match(newYearCss, /\.btn:hover \.btn-icon/);
  assert.match(newYearJs, /📲<\/span>WhatsApp/, 'bulk WhatsApp mini-button has an icon');
  // Theme colours morph instead of snapping (progressive enhancement).
  assert.match(newYearCss, /@property --accent/, 'accent registered for transition');
  assert.match(newYearCss, /--accent 0\.6s ease/, 'body transitions theme variables');
  // Control jewellery.
  assert.match(newYearCss, /::-webkit-scrollbar-thumb/);
  assert.match(newYearCss, /::selection/);
  assert.match(newYearCss, /data:image\/svg\+xml/, 'select chevron is an inline SVG');
  assert.match(newYearCss, /::-webkit-slider-thumb/);
  assert.match(newYearCss, /::-moz-range-thumb/);
  // Micro-animations: toast spring, stats pop, shimmer sweeps.
  assert.match(newYearJs, /void toast\.offsetWidth/, 'toast retriggers its animation');
  assert.match(newYearCss, /@keyframes toastIn/);
  assert.match(newYearJs, /stats-pop/, 'stats pop on change');
  assert.match(newYearCss, /@keyframes cdShine/);
  assert.match(newYearCss, /@keyframes dotPulse/);
});

test('surprise opening + WhatsApp status maker are wired', () => {
  assert.match(newYearHtml, /id="surpriseOverlay"/);
  assert.match(newYearHtml, /id="surpriseOpenBtn"/);
  assert.match(newYearHtml, /act-status-text/);
  assert.match(newYearHtml, /act-status-img/);
  assert.match(newYearJs, /function maybeShowSurprise\(/);
  assert.match(newYearJs, /function openSurprise\(/);
  assert.match(newYearJs, /voiceBtn\.click\(\)/, 'tap speaks the personalised wish via the voice button');
  assert.match(newYearJs, /function buildStatusText\(/);
  assert.match(newYearJs, /function downloadStatusImage\(/);
  assert.match(newYearJs, /1080/, 'status artwork is 1080 wide');
  assert.match(newYearCss, /\.surprise-overlay/);
  assert.equal((newYearJs.match(/surpriseTitle:/g) || []).length, 2, 'surprise strings exist in both dictionaries');
});

test('status links open a name-your-own surprise for every viewer', () => {
  assert.match(newYearHtml, /id="surpriseNameInput"/);
  assert.match(newYearJs, /\{ status: '1' \}/, 'status caption link carries status mode');
  assert.match(newYearJs, /surpriseStatusMode/, 'viewer-name branch exists');
  assert.match(newYearJs, /surpriseNameInput\.value/, 'typed name drives the greeting');
  assert.equal((newYearJs.match(/surpriseTitleStatus:/g) || []).length, 2, 'status strings in both dictionaries');
  assert.match(newYearCss, /\.surprise-name-input/);
});

test('dual Magic Wish: generic status mode, remembered name, personal link maker', () => {
  assert.match(newYearHtml, /id="surpriseGenericBtn"/);
  assert.match(newYearHtml, /id="personalNameInput"/);
  assert.match(newYearHtml, /id="genPersonalLinkBtn"/);
  assert.match(newYearHtml, /id="personalLinkOut"/);
  assert.match(newYearJs, /surpriseRememberMode/, 'returning-visitor mode exists');
  assert.match(newYearJs, /ny_viewer_name/, 'remembered name is read from storage');
  assert.match(newYearJs, /surpriseUseGeneric/, 'no-name generic path exists');
  assert.match(newYearJs, /genPersonalLinkBtn\.addEventListener/, 'personal link generator wired');
  assert.equal((newYearJs.match(/surpriseGeneric:/g) || []).length, 2, 'generic strings in both dictionaries');
  assert.match(newYearCss, /@keyframes giftOpen/, 'gift-open animation exists');
  assert.match(newYearCss, /\.personal-link-box/);
  // Homepage carries the animated refresh layer and still links the card.
  assert.match(home, /homeShimmer/);
  assert.match(home, /homeDrift/);
  assert.match(home, /href="\.\/new-year\.html"/);
});

test('flip card robustness: grid-stacked faces, visibility swap, wrapping mobile nav', () => {
  assert.match(newYearCss, /\.flip-inner \{\s*\n\s*display: grid;/, 'faces share one grid cell so heights always fit');
  assert.match(newYearCss, /grid-area: 1 \/ 1/);
  assert.match(newYearCss, /\.flip-inner:not\(\.flipped\) \.card-face-back,/);
  assert.match(newYearCss, /\.flip-inner\.flipped \.card-face-front \{/);
  assert.match(newYearCss, /visibility: hidden;/);
  assert.match(newYearCss, /\.nav-links-premium \{\s*\n\s*flex-wrap: wrap;/, 'mobile nav wraps instead of clipping labels');
  assert.match(newYearCss, /\.nav-indicator \{\s*\n\s*display: none;/, 'sliding indicator hidden on wrapped nav');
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

test('clean short share links: default sender omitted, photo never propagated, message URL-fitted', () => {
  assert.match(newYearJs, /if \(sender && sender !== CONFIG\.defaultSender\) q\.set\('from', sender\)/, 'default sender stays out of the link');
  assert.doesNotMatch(newYearJs, /q\.set\('photo', state\.photoExternal\)/, 'photo never travels in the share link');
  assert.match(newYearJs, /function fitMessageForUrl/, 'long messages are trimmed to a URL-safe length');
  assert.match(newYearJs, /q\.set\('msg', fitMessageForUrl\(state\.customMessage\)\)/, 'msg param uses the fitted message');
  assert.match(newYearJs, /buildShareUrl\(\{ status: '1' \}\)/, 'status link is built cleanly, no dangling & append');
  assert.match(newYearJs, /qrcode\(0, level\)/, 'QR generation falls back to a lower error-correction level');
});
