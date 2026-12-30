// Builds guides.dimitec.ca from the Camera Model Lookup book (../camera-lookup/index.html).
//   node _src/build.js              writes every language: /<slug>/ (English) and /<lang>/<slug>/,
//                                   plus sitemap.xml and robots.txt
//   node _src/build.js --export-en  rewrites _src/i18n/en.json (the text translators work from)
// The book is the source of truth for every step, port and URL; this script only lays it out.
// Translations live in _src/i18n/<lang>.json with the same keys as en.json. A procedure whose
// translation is missing or no longer matches the book (different number of steps) falls back
// to English, and the build says so.
'use strict';
const fs = require('fs');
const path = require('path');
const rtl = require('./rtl.js'); // copied from the Whatababy repository (tools/site/rtl.js)

const ROOT = path.join(__dirname, '..');
const I18N = path.join(__dirname, 'i18n');
const BOOK = path.join(ROOT, '..', 'camera-lookup', 'index.html');
const SITE = 'https://guides.dimitec.ca';
const LOOKUP = 'https://thebestjason.github.io/camera-lookup/';
const PLAY = 'https://play.google.com/store/apps/details?id=com.dimitec.prosight';
const UPDATED = '2026-12-20'; // when the steps were last checked
const CHANGED = '2026-12-27'; // when the pages last changed

// Language code (URL folder) -> hreflang / html lang, Google Play hl, display name.
const LANGS = {
  en: { tag: 'en', hl: 'en', name: 'English' },
  de: { tag: 'de', hl: 'de', name: 'Deutsch' },
  fr: { tag: 'fr', hl: 'fr', name: 'Français' },
  es: { tag: 'es', hl: 'es', name: 'Español' },
  it: { tag: 'it', hl: 'it', name: 'Italiano' },
  nl: { tag: 'nl', hl: 'nl', name: 'Nederlands' },
  pl: { tag: 'pl', hl: 'pl', name: 'Polski' },
  tr: { tag: 'tr', hl: 'tr', name: 'Türkçe' },
  ja: { tag: 'ja', hl: 'ja', name: '日本語' },
  ko: { tag: 'ko', hl: 'ko', name: '한국어' },
  id: { tag: 'id', hl: 'id', name: 'Bahasa Indonesia' },
  'pt-br': { tag: 'pt-BR', hl: 'pt-BR', name: 'Português (Brasil)' },
  zh: { tag: 'zh-Hans', hl: 'zh-CN', name: '简体中文', og: 'zh_CN' },
  // Numbers stay in Latin digits, like the ports and addresses around them.
  fa: { tag: 'fa', hl: 'fa', name: 'فارسی', og: 'fa_IR', rtl: true, num: 'fa-u-nu-latn' },
};

const html = fs.readFileSync(BOOK, 'utf8');
const s = html.indexOf('{', html.indexOf('<script id="data"'));
const book = JSON.parse(html.slice(s, html.indexOf('</script>', s)));
const brandRow = name => {
  const b = book.brands.find(x => x[0] === name);
  if (!b) throw new Error('brand not in book: ' + name);
  return { name: b[0], proc: book.procIds[b[1]], rtsp: b[2], tier: b[3], models: b[4] };
};

// Home-camera pages. `brands` are names exactly as in the book; the first one supplies the URL.
const PAGES = [
  { slug: 'reolink', brands: ['Reolink'] },
  { slug: 'hikvision', brands: ['Hikvision'] },
  { slug: 'annke', brands: ['Annke'] },
  { slug: 'hilook-hiwatch', brands: ['HiLook / HiWatch'] },
  { slug: 'anpviz', brands: ['Anpviz'] },
  { slug: 'dahua', brands: ['Dahua'] },
  { slug: 'amcrest', brands: ['Amcrest'] },
  { slug: 'lorex', brands: ['Lorex'] },
  { slug: 'imou', brands: ['Imou'] },
  { slug: 'swann', brands: ['Swann'] },
  { slug: 'ezviz', brands: ['EZVIZ'] },
  { slug: 'tp-link-tapo', brands: ['TP-Link Tapo'] },
  { slug: 'tp-link-vigi', brands: ['TP-Link'] },
  { slug: 'wyze', brands: ['Wyze'] },
  { slug: 'eufy', brands: ['Eufy'] },
  { slug: 'foscam', brands: ['Foscam'] },
  { slug: 'uniview', brands: ['Uniview'] },
  { slug: 'night-owl', brands: ['Night Owl'] },
  { slug: 'zosi', brands: ['Zosi'] },
  { slug: 'xmeye-icsee', brands: ['Hiseeu', 'Escam', 'Techage', 'ANRAN'] },
  { slug: 'vstarcam-sricam', brands: ['VStarcam', 'Sricam'] },
  { slug: 'wansview', brands: ['Wansview'] },
  { slug: 'revotech', brands: ['Revotech'] },
  { slug: 'aqara', brands: ['Aqara'] },
  { slug: 'defender', brands: ['Defender'] },
];
const CLOUD = ['Ring', 'Arlo', 'Google Nest', 'Blink', 'SimpliSafe', 'TP-Link Kasa', 'Tuya / Smart Life', 'Xiaomi / Mi Home', 'Apple HomeKit Secure Video'];
for (const p of PAGES) p.proc = brandRow(p.brands[0]).proc;
const USED_PROCS = [...new Set([...PAGES.map(p => p.proc), 'P-BRIDGE', 'P-NONE'])];

// ---------- English source text (also what --export-en writes) ----------
// {name} placeholders are filled in by the build. Strings may contain the HTML tags shown.
const EN_UI = {
  siteName: 'ProSight camera guides',
  navAll: 'All brands', navLookup: 'Model lookup',
  footPress: 'Press', footPrivacy: 'ProSight privacy',
  footSource: 'Steps come from our <a href="{lookup}">Camera Model Lookup</a> reference. Firmware changes menus and can switch protocols off between releases, so check against the camera in front of you. Brand names belong to their owners; this site is not affiliated with them.',
  langLabel: 'Language',
  ctaBody: '<strong>ProSight: IP Camera Viewer</strong> is a free, ad-free Android app that shows up to eight RTSP/ONVIF cameras on your home network, with sound, two-way talk, PTZ and motion alerts. Video goes straight from camera to phone.',
  ctaButton: 'Get it on Google Play',
  ctaSmall: 'Works on the same network as the cameras only (no remote viewing). Android 8.0 or later. An optional subscription, ProSight Plus, adds split and quad view, snapshots, recording and on-device person detection.',
  pcHeading: 'Record it on a Windows PC (beta)',
  pcBody: 'ProSight for Windows records RTSP and ONVIF cameras to your own disk and finds the moments with people and vehicles in them. The recordings and the detection stay on your PC.',
  pcBeta: 'This is a test version, in 14 languages. So far it has mostly been tested with simulated cameras, so expect rough edges with real ones. Windows warns about an unknown publisher because the installer is not signed yet.',
  pcLink: 'About ProSight for Windows',
  appEnglish: 'The app is available in 14 languages.',
  pageTitle: '{brand} RTSP URL and Android setup, no cloud',
  pageDesc: 'How to switch on RTSP and ONVIF on {brand} cameras, the exact stream address and ports, and how to watch them on Android on your home network.',
  h1: 'How to view {brand} cameras on Android without the cloud',
  lede: '{brand} cameras run on the <strong>{platform}</strong> platform. This guide covers {applies}. Follow the steps to turn on the camera\'s local video stream, then add it to a viewer such as ProSight.',
  answer: 'The RTSP address of {brand} cameras is {url}.', answerPorts: 'ONVIF uses port {onvif} and RTSP uses port {rtsp}.',
  quickRef: 'Quick reference', streamAddress: 'Stream address',
  streamLegend: '&lt;u&gt; and &lt;p&gt; are the camera\'s username and password; &lt;ip&gt; is its address on your network.',
  ports: 'Ports', modelsInLookup: 'Models in our lookup', findModel: 'find your exact model',
  stepsHeading: 'Set up the camera, step by step',
  verify: 'Check from a computer (optional):',
  addHeading: 'Add it to ProSight',
  add1: 'Make sure your phone is on the same Wi-Fi network as the camera.',
  add2: 'Open ProSight and go to <strong>Settings → Camera Pairing</strong>. ProSight searches your network for cameras.',
  add3: 'Tap <strong>Pair</strong> next to your camera and sign in with the camera\'s username and password.',
  add4: 'If it isn\'t found, tap <strong>Add by RTSP URL</strong> and enter the stream address above with your camera\'s IP address, username and password. <strong>Manual setup (advanced)</strong> lets you set the port and path yourself.',
  appTip: '{brand} tip from the app:',
  onvifNote: 'Two-way talk and pan/tilt/zoom need ONVIF switched on as well as RTSP.',
  samePlatform: 'Same platform, same steps',
  lastChecked: 'Last checked {date}.',
  cloudTitle: 'Ring, Arlo, Nest, Blink: can you view them over RTSP?',
  cloudDesc: 'Which cloud cameras have no local RTSP or ONVIF stream, what community bridges exist, and why a local viewer cannot open them directly.',
  cloudEyebrow: 'Cloud-only cameras',
  cloudH1: 'Ring, Arlo, Nest, Blink and other cloud cameras: can you view them locally?',
  cloudLede: 'Short answer: not directly. These cameras send video to their maker\'s cloud and have no RTSP or ONVIF stream on your network, so ProSight and other local viewers can\'t open them on their own. Some have community bridges that republish the cloud stream locally. Those are unofficial and can stop working whenever the vendor changes something.',
  cloudByBrand: 'Brand by brand',
  cloudNote: 'If you run one of these bridges and it gives you a plain <code>rtsp://</code> address, you can try it in ProSight with <strong>Add by RTSP URL</strong>. We don\'t test or support bridges. If you\'re choosing a camera for local viewing, pick one with built-in RTSP/ONVIF: see the <a href="{home}">brand guides</a>.',
  indexTitle: 'View your IP cameras on Android without the cloud',
  indexDesc: 'Step-by-step RTSP and ONVIF setup for Reolink, Hikvision, Dahua, Amcrest, Swann, EZVIZ, Tapo, Lorex and more, with the exact stream address for each brand.',
  indexEyebrow: 'Camera setup guides',
  indexH1: 'Watch your IP cameras on Android, without the cloud',
  indexLede: 'Most home security cameras can stream video straight to your phone over your own network using RTSP and ONVIF, but the setting is often hidden or switched off. Pick your brand for the exact steps, ports and stream address.',
  indexSmall: 'Many brands are rebadged versions of a few platforms, so brands are grouped by the platform they run on. Not sure? Look up your model number in the <a href="{lookup}">Camera Model Lookup</a> ({count} models).',
  indexCloudGroup: 'Cloud-only cameras',
  indexCloudLink: 'Ring, Arlo, Nest, Blink and others',
};
const EN_TITLES = {
  'hilook-hiwatch': 'HiLook and HiWatch', 'xmeye-icsee': 'XMEye / iCSee', 'vstarcam-sricam': 'VStarcam and Sricam', uniview: 'Uniview (UNV)',
  'tp-link-vigi': 'TP-Link VIGI',
};
// The note ProSight itself shows for the brand (from CameraBrand.kt).
const EN_APP = {
  annke: 'Annke rebrands Hikvision hardware, so Hikvision stream paths usually apply.',
  imou: 'The password is the safety code printed on the camera, not your Imou account password.',
  'tp-link-tapo': 'Tapo cameras need a separate camera account created in the Tapo app; your Tapo login will not work.',
  wyze: 'Wyze needs the optional RTSP firmware flashed, and you set the credentials yourself.',
  eufy: 'Turn on RTSP/NAS in the eufy Security app; it generates the address and its own credentials. There is no pattern to guess, and no ONVIF on any eufy model.',
  defender: 'Dahua platform. The ONVIF user is a separate account from the web login.',
};
function englishSource() {
  const procs = {};
  for (const id of USED_PROCS) {
    const p = book.procs[id];
    procs[id] = { name: p.name, applies: p.applies, ports: p.ports || '', steps: p.steps };
  }
  const cloud = Object.fromEntries(CLOUD.map(n => [n, brandRow(n).rtsp]));
  return { ui: EN_UI, titles: EN_TITLES, app: EN_APP, procs, cloud };
}

if (process.argv.includes('--export-en')) {
  fs.mkdirSync(I18N, { recursive: true });
  fs.writeFileSync(path.join(I18N, 'en.json'), JSON.stringify(englishSource(), null, 2) + '\n');
  console.log('wrote _src/i18n/en.json');
  process.exit(0);
}

// ---------- helpers ----------
const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fill = (t, v) => t.replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));
// Mark up commands, URLs and stream paths inside a step as code; escape the rest.
function stepHtml(t) {
  const keep = [];
  const hold = m => { const t = m.match(/[.]+$/); if (t && /:\/\//.test(m)) m = m.slice(0, -t[0].length); keep.push(m); return `\u0000${keep.length - 1}\u0000` + (t && /:\/\//.test(m + t[0]) ? t[0] : ''); };
  let out = t
    .replace(/ffprobe [^"“”]*["“][^"”]*["”]/g, hold)
    .replace(/(?:rtsps?|https?):\/\/[^\s"',;)、。），；：،؛]+/g, hold)
    .replace(/(?<![\w/])\/[A-Za-z][\w./?=&-]*(?:_main|_sub|\.sdp|\/\d{3}|stream\d|video\d|live\/ch0|ch\d+\/\d)\b/g, hold);
  out = esc(out);
  return out.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${esc(keep[i])}</code>`);
}

const en = englishSource();
const warnings = [];
function loadLang(code) {
  if (code === 'en') return en;
  const f = path.join(I18N, `${code}.json`);
  if (!fs.existsSync(f)) return null;
  const t = JSON.parse(fs.readFileSync(f, 'utf8'));
  const out = { ui: { ...en.ui }, titles: { ...en.titles, ...(t.titles || {}) }, app: { ...en.app }, procs: {}, cloud: { ...en.cloud } };
  for (const k of Object.keys(en.ui)) {
    if (t.ui && typeof t.ui[k] === 'string') out.ui[k] = t.ui[k];
    else if (en.ui[k]) warnings.push(`${code}: ui.${k} missing, English used`);
  }
  for (const k of Object.keys(en.app)) {
    if (t.app && t.app[k]) out.app[k] = t.app[k]; else warnings.push(`${code}: app.${k} missing`);
  }
  for (const k of Object.keys(en.cloud)) if (t.cloud && t.cloud[k]) out.cloud[k] = t.cloud[k];
  for (const id of USED_PROCS) {
    const tp = t.procs && t.procs[id];
    if (tp && Array.isArray(tp.steps) && tp.steps.length === en.procs[id].steps.length && tp.name && tp.applies) out.procs[id] = { ports: en.procs[id].ports, ...tp };
    else { out.procs[id] = en.procs[id]; warnings.push(`${code}: ${id} missing or out of date, English used`); }
  }
  return out;
}

const langs = Object.keys(LANGS).filter(c => c === 'en' || fs.existsSync(path.join(I18N, `${c}.json`)));
const prefix = code => (code === 'en' ? '' : `/${code}`);
const pageUrl = (code, slug) => `${SITE}${prefix(code)}/${slug ? slug + '/' : ''}`;
const alternates = slug => langs.map(c => `<link rel="alternate" hreflang="${LANGS[c].tag}" href="${pageUrl(c, slug)}">`).join('\n')
  + `\n<link rel="alternate" hreflang="x-default" href="${pageUrl('en', slug)}">`;

// Language menu (works without JavaScript) and first-visit redirect by browser language.
// The redirect only runs on English pages, never for search bots, and a language picked
// in the menu is remembered, so choosing English keeps you on English.
const REDIRECT_JS = `<script>(function(){try{var d=document,h=d.documentElement,K="dimitec-lang",ua=navigator.userAgent;
d.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[data-lang]");if(a)try{localStorage.setItem(K,a.getAttribute("data-lang"))}catch(x){}});
if(h.lang!=="en"||/bot|crawl|spider|slurp|preview|lighthouse/i.test(ua))return;
var alt={};[].forEach.call(d.querySelectorAll('link[rel=alternate][hreflang]'),function(l){alt[l.hreflang.toLowerCase()]=l.href});
var s=null;try{s=localStorage.getItem(K)}catch(x){}
function go(t){if(t.slice(0,2)==="zh")t="zh-hans";if(alt[t]&&alt[t]!==location.href.split("#")[0])location.replace(alt[t]+location.hash)}
if(s){if(s!=="en")go(s);return}
var L=navigator.languages||[navigator.language||""];
for(var i=0;i<L.length;i++){var t=(L[i]||"").toLowerCase(),b=t.split("-")[0];if(b==="en")return;if(b==="pt"){go("pt-br");return}if(b==="zh")b="zh-hans";if(alt[b]){go(b);return}}
}catch(e){}})();</script>`;
const langMenu = (code, slug) => `<details class="lang-menu"><summary aria-label="Language">🌐 ${esc(LANGS[code].name)}</summary><ul>${langs.map(c => `<li><a href="${prefix(c)}/${slug ? slug + '/' : ''}" hreflang="${LANGS[c].tag}" lang="${LANGS[c].tag}" data-lang="${c}"${c === code ? ' aria-current="true"' : ''}>${esc(LANGS[c].name)}</a></li>`).join('')}</ul></details>`;
const play = (code, campaign) => `${PLAY}&hl=${LANGS[code].hl}&referrer=utm_source%3Dguides%26utm_medium%3Dweb%26utm_campaign%3D${encodeURIComponent(campaign + (code === 'en' ? '' : '-' + code))}`;

function head(L, code, { title, desc, slug, jsonld }) {
  const url = pageUrl(code, slug);
  return `<!doctype html>
<html lang="${LANGS[code].tag}"${LANGS[code].rtl ? ' dir="rtl"' : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="msvalidate.01" content="25774F3B33B5F05448AE809F3C4D613A">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
${alternates(slug)}
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:type" content="article">
<meta property="og:image" content="${SITE}/img/prosight-share.jpg">
<meta property="og:image:width" content="1024">
<meta property="og:image:height" content="500">
<meta name="twitter:card" content="summary_large_image">
<meta property="og:locale" content="${LANGS[code].og || LANGS[code].tag.replace('-', '_')}">
<link rel="icon" href="/img/prosight-icon.png">
<link rel="stylesheet" href="/site.css">
<link rel="stylesheet" href="/guides.css">
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld)}</script>` : ''}
${REDIRECT_JS}
</head>
<body>
<header class="top"><div class="wrap">
  <a class="brand" href="${prefix(code)}/"><img src="/img/prosight-icon.png" alt="" width="34" height="34"> ${esc(L.ui.siteName)}</a>
  <nav aria-label="Site"><a href="${prefix(code)}/">${esc(L.ui.navAll)}</a><a href="${LOOKUP}">${esc(L.ui.navLookup)}</a><a href="https://www.dimitec.ca">Dimitec</a>${langMenu(code, slug)}</nav>
</div></header>
<main class="wrap narrow">
`;
}
function foot(L, code, slug) {
  const switcher = langs.map(c => c === code
    ? `<strong lang="${LANGS[c].tag}">${esc(LANGS[c].name)}</strong>`
    : `<a href="${prefix(c)}/${slug ? slug + '/' : ''}" hreflang="${LANGS[c].tag}" lang="${LANGS[c].tag}" data-lang="${c}">${esc(LANGS[c].name)}</a>`).join(' · ');
  return `</main>
<footer><div class="wrap">
  <div class="langs">${esc(L.ui.langLabel)}: ${switcher}</div>
  <div>© 2026 Dimitec Technologies Inc., Canada · <a href="https://www.dimitec.ca/press">${esc(L.ui.footPress)}</a> · <a href="https://prosight.dimitec.ca/privacy.html">${esc(L.ui.footPrivacy)}</a></div>
  <div class="small">${fill(L.ui.footSource, { lookup: LOOKUP })}</div>
</div></footer>
</body>
</html>
`;
}
// The PC program is a beta: say so, and link its page, never the installer.
const pc = (L, code) => `<h2>${esc(L.ui.pcHeading)}</h2>
<p>${esc(L.ui.pcBody)}</p>
<p class="small">${esc(L.ui.pcBeta)}</p>
<p><a href="https://prosight.dimitec.ca${prefix(code)}/windows/">${esc(L.ui.pcLink)}</a></p>`;

const cta = (L, code, campaign) => `<aside class="cta">
  <p>${L.ui.ctaBody}</p>
  <p><a class="btn" href="${play(code, campaign)}">${esc(L.ui.ctaButton)}</a></p>
  <p class="small">${L.ui.ctaSmall}${L.ui.appEnglish ? ' ' + L.ui.appEnglish : ''}</p>
</aside>`;
// Brands people have at home: these cameras are also used in nurseries.
const HOME_BRANDS = new Set(["amcrest", "aqara", "eufy", "ezviz", "foscam", "imou", "reolink", "tp-link-tapo", "vstarcam-sricam", "wansview", "wyze", "xmeye-icsee"]), BABY = require("./baby.js");
const baby = (code, slug) => HOME_BRANDS.has(slug) ? `<h2>${esc(BABY[code][0])}</h2>
<p>${esc(BABY[code][1])}</p>
<p><a href="https://whatababy.dimitec.ca${prefix(code)}/camera-as-baby-monitor/">${esc(BABY[code][2])}</a></p>

` : "";
const write = (code, slug, content) => {
  const dir = path.join(ROOT, prefix(code).slice(1), slug || '');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), LANGS[code].rtl ? rtl(content) : content);
};
const brandName = (L, p) => L.titles[p.slug] || en.titles[p.slug] || brandRow(p.brands[0]).name.replace(/^Eufy$/, 'eufy');

// ---------- build every language ----------
const sitemap = [];
for (const code of langs) {
  const L = loadLang(code);
  const loc = LANGS[code].tag, num = LANGS[code].num || loc;
  const byProc = {};
  for (const p of PAGES) (byProc[p.proc] = byProc[p.proc] || []).push(p);

  for (const p of PAGES) {
    const rows = p.brands.map(brandRow);
    const proc = L.procs[p.proc];
    const brand = brandName(L, p);
    const models = rows.reduce((n, r) => n + r.models, 0);
    // People search for "tapo onvif port": say the number in the title, except where a brand has no single one
    const port = ['night-owl', 'zosi', 'vstarcam-sricam'].includes(p.slug) ? '' : (en.procs[p.proc].ports.match(/ONVIF (\d+)/) || [])[1];
    const plainTitle = fill(L.ui.pageTitle, { brand }), title = !port ? plainTitle : code === 'en' ? `${brand} RTSP URL and ONVIF port ${port}: setup steps` : [...plainTitle].length < 48 ? `${plainTitle} (ONVIF ${port})` : plainTitle;
    const desc = port && code === 'en' ? `${brand} cameras: ONVIF port ${port}, RTSP port ${en.procs[p.proc].ports.match(/RTSP (\d+)/)[1]}. The exact stream address, the steps to switch both on, and how to watch on Android at home.` : fill(L.ui.pageDesc, { brand });
    const sameProc = byProc[p.proc].filter(x => x !== p);
    const jsonld = {
      '@context': 'https://schema.org', '@type': 'HowTo', inLanguage: loc,
      name: fill(L.ui.h1, { brand }), description: desc, dateModified: UPDATED,
      step: proc.steps.map((t, i) => ({ '@type': 'HowToStep', position: i + 1, text: t })),
    };
    const urls = rows.map(r => `<li>${rows.length > 1 ? esc(r.name) + ': ' : ''}<code>${esc(r.rtsp)}</code></li>`).join('');
    // The answer in one sentence, first on the page: what search snippets and AI assistants quote
    const rp = (en.procs[p.proc].ports.match(/RTSP (\d+)/) || [])[1], stream = new Set(rows.map(r => r.rtsp)).size === 1 && /^rtsp:\/\/(?!<bridge)\S+$/.test(rows[0].rtsp) ? rows[0].rtsp : '';
    const answer = [stream && fill(L.ui.answer, { brand: esc(brand), url: `<code>${esc(stream)}</code>` }), port && rp && fill(L.ui.answerPorts, { onvif: port, rtsp: rp })].filter(Boolean).join(' ');
    const platform = en.procs[p.proc].name.replace(/ platform$/, '');
    const body = `
<p class="eyebrow">${esc(proc.name)}</p>
<h1>${esc(fill(L.ui.h1, { brand }))}</h1>
<p class="lede">${fill(L.ui.lede, { brand: esc(brand), platform: esc(platform), applies: esc(proc.applies.replace(/[.。]+$/, '')) })}</p>

<section class="facts">
  <h2>${esc(L.ui.quickRef)}</h2>
${answer ? `  <p>${answer}</p>
` : ''}  <dl>
    <dt>${esc(L.ui.streamAddress)}</dt><dd><ul class="plain">${urls}</ul><span class="small">${L.ui.streamLegend}</span></dd>
    ${proc.ports ? `<dt>${esc(L.ui.ports)}</dt><dd>${esc(proc.ports)}</dd>` : ''}
    <dt>${esc(L.ui.modelsInLookup)}</dt><dd>${models.toLocaleString(num)} — <a href="${LOOKUP}">${esc(L.ui.findModel)}</a></dd>
  </dl>
</section>

<h2>${esc(L.ui.stepsHeading)}</h2>
<ol class="steps">
${proc.steps.map(t => `  <li>${stepHtml(t)}</li>`).join('\n')}
</ol>
${book.procs[p.proc].verify ? `<p class="small">${esc(L.ui.verify)} <code>${esc(book.procs[p.proc].verify)}</code></p>` : ''}

<h2>${esc(L.ui.addHeading)}</h2>
<ol class="steps">
  <li>${L.ui.add1}</li>
  <li>${L.ui.add2}</li>
  <li>${L.ui.add3}</li>
  <li>${L.ui.add4}</li>
</ol>
${L.app[p.slug] ? `<p class="note"><strong>${esc(fill(L.ui.appTip, { brand }))}</strong> ${esc(L.app[p.slug])}</p>` : ''}
<p class="small">${L.ui.onvifNote}</p>

${cta(L, code, p.slug)}

${pc(L, code)}

${baby(code, p.slug)}${sameProc.length ? `<h2>${esc(L.ui.samePlatform)}</h2><ul>${sameProc.map(x => `<li><a href="${prefix(code)}/${x.slug}/">${esc(brandName(L, x))}</a></li>`).join('')}</ul>` : ''}
<p class="small">${esc(fill(L.ui.lastChecked, { date: UPDATED }))}</p>
`;
    write(code, p.slug, head(L, code, { title, desc, slug: p.slug, jsonld }) + body + foot(L, code, p.slug));
    sitemap.push(p.slug);
  }

  // cloud-only page
  {
    const slug = 'cloud-cameras';
    const bridge = L.procs['P-BRIDGE'];
    const none = L.procs['P-NONE'];
    const body = `
<p class="eyebrow">${esc(L.ui.cloudEyebrow)}</p>
<h1>${esc(L.ui.cloudH1)}</h1>
<p class="lede">${L.ui.cloudLede}</p>
<section class="facts"><h2>${esc(L.ui.cloudByBrand)}</h2><dl>
${CLOUD.map(n => `<dt>${esc(n)}</dt><dd>${esc(L.cloud[n])}</dd>`).join('\n')}
</dl></section>
<h2>${esc(bridge.name)}</h2>
<p>${esc(bridge.applies)}</p>
<ol class="steps">${bridge.steps.map(t => `<li>${stepHtml(t)}</li>`).join('\n')}</ol>
<h2>${esc(none.name)}</h2>
<p>${esc(none.applies)}</p>
<ol class="steps">${none.steps.map(t => `<li>${stepHtml(t)}</li>`).join('\n')}</ol>
<p class="note">${fill(L.ui.cloudNote, { home: prefix(code) + '/' })}</p>
${cta(L, code, slug)}
`;
    write(code, slug, head(L, code, { title: L.ui.cloudTitle, desc: L.ui.cloudDesc, slug, jsonld: {
      '@context': 'https://schema.org', '@type': 'TechArticle', inLanguage: loc, headline: L.ui.cloudH1, description: L.ui.cloudDesc, dateModified: UPDATED,
      url: pageUrl(code, slug), publisher: { '@type': 'Organization', name: 'Dimitec Technologies Inc.', url: 'https://www.dimitec.ca/' } } }) + body + foot(L, code, slug));
    sitemap.push(slug);
  }

  // index
  {
    const groups = {};
    for (const p of PAGES) (groups[L.procs[p.proc].name] = groups[L.procs[p.proc].name] || []).push(p);
    const body = `
<p class="eyebrow">${esc(L.ui.indexEyebrow)}</p>
<h1>${esc(L.ui.indexH1)}</h1>
<p class="lede">${L.ui.indexLede}</p>
<p class="small">${fill(L.ui.indexSmall, { lookup: LOOKUP, count: book.counts.total.toLocaleString(num) })}</p>
<div class="grid">
${Object.entries(groups).map(([g, ps]) => `<section><h2>${esc(g)}</h2><ul>${ps.map(p => `<li><a href="${prefix(code)}/${p.slug}/">${esc(brandName(L, p))}</a></li>`).join('')}</ul></section>`).join('\n')}
<section><h2>${esc(L.ui.indexCloudGroup)}</h2><ul><li><a href="${prefix(code)}/cloud-cameras/">${esc(L.ui.indexCloudLink)}</a></li></ul></section>
</div>
${cta(L, code, 'index')}

${pc(L, code)}
`;
    write(code, '', head(L, code, { title: L.ui.indexTitle, desc: L.ui.indexDesc, slug: '', jsonld: { '@context': 'https://schema.org', '@type': 'WebSite', inLanguage: loc, name: L.ui.siteName, url: pageUrl(code, '') } }) + body + foot(L, code, ''));
  }
}

// One sitemap entry per page, listing every language version (Google's hreflang sitemap form).
const slugs = ['', ...new Set(sitemap)];
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${slugs.flatMap(slug => langs.map(code => `  <url><loc>${pageUrl(code, slug)}</loc><lastmod>${CHANGED}</lastmod>
${langs.map(c => `    <xhtml:link rel="alternate" hreflang="${LANGS[c].tag}" href="${pageUrl(c, slug)}"/>`).join('\n')}
    <xhtml:link rel="alternate" hreflang="x-default" href="${pageUrl('en', slug)}"/>
  </url>`)).join('\n')}
</urlset>
`);
// AI assistants (ChatGPT, Claude, Perplexity, Gemini) are named explicitly so they can read and cite the guides.
const AI_BOTS = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Google-Extended', 'Applebot-Extended', 'Bingbot'];
fs.writeFileSync(path.join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\n\n${AI_BOTS.map(b => `User-agent: ${b}\nAllow: /\n`).join('')}\nSitemap: ${SITE}/sitemap.xml\n`);
fs.writeFileSync(path.join(ROOT, 'CNAME'), 'guides.dimitec.ca\n');
fs.writeFileSync(path.join(ROOT, '.nojekyll'), '');
const uniq = [...new Set(warnings)];
if (uniq.length) console.log(uniq.join('\n'));
console.log(`${langs.length} languages (${langs.join(', ')}), ${slugs.length} pages each`);
