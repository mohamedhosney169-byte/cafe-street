(function () {
'use strict';
var $ = function (s) { return document.querySelector(s); };
var DRINKS = [
{ id: 'qahwa', name: 'قهوة', emoji: '☕', price: 10 },
{ id: 'shai', name: 'شاي', emoji: '🍵', price: 7 },
{ id: 'capp', name: 'كابتشينو', emoji: '🥤', price: 16 },
{ id: 'asir', name: 'عصير', emoji: '🧃', price: 12 },
{ id: 'crois', name: 'كرواسون', emoji: '🥐', price: 14 }
];
var NAMES = ['أحمد', 'سلمى', 'محمود', 'نورا', 'ياسين', 'هالة', 'عمر', 'مريم', 'كريم', 'دنيا', 'طارق', 'سارة', 'حسن', 'ملك'];
var FACES = ['🧑', '👩', '👨', '🧕', '👨‍🦱', '👩‍🦰', '👴', '🧔', '👧', '🧑‍🎓', '👨‍💼', '👩‍🏫'];
var WALKERS = ['🚶', '🚶‍♀️', '🧍', '🧍‍♂️', '🚶‍♂️', '🧍‍♀️', '🐈', '🚲'];
var SAVE = 'coffee-street-v1';
var state = {
coins: 0, level: 1, served: 0, best: 0, points: 0, stage: 1,
cap: 2, brewMs: 1500, tipMul: 1, spawnMs: 3600,
customers: [], cup: null, brewing: null,
nextSpawn: 1400, sound: true, buildings: 6, up: {}
};
var UPGRADES = [
{ id: 'machine', ic: '⚙️', t: 'ماكينة أحسن', d: 'التحضير أسرع 25%', max: 3, cost: function (l) { return 60 + l * 55; }, apply: function () { state.brewMs = Math.max(450, state.brewMs * 0.75); } },
{ id: 'seats', ic: '🪑', t: 'كرسي زيادة', d: 'زبون زيادة في نفس الوقت', max: 3, cost: function (l) { return 80 + l * 70; }, apply: function () { state.cap += 1; } },
{ id: 'decor', ic: '🪴', t: 'ديكور وورد', d: 'بقشيش أعلى 50%', max: 3, cost: function (l) { return 70 + l * 60; }, apply: function () { state.tipMul += 0.5; } },
{ id: 'street', ic: '🏙️', t: 'شارع أكبر', d: 'زباين تيجي أسرع + عمارة جديدة', max: 3, cost: function (l) { return 130 + l * 110; }, apply: function () { state.spawnMs = Math.max(1500, state.spawnMs * 0.78); addBuilding(); } }
];
function save() {
try {
localStorage.setItem(SAVE, JSON.stringify({
coins: state.coins, level: state.level, served: state.served, best: state.best,
points: state.points, stage: state.stage,
cap: state.cap, brewMs: state.brewMs, tipMul: state.tipMul, spawnMs: state.spawnMs,
up: state.up, buildings: state.buildings, sound: state.sound,
player: state.player || null, vol: state.vol || null, lang: state.lang || 'ar',
day: state.day, dayMin: state.dayMin, walkouts: state.walkouts,
dayServed: state.dayServed, dayEarned: state.dayEarned, missions: state.missions || null
}));
} catch (e) {}
}
function load() {
try {
var d = JSON.parse(localStorage.getItem(SAVE) || 'null');
if (d && typeof d.coins === 'number') {
state.coins = d.coins; state.level = d.level || 1; state.served = d.served || 0;
state.best = d.best || 0; state.cap = d.cap || 2; state.brewMs = d.brewMs || 1500;
state.points = d.points || 0; state.stage = d.stage || 1;
state.tipMul = d.tipMul || 1; state.spawnMs = d.spawnMs || 3600;
state.up = d.up || {}; state.buildings = d.buildings || 6;
state.sound = d.sound !== false;
if (d.player) state.player = d.player;
if (d.vol) state.vol = d.vol;
if (typeof d.lang === 'string') state.lang = d.lang;
if (typeof d.day === 'number') state.day = d.day;
if (typeof d.dayMin === 'number') state.dayMin = d.dayMin;
if (typeof d.walkouts === 'number') state.walkouts = d.walkouts;
if (typeof d.dayServed === 'number') state.dayServed = d.dayServed;
if (typeof d.dayEarned === 'number') state.dayEarned = d.dayEarned;
if (d.missions) state.missions = d.missions;
}
} catch (e) {}
}
var AC = null;
function beep(freq, dur, type) {
if (!state.sound) return;
try {
if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
var o = AC.createOscillator(), g = AC.createGain();
o.type = type || 'sine'; o.frequency.value = freq;
g.gain.value = 0.05; o.connect(g); g.connect(AC.destination);
o.start(); g.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + (dur || 0.12));
o.stop(AC.currentTime + (dur || 0.12));
} catch (e) {}
}
function addBuilding() {
state.buildings = Math.min(14, state.buildings + 1);
paintBuildings();
}
function paintBuildings() {
var box = $('#buildings');
if (box.children.length >= state.buildings) return;
while (box.children.length < state.buildings) {
var h = 30 + Math.round(Math.random() * 40);
var d = document.createElement('div');
d.className = 'bld';
d.style.height = h + 'px';
d.style.background = ['#3a2d22', '#43332a', '#2f2620', '#4a3a2c'][Math.floor(Math.random() * 4)];
d.innerHTML = '<i></i>';
box.appendChild(d);
}
}
function paintStreet() {
var st = $('#street');
if (!st.querySelector('.lamp')) {
var l1 = document.createElement('div'); l1.className = 'lamp'; l1.style.right = '14%'; st.appendChild(l1);
var l2 = document.createElement('div'); l2.className = 'lamp'; l2.style.right = '84%'; st.appendChild(l2);
}
var want = Math.min(4, state.cap);
var have = st.querySelectorAll('.table').length;
if (have !== want) {
Array.prototype.forEach.call(st.querySelectorAll('.table'), function (n) { n.remove(); });
for (var i = 0; i < want; i++) {
var tb = document.createElement('div');
tb.className = 'table';
tb.textContent = '🪑';
tb.style.left = (16 + i * 17) + '%';
st.appendChild(tb);
}
}
if (!st.querySelector('.car')) {
var c = document.createElement('div');
c.className = 'car'; c.textContent = '🚗';
c.style.left = '-24px'; c.style.setProperty('--far', '420px');
c.style.animationDuration = '14s';
st.appendChild(c);
}
}
function paintWalkers() {
var box = $('#walkers');
box.innerHTML = '';
for (var i = 0; i < 6; i++) {
var w = document.createElement('div');
w.className = 'walker';
w.textContent = WALKERS[i % WALKERS.length];
w.style.right = (8 + Math.random() * 60) + '%';
w.style.setProperty('--dist', '-' + (120 + Math.random() * 260) + 'px');
w.style.animationDuration = (9 + Math.random() * 9).toFixed(1) + 's';
w.style.animationDelay = '-' + (Math.random() * 9).toFixed(1) + 's';
w.style.opacity = 0.9;
box.appendChild(w);
}
}
function paintHud() {
$('#coins').textContent = state.coins;
if ($('#points')) $('#points').textContent = state.points;
$('#level').textContent = state.level;
if ($('#served')) $('#served').textContent = state.served;
$('#soundBtn').textContent = state.sound ? '🔊' : '🔇';
var need = state.level * 6, prev = (state.level - 1) * 6;
var pct = Math.max(0, Math.min(100, ((state.served - prev) / 6) * 100));
if ($('#toNext')) {
$('#toNext').textContent = Math.max(0, need - state.served);
$('#progFill').style.width = pct + '%';
$('#lv').textContent = state.level;
$('#seatTxt').textContent = state.cap + ' كرسي';
paintStreet();
$('#machIcon').textContent = (state.up.machine || 0) > 0 ? '⚙️' : '🔧';
}
var affordable = UPGRADES.some(function (u) { return (state.up[u.id] || 0) < u.max && state.coins >= u.cost(state.up[u.id] || 0); });
$('#upgradeBadge').hidden = !affordable;
if (window.CS) CS.paint();
}
function paintDrinks() {
var box = $('#drinks');
box.innerHTML = '';
DRINKS.forEach(function (d) {
var b = document.createElement('button');
b.className = 'drink';
b.setAttribute('data-id', d.id);
b.innerHTML = '<span class="e">' + d.emoji + '</span><span>' + d.name + '</span><span class="k">' + d.price + ' 🪙</span>';
b.addEventListener('click', function () { pick(d.id); });
box.appendChild(b);
});
}
function paintBrew() {
var fill = $('#brewFill'), txt = $('#brewText');
Array.prototype.forEach.call(document.querySelectorAll('.drink'), function (b) {
b.classList.toggle('on', !!state.cup && b.getAttribute('data-id') === state.cup);
});
if (state.brewing) {
var p = Math.min(1, (Date.now() - state.brewing.t0) / state.brewing.dur);
fill.style.width = (p * 100) + '%';
txt.textContent = 'بحضّر ' + nameOf(state.brewing.id) + '… ' + Math.round(p * 100) + '%';
} else if (state.cup) {
fill.style.width = '100%';
txt.textContent = 'الكوباية جاهزة — دوس على الزبون اللي طالب ' + nameOf(state.cup);
} else {
fill.style.width = '0%';
txt.textContent = 'اختار مشروب من تحت';
}
}
function nameOf(id) {
for (var i = 0; i < DRINKS.length; i++) if (DRINKS[i].id === id) return DRINKS[i].name;
return '';
}
function drinkOf(id) {
for (var i = 0; i < DRINKS.length; i++) if (DRINKS[i].id === id) return DRINKS[i];
return DRINKS[0];
}
function spawn() {
if (state.customers.length >= state.cap) return;
var d = DRINKS[Math.floor(Math.random() * DRINKS.length)];
var pmul = window.CS_STAGE ? window.CS_STAGE.patience : 1;
var patience = Math.max(8000, (21000 - state.level * 700) * pmul);
state.customers.push({
id: 'c' + Date.now() + Math.random().toString(16).slice(2, 6),
name: NAMES[Math.floor(Math.random() * NAMES.length)],
face: FACES[Math.floor(Math.random() * FACES.length)],
drink: d.id, patience: patience, max: patience
});
beep(520, 0.08, 'triangle');
paintQueue();
}
function paintQueue() {
var q = $('#queue');
if (!state.customers.length) {
q.innerHTML = '<div class="empty">الشارع هادي…<br>استنى زبون يوصل ☕</div>';
return;
}
var html = state.customers.map(function (c) {
var ready = state.cup === c.drink;
var d = drinkOf(c.drink);
return '<div class="cust' + (ready ? ' ready' : '') + (c.patience / c.max < 0.35 ? ' low' : '') + '" data-id="' + c.id + '">' +
'<div class="face">' + c.face + '</div>' +
'<div class="name">' + c.name + '</div>' +
'<div class="order">' + d.emoji + ' ' + d.name + '</div>' +
'<div class="pat"><i style="width:' + Math.max(0, (c.patience / c.max) * 100) + '%"></i></div>' +
'</div>';
}).join('');
q.innerHTML = html;
Array.prototype.forEach.call(q.querySelectorAll('.cust'), function (el) {
el.addEventListener('click', function () { serve(el.getAttribute('data-id'), el); });
});
}
function paintPatience() {
var q = $('#queue');
state.customers.forEach(function (c) {
var el = q.querySelector('.cust[data-id="' + c.id + '"]');
if (!el) return;
var bar = el.querySelector('.pat i');
if (bar) bar.style.width = Math.max(0, (c.patience / c.max) * 100) + '%';
el.classList.toggle('low', c.patience / c.max < 0.35);
});
}
function pick(id) {
if (state.brewing) { toast('استنى… الكوباية اللي قبلها لسه'); return; }
if (state.cup) { toast('عندك كوباية جاهزة — قدّمها الأول'); return; }
state.brewing = { id: id, t0: Date.now(), dur: state.brewMs };
beep(380, 0.07, 'square');
paintBrew();
}
function finishBrew() {
state.cup = state.brewing.id;
state.brewing = null;
beep(760, 0.1, 'sine');
paintBrew(); paintQueue();
}
function serve(cid, el) {
var i = -1;
for (var k = 0; k < state.customers.length; k++) if (state.customers[k].id === cid) i = k;
if (i < 0) return;
var c = state.customers[i];
if (!state.cup) { toast('حضّر ' + nameOf(c.drink) + ' الأول من تحت'); return; }
if (state.cup !== c.drink) {
c.patience = Math.max(1200, c.patience - 4500);
if (el) { el.classList.add('shake'); setTimeout(function () { el.classList.remove('shake'); }, 320); }
toast('ده ' + nameOf(state.cup) + ' مش ' + nameOf(c.drink));
beep(180, 0.12, 'sawtooth');
return;
}
var d = drinkOf(c.drink);
var smul = window.CS_STAGE ? window.CS_STAGE.price : 1;
var base = Math.round(d.price * smul);
var fast = c.patience / c.max > 0.6;
var tip = fast ? Math.round(base * 0.4 * state.tipMul) : 0;
var total = base + tip;
state.coins += total;
state.served += 1;
state.points += 10 + (tip ? 5 : 0);
state.cup = null;
state.customers.splice(i, 1);
beep(880, 0.1, 'sine');
toast('+' + total + ' 🪙' + (tip ? ' (بقشيش ' + tip + ')' : ''));
if (window.CS) CS.hook('serve', { total: total, tip: tip, drink: c.drink });
levelCheck();
paintHud(); paintBrew(); paintQueue(); save();
}
function levelCheck() {
var need = state.level * 6;
if (state.served >= need) {
state.level += 1;
var bonus = 20 * state.level;
state.coins += bonus;
addBuilding();
if (state.level === 2) { state.cap += 1; }
toast('🎉 المستوى ' + state.level + '! الشارع كبر +' + bonus + ' 🪙');
if (window.CS) CS.hook('level', { level: state.level });
beep(1040, 0.18, 'sine');
}
}
function leave(c) {
state.customers = state.customers.filter(function (x) { return x.id !== c.id; });
if (window.CS) CS.hook('walkout', {});
toast(c.name + ' مشي من غير ما يشرب 😕');
beep(220, 0.15, 'sawtooth');
paintQueue();
}
var toastT = null;
function toast(msg) {
var t = $('#toast');
var modalOpen = Array.prototype.some.call(document.querySelectorAll('.modal'), function (m) { return !m.hidden; });
t.style.top = modalOpen ? '12px' : '';
t.style.bottom = modalOpen ? 'auto' : '';
t.textContent = msg; t.hidden = false;
clearTimeout(toastT);
toastT = setTimeout(function () { t.hidden = true; }, 2200);
}
function paintUpgrades() {
var box = $('#upgradeList');
box.innerHTML = UPGRADES.map(function (u) {
var lvl = state.up[u.id] || 0;
var cost = u.cost(lvl);
var maxed = lvl >= u.max;
var can = !maxed && state.coins >= cost;
return '<div class="up"><div class="ic">' + u.ic + '</div><div class="tx">' +
'<div class="t">' + u.t + ' <span style="color:#c3a891;font-weight:400">(' + lvl + '/' + u.max + ')</span></div>' +
'<div class="d">' + u.d + '</div></div>' +
'<button data-up="' + u.id + '"' + (can ? '' : ' disabled') + '>' + (maxed ? 'خلص' : cost + ' 🪙') + '</button></div>';
}).join('');
Array.prototype.forEach.call(box.querySelectorAll('button[data-up]'), function (b) {
b.addEventListener('click', function () { buy(b.getAttribute('data-up')); });
});
}
function buy(id) {
var u = null;
UPGRADES.forEach(function (x) { if (x.id === id) u = x; });
if (!u) return;
var lvl = state.up[u.id] || 0;
if (lvl >= u.max) return;
var cost = u.cost(lvl);
if (state.coins < cost) { toast('محتاج ' + (cost - state.coins) + ' 🪙 كمان'); return; }
state.coins -= cost;
state.up[u.id] = lvl + 1;
u.apply();
beep(660, 0.12, 'sine');
toast('تم! ' + u.t);
paintHud(); paintUpgrades(); paintBrew(); save();
}
function share() {
var txt = 'أنا بجمع ' + state.coins + ' 🪙 ومستوى ' + state.level + ' في «كافيه الشارع» ☕\nجرّب تكسبني: ' + location.href;
if (navigator.share) {
navigator.share({ title: 'كافيه الشارع', text: txt, url: location.href }).catch(function () {});
} else if (navigator.clipboard) {
navigator.clipboard.writeText(txt).then(function () { toast('اتنسخ اللينك — ابعته لأصحابك'); },
function () { toast('مش عارف أنسخ… خد اللينك من فوق'); });
} else { toast('خد اللينك من شريط العنوان'); }
}
var lastPatience = 0;
function tick() {
var now = Date.now();
if (state.brewing && now - state.brewing.t0 >= state.brewing.dur) finishBrew();
if (state.brewing) paintBrew();
if (now - lastPatience > 200) {
lastPatience = now;
var gone = [];
state.customers.forEach(function (c) {
c.patience -= 200;
if (c.patience <= 0) gone.push(c);
});
if (gone.length) gone.forEach(leave); else paintPatience();
}
state.nextSpawn -= 100;
if (state.nextSpawn <= 0) {
spawn();
state.nextSpawn = state.spawnMs * (0.75 + Math.random() * 0.5);
}
}
load();
paintBuildings();
paintStreet();
paintWalkers();
paintDrinks();
paintHud();
paintBrew();
paintQueue();
paintUpgrades();
$('#soundBtn').addEventListener('click', function () {
state.sound = !state.sound; paintHud(); save();
if (state.sound) beep(600, 0.08);
});
$('#upgradeBtn').addEventListener('click', function () {
paintUpgrades(); $('#modal').hidden = false;
});
$('#closeModal').addEventListener('click', function () { $('#modal').hidden = true; });
$('#modal').addEventListener('click', function (e) { if (e.target.id === 'modal') $('#modal').hidden = true; });
window.CS = {
state: state, DRINKS: DRINKS, UPGRADES: UPGRADES, toast: toast, save: save, beep: beep,
paintHud: paintHud, paintQueue: paintQueue, paintBrew: paintBrew, paintStreet: paintStreet,
drinkOf: drinkOf, nameOf: nameOf,
makeCup: function (id) { state.cup = id; paintBrew(); paintQueue(); },
serveFirst: function () { if (state.customers[0]) serve(state.customers[0].id, null); },
cust: function () { return state.customers[0] || null; },
addCoins: function (v) { state.coins += v; paintHud(); save(); },
addPoints: function (v) { state.points += v; paintHud(); save(); },
hook: function (name, data) {
try { if (window.CSOn && CSOn[name]) CSOn[name](data); } catch (e) {}
}
};
setInterval(tick, 100);
setTimeout(function () { spawn(); }, 600);
setTimeout(function () { spawn(); }, 2600);
setTimeout(function () { toast('دوس على المشروب اللي الزبون طلبه ☕'); }, 900);
})();
;
window.__INLINE__=true;
(function () {
'use strict';
var $ = function (s) { return document.querySelector(s); };
var S = window.CS.state;
var AC = null, master = null, musicBus = null, sfxBus = null, musicTimer = null, step = 0, nextT = 0, started = false;
var wantMusic = 0.6, wantSfx = 0.8;
function ac() {
if (!AC) {
var C = window.AudioContext || window.webkitAudioContext;
if (!C) return null;
AC = new C();
master = AC.createGain();
master.gain.value = 0.9;
master.connect(AC.destination);
musicBus = AC.createGain(); musicBus.gain.value = wantMusic; musicBus.connect(master);
sfxBus = AC.createGain(); sfxBus.gain.value = wantSfx; sfxBus.connect(master);
}
if (AC.state === 'suspended') AC.resume();
return AC;
}
function tone(freq, dur, type, vol, when, glide, bus) {
if (!S.sound) return;
var c = ac(); if (!c) return;
var t0 = when || c.currentTime;
var o = c.createOscillator(), g = c.createGain();
o.type = type || 'sine';
o.frequency.setValueAtTime(freq, t0);
if (glide) o.frequency.exponentialRampToValueAtTime(glide, t0 + dur);
g.gain.setValueAtTime(0.0001, t0);
g.gain.exponentialRampToValueAtTime(vol || 0.18, t0 + 0.01);
g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
o.connect(g); g.connect(bus || sfxBus || master);
o.start(t0); o.stop(t0 + dur + 0.02);
}
function noise(dur, vol) {
if (!S.sound) return;
var c = ac(); if (!c) return;
var n = c.createBufferSource();
var b = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
var d = b.getChannelData(0);
for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
n.buffer = b;
var g = c.createGain(); g.gain.value = vol || 0.06;
n.connect(g); g.connect(sfxBus || master); n.start();
}
var SFX = {
tap: function () { tone(430, 0.07, 'square', 0.10); },
coin: function () { tone(980, 0.08, 'sine', 0.16); tone(1460, 0.10, 'sine', 0.12, AC ? AC.currentTime + 0.07 : 0); },
serve: function () { tone(660, 0.09, 'triangle', 0.16); tone(880, 0.09, 'triangle', 0.14, AC ? AC.currentTime + 0.08 : 0); tone(1180, 0.14, 'triangle', 0.12, AC ? AC.currentTime + 0.16 : 0); },
wrong: function () { tone(190, 0.16, 'sawtooth', 0.12, 0, 120); },
level: function () { [523, 659, 784, 1046].forEach(function (f, i) { tone(f, 0.16, 'sine', 0.16, AC ? AC.currentTime + i * 0.1 : 0); }); },
walkout: function () { tone(300, 0.22, 'sine', 0.10, 0, 150); },
buy: function () { tone(700, 0.08, 'triangle', 0.15); tone(1050, 0.12, 'triangle', 0.12, AC ? AC.currentTime + 0.07 : 0); }
};
var CHORDS = [
[220.0, 261.6, 329.6],
[174.6, 220.0, 261.6],
[261.6, 329.6, 392.0],
[196.0, 246.9, 293.7]
];
function schedule() {
var c = ac(); if (!c || !S.sound) return;
var now = c.currentTime;
if (nextT < now) nextT = now + 0.05;
while (nextT < now + 1.2) {
var bar = Math.floor(step / 4) % CHORDS.length;
var beat = step % 4;
var ch = CHORDS[bar];
if (beat === 0) {
tone(ch[0] / 2, 1.6, 'sine', 0.10, nextT, null, musicBus);
ch.forEach(function (f) { tone(f, 1.4, 'triangle', 0.028, nextT, null, musicBus); });
}
if (beat === 2) { tone(ch[1], 0.5, 'sine', 0.03, nextT, null, musicBus); }
if (beat % 2 === 1) noise(0.05, 0.025);
nextT += 0.55;
step++;
}
}
function startMusic() {
if (musicTimer || !S.sound) return;
ac(); nextT = 0; step = 0;
schedule();
musicTimer = setInterval(schedule, 600);
}
function stopMusic() {
if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
}
function unlock() {
if (started) return;
started = true;
ac();
if (S.sound) startMusic();
document.removeEventListener('touchstart', unlock);
document.removeEventListener('click', unlock);
}
document.addEventListener('touchstart', unlock, { passive: true });
document.addEventListener('click', unlock);
$('#soundBtn').addEventListener('click', function () {
S.sound = !S.sound;
$('#soundBtn').textContent = S.sound ? '🔊' : '🔇';
if (S.sound) { startMusic(); SFX.tap(); } else { stopMusic(); }
CS.save();
CS.toast(S.sound ? 'الصوت شغال' : 'الصوت مقفول');
});
window.CSAudio = {
setMusic: function (v) { wantMusic = v; if (musicBus) musicBus.gain.value = v; },
setSfx: function (v) { wantSfx = v; if (sfxBus) sfxBus.gain.value = v; },
play: function (name) { if (SFX[name]) SFX[name](); }
};
window.CSMusicStart = function () { if (S.sound) startMusic(); };
window.CSAmb = function (kind) {
if (!S.sound) return;
var c = ac(); if (!c) return;
if (kind === 'horn') { tone(430, 0.16, 'square', 0.05); setTimeout(function () { tone(370, 0.2, 'square', 0.045); }, 180); }
else if (kind === 'pass') { noise(0.45, 0.03); }
else if (kind === 'chatter') { noise(0.28, 0.018); }
else if (kind === 'cup') { tone(1200, 0.06, 'triangle', 0.05); }
else if (kind === 'whistle') { tone(1800, 0.1, 'square', 0.05); }
};
function today() {
var d = new Date();
return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
}
var MISSIONS = [
{ id: 'm1', ic: '☕', t: 'اخدم 10 زباين', goal: 10, key: 'served', coins: 120, points: 50 },
{ id: 'm2', ic: '🪙', t: 'اكسب 120 عملة', goal: 120, key: 'earned', coins: 100, points: 40 },
{ id: 'm3', ic: '😊', t: 'اخدم 5 ورا بعض من غير ما حد يمشي', goal: 5, key: 'clean', coins: 150, points: 60 }
];
function freshMissions() {
return { date: today(), served: 0, earned: 0, clean: 0, claimed: {} };
}
if (!S.missions || S.missions.date !== today()) { S.missions = freshMissions(); }
function missionProgress(m) { return Math.min(m.goal, S.missions[m.key] || 0); }
function checkMissions() {
var any = false;
MISSIONS.forEach(function (m) {
if (S.missions.claimed[m.id]) return;
if ((S.missions[m.key] || 0) >= m.goal) {
S.missions.claimed[m.id] = true;
S.coins += m.coins; S.points += m.points;
any = true;
SFX.coin();
CS.toast('🎯 مهمة خلصت: ' + m.t + ' +' + m.coins + ' 🪙 +' + m.points + ' 🏅');
}
});
if (any) { CS.paintHud(); CS.save(); paintMissions(); }
else paintMissions();
}
function paintMissions() {
var box = $('#missionList');
if (!box) return;
box.innerHTML = MISSIONS.map(function (m) {
var p = missionProgress(m), done = S.missions.claimed[m.id];
var pct = Math.round((p / m.goal) * 100);
return '<div class="up"><div class="ic">' + m.ic + '</div><div class="tx">' +
'<div class="t">' + m.t + (done ? ' ✅' : '') + '</div>' +
'<div class="d">' + p + ' / ' + m.goal + ' — مكافأة ' + m.coins + ' 🪙 و' + m.points + ' 🏅</div>' +
'<div class="pbar" style="margin-top:5px"><i style="width:' + pct + '%"></i></div>' +
'</div></div>';
}).join('');
var claimable = MISSIONS.some(function (m) { return !S.missions.claimed[m.id] && missionProgress(m) >= m.goal; });
var badge = $('#missionBadge');
if (badge) badge.hidden = !claimable;
}
var STAGES = [
{ id: 1, name: 'شارع الكافيه', need: 1, patience: 1.0, price: 1.0, note: 'البداية — زباين هادية', sky1: '#2b3a5c', sky2: '#4a5570', gnd1: '#8b6a52', gnd2: '#6d5340' },
{ id: 2, name: 'كورنيش النيل', need: 3, patience: 0.9, price: 1.3, note: 'زباين مستعجلين وفلوس أحسن', sky1: '#123a4d', sky2: '#2a8f96', gnd1: '#c2a878', gnd2: '#94794f' },
{ id: 3, name: 'وسط البلد', need: 5, patience: 0.8, price: 1.6, note: 'نيون وزحمة — صبر أقل', sky1: '#2a1636', sky2: '#7a2f7a', gnd1: '#6f5670', gnd2: '#43304a' },
{ id: 4, name: 'المدينة الجديدة', need: 7, patience: 0.68, price: 2.0, note: 'أصعب مرحلة وأعلى فلوس', sky1: '#0f2b1e', sky2: '#2a7a55', gnd1: '#7f8f6a', gnd2: '#46543a' }
];
function stageOf(id) {
for (var i = 0; i < STAGES.length; i++) if (STAGES[i].id === id) return STAGES[i];
return STAGES[0];
}
function applyStage(id, quiet) {
var st = stageOf(id);
S.stage = st.id;
window.CS_STAGE = st;
var el = $('#street');
el.style.setProperty('--sky1', st.sky1);
el.style.setProperty('--sky2', st.sky2);
el.style.setProperty('--gnd1', st.gnd1);
el.style.setProperty('--gnd2', st.gnd2);
var lbl = $('#stageName');
if (lbl) lbl.textContent = st.name;
if (!quiet) { SFX.buy(); CS.toast('اتنقلت لـ ' + st.name); }
CS.save();
paintStages();
}
function paintStages() {
var box = $('#stageList');
if (!box) return;
box.innerHTML = STAGES.map(function (st) {
var locked = S.level < st.need;
var cur = S.stage === st.id;
return '<div class="up"><div class="ic">' + (locked ? '🔒' : cur ? '📍' : '🏙️') + '</div><div class="tx">' +
'<div class="t">' + st.name + (cur ? ' — انت هنا' : '') + '</div>' +
'<div class="d">' + (locked ? 'يفتح عند مستوى ' + st.need : st.note + ' — فلوس ×' + st.price) + '</div></div>' +
'<button data-stage="' + st.id + '"' + (locked || cur ? ' disabled' : '') + '>' + (locked ? 'مقفول' : cur ? 'شغال' : 'ادخل') + '</button></div>';
}).join('');
Array.prototype.forEach.call(box.querySelectorAll('button[data-stage]'), function (b) {
b.addEventListener('click', function () { applyStage(+b.getAttribute('data-stage')); });
});
}
window.CSOn = {
serve: function (d) {
SFX.serve(); setTimeout(SFX.coin, 120);
S.missions.served += 1;
S.missions.earned += d.total;
S.missions.clean += 1;
CS.save();
checkMissions();
},
walkout: function () { SFX.walkout(); S.missions.clean = 0; CS.save(); paintMissions(); },
level: function () { SFX.level(); checkMissions(); }
};
$('#missionBtn').addEventListener('click', function () { paintMissions(); $('#missionModal').hidden = false; SFX.tap(); });
$('#closeMission').addEventListener('click', function () { $('#missionModal').hidden = true; });
$('#stageBtn').addEventListener('click', function () { paintStages(); $('#stageModal').hidden = false; SFX.tap(); });
$('#closeStage').addEventListener('click', function () { $('#stageModal').hidden = true; });
$('#shareBtn').addEventListener('click', function () {
var txt = 'أنا في ' + stageOf(S.stage).name + ' بمستوى ' + S.level + ' و' + S.coins + ' 🪙 في «كافيه الشارع» ☕\nالعب معايا: ' + location.href;
if (navigator.share) navigator.share({ title: 'كافيه الشارع', text: txt, url: location.href }).catch(function () {});
else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { CS.toast('اتنسخ اللينك'); }, function () { CS.toast('خد اللينك من فوق'); });
});
CS.paint = function () { paintMissions(); };
applyStage(S.stage || 1, true);
paintMissions();
if (S.sound) { setTimeout(function () { startMusic(); }, 400); }
})();
;
;
;
(function () {
'use strict';
var $ = function (s) { return document.querySelector(s); };
var S = window.CS.state;
var RECIPES = {
qahwa: ['cup', 'grind', 'brew'],
shai: ['cup', 'brew'],
capp: ['cup', 'grind', 'brew', 'steam'],
asir: ['cup', 'grind'],
crois: ['grind', 'brew']
};
var ST_NAME = { cup: 'كوباية', grind: 'طحن', brew: 'ماكينة', steam: 'مبخرة لبن' };
function baristaSVG() {
return '<svg viewBox="0 0 60 92" width="100%" height="100%" aria-hidden="true">' +
'<ellipse cx="30" cy="88" rx="17" ry="4" fill="#00000033"/>' +
'<rect x="15" y="42" width="30" height="34" rx="11" fill="#3b5d4f"/>' +
'<rect x="24" y="44" width="12" height="26" rx="4" fill="#f3e3c3" opacity=".9"/>' +
'<rect x="18" y="41" width="24" height="7" rx="3.5" fill="#2b3f37"/>' +
'<rect x="6" y="46" width="9" height="22" rx="4.5" fill="#e8b98c"/>' +
'<rect x="45" y="46" width="9" height="22" rx="4.5" fill="#e8b98c"/>' +
'<circle cx="30" cy="27" r="14" fill="#f0c49a"/>' +
'<path d="M16 24a14 14 0 0 1 28 0v-4a14 14 0 0 0-28 0z" fill="#3a2a1e"/>' +
'<path d="M15 22c0-9 7-14 15-14s15 5 15 14c0 0-6-5-15-5s-15 5-15 5z" fill="#3a2a1e"/>' +
'<circle cx="25" cy="27" r="1.7" fill="#241608"/><circle cx="35" cy="27" r="1.7" fill="#241608"/>' +
'<path d="M26 33q4 3 8 0" stroke="#241608" stroke-width="1.5" fill="none" stroke-linecap="round"/>' +
'</svg>';
}
var SKIN = ['#f0c49a', '#d9a273', '#b87b4b', '#8d5a35', '#f6d7b6'];
var HAIR = ['#2b1a10', '#4a2c18', '#6b3f1d', '#1c1c1c', '#8a5a2b'];
var SHIRT = ['#5b7fb3', '#b3565b', '#5aa87a', '#a06bb3', '#c98a3c'];
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
function customerSVG() {
var skin = pick(SKIN), hair = pick(HAIR), shirt = pick(SHIRT);
return '<svg viewBox="0 0 60 92" width="100%" height="100%" aria-hidden="true">' +
'<ellipse cx="30" cy="88" rx="16" ry="4" fill="#00000033"/>' +
'<rect x="16" y="44" width="28" height="32" rx="10" fill="' + shirt + '"/>' +
'<rect x="7" y="48" width="9" height="20" rx="4.5" fill="' + skin + '"/>' +
'<rect x="44" y="48" width="9" height="20" rx="4.5" fill="' + skin + '"/>' +
'<circle cx="30" cy="28" r="14" fill="' + skin + '"/>' +
'<path d="M15 22c0-9 7-14 15-14s15 5 15 14c0 0-6-5-15-5s-15 5-15 5z" fill="' + hair + '"/>' +
'<circle cx="25" cy="28" r="1.7" fill="#241608"/><circle cx="35" cy="28" r="1.7" fill="#241608"/>' +
'<path d="M26 34q4 3 8 0" stroke="#241608" stroke-width="1.5" fill="none" stroke-linecap="round"/>' +
'</svg>';
}
var k = { idx: 0, custId: null, busy: false, avatarFor: null, walking: false };
function paintMenu() {
var m = document.querySelector('.k-menu');
if (!m) return;
m.innerHTML = '<b>☕ المشروبات</b>' + CS.DRINKS.map(function (d) {
return '<span class="mrow"><em>' + d.emoji + '</em>' + d.name + '<i>' + d.price + '</i></span>';
}).join('');
}
var barista = $('#kBarista');
if (barista) barista.innerHTML = baristaSVG();
function recipeOf(drink) { return RECIPES[drink] || ['cup', 'brew']; }
function cur() { return window.CS.cust(); }
function paintCustomer() {
var c = cur();
var av = $('#kAvatar'), bub = $('#kBubble'), pat = $('#kPat'), cust = $('#kCust');
if (!c) {
av.innerHTML = ''; bub.textContent = 'مستني زبون…'; pat.style.width = '0%';
cust.classList.remove('here'); return;
}
cust.classList.add('here');
if (k.custId !== c.id) {
k.custId = c.id; k.idx = 0;
av.innerHTML = customerSVG();
bub.textContent = CS.drinkOf(c.drink).emoji + ' ' + CS.nameOf(c.drink);
paintSteps();
}
pat.style.width = Math.max(0, (c.patience / c.max) * 100) + '%';
pat.style.background = c.patience / c.max < 0.35 ? '#ff6b6b' : '#57d68b';
}
function paintRecipeStrip() {
var el = document.getElementById('kRecipe');
if (!el) return;
var c = cur();
if (!c) { el.innerHTML = '<b>مستني زبون…</b>'; return; }
var rec = recipeOf(c.drink);
var chips = rec.map(function (st, i) {
var cls = i < k.idx ? 'ok' : i === k.idx ? 'now' : '';
return '<span class="chip ' + cls + '">' + (i < k.idx ? '✓ ' : '') + ST_NAME[st] + '</span>';
}).join('<span class="arw">←</span>');
el.innerHTML = '<b>خطوات ' + CS.nameOf(c.drink) + ' (' + k.idx + '/' + rec.length + ')</b><div class="chips">' + chips + '</div>';
}
function paintSteps() {
paintRecipeStrip();
var c = cur();
var rec = c ? recipeOf(c.drink) : [];
Array.prototype.forEach.call(document.querySelectorAll('.station'), function (b) {
var st = b.getAttribute('data-st');
var i = rec.indexOf(st);
b.classList.toggle('done', i > -1 && i < k.idx);
b.classList.toggle('next', i === k.idx && !CS.state.cup);
});
var serve = $('#kServe');
if (serve) serve.classList.toggle('on', !!CS.state.cup);
var hint = $('#kHint');
if (hint) {
hint.textContent = CS.state.cup
? 'الكوباية جاهزة — دوس «قدّم للزبون»'
: rec.length ? 'الخطوة الجاية: ' + (ST_NAME[rec[k.idx]] || '') + ' (' + k.idx + '/' + rec.length + ')' : 'استنى زبون';
}
}
function walkTo(pct) {
if (!barista) return;
k.walking = true;
barista.style.left = pct + '%';
barista.classList.add('walking');
setTimeout(function () { barista.classList.remove('walking'); k.walking = false; }, 380);
}
function doStep(st) {
var c = cur();
if (!c) { CS.toast('مفيش زبون في الكاونتر'); return; }
if (CS.state.cup) { CS.toast('الكوباية جاهزة — قدّمها'); return; }
if (k.busy) return;
var rec = recipeOf(c.drink);
var btn = document.querySelector('.station[data-st="' + st + '"]');
var room = $('#kRoom'), x = 40;
if (btn && room) {
var rb = room.getBoundingClientRect(), bb = btn.getBoundingClientRect();
x = ((bb.left - rb.left) / rb.width) * 100;
x = Math.max(2, Math.min(54, x));
}
walkTo(x);
k.busy = true;
if (btn) btn.classList.add('working');
setTimeout(function () {
if (btn) btn.classList.remove('working');
k.busy = false;
if (rec[k.idx] === st) {
k.idx++;
CS.beep(700 + k.idx * 90, 0.09, 'triangle');
if (k.idx >= rec.length) {
CS.makeCup(c.drink);
CS.toast('تمام! الكوباية جاهزة');
CS.beep(980, 0.12, 'sine');
}
} else {
c.patience = Math.max(1500, c.patience - 3500);
CS.beep(190, 0.14, 'sawtooth');
CS.toast('غلط — الخطوة كانت ' + (ST_NAME[rec[k.idx]] || ''));
if (btn) { btn.classList.add('bad'); setTimeout(function () { btn.classList.remove('bad'); }, 400); }
}
paintSteps();
}, 620);
}
var inKitchen = false;
function setScene(kitchen) {
inKitchen = kitchen;
var street = $('#street'), queue = $('#queue'), bar = $('.bar'), counter = $('.counter'), kit = $('#kitchen');
var sceneBtn = $('#sceneBtn');
if (kitchen) {
[street, queue, bar, counter].forEach(function (el) { if (el) el.hidden = true; });
kit.hidden = false;
kit.classList.remove('out'); kit.classList.add('in');
sceneBtn.innerHTML = '<span>🏙️</span>الشارع';
paintCustomer(); paintSteps();
} else {
kit.hidden = true;
[street, queue, bar, counter].forEach(function (el) { if (el) el.hidden = false; });
sceneBtn.innerHTML = '<span>🍳</span>المطبخ';
if (window.CS.paintQueue) CS.paintQueue();
}
CS.beep(kitchen ? 620 : 480, 0.1, 'sine');
}
if ($('#sceneBtn')) $('#sceneBtn').addEventListener('click', function () { setScene(!inKitchen); });
Array.prototype.forEach.call(document.querySelectorAll('.station'), function (b) {
b.addEventListener('click', function () { doStep(b.getAttribute('data-st')); });
});
if ($('#kServe')) $('#kServe').addEventListener('click', function () {
if (!CS.state.cup) { CS.toast('حضّر المشروب الأول'); return; }
CS.serveFirst();
k.idx = 0; k.custId = null;
setTimeout(function () { paintCustomer(); paintSteps(); }, 60);
});
var info = document.createElement('button');
info.id = 'recipeBtn'; info.className = 'kinfo'; info.textContent = 'الخطوات ؟';
if ($('#kitchen')) $('#kitchen').appendChild(info);
info.addEventListener('click', function () {
var box = $('#recipeList');
box.innerHTML = CS.DRINKS.map(function (d) {
var rec = recipeOf(d.id).map(function (s) { return ST_NAME[s]; }).join(' ← ');
return '<div class="up"><div class="ic">' + d.emoji + '</div><div class="tx"><div class="t">' + d.name +
'</div><div class="d">' + rec + '</div></div></div>';
}).join('');
$('#recipeModal').hidden = false;
});
if ($('#closeRecipe')) $('#closeRecipe').addEventListener('click', function () { $('#recipeModal').hidden = true; });
paintMenu();
setInterval(function () { if (inKitchen) { paintCustomer(); paintSteps(); } }, 300);
})();
;
(function () {
'use strict';
var $ = function (s) { return document.querySelector(s); };
var S = window.CS.state;
var OPEN = 8 * 60;
var CLOSE = 22 * 60;
var SPEED = 3;
if (typeof S.day !== 'number') S.day = 1;
if (typeof S.dayMin !== 'number') S.dayMin = OPEN;
if (typeof S.walkouts !== 'number') S.walkouts = 0;
if (typeof S.dayServed !== 'number') S.dayServed = 0;
if (typeof S.dayEarned !== 'number') S.dayEarned = 0;
var closed = false, driving = false, driveT = null, carX = 50, driveLeft = 0;
var bar = document.createElement('div');
bar.className = 'daybar';
bar.innerHTML = '<span id="clock">🕗 8:00 ص</span>' +
'<span class="wb">🚪 مشيوا: <b id="wOut">0</b></span>' +
'<span class="wb">📅 يوم <b id="dNum">1</b></span>';
var hud = $('.hud');
if (hud && hud.parentNode) hud.parentNode.insertBefore(bar, hud.nextSibling);
function hhmm(m) {
var h = Math.floor(m / 60), mi = Math.floor(m % 60);
var ap = h < 12 ? 'ص' : 'م';
var h12 = h % 12; if (h12 === 0) h12 = 12;
return h12 + ':' + (mi < 10 ? '0' : '') + mi + ' ' + ap;
}
function paintBar() {
var c = $('#clock'); if (c) c.textContent = '🕗 ' + hhmm(S.dayMin);
var w = $('#wOut'); if (w) w.textContent = S.walkouts;
var d = $('#dNum'); if (d) d.textContent = S.day;
var left = CLOSE - S.dayMin;
if (c) c.classList.toggle('soon', left <= 90);
}
function endDay() {
if (closed) return;
closed = true;
S.spawnMs = S.spawnMs || 3600;
window.__spawnSave = S.spawnMs;
S.spawnMs = 1e9;
S.customers.length = 0;
if (window.CS.paintQueue) CS.paintQueue();
CS.beep(520, 0.2, 'sine');
var clean = S.dayServed > 0 && S.walkouts === 0;
var bonus = clean ? 120 : Math.min(60, S.dayServed * 5);
S.coins += bonus; S.points += clean ? 80 : 25;
CS.paintHud(); CS.save();
var sheet = $('#daySheet');
$('#dayBody').innerHTML =
'<div class="rowline"><span>زبائن اتخدموا</span><b>' + S.dayServed + '</b></div>' +
'<div class="rowline"><span>مشيوا من غير ما يشربوا</span><b class="' + (S.walkouts ? 'bad' : 'ok') + '">' + S.walkouts + '</b></div>' +
'<div class="rowline"><span>دخل اليوم</span><b>' + S.dayEarned + ' 🪙</b></div>' +
'<div class="rowline big"><span>مكافأة اليوم</span><b>+' + bonus + ' 🪙' + (clean ? ' و+80 🏅' : '') + '</b></div>' +
'<p class="hint">' + (clean ? 'يوم نضيف من غير أي زبون يمشي 👏' : 'لو خلّيت مفيش زبون يمشي، المكافأة بتزيد.') + '</p>';
sheet.hidden = false;
}
function newDay() {
S.day += 1;
S.dayMin = OPEN;
S.dayServed = 0;
S.dayEarned = 0;
S.spawnMs = window.__spawnSave || 3600;
S.customers.length = 0;
if (window.CS.paintQueue) CS.paintQueue();
closed = false;
paintBar();
CS.save();
if (window.CSSleep) window.CSSleep();
CS.toast('☀️ يوم ' + S.day + ' بدأ — الكافيه فتح');
if (window.CSTasks) CSTasks.check();
CS.beep(880, 0.18, 'sine');
}
function openCar() {
$('#daySheet').hidden = true;
$('#carOverlay').hidden = false;
driving = true; driveLeft = 9; carX = 50;
var car = $('#car');
car.style.left = carX + '%';
$('#carTime').textContent = driveLeft;
$('#carHome').hidden = true;
$('#carCoins').textContent = 0;
if (driveT) clearInterval(driveT);
driveT = setInterval(function () {
driveLeft -= 1;
$('#carTime').textContent = Math.max(0, driveLeft);
if (driveLeft <= 0) { stopDrive(); }
}, 1000);
}
function stopDrive() {
driving = false;
if (driveT) { clearInterval(driveT); driveT = null; }
$('#carHome').hidden = false;
}
function moveCar(dir) {
if (!driving) return;
carX = Math.max(6, Math.min(86, carX + dir * 7));
$('#car').style.left = carX + '%';
CS.beep(dir > 0 ? 420 : 380, 0.05, 'square');
}
if ($('#leftBtn')) $('#leftBtn').addEventListener('click', function () { moveCar(-1); });
if ($('#rightBtn')) $('#rightBtn').addEventListener('click', function () { moveCar(1); });
if ($('#carExit')) $('#carExit').addEventListener('click', function () { stopDrive(); $('#carOverlay').hidden = true; });
if ($('#carHome')) $('#carHome').addEventListener('click', function () {
$('#carOverlay').hidden = true;
newDay();
});
if ($('#driveBtn')) $('#driveBtn').addEventListener('click', openCar);
setInterval(function () {
if (closed) return;
S.dayMin += SPEED;
if (S.dayMin >= CLOSE) { S.dayMin = CLOSE; paintBar(); endDay(); return; }
paintBar();
}, 1000);
var origHook = window.CSOn || {};
window.CSOn = origHook;
var serveHook = origHook.serve;
origHook.serve = function (d) {
S.dayServed += 1;
S.dayEarned += d.total;
if (serveHook) serveHook(d);
paintBar();
};
var walkHook = origHook.walkout;
origHook.walkout = function (d) {
S.walkouts += 1;
S.dayServed = S.dayServed;
if (walkHook) walkHook(d);
paintBar();
CS.save();
};
paintBar();
})();
