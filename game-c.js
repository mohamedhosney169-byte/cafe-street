(function () {
'use strict';
var $ = function (s) { return document.querySelector(s); };
var S = window.CS.state;
if (!S.outfit) S.outfit = 'casual';
if (!S.phone) S.phone = 'old';
if (typeof S.bank !== 'number') S.bank = 0;
if (typeof S.bankOpen !== 'boolean') S.bankOpen = false;
var CLOTHES = [
{ id: 'casual', name: 'هدوم عادية', price: 0, look: 'عادي', bonus: 0 },
{ id: 'clean', name: 'هدوم نضيفة', price: 120, look: 'مرتب', bonus: 8 },
{ id: 'formal', name: 'بدلة رسمي', price: 380, look: 'رسمي', bonus: 18 }
];
var PHONES = [
{ id: 'old', name: 'موبايل قديم', price: 0, unlock: 'مكالمات بس' },
{ id: 'smart', name: 'موبايل ذكي', price: 450, unlock: 'شغل التوصيل والأونلاين' },
{ id: 'pro', name: 'موبايل محترم', price: 950, unlock: 'شغل البنك والشغل المكتبي' }
];
function clothingBonus() {
var b = 0;
CLOTHES.forEach(function (c) { if (c.id === S.outfit) b = c.bonus; });
return b;
}
function phoneTier() { return S.phone === 'pro' ? 2 : S.phone === 'smart' ? 1 : 0; }
function sheet(id, title) {
var m = $('#' + id);
if (m) return m;
m = document.createElement('div');
m.className = 'modal'; m.id = id; m.hidden = true;
m.innerHTML = '<div class="sheet"><h2>' + title + '</h2><div id="' + id + 'Body"></div>' +
'<button class="btn ghost" data-close="' + id + '">قفل</button></div>';
document.body.appendChild(m);
m.addEventListener('click', function (e) { if (e.target === m) m.hidden = true; });
m.querySelector('[data-close]').addEventListener('click', function () { m.hidden = true; });
return m;
}
function openClothes() {
var m = sheet('shopClothes', '👕 محل هدوم');
$('#shopClothesBody').innerHTML = CLOTHES.map(function (c) {
var owned = S.outfit === c.id;
return '<div class="up"><div class="ic">' + (c.id === 'formal' ? '🤵' : c.id === 'clean' ? '👕' : '👖') + '</div>' +
'<div class="tx"><div class="t">' + c.name + (owned ? ' — لابسها' : '') + '</div>' +
'<div class="d">الشكل: ' + c.look + ' · فرصة القبول +' + c.bonus + '%</div></div>' +
'<button data-cloth="' + c.id + '"' + (owned ? ' disabled' : '') + '>' + (c.price ? c.price + ' 🪙' : 'عندك') + '</button></div>';
}).join('') + '<p class="hint">الهدوم الرسمي بتفرق في مقابلة الشغل والبنك. عادي كفاية للكافيه.</p>';
Array.prototype.forEach.call($('#shopClothesBody').querySelectorAll('button[data-cloth]'), function (b) {
b.addEventListener('click', function () { buyCloth(b.getAttribute('data-cloth')); });
});
m.hidden = false;
}
function buyCloth(id) {
var c = null;
CLOTHES.forEach(function (x) { if (x.id === id) c = x; });
if (!c) return;
if (S.coins < c.price) { CS.toast('محتاج ' + (c.price - S.coins) + ' 🪙 كمان'); return; }
S.coins -= c.price; S.outfit = c.id;
CS.paintHud(); CS.save(); openClothes();
CS.toast('👕 لبست ' + c.name); CS.beep(760, 0.12, 'sine');
}
function openPhone() {
var m = sheet('shopPhone', '📱 محل موبايلات');
$('#shopPhoneBody').innerHTML = PHONES.map(function (p) {
var owned = S.phone === p.id;
return '<div class="up"><div class="ic">' + (p.id === 'pro' ? '📱' : p.id === 'smart' ? '📲' : '☎️') + '</div>' +
'<div class="tx"><div class="t">' + p.name + (owned ? ' — معاك' : '') + '</div>' +
'<div class="d">' + p.unlock + '</div></div>' +
'<button data-phone="' + p.id + '"' + (owned ? ' disabled' : '') + '>' + (p.price ? p.price + ' 🪙' : 'عندك') + '</button></div>';
}).join('') + '<p class="hint">الموبايل الأحسن بيفتح شغل أحسن (توصيل، بنك، شغل مكتبي).</p>';
Array.prototype.forEach.call($('#shopPhoneBody').querySelectorAll('button[data-phone]'), function (b) {
b.addEventListener('click', function () { buyPhone(b.getAttribute('data-phone')); });
});
m.hidden = false;
}
function buyPhone(id) {
var p = null;
PHONES.forEach(function (x) { if (x.id === id) p = x; });
if (!p) return;
if (S.coins < p.price) { CS.toast('محتاج ' + (p.price - S.coins) + ' 🪙 كمان'); return; }
S.coins -= p.price; S.phone = p.id;
CS.paintHud(); CS.save(); openPhone();
CS.toast('📱 جبت ' + p.name); CS.beep(820, 0.12, 'sine');
}
function openBank() {
var m = sheet('bankModal', '🏦 البنك');
var canOpen = S.outfit !== 'casual' && S.record.length === 0;
$('#bankModalBody').innerHTML =
(S.bankOpen
? '<div class="rowline"><span>رصيدك في البنك</span><b>' + Math.round(S.bank) + ' 🪙</b></div>' +
'<div class="rowline"><span>كاش معاك</span><b>' + Math.round(S.coins) + ' 🪙</b></div>' +
'<div class="bankRow"><button class="btn" id="dep">إيداع 50</button><button class="btn" id="wd">سحب 50</button><button class="btn" id="tr">تحويل 30</button></div>' +
'<p class="hint">الكاش اللي معاك ممكن يتسرق — اللي في البنك أأمن.</p>'
: '<p class="hint">فتح حساب محتاج شكل مرتب (مش هدوم عادية) وملف نضيف من غير قضايا.</p>' +
'<div class="rowline"><span>هدومك</span><b>' + (S.outfit === 'casual' ? 'عادية ❌' : 'مرتبة ✅') + '</b></div>' +
'<div class="rowline"><span>ملفك</span><b>' + (S.record.length ? S.record.length + ' قضية ❌' : 'نضيف ✅') + '</b></div>' +
'<button class="btn primary" id="openAcct"' + (canOpen ? '' : ' disabled') + '>افتح حساب</button>');
if (S.bankOpen) {
$('#dep').addEventListener('click', function () { move(50, true); });
$('#wd').addEventListener('click', function () { move(50, false); });
$('#tr').addEventListener('click', function () { transfer(30); });
} else if ($('#openAcct')) {
$('#openAcct').addEventListener('click', function () {
if (!canOpen) return;
S.bankOpen = true; S.bank = 0; CS.save(); openBank();
CS.toast('🏦 الحساب اتفتح'); CS.beep(900, 0.14, 'sine');
});
}
m.hidden = false;
}
function move(amount, deposit) {
if (deposit) {
if (S.coins < amount) { CS.toast('مش معاك كفاية'); return; }
S.coins -= amount; S.bank += amount;
} else {
if (S.bank < amount) { CS.toast('الرصيد مش كفاية'); return; }
S.bank -= amount; S.coins += amount;
}
CS.paintHud(); CS.save(); openBank();
CS.toast((deposit ? 'إيداع ' : 'سحب ') + amount + ' 🪙');
}
function transfer(amount) {
if (S.bank < amount) { CS.toast('الرصيد مش كفاية'); return; }
S.bank -= amount;
CS.save(); openBank();
CS.toast('💸 حوّلت ' + amount + ' 🪙 لصاحبك من غير ما تخرج من البيت');
}
window.CSShops = { openClothes: openClothes, openPhone: openPhone, openBank: openBank, clothingBonus: clothingBonus, phoneTier: phoneTier };
window.CSClothes = { open: openClothes };
document.addEventListener('click', function (e) {
var b = e.target.closest ? e.target.closest('[data-shop]') : null;
if (!b) return;
var id = b.getAttribute('data-shop');
if (id === 'clothes') openClothes();
if (id === 'phone') openPhone();
if (id === 'bank') openBank();
}, true);
})();
;
(function () {
'use strict';
var $ = function (s) { return document.querySelector(s); };
var S = window.CS.state;
if (!Array.isArray(S.tables)) S.tables = [null, null, null, null];
var l = document.createElement('link');
l.rel = 'stylesheet'; l.href = 'cafe.css';
if (!window.__INLINE__) document.head.appendChild(l);
function cafeHTML() {
var tables = S.tables.map(function (t, i) {
return '<div class="cf-table' + (t ? ' full' : '') + '" data-t="' + i + '" style="left:' + (10 + i * 22) + '%">' +
'<span class="tbl"></span>' +
'<span class="chair c1"></span><span class="chair c2"></span>' +
(t ? '<span class="guest">🧍</span><span class="cupOn">☕</span>' : '') +
'</div>';
}).join('');
return '' +
'<div class="cf-room">' +
'<div class="cf-wall"></div>' +
'<div class="cf-floor"></div>' +
'<div class="cf-door"><span></span></div>' +
'<div class="cf-window"></div>' +
'<div class="cf-board"><b>منيو الكافيه</b><i>قهوة 10</i><i>شاي 7</i><i>كابتشينو 16</i></div>' +
tables +
'<div class="cf-waiter" id="cfWaiter"><svg viewBox="0 0 60 92" width="100%" height="100%">' +
'<ellipse cx="30" cy="88" rx="15" ry="4" fill="#00000022"/>' +
'<rect x="16" y="42" width="28" height="34" rx="11" fill="#2b3f37"/>' +
'<rect x="24" y="44" width="12" height="26" rx="4" fill="#f3e3c3" opacity=".9"/>' +
'<rect x="7" y="46" width="9" height="20" rx="4.5" fill="#e8b98c"/>' +
'<rect x="44" y="46" width="9" height="20" rx="4.5" fill="#e8b98c"/>' +
'<circle cx="30" cy="26" r="13" fill="#f0c49a"/>' +
'<path d="M17 22c0-9 6-13 13-13s13 4 13 13c0 0-6-5-13-5s-13 5-13 5z" fill="#2b1a10"/>' +
'<circle cx="25" cy="26" r="1.6" fill="#241608"/><circle cx="35" cy="26" r="1.6" fill="#241608"/>' +
'<path d="M26 32q4 3 8 0" stroke="#241608" stroke-width="1.4" fill="none"/>' +
'<rect x="6" y="38" width="48" height="4" rx="2" fill="#8d99a6"/>' +
'</svg><span class="tray">🥤</span></div>' +
'<div class="cf-queue" id="cfQueue"></div>' +
'<div class="cf-hint">لما تجهّز مشروب في المطبخ، المندوب بيمشي بيه للطربيزة</div>' +
'</div>';
}
function paint() {
var box = $('#cafeScene');
if (!box) return;
box.innerHTML = cafeHTML();
paintQueue();
}
function paintQueue() {
var q = $('#cfQueue');
if (!q) return;
var waiting = (S.customers || []).length;
var free = S.tables.filter(function (t) { return !t; }).length;
q.innerHTML = waiting
? '<b>مستنيين: ' + waiting + '</b><span>' + (free ? 'فيه ' + free + ' طربيزة فاضية' : 'الطربيزات كلها مليانة — بيستنوا بره') + '</span>'
: '<b>الصالة هادية</b><span>استنى زباين تدخل</span>';
}
function deliver(tableIdx) {
var w = $('#cfWaiter');
if (!w) return;
w.classList.add('walking');
w.style.left = (10 + tableIdx * 22) + '%';
setTimeout(function () {
w.classList.remove('walking');
w.style.left = '6%';
CS.beep(700, 0.09, 'triangle');
}, 900);
}
window.CSOn = window.CSOn || {};
var prevServe = window.CSOn.serve;
window.CSOn.serve = function (d) {
var idx = S.tables.indexOf(null);
if (idx === -1) idx = 0;
var c = (S.customers && S.customers[0]) || null;
S.tables[idx] = (c && c.name) || 'زبون';
CS.save();
deliver(idx);
setTimeout(function () { paint(); }, 950);
if (prevServe) prevServe(d);
};
setInterval(function () {
if (!S.tables.some(function (t) { return t; })) return;
if (Math.random() < 0.34) {
var i = S.tables.findIndex(function (t) { return t; });
if (i > -1) {
S.tables[i] = null;
CS.save();
if ($('#cafeScene') && !$('#cafeScene').hidden) paint();
}
}
}, 6000);
var inCafe = false;
function setCafe(on) {
var box = $('#cafeScene');
if (!box) return;
inCafe = on;
['#street', '#queue', '.bar', '.counter', '#kitchen'].forEach(function (sel) {
var el = $(sel);
if (el) el.hidden = on ? true : (sel === '#kitchen' ? true : false);
});
box.hidden = !on;
if (on) { paint(); }
var b = $('#cafeBtn');
if (b) b.classList.toggle('on', on);
CS.beep(on ? 620 : 480, 0.09, 'sine');
}
function buildScene() {
if ($('#cafeScene')) return;
var s = document.createElement('section');
s.className = 'cafeScene'; s.id = 'cafeScene'; s.hidden = true;
var app = document.querySelector('.app');
var street = $('#street');
if (street && street.parentNode) street.parentNode.insertBefore(s, street.nextSibling);
else app.appendChild(s);
var btn = document.createElement('button');
btn.id = 'cafeBtn'; btn.className = 'nav-btn';
btn.innerHTML = '<span>🪑</span>الصالة';
var foot = document.querySelector('.foot');
if (foot) foot.insertBefore(btn, foot.children[1] || null);
btn.addEventListener('click', function () { setCafe(!inCafe); });
}
if (document.readyState === 'complete') setTimeout(buildScene, 900);
else window.addEventListener('load', function () { setTimeout(buildScene, 900); });
window.CSCafe = { paint: paint, open: function () { setCafe(true); } };
})();
;
(function () {
'use strict';
var $ = function (s) { return document.querySelector(s); };
var S = window.CS.state;
if (!S.sport) S.sport = { member: false, matches: 0, goals: 0, wins: 0 };
if (typeof S.rep !== 'number') S.rep = 0;
function canApply() {
return !S.sport.member && S.record.length === 0 && (window.CSShops ? CSShops.phoneTier() >= 1 : true);
}
function sheet(id, title) {
var m = $('#' + id);
if (m) return m;
m = document.createElement('div');
m.className = 'modal'; m.id = id; m.hidden = true;
m.innerHTML = '<div class="sheet"><h2>' + title + '</h2><div id="' + id + 'Body"></div>' +
'<button class="btn ghost" data-close="' + id + '">قفل</button></div>';
document.body.appendChild(m);
m.addEventListener('click', function (e) { if (e.target === m) m.hidden = true; });
m.querySelector('[data-close]').addEventListener('click', function () { m.hidden = true; });
return m;
}
function openClub() {
var m = sheet('sportModal', '🏅 النادي الرياضي');
var body = $('#sportModalBody');
if (!S.sport.member) {
body.innerHTML =
'<p class="hint">النادي بياخد لاعبين بملف نضيف وموبايل يقدر يتواصل بيه.</p>' +
'<div class="rowline"><span>ملفك</span><b class="' + (S.record.length ? 'bad' : 'ok') + '">' + (S.record.length ? S.record.length + ' قضية' : 'نضيف') + '</b></div>' +
'<div class="rowline"><span>موبايلك</span><b>' + (window.CSShops && CSShops.phoneTier() >= 1 ? 'مناسب ✅' : 'قديم ❌') + '</b></div>' +
'<button class="btn primary" id="applySport"' + (canApply() ? '' : ' disabled') + '>قدّم في النادي</button>';
if ($('#applySport')) $('#applySport').addEventListener('click', function () {
if (!canApply()) return;
S.sport.member = true; S.rep += 5; CS.save(); openClub();
CS.toast('🏅 اتقبلت في النادي'); CS.beep(940, 0.16, 'sine');
});
} else {
body.innerHTML =
'<div class="rowline"><span>ماتشات</span><b>' + S.sport.matches + '</b></div>' +
'<div class="rowline"><span>أهداف</span><b>' + S.sport.goals + '</b></div>' +
'<div class="rowline"><span>فوز</span><b>' + S.sport.wins + '</b></div>' +
'<div class="rowline"><span>شهرتك</span><b>' + Math.round(S.rep) + '</b></div>' +
'<button class="btn primary" id="playMatch">⚽ العب ماتش</button>' +
'<p class="hint">اضرب الكورة في المنطقة الخضرا 3 مرات. كل هدف بيجيب فلوس وشهرة.</p>';
if ($('#playMatch')) $('#playMatch').addEventListener('click', playMatch);
}
m.hidden = false;
}
var match = null;
function playMatch() {
var m = $('#sportModal');
m.hidden = true;
var o = $('#matchOverlay');
if (!o) {
o = document.createElement('div');
o.className = 'overlay'; o.id = 'matchOverlay'; o.hidden = true;
o.innerHTML = '<div class="carhud"><span>⚽ <b id="mScore">0</b>/3</span><span>دقة: <b id="mAcc">0</b>%</span>' +
'<button id="mExit" class="hud-btn">✖</button></div>' +
'<div class="pitch"><div class="goal"></div><div class="zone"></div><div class="ball" id="mBall">⚽</div>' +
'<div class="keeper">🧤</div></div>' +
'<button class="bigbtn" id="mShoot">اضرب!</button>';
document.body.appendChild(o);
$('#mShoot').addEventListener('click', shoot);
$('#mExit').addEventListener('click', function () { stopMatch(); o.hidden = true; });
}
o.hidden = false;
$('#mScore').textContent = '0';
$('#mAcc').textContent = '0';
match = { shots: 0, goals: 0, pos: 0, dir: 1, t: null };
match.t = setInterval(function () {
match.pos += match.dir * 3;
if (match.pos > 100) { match.pos = 100; match.dir = -1; }
if (match.pos < 0) { match.pos = 0; match.dir = 1; }
var b = $('#mBall');
if (b) b.style.insetInlineStart = match.pos + '%';
}, 16);
}
function shoot() {
if (!match || match.shots >= 3) return;
var inZone = match.pos >= 42 && match.pos <= 62;
match.shots += 1;
if (inZone) match.goals += 1;
$('#mScore').textContent = match.goals;
$('#mAcc').textContent = Math.round((match.goals / match.shots) * 100);
CS.beep(inZone ? 980 : 220, 0.12, inZone ? 'sine' : 'sawtooth');
var b = $('#mBall');
if (b) { b.classList.add('kick'); setTimeout(function () { b.classList.remove('kick'); }, 220); }
if (match.shots >= 3) setTimeout(stopMatch, 400);
}
function stopMatch() {
if (!match) return;
clearInterval(match.t);
var goals = match.goals;
match = null;
$('#matchOverlay').hidden = true;
S.sport.matches += 1;
S.sport.goals += goals;
var win = goals >= 2;
if (win) S.sport.wins += 1;
var pay = goals * 18 + (win ? 40 : 0);
S.coins += pay;
S.rep += goals * 2 + (win ? 4 : 0);
S.points += goals * 5;
CS.paintHud(); CS.save();
CS.toast((win ? '🏆 كسبت الماتش' : '⚽ خلصت الماتش') + ' — ' + goals + ' أهداف و+' + pay + ' 🪙');
openClub();
}
document.addEventListener('click', function (e) {
var b = e.target.closest ? e.target.closest('[data-shop]') : null;
if (b && b.getAttribute('data-shop') === 'club') openClub();
}, true);
window.CSSport = { open: openClub, canApply: canApply };
})();
;
(function () {
'use strict';
var $ = function (s) { return document.querySelector(s); };
var S = window.CS.state;
if (!S.family) S.family = { married: false, spouse: '', kids: 0 };
var DOWRY = 800, KID_COST = 500;
function dailyCost() {
var f = S.family;
return (f.married ? 60 : 0) + f.kids * 45;
}
function canMarry() {
return !S.family.married && S.coins >= DOWRY && S.rep >= 25 && S.record.length === 0 && (S.home && (3 - S.home.trash) >= 3);
}
function sheet(id, title) {
var m = $('#' + id);
if (m) return m;
m = document.createElement('div');
m.className = 'modal'; m.id = id; m.hidden = true;
m.innerHTML = '<div class="sheet"><h2>' + title + '</h2><div id="' + id + 'Body"></div>' +
'<button class="btn ghost" data-close="' + id + '">قفل</button></div>';
document.body.appendChild(m);
m.addEventListener('click', function (e) { if (e.target === m) m.hidden = true; });
m.querySelector('[data-close]').addEventListener('click', function () { m.hidden = true; });
return m;
}
var CANDIDATES = ['سلمى', 'نورا', 'هبة'];
function openFamily() {
var m = sheet('familyModal', '👨‍👩‍👦 العيلة');
var f = S.family;
var body = $('#familyModalBody');
if (!f.married) {
body.innerHTML =
'<p class="hint">الجواز محتاج فلوس، شقة نضيفة، وسمعة كويسة (25) وملف من غير قضايا.</p>' +
'<div class="rowline"><span>فلوسك</span><b class="' + (S.coins >= DOWRY ? 'ok' : 'bad') + '">' + Math.round(S.coins) + ' / ' + DOWRY + '</b></div>' +
'<div class="rowline"><span>سمعتك</span><b class="' + (S.rep >= 25 ? 'ok' : 'bad') + '">' + Math.round(S.rep) + ' / 25</b></div>' +
'<div class="rowline"><span>شقتك نضيفة</span><b>' + (S.home && (3 - S.home.trash) >= 3 ? 'أيوة ✅' : 'لسه ❌') + '</b></div>' +
'<div class="rowline"><span>ملفك</span><b class="' + (S.record.length ? 'bad' : 'ok') + '">' + (S.record.length ? S.record.length + ' قضية' : 'نضيف') + '</b></div>' +
'<button class="btn primary" id="marryBtn"' + (canMarry() ? '' : ' disabled') + '>اتجوّز (' + DOWRY + ' 🪙)</button>';
if ($('#marryBtn')) $('#marryBtn').addEventListener('click', function () {
if (!canMarry()) return;
f.married = true;
f.spouse = CANDIDATES[Math.floor(Math.random() * CANDIDATES.length)];
S.coins -= DOWRY; S.rep += 10; S.points += 60;
CS.paintHud(); CS.save(); openFamily();
CS.toast('💍 اتجوزت ' + f.spouse + ' — مبروك!');
CS.beep(1040, 0.2, 'sine');
});
} else {
body.innerHTML =
'<div class="rowline"><span>مراتك</span><b>' + f.spouse + '</b></div>' +
'<div class="rowline"><span>عيال</span><b>' + f.kids + '</b></div>' +
'<div class="rowline"><span>مصاريف البيت في اليوم</span><b>' + dailyCost() + ' 🪙</b></div>' +
'<button class="btn primary" id="kidBtn"' + (S.coins >= KID_COST ? '' : ' disabled') + '>خلفوا طفل (' + KID_COST + ' 🪙)</button>' +
'<p class="hint">كل طفل بيزوّد مصاريف اليوم، فمحتاج تكسب أكتر وتاخد ترقيات.</p>';
if ($('#kidBtn')) $('#kidBtn').addEventListener('click', function () {
if (S.coins < KID_COST) return;
S.coins -= KID_COST; f.kids += 1; S.points += 30;
CS.paintHud(); CS.save(); openFamily();
CS.toast('👶 اتولد طفل جديد — مصاريفك زادت');
});
}
m.hidden = false;
}
var prevSleep = window.CSSleep;
window.CSSleep = function () {
if (prevSleep) prevSleep();
var cost = dailyCost();
if (!cost) return;
if (S.coins >= cost) { S.coins -= cost; }
else { S.coins = 0; S.cafeCash = Math.max(0, (S.cafeCash || 0) - 40); }
CS.paintHud(); CS.save();
CS.toast('🏠 مصاريف البيت: ' + cost + ' 🪙');
};
function addBtn() {
var hv = $('#houseView');
if (!hv || $('#familyBtn2')) return;
var b = document.createElement('button');
b.id = 'familyBtn2'; b.className = 'btn';
b.style.marginTop = '8px';
b.textContent = '👨‍👩‍👦 العيلة والجواز';
b.addEventListener('click', function () { $('#houseModal').hidden = true; openFamily(); });
hv.parentNode.insertBefore(b, hv.nextSibling);
}
setInterval(addBtn, 1500);
window.CSFamily = { open: openFamily, dailyCost: dailyCost };
})();
;
(function () {
'use strict';
var $ = function (s) { return document.querySelector(s); };
var S = window.CS.state;
function scene() {
if ($('#kitchen') && !$('#kitchen').hidden) return 'kitchen';
if ($('#cafeScene') && !$('#cafeScene').hidden) return 'cafe';
if ($('#matchOverlay') && !$('#matchOverlay').hidden) return 'match';
return 'street';
}
function night() { var h = (S.dayMin || 480) / 60; return h < 6.5 || h >= 19; }
setInterval(function () {
if (!S.sound || !window.CSAmb) return;
if (document.hidden) return;
var sc = scene();
var r = Math.random();
if (sc === 'street') {
if (r < 0.28) CSAmb('horn');
else if (r < 0.5) CSAmb('pass');
else if (r < 0.62) CSAmb('chatter');
} else if (sc === 'cafe' || sc === 'kitchen') {
if (r < 0.35) CSAmb('chatter');
else if (r < 0.45) CSAmb('cup');
} else if (sc === 'match' && r < 0.4) {
CSAmb('whistle');
}
}, 4200);
setInterval(function () {
if (window.CSAudio && S.sound) {
CSAmb && 0;
if (night()) CSAudio.setMusic(Math.min(S.vol.music, 35) / 100);
else CSAudio.setMusic(S.vol.music / 100);
}
}, 8000);
})();
