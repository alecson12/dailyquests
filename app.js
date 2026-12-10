'use strict';
/* ================= helpers ================= */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const fmt = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = s => { const [a, b, c] = s.split('-').map(Number); return new Date(a, b - 1, c); };
const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return fmt(d); };
const diffDays = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const nice = s => { const d = parse(s); return `${DOW[d.getDay()]}, ${MON[d.getMonth()]} ${d.getDate()}`; };
const uid = () => Math.random().toString(36).slice(2, 9);
const num = (v, f = 0) => { const n = parseFloat(v); return isFinite(n) ? n : f; };

/* ================= state ================= */
const KEY = 'dailyquests.v1';
const MAXHP = 50;
const DIFF = { e: ['Easy', 10], m: ['Medium', 20], h: ['Hard', 40] };
// name, kcal, protein g, carbs g, fat g, added sugar g, sodium mg (all estimates per serving)
const DEFAULT_FOODS = [
  ['Rice, 1 cup cooked', 200, 4, 45, 0.4, 0, 2], ['Egg, 1 boiled', 75, 6, 0.6, 5, 0, 62], ['Egg, 1 fried', 95, 6, 0.6, 7, 0, 95],
  ['Chicken breast, 100 g', 165, 31, 0, 3.6, 0, 75], ['Chicken adobo, 1 serving', 250, 22, 4, 16, 3, 800], ['Fried chicken, 1 piece', 250, 18, 9, 15, 0, 500],
  ['Canned tuna in water, 1 can', 110, 24, 0, 1, 0, 300], ['Sardines, 1 can', 190, 20, 1, 11, 1, 400], ['Corned beef, 1/2 can', 190, 16, 1, 14, 0, 600],
  ['Pork adobo, 1 serving', 340, 20, 4, 27, 3, 850], ['Sinigang na baboy, 1 bowl', 280, 18, 8, 19, 1, 900], ['Tinola, 1 bowl', 200, 20, 6, 10, 0, 700],
  ['Fried bangus, 1 slice', 200, 22, 0, 12, 0, 300], ['Fried tilapia, 1 piece', 220, 26, 0, 12, 0, 250], ['Pancit, 1 cup', 250, 8, 38, 7, 2, 700],
  ['Tofu, 100 g', 80, 8, 2, 4.5, 0, 10], ['Hotdog, 1 piece', 150, 5, 2, 13, 1, 450], ['Longganisa, 2 pieces', 250, 10, 10, 19, 8, 550],
  ['Banana, 1', 100, 1, 27, 0.3, 0, 1], ['Bread, 2 slices', 150, 5, 28, 2, 3, 250], ['Peanut butter, 1 tbsp', 95, 4, 3.5, 8, 2, 70],
  ['Milk, 1 glass', 150, 8, 12, 8, 0, 105], ['Whey protein, 1 scoop', 120, 24, 3, 1.5, 2, 60],
  ['Soft drink, 1 can', 140, 0, 39, 0, 39, 15], ['Milk tea, 1 large', 350, 3, 60, 9, 40, 80], ['3-in-1 coffee, 1 sachet', 90, 1, 15, 3, 10, 60],
  ['Iced tea (powdered), 1 glass', 90, 0, 22, 0, 21, 10], ['Chocolate bar, small', 230, 3, 25, 13, 22, 35], ["Rite 'n Lite, 1 can", 0, 0, 0, 0, 0, 20],
].map(([name, kcal, p, c, f, s, na]) => ({ id: uid(), name, kcal, p, c, f, s, na }));
// Weighed foods: fixed values per 100 g (cooked unless noted). Added sugar only.
const GRAM_FOODS = [
  ['White rice, cooked', 130, 2.7, 28, 0.3, 0, 1], ['Brown rice, cooked', 112, 2.6, 23.5, 0.9, 0, 5],
  ['Chicken breast, cooked', 165, 31, 0, 3.6, 0, 74], ['Chicken thigh, cooked, no skin', 209, 26, 0, 10.9, 0, 88],
  ['Pork, lean, cooked', 242, 27, 0, 14, 0, 62], ['Beef, lean, cooked', 250, 26, 0, 15, 0, 72],
  ['Tilapia, cooked', 128, 26, 0, 2.7, 0, 56], ['Bangus (milkfish), cooked', 190, 26, 0, 8.6, 0, 92],
  ['Tofu', 76, 8, 1.9, 4.8, 0, 7], ['Kamote (sweet potato), boiled', 76, 1.4, 17.7, 0.1, 0, 27],
  ['Potato, boiled', 87, 1.9, 20, 0.1, 0, 4], ['Oats, dry', 389, 16.9, 66, 6.9, 0, 2],
  ['Pasta, cooked', 158, 5.8, 31, 0.9, 0, 1], ['Vegetables, cooked', 35, 2.4, 7, 0.4, 0, 40],
].map(([name, kcal, p, c, f, s, na]) => ({ id: uid(), name, kcal, p, c, f, s, na, g: true }));
// per-serving defaults that the weighed versions replace
const DROPPED = ['Rice, 1 cup cooked', 'Chicken breast, 100 g', 'Tofu, 100 g'];
// The list starts short on purpose: the two foods eaten at almost every meal. Everything else is added with +.
const KEEP_FOODS = ['White rice, cooked', 'Egg, 1 boiled'];
const STARTER_FOODS = () => [...GRAM_FOODS, ...DEFAULT_FOODS].filter(f => KEEP_FOODS.includes(f.name)).map(f => ({ ...f }));
const NUT = [['kcal', 'Calories', 'kcal'], ['p', 'Protein', 'g'], ['c', 'Carbs', 'g'], ['f', 'Fat', 'g'], ['s', 'Added sugar', 'g'], ['na', 'Sodium', 'mg']];

function fresh() {
  return {
    v: 6, xp: 0, gold: 0, hp: MAXHP, streak: 0, best: 0, count: 0,
    startDay: null, lastDay: null, days: {}, overrides: {}, bosses: {}, report: null,
    foods: STARTER_FOODS(), wlog: {},
    cats: [
      { id: 'life', name: 'Life', color: '#ff9f43' }, { id: 'design', name: 'Design', color: '#ff6bd6' },
      { id: 'social', name: 'Social Media', color: '#4ab8ff' }, { id: 'work', name: 'Work', color: '#b6e04a' },
    ],
    quests: [],
    rewards: [
      { id: uid(), name: '1 hour of gaming', cost: 100 }, { id: uid(), name: 'Favourite snack or milk tea', cost: 200 },
      { id: uid(), name: 'New krump fit', cost: 2000 },
    ],
    bought: [],
    settings: {
      kcal: 1950, maintExtra: 350, protein: 110, water: 2840, glass: 946, sugar: 50, startWeight: 63.4, targetWeight: 61,
      battleDate: PLAN.battleDate, dayStart: 14, sound: true, music: false,
      reminders: [
        { t: '11:30', m: 'Weigh in and plan your protein', on: true },
        { t: '20:30', m: 'Training quest time', on: true },
        { t: '01:30', m: 'Log food and water, then wind down', on: true },
      ],
    },
  };
}
function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const o = JSON.parse(raw);
      if ((o.v || 1) < 6) { try { localStorage.setItem(KEY + '.before-update', raw); } catch (e) { /* storage full */ } }
      return migrate(o);
    }
  } catch (e) { console.error(e); }
  return fresh();
}
function migrate(s) {
  const f = fresh();
  for (const k in f) if (s[k] === undefined) s[k] = f[k];
  s.settings = { ...f.settings, ...s.settings };
  if ((s.v || 1) < 2) { // v2: full nutrition per food, sugar limit, 32 oz tumbler
    for (const fd of s.foods) { const d = DEFAULT_FOODS.find(x => x.name === fd.name); if (d) Object.assign(fd, { c: d.c, f: d.f, s: d.s, na: d.na }); }
    for (const d of DEFAULT_FOODS) if (!s.foods.some(x => x.name === d.name)) s.foods.push({ ...d });
    s.settings.glass = 946; s.settings.water = 2840; s.v = 2;
  }
  if (s.v < 3) { // v3: weighed foods; food logs cleared once and day reset moved to 14:00, both at the user's request
    s.foods = [...GRAM_FOODS.filter(g => !s.foods.some(x => x.name === g.name)), ...s.foods.filter(f => !DROPPED.includes(f.name))];
    
    s.settings.dayStart = 14; s.v = 3;
  }
  if (s.v < 4) { // v4: food list cut down to white rice and boiled egg, at the user's request
    const kept = s.foods.filter(f => KEEP_FOODS.includes(f.name));
    s.foods = KEEP_FOODS.map(n => kept.find(f => f.name === n) || STARTER_FOODS().find(f => f.name === n)).filter(Boolean);
    s.v = 4;
  }
  if (s.v < 5) { // v5: the food logs of earlier days were cleared by the v3 update; the user followed the plan on those days, so their food goals count as met
    if (s.startDay && s.lastDay) for (let d = s.startDay; d < s.lastDay; d = addDays(d, 1)) {
      const dy = s.days[d] || (s.days[d] = { done: {}, food: [], water: 0, weight: null, sleep: null, subs: {} });
      if (!dy.food.length) dy.foodOk = true;
    }
    s.v = 5;
  }
  if (s.v < 6) { // v6: one-time entries the user forgot to log on Dec 9: conditioning done, one meal, 3.25 tumblers of water
    if (s.lastDay) {
      const d = '2026-12-09', src = (s.overrides || {})[d] || d;
      const dy = s.days[d] || (s.days[d] = { done: {}, food: [], water: 0, weight: null, sleep: null, subs: {} });
      let fixed = 0;
      const award = xp => { s.xp += xp; s.gold += Math.round(xp / 2); s.count = (s.count || 0) + 1; fixed++; };
      (PLAN.days[src] || []).forEach((it, i) => { const id = `t_${src}_${i}`; if (it.k === 'cond' && !dy.done[id]) { dy.done[id] = true; award(it.xp); } });
      dy.food.push({ name: 'Chopsuey and meat', kcal: 580, p: 33, c: 43, f: 30, s: 0, na: 0 });
      dy.water = Math.max(dy.water || 0, Math.round(3.25 * s.settings.glass));
      if (dy.water >= s.settings.water && !dy.done.water) { dy.done.water = true; award(15); }
      if (dy.sum && fixed) { dy.sum.d = Math.min(dy.sum.t, dy.sum.d + fixed); s.hp = Math.min(MAXHP, s.hp + 5 * fixed); } // undo the missed-quest penalty
    }
    s.v = 6;
  }
  return s;
}
let S = load();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Could not save!', true); } };
const today = () => fmt(new Date(Date.now() - S.settings.dayStart * 36e5));
const EMPTY = { done: {}, food: [], water: 0, weight: null, sleep: null, subs: {} };
const peek = d => S.days[d] || EMPTY;
const day = d => S.days[d] || (S.days[d] = { done: {}, food: [], water: 0, weight: null, sleep: null, subs: {} });

/* ================= RPG core ================= */
const need = lv => 100 + (lv - 1) * 50;
function levelInfo(xp) { let lv = 1; while (xp >= need(lv)) { xp -= need(lv); lv++; } return { lv, cur: xp, need: need(lv) }; }
const TITLES = [[1, 'Rookie'], [3, 'Lab Rat'], [5, 'Session Regular'], [8, 'Buck Soldier'], [12, 'Battle Ready'], [16, 'Beast'], [20, 'Big Homie'], [25, 'Legend']];
const titleOf = lv => TITLES.filter(t => lv >= t[0]).pop()[1];
const tierOf = lv => lv >= 20 ? 4 : lv >= 12 ? 3 : lv >= 5 ? 2 : lv >= 3 ? 1 : 0;

function gain(xp, gold = Math.round(xp / 2)) {
  const before = levelInfo(S.xp).lv;
  S.xp = Math.max(0, S.xp + xp); S.gold = Math.max(0, S.gold + gold);
  const after = levelInfo(S.xp).lv;
  if (after > before) { toast(`LEVEL UP! LV ${after}: ${titleOf(after)}`); sfx('level'); burst(50); }
}

/* ================= quests ================= */
function trainItems(d) {
  const src = S.overrides[d] || d;
  return (PLAN.days[src] || []).map((it, i) => ({ ...it, id: `t_${src}_${i}` }));
}
const inPlan = d => d >= PLAN.weeks[0].from && d <= PLAN.weeks[PLAN.weeks.length - 1].to;
function targets(d) {
  const st = S.settings, mode = inPlan(d) ? PLAN.kcalMode(d) : 'deficit';
  return { mode, kcal: mode === 'maint' ? st.kcal + st.maintExtra : st.kcal, protein: st.protein, water: st.water };
}
function totals(d) {
  const f = peek(d).food;
  const sum = k => Math.round(f.reduce((a, x) => a + (x[k] || 0), 0));
  return { kcal: sum('kcal'), p: sum('p'), c: sum('c'), f: sum('f'), s: sum('s'), na: sum('na') };
}
function trainSub(it) {
  if (it.k === 'cond') return `${PLAN.sessions[it.s].name}. Tap for the workout and timer.`;
  if (it.k === 'sim') return it.n === 1 ? '7 rounds of 45 s. Tap for the timer.' : '12 rounds of 60 s. Tap for the timer.';
  if (it.k === 'run') return 'Talking pace. Tap for details.';
  return it.note ? 'Tap for details.' : '';
}
function questsFor(d) {
  const T = today(), dy = peek(d), t = targets(d), tot = totals(d), out = [];
  out.push({ id: 'weigh', cat: 'body', title: 'Morning weigh-in', sub: dy.weight != null ? `${dy.weight} kg logged` : 'On waking, before food or water', xp: 10, auto: true, done: dy.weight != null, open: 'weigh', counts: true });
  for (const it of trainItems(d)) out.push({ id: it.id, cat: 'body', title: it.title, sub: trainSub(it), xp: it.xp, optional: it.optional, done: !!dy.done[it.id], open: 'train', it, counts: true });
  out.push({ id: 'protein', cat: 'food', title: `Protein: ${t.protein} g`, sub: dy.foodOk ? 'Goal met' : `${tot.p} / ${t.protein} g`, xp: 25, auto: true, done: !!dy.foodOk || tot.p >= t.protein, open: 'food', counts: true });
  if (t.mode !== 'free') out.push({ id: 'kcal', cat: 'food', title: `Calories: land near ${t.kcal}`, sub: dy.foodOk ? 'Goal met' : `${tot.kcal} / ${t.kcal} kcal` + (t.mode === 'maint' ? ' (maintenance day)' : ''), xp: 25, auto: true, done: !!dy.foodOk || (tot.kcal >= t.kcal - 300 && tot.kcal <= t.kcal + 100), open: 'food', counts: true });
  out.push({ id: 'water', cat: 'food', title: `Water: ${tumblers(t.water)} tumblers`, sub: `${tumblers(dy.water)} of ${tumblers(t.water)} (${(dy.water / 1000).toFixed(2)} L)`, xp: 15, auto: true, done: dy.water >= t.water, open: 'food', counts: true });
  out.push({ id: 'sleep', cat: 'life', title: 'Sleep 7+ hours', sub: dy.sleep ? `${dy.sleep.bed} to ${dy.sleep.wake} (${dy.sleep.h} h)` : "Log last night's sleep", xp: 15, auto: true, done: !!dy.sleep && dy.sleep.h >= 7, open: 'sleep', counts: true });
  const dow = parse(d).getDay();
  for (const q of S.quests) {
    if (q.backlog) continue;
    const xp = DIFF[q.diff][1], base = { id: 'q_' + q.id, cat: q.cat, title: q.title, xp, open: 'quest', ref: q };
    const nSub = (q.subs || []).length, sd = subState(q, d).filter(Boolean).length;
    const sub = [nSub ? `${sd}/${nSub} steps` : '', q.notes || ''].filter(Boolean).join(' · ');
    if (q.rep === 'daily' || q.rep === 'days') {
      if (q.created > d || (q.rep === 'days' && !(q.days || []).includes(dow))) continue;
      out.push({ ...base, sub, done: !!dy.done[base.id], counts: true, tag: q.rep === 'daily' ? 'daily' : 'weekly' });
    } else if (q.doneOn) {
      if (q.doneOn === d) out.push({ ...base, sub, done: true });
    } else if ((d === T && q.date <= d) || (d > T && q.date === d)) {
      const late = q.deadline && q.deadline < d;
      out.push({ ...base, sub: [q.deadline ? `Due ${nice(q.deadline)}` : '', sub].filter(Boolean).join(' · '), done: false, late });
    }
  }
  return out;
}
function subState(q, d) {
  if (q.rep === 'daily' || q.rep === 'days') return (peek(d).subs || {})[q.id] || [];
  return q.subsDone || [];
}

const tumblers = ml => +(ml / S.settings.glass).toFixed(2);
// Going over the calorie or added-sugar limit costs 10 HP each for the day; dropping back under gives it back.
function limitState(d) {
  const t = targets(d), tot = totals(d);
  return {
    kcal: { over: t.mode !== 'free' && tot.kcal > t.kcal + 100, now: tot.kcal, max: t.kcal + 100, unit: 'kcal', name: 'calories', flag: 'kcalHit' },
    s: { over: tot.s > S.settings.sugar, now: tot.s, max: S.settings.sugar, unit: 'g', name: 'added sugar', flag: 'sugarHit' },
  };
}
function checkLimits() {
  const T = today(), dy = day(T);
  for (const L of Object.values(limitState(T))) {
    if (L.over && !dy[L.flag]) {
      dy[L.flag] = true; const rep = []; hurt(10, rep);
      sfx('hurt'); toast(`OVER YOUR ${L.name.toUpperCase()} LIMIT! -10 HP`, true); rep.forEach(r => toast(r, true));
      document.body.classList.add('shake'); setTimeout(() => document.body.classList.remove('shake'), 450);
    } else if (!L.over && dy[L.flag]) { dy[L.flag] = false; S.hp = Math.min(MAXHP, S.hp + 10); }
  }
}

function toggle(id) {
  const T = ED(), q = questsFor(T).find(x => x.id === id);
  if (!q) return;
  if (q.auto) return openQuest(id);
  const now = !q.done;
  if (q.ref && !(q.ref.rep === 'daily' || q.ref.rep === 'days')) q.ref.doneOn = now ? T : null;
  else day(T).done[id] = now;
  gain(now ? q.xp : -q.xp);
  if (now) { S.count++; sfx('done'); burst(14); toast(`QUEST COMPLETE! +${q.xp} XP`); }
  afterChange();
}
function syncAuto() {
  const T = ED(), dy = day(T);
  for (const q of questsFor(T)) {
    if (!q.auto || q.done === !!dy.done[q.id]) continue;
    dy.done[q.id] = q.done;
    gain(q.done ? q.xp : -q.xp);
    if (q.done) { S.count++; sfx('done'); burst(14); toast(`${q.title.split(':')[0].toUpperCase()} DONE! +${q.xp} XP`); }
  }
}
function checkPerfect() {
  const T = today(), dy = day(T), req = questsFor(T).filter(q => q.counts && !q.optional);
  const perfect = req.length > 0 && req.every(q => q.done);
  if (perfect && !dy.bonus) { dy.bonus = true; gain(50, 25); toast('PERFECT DAY! +50 XP'); sfx('level'); burst(60); }
  else if (!perfect && dy.bonus) { dy.bonus = false; gain(-50, -25); }
}
function bossState(w) {
  let total = 0, dmg = 0;
  for (let d = w.from; d <= w.to; d = addDays(d, 1)) {
    const dn = peek(d).done;
    for (const it of trainItems(d)) if (!it.optional) { total++; if (dn[it.id]) dmg++; }
  }
  return { total, dmg, dead: total > 0 && dmg >= total };
}
function checkBoss() {
  const w = PLAN.weekOf(today());
  if (!w) return;
  const dead = bossState(w).dead, r = w.final ? 500 : 150;
  if (dead && !S.bosses[w.n]) { S.bosses[w.n] = true; gain(r, r); toast(`BOSS DEFEATED: ${w.boss}! +${r} XP`); sfx('level'); burst(80); }
  else if (!dead && S.bosses[w.n]) { delete S.bosses[w.n]; gain(-r, -r); }
}
// keep a past day's stored score in step with edits made to it later
function fixSum() {
  const d = ED(); if (d >= today() || !S.days[d]) return;
  const req = questsFor(d).filter(q => q.counts && !q.optional);
  S.days[d].sum = { d: req.filter(q => q.done).length, t: req.length };
}
function afterChange() { syncAuto(); fixSum(); checkLimits(); checkPerfect(); checkBoss(); save(); render(); }

/* ================= day rollover and penalties ================= */
function hurt(n, rep) {
  S.hp -= n;
  if (S.hp <= 0) {
    const xl = Math.min(S.xp, 50), gl = Math.round(S.gold * .2);
    S.xp -= xl; S.gold -= gl; S.hp = MAXHP;
    rep.push(`KO! You lost ${xl} XP and ${gl} gold. HP restored.`);
  }
}
function finalize(d, rep) {
  const req = questsFor(d).filter(q => q.counts && !q.optional);
  const done = req.filter(q => q.done).length, missed = req.length - done;
  day(d).sum = { d: done, t: req.length };
  if (!req.length || done / req.length >= .7) {
    S.streak++; S.best = Math.max(S.best, S.streak);
    S.hp = Math.min(MAXHP, missed ? S.hp + 10 : MAXHP);
  } else S.streak = 0;
  if (missed) {
    const loss = Math.min(25, missed * 5);
    rep.push(`${nice(d)}: ${missed} quest${missed > 1 ? 's' : ''} missed, -${loss} HP`);
    hurt(loss, rep);
  } else rep.push(`${nice(d)}: perfect day. HP restored.`);
}
function rollover() {
  const T = today();
  if (!S.lastDay) { S.startDay = S.lastDay = T; save(); return; }
  if (S.lastDay >= T) return;
  try { const prev = localStorage.getItem(KEY + '.snap1'); if (prev) localStorage.setItem(KEY + '.snap2', prev); localStorage.setItem(KEY + '.snap1', JSON.stringify(S)); } catch (e) { /* storage full */ }
  const rep = [];
  for (let d = S.lastDay; d < T; d = addDays(d, 1)) {
    if (diffDays(d, T) <= 3) finalize(d, rep); else S.streak = 0;
  }
  for (const q of S.quests) {
    if (q.deadline && !q.doneOn && !q.pen && q.deadline < T && !q.rep) {
      q.pen = true; rep.push(`Missed deadline: ${q.title}, -5 HP`); hurt(5, rep);
    }
  }
  S.lastDay = T; S.report = rep.length ? rep : null; V = T;
  save();
}

/* ================= fx: toast, burst, sound ================= */
function toast(msg, bad) {
  const el = document.createElement('div');
  el.className = 'toast' + (bad ? ' bad' : ''); el.textContent = msg;
  $('#toasts').append(el); setTimeout(() => el.remove(), 2700);
}
function burst(n) {
  const fx = $('#fx'), cols = ['#ffcf4a', '#5de0a5', '#7c6cff', '#ff5d6c', '#fff'];
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i'), a = Math.random() * 6.28, r = 60 + Math.random() * 180;
    p.style.cssText = `left:50%;top:38%;background:${cols[i % cols.length]};--dx:${Math.cos(a) * r}px;--dy:${Math.sin(a) * r}px`;
    fx.append(p); setTimeout(() => p.remove(), 950);
  }
}
let AC = null;
function tone(f, t0, dur, type = 'square', vol = .07) {
  AC = AC || new (window.AudioContext || window.webkitAudioContext)();
  if (AC.state === 'suspended') AC.resume();
  const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + t0;
  o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t + dur + .03);
}
const SFX = {
  done: [[659, 0, .08], [988, .08, .16]], coin: [[1319, 0, .06], [1760, .06, .14]],
  level: [[523, 0, .1], [659, .1, .1], [784, .2, .1], [1047, .3, .35]],
  hurt: [[196, 0, .15, 'sawtooth'], [130, .12, .28, 'sawtooth']],
  tick: [[880, 0, .08]], go: [[1319, 0, .45]], stop: [[440, 0, .45]],
};
function sfx(n, force) {
  if (!force && !S.settings.sound) return;
  try { SFX[n].forEach(([f, t, d, ty]) => tone(f, t, d, ty, force ? .2 : .07)); } catch (e) { /* audio unavailable */ }
}
let MUS = null;
const TUNE = [330, 392, 494, 392, 440, 523, 659, 523, 294, 370, 440, 370, 330, 392, 494, 587];
function music(on) {
  clearInterval(MUS); MUS = null;
  if (!on) return;
  let i = 0;
  MUS = setInterval(() => { if (!document.hidden) try { tone(TUNE[i++ % TUNE.length], 0, .17, 'triangle', .035); } catch (e) { /* ignore */ } }, 210);
}

/* ================= sprite ================= */
const SPRITE = [
  '................', '.....hhhhhh.....', '....hhhhhhhh....', '....hhhhhhhhhh..', '....ssssssss....', '....skssssks....',
  '....ssssssss....', '.....ssssss.....', '...tttttttttt...', '..tttttttttttt..', '..ssttttttttss..', '..ss.tttttt.ss..',
  '.....pppppp.....', '.....ppp.ppp....', '.....pp...pp....', '....www...www...',
];
const TIER_COL = [['#8a8fa8', '#6c7cff'], ['#ff5d6c', '#6c7cff'], ['#5de0a5', '#2b2b3a'], ['#ffcf4a', '#b0263a'], ['#ffcf4a', '#f4f0e0']];
function drawSprite(cv, tier) {
  const c = cv.getContext('2d'), [cap, shirt] = TIER_COL[tier];
  const pal = { h: cap, s: '#e8b48a', k: '#1a1423', t: shirt, p: '#2e2a55', w: '#f4f0e0' };
  c.clearRect(0, 0, 16, 16);
  SPRITE.forEach((row, y) => [...row].forEach((ch, x) => { if (pal[ch]) { c.fillStyle = pal[ch]; c.fillRect(x, y, 1, 1); } }));
  if (tier >= 4) { c.fillStyle = '#ffcf4a'; [[5, 0], [7, 0], [9, 0]].forEach(([x, y]) => c.fillRect(x, y, 1, 1)); }
  cv.classList.toggle('aura', tier >= 3);
}

/* ================= render ================= */
let TAB = 'quests', V = today();
// The day being edited: the day in view when it is a past day, otherwise today. Future days are view-only.
const ED = () => { const T = today(); return V < T ? V : T; };
const catOf = id => id === 'body' ? { name: 'Body', color: '#5de0a5' } : id === 'food' ? { name: 'Food', color: '#ffcf4a' } : (S.cats.find(c => c.id === id) || { name: 'Other', color: '#a39ed0' });
const bar = (cls, v, max, txt) => `<div class="bar ${cls}"><i style="width:${Math.max(0, Math.min(100, max ? v / max * 100 : 0))}%"></i>${txt ? `<em>${txt}</em>` : ''}</div>`;

function renderHud() {
  const L = levelInfo(S.xp), left = diffDays(today(), S.settings.battleDate);
  const cd = left > 0 ? `${left}D TO BATTLE` : left === 0 ? 'BATTLE DAY' : '';
  $('#hud').innerHTML = `<img class="avatar t${tierOf(L.lv)}" src="icon_areku.png" alt="" width="56" height="56">
    <div class="who"><div class="lv"><span>LV ${L.lv} ${esc(titleOf(L.lv))}</span><b>${cd}</b></div>
    ${bar('', L.cur, L.need, `XP ${L.cur}/${L.need}`)}${bar('hp', S.hp, MAXHP, `HP ${S.hp}/${MAXHP}`)}
    <div class="chips"><span class="chip">🪙 ${S.gold}</span><span class="chip">🔥 ${S.streak} day streak</span></div></div><button class="gear" data-act="settings" aria-label="Settings">⚙</button>`;
}

// 12x12 pixel icons: rows of palette letters, '.' is empty
const ICONS = {
  dumbbell: [{ a: '#cfd6ea', b: '#8a93b0' }, '............', '............', '.aa......aa.', '.aa......aa.', 'aaa......aaa', 'aaabbbbbbaaa', 'aaabbbbbbaaa', 'aaa......aaa', '.aa......aa.', '.aa......aa.', '............', '............'],
  drop: [{ a: '#5aa2ee', b: '#cfe6ff' }, '.....a......', '....aa......', '....aaa.....', '...aaaa.....', '...aaaaa....', '..aabaaaa...', '..abaaaaa...', '..abaaaaa...', '..aaaaaaa...', '...aaaaa....', '....aaa.....', '............'],
  moon: [{ a: '#ffe08a' }, '....aaaa....', '...aaaa.....', '..aaaa......', '..aaa.......', '.aaaa.......', '.aaaa.......', '.aaaa.......', '..aaaa....a.', '..aaaaa..aa.', '...aaaaaaa..', '....aaaaa...', '............'],
  flame: [{ a: '#ef6b5a', b: '#f6b94a', c: '#fff0c2' }, '.....a......', '....aa......', '....aaa.....', '...aaaa..a..', '..aaaaa.aa..', '..aabaaaaa..', '.aabbbaaaa..', '.aabbbbaaa..', '.aabccbbaa..', '..abccbba...', '...abbba....', '............'],
  meat: [{ a: '#c9703a', b: '#e9a070', c: '#f3ead2' }, '............', '.....aaaa...', '....aaaaaa..', '...aabaaaa..', '...aaaaaaa..', '...aaaaaa...', '....aaaaa...', '...caaa.....', '..cc........', '.cc.........', '.c.c........', '............'],
  scale: [{ a: '#9fb0d8', b: '#f3ead2', c: '#ef6b5a' }, '............', '.aaaaaaaaaa.', '.abbbbbbbba.', '.abbbccbbba.', '.abbcbbcbba.', '.abbbbcbbba.', '.abbbbbbbba.', '.aaaaaaaaaa.', '.aaaaaaaaaa.', '.aaaaaaaaaa.', '..aa....aa..', '............'],
  boot: [{ a: '#4fd1c5', b: '#f3ead2' }, '............', '....aaa.....', '....aaa.....', '....aaa.....', '....aaaa....', '....aaaaa...', '...aaaaaaaa.', '..aaaaaaaaaa', '..aaaaaaaaaa', '..bbbbbbbbbb', '............', '............'],
  fist: [{ a: '#e8b48a', b: '#b9825a' }, '............', '..aaaaaaaa..', '.aabababaa..', '.aabababaaa.', '.aaaaaaaaaa.', '.aaaaaaaaaa.', '.abbbbbbaaa.', '.aaaaaaaaa..', '..aaaaaaa...', '...aaaaa....', '...aaaaa....', '............'],
  sword: [{ a: '#cfd6ea', b: '#f6b94a', c: '#8a5a2a' }, '..........aa', '.........aaa', '........aaa.', '.......aaa..', '......aaa...', '.....aaa....', '.b..aaa.....', '.bbaaa......', '..bbb.......', '.cbbb.......', 'cc..bb......', 'c...........'],
  plane: [{ a: '#cfd6ea' }, '............', '.....a......', '.....aa.....', '.a...aaa....', '.aa..aaaa...', '.aaaaaaaaaa.', '.aaaaaaaaaa.', '.aa..aaaa...', '.a...aaa....', '.....aa.....', '.....a......', '............'],
  bolt: [{ a: '#f6b94a' }, '......aaa...', '.....aaa....', '....aaa.....', '...aaa......', '..aaaaaaa...', '.....aaa....', '....aaa.....', '...aaa......', '..aaa.......', '..aa........', '..a.........', '............'],
  heart: [{ a: '#ef6b5a', b: '#ffc9bf' }, '............', '..aa...aa...', '.aaaa.aaaa..', '.aabaaaaaa..', '.aaaaaaaaa..', '.aaaaaaaaa..', '..aaaaaaa...', '...aaaaa....', '....aaa.....', '.....a......', '............', '............'],
  scroll: [{ a: '#c9a35a', b: '#f3ead2', c: '#8a6a2a' }, '............', '.aaaaaaaaa..', '.abbbbbbbba.', '..bcccccbba.', '..bbbbbbbb..', '..bcccccbb..', '..bbbbbbbb..', '..bccccbbb..', '.abbbbbbbb..', '.abbbbbbbba.', '..aaaaaaaaa.', '............'],
};
const ICON_URL = {};
function icon(name) {
  if (!ICON_URL[name]) {
    const [pal, ...rows] = ICONS[name] || ICONS.scroll, cv = document.createElement('canvas'); cv.width = cv.height = 12;
    const c = cv.getContext('2d');
    rows.forEach((row, y) => [...row].forEach((ch, x) => { if (pal[ch]) { c.fillStyle = pal[ch]; c.fillRect(x, y, 1, 1); } }));
    ICON_URL[name] = cv.toDataURL();
  }
  return `<img class="qi" src="${ICON_URL[name]}" alt="">`;
}
const TRAIN_ICON = { cond: 'dumbbell', run: 'boot', lab: 'fist', rest: 'moon', sim: 'sword', battle: 'sword', primer: 'bolt', circuit: 'bolt', travel: 'plane', mob: 'heart' };
const iconOf = q => q.it ? TRAIN_ICON[q.it.k] : ({ weigh: 'scale', protein: 'meat', kcal: 'flame', water: 'drop', sleep: 'moon' })[q.id] || 'scroll';

function questHtml(q, ro) {
  const c = catOf(q.cat);
  return `<div class="quest ${q.done ? 'done' : ''} ${ro ? 'ro' : ''}" style="border-left-color:${c.color}">
    <button class="chk" data-act="toggle" data-id="${q.id}" ${ro ? 'disabled' : ''} aria-label="Complete">${q.done ? '✔' : ''}</button>
    <span class="qico">${icon(iconOf(q))}</span><button class="body" data-act="open" data-id="${q.id}"><div class="t">${q.optional ? '<span class="tag opt">optional</span>' : ''}${q.late ? '<span class="tag late">late</span>' : ''}${q.tag ? `<span class="tag">${q.tag}</span>` : ''}${esc(q.title)}</div>
    ${q.sub ? `<div class="s">${esc(q.sub)}</div>` : ''}</button>${q.id === 'water' && !ro ? '<button class="btn sm qadd" data-act="water" data-n="1" aria-label="Add one tumbler">+1</button>' : ''}<div class="xp">+${q.xp}<br>XP</div></div>`;
}
/* Each tab shows one sub-section at a time. */
const SUB = { quests: 'today', food: 'add', stats: 'week', settings: 'targets' };
const SUB2 = { week: 'week', body: 'weight', hero: 'hero' }; // second row inside each Progress group
const subnav2 = items => `<div class="subnav two">${items.map(([id, label]) => `<button data-act="sub2" data-id="${id}" class="${SUB2[SUB.stats] === id ? 'on' : ''}">${label}</button>`).join('')}</div>`;
let WK = null; // week shown in the check-in (index into PLAN.weeks)
const subnav = items => `<div class="subnav">${items.map(([id, label]) => `<button data-act="sub" data-id="${id}" class="${SUB[TAB] === id ? 'on' : ''}">${label}</button>`).join('')}</div>`;

// Calories, protein and sugar for the day, shown on the Quests tab
function nutStrip(d) {
  if (peek(d).foodOk) return `<div class="box strip">${bar('gold', 1, 1, 'Calories: goal met')}${bar('', 1, 1, 'Protein: goal met')}</div>`;
  const t = targets(d), tot = totals(d), lim = S.settings.sugar, isT = d === today(), L = limitState(d);
  const sCls = L.s.over ? 'danger' : tot.s > lim * .6 ? 'warn' : 'ok';
  const warn = k => L[k].over && isT ? `<button class="warnico" data-act="warn" data-k="${k}" aria-label="Daily limit exceeded">⚠</button>` : '';
  return `<div class="box strip"><div class="barwrap">${t.mode === 'free' ? `<div class="dim">${tot.kcal} kcal · free day</div>` : bar('gold' + (L.kcal.over ? ' danger' : ''), tot.kcal, t.kcal, `${tot.kcal} / ${t.kcal} kcal`)}${warn('kcal')}</div>
    ${bar('', tot.p, t.protein, `${tot.p} / ${t.protein} g protein`)}
    <div class="barwrap">${bar('sugar ' + sCls, tot.s, lim, `${tot.s} / ${lim} g added sugar`)}${warn('s')}</div>
    ${(L.kcal.over || L.s.over) && isT ? '<div class="alarm">☠ OVER YOUR LIMIT: HP LOST TODAY. HOLD ⚠ FOR DETAILS</div>' : ''}</div>`;
}
function waterModal() {
  const dy = peek(ED()), t = targets(ED());
  modal(`Water · ${Math.round(S.settings.glass / 29.57)} oz tumbler`, `${bar('water big', dy.water, t.water, `${tumblers(dy.water)} / ${tumblers(t.water)} tumblers · ${(dy.water / 1000).toFixed(2)} L`)}
    <div class="row"><button class="btn grow" data-act="water" data-n="1" data-m="1">+ Full tumbler</button><button class="btn alt" data-act="water" data-n="0.5" data-m="1">+ Half</button><button class="btn alt" data-act="water" data-n="-0.5" data-m="1">−</button></div>`);
}

function renderQuests() {
  const T = today(), ro = V > T, bl = S.quests.filter(q => q.backlog);
  let h = nutStrip(SUB.quests === 'backlog' ? T : V) + subnav([['today', 'Daily quests'], ['backlog', `Backlog (${bl.length})`]]);
  if (SUB.quests === 'backlog') {
    h += bl.length ? `<div class="box"><ul class="plain">${bl.map(q => `<li><span class="grow" data-act="editq" data-id="${q.id}"><span class="tag" style="background:${catOf(q.cat).color};color:#000">${esc(catOf(q.cat).name)}</span>${esc(q.title)}</span><button class="btn sm" data-act="pull" data-id="${q.id}">To today</button></li>`).join('')}</ul></div>`
      : `<div class="empty">Tasks with no date wait here until you pull one into today.</div>`;
    h += `<button class="btn wide" data-act="newq" data-backlog="1">+ Add to backlog</button>`;
    $('#view').innerHTML = h; return;
  }
  const qs = questsFor(V), w = PLAN.weekOf(V), req = qs.filter(q => q.counts && !q.optional), dn = req.filter(q => q.done).length;
  h += `<div class="daynav"><button class="btn alt sm" data-act="day" data-n="-1">◀</button>
    <div class="d">${V === T ? 'TODAY' : V < T ? 'PAST DAY · EDITING' : 'PREVIEW'}<small>${nice(V)}</small></div>
    <button class="btn alt sm" data-act="day" data-n="1">▶</button></div>`;
  if (V !== T) h += `<div class="center"><button class="btn sm" data-act="day" data-n="0">Back to today</button></div>`;
  if (w) { const b = bossState(w); h += `<button class="weekline" data-act="tobosses"><span>Week ${w.n}: ${esc(w.name)}</span><span>${w.icon} ${b.dead ? 'defeated' : `${b.total - b.dmg}/${b.total} HP`}</span></button>`; }
  if (V === T && parse(T).getDay() === 0 && w) h += `<button class="weekline sun" data-act="tocheckin"><span>Sunday check-in is ready</span><span>▶</span></button>`;
  h += bar('gold big', dn, req.length, `${dn}/${req.length} daily quests`);
  const seen = new Set();
  for (const g of ['body', 'food', ...S.cats.map(c => c.id)]) {
    const list = qs.filter(q => q.cat === g);
    if (!list.length) continue;
    list.forEach(q => seen.add(q.id));
    h += `<h2><i class="sw" style="background:${catOf(g).color}"></i>${esc(catOf(g).name)}</h2>` + list.map(q => questHtml(q, ro)).join('');
  }
  const other = qs.filter(q => !seen.has(q.id));
  if (other.length) h += `<h2>Other</h2>` + other.map(q => questHtml(q, ro)).join('');
  h += `<button class="btn wide mt" data-act="newq">+ New quest</button>`;
  $('#view').innerHTML = h;
}

function renderFood() {
  const T = ED(), dy = peek(T), t = targets(T), tot = totals(T), st = S.settings, lim = st.sugar, L = limitState(T);
  const modeNote = t.mode === 'free' ? 'Free day: no calorie target. Still get your protein.' : t.mode === 'maint' ? 'Maintenance day: eat a bit more, mostly rice or other carbs.' : 'Land within 300 under to 100 over your calorie target.';
  let h = (T !== today() ? `<button class="weekline sun" data-act="day" data-n="0"><span>Editing ${nice(T)}</span><span>Back to today ▶</span></button>` : '') + nutStrip(T) + `<div class="dim" style="margin:-4px 4px 10px">Carbs ${tot.c} g · Fat ${tot.f} g · Sodium ${tot.na} mg · ${modeNote}</div>`;
  h += subnav([['add', 'Add food'], ['eaten', `${T === today() ? 'Eaten today' : 'Eaten'} (${dy.food.length})`]]);
  if (SUB.food === 'eaten') {
    h += dy.food.length ? `<div class="box"><ul class="plain">${dy.food.map((f, i) => `<li><span class="grow">${esc(f.name)}<br><span class="dim">${f.kcal} kcal · ${f.p} g protein · ${f.s || 0} g sugar</span></span><button class="btn red sm" data-act="uneat" data-i="${i}">X</button></li>`).join('')}</ul></div>` : `<div class="empty">Nothing logged yet.</div>`;
    if (dy.food.length) h += `<button class="btn red wide" data-act="clearfood">Clear today's food log</button>`;
  } else {
    h += `<div class="row" style="margin:0 4px 8px"><h2 class="grow" style="margin:0">My foods</h2><button class="btn sm plus" data-act="customfood" aria-label="Add a new food">+</button></div>` + foodGrid()
      + `<div class="dim mt">Tap a food to add it. Tap + to save a new food from its label.</div>`;
  }
  $('#view').innerHTML = h;
}
// Pull nutrition numbers out of pasted text, e.g. a Google answer. Handles "Protein: 31 g" and "31 g protein".
function parseNut(text) {
  const t = text.replace(/(\d),(\d{3})/g, (m, a, b) => a + b), N = /(\d+(?:\.\d+)?)/.source;
  const GAP = /s?(?:\s*\([^)]*\))?[\s:–-]*/.source, WS = /\s*/.source, OF = /\s*(?:of\s+)?/.source;
  const labelFirst = /protein[\s:–-]*\d/i.test(t) || !/\d\s*g?\s*(?:of\s+)?protein/i.test(t);
  const get = (names, unit) => {
    const m = labelFirst ? t.match(new RegExp('(?:' + names + ')' + GAP + N, 'i')) : t.match(new RegExp(N + WS + '(?:' + unit + ')?' + OF + '(?:' + names + ')', 'i'));
    return m ? +m[1] : null;
  };
  const kc = t.match(/(\d+(?:\.\d+)?)\s*(?:kcal|calories|cal)\b/i) || t.match(/(?:calories|energy|kcal)[\s:–-]*(\d+(?:\.\d+)?)/i);
  const v = { kcal: kc ? +kc[1] : null, p: get('protein', 'g'), c: get('total carbohydrate|carbohydrate|carb', 'g'), f: get('total fat|fat', 'g'), s: get('added sugar|sugar', 'g'), na: get('sodium', 'mg') };
  Object.keys(v).forEach(k => { if (v[k] == null) delete v[k]; });
  return { v, per100: /100\s*(?:g\b|grams?)/i.test(t) };
}
function foodGrid() {
  const btn = f => `<button data-act="eat" data-id="${f.id}">${esc(f.name)}<small>${f.kcal} kcal · ${f.p} g protein${f.g ? ' per 100 g' : ''}${f.s >= 8 ? ` · <b class="sug">${f.s} g sugar</b>` : ''}</small></button>`;
  return S.foods.length ? `<div class="foods">${S.foods.map(btn).join('')}</div>` : '<div class="empty">No foods saved. Tap + to add one.</div>';
}
function foodModal(id) {
  const f = S.foods.find(x => x.id === id); if (!f) return;
  const amount = f.g
    ? `<label>How many grams?</label><div class="row wrap"><input id="fServ" type="number" inputmode="decimal" step="5" min="1" value="100" data-id="${id}" style="width:110px">
      ${[50, 100, 150, 200, 300].map(n => `<button class="btn alt sm" data-act="serv" data-n="${n}" data-id="${id}">${n} g</button>`).join('')}</div>`
    : `<label>Servings</label><div class="row"><input id="fServ" type="number" inputmode="decimal" step="0.25" min="0.25" value="1" data-id="${id}" style="width:96px">
      ${[0.5, 1, 1.5, 2].map(n => `<button class="btn alt sm" data-act="serv" data-n="${n}" data-id="${id}">x${n}</button>`).join('')}</div>`;
  modal(f.name, `${amount}
    <div class="box mt"><ul class="plain" id="fNut"></ul></div>
    <button class="btn wide" data-act="addfood" data-id="${id}">Add to today</button>
    <details class="mt"><summary>Edit this food (${f.g ? 'per 100 g' : 'per 1 serving'})</summary><label>Name</label><input id="e_name" value="${esc(f.name)}">
    ${NUT.map(([k, l, u]) => `<label>${l} (${u})</label><input id="e_${k}" type="number" step="0.1" value="${f[k] || 0}">`).join('')}
    <div class="row wrap mt"><button class="btn alt" data-act="savefooddef" data-id="${id}">Save changes</button><button class="btn red" data-act="delfood" data-id="${id}">Delete food</button></div></details>`);
  foodNums(id);
}
// multiplier for the amount typed: grams / 100 for weighed foods, servings otherwise
const foodFactor = f => { const n = Math.max(0, num($('#fServ').value, f.g ? 100 : 1)); return [n, f.g ? n / 100 : n]; };
function foodNums(id) {
  const f = S.foods.find(x => x.id === id), box = $('#fNut'); if (!f || !box) return;
  const [, k2] = foodFactor(f);
  box.innerHTML = NUT.map(([k, l, u]) => `<li><span class="grow">${l}</span><span${k === 's' && (f.s || 0) * k2 >= 15 ? ' class="sug"' : ''}>${Math.round((f[k] || 0) * k2 * 10) / 10} ${u}</span></li>`).join('');
}

let CAL = null, PSEL = [];
function weights() { return Object.keys(S.days).filter(d => S.days[d].weight != null).sort().map(d => [d, S.days[d].weight]); }
function avg7(ws, d) { const from = addDays(d, -6), xs = ws.filter(w => w[0] >= from && w[0] <= d).map(w => w[1]); return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null; }
function renderStats() {
  const T = today(), st = S.settings, g = SUB.stats, sub = SUB2[g];
  let h = subnav([['week', 'Check-in'], ['body', 'Body'], ['hero', 'Hero']])
    + subnav2(g === 'week' ? [['week', 'This week'], ['history', 'Calendar']] : g === 'body' ? [['weight', 'Weight'], ['lifts', 'Lifts'], ['sleep', 'Sleep'], ['photos', 'Photos']] : [['hero', 'Hero'], ['shop', 'Shop'], ['bosses', 'Bosses']]);
  if (sub === 'weight') {
    const ws = weights(), cur = ws.length ? avg7(ws, ws[ws.length - 1][0]) : null;
    h += `<div class="box"><div class="row"><div class="grow center"><div class="dim">Start</div><div class="big-num">${st.startWeight}</div></div>
      <div class="grow center"><div class="dim">7-day avg</div><div class="big-num" style="color:var(--green2)">${cur ? cur.toFixed(1) : '--'}</div></div>
      <div class="grow center"><div class="dim">Target</div><div class="big-num" style="color:var(--gold)">${st.targetWeight}</div></div></div>
      <canvas id="chart" class="mt"></canvas><div class="dim">Dots are daily weigh-ins. The line is the 7-day average: that is the one to watch.</div>
      <button class="btn wide mt" data-act="weigh">Log today's weight</button></div>`;
    $('#view').innerHTML = h; drawChart(ws); return;
  }
  if (sub === 'week') { h += weekHtml(); }
  else if (g === 'hero') { h += heroHtml(sub); }
  else if (sub === 'lifts') { h += liftsHtml(); }
  else if (sub === 'sleep') {
    const sleeps = Object.keys(S.days).filter(d => S.days[d].sleep).sort().slice(-7).map(d => [d, S.days[d].sleep]);
    const sAvg = sleeps.length ? (sleeps.reduce((a, s) => a + s[1].h, 0) / sleeps.length).toFixed(1) : null;
    h += `<div class="box">${sleeps.length ? `<div class="dim">Average of the last ${sleeps.length} logged</div><div class="big-num">${sAvg} h</div><ul class="plain mt">${sleeps.reverse().map(([d, s]) => `<li><span class="grow">${nice(d)}</span><span>${s.bed} to ${s.wake} · ${s.h} h</span></li>`).join('')}</ul>` : '<div class="dim">No sleep logged yet.</div>'}
      <button class="btn wide mt" data-act="sleep">Log last night</button></div>`;
  } else if (sub === 'history') {
    if (!CAL) { const d = parse(T); CAL = [d.getFullYear(), d.getMonth()]; }
    const [cy, cm] = CAL, first = new Date(cy, cm, 1), nDays = new Date(cy, cm + 1, 0).getDate();
    let cells = DOW.map(d => `<div class="hd">${d[0]}</div>`).join('') + '<div class="x"></div>'.repeat(first.getDay());
    for (let i = 1; i <= nDays; i++) {
      const d = fmt(new Date(cy, cm, i));
      let sum = peek(d).sum;
      if (d === T) { const req = questsFor(T).filter(q => q.counts && !q.optional); sum = { d: req.filter(q => q.done).length, t: req.length }; }
      const p = sum && sum.t ? sum.d / sum.t : null;
      const cls = p == null ? '' : p >= 1 ? 'p4' : p >= .7 ? 'p3' : p >= .4 ? 'p2' : 'p1';
      cells += `<div class="${cls} ${d === T ? 'today' : ''}" data-act="goto" data-d="${d}">${i}</div>`;
    }
    h += `<div class="box"><div class="row"><button class="btn alt sm" data-act="calm" data-n="-1">◀</button><h3 class="grow center" style="margin:0">${MON[cm]} ${cy}</h3><button class="btn alt sm" data-act="calm" data-n="1">▶</button></div>
      <div class="cal mt">${cells}</div><div class="dim mt">Brighter means more of that day's quests were done. Tap a day to view it.</div></div>`;
  } else {
    h += `<div class="box"><div class="dim">Camera at chest height, same spot and lighting. Every two weeks.</div>
      <div id="photos" class="photos mt"></div>
      <div class="row wrap mt"><label class="btn" style="margin:0">+ Add photo<input type="file" accept="image/*" id="photoIn" hidden></label>
      <button class="btn alt" data-act="compare">Compare 2</button><button class="btn red" data-act="delphoto">Delete</button></div></div>`;
  }
  $('#view').innerHTML = h;
  if (sub === 'photos') loadPhotos();
}

function heroHtml(sub) {
  const L = levelInfo(S.xp);
  let h = '';
  if (sub === 'shop') {
    h += `<div class="box"><div class="big-num">🪙 ${S.gold} gold</div><div class="dim">Earn gold from quests. Spend it on rewards you set for yourself.</div>
      <ul class="plain mt">${S.rewards.map(r => `<li><span class="grow">${esc(r.name)}</span><button class="btn gold sm" data-act="buy" data-id="${r.id}" ${S.gold < r.cost ? 'disabled' : ''}>🪙 ${r.cost}</button><button class="btn red sm" data-act="delreward" data-id="${r.id}">X</button></li>`).join('') || '<li class="dim">No rewards yet.</li>'}</ul></div>
      <div class="box"><h3>Add a reward</h3><div class="row"><input id="rwName" placeholder="Reward you want" class="grow"><input id="rwCost" type="number" placeholder="Gold" style="width:90px"></div><button class="btn wide mt" data-act="addreward">Add reward</button></div>`;
  } else if (sub === 'bosses') {
    const cur = PLAN.weekOf(today());
    h += `<div class="dim" style="margin:0 4px 10px">Each week's boss loses 1 HP for every training quest you finish that week.</div>` + PLAN.weeks.map(w => {
      const b = bossState(w);
      return `<div class="box boss ${b.dead ? 'dead' : ''} ${cur && cur.n === w.n ? 'cur' : ''}"><div class="ico">${w.icon}</div><div class="grow"><div>${esc(w.boss)} ${b.dead ? '☠' : ''}</div>
        <div class="dim">Week ${w.n} · ${nice(w.from).slice(5)} to ${nice(w.to).slice(5)}</div>${bar('hp', b.total - b.dmg, b.total, `${b.total - b.dmg}/${b.total} HP`)}</div></div>`;
    }).join('');
  } else {
    h += `<div class="box hero"><img class="avatar t${tierOf(L.lv)}" src="icon_areku.png" alt="" width="112" height="112">
      <div class="grow"><div class="title">LV ${L.lv}<br>${esc(titleOf(L.lv))}</div><div class="dim">Next title: ${esc((TITLES.find(t => t[0] > L.lv) || ['', 'max'])[1])}</div></div></div>
      <div class="box"><ul class="plain"><li><span class="grow">Total XP</span><span>${S.xp}</span></li><li><span class="grow">Gold</span><span>🪙 ${S.gold}</span></li>
      <li><span class="grow">Quests done</span><span>${S.count}</span></li><li><span class="grow">Streak</span><span>🔥 ${S.streak} days</span></li><li><span class="grow">Best streak</span><span>${S.best} days</span></li></ul></div>`;
  }
  return h;
}

// Sunday check-in: one plan week summed up, with a call on whether to change calories
function weekStats(w) {
  const T = today(), ds = [];
  for (let d = w.from; d <= w.to && d <= T; d = addDays(d, 1)) ds.push(d);
  const r = { ds, wts: [], logged: 0, pHit: 0, kHit: 0, kDays: 0, over: 0, water: 0, sleep: [], tDone: 0, tAll: 0, maint: 0 };
  for (const d of ds) {
    const dy = peek(d), t = targets(d), tot = totals(d);
    if (dy.weight != null) r.wts.push(dy.weight);
    if (dy.food.length || dy.foodOk) r.logged++;
    if (dy.foodOk || tot.p >= t.protein) r.pHit++;
    if (t.mode !== 'deficit') r.maint++;
    if (t.mode !== 'free') { r.kDays++; if (dy.foodOk || (dy.food.length && tot.kcal >= t.kcal - 300 && tot.kcal <= t.kcal + 100)) r.kHit++; if (tot.kcal > t.kcal + 100) r.over++; }
    if (dy.water >= t.water) r.water++;
    if (dy.sleep) r.sleep.push(dy.sleep.h);
    for (const it of trainItems(d)) { if (it.optional) continue; r.tAll++; if (dy.done[it.id]) r.tDone++; }
  }
  const mean = xs => xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null;
  r.wAvg = mean(r.wts); r.sAvg = mean(r.sleep);
  return r;
}
function weekHtml() {
  const cur = PLAN.weekOf(today());
  if (!cur) return '<div class="empty">The check-in covers the weeks of your plan.</div>';
  const ci = PLAN.weeks.indexOf(cur); if (WK == null || WK > ci) WK = ci;
  const w = PLAN.weeks[WK], r = weekStats(w), p = WK > 0 ? weekStats(PLAN.weeks[WK - 1]) : null, n = r.ds.length;
  const diff = r.wAvg != null && p && p.wAvg != null ? r.wAvg - p.wAvg : null;
  let call, adj = 0;
  if (r.wts.length < 3 || !p || p.wts.length < 3) call = 'Not enough weigh-ins to judge yet. You need 3 or more in this week and in the week before.';
  else if (r.maint > n / 2) call = 'Mostly maintenance days this week: a steady weight is the goal. No change.';
  else if (diff > -0.2) { call = r.logged >= 5 ? 'Losing slower than the plan (0.3 to 0.5 kg a week). Lower calories by 100.' : 'Losing slower than the plan, but food was logged on fewer than 5 days. Log every day next week before changing calories.'; if (r.logged >= 5) adj = -100; }
  else if (diff < -0.7) { call = 'Losing faster than the plan. That costs muscle and energy for labbing. Add 100 calories.'; adj = 100; }
  else call = 'On track: 0.3 to 0.5 kg a week is the target. Keep calories where they are.';
  const row = (l, v) => `<li><span class="grow">${l}</span><span>${v}</span></li>`;
  return `<div class="daynav"><button class="btn alt sm" data-act="wk" data-n="-1" ${WK <= 0 ? 'disabled' : ''}>◀</button>
    <div class="d">WEEK ${w.n}${WK === ci ? ' · SO FAR' : ''}<small>${nice(w.from).slice(5)} to ${nice(w.to).slice(5)}</small></div>
    <button class="btn alt sm" data-act="wk" data-n="1" ${WK >= ci ? 'disabled' : ''}>▶</button></div>
  <div class="box"><h3>Weight</h3><div class="row"><div class="grow center"><div class="dim">Week before</div><div class="big-num">${p && p.wAvg != null ? p.wAvg.toFixed(1) : '--'}</div></div>
    <div class="grow center"><div class="dim">This week</div><div class="big-num" style="color:var(--green2)">${r.wAvg != null ? r.wAvg.toFixed(1) : '--'}</div></div>
    <div class="grow center"><div class="dim">Change</div><div class="big-num" style="color:var(--gold)">${diff != null ? (diff > 0 ? '+' : '') + diff.toFixed(1) : '--'}</div></div></div>
    <div class="dim">Averages of your weigh-ins, in kg. ${r.wts.length} of ${n} days weighed.</div>
    <div class="note mt">${call}</div>${adj && WK === ci ? `<button class="btn wide" data-act="kcaladj" data-n="${adj}">Set calories to ${S.settings.kcal + adj}</button>` : ''}</div>
  <div class="box"><h3>Days hit, out of ${n}</h3><ul class="plain">${row('Training done', `${r.tDone} / ${r.tAll}`)}${row('Protein target', `${r.pHit} / ${n}`)}${row('Calories in range', `${r.kHit} / ${r.kDays}`)}${row('Over the calorie limit', r.over)}
    ${row('Water target', `${r.water} / ${n}`)}${row('Food logged', `${r.logged} / ${n}`)}${row('Average sleep', r.sAvg != null ? `${r.sAvg.toFixed(1)} h (${r.sleep.length} logged)` : '--')}</ul></div>`;
}

function renderSettings() {
  const st = S.settings, sub = SUB.settings;
  const field = (label, key, attrs = 'type="number"') => `<label>${label}</label><input ${attrs} data-set="${key}" value="${esc(st[key])}">`;
  let h = `<h2>Settings</h2>` + subnav([['targets', 'Targets'], ['alerts', 'Alerts'], ['cats', 'Categories'], ['backup', 'Backup']]);
  if (sub === 'targets') {
    h += `<div class="box"><h3>Food and water</h3>${field('Calories on a normal day', 'kcal')}${field('Extra calories on maintenance days', 'maintExtra')}${field('Protein (g)', 'protein')}${field('Water (ml)', 'water')}${field('Tumbler size (ml). 32 oz is 946', 'glass')}${field('Added sugar limit (g). Going over costs 10 HP', 'sugar')}</div>
      <div class="box"><h3>Weight</h3>${field('Start weight (kg)', 'startWeight', 'type="number" step="0.1"')}${field('Target weight (kg)', 'targetWeight', 'type="number" step="0.1"')}</div>
      <div class="box"><h3>Calendar</h3>${field('Battle date', 'battleDate', 'type="date"')}${field('New day starts at this hour (0-23)', 'dayStart')}
      <div class="dim mt">Your day rolls over at ${pad(st.dayStart)}:00, so late-night food and training still count for the same day.</div></div>`;
  } else if (sub === 'alerts') {
    h += `<div class="box"><h3>Sound</h3><div class="row"><span class="grow">Sound effects</span><input type="checkbox" data-set="sound" ${st.sound ? 'checked' : ''}></div>
      <div class="row mt"><span class="grow">Music</span><input type="checkbox" data-set="music" ${st.music ? 'checked' : ''}></div></div>
      <div class="box"><h3>Reminders</h3><div class="dim">These fire while the app is open. Allow notifications to also get a system alert.</div>
      ${st.reminders.map((r, i) => `<div class="row mt"><input type="time" value="${r.t}" data-rem="${i}" data-k="t" style="width:112px"><input value="${esc(r.m)}" data-rem="${i}" data-k="m" class="grow"><input type="checkbox" data-rem="${i}" data-k="on" ${r.on ? 'checked' : ''}><button class="btn red sm" data-act="delrem" data-i="${i}">X</button></div>`).join('')}
      <div class="row wrap mt"><button class="btn alt" data-act="addrem">+ Reminder</button><button class="btn alt" data-act="notif">Allow notifications</button></div></div>`;
  } else if (sub === 'cats') {
    h += `<div class="box"><div class="dim">Categories group your own quests. Body and Food are built in.</div>${S.cats.map((c, i) => `<div class="row mt"><input type="color" value="${c.color}" data-cat="${i}" data-k="color"><input value="${esc(c.name)}" data-cat="${i}" data-k="name" class="grow"><button class="btn red sm" data-act="delcat" data-i="${i}">X</button></div>`).join('')}
      <button class="btn alt wide mt" data-act="addcat">+ Category</button></div>`;
  } else {
    h += `<div class="box"><h3>Backup</h3><div class="dim">Your progress lives on this phone only. Export a backup file now and then.</div>
      <div class="row wrap mt"><button class="btn" data-act="export">Export backup</button><label class="btn alt" style="margin:0">Import backup<input type="file" accept="application/json,.json" id="importIn" hidden></label>
      ${INSTALL ? '<button class="btn gold" data-act="install">Install app</button>' : ''}</div></div>
      <div class="box"><h3>Safety copies</h3><div class="dim">The app keeps a copy of your data at the start of each day and before each update. Restoring replaces what is in the app now.</div>
      ${[['.snap1', 'Start of today'], ['.snap2', 'Start of yesterday'], ['.before-update', 'Before the last update']].filter(([k]) => localStorage.getItem(KEY + k)).map(([k, l]) => `<button class="btn alt wide mt" data-act="restoresnap" data-k="${k}">Restore: ${l}</button>`).join('') || '<div class="dim mt">No copies yet. The first one is made tomorrow.</div>'}</div>
      <div class="box"><h3>Danger zone</h3><button class="btn red" data-act="reset">Reset everything</button></div>`;
  }
  $('#view').innerHTML = h;
}

function render() {
  if (TAB === 'stats' || TAB === 'settings') V = today(); // only Quests and Food can edit a past day
  renderHud();
  document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('on', b.dataset.tab === TAB));
  const v = $('#view'), top = v.scrollTop;
  ({ quests: renderQuests, food: renderFood, stats: renderStats, settings: renderSettings })[TAB]();
  v.scrollTop = top;
}

function drawChart(ws) {
  const cv = $('#chart'); if (!cv) return;
  const r = window.devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight, c = cv.getContext('2d');
  cv.width = W * r; cv.height = H * r; c.scale(r, r); c.font = '16px VT323, monospace';
  if (!ws.length) { c.fillStyle = '#9fb0d8'; c.textAlign = 'center'; c.fillText('Log your first weigh-in to start the chart', W / 2, H / 2); return; }
  const st = S.settings, vals = [...ws.map(w => w[1]), st.targetWeight, st.startWeight];
  const lo = Math.min(...vals) - .5, hi = Math.max(...vals) + .5, d0 = ws[0][0], span = Math.max(7, diffDays(d0, ws[ws.length - 1][0]));
  const X = d => 34 + diffDays(d0, d) / span * (W - 46), Y = v => 10 + (hi - v) / (hi - lo) * (H - 30);
  c.fillStyle = '#9fb0d8'; c.textAlign = 'right';
  for (let v = Math.ceil(lo); v <= hi; v++) { c.fillText(v, 28, Y(v) + 5); c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(34, Y(v), W - 46, 1); c.fillStyle = '#9fb0d8'; }
  c.fillStyle = '#f6b94a'; for (let x = 34; x < W - 12; x += 10) c.fillRect(x, Y(st.targetWeight), 5, 2);
  c.strokeStyle = '#4fd1c5'; c.lineWidth = 3; c.beginPath();
  ws.forEach(([d], i) => { const a = avg7(ws, d); i ? c.lineTo(X(d), Y(a)) : c.moveTo(X(d), Y(a)); }); c.stroke();
  c.fillStyle = '#f3ead2'; ws.forEach(([d, v]) => c.fillRect(X(d) - 3, Y(v) - 3, 6, 6));
  c.fillStyle = '#9fb0d8'; c.textAlign = 'left'; c.fillText(nice(d0).slice(5), 34, H - 4);
  c.textAlign = 'right'; c.fillText(nice(ws[ws.length - 1][0]).slice(5), W - 8, H - 4);
}

/* ================= modals ================= */
function modal(title, body) {
  const m = $('#modal');
  m.innerHTML = `<div class="sheet"><button class="btn red sm x" data-act="close">X</button><h3>${esc(title)}</h3>${body}</div>`;
  m.hidden = false;
}
const closeModal = () => { $('#modal').hidden = true; $('#modal').innerHTML = ''; };

function openQuest(id) {
  const q = questsFor(V).find(x => x.id === id);
  if (!q) return;
  if (q.open === 'train') return trainModal(q);
  if (q.open === 'quest') return questModal(q.ref);
  if (V > today()) return toast('You cannot log a future day', true);
  if (q.open === 'weigh') return weighModal();
  if (q.open === 'sleep') return sleepModal();
  if (q.id === 'water') return waterModal();
  if (q.open === 'food') { TAB = 'food'; SUB.food = 'add'; render(); }
}
function weighModal() {
  const w = peek(ED()).weight;
  modal('Morning weigh-in', `<label>Weight in kg</label><input id="wIn" type="number" step="0.1" inputmode="decimal" value="${w ?? ''}" placeholder="63.4">
    <div class="dim mt">Weigh on waking, after the toilet, before food or water. Daily numbers jump around; the 7-day average is what counts.</div>
    <button class="btn mt" data-act="saveweigh">Save</button>`);
  setTimeout(() => $('#wIn')?.focus(), 50);
}
function sleepModal() {
  const s = peek(ED()).sleep || { bed: '02:30', wake: '10:30' };
  modal("Last night's sleep", `<label>Went to bed</label><input id="sBed" type="time" value="${s.bed}"><label>Woke up</label><input id="sWake" type="time" value="${s.wake}">
    <div class="dim mt">Goal: 7 or more hours, at about the same time each day.</div><button class="btn mt" data-act="savesleep">Save</button>`);
}
const blockHtml = ([name, how, items]) => `<div class="blk"><b>${esc(name)}${how ? `<small>${esc(how)}</small>` : ''}</b><ul class="dots">${items.map(i => `<li>${esc(i)}</li>`).join('')}</ul></div>`;
const intervals = (r, w, rs, label = 'Round') => { const seq = []; for (let i = 1; i <= r; i++) { seq.push({ l: `${label} ${i} of ${r}`, s: w, k: 'work' }); if (i < r) seq.push({ l: 'Rest: nose in, long breath out', s: rs, k: 'rest' }); } return seq; };
let TSEQ = null;
function trainModal(q) {
  const it = q.it, T = today(), src = S.overrides[V] || V;
  let h = '', title = it.title; TSEQ = null;
  if (it.note) h += `<div class="note">${esc(it.note)}</div>`;
  if (it.k === 'cond') {
    const s = PLAN.sessions[it.s]; title = `${it.s}: ${s.name}`;
    if (it.mode === 'short') h += `<div class="note">Short session: warm-up, activation, mobility, then 1 round of strength. No full stamina block.</div>`;
    if (it.mode === 'light') h += `<div class="note">Light session: warm-up, activation, mobility and stability only.</div>`;
    if (it.rounds) h += `<div class="note">Stability and strength: ${it.rounds} rounds instead of 3. Keep the weights the same.</div>`;
    if (s.main) h += `<div class="dim">Main move: ${esc(s.main)}</div>`;
    h += s.blocks.map(blockHtml).join('');
    h += `<details class="box"><summary>Which weight to use</summary><ul class="dots">${PLAN.WEIGHTS.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details><details class="box"><summary>How to level this up</summary><ul class="dots">${PLAN.LEVEL_UP.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>`;
    if (it.mode !== 'light' && (it.mode !== 'short' || it.timer)) {
      let line;
      if (s.amrap && !it.timer) { const n = PLAN.amrapSets(src); line = `${n} set${n > 1 ? 's' : ''} of 2 min${n > 1 ? ', 2 min rest between' : ''}`; TSEQ = intervals(n, 120, 120, 'AMRAP set'); }
      else { const [r, w, rs] = it.timer || PLAN.stamina(src); line = `${r} rounds: ${w} s work, ${rs} s rest`; TSEQ = intervals(r, w, rs); }
      h += blockHtml(['Stamina', line, [s.focus, 'Between rounds: in through the nose, long breath out through the mouth.']]);
    }
  } else if (it.k === 'sim') {
    const seq = PLAN.simSeq(it.n), rounds = seq.filter(p => p.k === 'work');
    h += `<div class="blk"><b>Format<small>${rounds.length} rounds of ${rounds[0].s} s</small></b><ul class="dots">${rounds.map(p => `<li>${esc(p.l)}</li>`).join('')}</ul></div><div class="dim">Rests between rounds stand in for your opponent's turn. Full battle intensity every round.</div>`;
    TSEQ = seq;
  } else if (it.timer) { TSEQ = intervals(...it.timer); }
  else if (it.k === 'run' && it.min) {
    const tm = S.settings.runMode === 'treadmill';
    h += `<div class="subnav"><button data-act="runmode" data-m="outside" data-id="${q.id}" class="${tm ? '' : 'on'}">Outside</button><button data-act="runmode" data-m="treadmill" data-id="${q.id}" class="${tm ? 'on' : ''}">Treadmill</button></div>`
      + blockHtml([tm ? 'Treadmill setup' : 'Outside setup', '', tm ? PLAN.RUN_TREADMILL : PLAN.RUN_OUTSIDE]);
    TSEQ = [{ l: tm ? 'Warm-up walk: 5 km/h' : 'Warm-up: brisk walk', s: 180, k: 'prep' }, { l: tm ? 'Easy run: start at 7 km/h, 1% incline' : 'Easy run: talking pace', s: it.min * 60, k: 'work' }, { l: 'Cool-down walk', s: 120, k: 'prep' }];
  }
  h += `<div class="row wrap mt">`;
  if (TSEQ) h += `<button class="btn gold" data-act="timer" data-title="${esc(title)}">▶ Start timer</button>`;
  if (V === T) h += `<button class="btn" data-act="toggle" data-id="${q.id}" data-close="1">${q.done ? 'Mark not done' : '✔ Complete quest'}</button>`;
  if (it.k === 'cond' && V <= T) h += `<button class="btn alt" data-act="wlog" data-s="${it.s}" data-d="${V}">${S.wlog[V] ? 'Edit weights log' : 'Log weights'}</button>`;
  if (V >= T) h += `<button class="btn alt" data-act="movemenu">Move day</button>`;
  h += `</div><div id="moveBox"></div>`;
  modal(title, h);
}
// Exercises worth logging: the stability and strength blocks, plus the AMRAP moves in S7
function liftList(s) {
  const ses = PLAN.sessions[s], out = [];
  ses.blocks.forEach(([name, , items]) => { if (name === 'Stability' || name === 'Strength') out.push(...items); });
  if (ses.amrap) out.push('DB Devil Press Cleans (AMRAP)', 'DB Push Press (AMRAP)');
  return out;
}
function lastLift(name, before) {
  for (const d of Object.keys(S.wlog).sort().reverse()) { if (d < before && S.wlog[d].w[name] != null) return [d, S.wlog[d].w[name]]; }
  return null;
}
function wlogModal(s, d) {
  const cur = S.wlog[d] || { w: {}, note: '' }, list = liftList(s);
  modal(`Weights log: ${s}`, `<div class="dim">Weight per hand in kg. Leave bodyweight moves blank. ${nice(d)}.</div>
    ${list.map((x, i) => { const last = lastLift(x, d); return `<div class="row mt"><span class="grow">${esc(x)}<br><span class="dim">${last ? `Last: ${last[1]} kg on ${nice(last[0]).slice(5)}` : 'No earlier log'}</span></span>
      <input id="w_${i}" type="number" inputmode="decimal" step="0.5" min="0" placeholder="kg" value="${cur.w[x] ?? ''}" style="width:86px"></div>`; }).join('')}
    <label>Notes: how it felt, reps left in the tank</label><textarea id="w_note" rows="2">${esc(cur.note || '')}</textarea>
    <button class="btn wide mt" data-act="savewlog" data-s="${s}" data-d="${d}">Save log</button>`);
}
function liftsHtml() {
  const ds = Object.keys(S.wlog).sort().reverse();
  if (!ds.length) return '<div class="empty">No weights logged yet. Open a conditioning workout and tap "Log weights".</div>';
  return ds.map(d => { const g = S.wlog[d], ws = Object.entries(g.w);
    return `<div class="box"><h3>${nice(d)} · ${esc(g.s)}: ${esc(PLAN.sessions[g.s]?.name || '')}</h3><ul class="plain">${ws.map(([n, kg]) => `<li><span class="grow">${esc(n)}</span><span>${kg} kg</span></li>`).join('') || '<li class="dim">No weights entered.</li>'}</ul>${g.note ? `<div class="note">${esc(g.note)}</div>` : ''}</div>`; }).join('');
}

function questModal(q, backlog) {
  const T = today(), e = q || { title: '', notes: '', cat: S.cats[0]?.id || 'life', diff: 'm', rep: '', date: T, deadline: '', subs: [], days: [], backlog: !!backlog };
  const type = e.backlog ? 'backlog' : e.rep || 'once', st = q ? subState(q, T) : [];
  let h = '';
  if (q && (q.subs || []).length) h += `<div class="box"><h3>Steps</h3>${q.subs.map((s, i) => `<div class="row" style="padding:4px 0"><input type="checkbox" data-substep="${i}" data-id="${q.id}" ${st[i] ? 'checked' : ''}><span class="grow">${esc(s)}</span></div>`).join('')}</div>`;
  h += `<label>Title</label><input id="qTitle" value="${esc(e.title)}" placeholder="Post battle recap reel">
    <label>Notes</label><input id="qNotes" value="${esc(e.notes)}">
    <div class="row"><div class="grow"><label>Category</label><select id="qCat">${S.cats.map(c => `<option value="${c.id}" ${c.id === e.cat ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></div>
    <div class="grow"><label>Difficulty</label><select id="qDiff">${Object.entries(DIFF).map(([k, [n, x]]) => `<option value="${k}" ${k === e.diff ? 'selected' : ''}>${n} (+${x} XP)</option>`).join('')}</select></div></div>
    <label>When</label><select id="qType" data-act-change="qtype">
      <option value="once" ${type === 'once' ? 'selected' : ''}>One time, on a date</option><option value="daily" ${type === 'daily' ? 'selected' : ''}>Every day</option>
      <option value="days" ${type === 'days' ? 'selected' : ''}>Chosen weekdays</option><option value="backlog" ${type === 'backlog' ? 'selected' : ''}>Backlog (no date)</option></select>
    <div id="qOnce"><div class="row"><div class="grow"><label>Do it on</label><input id="qDate" type="date" value="${e.date || T}"></div><div class="grow"><label>Deadline (optional)</label><input id="qDead" type="date" value="${e.deadline || ''}"></div></div>
      <div class="dim">Unfinished one-time quests carry over to the next day. Missing a deadline costs 5 HP.</div></div>
    <div id="qDays" class="row wrap mt">${DOW.map((d, i) => `<label class="row" style="margin:0"><input type="checkbox" value="${i}" ${(e.days || []).includes(i) ? 'checked' : ''}>${d}</label>`).join('')}</div>
    <div id="qRepNote" class="dim">Repeating quests count toward your perfect day. Missing one costs 5 HP.</div>
    <label>Steps (optional, one per line)</label><textarea id="qSubs" rows="3">${esc((e.subs || []).join('\n'))}</textarea>
    <div class="row wrap mt"><button class="btn" data-act="saveq" data-id="${q ? q.id : ''}">Save quest</button>${q ? `<button class="btn red" data-act="delq" data-id="${q.id}">Delete</button>` : ''}</div>`;
  modal(q ? 'Edit quest' : 'New quest', h);
  qTypeUi();
}
function qTypeUi() {
  const t = $('#qType')?.value; if (!t) return;
  $('#qOnce').hidden = t !== 'once'; $('#qDays').hidden = t !== 'days'; $('#qRepNote').hidden = !(t === 'daily' || t === 'days');
  $('#qDays').style.display = t === 'days' ? 'flex' : 'none';
}
function reportModal() {
  if (!S.report) return;
  modal('While you were away', `<ul class="dots">${S.report.map(r => `<li>${esc(r)}</li>`).join('')}</ul><div class="mt">HP ${S.hp}/${MAXHP} · Streak ${S.streak}</div><button class="btn mt" data-act="close">Start today's quests</button>`);
  if (S.report.some(r => r.includes('-'))) sfx('hurt');
  S.report = null; save();
}

/* ================= timer ================= */
let TM = null, WAKE = null;
function startTimer(title, seq) {
  seq = [{ l: 'Get ready', s: 10, k: 'prep' }, ...seq.filter(p => p.s > 0)];
  TM = { title, seq, i: 0, end: Date.now() + seq[0].s * 1000, paused: null, beep: '' };
  $('#timer').innerHTML = `<div class="dim">${esc(title)}</div><div class="lbl" id="tLbl"></div><div class="clock" id="tClock"></div><div class="cnt" id="tCnt"></div><div class="next" id="tNext"></div>
    <div class="row wrap" style="justify-content:center"><button class="btn" data-act="tpause" id="tPause">Pause</button><button class="btn alt" data-act="tskip">Skip</button><button class="btn red" data-act="tstop">Stop</button></div>`;
  $('#timer').hidden = false;
  try { navigator.wakeLock?.request('screen').then(w => { WAKE = w; }).catch(() => {}); } catch (e) { /* no wake lock */ }
  sfx('tick', true); tick(); TM.iv = setInterval(tick, 200);
}
function tick() {
  if (!TM || TM.paused != null) return;
  let left = Math.ceil((TM.end - Date.now()) / 1000);
  if (left <= 0) {
    TM.i++;
    if (TM.i >= TM.seq.length) { stopTimer(); sfx('level', true); toast('TIMER DONE!'); burst(30); return; }
    TM.end = Date.now() + TM.seq[TM.i].s * 1000; left = TM.seq[TM.i].s;
    sfx(TM.seq[TM.i].k === 'work' ? 'go' : 'stop', true);
  } else if (left <= 3 && TM.beep !== TM.i + ':' + left) { TM.beep = TM.i + ':' + left; sfx('tick', true); }
  const p = TM.seq[TM.i], works = TM.seq.filter(x => x.k === 'work'), wi = TM.seq.slice(0, TM.i + 1).filter(x => x.k === 'work').length, nx = TM.seq[TM.i + 1];
  $('#timer').className = p.k;
  $('#tLbl').textContent = p.l.toUpperCase();
  $('#tClock').textContent = `${Math.floor(left / 60)}:${pad(left % 60)}`;
  $('#tCnt').textContent = `Round ${Math.max(1, wi)} of ${works.length}`;
  $('#tNext').textContent = nx ? `Next: ${nx.l} (${nx.s >= 60 ? Math.floor(nx.s / 60) + ':' + pad(nx.s % 60) : nx.s + ' s'})` : 'Last one!';
}
function stopTimer() {
  if (!TM) return;
  clearInterval(TM.iv); TM = null; $('#timer').hidden = true; $('#timer').className = '';
  try { WAKE?.release(); } catch (e) { /* ignore */ } WAKE = null;
}

/* ================= photos (IndexedDB) ================= */
function idb() {
  return new Promise((res, rej) => {
    const r = indexedDB.open('dailyquests', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('photos', { keyPath: 'id' });
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
}
const pStore = async mode => (await idb()).transaction('photos', mode).objectStore('photos');
const pReq = r => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const photoAll = async () => (await pReq((await pStore('readonly')).getAll())).sort((a, b) => a.date < b.date ? -1 : 1);
const photoPut = async p => pReq((await pStore('readwrite')).put(p));
const photoDel = async id => pReq((await pStore('readwrite')).delete(id));
async function loadPhotos() {
  const box = $('#photos'); if (!box) return;
  try {
    const ps = await photoAll();
    if (!$('#photos')) return;
    $('#photos').innerHTML = ps.map(p => `<figure class="${PSEL.includes(p.id) ? 'sel' : ''}" data-act="selphoto" data-id="${p.id}"><img src="${p.data}" alt="Progress photo ${p.date}"><figcaption>${nice(p.date).slice(5)}</figcaption></figure>`).join('') || '<div class="dim" style="grid-column:1/-1">No photos yet.</div>';
  } catch (e) { box.innerHTML = '<div class="dim" style="grid-column:1/-1">Photos are not available in this browser.</div>'; }
}
function addPhoto(file) {
  const img = new Image(), url = URL.createObjectURL(file);
  img.onload = async () => {
    const k = Math.min(1, 1080 / Math.max(img.width, img.height)), cv = document.createElement('canvas');
    cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
    cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); URL.revokeObjectURL(url);
    await photoPut({ id: uid(), date: today(), data: cv.toDataURL('image/jpeg', .8) });
    toast('PHOTO SAVED'); loadPhotos();
  };
  img.src = url;
}

/* ================= backup ================= */
async function exportBackup() {
  let photos = [];
  try { photos = await photoAll(); } catch (e) { /* none */ }
  const blob = new Blob([JSON.stringify({ app: 'DailyQuests', exported: new Date().toISOString(), state: S, photos })], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = `dailyquests-backup-${today()}.json`; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  toast('BACKUP EXPORTED');
}
function importBackup(file) {
  const fr = new FileReader();
  fr.onload = async () => {
    try {
      const data = JSON.parse(fr.result);
      if (data.app !== 'DailyQuests' || !data.state) throw new Error('Not a DailyQuests backup');
      if (!confirm('Replace everything on this phone with the backup?')) return;
      S = migrate(data.state); save();
      for (const p of data.photos || []) await photoPut(p);
      V = today(); toast('BACKUP RESTORED'); render();
    } catch (e) { toast('That file is not a valid backup', true); }
  };
  fr.readAsText(file);
}

/* ================= actions ================= */
let INSTALL = null;
const ACT = {
  close: closeModal,
  sub(el) { SUB[TAB] = el.dataset.id; render(); $('#view').scrollTop = 0; },
  settings() { TAB = 'settings'; render(); $('#view').scrollTop = 0; },
  tobosses() { TAB = 'stats'; SUB.stats = 'hero'; SUB2.hero = 'bosses'; render(); $('#view').scrollTop = 0; },
  tocheckin() { TAB = 'stats'; SUB.stats = 'week'; SUB2.week = 'week'; WK = null; render(); $('#view').scrollTop = 0; },
  sub2(el) { SUB2[SUB.stats] = el.dataset.id; render(); $('#view').scrollTop = 0; },
  wk(el) { WK += +el.dataset.n; render(); },
  kcaladj(el) { const v = S.settings.kcal + +el.dataset.n; if (!confirm(`Change your daily calorie target to ${v}?`)) return; S.settings.kcal = v; toast(`CALORIES SET TO ${v}`); afterChange(); },
  toggle(el) { if (el.dataset.close) closeModal(); toggle(el.dataset.id); },
  open(el) { openQuest(el.dataset.id); },
  day(el) { const n = +el.dataset.n; V = n ? addDays(V, n) : today(); render(); $('#view').scrollTop = 0; },
  goto(el) { V = el.dataset.d; TAB = 'quests'; SUB.quests = 'today'; render(); $('#view').scrollTop = 0; },
  calm(el) { const d = new Date(CAL[0], CAL[1] + +el.dataset.n, 1); CAL = [d.getFullYear(), d.getMonth()]; render(); },
  weigh() { V > today() ? toast('You cannot log a future day', true) : weighModal(); },
  sleep: sleepModal,
  saveweigh() {
    const w = num($('#wIn').value, NaN);
    if (!(w > 25 && w < 250)) return toast('Enter your weight in kg', true);
    day(ED()).weight = Math.round(w * 10) / 10; closeModal(); afterChange();
  },
  savesleep() {
    const bed = $('#sBed').value, wake = $('#sWake').value;
    if (!bed || !wake) return toast('Enter both times', true);
    const m = t => +t.slice(0, 2) * 60 + +t.slice(3);
    let h = (m(wake) - m(bed)) / 60; if (h <= 0) h += 24;
    day(ED()).sleep = { bed, wake, h: Math.round(h * 10) / 10 }; closeModal(); afterChange();
  },
  water(el) { const dy = day(ED()); dy.water = Math.max(0, Math.round(dy.water + +el.dataset.n * S.settings.glass)); if (+el.dataset.n > 0) sfx('coin'); afterChange(); if (el.dataset.m) waterModal(); },
  eat(el) { foodModal(el.dataset.id); },
  serv(el) { $('#fServ').value = el.dataset.n; foodNums(el.dataset.id); },
  addfood(el) {
    const f = S.foods.find(x => x.id === el.dataset.id); if (!f) return;
    const [n, k2] = foodFactor(f); if (!(n > 0)) return toast(f.g ? 'Enter the grams' : 'Enter how many servings', true);
    const e = { name: f.g ? `${f.name}, ${n} g` : n === 1 ? f.name : `${f.name} x${n}` };
    NUT.forEach(([k]) => { e[k] = Math.round((f[k] || 0) * k2 * 10) / 10; });
    day(ED()).food.push(e); closeModal(); sfx('coin'); toast(`+ ${e.name}`); afterChange();
  },
  clearfood() { if (!confirm("Clear everything in this day's food log?")) return; day(ED()).food = []; afterChange(); },
  savefooddef(el) {
    const f = S.foods.find(x => x.id === el.dataset.id); if (!f) return;
    f.name = $('#e_name').value.trim() || f.name;
    NUT.forEach(([k]) => { f[k] = Math.max(0, num($('#e_' + k).value)); });
    save(); closeModal(); toast('FOOD UPDATED'); render();
  },
  delfood(el) { if (!confirm('Delete this food from your list?')) return; S.foods = S.foods.filter(f => f.id !== el.dataset.id); save(); closeModal(); render(); },
  uneat(el) { day(ED()).food.splice(+el.dataset.i, 1); afterChange(); },
  customfood() {
    modal('New food', `<label>Name</label><input id="fName" placeholder="200 g chicken adobo">
      <div class="box mt"><h3>Look it up</h3>
        <button class="btn wide" data-act="gsearch">1. Search Google</button>
        <div class="dim mt">Copy Google's answer, come back here, then:</div>
        <button class="btn alt wide mt" data-act="pastenut">2. Paste and fill the numbers</button>
        <details class="mt"><summary>Paste did not work? Paste the text here</summary><textarea id="fText" rows="3" placeholder="Paste the nutrition text"></textarea><button class="btn alt sm mt" data-act="parsenut">Fill from this text</button></details></div>
      <div class="row mt"><input type="checkbox" id="fGram"><span>These numbers are per 100 g (I will weigh this food)</span></div>
      <div class="row"><div class="grow"><label>Calories</label><input id="n_kcal" type="number" inputmode="decimal"></div><div class="grow"><label>Protein (g)</label><input id="n_p" type="number" inputmode="decimal"></div></div>
      <div class="row"><div class="grow"><label>Carbs (g)</label><input id="n_c" type="number" inputmode="decimal"></div><div class="grow"><label>Fat (g)</label><input id="n_f" type="number" inputmode="decimal"></div></div>
      <div class="row"><div class="grow"><label>Added sugar (g)</label><input id="n_s" type="number" inputmode="decimal"></div><div class="grow"><label>Sodium (mg)</label><input id="n_na" type="number" inputmode="decimal"></div></div>
      <div class="dim mt">Check the numbers before saving. Left unticked, they count as the amount you searched and it is added to today.</div>
      <button class="btn wide mt" data-act="savefood">Save food</button>`);
  },
  gsearch() {
    const n = $('#fName').value.trim(); if (!n) return toast('Type the food name first', true);
    window.open('https://www.google.com/search?q=' + encodeURIComponent(n + ' nutrition facts: calories, protein, carbs, fat, sugar, sodium'), '_blank', 'noopener');
  },
  async pastenut() {
    let t = '';
    try { t = await navigator.clipboard.readText(); } catch (e) { /* blocked: fall back to the text box */ }
    if (!t.trim()) { const d = $('#modal details'); if (d) d.open = true; return toast('Could not read the clipboard. Paste the text in the box', true); }
    $('#fText').value = t; ACT.parsenut();
  },
  parsenut() {
    const r = parseNut($('#fText').value), keys = Object.keys(r.v);
    if (!keys.length) return toast('No nutrition numbers found in that text', true);
    keys.forEach(k => { $('#n_' + k).value = r.v[k]; });
    const per100 = r.per100 && !/[0-9]/.test($('#fName').value); // an amount in the name means the numbers are for that amount
    if (per100) $('#fGram').checked = true;
    sfx('coin'); toast(`FILLED ${keys.length} OF 6 NUMBERS${per100 ? ' · PER 100 G' : ''}`);
  },
  savefood() {
    const e = { name: $('#fName').value.trim() || 'Food' }, gram = $('#fGram').checked;
    NUT.forEach(([k]) => { e[k] = Math.max(0, num($('#n_' + k).value)); });
    if (!e.kcal && !e.p) return toast('Enter calories or protein', true);
    const f = { id: uid(), ...e }; if (gram) f.g = true;
    S.foods.push(f); save(); sfx('coin');
    if (gram) { render(); return foodModal(f.id); } // ask for the grams next
    day(ED()).food.push({ ...e }); closeModal(); afterChange();
  },
  newq(el) { questModal(null, el.dataset.backlog); },
  editq(el) { const q = S.quests.find(x => x.id === el.dataset.id); if (q) questModal(q); },
  pull(el) { const q = S.quests.find(x => x.id === el.dataset.id); if (!q) return; q.backlog = false; q.rep = ''; q.date = today(); toast('PULLED INTO TODAY'); afterChange(); },
  saveq(el) {
    const title = $('#qTitle').value.trim(); if (!title) return toast('Give the quest a title', true);
    const type = $('#qType').value, T = today();
    let q = S.quests.find(x => x.id === el.dataset.id);
    if (!q) { q = { id: uid(), created: T, doneOn: null }; S.quests.push(q); }
    Object.assign(q, {
      title, notes: $('#qNotes').value.trim(), cat: $('#qCat').value, diff: $('#qDiff').value,
      backlog: type === 'backlog', rep: type === 'daily' || type === 'days' ? type : '',
      date: $('#qDate').value || T, deadline: type === 'once' ? $('#qDead').value : '',
      days: [...document.querySelectorAll('#qDays input:checked')].map(i => +i.value),
      subs: $('#qSubs').value.split('\n').map(s => s.trim()).filter(Boolean),
    });
    if (q.deadline && q.deadline >= T) q.pen = false;
    closeModal(); afterChange();
  },
  delq(el) { if (!confirm('Delete this quest?')) return; S.quests = S.quests.filter(x => x.id !== el.dataset.id); closeModal(); afterChange(); },
  timer(el) { if (TSEQ) { closeModal(); startTimer(el.dataset.title, TSEQ); } },
  tpause() { if (!TM) return; if (TM.paused == null) { TM.paused = TM.end - Date.now(); $('#tPause').textContent = 'Resume'; } else { TM.end = Date.now() + TM.paused; TM.paused = null; $('#tPause').textContent = 'Pause'; } },
  tskip() { if (TM) { TM.paused = null; $('#tPause').textContent = 'Pause'; TM.end = Date.now(); tick(); } },
  tstop() { stopTimer(); },
  runmode(el) { S.settings.runMode = el.dataset.m; save(); openQuest(el.dataset.id); },
  wlog(el) { wlogModal(el.dataset.s, el.dataset.d); },
  savewlog(el) {
    const { s, d } = el.dataset, w = {};
    liftList(s).forEach((x, i) => { const v = $('#w_' + i).value; if (v !== '' && num(v, -1) >= 0) w[x] = num(v); });
    S.wlog[d] = { s, w, note: $('#w_note').value.trim() }; save(); closeModal(); sfx('coin'); toast('WEIGHTS LOGGED'); render();
  },
  warn(el) {
    const L = limitState(today())[el.dataset.k]; if (!L) return;
    modal('Daily limit exceeded', `<div class="note">You are over your daily ${L.name} limit: <b>${L.now} ${L.unit}</b> against a limit of <b>${L.max} ${L.unit}</b>.</div>
      <div>This cost you 10 HP today.</div><div class="dim mt">${el.dataset.k === 'kcal' ? 'Your calorie quest only counts when you land between 300 under and 100 over your target.' : 'Sugary drinks are the usual cause. Swap the next one for water or a zero-sugar drink.'} Logged something by mistake? Delete it under "Eaten today" and the HP comes back.</div>
      <button class="btn wide mt" data-act="close">Got it</button>`);
  },
  restoresnap(el) {
    const raw = localStorage.getItem(KEY + el.dataset.k); if (!raw) return;
    if (!confirm('Replace the data in the app now with this copy?')) return;
    localStorage.setItem(KEY, raw); location.reload();
  },
  movemenu() {
    const T = today(); let opts = '';
    for (let i = 0; i <= 7; i++) { const d = addDays(T, i); if (d !== V) opts += `<option value="${d}">${nice(d)}: ${esc(trainItems(d).map(x => x.title).join(' + ') || 'nothing planned')}</option>`; }
    $('#moveBox').innerHTML = `<div class="box mt"><label>Swap this day's training with</label><select id="moveTo">${opts}</select><div class="dim mt">The two days trade their training quests. Keep one full rest day a week, and no hard leg day the night before a battle.</div><button class="btn mt" data-act="move">Swap days</button></div>`;
  },
  move() {
    const B = $('#moveTo').value, a = S.overrides[V] || V, b = S.overrides[B] || B;
    S.overrides[V] = b; S.overrides[B] = a; closeModal(); toast('DAYS SWAPPED'); afterChange();
  },
  buy(el) {
    const r = S.rewards.find(x => x.id === el.dataset.id); if (!r || S.gold < r.cost) return;
    if (!confirm(`Spend ${r.cost} gold on "${r.name}"?`)) return;
    S.gold -= r.cost; S.bought.push({ name: r.name, cost: r.cost, date: today() }); sfx('coin'); burst(20); toast('REWARD CLAIMED! ENJOY IT'); save(); render();
  },
  addreward() { const name = $('#rwName').value.trim(), cost = Math.round(num($('#rwCost').value)); if (!name || cost <= 0) return toast('Enter a reward and its gold cost', true); S.rewards.push({ id: uid(), name, cost }); save(); render(); },
  delreward(el) { S.rewards = S.rewards.filter(r => r.id !== el.dataset.id); save(); render(); },
  addrem() { S.settings.reminders.push({ t: '18:00', m: 'Reminder', on: true }); save(); render(); },
  delrem(el) { S.settings.reminders.splice(+el.dataset.i, 1); save(); render(); },
  notif() { if (!('Notification' in window)) return toast('Not supported in this browser', true); Notification.requestPermission().then(p => toast(p === 'granted' ? 'NOTIFICATIONS ON' : 'Notifications are blocked', p !== 'granted')); },
  addcat() { S.cats.push({ id: uid(), name: 'New category', color: '#7c6cff' }); save(); render(); },
  delcat(el) { if (S.cats.length <= 1) return toast('Keep at least one category', true); S.cats.splice(+el.dataset.i, 1); save(); render(); },
  export: exportBackup,
  reset() { if (!confirm('Erase all progress, quests and settings on this phone?')) return; if (!confirm('This cannot be undone. Erase everything?')) return; localStorage.removeItem(KEY); S = fresh(); rollover(); V = today(); render(); },
  install() { INSTALL?.prompt(); INSTALL = null; },
  selphoto(el) { const id = el.dataset.id; PSEL = PSEL.includes(id) ? PSEL.filter(x => x !== id) : [...PSEL, id].slice(-2); loadPhotos(); },
  async compare() {
    if (PSEL.length !== 2) return toast('Tap two photos first', true);
    const ps = (await photoAll()).filter(p => PSEL.includes(p.id));
    modal('Compare', `<div class="compare">${ps.map(p => `<div><img src="${p.data}" alt=""><div class="center">${nice(p.date)}</div></div>`).join('')}</div>`);
  },
  async delphoto() { if (!PSEL.length) return toast('Tap a photo first', true); if (!confirm('Delete the selected photo(s)?')) return; for (const id of PSEL) await photoDel(id); PSEL = []; loadPhotos(); },
};

document.addEventListener('click', e => {
  const tab = e.target.closest('#nav button');
  if (tab) { const was = TAB; TAB = tab.dataset.tab; if (TAB === 'quests' && was === 'quests') V = today(); render(); $('#view').scrollTop = 0; return; }
  if (e.target.id === 'modal') return closeModal();
  const el = e.target.closest('[data-act]');
  if (el && ACT[el.dataset.act]) ACT[el.dataset.act](el);
});
document.addEventListener('contextmenu', e => { const w = e.target.closest('.warnico'); if (w) { e.preventDefault(); ACT.warn(w); } });
document.addEventListener('change', e => {
  const el = e.target, st = S.settings;
  if (el.id === 'qType') return qTypeUi();
  if (el.id === 'fServ') return foodNums(el.dataset.id);
  if (el.id === 'photoIn' && el.files[0]) return addPhoto(el.files[0]);
  if (el.id === 'importIn' && el.files[0]) return importBackup(el.files[0]);
  if (el.dataset.substep != null) {
    const q = S.quests.find(x => x.id === el.dataset.id); if (!q) return;
    const rep = q.rep === 'daily' || q.rep === 'days', dy = day(ED());
    const arr = rep ? ((dy.subs = dy.subs || {})[q.id] = dy.subs[q.id] || []) : (q.subsDone = q.subsDone || []);
    arr[+el.dataset.substep] = el.checked; sfx('tick'); save(); if (TAB === 'quests') renderQuests(); return;
  }
  if (el.dataset.set) {
    const k = el.dataset.set;
    if (el.type === 'checkbox') { st[k] = el.checked; if (k === 'music') music(el.checked); }
    else if (el.type === 'date') { if (el.value) st[k] = el.value; }
    else { let v = num(el.value, st[k]); if (k === 'dayStart') v = Math.min(23, Math.max(0, Math.round(v))); if (v < 0) v = 0; st[k] = v; }
    return afterChange();
  }
  if (el.dataset.rem != null) { const r = st.reminders[+el.dataset.rem]; r[el.dataset.k] = el.type === 'checkbox' ? el.checked : el.value; return save(); }
  if (el.dataset.cat != null) { S.cats[+el.dataset.cat][el.dataset.k] = el.value; return save(); }
});

/* ================= reminders, clock, boot ================= */
const FIRED = {};
function minuteTick() {
  const before = S.lastDay; rollover();
  if (S.lastDay !== before) { render(); reportModal(); }
  const n = new Date(), hm = `${pad(n.getHours())}:${pad(n.getMinutes())}`, stamp = fmt(n) + hm;
  S.settings.reminders.forEach((r, i) => {
    if (!r.on || r.t !== hm || FIRED[i] === stamp) return;
    FIRED[i] = stamp; toast(r.m.toUpperCase()); sfx('go');
    try { if ('Notification' in window && Notification.permission === 'granted') new Notification('DailyQuests', { body: r.m, icon: 'icon-192.png' }); } catch (e) { /* ignore */ }
  });
}
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); INSTALL = e; if (TAB === 'settings') render(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) minuteTick(); });
document.addEventListener('pointerdown', () => { if (S.settings.music && !MUS) music(true); }, { once: true });
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});

rollover(); V = today(); syncAuto(); save(); render(); reportModal();
setInterval(minuteTick, 20000);
