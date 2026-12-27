// Gives every page of a site the look of the Dimitec home page and the same menu: puts nav.js's bar and the
// title into the band at the top, links dusk.css, nav.css and menu.js, and completes the preview picture. Run last, after all builders:   node tools/site/dress.js <folder> [...]
// Safe to run again: a dressed page is undressed first. Pages without our top bar are left alone
// (privacy.html and terms.html come from the app). Builders can also call dress(html, room).
'use strict';
const fs = require('fs'), path = require('path');
const { bar, codeOf } = require('./nav.js');
const BAND = /<div class="dusk[^"]*">\n<!--top-->([\s\S]*?)<!--\/top-->[\s\S]*?<!--title-->([\s\S]*?)<!--\/title-->[\s\S]*?<!--\/dusk-->/;
const LINKS = '<meta name="theme-color" content="#0e3a35">\n<link rel="stylesheet" href="/dusk.css">\n<link rel="stylesheet" href="/nav.css"><script src="/menu.js" defer></script>\n';
const OLD_LINKS = '<meta name="theme-color" content="#0e3a35">\n<link rel="stylesheet" href="/dusk.css">\n';
const TOP = /<(div|header) class="top">[\s\S]*?(?:<!--bar-->|<\/nav>\s*)<\/div><\/\1>/;
const HERO = /<div class="hero"><div class="wrap"[^>]*>[\s\S]*?\n<\/div><\/div>/;
const TITLE = /(<main[^>]*>(?:\s*<section>)?(?:\s*<div class="wrap[^"]*">)?\s*)((?:<p class="(?:crumb|eyebrow)">[\s\S]*?<\/p>\s*)?<h1[^>]*>[\s\S]*?<\/h1>(?:\s*<p class="lede">[\s\S]*?<\/p>)?)/;
const MARK = '<!--title was here-->';

function undress(h) {
  const m = h.match(BAND);
  return m ? h.replace(BAND, () => m[1]).replace(MARK, () => m[2]).replace(LINKS, '').replace(OLD_LINKS, '').replace(/<body class="is-\w+">/, '<body>') : h;
}
// Link previews want a picture: the first screenshot of the page, or the site's own.
const ORIGIN = { www: 'https://www.dimitec.ca', prosight: 'https://prosight.dimitec.ca', whatababy: 'https://whatababy.dimitec.ca', guides: 'https://guides.dimitec.ca' };
const PICTURE = { www: '/img/prosight-feature.jpg', prosight: '/img/8grid.jpg', whatababy: '/img/quad.jpg', guides: '/img/prosight-icon.png' };
function preview(h, site) {
  if (h.includes('og:image') || h.includes('content="noindex')) return h;
  const own = (h.match(/<img src="(\/img\/[^"]+\.(?:jpg|png))"/g) || []).map(x => x.slice(10, -1)).find(x => !/icon|dusk/.test(x));
  return h.replace('</head>', () => `<meta property="og:image" content="${ORIGIN[site]}${own || PICTURE[site]}"><meta name="twitter:card" content="summary_large_image">\n</head>`);
}
function dress(h, room, site, at) {
  h = undress(h);
  const top = h.match(TOP), hero = h.match(HERO), front = !!hero && hero[0].includes('<figure');
  const title = hero ? hero[0] : (h.match(TITLE) || [])[2];
  if (!top || !title) return null;
  const lang = codeOf(h.match(/<html[^>]* lang="([^"]+)/)[1]), menu = (top[0].match(/<details class="lang-menu">[\s\S]*?<\/details>/) || [''])[0];
  const newTop = bar(site, lang, at, menu, top[1]);
  const marked = `<!--title-->${title}<!--/title-->`;
  const inside = front ? marked : `<div class="wrap first"><div class="say">${marked}</div><img class="house" src="/img/dusk/${room}.svg" width="400" height="326" alt=""></div>`;
  const out = h.replace(title, () => MARK)
    .replace(top[0], () => `<div class="dusk ${front ? 'front' : 'inner'}">\n<!--top-->${newTop}<!--/top-->\n${inside}\n</div><!--/dusk-->`)
    .replace('</head>', () => LINKS + '</head>').replace('<body>', `<body class="is-${room}">`);
  if (!BAND.test(out)) throw Error('dress.js: the band is missing on ' + site + at);
  return preview(out, site).replace(/href="https:\/\/www\.dimitec\.ca\/press"/g, 'href="https://www.dimitec.ca/press/"');
}
module.exports = { dress, undress };

if (require.main === module) for (const root of process.argv.slice(2)) {
  const name = path.basename(path.resolve(root)), left = [];
  const room = rel => /whatababy/.test(name) ? 'baby' : /(^|\/)windows\//.test(rel) ? 'pc' : /guides/.test(name) && rel.split('/').length > 1 && !/^(de|fr|es|it|nl|pl|tr|ja|ko|id|pt-br|zh|fa)\/index\.html$/.test(rel) ? 'door' : 'phone';
  const site = /whatababy/.test(name) ? 'whatababy' : /guides/.test(name) ? 'guides' : 'prosight';
  let n = 0;
  (function walk(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const f = path.join(dir, e.name), rel = path.relative(root, f).replace(/\\/g, '/');
      if (e.isDirectory()) { if (!/^[_.]/.test(e.name) && e.name !== 'get') walk(f); continue; }
      if (!f.endsWith('.html')) continue;
      const h = fs.readFileSync(f, 'utf8'), out = dress(h.replace(/\r\n/g, '\n'), room(rel), site, '/' + rel.replace(/index\.html$/, ''));
      if (out === null) left.push(rel); else { n++; if (out !== h) fs.writeFileSync(f, out); }
    }
  })(root);
  console.log(`${name}: ${n} pages dressed${left.length ? ', left alone: ' + left.join(' ') : ''}`);
}
