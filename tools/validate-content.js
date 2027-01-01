#!/usr/bin/env node
/* Validates Nagrik lesson content and, given a second file, reports what changed.
   Usage:  node tools/validate-content.js content.js [previous-content.js]
   Reads visuals.js from the same folder as content.js to check the drawings questions refer to.
   Exit code 0 = valid, 1 = invalid (do not publish). */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const MAX_CHANGED = 25;   // more than this in one run is suspicious: stop and ask a person

function load(file) {
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(file, 'utf8'), sandbox, { filename: file });
  const c = sandbox.window.NAGRIK_CONTENT;
  if (!c || !Array.isArray(c.units)) throw new Error(file + ' does not set window.NAGRIK_CONTENT.units');
  return c;
}
function loadVisuals(file) {
  if (!fs.existsSync(file)) return {};
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(file, 'utf8'), sandbox, { filename: file });
  return sandbox.window.NAGRIK_VISUALS || {};
}
const SVG_TAGS = ['svg', 'g', 'path', 'rect', 'circle', 'ellipse', 'line', 'polygon', 'polyline', 'text', 'tspan'];
function validateVisuals(v) {
  const errs = [];
  Object.keys(v).forEach(id => {
    const x = v[id], bad = m => errs.push('visual ' + id + ': ' + m);
    if (!/^[a-z][a-z0-9-]*$/.test(id)) bad('bad id');
    if (!x || typeof x.alt !== 'string' || !x.alt.trim() || x.alt.length > 120) bad('alt missing or over 120 characters');
    const svg = x && x.svg;
    if (typeof svg !== 'string' || !/^<svg[\s>]/.test(svg) || !/<\/svg>\s*$/.test(svg)) { bad('not an svg'); return; }
    if (svg.length > 6000) bad('over 6000 characters');
    if (!/viewBox="0 0 120 120"/.test(svg)) bad('viewBox must be 0 0 120 120');
    const tags = (svg.match(/<\/?([a-zA-Z][\w:-]*)/g) || []).map(t => t.replace(/^<\/?/, ''));
    tags.forEach(t => { if (!SVG_TAGS.includes(t)) bad('element not allowed: ' + t); });
    if (/\son\w+\s*=|href|javascript:|url\(|<!|&#|\sstyle\s*=/i.test(svg)) bad('scripts, links, styles and references are not allowed');
  });
  return errs;
}
function loadPhotos(file) {
  if (!fs.existsSync(file)) return {};
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(file, 'utf8'), sandbox, { filename: file });
  return sandbox.window.NAGRIK_PHOTOS || {};
}
// Only licences that allow reuse with attribution; nothing non-commercial or no-derivatives.
const LICENCE_OK = /^(CC0( 1\.0)?|Public domain|PDM( 1\.0)?|GODL-India|CC BY(-SA)? [1-4]\.[05]( [a-z]{2,3})?)$/i;
function validatePhotos(p, dir) {
  const errs = [];
  Object.keys(p).forEach(id => {
    const x = p[id] || {}, bad = m => errs.push('photo ' + id + ': ' + m);
    if (!/^photo-[a-z0-9-]+$/.test(id)) bad('bad id');
    if (typeof x.alt !== 'string' || !x.alt.trim() || x.alt.length > 140) bad('alt missing or over 140 characters');
    if (x.img !== 'photos/' + id + '.jpg') bad('img must be photos/' + id + '.jpg');
    if (typeof x.author !== 'string' || !x.author.trim()) bad('author missing');
    if (typeof x.license !== 'string' || !LICENCE_OK.test(x.license.trim())) bad('licence not allowed: ' + x.license);
    if (!/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/.test(x.sourceUrl || '')) bad('sourceUrl must be a Wikimedia Commons file page');
    if (x.licenseUrl !== undefined && !/^https:\/\//.test(x.licenseUrl)) bad('licenseUrl must be https');
    if (/[<>]/.test(JSON.stringify(x))) bad('angle brackets are not allowed');
    const f = path.join(dir, 'photos', id + '.jpg');
    if (!fs.existsSync(f)) { bad('file missing'); return; }
    const buf = fs.readFileSync(f);
    if (buf.length > 260000 || buf.length < 8000) bad('file size ' + buf.length + ' outside 8 KB to 260 KB');
    if (!(buf[0] === 0xFF && buf[1] === 0xD8 && buf[2] === 0xFF)) bad('not a JPEG');
  });
  return errs;
}
// A real calendar date that is not later than tomorrow (allows for time zones).
function goodDate(s) {
  if (!/^\d{4}-\d\d-\d\d$/.test(s || '')) return false;
  const t = Date.parse(s + 'T00:00:00Z');
  return !isNaN(t) && new Date(t).toISOString().slice(0, 10) === s && t <= Date.now() + 86400000;
}
// Local rules: only official Indian sites may be cited.
const OFFICIAL = /(^|\.)(gov\.in|nic\.in)$/;
const OFFICIAL_EXTRA = [   // official metro and municipal sites without a .gov.in address
  'new.delhimetrorail.com', 'www.bmrc.co.in', 'ltmetro.com', 'chennaimetrorail.org', 'mmrcl.com', 'www.punemetrorail.org', 'www.gujaratmetrorail.com', 'www.kmcgov.in'
];
function loadLocal(file) {
  if (!fs.existsSync(file)) throw new Error('local.js is missing');
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(file, 'utf8'), sandbox, { filename: file });
  const l = sandbox.window.NAGRIK_LOCAL;
  if (!l || !Array.isArray(l.cities) || !Array.isArray(l.notes)) throw new Error('local.js does not set window.NAGRIK_LOCAL');
  return l;
}
function validateLocal(l, unitIds) {
  const errs = [], ids = l.cities.map(c => c.id), seen = new Set();
  if (!distinct(ids)) errs.push('local: duplicate city ids');
  if (!Array.isArray(l.states) || l.states.length !== 36 || !distinct(l.states) || !l.states.every(s => str(s, 50))) errs.push('local: states must list the 36 states and union territories');
  l.cities.forEach(c => { if (!/^[a-z][a-z0-9-]*$/.test(c.id || '') || !str(c.name, 30) || !(l.states || []).includes(c.state)) errs.push('local: bad city ' + c.id); });
  l.notes.forEach(n => {
    const id = n.city + '/' + n.unit, bad = m => errs.push('local ' + id + ': ' + m);
    if (!ids.includes(n.city)) bad('unknown city');
    if (!unitIds.includes(n.unit)) bad('unknown unit');
    if (seen.has(id)) bad('more than one note'); seen.add(id);
    if (n.statewide !== undefined && n.statewide !== true) bad('statewide must be true or left out');
    if (n.statewide) {
      const st = (l.cities.find(c => c.id === n.city) || {}).state, k = 'state ' + st + '/' + n.unit;
      if (seen.has(k)) bad('more than one statewide note'); seen.add(k);
    }
    if (!str(n.text, 200)) bad('text missing or over 200 characters');
    if (!str(n.source, 140)) bad('source missing or over 140 characters');
    if (!goodDate(n.verified)) bad('verified must be a past date, YYYY-MM-DD');
    let u = null; try { u = new URL(n.url); } catch (e) { /* reported below */ }
    if (!u || u.protocol !== 'https:' || !(OFFICIAL.test(u.hostname) || OFFICIAL_EXTRA.includes(u.hostname))) bad('url must be https on an official site');
    if (/[<>]/.test(JSON.stringify(n))) bad('angle brackets are not allowed');
  });
  return errs;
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

function validate(c, visuals, photos) {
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
      if (!goodDate(l.verified)) errs.push(lid + ': verified must be a past date, YYYY-MM-DD');
      if (l.open !== undefined && (!Array.isArray(l.open) || !distinct(l.open) || !l.open.every(i => Number.isInteger(i) && l.questions && l.questions[i]))) errs.push(lid + ': open must list question positions');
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
          case 'pick':
            if (!Array.isArray(opts) || opts.length !== 4 || !distinct(opts)) bad('needs 4 distinct picture ids');
            else { opts.forEach(o => { if (!visuals[o] || photos[o]) bad('pick options must be drawings: ' + o); }); if (!ansOk(4)) bad('answer index'); }
            break;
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
        if (q.visual !== undefined && !visuals[q.visual]) bad('unknown picture: ' + q.visual);
        if (q.visual !== undefined && (q.type === 'pick' || q.type === 'match' || q.type === 'order')) bad('this type takes no visual');
        if (/[<>]/.test(JSON.stringify(q))) bad('angle brackets are not allowed in content');
      });
    });
  });
  return errs;
}

const [file, prevFile] = process.argv.slice(2);
if (!file) { console.error('usage: node tools/validate-content.js content.js [previous-content.js]'); process.exit(1); }
let content, errs;
try {
  const visuals = loadVisuals(path.join(path.dirname(path.resolve(file)), 'visuals.js'));
  const dir = path.dirname(path.resolve(file));
  const photos = loadPhotos(path.join(dir, 'photos.js'));
  content = load(file);
  errs = validateVisuals(visuals).concat(validatePhotos(photos, dir));
  const all = Object.assign({}, visuals, photos);
  errs = errs.concat(validate(content, all, photos));
  const local = loadLocal(path.join(dir, 'local.js'));
  errs = errs.concat(validateLocal(local, content.units.map(u => u.id)));
  console.log(local.cities.length + ' cities, ' + local.notes.length + ' local rules');
  console.log(Object.keys(visuals).length + ' drawings, ' + Object.keys(photos).length + ' photographs');
} catch (e) { console.error('INVALID: ' + e.message); process.exit(1); }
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
  // Appending questions or lessons is safe; removing or moving them is not.
  if (added.length) console.log('added: ' + added.length);
  if (removed.length) errs.push('question ids removed (' + removed.slice(0, 8).join(', ') + '): saved progress would break');
  changed.forEach(id => { if (prev[id].type !== cur[id].type) errs.push(id + ': question type changed from ' + prev[id].type + ' to ' + cur[id].type); });
  if (changed.length > MAX_CHANGED) errs.push(changed.length + ' questions changed, limit is ' + MAX_CHANGED + ' per run: needs a person to review');
}

if (errs.length) { console.error('INVALID:\n- ' + errs.join('\n- ')); process.exit(1); }
console.log('VALID');
