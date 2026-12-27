// Right-to-left pages (Persian): wraps every run of Latin text, numbers and addresses in
// <bdi dir="ltr"> so that names, paths, URLs and prices keep their own order inside Persian text.
// Safe to run again on a page. Leaves <head>, code, scripts and form text alone.
// One source: tools/site/rtl.js in the Whatababy repository; copied by sync-css.ps1.
'use strict';
const SKIP = /^(script|style|code|pre|bdi|textarea|title|svg)$/i;
// Starts with a letter, a digit or an opening sign; goes on over Latin text, signs and single blanks.
const RUN = /(?:&(?:amp|lt|gt|quot|#39);)?[A-Za-z0-9\u00c0-\u024f\/$+@#~(](?:[A-Za-z0-9\u00c0-\u024f\/$+@#~()\[\]{}'"%.,:;=?!_|*×·→–—-]|&(?:amp|lt|gt|quot|#39);| (?=[A-Za-z0-9\u00c0-\u024f\/$+@#~(×·→–—&-]))*/g;
const ISO = /[A-Za-z\u00c0-\u024f]|\d[^\d.,]+\d/; // plain numbers need no help
function trim(t) { // hand back closing punctuation that belongs to the Persian sentence
  let end = '';
  for (;;) {
    if (/\bInc\.$/.test(t)) return [t, end];
    const m = t.match(/(?:[\s.,:;!·→–—-]|(?<!&(?:amp|lt|gt|quot|#39));)$/);
    if (m && !/&(?:amp|lt|gt|quot|#39);$/.test(t)) { end = m[0] + end; t = t.slice(0, -m[0].length); continue; }
    const open = (t.match(/\(/g) || []).length, shut = (t.match(/\)/g) || []).length;
    if (shut > open && t.endsWith(')')) { end = ')' + end; t = t.slice(0, -1); continue; }
    return [t, end];
  }
}
function run(m) {
  // A bracket opened here and closed in the Persian text belongs to the Persian text.
  // The same for one that was opened there and is closed here: "(نه 80) · RTSP 554".
  const open = [], split = i => m.slice(0, i).replace(RUN, run) + m[i] + m.slice(i + 1).replace(RUN, run);
  for (let i = 0; i < m.length; i++) {
    if (m[i] === '(') open.push(i);
    else if (m[i] === ')') { if (!open.length) return split(i); open.pop(); }
  }
  if (open.length) return split(open[0]);
  const [body, tail] = trim(m);
  return ISO.test(body) ? `<bdi dir="ltr">${body}</bdi>${tail}` : m;
}
module.exports = html => {
  const at = html.indexOf('<body');
  let skip = 0;
  return html.slice(0, at) + html.slice(at).replace(/<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w-]*)[^>]*>|[^<]+/g, (m, close, name) => {
    if (name) { if (SKIP.test(name)) skip = Math.max(0, skip + (close ? -1 : 1)); return m; }
    return m.startsWith('<!--') || skip ? m : m.replace(RUN, run);
  });
};
