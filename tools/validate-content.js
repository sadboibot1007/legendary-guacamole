#!/usr/bin/env node
/* Validates Nagrik lesson content and, given a second file, reports what changed.
   Usage:  node tools/validate-content.js content.js [previous-content.js]
   Exit code 0 = valid, 1 = invalid (do not publish). */
'use strict';
const fs = require('fs');
const vm = require('vm');

const MAX_CHANGED = 25;   // more than this in one run is suspicious: stop and ask a person

function load(file) {
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(file, 'utf8'), sandbox, { filename: file });
  const c = sandbox.window.NAGRIK_CONTENT;
  if (!c || !Array.isArray(c.units)) throw new Error(file + ' does not set window.NAGRIK_CONTENT.units');
  return c;
}
function index(c) {
  const map = {};
  c.units.forEach(u => (u.lessons || []).forEach((l, li) => (l.questions || []).forEach((q, qi) => {
    map[u.id + '.' + li + '.' + qi] = q;
  })));
  return map;
}
const str = (v, max) => typeof v === 'string' && v.trim().length > 0 && v.length <= max;
const distinct = a => new Set(a).size === a.length;

function validate(c) {
  const errs = [];
  const ids = c.units.map(u => u.id);
  if (!distinct(ids)) errs.push('duplicate unit ids');
  if (c.units.length < 1) errs.push('no units');
  c.units.forEach(u => {
    if (!/^[a-z][a-z0-9-]*$/.test(u.id || '')) errs.push('bad unit id: ' + u.id);
    if (!str(u.title, 60)) errs.push(u.id + ': title');
    if (!str(u.blurb, 120)) errs.push(u.id + ': blurb');
    if (!Array.isArray(u.lessons) || !u.lessons.length) { errs.push(u.id + ': no lessons'); return; }
    u.lessons.forEach((l, li) => {
      const lid = u.id + '.' + li;
      if (!str(l.title, 40)) errs.push(lid + ': lesson title');
      if (!Array.isArray(l.questions) || l.questions.length < 4) { errs.push(lid + ': fewer than 4 questions'); return; }
      l.questions.forEach((q, qi) => {
        const id = lid + '.' + qi, bad = m => errs.push(id + ' (' + q.type + '): ' + m);
        if (!str(q.prompt, 240)) bad('prompt missing or over 240 characters');
        if (!str(q.explain, 300)) bad('explain missing or over 300 characters');
        if (!str(q.source, 140)) bad('source missing or over 140 characters');
        const opts = q.options;
        const optsOk = n => Array.isArray(opts) && n.includes(opts.length) && opts.every(o => str(o, 90)) && distinct(opts);
        const ansOk = n => Number.isInteger(q.answer) && q.answer >= 0 && q.answer < n;
        switch (q.type) {
          case 'mcq': if (!optsOk([4])) bad('needs 4 distinct options'); else if (!ansOk(4)) bad('answer index'); break;
          case 'scenario': if (!optsOk([3])) bad('needs 3 distinct options'); else if (!ansOk(3)) bad('answer index'); break;
          case 'fill':
            if (!optsOk([3, 4])) bad('needs 3 or 4 distinct options'); else if (!ansOk(opts.length)) bad('answer index');
            if ((String(q.prompt).match(/___/g) || []).length !== 1) bad('needs exactly one ___ blank');
            break;
          case 'tf': if (q.answer !== 0 && q.answer !== 1) bad('answer must be 0 (true) or 1 (false)'); if (opts) bad('tf takes no options'); break;
          case 'match':
            if (!Array.isArray(q.pairs) || q.pairs.length !== 4 || !q.pairs.every(p => p && str(p.left, 50) && str(p.right, 50))) bad('needs 4 pairs');
            else if (!distinct(q.pairs.map(p => p.left)) || !distinct(q.pairs.map(p => p.right))) bad('pairs must be one-to-one');
            break;
          case 'order': if (!Array.isArray(q.steps) || q.steps.length !== 4 || !q.steps.every(s => str(s, 90)) || !distinct(q.steps)) bad('needs 4 distinct steps'); break;
          default: bad('unknown type');
        }
        if (/[<>]/.test(JSON.stringify(q))) bad('angle brackets are not allowed in content');
      });
    });
  });
  return errs;
}

const [file, prevFile] = process.argv.slice(2);
if (!file) { console.error('usage: node tools/validate-content.js content.js [previous-content.js]'); process.exit(1); }
let content, errs;
try { content = load(file); errs = validate(content); } catch (e) { console.error('INVALID: ' + e.message); process.exit(1); }
const cur = index(content);
console.log(content.units.length + ' units, ' + Object.keys(cur).length + ' questions');

if (prevFile) {
  const prev = index(load(prevFile));
  const prevIds = Object.keys(prev), curIds = Object.keys(cur);
  const removed = prevIds.filter(id => !(id in cur));
  const added = curIds.filter(id => !(id in prev));
  const changed = curIds.filter(id => id in prev && JSON.stringify(prev[id]) !== JSON.stringify(cur[id]));
  console.log('changed: ' + changed.length + (changed.length ? ' (' + changed.join(', ') + ')' : ''));
  // Saved progress is keyed by unit id and lesson position, so the shape must not move.
  if (removed.length || added.length) errs.push('question ids added or removed (' + removed.concat(added).slice(0, 8).join(', ') + '): saved progress would break');
  changed.forEach(id => { if (prev[id].type !== cur[id].type) errs.push(id + ': question type changed from ' + prev[id].type + ' to ' + cur[id].type); });
  if (changed.length > MAX_CHANGED) errs.push(changed.length + ' questions changed, limit is ' + MAX_CHANGED + ' per run: needs a person to review');
}

if (errs.length) { console.error('INVALID:\n- ' + errs.join('\n- ')); process.exit(1); }
console.log('VALID');
