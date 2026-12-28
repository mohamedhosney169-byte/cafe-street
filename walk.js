(function () {
'use strict';
var $ = function (s) { return document.querySelector(s); };
var S = window.CS.state;
if (typeof S.hp !== 'number') S.hp = 100;
if (typeof S.dayStartCoins !== 'number') S.dayStartCoins = S.coins;
if (typeof S.dayStartCash !== 'number') S.dayStartCash = S.cafeCash;
if (typeof S.deaths !== 'number') S.deaths = 0;
if (typeof S.restartMode !== 'string') S.restartMode = 'day';
var w = { on: false, x: 50, vx: 0, jumping: false, run: false, facing: 1, lastHurt: 0, raf: null };
var PLACES = [
{ id: 'cafe', name: 'الكافيه', ic: '☕', x: 8, need: 0 },
{ id: 'clothes', name: 'هدوم', ic: '👕', x: 24, need: 0 },
{ id: 'phone', name: 'موبايل', ic: '📱', x: 38, need: 0 },
{ id: 'bank', name: 'البنك', ic: '🏦', x: 52, need: 0 },
{ id: 'club', name: 'النادي', ic: '🏅', x: 66, need: 0 },
{ id: 'hospital', name: 'المستشفى', ic: '🏥', x: 80, need: 0 },
{ id: 'restaurant', name: 'مطعم', ic: '🍽️', x: 92, need: 2 }
];
function svgChar() {
return '<svg viewBox="0 0 60 92" width="100%" height="100%">' +
'<ellipse cx="30" cy="88" rx="14" ry="4" fill="#00000033"/>' +
'<rect x="18" y="44" width="24" height="30" rx="9" fill="#3b5d4f"/>' +
'<rect x="8" y="48" width="8" height="18" rx="4" fill="#e8b98c"/>' +
'<rect x="44" y="48" width="8" height="18" rx="4" fill="#e8b98c"/>' +
'<rect x="20" y="72" width="8" height="14" rx="3" fill="#2b3f37"/>' +
'<rect x="32" y="72" width="8" height="14" rx="3" fill="#2b3f37"/>' +
'<circle cx="30" cy="28" r="13" fill="#f0c49a"/>' +
'<path d="M17 24c0-9 6-13 13-13s13 4 13 13c0 0-6-5-13-5s-13 5-13 5z" fill="#3a2a1e"/>' +
'<circle cx="25" cy="28" r="1.7" fill="#241608"/><circle cx="35" cy="28" r="1.7" fill="#241608"/>' +
'<path d="M26 34q4 3 8 0" stroke="#241608" stroke-width="1.5" fill="none"/></svg>';
}
function build() {
if ($('#walkScene')) return;
var s = document.createElement('section');
s.className = 'walkScene'; s.id = 'walkScene'; s.hidden = true;
s.innerHTML =
'<div class="w-sky"><i class="w-sun"></i><i class="w-cloud c1"></i><i class="w-cloud c2"></i></div>' +
'<div class="w-blds" id="wShops"></div>' +
'<div class="w-lamps" id="wLamps"></div>' +
'<div class="w-pave"></div>' +
'<div class="w-road"></div>' +
'<div class="w-cars" id="wCars"></div>' +
'<div class="w-me" id="wMe">' + svgChar() + '</div>' +
'<div class="w-hint" id="wHint">امشي بـ ◀ ▶ — واجري بالزرار الأحمر</div>' +
'<button class="w-enter" id="wEnter" hidden>ادخل</button>';
var street = $('#street');
if (street && street.parentNode) street.parentNode.insertBefore(s, street.nextSibling);
else document.querySelector('.app').appendChild(s);
var ctl = document.createElement('div');
ctl.className = 'w-controls'; ctl.id = 'wControls';
ctl.innerHTML = '<button class="wbtn" id="wL">◀</button>' +
'<button class="wbtn jump" id="wJ">⤒ نطة</button>' +
'<button class="wbtn run" id="wR2">🏃 اجري</button>' +
'<button class="wbtn" id="wR">▶</button>';
document.querySelector('.app').appendChild(ctl);
hold($('#wL'), function (v) { w.left = v; });
hold($('#wR'), function (v) { w.right = v; });
$('#wJ').addEventListener('click', jump);
$('#wR2').addEventListener('click', function () {
w.run = !w.run;
$('#wR2').classList.toggle('on', w.run);
});
$('#wEnter').addEventListener('click', enter);
paintShops();
}
function hold(el, set) {
el.addEventListener('pointerdown', function () { set(true); });
el.addEventListener('pointerup', function () { set(false); });
el.addEventListener('pointerleave', function () { set(false); });
}
function paintShops() {
var box = $('#wShops');
if (!box) return;
var cols = ['#c8b49b', '#bda88f', '#d0bda4', '#b3a089', '#c4b096', '#cdb89f', '#b9a58c'];
box.innerHTML = PLACES.map(function (p, i) {
var locked = p.need && S.level < p.need;
return '<div class="bld' + (locked ? ' locked' : '') + '" style="left:' + p.x + '%;background:' + cols[i % cols.length] + '">' +
'<i class="b-top"></i>' +
'<b class="b-sign">' + (locked ? '🔒 ' : '') + p.name + '</b>' +
'<span class="b-win">' + (locked ? '🔒' : p.ic) + '</span>' +
'<i class="b-door"></i>' +
'<i class="b-base"></i></div>';
}).join('');
var lamps = $('#wLamps');
if (lamps) lamps.innerHTML = [10, 32, 57, 82].map(function (x) {
return '<i class="w-lamp" style="left:' + x + '%"></i>';
}).join('');
var cars = $('#wCars');
if (cars) cars.innerHTML = [[18, '#c0563f'], [63, '#3f6ec0']].map(function (c) {
return '<i class="w-car" style="left:' + c[0] + '%;background:' + c[1] + '"></i>';
}).join('');
}
function jump() {
if (w.jumping) return;
w.jumping = true;
var me = $('#wMe');
if (me) me.classList.add('jump');
CS.beep(520, 0.09, 'sine');
setTimeout(function () { w.jumping = false; if (me) me.classList.remove('jump'); }, 420);
}
function near() {
var best = null, bd = 99;
PLACES.forEach(function (p) {
var d = Math.abs(p.x - w.x);
if (d < 6 && d < bd) { bd = d; best = p; }
});
return best;
}
function enter() {
var p = near();
if (!p) return;
if (p.need && S.level < p.need) { CS.toast('🔒 ' + p.name + ' محتاج مستوى ' + p.need); return; }
close();
if (p.id === 'cafe') { if ($('#sceneBtn')) $('#sceneBtn').click(); return; }
if (p.id === 'clothes' && window.CSShops) return CSShops.openClothes();
if (p.id === 'phone' && window.CSShops) return CSShops.openPhone();
if (p.id === 'bank' && window.CSShops) return CSShops.openBank();
if (p.id === 'club' && window.CSSport) return CSSport.open();
if (p.id === 'hospital') return window.CSHealth ? CSHealth.hospital() : null;
CS.toast(p.name + ' — لسه مش جاهز');
}
function paintHp() {
var h = $('#hpChip');
if (!h) return;
h.innerHTML = '❤️ ' + Math.round(S.hp) + '/100';
h.classList.toggle('bad', S.hp < 35);
}
function hurt(n) {
S.hp = Math.max(0, S.hp - n);
w.lastHurt = Date.now();
paintHp(); CS.save();
if (S.hp <= 0) die();
}
function die() {
S.deaths += 1;
CS.save();
var m = $('#deadModal');
if (!m) {
m = document.createElement('div');
m.className = 'modal'; m.id = 'deadModal'; m.hidden = true;
m.innerHTML = '<div class="sheet"><h2>💀 لقد مت</h2><div id="deadBody"></div>' +
'<button class="btn primary" id="deadGo">🏥 المستشفى وابدأ اليوم من أوله</button></div>';
document.body.appendChild(m);
$('#deadGo').addEventListener('click', restartDay);
}
$('#deadBody').innerHTML =
'<p class="hint">رحمة الله عليك 😅 — هتصحى في المستشفى، وترجع تبدأ اليوم ده من أوله بفلوس أول اليوم.</p>' +
'<div class="rowline"><span>فلوس أول اليوم</span><b>' + Math.round(S.dayStartCoins) + ' 🪙</b></div>' +
'<div class="rowline"><span>كاش الكافيه أول اليوم</span><b>' + Math.round(S.dayStartCash) + ' 🪙</b></div>' +
'<div class="rowline"><span>مرات الموت</span><b>' + S.deaths + '</b></div>';
m.hidden = false;
CS.beep(140, 0.4, 'sawtooth');
}
function restartDay() {
var m = $('#deadModal');
if (m) m.hidden = true;
if (S.restartMode === 'game') {
try { localStorage.removeItem('coffee-street-v1'); } catch (e) {}
location.reload();
return;
}
S.coins = S.dayStartCoins;
S.cafeCash = S.dayStartCash;
S.hp = 100; S.sick = false; S.energy = Math.max(S.energy, 60);
S.dayMin = 8 * 60;
S.customers.length = 0;
S.firedUntil = 0;
CS.paintHud(); CS.save(); paintHp();
CS.toast('🏥 صحيت في المستشفى — اليوم بدأ من أوله');
close();
}
function loop() {
if (!w.on) return;
var sp = w.run ? 1.9 : 0.9;
if (w.left) { w.x -= sp; w.facing = -1; }
if (w.right) { w.x += sp; w.facing = 1; }
w.x = Math.max(6, Math.min(86, w.x));
var me = $('#wMe');
if (me) {
me.style.left = w.x + '%';
me.style.transform = 'scaleX(' + w.facing + ')';
me.classList.toggle('running', !!(w.left || w.right) && w.run);
me.classList.toggle('walking', !!(w.left || w.right) && !w.run);
}
var n = near();
var e = $('#wEnter');
if (e) {
e.hidden = !n;
if (n) {
e.textContent = 'ادخل ' + n.name;
e.style.left = n.x + '%';
e.style.insetInlineEnd = 'auto';
e.style.transform = 'translateX(-50%)';
}
}
if (Date.now() - w.lastHurt > 5000 && S.hp < 100) {
S.hp = Math.min(100, S.hp + 1.2);
paintHp();
}
w.raf = requestAnimationFrame(loop);
}
function open() {
build();
w.on = true;
var s = $('#walkScene'), c = $('#wControls');
['#street', '#queue', '.bar', '.counter', '#kitchen', '#cafeScene'].forEach(function (sel) {
var el = $(sel); if (el) el.hidden = true;
});
if (s) { s.hidden = false; s.classList.add('in'); }
if (c) c.hidden = false;
document.body.classList.add('walking');
paintShops(); paintHp();
loop();
CS.beep(620, 0.09, 'sine');
}
function close() {
w.on = false;
if (w.raf) cancelAnimationFrame(w.raf);
var s = $('#walkScene'), c = $('#wControls');
if (s) s.hidden = true;
if (c) c.hidden = true;
document.body.classList.remove('walking');
['#street', '#queue', '.bar', '.counter'].forEach(function (sel) {
var el = $(sel); if (el) el.hidden = false;
});
}
function addBits() {
var bar = document.querySelector('.daybar');
if (bar && !$('#hpChip')) {
var h = document.createElement('button');
h.id = 'hpChip'; h.className = 'hudchip';
h.addEventListener('click', function () { if (S.hp < 40) hurt(0); });
bar.appendChild(h);
}
if (!$('#walkBtn')) {
var b = document.createElement('button');
b.id = 'walkBtn'; b.className = 'nav-btn';
b.innerHTML = '<span>🚶</span>امشي';
var foot = document.querySelector('.foot');
if (foot) foot.insertBefore(b, foot.children[3] || null);
b.addEventListener('click', function () { if (w.on) close(); else open(); });
}
paintHp();
}
var prevSleep = window.CSSleep;
window.CSSleep = function () {
if (prevSleep) prevSleep();
S.dayStartCoins = S.coins;
S.dayStartCash = S.cafeCash;
CS.save();
};
if (document.readyState === 'complete') setTimeout(addBits, 1300);
else window.addEventListener('load', function () { setTimeout(addBits, 1300); });
setInterval(addBits, 3000);
window.CSWalk = { open: open, close: close, hurt: hurt, die: die, restart: restartDay };
})();
