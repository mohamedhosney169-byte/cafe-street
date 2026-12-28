(function () {
'use strict';
var $ = function (s) { return document.querySelector(s); };
var S = window.CS.state;
if (!S.police) S.police = { fines: [], wanted: 0, cases: 0, paid: 0 };
var P = S.police;
var peds = [], cool = 0, built = false;
function money(n) { return Math.round(n) + ' 🪙'; }
function total() {
return P.fines.reduce(function (a, f) { return a + f.amount; }, 0);
}
function badge() {
var b = $('#copChip');
if (!b) return;
if (!P.fines.length) { b.hidden = true; return; }
b.hidden = false;
b.innerHTML = '🚓 مخالفات ' + money(total());
b.classList.toggle('bad', P.wanted >= 2);
}
function ticket(reason, amount) {
amount = amount || (25 + Math.floor(Math.random() * 26));
P.fines.push({ reason: reason, amount: amount, at: Date.now() });
P.wanted = Math.min(3, P.wanted + 1);
CS.save(); badge();
CS.beep(220, 0.18, 'square');
CS.toast('🚓 مخالفة: ' + reason + ' — ' + money(amount));
if (P.fines.length >= 3 && P.wanted >= 3) court();
}
function court() {
P.cases += 1;
var fine = total();
S.coins = Math.max(0, S.coins - fine);
P.fines = []; P.wanted = 0; P.paid += fine;
CS.save(); badge(); CS.paintHud();
modal('⚖️ قضية', '<p class="hint">تلات مخالفات من غير دفع = قضية. اتحكم عليك بغرامة ' +
money(fine) + ' واتخصمت من فلوسك.</p><div class="rowline"><span>عدد القضايا</span><b>' + P.cases + '</b></div>');
}
function pay() {
var t = total();
if (!t) { CS.toast('مفيش مخالفات'); return; }
if (S.coins < t) { CS.toast('فلوسك مش كفاية — محتاج ' + money(t)); return; }
S.coins -= t; P.paid += t; P.fines = []; P.wanted = 0;
CS.save(); CS.paintHud(); badge();
CS.toast('✅ دفعت ' + money(t) + ' — سجلك بقى نضيف');
openPanel();
}
function modal(title, html) {
var m = $('#copModal');
if (!m) {
m = document.createElement('div');
m.className = 'modal'; m.id = 'copModal'; m.hidden = true;
m.innerHTML = '<div class="sheet"><h2 id="copTitle"></h2><div id="copBody"></div>' +
'<div class="copRow"><button class="btn primary" id="copPay">ادفع المخالفات</button>' +
'<button class="btn" id="copClose">اقفل</button></div></div>';
document.body.appendChild(m);
$('#copClose').addEventListener('click', function () { m.hidden = true; });
$('#copPay').addEventListener('click', pay);
}
$('#copTitle').textContent = title;
$('#copBody').innerHTML = html;
m.hidden = false;
}
function openPanel() {
var rows = P.fines.length
? P.fines.map(function (f) {
return '<div class="rowline"><span>' + f.reason + '</span><b>' + money(f.amount) + '</b></div>';
}).join('')
: '<p class="hint">مفيش مخالفات عليك دلوقتي. خلي بالك وانت بتجري في الشارع.</p>';
modal('🚓 سجل الشرطة', rows +
'<div class="rowline"><span>المطلوب دفعه</span><b>' + money(total()) + '</b></div>' +
'<div class="rowline"><span>مستوى المطاردة</span><b>' + '⭐'.repeat(P.wanted) + '</b></div>' +
'<div class="rowline"><span>قضايا سابقة</span><b>' + P.cases + '</b></div>' +
'<div class="rowline"><span>دفعت قبل كده</span><b>' + money(P.paid) + '</b></div>');
}
function spawnPeds() {
var scene = $('#walkScene');
if (!scene || scene.hidden) return;
if (peds.length >= 3) return;
var el = document.createElement('div');
el.className = 'w-ped';
var x = 6 + Math.random() * 84;
var dir = Math.random() < 0.5 ? 1 : -1;
el.style.left = x + '%';
el.innerHTML = '<svg viewBox="0 0 24 44" width="100%" height="100%">' +
'<circle cx="12" cy="7" r="5" fill="#f0c49a"/><rect x="7" y="13" width="10" height="17" rx="4" fill="' +
['#6b7f9e', '#9e6b7f', '#6b9e7f', '#9e946b'][Math.floor(Math.random() * 4)] + '"/>' +
'<rect x="8" y="30" width="3" height="12" fill="#2b3f37"/><rect x="13" y="30" width="3" height="12" fill="#2b3f37"/></svg>';
scene.appendChild(el);
peds.push({ el: el, x: x, dir: dir });
}
function tick() {
var scene = $('#walkScene');
var me = $('#wMe');
if (!scene || !me || scene.hidden) return;
var running = me.classList.contains('running');
var px = parseFloat(me.style.left || '50');
peds.forEach(function (p) {
p.x += p.dir * (running ? 0.55 : 0.35);
if (p.x < 4) { p.x = 4; p.dir = 1; }
if (p.x > 92) { p.x = 92; p.dir = -1; }
p.el.style.left = p.x + '%';
p.el.style.transform = 'scaleX(' + (p.dir > 0 ? 1 : -1) + ')';
if (running && Date.now() > cool && Math.abs(p.x - px) < 4) {
cool = Date.now() + 6000;
ticket('خبطت واحد وانت بتجري في الشارع', 30 + Math.floor(Math.random() * 21));
p.dir = p.dir * -1;
}
});
}
function addBits() {
var bar = document.querySelector('.daybar');
if (bar && !$('#copChip')) {
var b = document.createElement('button');
b.id = 'copChip'; b.className = 'hudchip'; b.hidden = true;
b.addEventListener('click', openPanel);
bar.appendChild(b);
}
badge();
}
if (!built) {
built = true;
if (document.readyState === 'complete') setTimeout(addBits, 1600);
else window.addEventListener('load', function () { setTimeout(addBits, 1600); });
setInterval(addBits, 4000);
setInterval(spawnPeds, 4000);
setInterval(tick, 220);
}
window.CSPolice = { ticket: ticket, open: openPanel, pay: pay, court: court, state: P };
})();
