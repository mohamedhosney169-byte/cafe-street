(function () {
'use strict';
var $ = function (s) { return document.querySelector(s); };
var S = window.CS.state;
if (!S.car) S.car = { damage: 0, trips: 0 };
var DEST = [
{ id: 'cafe', name: 'الكافيه', ic: '☕', at: 700 },
{ id: 'home', name: 'البيت', ic: '🏠', at: 1400 },
{ id: 'bank', name: 'البنك', ic: '🏦', at: 2100 },
{ id: 'club', name: 'النادي', ic: '🏅', at: 2800 }
];
var st = { on: false, speed: 0, x: 50, pos: 0, raf: null, cones: [], hit: 0 };
function build() {
if ($('#drive2')) return;
var o = document.createElement('div');
o.className = 'overlay'; o.id = 'drive2'; o.hidden = true;
o.innerHTML =
'<div class="carhud"><span>🚗 <b id="dSpd">0</b> كم/س</span><span>🛠️ حالة العربية <b id="dDmg">100%</b></span>' +
'<span>📍 <b id="dDest">—</b></span><button id="dExit" class="hud-btn">✖</button></div>' +
'<div class="road2" id="road2">' +
'<div class="lane2"></div>' +
'<div class="dests" id="dDests"></div>' +
'<div class="mycar" id="mycar">🚗</div>' +
'</div>' +
'<div class="pedals">' +
'<button class="pbtn" id="pLeft">◀</button>' +
'<button class="pbtn brake" id="pBrake">🛑 فرامل</button>' +
'<button class="pbtn gas" id="pGas">⛽ بنزين</button>' +
'<button class="pbtn" id="pRight">▶</button>' +
'</div>';
document.body.appendChild(o);
$('#pGas').addEventListener('pointerdown', function () { st.gas = true; });
$('#pGas').addEventListener('pointerup', function () { st.gas = false; });
$('#pBrake').addEventListener('pointerdown', function () { st.brake = true; });
$('#pBrake').addEventListener('pointerup', function () { st.brake = false; });
$('#pLeft').addEventListener('pointerdown', function () { st.left = true; });
$('#pLeft').addEventListener('pointerup', function () { st.left = false; });
$('#pRight').addEventListener('pointerdown', function () { st.right = true; });
$('#pRight').addEventListener('pointerup', function () { st.right = false; });
$('#dExit').addEventListener('click', close);
}
function paintDests() {
var box = $('#dDests');
if (!box) return;
box.innerHTML = DEST.map(function (d) {
return '<div class="dest" style="top:' + (d.at / 30) + 'px"><span>' + d.ic + '</span><b>' + d.name + '</b></div>';
}).join('');
}
function open(dest) {
build();
st.on = true; st.speed = 0; st.x = 50; st.pos = 0; st.hit = 0;
st.cones = [];
for (var i = 0; i < 6; i++) st.cones.push({ p: 260 + i * 380, x: 12 + Math.random() * 70 });
$('#drive2').hidden = false;
paintDests();
paintHud();
if (dest) $('#dDest').textContent = dest;
loop();
}
function close() {
st.on = false;
var t = document.querySelector('#toast');
if (t) t.hidden = true;
if (st.raf) cancelAnimationFrame(st.raf);
st.raf = null;
var o = $('#drive2');
if (o) o.hidden = true;
CS.save();
}
function paintHud() {
var sp = $('#dSpd'), dm = $('#dDmg');
if (sp) sp.textContent = Math.round(st.speed * 3);
if (dm) dm.textContent = Math.max(0, 100 - Math.round(S.car.damage)) + '%';
}
function loop() {
if (!st.on) return;
if (st.gas) st.speed = Math.min(10, st.speed + 0.25);
else if (st.brake) st.speed = Math.max(0, st.speed - 0.6);
else st.speed = Math.max(0, st.speed - 0.08);
if (st.left) st.x = Math.max(6, st.x - 3);
if (st.right) st.x = Math.min(88, st.x + 3);
st.pos += st.speed * 1.6;
var car = $('#mycar');
if (car) {
car.style.left = st.x + '%';
car.style.transform = 'translateY(' + (Math.sin(st.pos / 40) * 2) + 'px)';
}
var road = $('#road2');
if (road) road.scrollTop = st.pos;
st.cones.forEach(function (c) {
if (!c.hit && Math.abs(c.p - st.pos) < 26 && Math.abs(c.x - st.x) < 12) {
c.hit = true;
S.car.damage = Math.min(100, S.car.damage + 12);
st.speed = Math.max(0, st.speed - 5);
CS.beep(160, 0.18, 'sawtooth');
if (st.on) CS.toast('💥 خبطة! العربية اتضررت');
paintHud();
}
});
DEST.forEach(function (d) {
if (!d.done && st.pos >= d.at) {
d.done = true;
$('#dDest').textContent = d.name;
if (st.on) CS.toast('📍 وصلت ' + d.name);
CS.beep(900, 0.14, 'sine');
S.car.trips += 1;
setTimeout(function () { arrive(d); }, 700);
}
});
DEST.forEach(function (d) { if (st.pos < d.at - 100) d.done = false; });
paintHud();
st.raf = requestAnimationFrame(loop);
}
function arrive(d) {
close();
if (d.id === 'cafe') { if ($('#sceneBtn')) $('#sceneBtn').click(); return; }
if (d.id === 'home') { if ($('#houseBtn')) $('#houseBtn').click(); return; }
if (d.id === 'bank' && window.CSShops) return CSShops.openBank();
if (d.id === 'club' && window.CSSport) return CSSport.open();
}
function repair() {
var cost = Math.round(S.car.damage * 2.5);
if (!cost) { CS.toast('العربية زي الفل'); return; }
if (S.coins < cost) { CS.toast('تصليح العربية محتاج ' + cost + ' 🪙'); return; }
S.coins -= cost; S.car.damage = 0;
CS.paintHud(); CS.save(); paintHud();
CS.toast('🛠️ صلّحت العربية بـ' + cost + ' 🪙');
}
function addParkedCar() {
var stEl = $('#street');
if (!stEl || stEl.querySelector('#parkedCar')) return;
var b = document.createElement('button');
b.id = 'parkedCar'; b.className = 'parkedCar';
b.innerHTML = '🚗<span>اركب</span>';
b.addEventListener('click', function () { open(''); });
stEl.appendChild(b);
}
function rebind() {
var old = $('#driveBtn');
if (!old) return;
var clone = old.cloneNode(true);
old.parentNode.replaceChild(clone, old);
clone.addEventListener('click', function () {
var sheet = $('#daySheet');
if (sheet) sheet.hidden = true;
open('');
});
if (!$('#repairBtn')) {
var r = document.createElement('button');
r.id = 'repairBtn'; r.className = 'btn';
r.textContent = '🛠️ صلّح العربية';
r.style.marginTop = '8px';
r.addEventListener('click', repair);
var hv = $('#houseView');
if (hv) hv.parentNode.insertBefore(r, hv.nextSibling);
}
}
if (document.readyState === 'complete') setTimeout(function () { addParkedCar(); rebind(); }, 1200);
else window.addEventListener('load', function () { setTimeout(function () { addParkedCar(); rebind(); }, 1200); });
setInterval(function () { addParkedCar(); rebind(); }, 3000);
window.CSCar = { open: open, repair: repair };
})();
