// Occasion Studio — birthday, anniversary, housewarming, baby shower,
// wedding, engagement. Pick an occasion, pick a theme, type a name, and
// send one clean short link that opens with a surprise, a shayari, a
// prayer and a spoken wish. Photos stay on the sender's device; the link
// carries only non-default values (same clean-link rules as the New Year
// card). All state is local: personalisation comes from the URL query
// (?occasion= ?to= ?from= ?theme= ?lang= ?msg= ?status=1).

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

const CONFIG = {
  defaultSender: 'Abhishek',
  maxMessageLength: 200,
  maxPhotoBytes: 5 * 1024 * 1024,
};
const params = new URLSearchParams(window.location.search);
const reducedMotion =
  window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const store = {
  get(k) {
    try { return localStorage.getItem('occ_' + k); } catch (e) { return null; }
  },
  set(k, v) {
    try { localStorage.setItem('occ_' + k, v); } catch (e) {}
  },
  remove(k) {
    try { localStorage.removeItem('occ_' + k); } catch (e) {}
  },
};

// ====== OCCASIONS (last wish in each list is the prayer) ======
const OCCASIONS = [
  {
    id: 'birthday',
    emoji: '🎂',
    floats: ['🎈', '🎂', '🧁', '🎉', '⭐'],
    hi: {
      name: 'जन्मदिन',
      title: 'जन्मदिन मुबारक',
      tag: 'केक, गुब्बारे और ढेर सारी खुशियाँ',
      wishes: [
        'जन्मदिन मुबारक हो {name}! आपकी ज़िंदगी में रंग, हँसी और मीठे पल हमेशा बने रहें। 🎂',
        'Happy Birthday {name}! 🎉 आज का दिन सिर्फ़ आपका है — केक खाइए, मुस्कुराइए और चमकते रहिए।',
        'हर साल आप और ख़ास बनते जाते हैं {name}! जन्मदिन पर ईश्वर आपको लंबी उम्र और अपार खुशियाँ दें। 🎈',
        '🙏 हे भगवान, {name} को हमेशा स्वस्थ, ख़ुश और सफल रखें। जन्मदिन मुबारक हो! 🎂',
      ],
    },
    en: {
      name: 'Birthday',
      title: 'Happy Birthday',
      tag: 'Cake, balloons and lots of joy',
      wishes: [
        'Happy Birthday {name}! May your life be filled with colour, laughter and sweet moments. 🎂',
        'Happy Birthday {name}! Today is all about you — eat cake, smile big and shine on. 🎉',
        'Every year you become more wonderful, {name}! Wishing you health, love and endless cake. 🎈',
        '🙏 God bless you, {name} — may you always stay healthy, happy and successful. Happy Birthday! 🎂',
      ],
    },
  },
  {
    id: 'anniversary',
    emoji: '💞',
    floats: ['💖', '💞', '🌹', '🥂', '✨'],
    hi: {
      name: 'सालगिरह',
      title: 'शादी की सालगिरह मुबारक',
      tag: 'प्यार का हर साल और गहरा',
      wishes: [
        'शादी की सालगिरह मुबारक हो {name}! आपका साथ यूँ ही हमेशा बना रहे, हर साल प्यार और बढ़ता जाए। 💞',
        'Happy Anniversary {name}! 🥂 आप दोनों की जोड़ी यूँ ही चमकती रहे — हँसी, प्यार और साथ हमेशा।',
        'हर साल की तरह इस साल भी आपका प्यार और गहरा हुआ {name}! सालगिरह की ढेरों बधाइयाँ। 🌹',
        '🙏 भगवान आप दोनों को हमेशा ख़ुश, स्वस्थ और साथ रखें। शादी की सालगिरह मुबारक हो {name}! 💞',
      ],
    },
    en: {
      name: 'Anniversary',
      title: 'Happy Anniversary',
      tag: 'Every year, love grows deeper',
      wishes: [
        'Happy Anniversary {name}! May your togetherness always stay strong, and may your love grow deeper every year. 💞',
        'Happy Anniversary {name}! 🥂 Wishing you both a lifetime of laughter, love and sweet adventures.',
        'Another year, another beautiful chapter for you two, {name}! Congratulations on your anniversary. 🌹',
        '🙏 God bless you both with health, happiness and a lifetime together. Happy Anniversary, {name}! 💞',
      ],
    },
  },
  {
    id: 'housewarming',
    emoji: '🏡',
    floats: ['🪔', '🏡', '🌼', '⭐', '🗝️'],
    hi: {
      name: 'गृह प्रवेश',
      title: 'गृह प्रवेश मुबारक',
      tag: 'नया घर, नई खुशियों की शुरुआत',
      wishes: [
        'गृह प्रवेश की हार्दिक बधाई हो {name}! नया घर खुशियों, शांति और समृद्धि से भरा रहे। 🏡',
        'New home, new beginnings {name}! 🏡 आपके नए घर में हँसी और रौनक हमेशा बनी रहे।',
        'आँगन में तुलसी, घर में रौशनी हो {name}! गृह प्रवेश की शुभकामनाएँ। 🪔',
        '🙏 भगवान आपके नए घर को सुख-शांति और समृद्धि दें। गृह प्रवेश मुबारक हो {name}! 🏡',
      ],
    },
    en: {
      name: 'Housewarming',
      title: 'Happy Housewarming',
      tag: 'A new home, a new beginning',
      wishes: [
        'Congratulations on your new home, {name}! 🏡 May it be filled with laughter, peace and prosperity.',
        'New home, new beginnings, {name}! Wishing you warm memories in every corner. 🪔',
        'A house becomes a home with love — wishing you a beautiful new chapter, {name}! 🌼',
        '🙏 God bless your new home with health, happiness and abundance. Happy Housewarming, {name}! 🏡',
      ],
    },
  },
  {
    id: 'baby',
    emoji: '👶',
    floats: ['🍼', '⭐', '☁️', '🧸', '💫'],
    hi: {
      name: 'बेबी शावर',
      title: 'गोद भराई मुबारक',
      tag: 'नन्हा मेहमान आने वाला है',
      wishes: [
        'गोद भराई की ढेरों बधाइयाँ {name}! आने वाला नन्हा मेहमान ढेर सारी खुशियाँ लेकर आए। 👶',
        'Baby shower की बधाई हो {name}! 🍼 माँ और नन्हे मेहमान दोनों स्वस्थ और ख़ुश रहें।',
        'छोटे कदमों की आहट आने वाली है {name}! घर में प्यार और रौनक दोगुनी होगी। 🧸',
        '🙏 भगवान माँ और बच्चे को हमेशा स्वस्थ और सुरक्षित रखें। गोद भराई मुबारक हो {name}! 👶',
      ],
    },
    en: {
      name: 'Baby Shower',
      title: 'Happy Baby Shower',
      tag: 'A tiny miracle is on the way',
      wishes: [
        'Congratulations, {name}! 👶 A tiny miracle is on the way — wishing you both health and joy.',
        'Happy baby shower, {name}! 🍼 May your little one arrive with bundles of love and laughter.',
        'Tiny feet, tiny hands, endless love ahead, {name}! Congratulations! 🧸',
        '🙏 God bless the mother and baby with health and happiness always. Happy Baby Shower, {name}! 👶',
      ],
    },
  },
  {
    id: 'wedding',
    emoji: '💒',
    floats: ['🌸', '💍', '🥂', '💞', '✨'],
    hi: {
      name: 'शादी',
      title: 'शादी मुबारक हो',
      tag: 'दो दिलों का संगम',
      wishes: [
        'शादी की हार्दिक बधाई हो {name}! आप दोनों की ज़िंदगी प्यार और खुशियों से भरी रहे। 💒',
        'Happy Wedding {name}! 💍 दो दिलों का संगम हमेशा मुस्कुराता रहे।',
        'आज का दिन हमेशा याद रहेगा {name}! आप दोनों को ज़िंदगी भर का साथ मुबारक। 🌸',
        '🙏 भगवान आप दोनों को हमेशा ख़ुश और साथ रखें। शादी मुबारक हो {name}! 💒',
      ],
    },
    en: {
      name: 'Wedding',
      title: 'Happy Wedding',
      tag: 'Two hearts, one journey',
      wishes: [
        'Congratulations on your wedding, {name}! 💒 May your life together be full of love and joy.',
        'Happy Wedding {name}! 💍 Two hearts, one beautiful journey — wishing you always.',
        'Today begins your forever, {name}! Wishing you a lifetime of laughter and love. 🌸',
        '🙏 God bless you both with a lifetime of happiness together. Happy Wedding, {name}! 💒',
      ],
    },
  },
  {
    id: 'engagement',
    emoji: '💍',
    floats: ['💍', '✨', '🌹', '💖', '🥂'],
    hi: {
      name: 'सगाई',
      title: 'सगाई मुबारक हो',
      tag: 'अंगूठियों का वादा, प्यार की शुरुआत',
      wishes: [
        'सगाई की हार्दिक बधाई हो {name}! अंगूठियों की तरह आपका प्यार हमेशा चमकता रहे। 💍',
        'Engagement की बधाई हो {name}! ✨ आज से एक ख़ूबसूरत सफ़र शुरू हो गया है।',
        'दो दिलों की सगाई, दो परिवारों का संगम {name}! ढेरों शुभकामनाएँ। 💖',
        '🙏 भगवान आपकी जोड़ी को हमेशा सलामत रखें। सगाई मुबारक हो {name}! 💍',
      ],
    },
    en: {
      name: 'Engagement',
      title: 'Happy Engagement',
      tag: 'A sparkling promise begins',
      wishes: [
        'Congratulations on your engagement, {name}! 💍 May your love sparkle like the ring.',
        'Happy Engagement {name}! ✨ A beautiful journey begins today — wishing you both joy.',
        'Two hearts, one promise, {name}! Heartiest congratulations on your engagement. 💖',
        '🙏 God bless your bond with love and happiness always. Happy Engagement, {name}! 💍',
      ],
    },
  },
];
const OCC_MAP = Object.fromEntries(OCCASIONS.map((o) => [o.id, o]));
const THEMES = ['midnight', 'royal', 'pastel', 'ocean'];

// ====== UI STRINGS ======
const I18N = {
  hi: {
    brandSub: 'HAR MAUKA · EK KHAAS WISH',
    navOccasions: 'Occasions',
    navStudio: 'Studio',
    navShare: 'Share',
    heroBadge: '🎉 Birthday se Baby Shower tak — sab ek jagah!',
    heroTitle: 'Har mauka, ek khaas wish! 🎂',
    heroSub:
      'Occasion chunein, theme lagayein, naam likhein — aur ek chhota sa personal link bhej dein. Dusra phone kholega to surprise, shayari aur awaaz mein wish milegi!',
    heroPick: 'Occasion chunein',
    heroCelebrate: 'Celebrate karein',
    occTitle: '🎂 Kaunsa mauka hai?',
    occSub: 'Ek occasion chunein — card, wishes aur animation usi ke hisaab se badal jayega.',
    studioTitle: '✨ Apna card banayein',
    studioSub: 'Naam, theme aur message badlein — card, QR aur share link turant update hoga.',
    toLabel: 'Kiske liye? (Receiver ka naam)',
    toPh: 'Jaise: Priya',
    fromLabel: 'Kisne bheja? (Aapka naam)',
    themeLabel: 'Theme',
    themeMidnight: 'Midnight Gold',
    themeRoyal: 'Royal Purple',
    themePastel: 'Pastel Blossom',
    themeOcean: 'Ocean Breeze',
    msgLabel: 'Khaas sandesh (card ke peeche chhapega)',
    msgHint:
      'Ye message personal link mein bhi jayega. Photo link mein nahi jati — sirf aapke device par dikhti hai.',
    photoLabel: 'Photo (sirf preview ke liye)',
    photoPick: 'Photo chunein',
    removePhoto: 'Photo hatayein',
    photoNote: 'Photo is device par hi rahegi — share link mein nahi jayegi.',
    shuffleBtn: 'Nai shayari',
    backTitle: '💌 Khaas sandesh',
    qrCaption: 'QR scan karke yehi card kholein 📱',
    celebrateBtn: 'Celebrate!',
    voiceBtn: 'Wish sunayein',
    flipBtn: 'Card flip karein',
    flipBackBtn: 'Wapas front',
    downloadQrBtn: 'QR download',
    withLove: 'Pyar ke saath,',
    forName: '🎁 प्रिय {name} के लिए',
    dearFriend: 'दोस्त',
    emptyMsg: 'Yahan aapka khaas sandesh dikhega — left side mein kuch likhein! 💌',
    flipHint: 'Card par "Flip" dabayein — peeche QR aur aapka sandesh milega.',
    shareTitle: '🔗 Share karein',
    shareSub:
      'Har dost ke liye uske naam wala link banayein, ya ek status link sabke liye.',
    personalTitle: 'Naam wala personal link',
    personalDesc:
      'Friend ka naam likhein — uske naam ki khaas wish wala link banega aur copy ho jayega.',
    personalPh: 'Jaise: Rahul, Priya, Mummy…',
    personalLabel: 'Friend ka naam',
    downloadPng: 'Card PNG download',
    genBtn: 'Personal link banayein',
    waPersonalBtn: 'WhatsApp par bhejein',
    quickTitle: 'Turant share',
    quickDesc:
      'Abhi jo card dikh raha hai, wahi link share hoga — naam wali input se naam jud jayega.',
    waBtn: 'WhatsApp par share karein',
    copyLinkBtn: 'Link copy karein',
    statusCopyBtn: 'Status text copy karein',
    shareNote:
      'Clean chhota link jata hai — koi faltu data nahi. Purani links bhi chalti rahengi.',
    footerNote:
      'Made with ❤️ — photo aur drafts sirf aapke device par rehte hain, kuch upload nahi hota.',
    backHome: '🏠 Home',
    receiverCtaSub: 'Ye wish khaas aapke liye bheji gayi hai 💝',
    receiverCtaBtn: '✨ Apni khud ki wish banayein',
    surpriseTitle: '🎆 Welcome {name}!',
    surpriseSub: 'Aapke naam ek khaas surprise hai... 🎁',
    surpriseTitleStatus: '🎆 Tumhare naam ki wish!',
    surpriseSubStatus: 'Apna naam likho, ya bina naam ke surprise kholo 👇',
    surpriseTap: '🎁 Surprise kholein',
    surpriseTapStatus: '🎁 Meri wish kholo',
    surpriseGeneric: 'Bina naam ke surprise kholein 🙂',
    surpriseNamePh: 'Apna naam likhein…',
    surpriseNote: 'Sirf aapke liye banaya gaya hai 💝',
    speechEnd: 'ढेर सारी शुभकामनाएँ!',
    statusLine:
      'Upar wale link ko kholo — tumhare naam ki khaas wish, shayari aur prarthana tumhara intezaar kar rahi hai! 👇',
    linkCopied: 'Link copy ho gaya! 🔗',
    statusCopied: 'Status text copy ho gaya! 📋',
    personalCopied: '🎉 {name} ke naam ka link copy ho gaya!',
    nameNeeded: 'Pehle naam likhein 🙂',
    noVoice: 'Is browser mein awaaz uplabdh nahi hai.',
    qrFail: 'QR nahi ban paya.',
    photoTooBig: 'Photo zyada badi hai (max 5 MB).',
    photoAdded: 'Photo lag gayi! 📷',
  },
  en: {
    brandSub: 'EVERY OCCASION · ONE SPECIAL WISH',
    navOccasions: 'Occasions',
    navStudio: 'Studio',
    navShare: 'Share',
    heroBadge: '🎉 Birthday to baby shower — all in one place!',
    heroTitle: 'Every occasion, one special wish! 🎂',
    heroSub:
      'Pick an occasion, apply a theme, type a name — and send one tiny personal link. On the other phone it opens with a surprise, a shayari and a spoken wish!',
    heroPick: 'Pick an occasion',
    heroCelebrate: 'Celebrate',
    occTitle: '🎂 What are we celebrating?',
    occSub: 'Choose an occasion — the card, wishes and animation will adapt to it.',
    studioTitle: '✨ Create your card',
    studioSub: 'Change the name, theme or message — the card, QR and share link update instantly.',
    toLabel: "Who is it for? (Receiver's name)",
    toPh: 'e.g. Priya',
    fromLabel: 'Sent by whom? (Your name)',
    themeLabel: 'Theme',
    themeMidnight: 'Midnight Gold',
    themeRoyal: 'Royal Purple',
    themePastel: 'Pastel Blossom',
    themeOcean: 'Ocean Breeze',
    msgLabel: 'Special message (printed on the card back)',
    msgHint:
      'This message also travels in the personal link. Photos never enter the link — they stay on your device.',
    photoLabel: 'Photo (preview only)',
    photoPick: 'Choose photo',
    removePhoto: 'Remove photo',
    photoNote: 'The photo stays on this device — it is not included in the share link.',
    shuffleBtn: 'New shayari',
    backTitle: '💌 Special message',
    qrCaption: 'Scan the QR to open this exact card 📱',
    celebrateBtn: 'Celebrate!',
    voiceBtn: 'Hear the wish',
    flipBtn: 'Flip the card',
    flipBackBtn: 'Back to front',
    downloadQrBtn: 'Download QR',
    withLove: 'With love,',
    forName: '🎁 For {name}',
    dearFriend: 'dear friend',
    emptyMsg: 'Your special message will appear here — write something on the left! 💌',
    flipHint: 'Tap "Flip" on the card — the back has your message and QR.',
    shareTitle: '🔗 Share it',
    shareSub: 'Make a name-based link for every friend, or one status link for everyone.',
    personalTitle: 'Personal link with a name',
    personalDesc:
      "Type a friend's name — a special wish link in their name will be created and copied.",
    personalPh: 'e.g. Rahul, Priya, Mom…',
    personalLabel: "Friend's name",
    downloadPng: 'Download card PNG',
    genBtn: 'Create personal link',
    waPersonalBtn: 'Send on WhatsApp',
    quickTitle: 'Quick share',
    quickDesc:
      'The card you see right now will be shared — the name field above joins the link.',
    waBtn: 'Share on WhatsApp',
    copyLinkBtn: 'Copy link',
    statusCopyBtn: 'Copy status text',
    shareNote: 'A clean short link is shared — no extra data. Old links keep working too.',
    footerNote:
      'Made with ❤️ — photos and drafts stay on your device, nothing is uploaded.',
    backHome: '🏠 Home',
    receiverCtaSub: 'This wish was sent specially for you 💝',
    receiverCtaBtn: '✨ Create your own wish',
    surpriseTitle: '🎆 Welcome {name}!',
    surpriseSub: 'A special surprise in your name is waiting… 🎁',
    surpriseTitleStatus: '🎆 A wish in your name!',
    surpriseSubStatus: 'Type your name, or open the surprise without a name 👇',
    surpriseTap: '🎁 Open the surprise',
    surpriseTapStatus: '🎁 Open my wish',
    surpriseGeneric: 'Open without a name 🙂',
    surpriseNamePh: 'Type your name…',
    surpriseNote: 'Made just for you 💝',
    speechEnd: 'Lots of love and best wishes!',
    statusLine:
      'Tap the link — a special wish with your name, a shayari and a prayer is waiting for you! 👇',
    linkCopied: 'Link copied! 🔗',
    statusCopied: 'Status text copied! 📋',
    personalCopied: '🎉 Link in {name}’s name copied!',
    nameNeeded: 'Please type a name first 🙂',
    noVoice: 'Voice is not available in this browser.',
    qrFail: 'Could not create the QR code.',
    photoTooBig: 'Photo is too large (max 5 MB).',
    photoAdded: 'Photo added! 📷',
  },
};

// ====== STATE ======
function cleanName(s) {
  return (s || '').trim().slice(0, 60);
}
function cleanMsg(s) {
  return (s || '').trim().slice(0, CONFIG.maxMessageLength);
}
const urlOccasion = OCC_MAP[params.get('occasion')] ? params.get('occasion') : null;
const storedOccasion = store.get('occasion');
const urlTheme = THEMES.includes(params.get('theme')) ? params.get('theme') : null;
const storedTheme = store.get('theme');
const urlLang = params.get('lang');
const storedLang = store.get('lang');
const urlSender = cleanName(params.get('from') || '');
const urlReceiver = cleanName(params.get('to') || '');
const urlStatus = params.get('status') === '1';
const urlAdmin = params.get('admin') === '1';
// Sender vs receiver: occasion/theme/naam/message options sirf creator (sender)
// ke paas. Shared link (?to= / ?status=1) kholne wala receiver hai — use sirf
// uski wish dikhegi. Sender dobara edit karne ke liye saaf URL ya &admin=1 khole.
const isReceiverVisit = !urlAdmin && (!!urlReceiver || urlStatus);
if (isReceiverVisit && document.body) document.body.classList.add('receiver-mode');
const state = {
  occasion: urlOccasion || (OCC_MAP[storedOccasion] ? storedOccasion : 'birthday'),
  theme: urlTheme || (THEMES.includes(storedTheme) ? storedTheme : 'midnight'),
  lang:
    urlLang === 'en' || urlLang === 'hi'
      ? urlLang
      : storedLang === 'en'
        ? 'en'
        : 'hi',
  customMessage: cleanMsg(params.get('msg') || ''),
  photoDataUrl: '',
  receiverName: urlReceiver,
  hasRevealed: false,
};
const senderName = urlSender || CONFIG.defaultSender;
let currentShayariIdx = 0;
let currentQrDataUrl = '';

// ====== ELEMENTS ======
const occasionGrid = $('#occasionGrid');
const toInput = $('#toInput');
const fromInput = $('#fromInput');
const msgInput = $('#msgInput');
const photoInput = $('#photoInput');
const photoThumb = $('#photoThumb');
const removePhotoBtn = $('#removePhotoBtn');
const flipInner = $('#flipInner');
const cardBadge = $('#cardBadge');
const cardPhotoWrap = $('#cardPhotoWrap');
const cardPhoto = $('#cardPhoto');
const receiverDisplay = $('#receiverDisplay');
const occasionBanner = $('#occasionBanner');
const shayariText = $('#shayariText');
const senderDisplay = $('#senderDisplay');
const customMsgDisplay = $('#customMsgDisplay');
const qrImg = $('#qrImg');
const flipBtn = $('#flipBtn');
const flipBackBtn = $('#flipBackBtn');
const langToggle = $('#langToggle');
const personalNameInput = $('#personalNameInput');
const personalLinkOut = $('#personalLinkOut');
const waPersonalBtn = $('#waPersonalBtn');
const surpriseOverlay = $('#surpriseOverlay');
const surpriseGift = $('#surpriseGift');
const surpriseHeading = $('#surpriseHeading');
const surpriseSub = $('#surpriseSub');
const surpriseNameInput = $('#surpriseNameInput');
const surpriseOpenBtn = $('#surpriseOpenBtn');
const surpriseGenericBtn = $('#surpriseGenericBtn');
const toast = $('#toast');

if (urlReceiver) toInput.value = urlReceiver;
if (urlSender) fromInput.value = urlSender;
msgInput.value = state.customMessage;

// ====== HELPERS ======
function t(key) {
  return (I18N[state.lang] && I18N[state.lang][key]) || I18N.hi[key] || key;
}
function fill(template, vars) {
  return String(template).replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
}
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}
let toastTimer = 0;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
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
function getOcc() {
  return OCC_MAP[state.occasion] || OCCASIONS[0];
}
function currentSender() {
  return (fromInput && fromInput.value.trim()) || senderName;
}
function displayName() {
  return state.receiverName.trim() || t('dearFriend');
}
function realReceiver() {
  return state.receiverName.trim().length > 1;
}
function resetShayari(preferPrayer) {
  const len = getOcc()[state.lang].wishes.length;
  currentShayariIdx = preferPrayer ? len - 1 : Math.floor(Math.random() * len);
}
function personalizedWish() {
  const list = getOcc()[state.lang].wishes;
  const idx = Math.min(Math.max(currentShayariIdx, 0), list.length - 1);
  return list[idx].split('{name}').join(displayName());
}

// ====== CLEAN SHARE URL (mirrors the New Year clean-link rules) ======
function getBaseUrl() {
  return window.location.origin + window.location.pathname;
}
function fitMessageForUrl(msg) {
  const MAX_ENCODED = 800;
  const trimmed = msg.trim();
  let out = trimmed;
  while (out && encodeURIComponent(out).length > MAX_ENCODED - 9) {
    out = Array.from(out).slice(0, -1).join('');
  }
  if (out !== trimmed) out = `${out.trimEnd()}…`;
  return out;
}
function buildShareUrl(extra, overrides) {
  const sender = (overrides && overrides.sender) || currentSender();
  const wantsStatus = !!(extra && extra.status);
  const to = wantsStatus ? '' : (overrides && overrides.to) || toInput.value.trim();
  const q = new URLSearchParams();
  if (state.occasion !== 'birthday') q.set('occasion', state.occasion);
  if (to) q.set('to', to);
  if (sender && sender !== CONFIG.defaultSender) q.set('from', sender);
  if (state.theme !== 'midnight') q.set('theme', state.theme);
  if (state.lang === 'en') q.set('lang', 'en');
  if (state.customMessage.trim()) q.set('msg', fitMessageForUrl(state.customMessage));
  if (extra) Object.entries(extra).forEach(([key, value]) => q.set(key, value));
  const qs = q.toString();
  return { sender, to, url: qs ? `${getBaseUrl()}?${qs}` : getBaseUrl() };
}
function buildStatusText() {
  const link = buildShareUrl({ status: '1' }).url;
  const occ = getOcc();
  const heading = `${occ.emoji} ${occ[state.lang].title}!`;
  return `${heading}\n${t('statusLine')}\n${link}`;
}
function renderQR() {
  if (typeof qrcode === 'undefined') return;
  try {
    const { url } = buildShareUrl();
    let qr = null;
    for (const level of ['M', 'L']) {
      try {
        qr = qrcode(0, level);
        qr.addData(url);
        qr.make();
        break;
      } catch (e) {
        qr = null;
      }
    }
    if (!qr) throw new Error('QR overflow');
    const count = qr.getModuleCount();
    const cell = 8;
    const quiet = 4;
    const size = (count + quiet * 2) * cell;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const g = c.getContext('2d');
    if (!g) return;
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, size, size);
    g.fillStyle = '#111111';
    for (let r = 0; r < count; r++) {
      for (let col = 0; col < count; col++) {
        if (qr.isDark(r, col)) {
          g.fillRect((quiet + col) * cell, (quiet + r) * cell, cell, cell);
        }
      }
    }
    currentQrDataUrl = c.toDataURL('image/png');
    if (qrImg) {
      qrImg.src = currentQrDataUrl;
      qrImg.classList.remove('qr-pop');
      void qrImg.offsetWidth;
      qrImg.classList.add('qr-pop');
    }
  } catch (e) {
    currentQrDataUrl = '';
  }
}

// ====== VOICE ======
function buildSpeechText() {
  const L = getOcc()[state.lang];
  const parts = [`${L.title}, ${displayName()}!`, personalizedWish()];
  if (state.customMessage.trim()) parts.push(state.customMessage.trim());
  parts.push(t('speechEnd'));
  return parts.join(' ');
}
function speak(text) {
  if (!('speechSynthesis' in window)) {
    showToast(t('noVoice'));
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = state.lang === 'hi' ? 'hi-IN' : 'en-US';
    u.rate = 1;
    u.pitch = 1.05;
    const voices = window.speechSynthesis.getVoices();
    const v = voices.find(
      (voice) => voice.lang && voice.lang.toLowerCase().startsWith(state.lang === 'hi' ? 'hi' : 'en'),
    );
    if (v) u.voice = v;
    window.speechSynthesis.speak(u);
  } catch (e) {}
}

// ====== CELEBRATION CANVAS (confetti + fireworks) ======
const fxCanvas = $('#fxCanvas');
const fxCtx = fxCanvas && fxCanvas.getContext ? fxCanvas.getContext('2d') : null;
let fxParticles = [];
let fxRunning = false;
function sizeFx() {
  if (!fxCanvas) return;
  fxCanvas.width = window.innerWidth;
  fxCanvas.height = window.innerHeight;
}
window.addEventListener('resize', sizeFx);
sizeFx();
function fxColors() {
  const cs = getComputedStyle(document.body);
  const a = cs.getPropertyValue('--accent').trim();
  const b = cs.getPropertyValue('--accent2').trim();
  return [a || '#f6d488', b || '#ff9ecb', '#ffffff', '#7dd3fc', '#f9a8d4'];
}
function launchCelebration() {
  if (reducedMotion || !fxCtx) return;
  const colors = fxColors();
  const W = fxCanvas.width;
  const H = fxCanvas.height;
  for (let i = 0; i < 110; i++) {
    fxParticles.push({
      kind: 'confetti',
      x: Math.random() * W,
      y: -20 - Math.random() * H * 0.35,
      vx: (Math.random() - 0.5) * 2.2,
      vy: 2 + Math.random() * 3.2,
      w: 5 + Math.random() * 6,
      h: 8 + Math.random() * 8,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.25,
      color: colors[i % colors.length],
      life: 1,
    });
  }
  for (let r = 0; r < 5; r++) {
    fxParticles.push({
      kind: 'rocket',
      x: W * (0.15 + Math.random() * 0.7),
      y: H,
      vy: -(9 + Math.random() * 4),
      delay: r * 14,
      color: colors[r % colors.length],
      life: 1,
    });
  }
  if (!fxRunning) {
    fxRunning = true;
    fxTick();
  }
}
function fxTick() {
  if (!fxCtx) {
    fxRunning = false;
    return;
  }
  const ctx = fxCtx;
  const W = fxCanvas.width;
  const H = fxCanvas.height;
  ctx.clearRect(0, 0, W, H);
  fxParticles = fxParticles.filter((p) => p.life > 0);
  for (const p of fxParticles) {
    if (p.kind === 'rocket') {
      if (p.delay > 0) {
        p.delay--;
        continue;
      }
      p.y += p.vy;
      p.vy += 0.16;
      ctx.globalAlpha = 1;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
      ctx.fill();
      if (p.vy > -1.5) {
        p.kind = 'spark';
        p.life = 1;
        const cols = fxColors();
        for (let i = 0; i < 42; i++) {
          const a = Math.random() * Math.PI * 2;
          const sp = 1 + Math.random() * 4.2;
          fxParticles.push({
            kind: 'spark',
            x: p.x,
            y: p.y,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp,
            r: 1.5 + Math.random() * 2.2,
            color: cols[i % cols.length],
            life: 0.7 + Math.random() * 0.5,
          });
        }
      }
      continue;
    }
    if (p.kind === 'spark') {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.05;
      p.vx *= 0.99;
      p.life -= 0.016;
      ctx.globalAlpha = Math.max(p.life, 0);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      continue;
    }
    p.x += p.vx + Math.sin(p.y * 0.02);
    p.y += p.vy;
    p.rot += p.vr;
    if (p.y > H + 24) {
      p.life = 0;
      continue;
    }
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = 0.95;
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  if (fxParticles.length) {
    requestAnimationFrame(fxTick);
  } else {
    fxRunning = false;
    ctx.clearRect(0, 0, W, H);
  }
}

// ====== FLOATING EMOJIS ======
function spawnFloats() {
  const layer = $('#floatLayer');
  if (!layer) return;
  layer.innerHTML = '';
  const occ = getOcc();
  for (let i = 0; i < 14; i++) {
    const s = document.createElement('span');
    s.className = 'float-emoji';
    s.textContent = occ.floats[i % occ.floats.length];
    s.style.left = `${Math.random() * 96}vw`;
    s.style.fontSize = `${19 + Math.random() * 17}px`;
    s.style.animationDuration = `${10 + Math.random() * 10}s`;
    s.style.animationDelay = `${-Math.random() * 16}s`;
    s.style.setProperty('--drift', `${(Math.random() * 90 - 45).toFixed(0)}px`);
    layer.appendChild(s);
  }
}

// ====== RENDER ======
function renderReceiver() {
  receiverDisplay.textContent = fill(t('forName'), { name: displayName() });
}
function renderCard() {
  const occ = getOcc();
  const L = occ[state.lang];
  cardBadge.textContent = `${occ.emoji} ${L.name}`;
  occasionBanner.textContent = L.title;
  renderReceiver();
  senderDisplay.textContent = currentSender();
  if (currentShayariIdx >= L.wishes.length) currentShayariIdx = L.wishes.length - 1;
  shayariText.innerHTML = escapeHtml(personalizedWish());
  customMsgDisplay.textContent = state.customMessage.trim() || t('emptyMsg');
  if (state.photoDataUrl) {
    cardPhoto.src = state.photoDataUrl;
    cardPhotoWrap.classList.remove('hidden');
  } else {
    cardPhotoWrap.classList.add('hidden');
    cardPhoto.removeAttribute('src');
  }
  document.title = `${occ.emoji} ${L.title} — Occasion Studio`;
  renderQR();
}
function renderOccasions() {
  occasionGrid.innerHTML = OCCASIONS.map((o) => {
    const L = o[state.lang];
    const sel = o.id === state.occasion ? ' selected' : '';
    const pressed = o.id === state.occasion ? 'true' : 'false';
    return `<button type="button" class="occ-card${sel}" data-occasion="${o.id}" aria-pressed="${pressed}"><span class="occ-emoji" aria-hidden="true">${o.emoji}</span><span class="occ-name">${escapeHtml(L.name)}</span><span class="occ-tag">${escapeHtml(L.tag)}</span></button>`;
  }).join('');
  $$('.occ-card', occasionGrid).forEach((card) => {
    card.addEventListener('click', () => setOccasion(card.dataset.occasion, true));
  });
}
function applyI18n() {
  $$('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  $$('[data-i18n-ph]').forEach((el) => {
    el.placeholder = t(el.dataset.i18nPh);
  });
}

// ====== STATE CHANGES ======
function setOccasion(id, celebrate = false) {
  if (!OCC_MAP[id]) return;
  state.occasion = id;
  store.set('occasion', id);
  if (surpriseGift) surpriseGift.textContent = getOcc().emoji;
  renderOccasions();
  resetShayari(realReceiver());
  renderCard();
  spawnFloats();
  if (celebrate) {
    launchCelebration();
    try {
      $('#studio').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    } catch (e) {}
  }
}
function setTheme(id) {
  if (!THEMES.includes(id)) return;
  state.theme = id;
  document.body.dataset.theme = id;
  store.set('theme', id);
  $$('.theme-swatch').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.setTheme === id));
  });
  renderQR();
}
function setLang(l) {
  state.lang = l === 'en' ? 'en' : 'hi';
  store.set('lang', state.lang);
  document.documentElement.lang = state.lang;
  langToggle.textContent = state.lang === 'hi' ? 'EN' : 'हिंदी';
  applyI18n();
  renderOccasions();
  resetShayari(realReceiver());
  renderCard();
  spawnFloats();
}
function setFlipped(on) {
  flipInner.classList.toggle('flipped', on);
  flipBtn.setAttribute('aria-pressed', String(on));
  flipBackBtn.setAttribute('aria-pressed', String(on));
}

// ====== SURPRISE OVERLAY (personal / status / remembered) ======
let surprisePending = false;
let surpriseStatusMode = false;
let surpriseRememberMode = false;
let surpriseUseGeneric = false;
let surpriseSavedName = '';

function revealWish(name, save = true) {
  const clean = (name || '').trim();
  state.receiverName = clean;
  if (toInput) toInput.value = clean;
  state.hasRevealed = true;
  const realName = save && clean.length > 1;
  if (realName) store.set('viewer_name', clean);
  resetShayari(realName);
  renderCard();
  try {
    receiverDisplay.setAttribute('tabindex', '-1');
    receiverDisplay.focus({ preventScroll: true });
  } catch (e) {}
  try {
    const stage = $('.stage');
    if (stage) stage.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
  } catch (e) {}
}

function maybeShowSurprise() {
  if (!surpriseOverlay) return;
  const saved = (store.get('viewer_name') || '').trim();
  surpriseRememberMode = !urlReceiver && !urlStatus && saved.length > 1;
  if (!urlReceiver && !urlStatus && !surpriseRememberMode) return;
  surprisePending = true;
  surpriseStatusMode = urlStatus && !urlReceiver;
  surpriseSavedName = saved;
  const occ = getOcc();
  if (surpriseGift) surpriseGift.textContent = occ.emoji;
  if (surpriseStatusMode) {
    surpriseHeading.textContent = t('surpriseTitleStatus');
    surpriseSub.textContent = t('surpriseSubStatus');
    surpriseNameInput.classList.remove('hidden');
    surpriseGenericBtn.classList.remove('hidden');
    surpriseOpenBtn.textContent = t('surpriseTapStatus');
    try {
      surpriseNameInput.focus({ preventScroll: true });
    } catch (e) {}
  } else {
    const name = urlReceiver || saved;
    surpriseHeading.textContent = fill(t('surpriseTitle'), { name });
    surpriseSub.textContent = fill(t('surpriseSub'), { name });
    surpriseNameInput.classList.add('hidden');
    surpriseGenericBtn.classList.add('hidden');
    surpriseOpenBtn.textContent = t('surpriseTap');
  }
  surpriseOverlay.classList.remove('hidden');
}

function openSurprise() {
  if (!surprisePending) return;
  surprisePending = false;
  const finish = () => {
    surpriseOverlay.classList.add('hidden');
    surpriseOverlay.classList.remove('opening');
    if (surpriseStatusMode || surpriseRememberMode) {
      if (surpriseUseGeneric) {
        revealWish('', false);
        store.remove('viewer_name');
      } else if (surpriseStatusMode) {
        revealWish(surpriseNameInput ? surpriseNameInput.value : '', true);
      } else {
        revealWish(surpriseSavedName, true);
      }
    }
    surpriseUseGeneric = false;
    launchCelebration();
    if ('speechSynthesis' in window) speak(buildSpeechText());
  };
  if (reducedMotion) {
    finish();
    return;
  }
  surpriseOverlay.classList.add('opening');
  setTimeout(finish, 550);
}

// ====== EVENTS ======
toInput.addEventListener('input', () => {
  state.receiverName = toInput.value.trim();
  renderCard();
});
fromInput.addEventListener('input', () => renderCard());
msgInput.addEventListener('input', () => {
  state.customMessage = msgInput.value;
  renderCard();
});
$$('.theme-swatch').forEach((b) => {
  b.addEventListener('click', () => setTheme(b.dataset.setTheme));
});
langToggle.addEventListener('click', () => setLang(state.lang === 'hi' ? 'en' : 'hi'));
$('#shuffleBtn').addEventListener('click', () => {
  const len = getOcc()[state.lang].wishes.length;
  let next = Math.floor(Math.random() * len);
  if (len > 1 && next === currentShayariIdx) next = (next + 1) % len;
  currentShayariIdx = next;
  renderCard();
  shayariText.classList.remove('pulse');
  void shayariText.offsetWidth;
  shayariText.classList.add('pulse');
});
photoInput.addEventListener('change', () => {
  const file = photoInput.files && photoInput.files[0];
  if (!file) return;
  if (file.size > CONFIG.maxPhotoBytes) {
    showToast(t('photoTooBig'));
    photoInput.value = '';
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    state.photoDataUrl = String(reader.result || '');
    photoThumb.src = state.photoDataUrl;
    photoThumb.classList.remove('hidden');
    removePhotoBtn.classList.remove('hidden');
    renderCard();
    showToast(t('photoAdded'));
  };
  reader.readAsDataURL(file);
});
removePhotoBtn.addEventListener('click', () => {
  state.photoDataUrl = '';
  photoInput.value = '';
  photoThumb.removeAttribute('src');
  photoThumb.classList.add('hidden');
  removePhotoBtn.classList.add('hidden');
  renderCard();
});
flipBtn.addEventListener('click', () => setFlipped(!flipInner.classList.contains('flipped')));
flipBackBtn.addEventListener('click', () => setFlipped(false));
$('#voiceBtn').addEventListener('click', () => speak(buildSpeechText()));
$('#celebrateBtn').addEventListener('click', launchCelebration);
$('#heroCelebrateBtn').addEventListener('click', launchCelebration);
$('#downloadQrBtn').addEventListener('click', () => {
  if (!currentQrDataUrl) renderQR();
  if (!currentQrDataUrl) {
    showToast(t('qrFail'));
    return;
  }
  const a = document.createElement('a');
  a.href = currentQrDataUrl;
  a.download = 'occasion-qr.png';
  document.body.appendChild(a);
  a.click();
  a.remove();
});

function shareOnWhatsApp() {
  const { sender, to, url } = buildShareUrl();
  const title = getOcc()[state.lang].title;
  let message;
  if (state.lang === 'en') {
    message = to
      ? `✨ *${title}, ${to}!* 🎆\n\n*${sender}* has made a special surprise card in your name — open it now 👇\n${url}`
      : `✨ *${sender}* has sent you a special *${title}* surprise! 🎁🎆\n\nClick below to see your greeting 👇\n${url}`;
  } else {
    message = to
      ? `✨ *${title}, ${to}!* 🎆\n\n*${sender}* ne aapke naam se ek special surprise card banaya hai — abhi kholein 👇\n${url}`
      : `✨ *${sender}* ne aapke liye ek khaas *${title}* surprise bheja hai! 🎁🎆\n\nApna naam dekhne ke liye niche click karein 👇\n${url}`;
  }
  window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank');
}
$('#whatsappShareBtn').addEventListener('click', shareOnWhatsApp);
$('#copyLinkBtn').addEventListener('click', async () => {
  const { url } = buildShareUrl();
  if (await copyText(url)) showToast(t('linkCopied'));
});
$('#statusTextBtn').addEventListener('click', async () => {
  if (await copyText(buildStatusText())) showToast(t('statusCopied'));
});
$('#genPersonalLinkBtn').addEventListener('click', async () => {
  const name = personalNameInput.value.trim();
  if (!name) {
    showToast(t('nameNeeded'));
    personalNameInput.focus({ preventScroll: true });
    return;
  }
  const url = buildShareUrl(null, { to: name }).url;
  personalLinkOut.value = url;
  personalLinkOut.classList.remove('hidden');
  waPersonalBtn.classList.remove('hidden');
  personalLinkOut.select();
  if (await copyText(url)) showToast(fill(t('personalCopied'), { name }));
});
waPersonalBtn.addEventListener('click', () => {
  const url = personalLinkOut.value.trim();
  if (!url) {
    showToast(t('nameNeeded'));
    return;
  }
  const name = personalNameInput.value.trim() || toInput.value.trim();
  const sender = currentSender();
  const title = getOcc()[state.lang].title;
  const message =
    state.lang === 'en'
      ? `✨ *${title}, ${name}!* 🎆\n\n*${sender}* has made a special surprise card in your name — open it now 👇\n${url}`
      : `✨ *${title}, ${name}!* 🎆\n\n*${sender}* ne aapke naam se ek special surprise card banaya hai — abhi kholein 👇\n${url}`;
  window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank');
});

if (surpriseOpenBtn) surpriseOpenBtn.addEventListener('click', openSurprise);
if (surpriseGenericBtn) {
  surpriseGenericBtn.addEventListener('click', () => {
    surpriseUseGeneric = true;
    openSurprise();
  });
}
if (surpriseOverlay) {
  surpriseOverlay.addEventListener('click', (e) => {
    if (e.target === surpriseOverlay) openSurprise();
  });
}
if (surpriseNameInput) {
  surpriseNameInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') openSurprise();
  });
}

// ====== CARD PNG EXPORT (preview = PNG = QR = shared link) ======
function loadImg(src, timeoutMs = 3000) {
  return new Promise((resolve) => {
    const img = new Image();
    let done = false;
    const timer = setTimeout(() => {
      if (!done) {
        done = true;
        resolve(null);
      }
    }, timeoutMs);
    img.onload = () => {
      if (!done) {
        done = true;
        clearTimeout(timer);
        resolve(img);
      }
    };
    img.onerror = () => {
      if (!done) {
        done = true;
        clearTimeout(timer);
        resolve(null);
      }
    };
    img.src = src;
  });
}
function wrapCanvasText(g, text, cx, y, maxW, lineH) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (line && g.measureText(test).width > maxW) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  lines.forEach((l, i) => g.fillText(l, cx, y + i * lineH));
  return y + lines.length * lineH;
}
async function downloadCardPng() {
  const cs = getComputedStyle(document.body);
  const pick = (name, fb) => cs.getPropertyValue(name).trim() || fb;
  const c1 = pick('--card1', '#182a57');
  const c2 = pick('--card2', '#0b1533');
  const accent = pick('--accent', '#f6d488');
  const ink = pick('--ink', '#f7f2e7');
  const muted = pick('--muted', '#b8c1de');
  const W = 1080;
  const H = 1350;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');
  if (!g) return;
  const grad = g.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, c1);
  grad.addColorStop(1, c2);
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);
  g.strokeStyle = accent;
  g.lineWidth = 6;
  g.strokeRect(36, 36, W - 72, H - 72);
  g.textAlign = 'center';
  const occ = getOcc();
  const L = occ[state.lang];
  let drewPhoto = false;
  if (state.photoDataUrl) {
    const img = await loadImg(state.photoDataUrl);
    if (img) {
      g.save();
      g.beginPath();
      g.arc(W / 2, 300, 150, 0, Math.PI * 2);
      g.clip();
      const side = Math.max(img.width, img.height);
      g.drawImage(img, W / 2 - side / 2, 300 - side / 2, side, side);
      g.restore();
      g.strokeStyle = accent;
      g.lineWidth = 8;
      g.beginPath();
      g.arc(W / 2, 300, 150, 0, Math.PI * 2);
      g.stroke();
      drewPhoto = true;
    }
  }
  if (!drewPhoto) {
    g.font = '170px serif';
    g.fillStyle = ink;
    g.fillText(occ.emoji, W / 2, 350);
  }
  let y = 520;
  g.fillStyle = accent;
  g.font = '800 66px Georgia, serif';
  y = wrapCanvasText(g, L.title, W / 2, y, W - 190, 80);
  g.fillStyle = ink;
  g.font = '600 44px system-ui, sans-serif';
  y = wrapCanvasText(g, fill(t('forName'), { name: displayName() }), W / 2, y + 16, W - 190, 58);
  g.font = 'italic 40px Georgia, serif';
  y = wrapCanvasText(g, personalizedWish(), W / 2, y + 36, W - 220, 56);
  if (state.customMessage.trim()) {
    g.fillStyle = muted;
    g.font = '38px system-ui, sans-serif';
    y = wrapCanvasText(g, state.customMessage.trim(), W / 2, y + 28, W - 240, 52);
  }
  g.fillStyle = accent;
  g.font = '700 40px system-ui, sans-serif';
  g.fillText(`${t('withLove')} ${currentSender()}`, W / 2, y + 44);
  if (currentQrDataUrl) {
    const qr = await loadImg(currentQrDataUrl);
    if (qr) {
      const qs = 230;
      g.fillStyle = '#ffffff';
      g.fillRect(W / 2 - qs / 2 - 14, H - 330, qs + 28, qs + 28);
      g.drawImage(qr, W / 2 - qs / 2, H - 316, qs, qs);
    }
  }
  g.fillStyle = muted;
  g.font = '30px system-ui, sans-serif';
  g.fillText('Occasion Studio', W / 2, H - 62);
  const a = document.createElement('a');
  a.href = c.toDataURL('image/png');
  a.download = 'occasion-card.png';
  document.body.appendChild(a);
  a.click();
  a.remove();
}
$('#downloadPngBtn').addEventListener('click', () => {
  downloadCardPng().catch(() => {});
});

// Receiver mode: shared link kholne wale ko editing options nahi dikhte —
// occasion picker, creator controls aur personal-link banane wala panel chhupe
// rehte hain. Receiver ko sirf card + share/download + apna card banane ka CTA.
function applyReceiverMode() {
  if (!isReceiverVisit) return;
  document.body.classList.add('receiver-mode');
  ['occasions', 'creatorControls', 'personalLinkPanel'].forEach((id) => {
    const el = $('#' + id);
    if (el) el.classList.add('hidden');
  });
  document.querySelectorAll('a[href="#occasions"]').forEach((a) => a.classList.add('hidden'));
  const cta = $('#receiverCta');
  if (cta) cta.classList.remove('hidden');
}
applyReceiverMode();

// ====== ROUTING (LAST — canvas engine above must be initialized first) ======
document.body.dataset.theme = state.theme;
applyI18n();
langToggle.textContent = state.lang === 'hi' ? 'EN' : 'हिंदी';
$$('.theme-swatch').forEach((b) => {
  b.setAttribute('aria-pressed', String(b.dataset.setTheme === state.theme));
});
renderOccasions();
if (surpriseGift) surpriseGift.textContent = getOcc().emoji;
resetShayari(realReceiver());
spawnFloats();
renderCard();
if (urlReceiver) {
  revealWish(urlReceiver, true);
  maybeShowSurprise();
} else {
  maybeShowSurprise();
}

// Shared root-scope service worker (also caches this page's assets).
if ('serviceWorker' in navigator && /^https?:$/.test(window.location.protocol)) {
  try {
    navigator.serviceWorker.register('./new-year-sw.js').catch(() => {});
  } catch (e) {}
}
