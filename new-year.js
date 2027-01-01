// Happy New Year 2027 — Version 3.0 (Ultra Premium)
// Cinematic hero, interactive card studio, shayari collection,
// celebration effects, card gallery, festival modes, PWA.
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

// Card studio: font choices use local system stacks only (no webfonts, so
// the page stays offline-friendly). `stack` is also used for the PNG poster.
const FONTS = {
  modern: { label: 'Modern Sans', stack: "'Segoe UI', system-ui, sans-serif" },
  elegant: { label: 'Elegant Serif', stack: "Georgia, 'Times New Roman', serif" },
  display: { label: 'Bold Display', stack: "Impact, 'Arial Black', sans-serif" },
  hand: { label: 'Handwritten', stack: "'Brush Script MT', 'Segoe Script', cursive" },
};
const CARD_BGS = ['classic', 'glow', 'stars', 'frame'];
const TEXT_ALIGNS = ['left', 'center', 'right'];

// Festival modes reuse the same card engine: applying one swaps the
// greeting title/banner/message and a matching theme. ?festival=diwali etc.
const FESTIVALS = {
  diwali: {
    emoji: '🪔', theme: 'sunset',
    name: { hi: 'दीवाली', en: 'Diwali' },
    title: { hi: 'Happy Diwali', en: 'Happy Diwali' },
    banner: { hi: 'शुभ दीपावली', en: 'Happy Diwali' },
    msg: {
      hi: '🪔 Diyon ki roshni se aapka jeevan jagmagaye,\nphal-phool aur mithaas se har din meetha ho jaye.\nShubh Deepavali!',
      en: '🪔 May your life sparkle with the light of a thousand diyas,\nand every day be sweet with laughter and love.\nHappy Diwali!',
    },
  },
  eid: {
    emoji: '🌙', theme: 'emerald',
    name: { hi: 'ईद', en: 'Eid' },
    title: { hi: 'Eid Mubarak', en: 'Eid Mubarak' },
    banner: { hi: 'ईद मुबारक', en: 'Eid Mubarak' },
    msg: {
      hi: '🌙 Allah ki rehmat aap par barkat ban kar barse,\ndil ko sukoon aur ghar ko khushiyan milein.\nEid Mubarak!',
      en: '🌙 May Allah’s blessings shower upon you,\nbringing peace to your heart and joy to your home.\nEid Mubarak!',
    },
  },
  christmas: {
    emoji: '🎄', theme: 'crimson',
    name: { hi: 'Christmas', en: 'Christmas' },
    title: { hi: 'Merry Christmas', en: 'Merry Christmas' },
    banner: { hi: 'Merry Christmas', en: 'Merry Christmas' },
    msg: {
      hi: '🎄 Is Christmas par aapke ghar mein pyaar, sukoon\naur garam khushiyan aayein.\nMerry Christmas!',
      en: '🎄 Wishing you a Christmas filled with love, peace\nand warm moments with those you hold dear.\nMerry Christmas!',
    },
  },
  holi: {
    emoji: '🎨', theme: 'candy',
    name: { hi: 'होली', en: 'Holi' },
    title: { hi: 'Happy Holi', en: 'Happy Holi' },
    banner: { hi: 'होली मुबारक', en: 'Happy Holi' },
    msg: {
      hi: '🎨 Rangon ki tarah aapki zindagi bhi hamesha\nrangin aur khushiyon bhari rahe.\nHoli Mubarak!',
      en: '🎨 May your life be as colourful and joyful\nas the hues of Holi itself.\nHappy Holi!',
    },
  },
};

const SHAYARIS_HI = [
  { cat: 'general', text: 'Naya saal aaye banke ujala,<br/>Khul jaye aapki kismat ka taala,<br/>Hamesha aap par rahe upar wale ki meharbani,<br/>Khushiyon se bhar jaye aapki har kahani! 🎆' },
  { cat: 'family', text: 'Beet gaya jo saal bhool jayein,<br/>Is naye saal ko gale lagayein,<br/>Karte hain dua hum rab se sar jhuka ke,<br/>Is saal aapke saare sapne poore ho jayein! ✨' },
  { cat: 'motivational', text: 'Har subah laye nayi ummeed,<br/>Har shaam laye sukoon aur khushi,<br/>2027 aapki zindagi mein itni kamyabi laye,<br/>Ki har din lage ek naye tyohar jaisa! 🌟' },
  { cat: 'friendship', text: 'Gul ne gulshan se gulfaam bheja hai,<br/>Sitaron ne aasman se salaam bheja hai,<br/>Mubarak ho aapko yeh Naya Saal,<br/>Humne advance mein yeh paigaam bheja hai! 🎊' },
  { cat: 'motivational', text: 'Naye rang hon, nayi umangein hon,<br/>Aankhon mein ullas naya,<br/>Nayi gagan ko chhoone ka man mein,<br/>Ho vishwas naya — Happy New Year! 🚀' },
  { cat: 'general', text: 'Khushiyon ki bahaar aaye,<br/>Jeevan mein naya nikhaar aaye,<br/>Har kadam par mile aapko safalta,<br/>Aisa suhana aapka yeh Naya Saal aaye! 🎇' },
  { cat: 'friendship', text: 'Dosti ka rishta sabse pyara hota hai,<br/>Har mushkil mein dost hi sahara hota hai,<br/>Naya saal mubarak ho mere yaar,<br/>Teri hasi hi mera tyohar hota hai! 🤝' },
  { cat: 'family', text: 'Maa-papa ke aashirwad se shuru ho har subah,<br/>Parivar ke saath banti hai har khushi ki wajah,<br/>Is naye saal mein sabse pehli yahi dua,<br/>Ghar mein hamesha rahe sukh-shanti sada! 🏡' },
  { cat: 'prayer', text: '{name}, Bhagwan se yehi prarthana hai,<br/>naya saal tumhe sehat, khushi aur barkat de,<br/>har din aashirwad lekar aaye! 🙏' },
  { cat: 'prayer', text: 'Hey Prabhu, meri dua sun le,<br/>{name} ke jeevan mein naya saal sukh, shanti<br/>aur safalta lekar aaye! ✨' },
  { cat: 'prayer', text: '{name}, tumhare liye Bhagwan ke aage haath jode hain,<br/>ye nava varsh tumhari har manokamna<br/>poori kare! 🙏🌟' },
  { cat: 'prayer', text: 'Dua hai us Rab se,<br/>barkat mile {name} ko har kadam par,<br/>naya saal ho meetha, safar ho aasan! 🤲' },
];

const SHAYARIS_EN = [
  { cat: 'general', text: 'May the new year bring you<br/>fresh hopes and bright tomorrows,<br/>warm laughter, gentle victories,<br/>and love in all its many colours! 🎆' },
  { cat: 'motivational', text: 'Old year, thank you for the lessons;<br/>new year, welcome with open arms.<br/>May every dream you carry quietly<br/>find its way into the light. ✨' },
  { cat: 'family', text: 'May each morning of 2027 arrive<br/>with a reason to smile,<br/>and each evening settle softly<br/>with peace and gratitude. 🌟' },
  { cat: 'general', text: 'Stars are sending greetings,<br/>the sky is dressed in gold tonight —<br/>happy new year to you and yours,<br/>may your days ahead be bright! 🎊' },
  { cat: 'motivational', text: 'New colours, new courage,<br/>new strength to reach the sky —<br/>believe a little bolder this year,<br/>and watch your dreams fly high. 🚀' },
  { cat: 'general', text: 'May happiness bloom in every corner,<br/>may success meet you at every door;<br/>here is to a year that loves you back<br/>a little more, and more, and more! 🎇' },
  { cat: 'friendship', text: 'Friends like you are stars so bright,<br/>they light the darkest night.<br/>May our bond grow stronger each new year,<br/>with laughter, love and cheer. 🤝' },
  { cat: 'family', text: 'Blessings from elders, warmth at home,<br/>laughter shared with those we love;<br/>may this new year keep our family close,<br/>under one blessed roof above. 🏡' },
  { cat: 'prayer', text: '{name}, this is my prayer to God —<br/>may the New Year bless you with health,<br/>happiness and endless prosperity! 🙏' },
  { cat: 'prayer', text: 'Dear God, hear my prayer —<br/>may this New Year bring {name} love,<br/>laughter and success in abundance! ✨' },
  { cat: 'prayer', text: 'I bow my head and pray for you, {name} —<br/>may every wish of your heart<br/>come true in this blessed year! 🙏🌟' },
  { cat: 'prayer', text: 'My prayer for you, {name}:<br/>may the Almighty watch over you always,<br/>and may this year bring only goodness! 🤲' },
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
    noVoiceNote: '🎁 Surprise kholein — wish card par padhein',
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
    heroCreate: '✨ Apni Wish Banayein',
    heroCelebrate: '🎆 Celebrate Karein',
    heroExplore: '🎴 Cards Explore Karein',
    heroShare: '💝 Khushi Share Karein',
    scrollDown: 'Neeche scroll karein',
    navStudio: 'Studio',
    navShayari: 'शायरी',
    navEffects: 'Effects',
    navGallery: 'Gallery',
    navFestivals: 'Festivals',
    navBulk: 'Bulk Links',
    fontLabel: 'Card Font',
    alignLabel: 'Text Alignment',
    bgLabel: 'Card Background',
    shayariCollectionTitle: '📖 Shayari Collection',
    shayariCollectionSub: 'Apni pasand ki shayari chunein — card par turant lag jayegi.',
    useShayari: '✨ Ye Shayari Lagayein',
    catAll: 'Sab',
    catGeneral: 'General',
    catFriendship: 'Dosti',
    catFamily: 'Parivar',
    catMotivational: 'Motivational',
    catPrayer: '🙏 Prarthana',
    surpriseTitle: 'Welcome {name}!',
    surpriseSub: '{name}, kisi ne tumhare naam ek khaas Happy New Year wish banayi hai!',
    surpriseTap: '🎁 Kholne ke liye tap karein',
    surpriseNote: '🔊 Tap karte hi tumhare naam ki wish aur shayari sunayi degi',
    surpriseTitleStatus: 'Tumhare naam ki wish!',
    surpriseSubStatus: 'Apna naam likho — tumhare naam ki khaas Happy New Year wish, shayari aur prarthana sunne ko milegi!',
    surpriseTapStatus: '✨ Mere Naam Ki Wish Kholein',
    surpriseNamePh: 'Tumhara naam likho…',
    surpriseGeneric: '🎁 Bina naam ke surprise kholein',
    personalLinkLabel: '🔗 Personal Link Banao',
    personalLinkPh: 'Jis dost ke liye link banana hai, uska naam likhein',
    personalLinkBtn: '🔗 Link Banao + Copy',
    personalLinkCopied: '🔗 {name} ka personal link copy ho gaya!',
    receiverCtaSub: 'Ye wish khaas aapke liye bheji gayi hai 💝',
    receiverCtaBtn: '✨ Apni khud ki wish banayein',
    personalLinkNameNeeded: 'Pehle dost ka naam likhein ✍️',
    actStatusText: 'Status Text Copy',
    actStatusImg: 'Status Image Download',
    statusTextCopied: '📋 Status text copy ho gaya — WhatsApp status par paste karein!',
    statusImgDone: '📱 Status image download ho gaya!',
    statusImgFailed: 'Status image nahi ban payi — dobara try karein.',
    effectsTitle: '🎆 Celebration Effects Studio',
    effectsSub: 'Fireworks, confetti aur particles ko apne control mein rakhein.',
    fxIntensityLabel: 'Fireworks Intensity',
    fxFireworks: '🎇 Fireworks Volley',
    fxConfetti: '🎊 Confetti Burst',
    particlesLabel: '✨ Gold Particles',
    soundLabel: '🔔 Sound Effects',
    fsEnter: '🖥️ Fullscreen Celebration',
    fsExit: '↩️ Fullscreen Band Karein',
    galleryTitle: '🎴 Premium Card Gallery',
    gallerySub: 'Kisi bhi design par tap karein — theme card par turant apply ho jayega.',
    galleryApply: 'Tap karke apply karein',
    galleryPrev: 'Pichhle designs',
    galleryNext: 'Aghle designs',
    photoMakerTitle: '📷 Photo Greeting Maker',
    photoMakerSub: 'Apni photo card par lagayein — photo is device par hi rehti hai, kuch upload nahi hota.',
    qrSectionSub: 'Is QR ko scan karke koi bhi seedha aapki greeting khol sakta hai.',
    shareCenterTitle: '🎁 Download & Share Center',
    shareCenterSub: 'Ek hi jagah se saare actions — har button asal kaam karta hai.',
    actWhatsapp: 'WhatsApp Share',
    actCopy: 'Link Copy',
    actPng: 'PNG Download',
    actPrint: 'Print / PDF',
    actQr: 'QR Download',
    actFlip: 'Card Flip',
    resetBtn: '🔄 Reset Settings',
    resetDone: 'Settings reset ho gayi!',
    copied: '✅ Copy ho gaya!',
    generating: '⏳ Ban raha hai…',
    festivalTitle: '🏮 Festival Collection',
    festivalSub: 'Diwali, Eid, Christmas, Holi — card ko usi rang mein badal dein.',
    festivalReset: '🎆 New Year Mode Par Wapas',
    festivalOn: '{name} mode on hai!',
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
    noVoiceNote: '🎁 Open the surprise — read your wish on the card',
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
    heroCreate: '✨ Create Your Wish',
    heroCelebrate: '🎆 Celebrate',
    heroExplore: '🎴 Explore Cards',
    heroShare: '💝 Share Happiness',
    scrollDown: 'Scroll down',
    navStudio: 'Studio',
    navShayari: 'Shayari',
    navEffects: 'Effects',
    navGallery: 'Gallery',
    navFestivals: 'Festivals',
    navBulk: 'Bulk Links',
    fontLabel: 'Card Font',
    alignLabel: 'Text Alignment',
    bgLabel: 'Card Background',
    shayariCollectionTitle: '📖 Shayari Collection',
    shayariCollectionSub: 'Pick the shayari you love — it appears on the card instantly.',
    useShayari: '✨ Use This Shayari',
    catAll: 'All',
    catGeneral: 'General',
    catFriendship: 'Friendship',
    catFamily: 'Family',
    catMotivational: 'Motivational',
    catPrayer: '🙏 Prayer',
    surpriseTitle: 'Welcome {name}!',
    surpriseSub: '{name}, someone made a special Happy New Year wish in your name!',
    surpriseTap: '🎁 Tap to open your surprise',
    surpriseNote: '🔊 Your wish and shayari will be spoken aloud when you tap',
    surpriseTitleStatus: 'A wish in your name!',
    surpriseSubStatus: 'Type your name — your special Happy New Year wish, shayari and prayer awaits!',
    surpriseTapStatus: '✨ Open My Name Wish',
    surpriseNamePh: 'Type your name…',
    surpriseGeneric: '🎁 Open without entering a name',
    personalLinkLabel: '🔗 Create a Personal Link',
    personalLinkPh: 'Type the friend name for the link',
    personalLinkBtn: '🔗 Create + Copy Link',
    personalLinkCopied: '🔗 Personal link for {name} copied!',
    receiverCtaSub: 'This wish was sent specially for you 💝',
    receiverCtaBtn: '✨ Create your own wish',
    personalLinkNameNeeded: 'Please type the name first ✍️',
    actStatusText: 'Copy Status Text',
    actStatusImg: 'Download Status Image',
    statusTextCopied: '📋 Status text copied — paste it on your WhatsApp status!',
    statusImgDone: '📱 Status image downloaded!',
    statusImgFailed: 'Could not create the status image — please try again.',
    effectsTitle: '🎆 Celebration Effects Studio',
    effectsSub: 'Keep fireworks, confetti and particles under your control.',
    fxIntensityLabel: 'Fireworks Intensity',
    fxFireworks: '🎇 Fireworks Volley',
    fxConfetti: '🎊 Confetti Burst',
    particlesLabel: '✨ Gold Particles',
    soundLabel: '🔔 Sound Effects',
    fsEnter: '🖥️ Fullscreen Celebration',
    fsExit: '↩️ Exit Fullscreen',
    galleryTitle: '🎴 Premium Card Gallery',
    gallerySub: 'Tap any design — its theme applies to your card instantly.',
    galleryApply: 'Tap to apply',
    galleryPrev: 'Previous designs',
    galleryNext: 'More designs',
    photoMakerTitle: '📷 Photo Greeting Maker',
    photoMakerSub: 'Add your photo to the card — the photo stays on this device, nothing is uploaded.',
    qrSectionSub: 'Anyone can scan this QR to open your greeting directly.',
    shareCenterTitle: '🎁 Download & Share Center',
    shareCenterSub: 'Every action in one place — each button does real work.',
    actWhatsapp: 'WhatsApp Share',
    actCopy: 'Copy Link',
    actPng: 'PNG Download',
    actPrint: 'Print / PDF',
    actQr: 'QR Download',
    actFlip: 'Flip Card',
    resetBtn: '🔄 Reset Settings',
    resetDone: 'Settings have been reset!',
    copied: '✅ Copied!',
    generating: '⏳ Creating…',
    festivalTitle: '🏮 Festival Collection',
    festivalSub: 'Diwali, Eid, Christmas, Holi — recolour the card for the occasion.',
    festivalReset: '🎆 Back to New Year Mode',
    festivalOn: '{name} mode is on!',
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
const urlFont = FONTS[params.get('font')] ? params.get('font') : null;
const urlAlign = TEXT_ALIGNS.includes(params.get('align')) ? params.get('align') : null;
const urlCardBg = CARD_BGS.includes(params.get('bg')) ? params.get('bg') : null;
const urlFestival = FESTIVALS[params.get('festival')] ? params.get('festival') : null;
const urlStatus = params.get('status') === '1';
// Sender vs receiver: saare editing options (naam/theme/font/message/...) sirf
// creator (sender) ke paas. Shared link (?to= / ?status=1) kholne wala receiver
// hai — use sirf uski wish dikhegi. Sender apna link dobara edit karne ke liye
// saaf URL (bina params wala page) ya &admin=1 khole.
const isReceiverVisit = !isAdminMode && (!!urlReceiver || urlStatus);
if (isReceiverVisit && document.body) document.body.classList.add('receiver-mode');

// ====== STATE ======
const storedTheme = (() => { try { return localStorage.getItem('ny_theme'); } catch (e) { return null; } })();
const storedLang = (() => { try { return localStorage.getItem('ny_lang'); } catch (e) { return null; } })();
const storedPref = (key) => { try { return localStorage.getItem(key); } catch (e) { return null; } };
const storedFont = storedPref('ny_font');
const storedAlign = storedPref('ny_align');
const storedCardBg = storedPref('ny_bg');
const storedFx = parseInt(storedPref('ny_fx') || '', 10);
const state = {
  theme: urlTheme || (THEMES[storedTheme] ? storedTheme : 'midnight'),
  lang: urlLang || (storedLang === 'en' ? 'en' : 'hi'),
  customMessage: urlMessage,
  photoExternal: urlPhoto,
  photoDataUrl: '',
  font: urlFont || (FONTS[storedFont] ? storedFont : 'modern'),
  align: urlAlign || (TEXT_ALIGNS.includes(storedAlign) ? storedAlign : 'center'),
  cardBg: urlCardBg || (CARD_BGS.includes(storedCardBg) ? storedCardBg : 'classic'),
  festival: null,
  themeBeforeFestival: null,
  festivalTheme: null,
  fxIntensity: Number.isFinite(storedFx) ? Math.min(100, Math.max(0, storedFx)) : 60,
  soundOn: storedPref('ny_sound') === '1',
  particlesOn: storedPref('ny_particles') === '0'
    ? false
    : storedPref('ny_particles') === '1'
      ? true
      : !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  shayariCat: 'all',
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
const surpriseOverlay = $('surpriseOverlay');
const surpriseTitleEl = $('surpriseTitle');
const surpriseSubEl = $('surpriseSub');
const surpriseOpenBtn = $('surpriseOpenBtn');
const surpriseNameInput = $('surpriseNameInput');
const surpriseGenericBtn = $('surpriseGenericBtn');
const personalNameInput = $('personalNameInput');
const genPersonalLinkBtn = $('genPersonalLinkBtn');
const personalLinkOut = $('personalLinkOut');
const countdownLabel = $('countdownLabel');
const cdD = $('cdD');
const cdH = $('cdH');
const cdM = $('cdM');
const cdS = $('cdS');
const printReceiver = $('printReceiver');
const printShayari = $('printShayari');
const printMsg = $('printMsg');
const printSender = $('printSender');
const printYear = $('printYear');
const cardBadge = $('cardBadge');
const yearDisplay = $('yearDisplay');
const photoFrame = $('photoFrame');
const photoThumbSection = $('photoThumbSection');
const fontSelect = $('fontSelect');
const alignSelect = $('alignSelect');
const bgSelect = $('bgSelect');
const navIndicator = $('navIndicator');
const heroCreateBtn = $('heroCreateBtn');
const heroCelebrateBtn = $('heroCelebrateBtn');
const heroExploreBtn = $('heroExploreBtn');
const heroShareBtn = $('heroShareBtn');
const scrollDownBtn = $('scrollDownBtn');
const shayariGrid = $('shayariGrid');
const shayariFilters = $('shayariFilters');
const fxIntensity = $('fxIntensity');
const fxIntensityVal = $('fxIntensityVal');
const fxFireworksBtn = $('fxFireworksBtn');
const fxConfettiBtn = $('fxConfettiBtn');
const particlesToggleBtn = $('particlesToggleBtn');
const soundToggleBtn = $('soundToggleBtn');
const fullscreenBtn = $('fullscreenBtn');
const galleryTrack = $('galleryTrack');
const galleryPrevBtn = $('galleryPrev');
const galleryNextBtn = $('galleryNext');
const photoPickBtn2 = $('photoPickBtn2');
const festivalGrid = $('festivalGrid');
const festivalResetBtn = $('festivalResetBtn');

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
  const pli = document.getElementById('personalNameInput');
  if (pli) pli.placeholder = t('personalLinkPh');
}

function renderStats() {
  const text = fill(t('statsText'), {
    reveals: stats.reveals,
    shares: stats.shares,
    bulk: stats.bulkLinks,
  });
  if (statsLine) statsLine.textContent = text;
  if (bulkStatsLine) bulkStatsLine.textContent = text;
  [statsLine, bulkStatsLine].forEach((el) => {
    if (!el) return;
    el.classList.remove('stats-pop');
    void el.offsetWidth;
    el.classList.add('stats-pop');
  });
}

function showToast(msg) {
  toast.textContent = msg;
  clearTimeout(toast._hideTimer);
  toast.classList.remove('show');
  void toast.offsetWidth;
  toast.classList.add('show');
  toast._hideTimer = setTimeout(() => toast.classList.remove('show'), 2300);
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

function playUiSound() {
  if (!state.soundOn) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const actx = new AudioCtx();
    const osc = actx.createOscillator();
    const gain = actx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 880;
    const now = actx.currentTime;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.08, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    osc.connect(gain);
    gain.connect(actx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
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
function escapeHtmlText(str) {
  return String(str).replace(/[&<>"']/g, (ch) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
  ));
}
function shayariName() {
  return state.receiverName || t('dearFriend');
}
// Prayer shayaris carry a {name} placeholder so every greeting is
// personalised for its receiver. The HTML variant escapes the name because
// the card renders shayari via innerHTML (for <br/> line breaks only).
function personalizeShayari(raw) {
  if (!raw || raw.indexOf('{name}') === -1) return raw;
  return raw.split('{name}').join(shayariName());
}
function personalizeShayariHtml(raw) {
  if (!raw || raw.indexOf('{name}') === -1) return raw;
  return raw.split('{name}').join(escapeHtmlText(shayariName()));
}
function currentShayariText() {
  return personalizeShayari(getShayaris()[currentShayariIdx].text);
}
function renderShayari(resetAnim = true) {
  const list = getShayaris();
  currentShayariIdx = ((currentShayariIdx % list.length) + list.length) % list.length;
  shayariText.innerHTML = personalizeShayariHtml(list[currentShayariIdx].text);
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
  if (state.festival && FESTIVALS[state.festival]) {
    state.customMessage = FESTIVALS[state.festival].msg[state.lang];
    customMsgInput.value = state.customMessage;
  }
  updateCardTexts();
  updateCustomMsgDisplay();
  updateCharCount();
  tickCountdown();
  renderStats();
  renderShayariCollection();
  renderGallery();
  renderFestivals();
  iconizeButtons();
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
  renderGallery();
  renderQR();
}

// ====== CARD STUDIO: FONT / ALIGNMENT / BACKGROUND / FESTIVAL ======
function applyFont(key, save = true) {
  if (!FONTS[key]) key = 'modern';
  state.font = key;
  wishCard.dataset.font = key;
  fontSelect.value = key;
  if (save) {
    try { localStorage.setItem('ny_font', key); } catch (e) {}
  }
  renderQR();
}
function applyAlign(key, save = true) {
  if (!TEXT_ALIGNS.includes(key)) key = 'center';
  state.align = key;
  wishCard.dataset.align = key;
  alignSelect.value = key;
  if (save) {
    try { localStorage.setItem('ny_align', key); } catch (e) {}
  }
  renderQR();
}
function applyCardBg(key, save = true) {
  if (!CARD_BGS.includes(key)) key = 'classic';
  state.cardBg = key;
  wishCard.dataset.cardBg = key;
  bgSelect.value = key;
  if (save) {
    try { localStorage.setItem('ny_bg', key); } catch (e) {}
  }
  renderQR();
}
function applyFestival(key, opts = {}) {
  const fromInit = !!opts.fromInit;
  if (key && !FESTIVALS[key]) key = null;
  const wasFestival = state.festival;
  state.festival = key;
  festivalResetBtn.classList.toggle('hidden', !key);
  if (key) {
    const f = FESTIVALS[key];
    state.customMessage = f.msg[state.lang];
    customMsgInput.value = state.customMessage;
    updateCharCount();
    // An explicit ?theme= beats the festival's suggested theme on load.
    if (!fromInit || !urlTheme) {
      if (!wasFestival) state.themeBeforeFestival = state.theme;
      state.festivalTheme = f.theme;
      applyTheme(f.theme, !fromInit);
    } else {
      state.festivalTheme = null;
    }
    if (!fromInit) {
      playUiSound();
      showToast(fill(t('festivalOn'), { name: f.name[state.lang] }));
    }
  } else {
    // Back to New Year mode: restore the visitor's own theme, unless they
    // deliberately picked a different one while the festival was active.
    if (state.themeBeforeFestival && state.theme === state.festivalTheme) {
      applyTheme(state.themeBeforeFestival);
    }
    state.themeBeforeFestival = null;
    state.festivalTheme = null;
  }
  updateCardTexts();
  renderReceiver(state.receiverName || t('dearFriend'), false);
  updateCustomMsgDisplay();
  renderQR();
}

// ====== COUNTDOWN ======
let lastCountSec = -1;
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
  if (secs !== lastCountSec) {
    lastCountSec = secs;
    cdS.classList.remove('tick');
    void cdS.offsetWidth;
    cdS.classList.add('tick');
  }
}
setInterval(tickCountdown, 1000);

// ====== RECEIVER / MESSAGE ======
function getCardTexts() {
  if (state.festival && FESTIVALS[state.festival]) {
    const f = FESTIVALS[state.festival];
    return { title: f.title[state.lang], banner: f.banner[state.lang], emoji: f.emoji };
  }
  return { title: t('greetingPrefix'), banner: CONFIG.year, emoji: '✨' };
}
function updateCardTexts() {
  const c = getCardTexts();
  cardBadge.textContent = state.festival
    ? `${c.emoji} ${c.banner.toUpperCase()}`
    : '✨ HAPPY NEW YEAR ✨';
  yearDisplay.textContent = c.banner;
  yearDisplay.classList.toggle('banner-festival', !!state.festival);
}
function renderReceiver(name, animate = true) {
  const cleanName = name && name.trim() ? name.trim() : t('dearFriend');
  state.receiverName = cleanName;
  receiverDisplay.textContent = '';
  receiverDisplay.appendChild(document.createTextNode(`${getCardTexts().title}, `));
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
  renderShayari(false); // keep a personalised {name} shayari in sync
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
  if (customMsgDisplay) {
    customMsgDisplay.classList.remove('roll-in');
    void customMsgDisplay.offsetWidth;
    customMsgDisplay.classList.add('roll-in');
  }
  renderQR();
  showToast(state.lang === 'hi' ? '✨ Nayi wish taiyaar hai!' : '✨ Your new wish is ready!');
  playUiSound();
}

// ====== PHOTO ======
function currentPhotoSrc() {
  return state.photoDataUrl || state.photoExternal;
}
function updatePhotoUI() {
  const src = currentPhotoSrc();
  if (src) {
    cardPhoto.src = src;
    photoFrame.classList.remove('hidden');
    photoThumbSection.src = src;
    photoThumbSection.classList.remove('hidden');
  } else {
    photoFrame.classList.add('hidden');
    cardPhoto.removeAttribute('src');
    photoThumbSection.classList.add('hidden');
    photoThumbSection.removeAttribute('src');
  }
  document.querySelectorAll('.remove-photo-btn').forEach((b) => b.classList.toggle('hidden', !src));
  localPhotoNote.classList.toggle('hidden', !state.photoDataUrl);
}
cardPhoto.addEventListener('error', () => {
  photoFrame.classList.add('hidden');
  photoThumbSection.classList.add('hidden');
  document.querySelectorAll('.remove-photo-btn').forEach((b) => b.classList.add('hidden'));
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
function clearPhoto() {
  state.photoDataUrl = '';
  state.photoExternal = '';
  photoInput.value = '';
  updatePhotoUI();
  renderQR();
}
document.querySelectorAll('.remove-photo-btn').forEach((btn) =>
  btn.addEventListener('click', clearPhoto),
);
photoPickBtn2.addEventListener('click', () => photoInput.click());

// ====== FLIP + 3D TILT ======
function setFlipped(on) {
  flipInner.classList.toggle('flipped', on);
  flipBtnFront.setAttribute('aria-pressed', String(on));
  flipBtnPanel.setAttribute('aria-pressed', String(on));
  flipBackBtn.setAttribute('aria-pressed', String(on));
}
function toggleFlip() {
  setFlipped(!flipInner.classList.contains('flipped'));
  playUiSound();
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
    const noteEl = document.querySelector('.surprise-note');
    if (noteEl) noteEl.textContent = t('noVoiceNote');
    iconizeButtons();
    return;
  }
  voiceBtn.disabled = false;
  voiceBtn.textContent = voiceSpeaking ? t('voiceStop') : t('voiceBtn');
  voiceBtn.setAttribute('aria-pressed', String(voiceSpeaking));
  iconizeButtons();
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
    `${getCardTexts().title}, ${state.receiverName || t('dearFriend')}!`,
    shayariPlainText(currentShayariText()),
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
  document.querySelectorAll('.music-toggle-btn').forEach((btn) => {
    btn.innerHTML = `<span class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span>${musicOn ? t('musicOn') : t('musicBtn')}</span>`;
    btn.setAttribute('aria-pressed', String(musicOn));
    btn.classList.toggle('playing', musicOn);
  });
}

// Wrap each button's leading emoji/symbol in a .btn-icon span so every icon
// can be animated (hover pop, active press, contextual motion). Re-run after
// language switches, which rewrite button text via applyI18n. Buttons that
// already carry structured markup (music equalizer) are left untouched.
function iconizeButtons() {
  document.querySelectorAll('.btn, .mini-btn, .chip').forEach((btn) => {
    if (btn.classList.contains('music-toggle-btn') || btn.querySelector('.btn-icon, .eq')) return;
    const txt = btn.textContent.trim();
    if (!txt) return;
    const m = txt.match(/^(\S+)\s*([\s\S]*)$/);
    if (!m || !/[^\p{L}\p{N}]/u.test(m[1])) return;
    const icon = document.createElement('span');
    icon.className = 'btn-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = m[1];
    btn.textContent = '';
    btn.appendChild(icon);
    if (m[2].trim()) btn.appendChild(document.createTextNode(' ' + m[2].trim()));
  });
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
function toggleMusic() {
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
}
document.querySelectorAll('.music-toggle-btn').forEach((btn) =>
  btn.addEventListener('click', toggleMusic),
);

// ====== SHARE URL / QR ======
function getBaseUrl() {
  return window.location.origin + window.location.pathname;
}
function buildStatusText() {
  const link = buildShareUrl({ status: '1' }).url;
  const texts = getCardTexts();
  const heading = state.festival ? texts.banner : `${texts.emoji} ${texts.title} ${CONFIG.year}!`;
  if (state.lang === 'en') {
    return `${heading}\nTap the link — a special wish with your name, a shayari and a prayer is waiting for you! 👇\n${link}`;
  }
  return `${heading}\nUpar wale link ko kholo — tumhare naam ki khaas wish, shayari aur prarthana tumhara intezaar kar rahi hai! 👇\n${link}`;
}

// Keep share links SHORT and clean: only non-default values travel in the
// URL, the photo is never propagated (it stays on the sender's device),
// and a long (especially Hindi) message is trimmed to a URL-safe encoded
// length so WhatsApp and the QR code never choke on a mega-link.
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
  const wantsStatus = !!(extra && extra.status);
  const sender = (overrides && overrides.sender) || currentSender();
  const to = wantsStatus ? '' : (overrides && overrides.to) || customToInput.value.trim() || urlReceiver;
  const q = new URLSearchParams();
  if (sender && sender !== CONFIG.defaultSender) q.set('from', sender);
  if (to) q.set('to', to);
  if (state.theme !== 'midnight') q.set('theme', state.theme);
  if (state.lang === 'en') q.set('lang', 'en');
  if (state.customMessage.trim()) q.set('msg', fitMessageForUrl(state.customMessage));
  if (state.font !== 'modern') q.set('font', state.font);
  if (state.align !== 'center') q.set('align', state.align);
  if (state.cardBg !== 'classic') q.set('bg', state.cardBg);
  if (state.festival) q.set('festival', state.festival);
  if (extra) Object.entries(extra).forEach(([key, value]) => q.set(key, value));
  const qs = q.toString();
  return { sender, to, url: qs ? `${getBaseUrl()}?${qs}` : getBaseUrl() };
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
    if (!qr) throw new Error('QR code overflow');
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
    document.querySelectorAll('.qr-live-img').forEach((img) => {
      img.src = currentQrDataUrl;
      img.classList.remove('qr-pop');
      void img.offsetWidth;
      img.classList.add('qr-pop');
    });
  } catch (e) {
    currentQrDataUrl = '';
  }
}
function downloadQr() {
  if (!currentQrDataUrl) renderQR();
  if (!currentQrDataUrl) {
    showToast(state.lang === 'hi' ? 'QR nahi ban paya.' : 'Could not create the QR code.');
    return;
  }
  const a = document.createElement('a');
  a.href = currentQrDataUrl;
  a.download = 'new-year-qr.png';
  a.click();
}
downloadQrBtn.addEventListener('click', downloadQr);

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

  // Card background style chosen in the studio.
  if (state.cardBg === 'glow') {
    const glow = g.createRadialGradient(W / 2, 120, 40, W / 2, 120, 640);
    glow.addColorStop(0, pal.accent);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalAlpha = 0.32;
    g.fillStyle = glow;
    g.fillRect(0, 0, W, H);
    g.globalAlpha = 1;
  } else if (state.cardBg === 'stars') {
    g.fillStyle = pal.accent;
    for (let sx = 60; sx < W; sx += 64) {
      for (let sy = 60; sy < H; sy += 64) {
        g.globalAlpha = 0.35;
        g.beginPath();
        g.arc(sx + ((sy / 64) % 2) * 32, sy, 3, 0, Math.PI * 2);
        g.fill();
      }
    }
    g.globalAlpha = 1;
  } else if (state.cardBg === 'frame') {
    g.strokeStyle = pal.accent;
    g.lineWidth = 4;
    roundRectPath(g, 34, 34, W - 68, H - 68, 36);
    g.stroke();
    g.lineWidth = 1.5;
    g.globalAlpha = 0.7;
    roundRectPath(g, 52, 52, W - 104, H - 104, 28);
    g.stroke();
    g.globalAlpha = 1;
  }

  const cardTexts = getCardTexts();
  const fontStack = FONTS[state.font].stack;
  const alignX = state.align === 'left' ? 100 : state.align === 'right' ? W - 100 : W / 2;

  g.textAlign = 'center';
  const grad = g.createLinearGradient(0, 0, W, 0);
  grad.addColorStop(0, pal.accent);
  grad.addColorStop(1, pal.accent2);

  let y = 168;
  g.fillStyle = grad;
  g.font = '900 96px "Segoe UI", system-ui, sans-serif';
  g.fillText(cardTexts.title, W / 2, y);
  y += 128;
  g.font = cardTexts.banner.length > 8 ? '900 92px "Segoe UI", system-ui, sans-serif' : '900 158px "Segoe UI", system-ui, sans-serif';
  g.fillText(cardTexts.banner, W / 2, y);
  y += 92;

  g.fillStyle = pal.text;
  g.textAlign = state.align;
  g.font = `800 58px ${fontStack}`;
  y = wrapText(g, `${cardTexts.title}, ${state.receiverName || t('dearFriend')}!`, alignX, y, 880, 68, 2) + 18;
  g.textAlign = 'center';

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
  g.font = photoDrawn ? `400 38px ${fontStack}` : `400 42px ${fontStack}`;
  g.textAlign = state.align;
  const shayari = shayariPlainText(currentShayariText());
  y = wrapText(g, shayari, alignX, y, 880, photoDrawn ? 52 : 58, photoDrawn ? 4 : 6) + 14;

  // Only add the custom message when there is room left above the sender
  // line and the QR block in the bottom-right corner.
  if (y < H - 330) {
    g.fillStyle = pal.muted;
    g.font = `italic 400 34px ${fontStack}`;
    y = wrapText(g, customMsgDisplay.textContent, alignX, y, 880, 46, photoDrawn ? 2 : 3) + 18;
  }

  g.fillStyle = pal.accent;
  g.font = '700 40px "Segoe UI", system-ui, sans-serif';
  g.textAlign = state.align;
  const senderY = Math.min(y + 12, currentQrDataUrl ? H - 252 : H - 150);
  g.fillText(`— ${currentSender()}`, alignX, senderY);
  g.textAlign = 'center';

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
  a.download = state.festival ? `happy-${state.festival}.png` : `happy-new-year-${CONFIG.year}.png`;
  a.click();
}
function wrapCanvasLines(ctx, text, maxWidth, maxLines) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(test).width > maxWidth) {
      lines.push(line);
      line = word;
      if (lines.length >= maxLines) {
        line = '';
        break;
      }
    } else {
      line = test;
    }
  }
  if (line && lines.length < maxLines) lines.push(line);
  return lines;
}

// WhatsApp Status artwork: 1080x1920 card with the same personalised texts
// as the web card — ready to post as a status image.
async function downloadStatusImage() {
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const cs = getComputedStyle(document.body);
  const varOr = (name, fallback) => cs.getPropertyValue(name).trim() || fallback;
  const bg1 = varOr('--bg1', '#101b3c');
  const bg2 = varOr('--bg2', '#0a1226');
  const bg3 = varOr('--bg3', '#04070f');
  const accent = varOr('--accent', '#f6d488');
  const accent2 = varOr('--accent2', '#e0aa4e');
  const muted = varOr('--muted', '#c9d2e8');

  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, bg1);
  grad.addColorStop(0.55, bg2);
  grad.addColorStop(1, bg3);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  const glow = ctx.createRadialGradient(W / 2, 420, 60, W / 2, 420, 560);
  glow.addColorStop(0, accent);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(W / 2, 420, 560, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  ctx.strokeStyle = accent;
  ctx.lineWidth = 6;
  ctx.strokeRect(38, 38, W - 76, H - 76);
  ctx.strokeStyle = accent2;
  ctx.lineWidth = 2;
  ctx.strokeRect(60, 60, W - 120, H - 120);

  const texts = getCardTexts();
  ctx.textAlign = 'center';
  let y = 330;
  ctx.font = '170px serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(texts.emoji || '🎆', W / 2, y);
  y += 150;

  ctx.font = '800 60px Georgia, serif';
  ctx.fillStyle = accent;
  for (const line of wrapCanvasLines(ctx, texts.banner, W - 260, 2)) {
    ctx.fillText(line, W / 2, y);
    y += 76;
  }
  y += 36;

  ctx.font = '800 96px Georgia, serif';
  ctx.fillStyle = '#ffffff';
  for (const line of wrapCanvasLines(ctx, state.receiverName || t('dearFriend'), W - 240, 2)) {
    ctx.fillText(line, W / 2, y);
    y += 118;
  }
  y += 24;

  ctx.fillStyle = accent;
  ctx.fillRect(W / 2 - 160, y, 320, 4);
  y += 96;

  ctx.font = '46px Georgia, serif';
  ctx.fillStyle = muted;
  for (const line of wrapCanvasLines(ctx, shayariPlainText(currentShayariText()), W - 250, 7)) {
    ctx.fillText(line, W / 2, y);
    y += 66;
  }

  const msg = state.customMessage.trim();
  if (msg && y < H - 520) {
    y += 26;
    ctx.font = 'italic 42px Georgia, serif';
    ctx.fillStyle = accent;
    for (const line of wrapCanvasLines(ctx, msg, W - 280, 4)) {
      if (y > H - 460) break;
      ctx.fillText(line, W / 2, y);
      y += 60;
    }
  }

  ctx.font = '700 150px Georgia, serif';
  ctx.globalAlpha = 0.14;
  ctx.fillStyle = accent;
  ctx.fillText(String(CONFIG.year), W / 2, H - 170);
  ctx.globalAlpha = 1;

  ctx.font = '44px Georgia, serif';
  ctx.fillStyle = muted;
  ctx.fillText(`— ${currentSender()}`, W / 2, H - 250);

  const qrEl = document.getElementById('qrImgSection');
  if (qrEl && qrEl.src) {
    try {
      const qrImg = await loadImage(qrEl.src);
      if (qrImg) ctx.drawImage(qrImg, W - 330, H - 470, 220, 220);
    } catch (e) {
      // QR is decoration on the status card — never block the download.
    }
  }

  const a = document.createElement('a');
  a.href = canvas.toDataURL('image/png');
  a.download = state.festival ? `happy-${state.festival}-status.png` : 'happy-new-year-2027-status.png';
  document.body.appendChild(a);
  a.click();
  a.remove();
}

async function downloadPosterWithToast(btn, kind = 'poster') {
  let savedHtml = null;
  if (btn) {
    savedHtml = btn.innerHTML;
    btn.disabled = true;
    btn.textContent = t('generating');
    btn.classList.add('is-busy');
    btn.setAttribute('aria-busy', 'true');
  }
  try {
    if (kind === 'status') {
      await downloadStatusImage();
      showToast(t('statusImgDone'));
    } else {
      await downloadPoster();
      showToast(state.lang === 'hi' ? '⬇️ PNG poster download ho gaya!' : '⬇️ PNG poster downloaded!');
    }
  } catch (e) {
    showToast(kind === 'status' ? t('statusImgFailed') : state.lang === 'hi' ? 'PNG nahi ban paya — dobara try karein.' : 'Could not create the PNG — please try again.');
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.classList.remove('is-busy');
      btn.removeAttribute('aria-busy');
      btn.innerHTML = savedHtml;
    }
  }
}
downloadPngBtn.addEventListener('click', (e) => downloadPosterWithToast(e.currentTarget));

// ====== PRINT / PDF ======
function populatePrint() {
  const c = getCardTexts();
  printReceiver.textContent = `${c.title}, ${state.receiverName || t('dearFriend')}!`;
  printYear.textContent = c.banner;
  printShayari.textContent = shayariPlainText(currentShayariText());
  printMsg.textContent = customMsgDisplay.textContent;
  printSender.textContent = `— ${currentSender()}`;
  const sheet = document.getElementById('printSheet');
  sheet.style.fontFamily = FONTS[state.font].stack;
  sheet.style.textAlign = state.align;
}
function doPrint() {
  populatePrint();
  window.print();
}
printBtn.addEventListener('click', doPrint);

// ====== REVEAL ======
function revealWish(name, keepShayari = false) {
  const cleanName = name && name.trim() ? name.trim() : '';
  renderReceiver(cleanName || t('dearFriend'));
  state.hasRevealed = true;
  showCard(wishCard);
  if (cleanName) {
    try {
      localStorage.setItem('ny_viewer_name', cleanName);
    } catch (e) {}
  }
  senderDisplay.textContent = currentSender();
  if (!keepShayari) {
    const list = getShayaris();
    const prayerIdxs = list
      .map((entry, i) => (entry.cat === 'prayer' ? i : -1))
      .filter((i) => i >= 0);
    currentShayariIdx =
      cleanName && prayerIdxs.length
        ? prayerIdxs[Math.floor(Math.random() * prayerIdxs.length)]
        : Math.floor(Math.random() * list.length);
  }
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

function shareOnWhatsApp() {
  const { sender, to, url } = buildShareUrl();
  bumpStat('shares');
  const cardTitle = getCardTexts().title;
  let message;
  if (state.festival) {
    message = to
      ? `✨ *${cardTitle}, ${to}!* 🎆\n\n*${sender}* ${state.lang === 'en' ? 'has made a special surprise card in your name — open it now' : 'ne aapke naam se ek special surprise card banaya hai, abhi kholein'} 👇\n${url}`
      : `✨ *${sender}* ${state.lang === 'en' ? 'has sent you a special' : 'ne aapke liye ek khaas'} *${cardTitle}* ${state.lang === 'en' ? 'surprise' : 'surprise'}! 🎁🎆\n\n${state.lang === 'en' ? 'Click below to see your greeting' : 'Apna naam dekhne ke liye niche click karein'} 👇\n${url}`;
  } else if (state.lang === 'en') {
    message = to
      ? `✨ *Happy New Year ${CONFIG.year}, ${to}!* 🎆\n\n*${sender}* has made a special surprise card in your name — open it now 👇\n${url}`
      : `✨ *${sender}* has sent you a special *Happy New Year ${CONFIG.year}* surprise! 🎁🎆\n\nClick below to see your greeting 👇\n${url}`;
  } else if (to) {
    message = `✨ *Happy New Year ${CONFIG.year}, ${to}!* 🎆\n\n*${sender}* ne aapke naam se ek special surprise card banaya hai, abhi kholein 👇\n${url}`;
  } else {
    message = `✨ *${sender}* ne aapke liye ek khaas *Happy New Year ${CONFIG.year}* surprise bheja hai! 🎁🎆\n\nApna naam dekhne ke liye niche click karein 👇\n${url}`;
  }
  window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank');
}
whatsappShareBtn.addEventListener('click', shareOnWhatsApp);

function flashCopied(btn) {
  if (!btn) return;
  const orig = btn.innerHTML;
  btn.disabled = true;
  btn.textContent = t('copied');
  setTimeout(() => {
    btn.innerHTML = orig;
    btn.disabled = false;
  }, 1600);
}
async function copyShareLink(btn) {
  const { url } = buildShareUrl();
  if (await copyText(url)) {
    bumpStat('copies');
    flashCopied(btn);
    showToast(state.lang === 'hi' ? 'Status link copy ho gaya!' : 'Status link copied!');
  } else {
    showToast(state.lang === 'hi' ? 'URL bar se link copy kar lein.' : 'Please copy the link from the address bar.');
  }
}
copyLinkBtn.addEventListener('click', (e) => copyShareLink(e.currentTarget));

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

  rawNames.forEach((friendName, rowIdx) => {
    const personalUrl = buildShareUrl(null, { to: friendName, sender: bulkSender }).url;
    const waText =
      state.lang === 'en'
        ? `✨ *Happy New Year ${CONFIG.year}, ${friendName}!* 🎆\n\n*${bulkSender}* has made a special surprise card in your name — open it now 👇\n${personalUrl}`
        : `✨ *Happy New Year ${CONFIG.year}, ${friendName}!* 🎆\n\n*${bulkSender}* ne aapke naam se ek special surprise card banaya hai, abhi kholein 👇\n${personalUrl}`;
    generatedBulkRows.push(`${friendName}: ${personalUrl}`);

    const row = document.createElement('div');
    row.className = 'bulk-item';
    row.style.animationDelay = `${Math.min(rowIdx, 14) * 70}ms`;

    const nameEl = document.createElement('div');
    nameEl.className = 'bulk-name';
    nameEl.textContent = friendName;

    const actions = document.createElement('div');
    actions.className = 'bulk-actions';

    const waBtn = document.createElement('button');
    waBtn.className = 'mini-btn mini-wa';
    waBtn.innerHTML = '<span class="btn-icon" aria-hidden="true">📲</span>WhatsApp';
    waBtn.addEventListener('click', () => {
      bumpStat('shares');
      window.open(`https://wa.me/?text=${encodeURIComponent(waText)}`, '_blank');
    });

    const cpBtn = document.createElement('button');
    cpBtn.className = 'mini-btn mini-copy';
    cpBtn.innerHTML = '<span class="btn-icon" aria-hidden="true">🔗</span>Copy';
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


// ====== V3: COLLECTIONS, GALLERY, EFFECTS STUDIO, HERO, NAV, RESET ======
function scrollToEl(el) {
  if (!el) return;
  try {
    el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
  } catch (e) {}
}

const SHAYARI_CATS = ['all', 'general', 'friendship', 'family', 'motivational', 'prayer'];
function catI18nKey(cat) {
  return 'cat' + cat[0].toUpperCase() + cat.slice(1);
}
function buildShayariFilters() {
  shayariFilters.innerHTML = '';
  SHAYARI_CATS.forEach((cat) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'chip' + (state.shayariCat === cat ? ' active' : '');
    btn.textContent = t(catI18nKey(cat));
    btn.setAttribute('aria-pressed', String(state.shayariCat === cat));
    btn.addEventListener('click', () => {
      state.shayariCat = cat;
      buildShayariFilters();
      renderShayariCollection();
      playUiSound();
    });
    shayariFilters.appendChild(btn);
  });
}
function renderShayariCollection() {
  if (!shayariGrid) return;
  buildShayariFilters();
  const list = getShayaris();
  shayariGrid.innerHTML = '';
  list.forEach((entry, idx) => {
    if (state.shayariCat !== 'all' && entry.cat !== state.shayariCat) return;
    const card = document.createElement('article');
    card.className = 'shayari-card';
    card.style.animationDelay = `${idx * 60}ms`;
    const textEl = document.createElement('p');
    textEl.innerHTML = personalizeShayariHtml(entry.text); // built-in strings; receiver name is escaped
    const meta = document.createElement('span');
    meta.className = 'shayari-cat';
    meta.textContent = t(catI18nKey(entry.cat));
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-outline shayari-use';
    btn.textContent = t('useShayari');
    btn.addEventListener('click', () => {
      currentShayariIdx = idx;
      renderShayari();
      playUiSound();
      if (!state.hasRevealed) {
        revealWish(viewerNameInput.value, true);
      } else {
        showCard(wishCard);
        scrollToEl(wishCard);
      }
    });
    card.appendChild(textEl);
    card.appendChild(meta);
    card.appendChild(btn);
    shayariGrid.appendChild(card);
  });
}

function renderGallery() {
  if (!galleryTrack) return;
  galleryTrack.innerHTML = '';
  Object.entries(THEMES).forEach(([key, theme]) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'gal-card' + (state.theme === key ? ' active' : '');
    btn.style.background = `linear-gradient(150deg, ${theme.swatch[0]}, ${theme.swatch[1]})`;
    btn.style.color = theme.canvas.text;
    const emoji = document.createElement('span');
    emoji.className = 'gal-emoji';
    emoji.textContent = '🎆';
    const nameEl = document.createElement('strong');
    nameEl.textContent = theme.label;
    const sub = document.createElement('span');
    sub.textContent = `Happy New Year ${CONFIG.year}`;
    const applyEl = document.createElement('span');
    applyEl.className = 'gal-apply';
    applyEl.textContent = t('galleryApply');
    btn.append(emoji, nameEl, sub, applyEl);
    btn.addEventListener('click', () => {
      applyTheme(key);
      renderGallery();
      playUiSound();
      if (state.hasRevealed) {
        showCard(wishCard);
        scrollToEl(wishCard);
      } else {
        scrollToEl(entryCard);
      }
    });
    galleryTrack.appendChild(btn);
  });
}
galleryPrevBtn.addEventListener('click', () =>
  galleryTrack.scrollBy({ left: -340, behavior: reducedMotion ? 'auto' : 'smooth' }),
);
galleryNextBtn.addEventListener('click', () =>
  galleryTrack.scrollBy({ left: 340, behavior: reducedMotion ? 'auto' : 'smooth' }),
);

function renderFestivals() {
  if (!festivalGrid) return;
  festivalGrid.innerHTML = '';
  Object.entries(FESTIVALS).forEach(([key, f]) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'fest-card' + (state.festival === key ? ' active' : '');
    const emoji = document.createElement('span');
    emoji.className = 'fest-emoji';
    emoji.textContent = f.emoji;
    const nameEl = document.createElement('strong');
    nameEl.textContent = f.name[state.lang];
    const sub = document.createElement('span');
    sub.textContent = f.banner[state.lang];
    btn.append(emoji, nameEl, sub);
    btn.addEventListener('click', () => {
      applyFestival(key);
      renderFestivals();
      if (state.hasRevealed) {
        showCard(wishCard);
        scrollToEl(wishCard);
      } else {
        scrollToEl(entryCard);
      }
    });
    festivalGrid.appendChild(btn);
  });
}
festivalResetBtn.addEventListener('click', () => {
  applyFestival(null);
  renderFestivals();
});

// --- Celebration effects studio controls ---
function updateFxUI() {
  fxIntensity.value = String(state.fxIntensity);
  fxIntensityVal.textContent = `${state.fxIntensity}%`;
  particlesToggleBtn.setAttribute('aria-pressed', String(state.particlesOn));
  soundToggleBtn.setAttribute('aria-pressed', String(state.soundOn));
}
fxIntensity.addEventListener('input', () => {
  state.fxIntensity = Number(fxIntensity.value);
  fxIntensityVal.textContent = `${state.fxIntensity}%`;
  try { localStorage.setItem('ny_fx', String(state.fxIntensity)); } catch (e) {}
});
fxFireworksBtn.addEventListener('click', () => {
  launchGrandCelebration();
  playUiSound();
});
fxConfettiBtn.addEventListener('click', () => {
  spawnConfetti(120);
  playUiSound();
});
particlesToggleBtn.addEventListener('click', () => {
  state.particlesOn = !state.particlesOn;
  try { localStorage.setItem('ny_particles', state.particlesOn ? '1' : '0'); } catch (e) {}
  updateFxUI();
});
soundToggleBtn.addEventListener('click', () => {
  state.soundOn = !state.soundOn;
  try { localStorage.setItem('ny_sound', state.soundOn ? '1' : '0'); } catch (e) {}
  updateFxUI();
  playUiSound();
});
function updateFullscreenBtn() {
  if (!fullscreenBtn) return;
  fullscreenBtn.textContent = document.fullscreenElement ? t('fsExit') : t('fsEnter');
}
fullscreenBtn.addEventListener('click', () => {
  if (document.fullscreenElement) {
    const p = document.exitFullscreen && document.exitFullscreen();
    if (p && p.catch) p.catch(() => {});
    return;
  }
  const el = document.documentElement;
  const req = el.requestFullscreen && el.requestFullscreen();
  if (req && req.catch) {
    req.catch(() =>
      showToast(state.lang === 'hi' ? 'Fullscreen is browser mein nahi mila.' : 'Fullscreen is not available in this browser.'),
    );
  }
  launchGrandCelebration();
});
document.addEventListener('fullscreenchange', updateFullscreenBtn);

// --- Studio selects ---
fontSelect.addEventListener('change', () => { applyFont(fontSelect.value); playUiSound(); });
alignSelect.addEventListener('change', () => { applyAlign(alignSelect.value); playUiSound(); });
bgSelect.addEventListener('change', () => { applyCardBg(bgSelect.value); playUiSound(); });

// --- Hero actions ---
heroCreateBtn.addEventListener('click', () => {
  playUiSound();
  if (!state.hasRevealed) {
    showCard(entryCard);
    scrollToEl(entryCard);
    setTimeout(() => {
      try { viewerNameInput.focus({ preventScroll: true }); } catch (e) {}
    }, reducedMotion ? 0 : 500);
  } else {
    showCard(wishCard);
    setFlipped(false);
    scrollToEl(wishCard);
  }
});
heroExploreBtn.addEventListener('click', () => scrollToEl(document.getElementById('gallerySection')));
heroCelebrateBtn.addEventListener('click', () => {
  playCelebrationChime();
  launchGrandCelebration();
});
heroShareBtn.addEventListener('click', shareOnWhatsApp);
scrollDownBtn.addEventListener('click', () =>
  scrollToEl(state.hasRevealed ? wishCard : entryCard),
);

// Magnetic hover on hero buttons (fine pointers only, never reduced motion)
if (finePointer && !reducedMotion) {
  document.querySelectorAll('.magnetic').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - (r.left + r.width / 2);
      const y = e.clientY - (r.top + r.height / 2);
      el.style.transform = `translate(${(x * 0.16).toFixed(1)}px, ${(y * 0.3).toFixed(1)}px)`;
    });
    el.addEventListener('pointerleave', () => {
      el.style.transform = '';
    });
  });
}

// --- Photo parallax (rAF-throttled, clipped by the frame) ---
let parallaxTicking = false;
function updateParallax() {
  parallaxTicking = false;
  if (reducedMotion || photoFrame.classList.contains('hidden')) return;
  const r = photoFrame.getBoundingClientRect();
  if (r.bottom < 0 || r.top > window.innerHeight) return;
  const offset = ((r.top + r.height / 2) - window.innerHeight / 2) * 0.05;
  cardPhoto.style.transform = `scale(1.18) translateY(${(-offset).toFixed(1)}px)`;
}
window.addEventListener(
  'scroll',
  () => {
    if (!parallaxTicking) {
      parallaxTicking = true;
      requestAnimationFrame(updateParallax);
    }
  },
  { passive: true },
);

// --- Download & Share Center actions + reset ---
function wireActionButtons() {
  const on = (cls, fn) =>
    document.querySelectorAll(cls).forEach((b) => b.addEventListener('click', (e) => fn(e.currentTarget)));
  on('.act-whatsapp', () => shareOnWhatsApp());
  on('.act-copy-link', (btn) => copyShareLink(btn));
  on('.act-download-png', (btn) => downloadPosterWithToast(btn));
  on('.act-print', () => doPrint());
  on('.act-download-qr', () => downloadQr());
  on('.act-flip', () => {
    if (!state.hasRevealed) {
      revealWish(viewerNameInput.value);
    } else {
      showCard(wishCard);
      toggleFlip();
      scrollToEl(wishCard);
    }
  });
  on('.act-reset', () => resetSettings());
  on('.act-status-text', async () => {
    if (await copyText(buildStatusText())) {
      bumpStat('shares');
      showToast(t('statusTextCopied'));
    }
  });
  on('.act-status-img', (btn) => downloadPosterWithToast(btn, 'status'));
}

// Viral engine: turn any friend's name into a ready-to-send personal link.
if (genPersonalLinkBtn) {
  genPersonalLinkBtn.addEventListener('click', async () => {
    const name = personalNameInput ? personalNameInput.value.trim() : '';
    if (!name) {
      showToast(t('personalLinkNameNeeded'));
      if (personalNameInput) personalNameInput.focus({ preventScroll: true });
      return;
    }
    const url = buildShareUrl(null, { to: name }).url;
    if (personalLinkOut) {
      personalLinkOut.value = url;
      personalLinkOut.classList.remove('hidden');
      personalLinkOut.select();
    }
    if (await copyText(url)) {
      bumpStat('shares');
      showToast(fill(t('personalLinkCopied'), { name }));
    }
    playUiSound();
  });
}

function resetSettings() {
  ['ny_theme', 'ny_lang', 'ny_font', 'ny_align', 'ny_bg', 'ny_sound', 'ny_fx', 'ny_particles', 'ny_viewer_name'].forEach(
    (k) => { try { localStorage.removeItem(k); } catch (e) {} },
  );
  Object.keys(stats).forEach((k) => { stats[k] = 0; });
  try { localStorage.setItem('ny_stats_v2', JSON.stringify(stats)); } catch (e) {}
  state.soundOn = false;
  state.particlesOn = !reducedMotion;
  state.fxIntensity = 60;
  state.shayariCat = 'all';
  clearPhoto();
  customToInput.value = '';
  customMsgInput.value = '';
  state.customMessage = '';
  customSenderInput.value = '';
  senderDisplay.textContent = senderName;
  viewerNameInput.value = '';
  if (state.festival) applyFestival(null);
  applyFont('modern', false);
  applyAlign('center', false);
  applyCardBg('classic', false);
  applyTheme('midnight', false);
  applyLang('hi', false);
  updateFxUI();
  renderStats();
  if (!reducedMotion) {
    setFlipped(true);
    setTimeout(() => setFlipped(false), 880);
  }
  showToast(t('resetDone'));
}

// --- Scroll reveal + premium nav indicator ---
function initScrollFx() {
  const revealEls = document.querySelectorAll('.reveal');
  if (reducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('in-view'));
  } else {
    document.body.classList.add('reveal-on');
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add('in-view');
            io.unobserve(en.target);
          }
        });
      },
      { threshold: 0.1 },
    );
    revealEls.forEach((el) => io.observe(el));
  }

  const links = [...document.querySelectorAll('[data-navlink]')];
  function moveIndicator(link) {
    if (!link || !navIndicator) return;
    navIndicator.style.width = `${link.offsetWidth}px`;
    navIndicator.style.transform = `translateX(${link.offsetLeft}px)`;
  }
  function setActive(rawId) {
    const id = rawId === 'wishCard' ? 'entryCard' : rawId;
    links.forEach((l) => {
      const on = l.dataset.navlink === id;
      l.classList.toggle('active', on);
      if (on) {
        l.setAttribute('aria-current', 'true');
        moveIndicator(l);
      } else {
        l.removeAttribute('aria-current');
      }
    });
  }
  links.forEach((link) => {
    link.addEventListener('click', (e) => {
      const target = link.dataset.navlink;
      if (target === 'entryCard') {
        e.preventDefault();
        if (state.hasRevealed) {
          showCard(wishCard);
          scrollToEl(wishCard);
        } else {
          showCard(entryCard);
          scrollToEl(entryCard);
        }
      } else if (target === 'bulkCard') {
        e.preventDefault();
        showCard(bulkCard);
        scrollToEl(bulkCard);
      }
    });
  });
  window.addEventListener('resize', () => {
    const cur = document.querySelector('[data-navlink].active');
    if (cur) moveIndicator(cur);
  });
  if ('IntersectionObserver' in window && !reducedMotion) {
    const secIo = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) setActive(en.target.id);
        });
      },
      { rootMargin: '-35% 0px -55% 0px' },
    );
    ['entryCard', 'wishCard', 'shayariSection', 'effectsSection', 'gallerySection', 'festivalSection', 'bulkCard'].forEach(
      (id) => {
        const el = document.getElementById(id);
        if (el) secIo.observe(el);
      },
    );
  }
  requestAnimationFrame(() => setActive(state.hasRevealed ? 'wishCard' : 'entryCard'));
}

// ====== FIREWORKS + CONFETTI CANVAS ENGINE ======
const canvas = document.getElementById('fxCanvas');
const ctx = canvas.getContext('2d');
let sparks = [];
let confetti = [];
let ambientParticles = [];
let fxFrame = 0;
function initAmbientParticles() {
  const area = window.innerWidth * window.innerHeight;
  const count = Math.min(90, Math.max(26, Math.floor(area / 20000)));
  ambientParticles = Array.from({ length: count }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: 1 + Math.random() * 2.2,
    vy: -(0.12 + Math.random() * 0.4),
    phase: Math.random() * Math.PI * 2,
    speed: 0.008 + Math.random() * 0.02,
    color: palette[Math.floor(Math.random() * palette.length)],
  }));
}
const palette = ['#ffd86f', '#ff6b6b', '#4ecdc4', '#ff9ff3', '#feca57', '#74b9ff', '#ffffff'];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  initAmbientParticles();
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
  // Raise the canvas over the card for a few seconds so the celebration
  // feels like an overlay, then settle back behind the UI.
  document.body.classList.add('celebrating');
  clearTimeout(launchGrandCelebration._timer);
  launchGrandCelebration._timer = setTimeout(() => {
    document.body.classList.remove('celebrating');
  }, 4500);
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
    if (state.fxIntensity <= 0) return;
    if (Math.random() * 100 >= state.fxIntensity) return;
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

  fxFrame++;
  if (state.particlesOn && !reducedMotion) {
    for (const pt of ambientParticles) {
      pt.y += pt.vy;
      pt.x += Math.sin(fxFrame * pt.speed + pt.phase) * 0.3;
      if (pt.y < -6) {
        pt.y = canvas.height + 6;
        pt.x = Math.random() * canvas.width;
      }
      if (pt.x < -6) pt.x = canvas.width + 6;
      else if (pt.x > canvas.width + 6) pt.x = -6;
      ctx.globalAlpha = 0.25 + 0.55 * Math.abs(Math.sin(fxFrame * pt.speed + pt.phase));
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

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
applyFont(state.font, false);
applyAlign(state.align, false);
applyCardBg(state.cardBg, false);
updateFxUI();
updateMusicBtn();
iconizeButtons();
updateFullscreenBtn();
initScrollFx();
wireActionButtons();
updateParallax();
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

// ====== SURPRISE OPENING (personalised status / WhatsApp links) ======
let surprisePending = false;
let surpriseStatusMode = false;
let surpriseRememberMode = false;
let surpriseUseGeneric = false;
let surpriseSavedName = '';
function maybeShowSurprise() {
  if (!surpriseOverlay) return;
  const statusMode = new URLSearchParams(window.location.search).get('status') === '1';
  let saved = '';
  try {
    saved = (localStorage.getItem('ny_viewer_name') || '').trim();
  } catch (e) {}
  // Remember My Name: a returning visitor (same browser) is greeted by the
  // name they used before. Other devices simply have nothing saved.
  surpriseRememberMode = !urlReceiver && !statusMode && saved.length > 1;
  if (!urlReceiver && !statusMode && !surpriseRememberMode) return;
  surprisePending = true;
  surpriseStatusMode = statusMode && !urlReceiver;
  surpriseSavedName = saved;
  if (surpriseStatusMode) {
    // Shared from a WhatsApp status: the viewer types their own name — or
    // opens the generic greeting without typing anything.
    if (surpriseTitleEl) surpriseTitleEl.textContent = t('surpriseTitleStatus');
    if (surpriseSubEl) surpriseSubEl.textContent = t('surpriseSubStatus');
    if (surpriseNameInput) {
      surpriseNameInput.placeholder = t('surpriseNamePh');
      surpriseNameInput.classList.remove('hidden');
    }
    if (surpriseGenericBtn) surpriseGenericBtn.classList.remove('hidden');
    if (surpriseOpenBtn) surpriseOpenBtn.textContent = t('surpriseTapStatus');
  } else {
    const name = urlReceiver || saved;
    if (surpriseTitleEl) surpriseTitleEl.textContent = fill(t('surpriseTitle'), { name });
    if (surpriseSubEl) surpriseSubEl.textContent = fill(t('surpriseSub'), { name });
    if (surpriseNameInput) surpriseNameInput.classList.add('hidden');
    if (surpriseGenericBtn) surpriseGenericBtn.classList.add('hidden');
    if (surpriseOpenBtn) surpriseOpenBtn.textContent = t('surpriseTap');
  }
  if (surpriseOpenBtn) iconizeButtons();
  surpriseOverlay.classList.remove('hidden');
  if (surpriseStatusMode && surpriseNameInput) {
    try { surpriseNameInput.focus({ preventScroll: true }); } catch (e) {}
  }
}
function openSurprise() {
  if (!surprisePending) return;
  surprisePending = false;
  const finish = () => {
    surpriseOverlay.classList.add('hidden');
    surpriseOverlay.classList.remove('opening');
    if (surpriseStatusMode || surpriseRememberMode) {
      let name;
      if (surpriseUseGeneric) {
        name = t('dearFriend');
      } else if (surpriseStatusMode) {
        name = (surpriseNameInput && surpriseNameInput.value.trim()) || t('dearFriend');
      } else {
        name = surpriseSavedName || t('dearFriend');
      }
      revealWish(name);
      if (surpriseUseGeneric) {
        // A generic peek must not overwrite the remembered name/sender.
        try { localStorage.removeItem('ny_viewer_name'); } catch (e) {}
        if (viewerNameInput) viewerNameInput.value = '';
      }
    }
    surpriseUseGeneric = false;
    launchGrandCelebration();
    // Reuse the voice button so the spoken wish matches the card exactly:
    // greeting title + receiver name, personalised shayari, custom message.
    if ('speechSynthesis' in window && voiceBtn && !voiceBtn.disabled) {
      voiceBtn.click();
    }
    scrollToEl(wishCard);
  };
  if (reducedMotion) {
    finish();
    return;
  }
  // The gift pops open first, then the celebration takes over.
  surpriseOverlay.classList.add('opening');
  setTimeout(finish, 480);
}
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
document.addEventListener('keydown', (e) => {
  if (!surprisePending) return;
  if (e.target === surpriseNameInput) {
    if (e.key === 'Enter') openSurprise();
    return;
  }
  const tag = (e.target && e.target.tagName) || '';
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
  if (e.key === 'Enter' || e.key === ' ') openSurprise();
});

// Receiver mode: shared link kholne wale ko editing options nahi dikhte —
// personalize/shayari/effects/gallery/photo/qr/festival panels chhupe rehte hain.
// Receiver ko sirf card + download/share actions + apna card banane ka CTA dikhta hai.
function applyReceiverMode() {
  if (!isReceiverVisit) return;
  document.body.classList.add('receiver-mode');
  ['personalizePanel', 'shayariSection', 'effectsSection', 'gallerySection', 'photoSection', 'qrSection', 'festivalSection'].forEach((id) => {
    const el = $(id);
    if (el) el.classList.add('hidden');
  });
  document.querySelectorAll('[data-navlink]').forEach((a) => {
    if (['shayariSection', 'effectsSection', 'gallerySection', 'festivalSection', 'bulkCard'].includes(a.getAttribute('data-navlink'))) a.classList.add('hidden');
  });
  if (heroExploreBtn) heroExploreBtn.classList.add('hidden');
  const cta = $('receiverCta');
  if (cta) cta.classList.remove('hidden');
}
applyReceiverMode();

// Routing on load is LAST (after the canvas engine above is initialized, so a
// direct ?to= link can reveal the wish and celebrate immediately — calling
// revealWish() earlier hit a TDZ ReferenceError on `confetti`).
if (urlFestival) applyFestival(urlFestival, { fromInit: true });
if (isAdminMode) {
  showCard(bulkCard);
} else if (urlReceiver) {
  bumpStat('views');
  revealWish(urlReceiver);
  maybeShowSurprise();
} else {
  showCard(entryCard);
  maybeShowSurprise();
}
