/* Nagrik: lesson path, quiz engine and progress.
   Content comes from content.js (window.NAGRIK_CONTENT).
   Progress: localStorage on this device, plus the viewer's private db document when available. */
(function () {
  'use strict';

  var CONTENT = window.NAGRIK_CONTENT || { units: [] };
  var VISUALS = {};   // id -> { alt, svg } drawings from visuals.js, or { alt, img, author, license, ... } photographs from photos.js
  var PHOTOS = window.NAGRIK_PHOTOS || {};
  Object.keys(window.NAGRIK_VISUALS || {}).forEach(function (k) { VISUALS[k] = window.NAGRIK_VISUALS[k]; });
  Object.keys(PHOTOS).forEach(function (k) { VISUALS[k] = PHOTOS[k]; });
  // Local rules from local.js: states [name], cities [{ id, name, state }], notes [{ city, unit, text, source, url, verified, statewide? }].
  // A statewide note is shown for its city and for the rest of that city's state.
  var LOCAL = window.NAGRIK_LOCAL || { states: [], cities: [], notes: [] };
  var STATES = LOCAL.states || [];
  var CITY = {};
  LOCAL.cities.forEach(function (c) { CITY[c.id] = c; });
  var LS_KEY = 'nagrik.v1';
  var DAILY_GOAL = 40;
  var MAX_CHALLANS = 3;
  var app = document.getElementById('app');
  var foot = document.getElementById('foot');

  // ---------- content index ----------
  var LESSONS = [];
  var QINDEX = {};
  CONTENT.units.forEach(function (u, ui) {
    u.lessons.forEach(function (l, li) {
      var key = u.id + '.' + li;
      LESSONS.push({ key: key, unit: u, ui: ui, li: li, lesson: l });
      l.questions.forEach(function (q, qi) { QINDEX[key + '.' + qi] = q; });
    });
  });

  // ---------- state ----------
  var state = { xp: 0, streak: 0, lastDay: '', dayXp: 0, done: {}, miss: [], region: '', city: '' };   // region '' means all India; city '' means elsewhere in that state
  var session = null;   // lesson in progress (plain JSON, survives a page update)
  var ui = null;        // per-question transient picks
  var view = '';        // screen on show: home, brief, question or result
  var briefIdx = -1;    // lesson whose opening screen is on show

  function dayStr(offset) {
    var d = new Date();
    d.setDate(d.getDate() + (offset || 0));
    var m = d.getMonth() + 1, dd = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (dd < 10 ? '0' : '') + dd;
  }
  function clean(s) {
    var o = { xp: 0, streak: 0, lastDay: '', dayXp: 0, done: {}, miss: [], region: '', city: '' };
    if (!s || typeof s !== 'object') return o;
    o.xp = Math.max(0, s.xp | 0);
    o.streak = Math.max(0, s.streak | 0);
    o.lastDay = /^\d{4}-\d\d-\d\d$/.test(s.lastDay) ? s.lastDay : '';
    o.dayXp = Math.max(0, s.dayXp | 0);
    if (s.done && typeof s.done === 'object') {
      Object.keys(s.done).forEach(function (k) {
        var n = s.done[k] | 0;
        if (n > 0) o.done[k] = Math.min(3, n);
      });
    }
    if (STATES.indexOf(s.region) >= 0) o.region = s.region;
    if (typeof s.city === 'string' && Object.prototype.hasOwnProperty.call(CITY, s.city) && CITY[s.city].state === o.region) o.city = s.city;
    if (Array.isArray(s.miss)) o.miss = s.miss.filter(function (id) { return typeof id === 'string' && QINDEX[id]; }).slice(-60);
    return o;
  }
  function liveStreak() {
    return (state.lastDay === dayStr() || state.lastDay === dayStr(-1)) ? state.streak : 0;
  }
  function todayXp() { return state.lastDay === dayStr() ? state.dayXp : 0; }

  function loadLocal() {
    try { state = clean(JSON.parse(localStorage.getItem(LS_KEY))); } catch (e) { /* storage unavailable */ }
  }
  function saveLocal() {
    try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (e) { /* storage unavailable */ }
  }

  // ---------- account-backed progress (optional) ----------
  var remote = null, remoteRead = false, remoteDirty = false, writing = false;
  function merge(other) {
    var o = clean(other), changed = false;
    Object.keys(o.done).forEach(function (k) {
      if ((state.done[k] || 0) < o.done[k]) { state.done[k] = o.done[k]; changed = true; }
    });
    if (o.xp > state.xp) { state.xp = o.xp; changed = true; }
    if (o.lastDay > state.lastDay || (o.lastDay === state.lastDay && o.dayXp > state.dayXp)) {
      state.lastDay = o.lastDay; state.streak = o.streak; state.dayXp = o.dayXp; changed = true;
    }
    if (!state.miss.length && o.miss.length) { state.miss = o.miss; changed = true; }
    if (!state.region && o.region) { state.region = o.region; state.city = o.city; changed = true; }
    return changed;
  }
  function pushRemote() {
    if (!remote || !remoteRead) { remoteDirty = true; return; }
    if (writing) { remoteDirty = true; return; }
    writing = true; remoteDirty = false;
    remote.set(JSON.parse(JSON.stringify(state))).catch(function () {}).then(function () {
      writing = false;
      if (remoteDirty) pushRemote();
    });
  }
  function initRemote() {
    var c = window.claude;
    if (!c || typeof c.use !== 'function') return;
    Promise.all([c.use('db'), c.use('user')]).then(function (r) {
      var db = r[0], user = r[1];
      if (!db || !user) return;
      return user.id().then(function (id) {
        if (!id) return;
        remote = db.doc('data/users/' + id + '/progress');
        return remote.get();
      }).then(function (snap) {
        if (!snap) return;
        remoteRead = true;
        if (snap.exists && merge(snap.data())) {
          saveLocal();
          renderStats();
          if (view === 'home') renderHome();
          else if (view === 'brief') renderBrief(briefIdx);
        }
        if (remoteDirty) pushRemote();
      });
    }).catch(function () { /* progress stays on this device */ });
  }
  function save() { saveLocal(); pushRemote(); }

  // ---------- tiny DOM helpers ----------
  function el(tag, attrs) {
    var n = document.createElement(tag), i, k;
    if (attrs) for (k in attrs) {
      if (k === 'class') n.className = attrs[k];
      else if (k === 'text') n.textContent = attrs[k];
      else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] !== false && attrs[k] != null) n.setAttribute(k, attrs[k] === true ? '' : attrs[k]);
    }
    for (i = 2; i < arguments.length; i++) {
      var c = arguments[i];
      if (c == null || c === false) continue;
      n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    }
    return n;
  }
  var SVGNS = 'http://www.w3.org/2000/svg';
  function icon(d, cls) {
    var s = document.createElementNS(SVGNS, 'svg');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true');
    if (cls) s.setAttribute('class', cls);
    var p = document.createElementNS(SVGNS, 'path');
    p.setAttribute('d', d); p.setAttribute('fill', 'currentColor');
    s.appendChild(p);
    return s;
  }
  var STAR = 'M12 2.5l2.9 6 6.6.9-4.800 4.600 1.200 6.500L12 17.400l-5.900 3.100 1.200-6.500L2.500 9.400l6.600-.9z';
  var CLOSE = 'M6.400 5 12 10.600 17.600 5 19 6.400 13.400 12 19 17.600 17.600 19 12 13.400 6.400 19 5 17.600 10.600 12 5 6.400z';
  function stars(n, cls) {
    var w = el('span', { class: cls || 'stars', role: 'img', 'aria-label': n + ' of 3 stars' });
    for (var i = 0; i < 3; i++) w.appendChild(icon(STAR, i < n ? 'on' : ''));
    return w;
  }
  function safeUrl(u) { return typeof u === 'string' && /^https:\/\//.test(u) ? u : null; }
  // Attribution the photo's licence asks for: author, licence, and a link to the original.
  function creditLine(v) {
    var c = el('span', { class: 'credit' }, 'Photo: ' + (v.author || 'Unknown author') + ', ');
    var lu = safeUrl(v.licenseUrl), su = safeUrl(v.sourceUrl);
    c.appendChild(lu ? el('a', { href: lu, rel: 'noopener', text: v.license }) : document.createTextNode(v.license || ''));
    c.appendChild(document.createTextNode(', '));
    c.appendChild(su ? el('a', { href: su, rel: 'noopener', text: 'Wikimedia Commons' }) : document.createTextNode('Wikimedia Commons'));
    return c;
  }
  // A drawing on a white plate, so sign colours stay true in the dark theme.
  function plate(id, cls) {
    var v = VISUALS[id];
    var box = el('span', { class: 'plate' + (cls ? ' ' + cls : '') });
    if (!v) { box.textContent = '?'; return box; }
    if (v.img) {
      box.className += ' photo';
      box.appendChild(el('img', { src: v.img, alt: v.alt, width: v.w, height: v.h }));
      box.appendChild(creditLine(v));
      return box;
    }
    box.innerHTML = v.svg;   // trusted: authored in visuals.js and checked by tools/validate-content.js
    var svg = box.querySelector('svg');
    if (svg) { svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', v.alt); svg.setAttribute('focusable', 'false'); }
    return box;
  }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function range(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }
  function show(node, keepFoot) {
    app.textContent = '';
    app.appendChild(node);
    foot.hidden = !keepFoot;
    window.scrollTo(0, 0);
  }
  function renderStats() {
    document.getElementById('stat-streak').textContent = liveStreak();
    document.getElementById('stat-xp').textContent = state.xp;
  }

  // ---------- last verified date and state and city rules ----------
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function niceDate(s) {
    var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || '');
    return m && MONTHS[m[2] - 1] ? Number(m[3]) + ' ' + MONTHS[m[2] - 1] + ' ' + m[1] : '';
  }
  function verifiedLine(L) {
    var d = niceDate(L.lesson.verified), n = (L.lesson.open || []).length;
    return el('p', { class: 'verified', id: 'verified' },
      el('b', { text: d ? 'Last verified: ' + d : 'Not verified yet' }),
      el('span', { text: 'National rules in this lesson, checked against official sources.' + (n ? ' ' + n + (n === 1 ? ' answer is' : ' answers are') + ' still being confirmed.' : '') })
    );
  }
  function noteBox(n, place) {
    var u = safeUrl(n.url);
    return el('div', { class: 'local-note' },
      el('h2', { text: 'In ' + place }),
      el('p', { text: n.text }),
      el('p', { class: 'src' }, u ? el('a', { href: u, rel: 'noopener', text: n.source }) : n.source, '. Verified ' + niceDate(n.verified) + '.')
    );
  }
  function localNote(unitId) {
    if (!state.region) return el('p', { class: 'local-none', text: 'Fines and local rules differ by state and city. Choose yours to see a local rule for this topic.' });
    var c = CITY[state.city], place = c ? c.name : state.region;
    var found = LOCAL.notes.filter(function (n) {
      return n.unit === unitId && (c ? n.city === c.id : n.statewide && CITY[n.city].state === state.region);
    });
    if (!found.length) return el('p', { class: 'local-none', text: 'No local rule for ' + place + ' has been confirmed for this topic yet. The national rules in this lesson still apply. Check with your local municipal body or the police for local fines.' });
    return noteBox(found[0], found[0].statewide ? state.region : place);
  }
  function placePanel(unitId) {
    var slot = el('div', { id: 'local', 'aria-live': 'polite' });
    var regionSel = el('select', { id: 'region' }, el('option', { value: '', text: 'All India (national rules)' }));
    STATES.forEach(function (s) { regionSel.appendChild(el('option', { value: s, text: s })); });
    var citySel = el('select', { id: 'city' });
    var cityBox = el('div', { class: 'city-pick' }, el('label', { for: 'city', text: 'City' }), citySel);
    function draw() {
      var cities = LOCAL.cities.filter(function (c) { return c.state === state.region; });
      citySel.textContent = '';
      citySel.appendChild(el('option', { value: '', text: 'Another place in ' + state.region }));
      cities.forEach(function (c) { citySel.appendChild(el('option', { value: c.id, text: c.name })); });
      citySel.value = state.city;
      cityBox.hidden = !cities.length;
      slot.textContent = '';
      slot.appendChild(localNote(unitId));
    }
    regionSel.value = state.region;
    regionSel.addEventListener('change', function () {
      state.region = regionSel.value;
      var cities = LOCAL.cities.filter(function (c) { return c.state === state.region; });
      state.city = cities.length === 1 ? cities[0].id : '';
      save(); draw();
    });
    citySel.addEventListener('change', function () { state.city = citySel.value; save(); draw(); });
    draw();
    return el('div', { class: 'place' }, el('label', { for: 'region', text: 'State or union territory' }), regionSel, cityBox, slot);
  }
  function renderBrief(idx) {
    var L = LESSONS[idx];
    if (!L || !unlocked(idx)) return;
    session = null; ui = null; view = 'brief'; briefIdx = idx;
    var root = el('div', { class: 'brief' },
      el('div', { class: 'lbar' }, el('button', { class: 'x', type: 'button', id: 'quit-btn', 'aria-label': 'Back to the road', onclick: renderHome }, icon(CLOSE)),
        el('span', { class: 'kind', text: 'KM ' + (idx + 1) + ' \u00b7 ' + L.unit.title })),
      el('h1', { text: L.lesson.title }),
      el('p', { class: 'brief-n', text: L.lesson.questions.length + ' questions' }),
      verifiedLine(L),
      STATES.length ? placePanel(L.unit.id) : null,
      el('button', { class: 'btn', type: 'button', id: 'begin-btn', text: 'Start lesson', onclick: function () { startLesson(idx); } })
    );
    show(root, false);
    document.getElementById('begin-btn').focus({ preventScroll: true });
  }

  // ---------- home: the road ----------
  function unlocked(i) { return i === 0 || !!state.done[LESSONS[i].key] || !!state.done[LESSONS[i - 1].key]; }
  function nextIndex() {
    for (var i = 0; i < LESSONS.length; i++) if (!state.done[LESSONS[i].key]) return i;
    return -1;
  }
  function reviewPool() {
    var ids = [];
    LESSONS.forEach(function (L) {
      if (state.done[L.key]) L.lesson.questions.forEach(function (q, qi) { ids.push(L.key + '.' + qi); });
    });
    return ids;
  }

  function renderHome() {
    session = null; ui = null; view = 'home';
    renderStats();
    var root = el('div');
    var nx = nextIndex();
    var doneCount = Object.keys(state.done).length;
    var tx = todayXp();

    var intro = el('section', { class: 'intro' },
      el('h1', { text: doneCount ? 'Keep to the good road.' : 'Good habits, one kilometre at a time.' }),
      el('p', { text: 'Five-minute lessons on the rules and courtesies that keep streets, trains, neighbourhoods and phones safe for everyone in India.' })
    );
    var goalPct = Math.min(100, Math.round(tx / DAILY_GOAL * 100));
    var todayBox = el('div', { class: 'today' },
      el('div', { class: 'today-txt' },
        el('b', { text: tx >= DAILY_GOAL ? 'Today\u2019s goal done' : 'Today: ' + tx + ' of ' + DAILY_GOAL + ' points' }),
        el('span', { text: liveStreak() ? liveStreak() + '-day streak. One lesson a day keeps it going.' : 'Finish a lesson today to start a streak.' }),
        el('div', { class: 'goal', role: 'img', 'aria-label': goalPct + ' percent of today\u2019s goal' }, el('i', { style: 'width:' + goalPct + '%' }))
      )
    );
    if (nx >= 0) {
      todayBox.appendChild(el('button', { class: 'btn', type: 'button', id: 'continue-btn', text: doneCount ? 'Continue' : 'Start', onclick: function () { renderBrief(nx); } }));
    }
    if (reviewPool().length) {
      todayBox.appendChild(el('button', { class: 'btn quiet', type: 'button', id: 'review-btn', text: state.miss.length ? 'Revise mistakes' : 'Revise', onclick: startReview }));
    }
    intro.appendChild(todayBox);
    root.appendChild(intro);

    var n = 0;
    CONTENT.units.forEach(function (u, ui_) {
      var sec = el('section', { class: 'unit', 'aria-label': u.title });
      sec.appendChild(el('div', { class: 'sign' }, el('div', { class: 'sign-in' },
        el('span', { class: 'sign-no', text: 'STRETCH ' + (ui_ + 1) }),
        el('div', null, el('h2', { text: u.title }), el('p', { text: u.blurb }))
      )));
      var road = el('div', { class: 'road' });
      u.lessons.forEach(function (l, li) {
        var idx = n++, key = u.id + '.' + li, got = state.done[key] || 0, open = unlocked(idx);
        var cls = 'km ' + (idx % 2 ? 'r' : 'l') + (idx === nx ? ' next' : '') + (open ? '' : ' locked');
        var label = 'Lesson ' + (idx + 1) + ': ' + l.title + (got ? ', done, ' + got + ' of 3 stars' : open ? ', ready' : ', locked');
        var stone = el('button', { class: 'stone' + (got ? ' done' : ''), type: 'button', id: 'km-' + (idx + 1), disabled: !open, 'aria-label': label, onclick: function () { renderBrief(idx); } },
          el('span', { class: 'cap', text: 'KM' }),
          el('span', { class: 'num', text: String(idx + 1) })
        );
        road.appendChild(el('div', { class: cls },
          el('div', { class: 'km-cell' }, stone,
            el('span', { class: 'km-title', text: l.title }),
            got ? stars(got) : el('span', { class: 'km-sub', text: open ? (idx === nx ? 'Start here' : 'Ready') : 'Finish KM ' + idx + ' first' })
          )
        ));
      });
      sec.appendChild(road);
      root.appendChild(sec);
    });
    if (LESSONS.length) root.appendChild(el('p', { class: 'end', text: nx < 0 ? 'You have reached the end of the road. Revise to keep it fresh.' : LESSONS.length + ' lessons across ' + CONTENT.units.length + ' stretches.' }));
    else root.appendChild(el('p', { class: 'end', text: 'Lessons could not be loaded. Reload the page to try again.' }));
    var pids = Object.keys(PHOTOS);
    if (pids.length) {
      var list = el('ul');
      pids.forEach(function (id) { list.appendChild(el('li', null, PHOTOS[id].alt + '. ', creditLine(PHOTOS[id]))); });
      root.appendChild(el('details', { class: 'credits', id: 'photo-credits' },
        el('summary', { text: 'Photo credits (' + pids.length + ')' }),
        el('p', { text: 'Photographs are from Wikimedia Commons, resized, and used under the licence shown for each.' }), list));
    }
    show(root, true);
  }

  // ---------- lesson session ----------
  function makeItem(id) {
    var q = QINDEX[id], it = { id: id };
    if (q.type === 'mcq' || q.type === 'scenario' || q.type === 'fill' || q.type === 'pick') it.perm = shuffle(range(q.options.length));
    else if (q.type === 'order') {
      var p = shuffle(range(q.steps.length));
      if (p.every(function (v, i) { return v === i; })) p.reverse();
      it.perm = p;
    } else if (q.type === 'match') it.perm = shuffle(range(q.pairs.length));
    return it;
  }
  function startLesson(idx) {
    var L = LESSONS[idx];
    if (!L || !unlocked(idx)) return;
    var items = L.lesson.questions.map(function (q, qi) { return makeItem(L.key + '.' + qi); });
    session = { mode: 'lesson', key: L.key, title: L.lesson.title, items: items, queue: range(items.length), pos: 0, challans: 0, wrong: [], right: 0 };
    renderQuestion();
  }
  function startReview() {
    var pool = reviewPool();
    if (!pool.length) return;
    var miss = shuffle(state.miss.filter(function (id) { return pool.indexOf(id) >= 0; }));
    var rest = shuffle(pool.filter(function (id) { return miss.indexOf(id) < 0; }));
    var ids = miss.concat(rest).slice(0, 7);
    var items = shuffle(ids).map(makeItem);
    session = { mode: 'review', key: '', title: 'Revision', items: items, queue: range(items.length), pos: 0, challans: 0, wrong: [], right: 0 };
    renderQuestion();
  }

  var KIND = { mcq: 'Pick the right answer', scenario: 'What would you do?', tf: 'True or false?', fill: 'Fill the blank', pick: 'Tap the right picture', match: 'Match the pairs', order: 'Put in order' };

  function renderQuestion() {
    var it = session.items[session.queue[session.pos]], q = QINDEX[it.id];
    view = 'question';
    ui = { sel: null, placed: [], matched: {}, pick: null, slips: 0, answered: false };

    var root = el('div', { class: 'lesson' });
    var pct = Math.round(session.pos / session.queue.length * 100);
    var ch = el('div', { class: 'challans', role: 'img', 'aria-label': session.challans + ' of ' + MAX_CHALLANS + ' challans' });
    for (var i = 0; i < MAX_CHALLANS; i++) ch.appendChild(el('span', { class: i < session.challans ? 'on' : '' }));
    root.appendChild(el('div', { class: 'lbar' },
      el('button', { class: 'x', type: 'button', id: 'quit-btn', 'aria-label': 'Leave lesson', onclick: renderHome }, icon(CLOSE)),
      el('div', { class: 'prog', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(pct), 'aria-label': 'Lesson progress' }, el('i', { style: 'width:' + pct + '%' })),
      ch
    ));

    var qbox = el('div', { class: 'q' + (q.type === 'scenario' ? ' scene' : '') });
    qbox.appendChild(el('span', { class: 'kind', text: KIND[q.type] || '' }));
    var h = el('h1', { id: 'q-prompt' });
    if (q.type === 'fill') {
      var parts = q.prompt.split('___');
      h.appendChild(document.createTextNode(parts[0]));
      h.appendChild(el('span', { class: 'blank', id: 'blank', text: '\u00a0' }));
      h.appendChild(document.createTextNode(parts.slice(1).join('___')));
    } else h.textContent = q.prompt;
    qbox.appendChild(h);
    if (q.visual && VISUALS[q.visual]) qbox.appendChild(plate(q.visual, 'hero'));
    root.appendChild(qbox);

    var body = el('div', { id: 'q-body' });
    root.appendChild(body);
    var act = el('div', { class: 'act', id: 'act' });
    root.appendChild(act);

    var checkBtn = el('button', { class: 'btn', type: 'button', id: 'check-btn', disabled: true, text: 'Check', onclick: function () { check(); } });

    if (q.type === 'mcq' || q.type === 'scenario' || q.type === 'fill' || q.type === 'tf' || q.type === 'pick') {
      var labels = q.type === 'tf' ? ['True', 'False'] : it.perm.map(function (oi) { return q.options[oi]; });
      var isPick = q.type === 'pick';
      var wrap = el('div', { class: 'opts' + (q.type === 'tf' ? ' two' : '') + (isPick ? ' pics' : ''), role: 'group', 'aria-labelledby': 'q-prompt' });
      labels.forEach(function (text, k) {
        wrap.appendChild(el('button', { class: 'opt', type: 'button', id: 'opt-' + k, 'aria-pressed': 'false', onclick: function () {
          if (ui.answered) return;
          ui.sel = k;
          Array.prototype.forEach.call(wrap.children, function (b, j) { b.setAttribute('aria-pressed', j === k ? 'true' : 'false'); });
          if (q.type === 'fill') document.getElementById('blank').textContent = text;
          checkBtn.disabled = false;
        } }, q.type === 'tf' ? null : el('span', { class: 'key', text: String(k + 1) }), isPick ? plate(text) : el('span', { text: text })));
      });
      body.appendChild(wrap);
      act.appendChild(checkBtn);
    } else if (q.type === 'order') {
      var slots = el('div', { class: 'slots', id: 'slots', 'aria-label': 'Your order' });
      var bank = el('div', { class: 'opts', id: 'bank', 'aria-label': 'Steps to place' });
      var hint = el('p', { class: 'hint', text: 'Tap the steps in the order they should happen. Tap a placed step to take it back.' });
      var draw = function () {
        slots.textContent = ''; bank.textContent = '';
        ui.placed.forEach(function (si, n) {
          slots.appendChild(el('button', { class: 'opt picked', type: 'button', id: 'slot-' + n, disabled: ui.answered, onclick: function () {
            ui.placed.splice(n, 1); draw();
          } }, el('span', { text: q.steps[si] })));
        });
        it.perm.forEach(function (si, n) {
          if (ui.placed.indexOf(si) >= 0) return;
          bank.appendChild(el('button', { class: 'opt', type: 'button', id: 'step-' + n, onclick: function () {
            ui.placed.push(si); draw();
          } }, el('span', { text: q.steps[si] })));
        });
        checkBtn.disabled = ui.placed.length !== q.steps.length;
      };
      ui.redraw = draw;
      body.appendChild(el('div', { class: 'opts' }, slots, hint, bank));
      act.appendChild(checkBtn);
      draw();
    } else if (q.type === 'match') {
      var left = el('div'), right = el('div');
      var lbtn = {}, rbtn = {};
      var rightOrder = it.perm;
      var leftOrder = range(q.pairs.length);
      var clearPick = function () {
        if (ui.pick != null && lbtn[ui.pick]) lbtn[ui.pick].setAttribute('aria-pressed', 'false');
        ui.pick = null;
      };
      leftOrder.forEach(function (pi) {
        var b = el('button', { class: 'opt', type: 'button', id: 'ml-' + pi, 'aria-pressed': 'false', onclick: function () {
          if (ui.matched[pi]) return;
          clearPick(); ui.pick = pi; b.setAttribute('aria-pressed', 'true');
        } }, el('span', { text: q.pairs[pi].left }));
        lbtn[pi] = b; left.appendChild(b);
      });
      rightOrder.forEach(function (pi) {
        var b = el('button', { class: 'opt', type: 'button', id: 'mr-' + pi, onclick: function () {
          if (ui.matched[pi] || ui.pick == null) return;
          if (ui.pick === pi) {
            ui.matched[pi] = true;
            [lbtn[pi], b].forEach(function (x) { x.classList.add('right'); x.disabled = true; x.setAttribute('aria-pressed', 'false'); });
            ui.pick = null;
            if (Object.keys(ui.matched).length === q.pairs.length) finishAnswer(ui.slips === 0, null);
          } else {
            ui.slips++;
            b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
            clearPick();
          }
        } }, el('span', { text: q.pairs[pi].right }));
        rbtn[pi] = b; right.appendChild(b);
      });
      body.appendChild(el('div', { class: 'cols' }, left, right));
      act.appendChild(el('p', { class: 'hint', id: 'match-hint', text: 'Tap one on the left, then its partner on the right.' }));
    }
    show(root, false);
  }

  function check() {
    if (!session || !ui || ui.answered) return;
    var it = session.items[session.queue[session.pos]], q = QINDEX[it.id];
    var ok, correctText = null, k;
    if (q.type === 'tf') {
      if (ui.sel == null) return;
      ok = ui.sel === q.answer;
      correctText = q.answer === 0 ? 'True' : 'False';
      mark(ui.sel, q.answer);
    } else if (q.type === 'order') {
      if (ui.placed.length !== q.steps.length) return;
      ok = ui.placed.every(function (v, i) { return v === i; });
      correctText = q.steps.map(function (s, i) { return (i + 1) + '. ' + s; }).join('  ');
    } else {
      if (ui.sel == null) return;
      k = it.perm.indexOf(q.answer);
      ok = ui.sel === k;
      correctText = q.type === 'pick' ? null : q.options[q.answer];   // the right picture is already outlined
      mark(ui.sel, k);
    }
    finishAnswer(ok, ok ? null : correctText);
  }
  function mark(sel, right) {
    for (var k = 0; ; k++) {
      var b = document.getElementById('opt-' + k);
      if (!b) break;
      b.disabled = true;
      if (k === right) b.classList.add('right');
      else if (k === sel) b.classList.add('wrong');
      else b.classList.add('gone');
    }
  }

  function finishAnswer(ok, correctText) {
    var qi = session.queue[session.pos], it = session.items[qi], q = QINDEX[it.id];
    ui.answered = true;
    if (ui.redraw) ui.redraw();
    var act = document.getElementById('act');
    act.textContent = '';
    var fb = el('div', { class: 'fb ' + (ok ? 'ok' : 'no'), role: 'status' },
      el('h2', { text: ok ? 'Right.' : (q.type === 'match' ? 'Matched, with a slip.' : 'Not quite.') }),
      correctText ? el('p', { class: 'ans', text: 'Answer: ' + correctText }) : null,
      el('p', { text: q.explain }),
      q.source ? el('p', { class: 'src', text: q.source }) : null
    );
    var last = false;
    if (ok) {
      session.right++;
    } else {
      session.challans++;
      if (session.wrong.indexOf(it.id) < 0) {
        session.wrong.push(it.id);
        if (session.challans < MAX_CHALLANS) session.queue.push(qi);   // comes round once more
      }
      last = session.challans >= MAX_CHALLANS;
      var marks = document.querySelectorAll('.challans span');
      if (marks[session.challans - 1]) marks[session.challans - 1].className = 'on';
    }
    session.pos++;
    var done = session.pos >= session.queue.length;
    var bar = document.querySelector('.prog i');
    if (bar) bar.style.width = Math.round(session.pos / session.queue.length * 100) + '%';
    var btn = el('button', { class: 'btn ' + (ok ? 'go' : 'stop'), type: 'button', id: 'next-btn', text: last ? 'See what happened' : done ? 'Finish' : 'Continue', onclick: function () {
      if (last) renderFail();
      else if (done) renderResult();
      else renderQuestion();
    } });
    act.appendChild(fb);
    act.appendChild(btn);
    btn.focus({ preventScroll: true });
    btn.scrollIntoView({ block: 'nearest' });
  }

  function rememberMisses() {
    var keep = state.miss.filter(function (id) { return session.wrong.indexOf(id) < 0; });
    if (session.mode === 'review') {
      var seen = session.items.map(function (it) { return it.id; });
      keep = keep.filter(function (id) { return seen.indexOf(id) < 0; });   // answered right this time
    }
    state.miss = keep.concat(session.wrong).slice(-60);
  }

  function renderFail() {
    rememberMisses();
    save();
    var s = session, idx = -1;
    LESSONS.forEach(function (L, i) { if (L.key === s.key) idx = i; });
    session = null; view = 'result';
    var root = el('div', { class: 'result' },
      el('h1', { text: 'Three challans. Pulled over.' }),
      el('p', { text: 'No points lost. The ones you missed are saved for revision, and this stretch is ready when you are.' }),
      el('div', { class: 'row' },
        el('button', { class: 'btn', type: 'button', id: 'retry-btn', text: 'Try again', onclick: function () { if (s.mode === 'review') startReview(); else startLesson(idx); } }),
        el('button', { class: 'btn quiet', type: 'button', id: 'home-btn', text: 'Back to the road', onclick: renderHome })
      )
    );
    show(root, false);
    document.getElementById('retry-btn').focus();
  }

  function renderResult() {
    var s = session;
    var got = Math.max(1, 3 - s.challans);
    var gain = s.mode === 'review' ? 10 + (s.challans === 0 ? 5 : 0) : 10 + 5 * got;
    var today = dayStr();
    if (state.lastDay !== today) {
      state.streak = state.lastDay === dayStr(-1) ? state.streak + 1 : 1;
      state.dayXp = 0;
      state.lastDay = today;
    }
    state.xp += gain; state.dayXp += gain;
    if (s.mode === 'lesson') state.done[s.key] = Math.max(state.done[s.key] || 0, got);
    rememberMisses();
    save();
    renderStats();

    var sources = [];
    s.items.forEach(function (it) {
      var src = QINDEX[it.id].source;
      if (src && !/^good practice$/i.test(src) && sources.indexOf(src) < 0) sources.push(src);
    });
    var nx = nextIndex();
    var title = s.mode === 'review' ? 'Revision done.' : got === 3 ? 'Clean run.' : 'Stretch complete.';
    var root = el('div', { class: 'result' },
      stars(got, 'bigstars'),
      el('h1', { text: title }),
      el('p', { text: s.title + (s.challans ? ' \u00b7 ' + s.challans + (s.challans === 1 ? ' challan' : ' challans') : ' \u00b7 no challans') }),
      el('div', { class: 'tiles' },
        el('div', { class: 'tile' }, el('b', { text: '+' + gain }), el('span', { text: 'points' })),
        el('div', { class: 'tile' }, el('b', { text: String(state.streak) }), el('span', { text: 'day streak' })),
        el('div', { class: 'tile' }, el('b', { text: Math.min(state.dayXp, DAILY_GOAL) + '/' + DAILY_GOAL }), el('span', { text: 'today\u2019s goal' }))
      )
    );
    if (sources.length) {
      var ul = el('ul');
      sources.slice(0, 8).forEach(function (t) { ul.appendChild(el('li', { text: t })); });
      root.appendChild(el('div', { class: 'rules' }, el('h2', { text: 'Rules you just practised' }), ul));
    }
    var lesson = LESSONS.filter(function (L) { return L.key === s.key; })[0];
    if (lesson) root.appendChild(el('div', { class: 'rules' }, verifiedLine(lesson), STATES.length ? placePanel(lesson.unit.id) : null));
    var row = el('div', { class: 'row' });
    if (s.mode === 'lesson' && nx >= 0) row.appendChild(el('button', { class: 'btn', type: 'button', id: 'next-lesson-btn', text: 'Next: KM ' + (nx + 1), onclick: function () { renderBrief(nx); } }));
    row.appendChild(el('button', { class: 'btn' + (row.children.length ? ' quiet' : ''), type: 'button', id: 'home-btn', text: 'Back to the road', onclick: renderHome }));
    root.appendChild(row);
    session = null; view = 'result';
    show(root, false);
    row.firstChild.focus();
  }

  // ---------- keyboard ----------
  document.addEventListener('keydown', function (e) {
    if (!session || e.altKey || e.ctrlKey || e.metaKey) return;
    if (/^[1-4]$/.test(e.key) && ui && !ui.answered) {
      var b = document.getElementById('opt-' + (Number(e.key) - 1));
      if (b) { b.click(); e.preventDefault(); }
    } else if (e.key === 'Enter' && document.activeElement && document.activeElement.tagName !== 'BUTTON') {
      var c = document.getElementById('check-btn') || document.getElementById('next-btn');
      if (c && !c.disabled) { c.click(); e.preventDefault(); }
    }
  });
  document.getElementById('brand').addEventListener('click', function (e) { e.preventDefault(); renderHome(); });

  // ---------- boot ----------
  function start(saved) {
    loadLocal();
    var s = saved && saved.session;
    var valid = s && Array.isArray(s.items) && Array.isArray(s.queue) && s.pos < s.queue.length &&
      s.items.every(function (it) { return it && QINDEX[it.id]; });
    if (valid) { session = s; renderQuestion(); }
    else if (saved && typeof saved.brief === 'number' && LESSONS[saved.brief] && unlocked(saved.brief)) renderBrief(saved.brief);
    else renderHome();
    initRemote();
  }
  var hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(function () { return { session: session, brief: view === 'brief' ? briefIdx : null }; });
  if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});
})();
