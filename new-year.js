// Happy New Year 2027 — Version 2.0
// All state is local to the browser: personalisation comes from the URL
// (?to= ?from= ?theme= ?lang= ?msg= ?photo=), templates are built in, and
// the only statistics kept are privacy-friendly counters in localStorage
// on this device. Nothing is uploaded anywhere. The QR code is drawn with
// the vendored qrcode-generator (see vendor/qrcode-generator-LICENSE.md).

// ====== CONFIG ======
const CONFIG = {
  year: '2027',
  defaultSender: 'Abhishek',
  maxMessageLength: 200,
  maxPhotoBytes: 5 * 1024 * 1024,
};

// Theme key -> label, swatch colours (CSS picker) and poster (PNG) colours.
const THEMES = {
  midnight: { label: 'Midnight Gold', swatch: ['#ffd86f', '#fc6262'], canvas: { bg1: '#1f144d', bg2: '#0b0920', accent: '#ffd86f', accent2: '#fc6262', text: '#ffffff', muted: '#d8d4f2' } },
  royal: { label: 'Royal Purple', swatch: ['#d8b4fe', '#f472b6'], canvas: { bg1: '#4c1d95', bg2: '#2a0a4a', accent: '#d8b4fe', accent2: '#f472b6', text: '#ffffff', muted: '#e4d7fa' } },
  emerald: { label: 'Emerald Luxe', swatch: ['#6ee7b7', '#facc15'], canvas: { bg1: '#065f46', bg2: '#022c22', accent: '#6ee7b7', accent2: '#facc15', text: '#ffffff', muted: '#c8f5e3' } },
  rose: { label: 'Rose Sparkle', swatch: ['#f9a8d4', '#fbbf24'], canvas: { bg1: '#831843', bg2: '#3b0a1e', accent: '#f9a8d4', accent2: '#fbbf24', text: '#ffffff', muted: '#fad9ec' } },
  ocean: { label: 'Ocean Party', swatch: ['#7dd3fc', '#2dd4bf'], canvas: { bg1: '#0369a1', bg2: '#082f49', accent: '#7dd3fc', accent2: '#2dd4bf', text: '#ffffff', muted: '#cbeafe' } },
  sunset: { label: 'Sunset Glow', swatch: ['#fdba74', '#f43f5e'], canvas: { bg1: '#c2410c', bg2: '#431407', accent: '#fdba74', accent2: '#f43f5e', text: '#ffffff', muted: '#ffe4cf' } },
  candy: { label: 'Candy Pop', swatch: ['#f0abfc', '#67e8f9'], canvas: { bg1: '#a21caf', bg2: '#4a044e', accent: '#f0abfc', accent2: '#67e8f9', text: '#ffffff', muted: '#f9dcfd' } },
  frost: { label: 'Silver Frost', swatch: ['#e2e8f0', '#93c5fd'], canvas: { bg1: '#334155', bg2: '#0f172a', accent: '#e2e8f0', accent2: '#93c5fd', text: '#f8fafc', muted: '#cbd5e1' } },
  crimson: { label: 'Royal Crimson', swatch: ['#fca5a5', '#fbbf24'], canvas: { bg1: '#991b1b', bg2: '#450a0a', accent: '#fca5a5', accent2: '#fbbf24', text: '#ffffff', muted: '#fbe3e3' } },
  honey: { label: 'Honey Light', swatch: ['#f59e0b', '#ea580c'], canvas: { bg1: '#fef3c7', bg2: '#fffbeb', accent: '#b45309', accent2: '#ea580c', text: '#3f2d04', muted: '#725c22' } },
};

const SHAYARIS_HI = [
  'Naya saal aaye banke ujala,<br/>Khul jaye aapki kismat ka taala,<br/>Hamesha aap par rahe upar wale ki meharbani,<br/>Khushiyon se bhar jaye aapki har kahani! 🎆',
  'Beet gaya jo saal bhool jayein,<br/>Is naye saal ko gale lagayein,<br/>Karte hain dua hum rab se sar jhuka ke,<br/>Is saal aapke saare sapne poore ho jayein! ✨',
  'Har subah laye nayi ummeed,<br/>Har shaam laye sukoon aur khushi,<br/>2027 aapki zindagi mein itni kamyabi laye,<br/>Ki har din lage ek naye tyohar jaisa! 🌟',
  'Gul ne gulshan se gulfaam bheja hai,<br/>Sitaron ne aasman se salaam bheja hai,<br/>Mubarak ho aapko yeh Naya Saal,<br/>Humne advance mein yeh paigaam bheja hai! 🎊',
  'Naye rang hon, nayi umangein hon,<br/>Aankhon mein ullas naya,<br/>Nayi gagan ko chhoone ka man mein,<br/>Ho vishwas naya — Happy New Year! 🚀',
  'Khushiyon ki bahaar aaye,<br/>Jeevan mein naya nikhaar aaye,<br/>Har kadam par mile aapko safalta,<br/>Aisa suhana aapka yeh Naya Saal aaye! 🎇',
];

const SHAYARIS_EN = [
  'May the new year bring you<br/>fresh hopes and bright tomorrows,<br/>warm laughter, gentle victories,<br/>and love in all its many colours! 🎆',
  'Old year, thank you for the lessons;<br/>new year, welcome with open arms.<br/>May every dream you carry quietly<br/>find its way into the light. ✨',
  'May each morning of 2027 arrive<br/>with a reason to smile,<br/>and each evening settle softly<br/>with peace and gratitude. 🌟',
  'Stars are sending greetings,<br/>the sky is dressed in gold tonight —<br/>happy new year to you and yours,<br/>may your days ahead be bright! 🎊',
  'New colours, new courage,<br/>new strength to reach the sky —<br/>believe a little bolder this year,<br/>and watch your dreams fly high. 🚀',
  'May happiness bloom in every corner,<br/>may success meet you at every door;<br/>here is to a year that loves you back<br/>a little more, and more, and more! 🎇',
];

// Local, template-based wish generator (no AI backend needed on GitHub
// Pages). {name} / {sender} / {year} are filled in at generation time.
const WISH_TEMPLATES = {
  hi: {
    heartfelt: [
      'Mere pyare {name}, naya saal aapki zindagi mein sukoon, sehat aur khushiyon ke naye darwaze khole. Dil ki har dua aapke naam — Happy New Year!',
      '{name}, pichhle saal ki har mushkil se aap aur mazboot hue hain. Yeh naya saal aapko woh sab de jo aapne chupke se manga hai. Shubhkamnayein!',
    ],
    funny: [
      '{name}, naya saal mubarak ho! Resolution kal se pakka — aaj sirf mithai, patakhe aur party. Waise bhi January ke resolution February tak hi tikte hain! 😄',
      'Suna hai {name} is saal pakka gym jayenge aur phone kam chalega... khैर, bade sapne dekhne ka haq sabko hai. Happy New Year, dost!',
    ],
    formal: [
      'Aadraniya {name}, naye varsh par meri hardik shubhkamnayein. Aapka jeevan safalta, samriddhi aur sukhad anubhavon se bhara rahe. Sadar abhinandan.',
      '{name} ji, {year} ke is pavitra avsar par meri taraf se aapke ujjwal bhavishya ke liye hardik shubhkamnayein. Naya varsh mubarak ho.',
    ],
    friends: [
      'Doston, {year} aa gaya hai! Is saal party zyada, tension kam — aur {name}, tu agar aaj free hai toh plan pakka samajh! 🎉',
      '{name} dost, naya saal nayi shuruaat! Purani bakbak bhool jao, is saal sirf dosti, maza aur yaadein banani hain. Happy New Year!',
    ],
  },
  en: {
    heartfelt: [
      'Dear {name}, may this new year open doors to peace, good health and quiet happiness for you. Every heartfelt wish, just for you — Happy New Year!',
      '{name}, you have grown stronger through everything last year held. May this year reward you with everything you quietly wished for.',
    ],
    funny: [
      '{name}, Happy New Year! The gym membership starts tomorrow. Today is reserved for sweets, fireworks and absolutely no regrets. See you in February!',
      '{name}, new year resolution season is open: less phone, more walks... let us be honest and simply promise more laughter instead. 😄',
    ],
    formal: [
      'Respected {name}, please accept my warmest wishes on this New Year. May your life be filled with success, prosperity and pleasant experiences.',
      'Dear {name}, on the occasion of {year} I wish you a bright future, good health and continued success. Happy New Year.',
    ],
    friends: [
      'Friends, {year} is here! This year: more parties, less stress — and {name}, if you are free today the plan is officially on! 🎉',
      '{name}, new year, new beginnings! Forget the old drama — this year is for friendship, fun and making memories together.',
    ],
  },
};

const I18N = {
  hi: {
    heroPill: '✨ HAPPY NEW YEAR 2027 SPECIAL ✨',
    heroSub: 'Apna naam likho, 3D card flip karo, photo lagao, Hindi ya English shayari sunao — aur ek khaas link se sabko wish bhejo.',
    cdDays: 'Din', cdHours: 'Ghante', cdMins: 'Minute', cdSecs: 'Second',
    entryTitle: 'Aapke Liye Ek Khaas Surprise Hai!',
    viewerNameLabel: 'Aapka naam',
    entrySubSuffix: 'ne aapko ek special New Year card bheja hai. Apna naam likhein aur surprise kholein!',
    openWish: '✨ Apna Wish Dekhein',
    skip: 'Bina naam dale dekhein',
    nextShayari: '🔄 Nayi Shayari',
    flipBtn: '🔁 Card Flip Karein',
    celebrate: '🎆 Fireworks + Confetti',
    senderPrefix: 'Dil se shubhkamnayein —',
    senderSuffix: 'ki taraf se ❤️',
    personalizeTitle: '🎨 Apna Greeting Personalize Karein',
    personalizeSub: 'Naam, theme, message aur photo badlo — card, QR aur share link sab turant update ho jayega.',
    fromLabel: 'Aapka naam (From)',
    toLabel: 'Kiske liye? (To — khali chhodo toh viewer apna naam khud likhega)',
    langLabel: 'Bhasha / Language',
    themeLabel: 'Design Theme (10)',
    customMsgLabel: 'Aapka custom message (card ke peeche dikhega)',
    wishGenLabel: 'Wish Generator — tone chunein',
    photoLabel: 'Apni photo lagayein (card par dikhegi, PNG mein bhi aayegi)',
    photoPick: '📷 Photo Chunein',
    removePhoto: 'Photo Hatayein',
    localPhotoNote: 'Ye photo is device par hi rahegi — share link mein nahi jayegi. PNG download mein zaroor aayegi.',
    voiceBtn: '🔊 Voice Greeting Sunao',
    voiceStop: '⏹️ Voice Band Karo',
    musicBtn: '🎵 Background Music',
    musicOn: '🎵 Music Chal Raha Hai',
    downloadPng: '⬇️ Card PNG Download',
    printBtn: '🖨️ Print / PDF',
    qrTitle: 'QR se wish kholein',
    downloadQr: '⬇️ QR Download',
    qrCaption: 'Camera se scan karke ye greeting kholein',
    shareTitle: 'WhatsApp par share karein 👇',
    whatsappShare: '📲 WhatsApp par Share Karein',
    copyLink: '🔗 Status ke liye Link Copy Karein',
    openBulk: '🛠️ Doston ke liye Bulk Personalized Links Banayein',
    backFlip: '← Card ke saamne wapas',
    backMsgTitle: '💌 Aapke Liye Khaas Message',
    bulkTitle: 'Sabke Naam Ke Alag Links',
    bulkNamesLabel: 'Doston ke naam (har line mein ek)',
    bulkSubPre: 'Har line mein (ya comma laga kar) doston ke naam likhein — sabke liye seedha',
    bulkSubSuffix: 'link ban jayega.',
    generateBulk: '⚡ Links Generate Karein',
    copyAllBulk: '📋 Saare Links Ek Saath Copy Karein',
    downloadBulk: '⬇️ Links .txt Download',
    backToWish: '← Wapas Wish Card par Jayein',
    footerLine: 'ToolKit Pro — New Year Special 2.0 • Bina sign-up • Isi browser mein banta hai, kuch upload nahi hota',
    viewerNamePh: 'Yahan apna naam likhein...',
    customSenderPh: 'Apna naam yahan likhein...',
    customToPh: 'Friend ka naam (optional)',
    customMsgPh: 'Apna dil se likha message yahan likhein...',
    bulkSenderPh: 'Aapka Naam (Sender)',
    bulkNamesPh: 'Example:\nRahul\nAman\nPriya\nPapa\nDidi',
    generateWish: '✨ Wish Banayein',
    greetingPrefix: 'Happy New Year',
    dearFriend: 'Mere Pyare Dost',
    defaultMsg: 'Naya saal aapki zindagi mein khushiyan, sehat aur kamyabi lekar aaye — yahi dil se dua hai. Happy New Year!',
    cdLabel: '{year} aane mein baaki hai',
    cdLive: '🎉 {year} aa gaya hai — Happy New Year!',
    statsText: '📊 Is device par: {reveals} greetings khuli • {shares} shares • {bulk} bulk links banaye',
  },
  en: {
    heroPill: '✨ HAPPY NEW YEAR 2027 SPECIAL ✨',
    heroSub: 'Type your name, flip the 3D card, add a photo, hear Hindi or English shayari — and send a wish through one special link.',
    cdDays: 'Days', cdHours: 'Hours', cdMins: 'Minutes', cdSecs: 'Seconds',
    entryTitle: 'A Special Surprise Is Waiting For You!',
    viewerNameLabel: 'Your name',
    entrySubSuffix: 'has sent you a special New Year card. Type your name and open the surprise!',
    openWish: '✨ See My Wish',
    skip: 'View without entering a name',
    nextShayari: '🔄 New Shayari',
    flipBtn: '🔁 Flip the Card',
    celebrate: '🎆 Fireworks + Confetti',
    senderPrefix: 'With heartfelt wishes from',
    senderSuffix: '❤️',
    personalizeTitle: '🎨 Personalize Your Greeting',
    personalizeSub: 'Change the name, theme, message or photo — the card, QR and share link update instantly.',
    fromLabel: 'Your name (From)',
    toLabel: 'For whom? (To — leave empty and the viewer will enter their own name)',
    langLabel: 'Language / भाषा',
    themeLabel: 'Design Theme (10)',
    customMsgLabel: 'Your custom message (shown on the back of the card)',
    wishGenLabel: 'Wish Generator — pick a tone',
    photoLabel: 'Add your photo (shown on the card and in the PNG)',
    photoPick: '📷 Choose Photo',
    removePhoto: 'Remove Photo',
    localPhotoNote: 'This photo stays on this device — it is not included in the share link. It will appear in the PNG download.',
    voiceBtn: '🔊 Play Voice Greeting',
    voiceStop: '⏹️ Stop Voice',
    musicBtn: '🎵 Background Music',
    musicOn: '🎵 Music Playing',
    downloadPng: '⬇️ Download Card PNG',
    printBtn: '🖨️ Print / PDF',
    qrTitle: 'Open this wish by QR',
    downloadQr: '⬇️ Download QR',
    qrCaption: 'Scan with your camera to open this greeting',
    shareTitle: 'Share on WhatsApp 👇',
    whatsappShare: '📲 Share on WhatsApp',
    copyLink: '🔗 Copy Link for Status',
    openBulk: '🛠️ Create Bulk Personalized Links for Friends',
    backFlip: '← Back to the front',
    backMsgTitle: '💌 A Special Message For You',
    bulkTitle: 'A Separate Link For Every Name',
    bulkNamesLabel: 'Friends’ names (one per line)',
    bulkSubPre: 'Type friends’ names one per line (or separated by commas) — a direct',
    bulkSubSuffix: 'link will be created for every name.',
    generateBulk: '⚡ Generate Links',
    copyAllBulk: '📋 Copy All Links Together',
    downloadBulk: '⬇️ Download Links .txt',
    backToWish: '← Back to the Wish Card',
    footerLine: 'ToolKit Pro — New Year Special 2.0 • No sign-up • Made in your browser, nothing is uploaded',
    viewerNamePh: 'Type your name here...',
    customSenderPh: 'Type your name here...',
    customToPh: 'Friend’s name (optional)',
    customMsgPh: 'Write your heartfelt message here...',
    bulkSenderPh: 'Your Name (Sender)',
    bulkNamesPh: 'Example:\nRahul\nAman\nPriya\nPapa\nDidi',
    generateWish: '✨ Generate Wish',
    greetingPrefix: 'Happy New Year',
    dearFriend: 'My Dear Friend',
    defaultMsg: 'May the new year bring happiness, health and success into your life — that is my heartfelt wish. Happy New Year!',
    cdLabel: 'Counting down to {year}',
    cdLive: '🎉 {year} is here — Happy New Year!',
    statsText: '📊 On this device: {reveals} greetings opened • {shares} shares • {bulk} bulk links made',
  },
};
const I18N_PLACEHOLDERS = {
  viewerNameInput: 'viewerNamePh',
  customSenderInput: 'customSenderPh',
  customToInput: 'customToPh',
  customMsgInput: 'customMsgPh',
  bulkSenderInput: 'bulkSenderPh',
  bulkNamesInput: 'bulkNamesPh',
};

// ====== URL PARAMS (validated) ======
const params = new URLSearchParams(window.location.search);
const clean = (v, max) => (v || '').trim().slice(0, max);
const urlReceiver = clean(params.get('to') || params.get('name'), 30);
const urlSender = clean(params.get('from'), 30);
const isAdminMode = params.get('admin') === '1';
const urlTheme = THEMES[params.get('theme')] ? params.get('theme') : null;
const urlLang = params.get('lang') === 'en' || params.get('lang') === 'hi' ? params.get('lang') : null;
const urlMessage = clean(params.get('msg'), CONFIG.maxMessageLength);

function validatePhotoUrl(raw) {
  if (!raw) return '';
  try {
    const u = new URL(raw.trim());
    if (u.protocol !== 'https:') return '';
    if (u.username || u.password) return '';
    if (!/\.(jpe?g|png|webp|gif)$/i.test(u.pathname)) return '';
    return u.href;
  } catch (e) {
    return '';
  }
}
const urlPhoto = validatePhotoUrl(params.get('photo') || '');

// ====== STATE ======
const storedTheme = (() => { try { return localStorage.getItem('ny_theme'); } catch (e) { return null; } })();
const storedLang = (() => { try { return localStorage.getItem('ny_lang'); } catch (e) { return null; } })();
const state = {
  theme: urlTheme || (THEMES[storedTheme] ? storedTheme : 'midnight'),
  lang: urlLang || (storedLang === 'en' ? 'en' : 'hi'),
  customMessage: urlMessage,
  photoExternal: urlPhoto,
  photoDataUrl: '',
  receiverName: '',
  hasRevealed: false,
  lastWishIdx: -1,
};
let currentShayariIdx = Math.floor(Math.random() * SHAYARIS_HI.length);
let generatedBulkRows = [];
let currentQrDataUrl = '';

const senderName = urlSender || CONFIG.defaultSender;
document.body.dataset.theme = state.theme;

// Privacy-friendly local counters (this device only, never sent anywhere).
const stats = { views: 0, reveals: 0, shares: 0, copies: 0, bulkLinks: 0 };
try {
  const saved = JSON.parse(localStorage.getItem('ny_stats_v2') || '{}');
  Object.keys(stats).forEach((k) => { if (typeof saved[k] === 'number') stats[k] = saved[k]; });
} catch (e) {}
function bumpStat(key, by = 1) {
  stats[key] += by;
  try { localStorage.setItem('ny_stats_v2', JSON.stringify(stats)); } catch (e) {}
  renderStats();
}

// ====== DOM REFS ======
const $ = (id) => document.getElementById(id);
const entryCard = $('entryCard');
const wishCard = $('wishCard');
const bulkCard = $('bulkCard');
const entrySenderText = $('entrySenderText');
const viewerNameInput = $('viewerNameInput');
const openWishBtn = $('openWishBtn');
const skipBtn = $('skipBtn');
const tiltWrap = $('tiltWrap');
const flipInner = $('flipInner');
const flipBtnFront = $('flipBtn');
const cardPhoto = $('cardPhoto');
const receiverDisplay = $('receiverDisplay');
const shayariText = $('shayariText');
const nextShayariBtn = $('nextShayariBtn');
const celebrateBtn = $('celebrateBtn');
const senderDisplay = $('senderDisplay');
const customMsgDisplay = $('customMsgDisplay');
const qrImgBack = $('qrImgBack');
const qrImgPanel = $('qrImgPanel');
const customSenderInput = $('customSenderInput');
const customToInput = $('customToInput');
const langHiBtn = $('langHiBtn');
const langEnBtn = $('langEnBtn');
const themePicker = $('themePicker');
const themeName = $('themeName');
const wishToneSelect = $('wishToneSelect');
const generateWishBtn = $('generateWishBtn');
const customMsgInput = $('customMsgInput');
const msgCharCount = $('msgCharCount');
const photoInput = $('photoInput');
const removePhotoBtn = $('removePhotoBtn');
const localPhotoNote = $('localPhotoNote');
const voiceBtn = $('voiceBtn');
const musicBtn = $('musicBtn');
const flipBtnPanel = $('flipBtnPanel');
const flipBackBtn = $('flipBackBtn');
const downloadPngBtn = $('downloadPngBtn');
const printBtn = $('printBtn');
const downloadQrBtn = $('downloadQrBtn');
const whatsappShareBtn = $('whatsappShareBtn');
const copyLinkBtn = $('copyLinkBtn');
const openBulkBtn = $('openBulkBtn');
const statsLine = $('statsLine');
const bulkSenderInput = $('bulkSenderInput');
const bulkNamesInput = $('bulkNamesInput');
const generateBulkBtn = $('generateBulkBtn');
const copyAllBulkBtn = $('copyAllBulkBtn');
const downloadBulkBtn = $('downloadBulkBtn');
const bulkCount = $('bulkCount');
const bulkList = $('bulkList');
const backToWishBtn = $('backToWishBtn');
const bulkStatsLine = $('bulkStatsLine');
const toast = $('toast');
const countdownLabel = $('countdownLabel');
const cdD = $('cdD');
const cdH = $('cdH');
const cdM = $('cdM');
const cdS = $('cdS');
const printReceiver = $('printReceiver');
const printShayari = $('printShayari');
const printMsg = $('printMsg');
const printSender = $('printSender');

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(pointer: fine)').matches;

function t(key) {
  return I18N[state.lang][key] || I18N.hi[key] || key;
}
function fill(template, vars) {
  return template.replace(/\{(\w+)\}/g, (_, k) => (vars[k] != null ? vars[k] : ''));
}

// ====== INITIAL UI SETUP ======
document.title = `Happy New Year ${CONFIG.year} - Special Wish`;
document.querySelectorAll('.js-year').forEach((el) => { el.textContent = CONFIG.year; });
entrySenderText.textContent = senderName;
senderDisplay.textContent = senderName;
bulkSenderInput.value = senderName;
if (urlSender) customSenderInput.value = urlSender;
if (urlMessage) customMsgInput.value = urlMessage;

function applyI18n() {
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  Object.entries(I18N_PLACEHOLDERS).forEach(([id, key]) => {
    const el = $(id);
    if (el) el.placeholder = t(key);
  });
  document.documentElement.lang = state.lang === 'hi' ? 'hi' : 'en';
  updateVoiceBtn();
  updateMusicBtn();
}

function renderStats() {
  const text = fill(t('statsText'), {
    reveals: stats.reveals,
    shares: stats.shares,
    bulk: stats.bulkLinks,
  });
  if (statsLine) statsLine.textContent = text;
  if (bulkStatsLine) bulkStatsLine.textContent = text;
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2300);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (e) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (err) {}
    ta.remove();
    return ok;
  }
}

function playCelebrationChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const melody = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    melody.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i === melody.length - 1 ? 'sine' : 'triangle';
      osc.frequency.value = freq;
      const start = ctx.currentTime + i * 0.11;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.14, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.6);
    });
  } catch (e) {}
}

function showCard(cardToShow) {
  [entryCard, wishCard, bulkCard].forEach((c) => c.classList.add('hidden'));
  cardToShow.classList.remove('hidden');
}

// ====== SHAYARI / LANGUAGE ======
function getShayaris() {
  return state.lang === 'en' ? SHAYARIS_EN : SHAYARIS_HI;
}
function shayariPlainText(html) {
  const div = document.createElement('div');
  div.innerHTML = html;
  return div.textContent;
}
function renderShayari(resetAnim = true) {
  const list = getShayaris();
  currentShayariIdx = ((currentShayariIdx % list.length) + list.length) % list.length;
  shayariText.innerHTML = list[currentShayariIdx];
  if (resetAnim) {
    shayariText.style.animation = 'none';
    void shayariText.offsetWidth;
    shayariText.style.animation = '';
  }
}

function applyLang(lang, save = true) {
  state.lang = lang === 'en' ? 'en' : 'hi';
  if (save) {
    try { localStorage.setItem('ny_lang', state.lang); } catch (e) {}
  }
  langHiBtn.setAttribute('aria-pressed', String(state.lang === 'hi'));
  langEnBtn.setAttribute('aria-pressed', String(state.lang === 'en'));
  applyI18n();
  currentShayariIdx = Math.floor(Math.random() * getShayaris().length);
  renderShayari();
  renderReceiver(state.receiverName || t('dearFriend'), false);
  updateCustomMsgDisplay();
  updateCharCount();
  tickCountdown();
  renderStats();
  renderQR();
}

// ====== THEMES ======
function buildThemePicker() {
  themePicker.innerHTML = '';
  Object.entries(THEMES).forEach(([key, theme]) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'theme-dot';
    btn.dataset.themeKey = key;
    btn.style.background = `linear-gradient(135deg, ${theme.swatch[0]}, ${theme.swatch[1]})`;
    btn.title = theme.label;
    btn.setAttribute('aria-label', theme.label);
    btn.addEventListener('click', () => applyTheme(key));
    themePicker.appendChild(btn);
  });
}
function applyTheme(key, save = true) {
  if (!THEMES[key]) key = 'midnight';
  state.theme = key;
  document.body.dataset.theme = key;
  if (save) {
    try { localStorage.setItem('ny_theme', key); } catch (e) {}
  }
  themePicker.querySelectorAll('.theme-dot').forEach((dot) => {
    dot.setAttribute('aria-pressed', String(dot.dataset.themeKey === key));
  });
  themeName.textContent = '';
  const strong = document.createElement('strong');
  strong.textContent = THEMES[key].label;
  themeName.appendChild(strong);
  renderQR();
}

// ====== COUNTDOWN ======
function tickCountdown() {
  const now = new Date();
  const jan1ThisYear = new Date(now.getFullYear(), 0, 1);
  let target = null;
  let live = false;
  if (now < jan1ThisYear) {
    target = jan1ThisYear;
  } else if (now.getMonth() === 0 && now.getDate() === 1) {
    live = true;
  } else {
    target = new Date(now.getFullYear() + 1, 0, 1);
  }
  if (live) {
    countdownLabel.textContent = fill(t('cdLive'), { year: CONFIG.year });
    cdD.textContent = '00';
    cdH.textContent = '00';
    cdM.textContent = '00';
    cdS.textContent = '00';
    return;
  }
  countdownLabel.textContent = fill(t('cdLabel'), { year: target.getFullYear() });
  let diff = Math.max(0, target - now);
  const days = Math.floor(diff / 86400000);
  diff %= 86400000;
  const hours = Math.floor(diff / 3600000);
  diff %= 3600000;
  const mins = Math.floor(diff / 60000);
  const secs = Math.floor((diff % 60000) / 1000);
  const pad = (n) => String(n).padStart(2, '0');
  cdD.textContent = pad(days);
  cdH.textContent = pad(hours);
  cdM.textContent = pad(mins);
  cdS.textContent = pad(secs);
}
setInterval(tickCountdown, 1000);

// ====== RECEIVER / MESSAGE ======
function renderReceiver(name, animate = true) {
  const cleanName = name && name.trim() ? name.trim() : t('dearFriend');
  state.receiverName = cleanName;
  receiverDisplay.textContent = '';
  receiverDisplay.appendChild(document.createTextNode(`${t('greetingPrefix')}, `));
  const nameSpan = document.createElement('span');
  nameSpan.className = 'name-anim';
  [...cleanName].forEach((ch, i) => {
    const chSpan = document.createElement('span');
    chSpan.className = animate && !reducedMotion ? 'name-char' : '';
    if (animate && !reducedMotion) chSpan.style.animationDelay = `${i * 45}ms`;
    chSpan.textContent = ch === ' ' ? ' ' : ch;
    nameSpan.appendChild(chSpan);
  });
  receiverDisplay.appendChild(nameSpan);
  receiverDisplay.appendChild(document.createTextNode('!'));
}

function currentSender() {
  return customSenderInput.value.trim() || senderName;
}
function updateCustomMsgDisplay() {
  customMsgDisplay.textContent = state.customMessage.trim() || t('defaultMsg');
}
function updateCharCount() {
  msgCharCount.textContent = `${customMsgInput.value.length}/${CONFIG.maxMessageLength}`;
}

function generateWish() {
  const tone = WISH_TEMPLATES[state.lang][wishToneSelect.value] || WISH_TEMPLATES[state.lang].heartfelt;
  let idx = Math.floor(Math.random() * tone.length);
  if (tone.length > 1 && idx === state.lastWishIdx) idx = (idx + 1) % tone.length;
  state.lastWishIdx = idx;
  const text = fill(tone[idx], {
    name: state.receiverName || customToInput.value.trim() || t('dearFriend'),
    sender: currentSender(),
    year: CONFIG.year,
  }).slice(0, CONFIG.maxMessageLength);
  customMsgInput.value = text;
  state.customMessage = text;
  updateCharCount();
  updateCustomMsgDisplay();
  renderQR();
  showToast(state.lang === 'hi' ? '✨ Nayi wish taiyaar hai!' : '✨ Your new wish is ready!');
}

// ====== PHOTO ======
function currentPhotoSrc() {
  return state.photoDataUrl || state.photoExternal;
}
function updatePhotoUI() {
  const src = currentPhotoSrc();
  if (src) {
    cardPhoto.src = src;
    cardPhoto.classList.remove('hidden');
  } else {
    cardPhoto.classList.add('hidden');
    cardPhoto.removeAttribute('src');
  }
  removePhotoBtn.classList.toggle('hidden', !src);
  localPhotoNote.classList.toggle('hidden', !state.photoDataUrl);
}
cardPhoto.addEventListener('error', () => {
  cardPhoto.classList.add('hidden');
  removePhotoBtn.classList.add('hidden');
});
photoInput.addEventListener('change', () => {
  const file = photoInput.files && photoInput.files[0];
  if (!file) return;
  if (!file.type.startsWith('image/')) {
    showToast(state.lang === 'hi' ? 'Kripya image file chunein.' : 'Please choose an image file.');
    photoInput.value = '';
    return;
  }
  if (file.size > CONFIG.maxPhotoBytes) {
    showToast(state.lang === 'hi' ? 'Photo 5 MB se choti rakhein.' : 'Please keep the photo under 5 MB.');
    photoInput.value = '';
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    state.photoDataUrl = String(reader.result || '');
    state.photoExternal = '';
    updatePhotoUI();
    showToast(state.lang === 'hi' ? '📷 Photo card par lag gayi!' : '📷 Photo added to the card!');
  };
  reader.readAsDataURL(file);
});
removePhotoBtn.addEventListener('click', () => {
  state.photoDataUrl = '';
  state.photoExternal = '';
  photoInput.value = '';
  updatePhotoUI();
  renderQR();
});

// ====== FLIP + 3D TILT ======
function setFlipped(on) {
  flipInner.classList.toggle('flipped', on);
  flipBtnFront.setAttribute('aria-pressed', String(on));
  flipBtnPanel.setAttribute('aria-pressed', String(on));
  flipBackBtn.setAttribute('aria-pressed', String(on));
}
function toggleFlip() {
  setFlipped(!flipInner.classList.contains('flipped'));
}
flipBtnFront.addEventListener('click', toggleFlip);
flipBtnPanel.addEventListener('click', toggleFlip);
flipBackBtn.addEventListener('click', () => setFlipped(false));

if (finePointer && !reducedMotion) {
  tiltWrap.addEventListener('pointermove', (e) => {
    if (flipInner.classList.contains('flipped')) return;
    const rect = tiltWrap.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    tiltWrap.style.transform = `rotateX(${(-py * 7).toFixed(2)}deg) rotateY(${(px * 9).toFixed(2)}deg)`;
  });
  tiltWrap.addEventListener('pointerleave', () => {
    tiltWrap.style.transform = '';
  });
}

// ====== VOICE GREETING (speechSynthesis) ======
let voiceSpeaking = false;
function updateVoiceBtn() {
  if (!voiceBtn) return;
  if (!('speechSynthesis' in window)) {
    voiceBtn.disabled = true;
    voiceBtn.textContent = state.lang === 'hi' ? '🔊 Voice is device par nahi hai' : '🔊 Voice not available on this device';
    return;
  }
  voiceBtn.disabled = false;
  voiceBtn.textContent = voiceSpeaking ? t('voiceStop') : t('voiceBtn');
  voiceBtn.setAttribute('aria-pressed', String(voiceSpeaking));
}
voiceBtn.addEventListener('click', () => {
  if (!('speechSynthesis' in window)) return;
  if (voiceSpeaking || window.speechSynthesis.speaking) {
    window.speechSynthesis.cancel();
    voiceSpeaking = false;
    updateVoiceBtn();
    return;
  }
  const text = [
    `${t('greetingPrefix')}, ${state.receiverName || t('dearFriend')}!`,
    shayariPlainText(getShayaris()[currentShayariIdx]),
    customMsgDisplay.textContent,
  ].join(' ');
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = state.lang === 'hi' ? 'hi-IN' : 'en-US';
  utter.rate = 0.95;
  utter.onend = () => { voiceSpeaking = false; updateVoiceBtn(); };
  utter.onerror = () => { voiceSpeaking = false; updateVoiceBtn(); };
  voiceSpeaking = true;
  window.speechSynthesis.speak(utter);
  updateVoiceBtn();
});

// ====== BACKGROUND MUSIC (gentle WebAudio pluck loop, off by default) ======
let musicOn = false;
let musicCtx = null;
let musicTimer = null;
let musicStep = 0;
const MUSIC_PATTERN = [0, 2, 4, 5, 4, 2, 3, 4, 0, 2, 4, 5, 7, 5, 4, 2];
const MUSIC_NOTES = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];
function updateMusicBtn() {
  if (!musicBtn) return;
  musicBtn.textContent = musicOn ? t('musicOn') : t('musicBtn');
  musicBtn.setAttribute('aria-pressed', String(musicOn));
}
function playMusicNote(freq) {
  if (!musicCtx) return;
  const osc = musicCtx.createOscillator();
  const gain = musicCtx.createGain();
  osc.type = 'triangle';
  osc.frequency.value = freq;
  const now = musicCtx.currentTime;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.16, now + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
  osc.connect(gain);
  gain.connect(musicCtx.destination);
  osc.start(now);
  osc.stop(now + 0.6);
}
musicBtn.addEventListener('click', () => {
  if (musicOn) {
    musicOn = false;
    clearInterval(musicTimer);
    musicTimer = null;
    if (musicCtx) {
      musicCtx.close().catch(() => {});
      musicCtx = null;
    }
    updateMusicBtn();
    return;
  }
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) throw new Error('no audio');
    musicCtx = new AudioCtx();
    musicCtx.resume();
    musicOn = true;
    musicStep = 0;
    playMusicNote(MUSIC_NOTES[MUSIC_PATTERN[musicStep] % MUSIC_NOTES.length]);
    musicTimer = setInterval(() => {
      musicStep = (musicStep + 1) % MUSIC_PATTERN.length;
      playMusicNote(MUSIC_NOTES[MUSIC_PATTERN[musicStep] % MUSIC_NOTES.length]);
      if (musicStep % 4 === 0) {
        playMusicNote(MUSIC_NOTES[MUSIC_PATTERN[musicStep] % MUSIC_NOTES.length] / 2);
      }
    }, 620);
    updateMusicBtn();
  } catch (e) {
    showToast(state.lang === 'hi' ? 'Is browser mein music nahi chal paya.' : 'Music could not play in this browser.');
  }
});

// ====== SHARE URL / QR ======
function getBaseUrl() {
  return window.location.origin + window.location.pathname;
}
function buildShareUrl() {
  const sender = currentSender();
  const to = customToInput.value.trim();
  const q = new URLSearchParams();
  q.set('from', sender);
  if (to) q.set('to', to);
  if (state.theme !== 'midnight') q.set('theme', state.theme);
  if (state.lang === 'en') q.set('lang', 'en');
  if (state.customMessage.trim()) q.set('msg', state.customMessage.trim().slice(0, CONFIG.maxMessageLength));
  if (state.photoExternal) q.set('photo', state.photoExternal);
  return { sender, to, url: `${getBaseUrl()}?${q.toString()}` };
}

function renderQR() {
  if (typeof qrcode === 'undefined') return;
  try {
    const { url } = buildShareUrl();
    const qr = qrcode(0, 'M');
    qr.addData(url);
    qr.make();
    const count = qr.getModuleCount();
    const cell = 8;
    const quiet = 4;
    const size = (count + quiet * 2) * cell;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const g = c.getContext('2d');
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, size, size);
    g.fillStyle = '#111111';
    for (let r = 0; r < count; r++) {
      for (let col = 0; col < count; col++) {
        if (qr.isDark(r, col)) {
          g.fillRect((col + quiet) * cell, (r + quiet) * cell, cell, cell);
        }
      }
    }
    currentQrDataUrl = c.toDataURL('image/png');
    qrImgBack.src = currentQrDataUrl;
    qrImgPanel.src = currentQrDataUrl;
  } catch (e) {
    currentQrDataUrl = '';
  }
}
downloadQrBtn.addEventListener('click', () => {
  if (!currentQrDataUrl) renderQR();
  if (!currentQrDataUrl) {
    showToast(state.lang === 'hi' ? 'QR nahi ban paya.' : 'Could not create the QR code.');
    return;
  }
  const a = document.createElement('a');
  a.href = currentQrDataUrl;
  a.download = 'new-year-qr.png';
  a.click();
});

// ====== PNG POSTER EXPORT ======
function mulberry32(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function loadImage(src, crossOrigin) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (crossOrigin) img.crossOrigin = 'anonymous';
    // Never let a stalled image hang the poster download forever.
    const timer = setTimeout(() => reject(new Error('image load timed out')), 4000);
    img.onload = () => {
      clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      clearTimeout(timer);
      reject(new Error('image load failed'));
    };
    img.src = src;
  });
}
function roundRectPath(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}
function wrapText(g, text, x, y, maxWidth, lineHeight, maxLines) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (g.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
      if (lines.length >= maxLines) break;
    } else {
      line = test;
    }
  }
  if (line && lines.length < maxLines) lines.push(line);
  lines.forEach((l, i) => g.fillText(l, x, y + i * lineHeight));
  return y + lines.length * lineHeight;
}

async function downloadPoster() {
  const W = 1080;
  const H = 1350;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');
  const pal = THEMES[state.theme].canvas;

  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, pal.bg1);
  bg.addColorStop(1, pal.bg2);
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);

  const rand = mulberry32(2027);
  const dots = ['#ffd86f', '#ff6b6b', '#4ecdc4', '#ff9ff3', '#feca57', '#74b9ff', '#ffffff'];
  for (let i = 0; i < 160; i++) {
    g.globalAlpha = 0.25 + rand() * 0.65;
    g.fillStyle = dots[Math.floor(rand() * dots.length)];
    const r = 2 + rand() * 4;
    g.beginPath();
    g.arc(rand() * W, rand() * H, r, 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 1;
  // Simple sparkle fireworks in the top corners.
  [[150, 160, '#ffd86f'], [930, 150, '#4ecdc4']].forEach(([cx, cy, col]) => {
    g.strokeStyle = col;
    g.lineWidth = 5;
    for (let i = 0; i < 16; i++) {
      const a = (Math.PI * 2 * i) / 16;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * 34, cy + Math.sin(a) * 34);
      g.lineTo(cx + Math.cos(a) * 88, cy + Math.sin(a) * 88);
      g.stroke();
    }
  });

  g.textAlign = 'center';
  const grad = g.createLinearGradient(0, 0, W, 0);
  grad.addColorStop(0, pal.accent);
  grad.addColorStop(1, pal.accent2);

  let y = 168;
  g.fillStyle = grad;
  g.font = '900 96px "Segoe UI", system-ui, sans-serif';
  g.fillText('Happy New Year', W / 2, y);
  y += 128;
  g.font = '900 158px "Segoe UI", system-ui, sans-serif';
  g.fillText(CONFIG.year, W / 2, y);
  y += 92;

  g.fillStyle = pal.text;
  g.font = '800 58px "Segoe UI", system-ui, sans-serif';
  y = wrapText(g, `${t('greetingPrefix')}, ${state.receiverName || t('dearFriend')}!`, W / 2, y, 880, 68, 2) + 18;

  const photoSrc = currentPhotoSrc();
  let photoDrawn = false;
  if (photoSrc) {
    try {
      const img = await loadImage(photoSrc, !state.photoDataUrl);
      const pw = 640;
      const ph = 300;
      const px = (W - pw) / 2;
      g.save();
      roundRectPath(g, px, y, pw, ph, 28);
      g.clip();
      const scale = Math.max(pw / img.width, ph / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      g.drawImage(img, px + (pw - dw) / 2, y + (ph - dh) / 2, dw, dh);
      g.restore();
      g.strokeStyle = pal.accent;
      g.lineWidth = 4;
      roundRectPath(g, px, y, pw, ph, 28);
      g.stroke();
      photoDrawn = true;
      y += ph + 38;
    } catch (e) {
      // Photo could not be drawn (e.g. CORS) — the poster still downloads.
    }
  }

  g.fillStyle = pal.text;
  g.font = photoDrawn
    ? '400 38px "Segoe UI", system-ui, sans-serif'
    : '400 42px "Segoe UI", system-ui, sans-serif';
  const shayari = shayariPlainText(getShayaris()[currentShayariIdx]);
  y = wrapText(g, shayari, W / 2, y, 880, photoDrawn ? 52 : 58, photoDrawn ? 4 : 6) + 14;

  // Only add the custom message when there is room left above the sender
  // line and the QR block in the bottom-right corner.
  if (y < H - 330) {
    g.fillStyle = pal.muted;
    g.font = 'italic 400 34px "Segoe UI", system-ui, sans-serif';
    y = wrapText(g, customMsgDisplay.textContent, W / 2, y, 880, 46, photoDrawn ? 2 : 3) + 18;
  }

  g.fillStyle = pal.accent;
  g.font = '700 40px "Segoe UI", system-ui, sans-serif';
  const senderY = Math.min(y + 12, currentQrDataUrl ? H - 252 : H - 150);
  g.fillText(`— ${currentSender()}`, W / 2, senderY);

  if (currentQrDataUrl) {
    try {
      const qrImg = await loadImage(currentQrDataUrl, false);
      const qs = 168;
      g.fillStyle = '#ffffff';
      g.fillRect(W - qs - 62, H - qs - 62, qs + 24, qs + 24);
      g.drawImage(qrImg, W - qs - 50, H - qs - 50, qs, qs);
    } catch (e) {}
  }

  const a = document.createElement('a');
  a.href = c.toDataURL('image/png');
  a.download = `happy-new-year-${CONFIG.year}.png`;
  a.click();
}
downloadPngBtn.addEventListener('click', async () => {
  try {
    await downloadPoster();
    showToast(state.lang === 'hi' ? '⬇️ PNG poster download ho gaya!' : '⬇️ PNG poster downloaded!');
  } catch (e) {
    showToast(state.lang === 'hi' ? 'PNG nahi ban paya — dobara try karein.' : 'Could not create the PNG — please try again.');
  }
});

// ====== PRINT / PDF ======
function populatePrint() {
  printReceiver.textContent = `${t('greetingPrefix')}, ${state.receiverName || t('dearFriend')}!`;
  printShayari.textContent = shayariPlainText(getShayaris()[currentShayariIdx]);
  printMsg.textContent = customMsgDisplay.textContent;
  printSender.textContent = `— ${currentSender()}`;
}
printBtn.addEventListener('click', () => {
  populatePrint();
  window.print();
});

// ====== REVEAL ======
function revealWish(name) {
  const cleanName = name && name.trim() ? name.trim() : '';
  renderReceiver(cleanName || t('dearFriend'));
  state.hasRevealed = true;
  showCard(wishCard);
  if (cleanName) {
    try {
      localStorage.setItem('ny_viewer_name', cleanName);
    } catch (e) {}
    customSenderInput.value = cleanName;
  }
  senderDisplay.textContent = urlSender || CONFIG.defaultSender;
  currentShayariIdx = Math.floor(Math.random() * getShayaris().length);
  renderShayari();
  updateCustomMsgDisplay();
  updatePhotoUI();
  renderQR();
  bumpStat('reveals');
  if (!reducedMotion) {
    try {
      wishCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (e) {}
  }
  try {
    receiverDisplay.setAttribute('tabindex', '-1');
    receiverDisplay.focus({ preventScroll: true });
  } catch (e) {}
  launchGrandCelebration();
}

// ====== EVENTS ======
openWishBtn.addEventListener('click', () => {
  playCelebrationChime();
  revealWish(viewerNameInput.value);
});
viewerNameInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    playCelebrationChime();
    revealWish(viewerNameInput.value);
  }
});
skipBtn.addEventListener('click', () => {
  playCelebrationChime();
  revealWish('');
});
nextShayariBtn.addEventListener('click', () => {
  currentShayariIdx = (currentShayariIdx + 1) % getShayaris().length;
  renderShayari();
  spawnConfetti(35);
});
celebrateBtn.addEventListener('click', () => {
  playCelebrationChime();
  launchGrandCelebration();
});
langHiBtn.addEventListener('click', () => applyLang('hi'));
langEnBtn.addEventListener('click', () => applyLang('en'));
generateWishBtn.addEventListener('click', generateWish);

customMsgInput.addEventListener('input', () => {
  state.customMessage = customMsgInput.value;
  updateCharCount();
  updateCustomMsgDisplay();
});
customSenderInput.addEventListener('input', () => {
  // Keep the card's "from" line in sync with the personalise field.
  senderDisplay.textContent = customSenderInput.value.trim() || senderName;
  renderQR();
});
customToInput.addEventListener('input', () => {
  renderQR();
});

whatsappShareBtn.addEventListener('click', () => {
  const { sender, to, url } = buildShareUrl();
  bumpStat('shares');
  let message;
  if (state.lang === 'en') {
    message = to
      ? `✨ *Happy New Year ${CONFIG.year}, ${to}!* 🎆\n\n*${sender}* has made a special surprise card in your name — open it now 👇\n${url}`
      : `✨ *${sender}* has sent you a special *Happy New Year ${CONFIG.year}* surprise! 🎁🎆\n\nClick below to see your greeting 👇\n${url}`;
  } else if (to) {
    message = `✨ *Happy New Year ${CONFIG.year}, ${to}!* 🎆\n\n*${sender}* ne aapke naam se ek special surprise card banaya hai, abhi kholein 👇\n${url}`;
  } else {
    message = `✨ *${sender}* ne aapke liye ek khaas *Happy New Year ${CONFIG.year}* surprise bheja hai! 🎁🎆\n\nApna naam dekhne ke liye niche click karein 👇\n${url}`;
  }
  window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank');
});

copyLinkBtn.addEventListener('click', async () => {
  const { url } = buildShareUrl();
  if (await copyText(url)) {
    bumpStat('copies');
    showToast(state.lang === 'hi' ? 'Status link copy ho gaya!' : 'Status link copied!');
  } else {
    showToast(state.lang === 'hi' ? 'URL bar se link copy kar lein.' : 'Please copy the link from the address bar.');
  }
});

openBulkBtn.addEventListener('click', () => showCard(bulkCard));
backToWishBtn.addEventListener('click', () => {
  if (state.hasRevealed) {
    showCard(wishCard);
  } else {
    showCard(entryCard);
  }
});

// ====== BULK LINK GENERATOR ======
generateBulkBtn.addEventListener('click', () => {
  const bulkSender = bulkSenderInput.value.trim() || CONFIG.defaultSender;
  const seen = new Set();
  const rawNames = [];
  bulkNamesInput.value.split(/[\n,;]+/).forEach((n) => {
    const name = n.trim();
    const key = name.toLowerCase();
    if (name && !seen.has(key)) {
      seen.add(key);
      rawNames.push(name);
    }
  });

  if (rawNames.length === 0) {
    showToast(state.lang === 'hi' ? 'Kam se kam ek dost ka naam likhein!' : 'Please enter at least one friend’s name!');
    return;
  }

  bulkList.innerHTML = '';
  generatedBulkRows = [];
  const fragment = document.createDocumentFragment();

  rawNames.forEach((friendName) => {
    const q = new URLSearchParams();
    q.set('to', friendName);
    q.set('from', bulkSender);
    if (state.theme !== 'midnight') q.set('theme', state.theme);
    if (state.lang === 'en') q.set('lang', 'en');
    const personalUrl = `${getBaseUrl()}?${q.toString()}`;
    const waText =
      state.lang === 'en'
        ? `✨ *Happy New Year ${CONFIG.year}, ${friendName}!* 🎆\n\n*${bulkSender}* has made a special surprise card in your name — open it now 👇\n${personalUrl}`
        : `✨ *Happy New Year ${CONFIG.year}, ${friendName}!* 🎆\n\n*${bulkSender}* ne aapke naam se ek special surprise card banaya hai, abhi kholein 👇\n${personalUrl}`;
    generatedBulkRows.push(`${friendName}: ${personalUrl}`);

    const row = document.createElement('div');
    row.className = 'bulk-item';

    const nameEl = document.createElement('div');
    nameEl.className = 'bulk-name';
    nameEl.textContent = friendName;

    const actions = document.createElement('div');
    actions.className = 'bulk-actions';

    const waBtn = document.createElement('button');
    waBtn.className = 'mini-btn mini-wa';
    waBtn.textContent = 'WhatsApp';
    waBtn.addEventListener('click', () => {
      bumpStat('shares');
      window.open(`https://wa.me/?text=${encodeURIComponent(waText)}`, '_blank');
    });

    const cpBtn = document.createElement('button');
    cpBtn.className = 'mini-btn mini-copy';
    cpBtn.textContent = 'Copy';
    cpBtn.addEventListener('click', async () => {
      if (await copyText(personalUrl)) {
        bumpStat('copies');
        showToast(state.lang === 'hi' ? `${friendName} ka link copy ho gaya!` : `${friendName}’s link copied!`);
      } else {
        showToast(state.lang === 'hi' ? 'Copy nahi ho paya — link manually copy kar lein.' : 'Copy failed — please copy the link manually.');
      }
    });

    actions.appendChild(waBtn);
    actions.appendChild(cpBtn);
    row.appendChild(nameEl);
    row.appendChild(actions);
    fragment.appendChild(row);
  });

  bulkList.appendChild(fragment);
  copyAllBulkBtn.classList.remove('hidden');
  downloadBulkBtn.classList.remove('hidden');
  bulkCount.textContent =
    state.lang === 'hi' ? `${rawNames.length} personalized links ready!` : `${rawNames.length} personalized links ready!`;
  bulkCount.classList.remove('hidden');
  bumpStat('bulkLinks', rawNames.length);
  showToast(state.lang === 'hi' ? `${rawNames.length} personalized links ready!` : `${rawNames.length} personalized links ready!`);
});

copyAllBulkBtn.addEventListener('click', async () => {
  if (!generatedBulkRows.length) return;
  if (await copyText(generatedBulkRows.join('\n'))) {
    bumpStat('copies');
    showToast(state.lang === 'hi' ? 'Saare links copy ho gaye!' : 'All links copied!');
  } else {
    showToast(state.lang === 'hi' ? 'Copy nahi ho paya — links manually copy kar lein.' : 'Copy failed — please copy the links manually.');
  }
});

downloadBulkBtn.addEventListener('click', () => {
  if (!generatedBulkRows.length) return;
  const blob = new Blob([generatedBulkRows.join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'new-year-bulk-links.txt';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
});

// ====== FIREWORKS + CONFETTI CANVAS ENGINE ======
const canvas = document.getElementById('fxCanvas');
const ctx = canvas.getContext('2d');
let sparks = [];
let confetti = [];
const palette = ['#ffd86f', '#ff6b6b', '#4ecdc4', '#ff9ff3', '#feca57', '#74b9ff', '#ffffff'];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function createFirework(x, y) {
  const count = 42;
  const color = palette[Math.floor(Math.random() * palette.length)];
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.18;
    const speed = Math.random() * 4.8 + 1.5;
    sparks.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      alpha: 1,
      decay: Math.random() * 0.017 + 0.011,
      color,
      size: Math.random() * 2.5 + 1.4,
    });
  }
}

function spawnConfetti(amount = 65) {
  for (let i = 0; i < amount; i++) {
    confetti.push({
      x: Math.random() * canvas.width,
      y: -15 - Math.random() * 120,
      vx: (Math.random() - 0.5) * 2.5,
      vy: Math.random() * 2.6 + 1.8,
      w: Math.random() * 8 + 5,
      h: Math.random() * 5 + 3,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.15,
      color: palette[Math.floor(Math.random() * palette.length)],
      alpha: 1,
    });
  }
}

function launchGrandCelebration() {
  spawnConfetti(80);
  for (let i = 0; i < 5; i++) {
    setTimeout(() => {
      createFirework(
        Math.random() * canvas.width * 0.8 + canvas.width * 0.1,
        Math.random() * canvas.height * 0.45 + canvas.height * 0.08,
      );
    }, i * 240);
  }
}

if (!reducedMotion) {
  setInterval(() => {
    createFirework(
      Math.random() * canvas.width * 0.8 + canvas.width * 0.1,
      Math.random() * canvas.height * 0.5 + canvas.height * 0.08,
    );
  }, 1150);
}

function animate() {
  // Fade previous frame toward transparent (instead of painting over the
  // page gradient) so firework trails persist but the CSS backdrop shows.
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.globalCompositeOperation = 'source-over';

  for (let i = sparks.length - 1; i >= 0; i--) {
    const p = sparks[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.04;
    p.alpha -= p.decay;
    if (p.alpha <= 0) {
      sparks.splice(i, 1);
    } else {
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  for (let i = confetti.length - 1; i >= 0; i--) {
    const c = confetti[i];
    c.x += c.vx;
    c.y += c.vy;
    c.rot += c.rotSpeed;
    if (c.y > canvas.height + 20) {
      confetti.splice(i, 1);
    } else {
      ctx.save();
      ctx.globalAlpha = c.alpha;
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      ctx.restore();
    }
  }

  ctx.globalAlpha = 1;
  requestAnimationFrame(animate);
}
animate();

// ====== INIT (themes, language, countdown) ======
buildThemePicker();
applyTheme(state.theme, false);
applyLang(state.lang, false);
updateCharCount();
updatePhotoUI();
tickCountdown();
renderStats();
try {
  const saved = localStorage.getItem('ny_viewer_name');
  if (saved && !urlReceiver) viewerNameInput.value = saved;
} catch (e) {}

// ====== PWA (offline cache for this page only) ======
if ('serviceWorker' in navigator && /^https?:$/.test(window.location.protocol)) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./new-year-sw.js').catch(() => {});
  });
}

// Routing on load is LAST (after the canvas engine above is initialized, so a
// direct ?to= link can reveal the wish and celebrate immediately — calling
// revealWish() earlier hit a TDZ ReferenceError on `confetti`).
if (isAdminMode) {
  showCard(bulkCard);
} else if (urlReceiver) {
  bumpStat('views');
  revealWish(urlReceiver);
} else {
  showCard(entryCard);
}
