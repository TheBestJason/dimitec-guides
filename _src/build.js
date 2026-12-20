// Builds guides.dimitec.ca from the Camera Model Lookup book (../camera-lookup/index.html).
//   node _src/build.js            -> writes /<slug>/index.html, index.html, sitemap.xml, robots.txt
// The book is the source of truth for every step, port and URL; this script only lays it out.
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const BOOK = path.join(ROOT, '..', 'camera-lookup', 'index.html');
const SITE = 'https://guides.dimitec.ca';
const LOOKUP = 'https://thebestjason.github.io/camera-lookup/';
const PLAY = 'https://play.google.com/store/apps/details?id=com.dimitec.prosight&referrer=utm_source%3Dguides%26utm_medium%3Dweb%26utm_campaign%3D';
const UPDATED = '2026-12-20';

const html = fs.readFileSync(BOOK, 'utf8');
const s = html.indexOf('{', html.indexOf('<script id="data"'));
const book = JSON.parse(html.slice(s, html.indexOf('</script>', s)));
const brandRow = name => {
  const b = book.brands.find(x => x[0] === name);
  if (!b) throw new Error('brand not in book: ' + name);
  return { name: b[0], proc: book.procIds[b[1]], rtsp: b[2], tier: b[3], models: b[4] };
};

// Home-camera pages. `brands` are names exactly as in the book; the first one supplies the URL.
// `app` is the note ProSight itself shows for that brand (copied from CameraBrand.kt).
const PAGES = [
  { slug: 'reolink', title: 'Reolink', brands: ['Reolink'] },
  { slug: 'hikvision', title: 'Hikvision', brands: ['Hikvision'] },
  { slug: 'annke', title: 'Annke', brands: ['Annke'], app: 'Annke rebrands Hikvision hardware, so Hikvision stream paths usually apply.' },
  { slug: 'hilook-hiwatch', title: 'HiLook and HiWatch', brands: ['HiLook / HiWatch'] },
  { slug: 'anpviz', title: 'Anpviz', brands: ['Anpviz'] },
  { slug: 'dahua', title: 'Dahua', brands: ['Dahua'] },
  { slug: 'amcrest', title: 'Amcrest', brands: ['Amcrest'] },
  { slug: 'lorex', title: 'Lorex', brands: ['Lorex'] },
  { slug: 'imou', title: 'Imou', brands: ['Imou'], app: 'The password is the safety code printed on the camera, not your Imou account password.' },
  { slug: 'swann', title: 'Swann', brands: ['Swann'] },
  { slug: 'ezviz', title: 'EZVIZ', brands: ['EZVIZ'] },
  { slug: 'tp-link-tapo', title: 'TP-Link Tapo', brands: ['TP-Link Tapo'], app: 'Tapo cameras need a separate camera account created in the Tapo app; your Tapo login will not work.' },
  { slug: 'tp-link-vigi', title: 'TP-Link VIGI', brands: ['TP-Link'] },
  { slug: 'wyze', title: 'Wyze', brands: ['Wyze'], app: 'Wyze needs the optional RTSP firmware flashed, and you set the credentials yourself.' },
  { slug: 'eufy', title: 'eufy', brands: ['Eufy'], app: 'Turn on RTSP/NAS in the eufy Security app; it generates the address and its own credentials. There is no pattern to guess, and no ONVIF on any eufy model.' },
  { slug: 'foscam', title: 'Foscam', brands: ['Foscam'] },
  { slug: 'uniview', title: 'Uniview (UNV)', brands: ['Uniview'] },
  { slug: 'night-owl', title: 'Night Owl', brands: ['Night Owl'] },
  { slug: 'zosi', title: 'Zosi', brands: ['Zosi'] },
  { slug: 'xmeye-icsee', title: 'XMEye / iCSee cameras (Hiseeu, Escam, Techage, ANRAN)', short: 'XMEye / iCSee', brands: ['Hiseeu', 'Escam', 'Techage', 'ANRAN'] },
  { slug: 'vstarcam-sricam', title: 'VStarcam and Sricam', brands: ['VStarcam', 'Sricam'] },
  { slug: 'wansview', title: 'Wansview', brands: ['Wansview'] },
  { slug: 'revotech', title: 'Revotech', brands: ['Revotech'] },
  { slug: 'aqara', title: 'Aqara', brands: ['Aqara'] },
  { slug: 'defender', title: 'Defender', brands: ['Defender'], app: 'Dahua platform. The ONVIF user is a separate account from the web login.' },
];
const CLOUD = ['Ring', 'Arlo', 'Google Nest', 'Blink', 'SimpliSafe', 'TP-Link Kasa', 'Tuya / Smart Life', 'Xiaomi / Mi Home', 'Apple HomeKit Secure Video'];

// ---------- helpers ----------
const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Mark up commands and URLs inside a step as code.
function stepHtml(t) {
  // Pull out commands, URLs and stream paths first, escape the rest, then put them back as <code>.
  const keep = [];
  const hold = m => { keep.push(m); return `\u0000${keep.length - 1}\u0000`; };
  let out = t
    .replace(/ffprobe [^"]*"[^"]*"/g, hold)
    .replace(/(?:rtsps?|https?):\/\/[^\s"',;)]+/g, hold)
    .replace(/(?<![\w/])\/[A-Za-z][\w./?=&-]*(?:_main|_sub|\.sdp|\/\d{3}|stream\d|video\d|live\/ch0|ch\d+\/\d)\b/g, hold);
  out = esc(out);
  return out.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${esc(keep[i])}</code>`);
}
const head = ({ title, desc, url, jsonld }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:type" content="article">
<link rel="icon" href="/img/prosight-icon.png">
<link rel="stylesheet" href="/site.css">
<link rel="stylesheet" href="/guides.css">
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld)}</script>` : ''}
</head>
<body>
<header class="top"><div class="wrap">
  <a class="brand" href="/"><img src="/img/prosight-icon.png" alt="" width="34" height="34"> ProSight camera guides</a>
  <nav aria-label="Site"><a href="/">All brands</a><a href="${LOOKUP}">Model lookup</a><a href="https://www.dimitec.ca">Dimitec</a></nav>
</div></header>
<main class="wrap narrow">
`;
const foot = `</main>
<footer><div class="wrap">
  <div>© 2026 Dimitec Technologies Inc., Canada · <a href="https://www.dimitec.ca/press">Press</a> · <a href="https://prosight.dimitec.ca/privacy.html">ProSight privacy</a></div>
  <div class="small">Steps come from our <a href="${LOOKUP}">Camera Model Lookup</a> reference. Firmware changes menus and can switch protocols off between releases, so check against the camera in front of you. Brand names belong to their owners; this site is not affiliated with them.</div>
</div></footer>
</body>
</html>
`;
const cta = campaign => `<aside class="cta">
  <p><strong>ProSight: IP Camera Viewer</strong> is a free, ad-free Android app that shows up to eight RTSP/ONVIF cameras on your home network, with sound, two-way talk, PTZ and motion alerts. Video goes straight from camera to phone.</p>
  <p><a class="btn" href="${PLAY}${campaign}">Get it on Google Play</a></p>
  <p class="small">Works on the same network as the cameras only (no remote viewing). Android 8.0 or later. An optional subscription, ProSight Plus, adds split and quad view, snapshots, recording and on-device person detection.</p>
</aside>`;

// ---------- brand pages ----------
const written = [];
const byProc = {};
for (const p of PAGES) {
  const rows = p.brands.map(brandRow);
  p.proc = rows[0].proc;
  (byProc[p.proc] = byProc[p.proc] || []).push(p);
}

for (const p of PAGES) {
  const rows = p.brands.map(brandRow);
  const main = rows[0];
  const proc = book.procs[main.proc];
  const short = p.short || p.title;
  const models = rows.reduce((n, r) => n + r.models, 0);
  const url = `${SITE}/${p.slug}/`;
  const title = `${short} RTSP URL and Android setup, no cloud | ProSight guides`;
  const desc = `How to switch on RTSP and ONVIF on ${short} cameras, the exact stream address and ports, and how to watch them on Android on your home network.`;
  const sameProc = byProc[p.proc].filter(x => x !== p);
  const jsonld = {
    '@context': 'https://schema.org', '@type': 'HowTo',
    name: `How to view ${short} cameras on Android without the cloud`,
    description: desc, dateModified: UPDATED,
    step: proc.steps.map((t, i) => ({ '@type': 'HowToStep', position: i + 1, text: t })),
  };
  const urls = rows.map(r => `<li>${rows.length > 1 ? esc(r.name) + ': ' : ''}<code>${esc(r.rtsp)}</code></li>`).join('');
  const body = `
<p class="eyebrow">${esc(proc.name)}</p>
<h1>How to view ${esc(short)} cameras on Android without the cloud</h1>
<p class="lede">${esc(short)} cameras run on the <strong>${esc(proc.name.replace(/ platform$/, ''))}</strong> platform. This guide covers ${esc(proc.applies.replace(/\.+$/, ""))}. Follow the steps to turn on the camera's local video stream, then add it to a viewer such as ProSight.</p>

<section class="facts">
  <h2>Quick reference</h2>
  <dl>
    <dt>Stream address</dt><dd><ul class="plain">${urls}</ul><span class="small">&lt;u&gt; and &lt;p&gt; are the camera's username and password; &lt;ip&gt; is its address on your network.</span></dd>
    ${proc.ports ? `<dt>Ports</dt><dd>${esc(proc.ports)}</dd>` : ''}
    <dt>Models in our lookup</dt><dd>${models.toLocaleString('en')} — <a href="${LOOKUP}">find your exact model</a></dd>
  </dl>
</section>

<h2>Set up the camera, step by step</h2>
<ol class="steps">
${proc.steps.map(t => `  <li>${stepHtml(t)}</li>`).join('\n')}
</ol>
${proc.verify ? `<p class="small">Check from a computer (optional): <code>${esc(proc.verify)}</code></p>` : ''}

<h2>Add it to ProSight</h2>
<ol class="steps">
  <li>Make sure your phone is on the same Wi-Fi network as the camera.</li>
  <li>Open ProSight and go to <strong>Settings → Camera Pairing</strong>. ProSight searches your network for cameras.</li>
  <li>Tap <strong>Pair</strong> next to your camera and sign in with the camera's username and password.</li>
  <li>If it isn't found, tap <strong>Add by RTSP URL</strong> and enter the stream address above with your camera's IP address, username and password. <strong>Manual setup (advanced)</strong> lets you set the port and path yourself.</li>
</ol>
${p.app ? `<p class="note"><strong>${esc(short)} tip from the app:</strong> ${esc(p.app)}</p>` : ''}
<p class="small">Two-way talk and pan/tilt/zoom need ONVIF switched on as well as RTSP.</p>

${cta(p.slug)}

${sameProc.length ? `<h2>Same platform, same steps</h2><ul>${sameProc.map(x => `<li><a href="/${x.slug}/">${esc(x.short || x.title)}</a></li>`).join('')}</ul>` : ''}
<p class="small">Last checked ${UPDATED}.</p>
`;
  fs.mkdirSync(path.join(ROOT, p.slug), { recursive: true });
  fs.writeFileSync(path.join(ROOT, p.slug, 'index.html'), head({ title, desc, url, jsonld }) + body + foot);
  written.push({ url, title: short, proc: proc.name });
}

// ---------- cloud-only page ----------
{
  const slug = 'cloud-cameras';
  const url = `${SITE}/${slug}/`;
  const bridge = book.procs['P-BRIDGE'];
  const none = book.procs['P-NONE'];
  const rows = CLOUD.map(brandRow);
  const title = 'Ring, Arlo, Nest, Blink: can you view them over RTSP? | ProSight guides';
  const desc = 'Which cloud cameras have no local RTSP or ONVIF stream, what community bridges exist, and why a local viewer cannot open them directly.';
  const body = `
<p class="eyebrow">Cloud-only cameras</p>
<h1>Ring, Arlo, Nest, Blink and other cloud cameras: can you view them locally?</h1>
<p class="lede">Short answer: not directly. These cameras send video to their maker's cloud and have no RTSP or ONVIF stream on your network, so ProSight and other local viewers can't open them on their own. Some have community bridges that republish the cloud stream locally. Those are unofficial and can stop working whenever the vendor changes something.</p>
<section class="facts"><h2>Brand by brand</h2><dl>
${rows.map(r => `<dt>${esc(r.name)}</dt><dd>${esc(r.rtsp)}</dd>`).join('\n')}
</dl></section>
<h2>${esc(bridge.name)}</h2>
<p>${esc(bridge.applies)}</p>
<ol class="steps">${bridge.steps.map(t => `<li>${stepHtml(t)}</li>`).join('\n')}</ol>
<h2>${esc(none.name)}</h2>
<p>${esc(none.applies)}</p>
<ol class="steps">${none.steps.map(t => `<li>${stepHtml(t)}</li>`).join('\n')}</ol>
<p class="note">If you run one of these bridges and it gives you a plain <code>rtsp://</code> address, you can try it in ProSight with <strong>Add by RTSP URL</strong>. We don't test or support bridges. If you're choosing a camera for local viewing, pick one with built-in RTSP/ONVIF: see the <a href="/">brand guides</a>.</p>
${cta(slug)}
`;
  fs.mkdirSync(path.join(ROOT, slug), { recursive: true });
  fs.writeFileSync(path.join(ROOT, slug, 'index.html'), head({ title, desc, url }) + body + foot);
  written.push({ url, title: 'Cloud cameras', proc: 'cloud' });
}

// ---------- index ----------
{
  const groups = {};
  for (const p of PAGES) (groups[book.procs[p.proc].name] = groups[book.procs[p.proc].name] || []).push(p);
  const title = 'How to view your IP cameras on Android without the cloud: setup guides by brand';
  const desc = 'Step-by-step RTSP and ONVIF setup for Reolink, Hikvision, Dahua, Amcrest, Swann, EZVIZ, Tapo, Lorex and more, with the exact stream address for each brand.';
  const body = `
<p class="eyebrow">Camera setup guides</p>
<h1>Watch your IP cameras on Android, without the cloud</h1>
<p class="lede">Most home security cameras can stream video straight to your phone over your own network using RTSP and ONVIF, but the setting is often hidden or switched off. Pick your brand for the exact steps, ports and stream address.</p>
<p class="small">Many brands are rebadged versions of a few platforms, so brands are grouped by the platform they run on. Not sure? Look up your model number in the <a href="${LOOKUP}">Camera Model Lookup</a> (${book.counts.total.toLocaleString('en')} models).</p>
<div class="grid">
${Object.entries(groups).map(([g, ps]) => `<section><h2>${esc(g)}</h2><ul>${ps.map(p => `<li><a href="/${p.slug}/">${esc(p.short || p.title)}</a></li>`).join('')}</ul></section>`).join('\n')}
<section><h2>Cloud-only cameras</h2><ul><li><a href="/cloud-cameras/">Ring, Arlo, Nest, Blink and others</a></li></ul></section>
</div>
${cta('index')}
`;
  fs.writeFileSync(path.join(ROOT, 'index.html'), head({ title, desc, url: SITE + '/', jsonld: { '@context': 'https://schema.org', '@type': 'WebSite', name: 'ProSight camera guides', url: SITE + '/' } }) + body + foot);
}

fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${SITE}/</loc><lastmod>${UPDATED}</lastmod></url>
${written.map(w => `  <url><loc>${w.url}</loc><lastmod>${UPDATED}</lastmod></url>`).join('\n')}
</urlset>
`);
fs.writeFileSync(path.join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
fs.writeFileSync(path.join(ROOT, 'CNAME'), 'guides.dimitec.ca\n');
fs.writeFileSync(path.join(ROOT, '.nojekyll'), '');
console.log(`${written.length} pages + index written`);
