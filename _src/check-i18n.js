// Checks a translation against en.json: same keys, same step counts, and every placeholder,
// HTML tag, URL, stream path, command and number carried over unchanged.
//   node _src/check-i18n.js de        (or several: de fr ja)
'use strict';
const fs = require('fs');
const path = require('path');
const en = JSON.parse(fs.readFileSync(path.join(__dirname, 'i18n', 'en.json'), 'utf8'));

const tokens = s => [
  ...(s.match(/\{\w+\}/g) || []),
  ...(s.match(/<\/?[a-z]+(?: [^>]*)?>/g) || []),
  ...(s.match(/&lt;|&gt;/g) || []),
  ...(s.match(/(?:rtsps?|https?):\/\/[^\s"',;)、。），；：،؛]*/g) || []).map(x => x.replace(/(<\/\w+>).*/, '$1').replace(/\.$/, '')),
  ...(s.match(/ffprobe [^"“”]*["“][^"”]*["”]/g) || []).map(x => x.replace(/[“”]/g, '"')),
  ...(s.match(/(?<![\w/])\/[A-Za-z][\w./?=&-]*(?:_main|_sub|\.sdp|\/\d{3}|stream\d|video\d|live\/ch0|ch\d+\/\d)\b/g) || []),
  ...(s.match(/\b\d+(?:[.,]\d+)?\b/g) || []).map(n => n.replace(',', '.')),
].sort();

function compare(code) {
  const f = path.join(__dirname, 'i18n', `${code}.json`);
  const t = JSON.parse(fs.readFileSync(f, 'utf8'));
  const problems = [];
  const pair = (where, a, b) => {
    if (typeof b !== 'string' || (!b.trim() && a.trim())) return problems.push(`${where}: missing`);
    const ta = tokens(a), tb = tokens(b);
    const missing = ta.filter(x => { const i = tb.indexOf(x); if (i < 0) return true; tb.splice(i, 1); return false; });
    if (missing.length) problems.push(`${where}: lost ${JSON.stringify(missing)}`);
    if (tb.length && tb.some(x => !/^\d/.test(x))) problems.push(`${where}: added ${JSON.stringify(tb.filter(x => !/^\d/.test(x)))}`);
  };
  for (const k of Object.keys(en.ui)) if (en.ui[k]) pair(`ui.${k}`, en.ui[k], t.ui && t.ui[k]);
  for (const k of Object.keys(en.app)) pair(`app.${k}`, en.app[k], t.app && t.app[k]);
  for (const k of Object.keys(en.cloud)) pair(`cloud.${k}`, en.cloud[k], t.cloud && t.cloud[k]);
  for (const [id, p] of Object.entries(en.procs)) {
    const q = t.procs && t.procs[id];
    if (!q) { problems.push(`procs.${id}: missing`); continue; }
    pair(`procs.${id}.name`, p.name, q.name);
    pair(`procs.${id}.applies`, p.applies, q.applies);
    if (p.ports) pair(`procs.${id}.ports`, p.ports, q.ports);
    if (!Array.isArray(q.steps) || q.steps.length !== p.steps.length) { problems.push(`procs.${id}.steps: need ${p.steps.length} steps`); continue; }
    p.steps.forEach((s, i) => pair(`procs.${id}.steps[${i}]`, s, q.steps[i]));
  }
  // Untranslated text left behind (identical to English and longer than a few words).
  const same = [];
  for (const [id, p] of Object.entries(en.procs)) (t.procs?.[id]?.steps || []).forEach((s, i) => { if (s === p.steps[i] && s.split(' ').length > 6) same.push(`procs.${id}.steps[${i}]`); });
  if (same.length) problems.push(`left in English: ${same.join(', ')}`);
  console.log(`${code}: ${problems.length ? problems.length + ' problem(s)\n  ' + problems.join('\n  ') : 'OK'}`);
  return problems.length;
}
let bad = 0;
for (const code of process.argv.slice(2)) bad += compare(code);
process.exit(bad ? 1 : 0);
