# Tools

**[Open the website](https://abhishekagrahari307-max.github.io/Tools/)**

- **[Celebration Studio](https://abhishekagrahari307-max.github.io/Tools/celebration-studio/)** — choose from 100 templates for each of 13 occasions (or add a personal template), create a Hindi or English invitation, share the link or QR and receive RSVPs by WhatsApp or email. No login required. [Dashboard](https://abhishekagrahari307-max.github.io/Tools/celebration-studio/#/dashboard) · [How it works](celebration-studio/README.md).
- **[Wishlys birthday letters](https://abhishekagrahari307-max.github.io/Tools/wishlys-studio/)** — a separate studio with six illustrated stations, a photo album, a melody and a printable keepsake. Guest links need no account. It is linked from the Dashboard and keeps its own drafts; the original Birthday Wish Studio below is unchanged. [Guide](wishlys-studio/README.md).
- **[Birthday Wish Studio](https://abhishekagrahari307-max.github.io/Tools/birthday-wishes/)** — the original birthday cards, including [Garima’s card](https://abhishekagrahari307-max.github.io/Tools/birthday-wishes/#/wish/garima). [Sharing guide](birthday-wishes/README.md).
- **[File tools](https://abhishekagrahari307-max.github.io/Tools/file-tools.html)** — convert, resize, merge, shrink and PDF-to-Word, all inside the browser tab. Files are never uploaded; PDF libraries are vendored in `vendor/`, so nothing loads from a CDN.

- **[ToolKit Quiz](https://abhishekagrahari307-max.github.io/Tools/quiz.html)** — six subjects, 120 curated questions plus unlimited auto-generated ones and a difficulty that follows your answers. Practice explains every question, the timed test gives 20 questions in 15 minutes, and your score history stays in the browser. No sign-up, no network calls.
- **[Happy New Year 2027 surprise card](https://abhishekagrahari307-max.github.io/Tools/new-year.html)** — Version 3.0 Ultra Premium: a cinematic celebration experience — premium sticky nav, rolling hero typography, a 3D-flip Greeting Studio (name, message, 4 fonts, text alignment, 4 card backgrounds, 10 themes), a categorized Shayari Collection, a Celebration Effects Studio (fireworks intensity, gold particles, sound effects, fullscreen), a Premium Card Gallery, Photo Greeting Maker, QR section, Festival Collection (Diwali, Eid, Christmas, Holi), a Download & Share Center, a live countdown, a local wish generator, voice greeting, music, PNG poster and print/PDF export, plus WhatsApp sharing and a bulk generator for 100+ personalised links. Open it with `?to=Name&from=Sender&theme=royal&lang=en&msg=…` to greet one person, add `&font=elegant&align=left&bg=glow&festival=diwali` for studio looks and festival modes, or use `?admin=1` for bulk links. The WhatsApp preview image is `new-year-preview.jpg` (1200×630) in the repo root, referenced by the page's Open Graph tags. Works offline as an installable PWA; nothing is uploaded.
- **[Design & UI Toolkit](https://abhishekagrahari307-max.github.io/Tools/design-tools.html)** — 16 curated resources in one searchable, filterable page: 8 design-reference sites (landing pages, footers, motion, icons, typography, backgrounds) and 8 free React UI libraries (maps, charts, streaks, AI voice/chat, forms, playful components), plus a copyable “reference, don't copy” prompt for AI tools.

## New Year wish card & design toolkit

`design-tools.html` is a single-file page in the repo root (inline CSS/JS, no CDN, no build step). The New Year card is split the same way as the quiz app — `new-year.html` + `new-year.css` + `new-year.js`, plus `new-year.webmanifest`, `new-year-sw.js`, `new-year-icon-192.png`/`new-year-icon-512.png`, the `new-year-preview.jpg` Open Graph image, and the vendored QR library in `vendor/qrcode-generator*.js` (MIT, see `vendor/qrcode-generator-LICENSE.md`) — still with no build step and no runtime CDN:

- **New Year 2027 card, Version 3.0** (`new-year.html` + `new-year.css` + `new-year.js`): a glassmorphism page with an animated hero, a live countdown to the next New Year (turning into a celebration message on 1 January), and a 3D greeting card that flips to reveal a custom message and QR code and tilts with a fine pointer (never under `prefers-reduced-motion`). Eight categorized Hindi and eight English shayari (General, Family, Motivational, Friendship) rotate with animated name typography (Devanagari and emoji names included), the whole UI switches Hindi ⇄ English, and scroll-revealed sections (Shayari Collection, Effects Studio, Gallery, Festivals, Share Center) keep every control animated and functional. Ten whitelisted themes (Midnight Gold, Royal Purple, Emerald Luxe, Rose Sparkle, Ocean Party, Sunset Glow, Candy Pop, Silver Frost, Royal Crimson and a light Honey theme) restyle the page, poster and fireworks backdrop.
- **Personalisation by URL, all validated**: `?to=Name` (or `?name=Name`) opens the wish addressed to that person, `?from=Sender` sets who it is from, `?theme=royal` picks a theme (unknown values fall back to Midnight Gold), `?lang=en` starts in English, `?msg=…` carries a custom message (max 200 characters, always rendered as text — names and messages can never inject markup), and `?photo=https://…jpg` shows an https image (credentials and non-image URLs are rejected; a locally uploaded photo instead stays on the device and only appears on screen and in downloads). With none of these, an entry screen asks the visitor for their name first. The visitor's chosen name, theme and language are remembered in `localStorage` only.
- **Make & share**: a template-based wish generator (heartfelt / funny / formal / friends, in both languages — deliberately local templates rather than a network AI call, since GitHub Pages has no backend), a voice greeting via `speechSynthesis`, an optional generated music loop (WebAudio, off by default), a QR code of the greeting link (drawn locally, downloadable), a 1080×1350 PNG poster export (theme colours, photo and QR included), and a print-only greeting sheet for Print/PDF. “WhatsApp par Share Karein” shares the fully personalised link in the visitor's own name, Copy puts the same link on the clipboard/status, and `?admin=1` opens the bulk generator: paste any number of names (100+ is fine, duplicates are removed) for one WhatsApp-ready `?to=` link per friend, with copy-all and a downloadable `.txt` list. Privacy-friendly counts (greets opened, shares, bulk links) are kept in `localStorage` on the device only — the page makes no network requests of its own.
- **Installable & offline**: `new-year.webmanifest` plus `new-year-sw.js` cache only this page's assets, network-first when online with the cached page as the offline fallback; every other ToolKit Pro page passes straight through the service worker untouched. Ambient fireworks stop under `prefers-reduced-motion`, controls are real buttons/labels with visible focus and a skip link, and the layout is single-column on small Android screens.
- **Design & UI Toolkit** (`design-tools.html`): the 16 resources are a static array rendered and filtered (all / design sites / UI libraries / Websites / Motion / Assets) and searched entirely in the browser. Outbound links go straight to each resource's own site/docs.

`node --test tests/new-pages.test.mjs` checks that both pages are single documents loading only local assets, every element id the New Year script looks up exists, its `?to=`/`?from=`/`?admin=1` handling and 1200×630 preview image ship, on-load routing still runs after the canvas engine is initialised (the TDZ regression), the 10 themes are whitelisted in both CSS and JS, every `data-i18n` key exists in both language dictionaries, names/messages render as text with https-only photos, the QR licence and PWA files ship, and the page never phones home — plus that the toolkit really lists 16 resources with real outbound URLs (no search-engine placeholders) and the homepage links both pages.

## Quiz

`quiz.html` + `quiz-data.js` + `quiz-gen.js` + `quiz.js` — a self-contained, adaptive quiz app:

- **120 curated questions**: Physics, Chemistry, Mathematics, Biology, General Knowledge, Computer & Web (20 each, with a one-line explanation and a topic for every question).
- **Unlimited auto-generated questions**: `quiz-gen.js` builds new questions at run time — calculated physics and maths problems plus shuffled element, formula, capital, currency, organ, shortcut and tag tables asked in both directions. Every generated question has a computed answer and its own explanation, so the paper never runs out and never repeats inside one attempt.
- **Adaptive difficulty**: each question carries `easy`, `medium` or `hard`. Practice keeps a rolling four-answer window and moves the level up when you are on a run and down when you slip; a timed test starts at the level your last attempt ended on and picks each new question from the accuracy so far. The current level is shown in the quiz bar and in every review item.
- **Practice mode** is endless — step past the newest question and a fresh one appears at the current difficulty; **timed test** gives 20 questions in 15 minutes with a countdown, mark-for-review, a question grid and a two-step submit.
- **Results**: score ring, correct/wrong/skipped, time, difficulty reached, per-question review with filters, “retry the wrong ones”, share text and a print layout.
- **History** in `localStorage` only (last 30 attempts, mode, starting → final difficulty, best score per subject) — no account, no server, no network requests.
- Keyboard support (1–4 to answer, arrow keys to move), 360 px layout, and no CDN: icons are inline SVG and the score ring is CSS.

`web-quiz.html` is now a `noindex` redirect to the new page. Question bank integrity (four options, valid keys, no duplicates, balanced answer positions) and the generator (every subject × level returns four distinct options with a computed answer and an explanation) are checked by `node --test tests/quiz.test.mjs`.

## File tools

`file-tools.html` + `file-tools.js` are one page with 20 tools that run entirely on the visitor’s device. Files are never uploaded; `pdf-lib` (MIT) and `pdf.js` (Apache-2.0) are vendored in `vendor/` with their licences, and the worker path is local, so the page works offline and behind blocked CDNs.

| PDF tool       | What it does                                               | Anchor                      |
| -------------- | ---------------------------------------------------------- | --------------------------- |
| Merge PDF      | Joins several PDFs in a chosen order                       | `file-tools.html#merge`     |
| Split PDF      | Page ranges, or one file per page                          | `file-tools.html#split`     |
| PDF to JPG     | Every page as JPG or PNG                                   | `file-tools.html#pdftojpg`  |
| Images to PDF  | JPG/PNG/WebP into one PDF, fit or A4                       | `file-tools.html#imgtopdf`  |
| Compress PDF   | Clean the structure, or search settings to hit a KB target | `file-tools.html#compress`  |
| PDF to Word    | Real `.docx` (built-in ZIP writer), page breaks kept       | `file-tools.html#word`      |
| PDF to text    | The selectable text as `.txt`, page by page                | `file-tools.html#pdftext`   |
| Organise pages | Reorder or delete pages                                    | `file-tools.html#organize`  |
| Rotate PDF     | 90/180/270° on all or selected pages                       | `file-tools.html#rotate`    |
| Page numbers   | Bottom/top, “3”, “3 / 12” or “Page 3”                      | `file-tools.html#pagenum`   |
| Watermark PDF  | Text across every page, diagonal or flat                   | `file-tools.html#watermark` |

| Image tool         | What it does                                              | Anchor                         |
| ------------------ | --------------------------------------------------------- | ------------------------------ |
| Image converter    | JPG ⇄ PNG ⇄ WebP with quality control                     | `file-tools.html#convert`      |
| Image resizer      | Fit, exact pixels or percent                              | `file-tools.html#resize`       |
| Compress to a size | Searches quality and dimensions to fit an exact KB target | `file-tools.html#imgcompress`  |
| Crop image         | Exact pixel crop from the top-left corner                 | `file-tools.html#crop`         |
| Rotate & flip      | 90/180/270° plus horizontal/vertical mirror               | `file-tools.html#rotateflip`   |
| Watermark image    | Name or © line, outlined for any background               | `file-tools.html#imgwatermark` |
| Background colour  | Flattens transparency onto white or any hex colour        | `file-tools.html#whitebg`      |
| Photo + signature  | Stacks both into the single image forms ask for           | `file-tools.html#photosign`    |
| Passport photo     | 35×45 mm, 35×35 mm, 2×2 in, 50×70 mm at 150–600 dpi       | `file-tools.html#passport`     |

Two older standalone pages still work and are linked from the footer: [image compressor](img-compress.html) and [photo enhancer](pho-en.html).

`node --test tests/*.test.*` fails if a homepage link is a placeholder, if any local link or `#fragment` is missing, if a tool tile has no panel/runner, or if the vendored libraries and licences go missing.
