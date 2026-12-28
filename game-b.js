(function () {
'use strict';
var $ = function (s) { return document.querySelector(s); };
var S = window.CS.state;
if (!S.home) S.home = { trash: 3, dishes: 1, clothes: 1, bed: 0 };
if (typeof S.energy !== 'number') S.energy = 60;
if (typeof S.taskIdx !== 'number') S.taskIdx = 0;
if (!window.__INLINE__) {
var l = document.createElement('link');
l.rel = 'stylesheet'; l.href = 'home.css';
document.head.appendChild(l);
}
function cleanPct() {
var h = S.home;
var done = (3 - h.trash) + (1 - h.dishes) + (1 - h.clothes) + h.bed;
return Math.round((done / 6) * 100);
}
function flatHTML() {
var h = S.home;
return '' +
'<div class="flat" id="flatRoom">' +
'<div class="fl-wall"></div>' +
'<div class="fl-window"></div>' +
'<div class="fl-floor"></div>' +
'<div class="fl-bed' + (h.bed ? ' made' : '') + '" data-act="bed"><span></span></div>' +
'<div class="fl-sink" data-act="dishes"><span class="plates' + (h.dishes ? ' gone' : '') + '"></span></div>' +
'<div class="fl-clothes' + (h.clothes ? ' gone' : '') + '" data-act="clothes"></div>' +
(h.trash > 0 ? '<div class="fl-trash" data-act="trash"><b>🗑️</b><i>' + h.trash + '</i></div>' : '') +
'<div class="fl-tip">دوس على أي حاجة وسخة تنضّفها</div>' +
'</div>';
}
function paintFlat() {
var box = $('#houseView');
if (!box) return;
var pct = cleanPct();
box.innerHTML = flatHTML() +
'<div class="cleanbar"><i style="width:' + pct + '%"></i><span>نضافة الشقة ' + pct + '%</span></div>' +
'<div class="rowline"><span>⚡ طاقتك</span><b>' + Math.round(S.energy) + '/100</b></div>' +
'<p class="hint">كل ما تنضّف الشقة أكتر، كل ما تنام أحسن وتصحى بطاقة أعلى — والطاقة بتزوّد البقشيش.</p>';
Array.prototype.forEach.call(box.querySelectorAll('[data-act]'), function (el) {
el.addEventListener('click', function () { clean(el.getAttribute('data-act'), el); });
});
}
function clean(act, el) {
var h = S.home, changed = false;
if (act === 'trash' && h.trash > 0) { h.trash--; changed = true; }
if (act === 'dishes' && !h.dishes) { h.dishes = 1; changed = true; }
if (act === 'clothes' && !h.clothes) { h.clothes = 1; changed = true; }
if (act === 'bed' && !h.bed) { h.bed = 1; changed = true; }
if (!changed) { CS.toast('ده نضيف خلاص'); return; }
CS.beep(620 + Math.random() * 200, 0.08, 'triangle');
if (el) { el.classList.add('gone'); }
CS.save();
setTimeout(paintFlat, 220);
if (cleanPct() === 100) { CS.toast('👏 الشقة بقت نضيفة — نومك هيريّحك أكتر'); CS.beep(980, 0.16, 'sine'); }
if (window.CSTasks) CSTasks.check();
}
function openFlat() {
var m = $('#houseModal');
if (!m) return;
var h2 = m.querySelector('h2'); if (h2) h2.textContent = '🏠 شقتك';
var hint = m.querySelector('.hint'); if (hint) hint.textContent = 'نضّف الشقة حاجة حاجة — النضافة بتخلي نومك يريّحك أكتر.';
paintFlat();
m.hidden = false;
}
var hb = $('#houseBtn');
if (hb) hb.addEventListener('click', openFlat);
var ch = $('#closeHouse');
if (ch) ch.addEventListener('click', function () { $('#houseModal').hidden = true; });
var dayHook = window.CSOn || {};
window.CSOn = dayHook;
var oldServe = dayHook.serve;
dayHook.serve = function (d) {
if (S.energy >= 80 && d && d.total) { S.coins += Math.round(d.total * 0.1); CS.paintHud(); }
if (oldServe) oldServe(d);
if (window.CSTasks) CSTasks.check();
};
var oldLevel = dayHook.level;
dayHook.level = function (d) { if (oldLevel) oldLevel(d); if (window.CSTasks) CSTasks.check(); };
window.CSSleep = function () {
var pct = cleanPct();
S.energy = Math.min(100, 45 + Math.round(pct * 0.55));
S.home = { trash: 3, dishes: 1, clothes: 1, bed: 0 };
CS.save();
paintFlat();
};
var STEPS = [
{ id: 'clean', t: 'نضّف شقتك كلها', hint: 'دوس على الزبالة والمواعين والهدوم والسرير في شقتك.', goal: 100, val: function () { return cleanPct(); }, go: openFlat, goTxt: 'روح للشقة' },
{ id: 'serve3', t: 'اخدم 3 زباين في الكافيه', hint: 'من زر «المطبخ»: حضّر المشروب اللي الزبون طلبه وقدّمه.', goal: 3, val: function () { return S.served; }, go: function () { if ($('#sceneBtn')) $('#sceneBtn').click(); }, goTxt: 'روح للمطبخ' },
{ id: 'upgrade', t: 'اشتري أول تطوير للكافيه', hint: 'من زر «تطويرات» اشتري ماكينة أو كرسي.', goal: 1, val: function () { return Object.keys(S.up || {}).length; }, go: function () { if ($('#upgradeBtn')) $('#upgradeBtn').click(); }, goTxt: 'افتح التطويرات' },
{ id: 'day2', t: 'خلّص يوم كامل في الكافيه', hint: 'الكافيه بيقفل 10 بالليل، وبعدها تركب العربية وتنام.', goal: 2, val: function () { return S.day; }, go: null, goTxt: '' },
{ id: 'coins', t: 'اوصل 150 عملة', hint: 'البقشيش بيزيد لو قدّمت بسرعة.', goal: 150, val: function () { return S.coins; }, go: null, goTxt: '' },
{ id: 'clean2', t: 'نم في شقة نضيفة 100%', hint: 'نضّف كل حاجة قبل ما تنام عشان تصحى بطاقة عالية.', goal: 100, val: function () { return cleanPct(); }, go: openFlat, goTxt: 'روح للشقة' }
];
function curStep() { return STEPS[Math.min(S.taskIdx, STEPS.length - 1)]; }
function stepDone(s) { return s.val() >= s.goal; }
function paintTaskChip() {
var chip = $('#taskChip');
if (!chip) return;
var s = curStep();
var done = stepDone(s);
chip.innerHTML = '🎯 ' + (done ? 'خلّصت: ' + s.t : s.t) + ' <b>' + Math.min(s.val(), s.goal) + '/' + s.goal + '</b>';
chip.classList.toggle('done', done);
}
function advance() {
var s = curStep();
if (!stepDone(s)) return;
if (S.taskIdx < STEPS.length - 1) {
S.taskIdx++;
CS.save();
CS.toast('✅ مهمة خلصت — الجاية: ' + curStep().t);
CS.beep(920, 0.14, 'sine');
S.points += 25; S.coins += 30;
CS.paintHud(); CS.save();
paintTaskChip();
if ($('#taskModal') && !$('#taskModal').hidden) paintTaskSheet();
}
}
function paintTaskSheet() {
var s = curStep();
$('#taskBody').innerHTML =
'<div class="taskBig">' + s.t + '</div>' +
'<div class="pbar" style="margin:8px 0"><i style="width:' + Math.round(Math.min(1, s.val() / s.goal) * 100) + '%"></i></div>' +
'<div class="rowline"><span>التقدم</span><b>' + Math.min(s.val(), s.goal) + ' / ' + s.goal + '</b></div>' +
'<p class="hint">' + s.hint + '</p>' +
(s.go && s.goTxt ? '<button class="btn primary" id="taskGo">' + s.goTxt + '</button>' : '');
var g = $('#taskGo');
if (g) g.addEventListener('click', function () { $('#taskModal').hidden = true; s.go(); });
}
function ensureTaskModal() {
var m = $('#taskModal');
if (m) return m;
m = document.createElement('div');
m.className = 'modal'; m.id = 'taskModal'; m.hidden = true;
m.innerHTML = '<div class="sheet"><h2>🎯 مهمتك دلوقتي</h2><div id="taskBody"></div>' +
'<button class="btn ghost" id="taskClose">قفل</button></div>';
document.body.appendChild(m);
m.addEventListener('click', function (e) { if (e.target === m) m.hidden = true; });
$('#taskClose').addEventListener('click', function () { m.hidden = true; });
return m;
}
function openTasks() {
var m = ensureTaskModal();
paintTaskSheet();
m.hidden = false;
}
window.CSTasks = { check: function () { advance(); paintTaskChip(); } };
function addChip() {
var bar = document.querySelector('.daybar');
if (bar && !$('#taskChip')) {
var b = document.createElement('button');
b.id = 'taskChip'; b.className = 'taskChip';
b.addEventListener('click', openTasks);
bar.appendChild(b);
}
paintTaskChip();
}
setInterval(function () { advance(); paintTaskChip(); }, 1000);
if (document.readyState === 'complete') setTimeout(addChip, 600);
else window.addEventListener('load', function () { setTimeout(addChip, 600); });
})();
;
(function () {
'use strict';
var $ = function (s) { return document.querySelector(s); };
var S = window.CS.state;
if (!window.__INLINE__) {
var l = document.createElement('link');
l.rel = 'stylesheet'; l.href = 'ui.css';
document.head.appendChild(l);
}
function boySVG() {
return '<svg viewBox="0 0 120 190" width="100%" height="100%">' +
'<ellipse cx="60" cy="182" rx="34" ry="7" fill="#00000022"/>' +
'<rect x="30" y="96" width="60" height="72" rx="20" fill="#3b5d4f"/>' +
'<rect x="52" y="98" width="16" height="60" rx="6" fill="#f3e3c3" opacity=".85"/>' +
'<rect x="14" y="102" width="18" height="52" rx="9" fill="#e8b98c"/>' +
'<rect x="88" y="102" width="18" height="52" rx="9" fill="#e8b98c"/>' +
'<rect x="38" y="160" width="18" height="24" rx="7" fill="#2b3f37"/>' +
'<rect x="64" y="160" width="18" height="24" rx="7" fill="#2b3f37"/>' +
'<circle cx="60" cy="58" r="30" fill="#f0c49a"/>' +
'<path d="M30 54c0-20 14-30 30-30s30 10 30 30c0 0-13-11-30-11S30 54 30 54z" fill="#3a2a1e"/>' +
'<circle cx="49" cy="58" r="3.4" fill="#241608"/><circle cx="71" cy="58" r="3.4" fill="#241608"/>' +
'<path d="M52 70q8 6 16 0" stroke="#241608" stroke-width="3" fill="none" stroke-linecap="round"/>' +
'</svg>';
}
function girlSVG() {
return '<svg viewBox="0 0 120 190" width="100%" height="100%">' +
'<ellipse cx="60" cy="182" rx="34" ry="7" fill="#00000022"/>' +
'<path d="M36 172l4-46h40l4 46z" fill="#b3565b"/>' +
'<path d="M44 168h32l-2-34H46z" fill="#c96a70" opacity=".6"/>' +
'<rect x="46" y="96" width="28" height="40" rx="12" fill="#b3565b"/>' +
'<rect x="16" y="102" width="16" height="50" rx="8" fill="#f2cba6"/>' +
'<rect x="88" y="102" width="16" height="50" rx="8" fill="#f2cba6"/>' +
'<rect x="40" y="170" width="14" height="14" rx="6" fill="#7a3b40"/>' +
'<rect x="66" y="170" width="14" height="14" rx="6" fill="#7a3b40"/>' +
'<circle cx="60" cy="58" r="30" fill="#f6d7b6"/>' +
'<path d="M28 66c-4-26 12-42 32-42s36 16 32 42c-4-14-8-20-14-20-8 0-10 6-18 6s-12-6-18-6c-6 0-10 6-14 20z" fill="#4a2c18"/>' +
'<path d="M30 62c-2 26 4 44 10 52-2-18 0-32 2-40z" fill="#4a2c18"/>' +
'<path d="M90 62c2 26-4 44-10 52 2-18 0-32-2-40z" fill="#4a2c18"/>' +
'<circle cx="49" cy="58" r="3.4" fill="#241608"/><circle cx="71" cy="58" r="3.4" fill="#241608"/>' +
'<path d="M52 70q8 6 16 0" stroke="#241608" stroke-width="3" fill="none" stroke-linecap="round"/>' +
'<circle cx="38" cy="72" r="4" fill="#f0a13c" opacity=".55"/><circle cx="82" cy="72" r="4" fill="#f0a13c" opacity=".55"/>' +
'</svg>';
}
function showStart() {
var w = document.createElement('div');
w.className = 'startScreen';
w.innerHTML =
'<div class="startCard">' +
'<h1>كافيه الشارع</h1>' +
'<p class="ssub">اختار شخصيتك واكتب اسمك، وابدأ من الصفر.</p>' +
'<div class="chars">' +
'<button class="charCard" data-char="boy"><div class="charArt">' + boySVG() + '</div><b>ولد</b></button>' +
'<button class="charCard" data-char="girl"><div class="charArt">' + girlSVG() + '</div><b>بنت</b></button>' +
'</div>' +
'<label class="field"><span>اسمك</span><input id="nameInput" maxlength="14" placeholder="اكتب اسمك" autocomplete="off"></label>' +
'<button class="btn primary startGo" id="startGo" disabled>ابدأ اللعب</button>' +
'<p class="snote">مفيش تحميل ومفيش تسجيل — كل حاجة بتتحفظ على جهازك.</p>' +
'</div>';
document.body.appendChild(w);
var chosen = null;
Array.prototype.forEach.call(w.querySelectorAll('.charCard'), function (c) {
c.addEventListener('click', function () {
chosen = c.getAttribute('data-char');
Array.prototype.forEach.call(w.querySelectorAll('.charCard'), function (x) { x.classList.remove('on'); });
c.classList.add('on');
check();
});
});
var nameIn = $('#nameInput');
function check() { $('#startGo').disabled = !(chosen && nameIn.value.trim().length > 0); }
nameIn.addEventListener('input', check);
$('#startGo').addEventListener('click', function () {
S.player = { name: nameIn.value.trim().slice(0, 14), char: chosen };
CS.save();
paintName();
w.classList.add('out');
setTimeout(function () { w.remove(); }, 320);
try { if (window.CSAudio) CSAudio.play('coin'); } catch (e) {}
if (window.CSMusicStart) CSMusicStart();
});
setTimeout(function () { nameIn.focus(); }, 300);
}
function paintName() {
var el = $('#pName');
if (!el) return;
el.textContent = (S.player && S.player.name) ? S.player.name : '';
}
var DEFAULTS = { music: 60, sfx: 80, mute: false };
if (!S.vol) S.vol = JSON.parse(JSON.stringify(DEFAULTS));
if (typeof S.lang !== 'string') S.lang = 'ar';
var LANG = {
ar: { settings: 'الإعدادات', music: 'الموسيقى', sfx: 'المؤثرات', mute: 'كتم الكل', lang: 'اللغة', reset: 'ابدأ من الأول', close: 'قفل', confirm: 'متأكد؟ ده هيمسح كل تقدمك', yes: 'أيوة امسح', no: 'لأ' },
en: { settings: 'Settings', music: 'Music', sfx: 'Effects', mute: 'Mute all', lang: 'Language', reset: 'Start over', close: 'Close', confirm: 'Sure? This erases all progress', yes: 'Yes, erase', no: 'No' }
};
function t(k) { return (LANG[S.lang] || LANG.ar)[k]; }
function applyAudio() {
if (window.CSAudio) {
window.CSAudio.setMusic(S.vol.mute ? 0 : S.vol.music / 100);
window.CSAudio.setSfx(S.vol.mute ? 0 : S.vol.sfx / 100);
}
S.sound = !S.vol.mute;
var sb = $('#soundBtn');
if (sb) sb.textContent = S.sound ? '🔊' : '🔇';
}
function openSettings() {
var m = $('#settingsModal');
if (!m) {
m = document.createElement('div');
m.className = 'modal'; m.id = 'settingsModal'; m.hidden = true;
m.innerHTML = '<div class="sheet"><h2>⚙️ <span id="setTitle"></span></h2>' +
'<div class="setRow"><label id="lblMusic"></label><input type="range" id="vMusic" min="0" max="100"></div>' +
'<div class="setRow"><label id="lblSfx"></label><input type="range" id="vSfx" min="0" max="100"></div>' +
'<div class="setRow"><label id="lblMute"></label><button class="tog" id="tMute">🔊</button></div>' +
'<div class="setRow"><label id="lblLang"></label><div class="segs"><button data-lang="ar">عربي</button><button data-lang="en">English</button></div></div>' +
'<button class="btn danger" id="resetBtn"></button>' +
'<button class="btn ghost" id="setClose"></button></div>';
document.body.appendChild(m);
m.addEventListener('click', function (e) { if (e.target === m) m.hidden = true; });
$('#setClose').addEventListener('click', function () { m.hidden = true; });
$('#vMusic').addEventListener('input', function () { S.vol.music = +this.value; applyAudio(); CS.save(); });
$('#vSfx').addEventListener('input', function () { S.vol.sfx = +this.value; applyAudio(); CS.save(); CS.beep(700, 0.07); });
$('#tMute').addEventListener('click', function () { S.vol.mute = !S.vol.mute; applyAudio(); CS.save(); paintSettings(); });
Array.prototype.forEach.call(m.querySelectorAll('[data-lang]'), function (b) {
b.addEventListener('click', function () { S.lang = b.getAttribute('data-lang'); CS.save(); paintSettings(); });
});
$('#resetBtn').addEventListener('click', function () {
if (this.getAttribute('data-confirm') === '1') {
try { localStorage.removeItem('coffee-street-v1'); } catch (e) {}
location.reload();
} else {
this.setAttribute('data-confirm', '1');
this.textContent = t('confirm') + ' — ' + t('yes');
}
});
}
m.hidden = false;
paintSettings();
}
function paintSettings() {
$('#setTitle').textContent = t('settings');
$('#lblMusic').textContent = t('music');
$('#lblSfx').textContent = t('sfx');
$('#lblMute').textContent = t('mute');
$('#lblLang').textContent = t('lang');
$('#vMusic').value = S.vol.music;
$('#vSfx').value = S.vol.sfx;
$('#tMute').textContent = S.vol.mute ? '🔇' : '🔊';
$('#resetBtn').textContent = t('reset');
$('#resetBtn').removeAttribute('data-confirm');
$('#setClose').textContent = t('close');
Array.prototype.forEach.call(document.querySelectorAll('[data-lang]'), function (b) {
b.classList.toggle('on', b.getAttribute('data-lang') === S.lang);
});
}
function addHudBits() {
var bar = document.querySelector('.daybar');
if (bar && !$('#pName')) {
var s = document.createElement('span');
s.className = 'who';
s.innerHTML = '👤 <b id="pName"></b>';
bar.appendChild(s);
}
if (!document.querySelector('#gearBtn')) {
var g = document.createElement('button');
g.id = 'gearBtn'; g.className = 'hud-btn'; g.setAttribute('aria-label', 'الإعدادات');
g.textContent = '⚙️';
var sb = $('#soundBtn');
if (sb && sb.parentNode) sb.parentNode.insertBefore(g, sb.nextSibling);
g.addEventListener('click', openSettings);
}
paintName();
}
var sb = $('#soundBtn');
if (sb) {
var clone = sb.cloneNode(true);
sb.parentNode.replaceChild(clone, sb);
clone.addEventListener('click', openSettings);
}
function boot() {
addHudBits();
applyAudio();
if (!S.player || !S.player.name) showStart();
}
if (document.readyState === 'complete') setTimeout(boot, 250);
else window.addEventListener('load', function () { setTimeout(boot, 250); });
window.CSOpenSettings = openSettings;
})();
;
(function () {
'use strict';
var $ = function (s) { return document.querySelector(s); };
var S = window.CS.state;
if (typeof S.cafeCash !== 'number') S.cafeCash = 150;
if (typeof S.rank !== 'number') S.rank = 0;
if (typeof S.rankDays !== 'number') S.rankDays = 0;
if (typeof S.score !== 'number') S.score = 70;
if (!Array.isArray(S.record)) S.record = [];
if (typeof S.firedUntil !== 'number') S.firedUntil = 0;
if (typeof S.workedDays !== 'number') S.workedDays = 0;
if (typeof S.drinksOk !== 'number') S.drinksOk = 0;
if (typeof S.jobApplies !== 'number') S.jobApplies = 0;
var RANKS = [
{ name: 'باريستا', need: 5, pass: 60, pay: 1 },
{ name: 'مسؤول وردية', need: 7, pass: 70, pay: 1.25 },
{ name: 'مساعد مدير', need: 10, pass: 80, pay: 1.5 },
{ name: 'مدير الكافيه', need: 0, pass: 101, pay: 1.8 }
];
function rank() { return RANKS[Math.min(S.rank, RANKS.length - 1)]; }
function isFired() { return S.firedUntil > S.day; }
function firedLeft() { return Math.max(0, S.firedUntil - S.day); }
window.CSOn = window.CSOn || {};
var prevServe = window.CSOn.serve;
window.CSOn.serve = function (d) {
S.drinksOk += 1;
S.score = Math.min(100, S.score + 2);
S.cafeCash += Math.round((d && d.total ? d.total : 10) * 0.4 * rank().pay);
if (prevServe) prevServe(d);
paintHud();
};
var prevWalk = window.CSOn.walkout;
window.CSOn.walkout = function (d) {
S.cafeCash -= 25;
S.score = Math.max(0, S.score - 6);
if (S.cafeCash <= 0) { S.cafeCash = 0; fire(); }
if (prevWalk) prevWalk(d);
paintHud();
};
function fire() {
if (isFired()) return;
S.firedUntil = S.day + 3;
CS.save(); paintHud();
var m = $('#firedModal');
if (m) {
$('#firedBody').innerHTML =
'<div class="taskBig">المدير طردك 3 أيام 😤</div>' +
'<p class="hint">الكاش خلص لأن زباين مشيوا مستنيين. الكافيه مقفول عليك ' + firedLeft() + ' أيام.</p>' +
'<div class="rowline"><span>أيام الطرد الباقية</span><b>' + firedLeft() + ' من 3</b></div>' +
'<p class="hint">تقدر تشتغل شغل حلال (توصيل/وردية في محل) بفلوس قليلة ومفيش مشاكل، أو تسرق بفلوس أسرع بس ممكن البوليس يمسكك وتتسجل قضية في ملفك.</p>' +
'<button class="btn primary" id="goWork">🚚 شغل حلال</button>' +
'<button class="btn danger" id="goSteal">🥷 سرقة</button>';
m.hidden = false;
$('#goWork').addEventListener('click', function () { m.hidden = true; legalWork(); });
$('#goSteal').addEventListener('click', function () { m.hidden = true; steal(); });
}
CS.toast('😤 المدير طردك 3 أيام — الكاش خلص');
}
function legalWork() {
var pay = 20 + Math.floor(Math.random() * 16);
S.coins += pay; S.cafeCash += 40;
S.points += 5;
CS.save(); CS.paintHud(); paintHud();
CS.toast('🚚 وردية توصيل خلصت: +' + pay + ' 🪙');
CS.beep(760, 0.12, 'sine');
}
function steal() {
var caught = Math.random() < 0.35;
if (caught) {
S.record.push({ day: S.day, type: 'سرقة', note: 'اتمسك متلبس' });
S.coins = Math.max(0, S.coins - 30);
CS.save(); CS.paintHud(); paintHud();
CS.toast('🚔 البوليس مسكك — اتسجلت قضية في ملفك');
CS.beep(180, 0.25, 'sawtooth');
} else {
var take = 60 + Math.floor(Math.random() * 70);
S.coins += take; S.cafeCash += 60;
CS.save(); CS.paintHud(); paintHud();
CS.toast('💰 ' + take + ' 🪙 من غير ما حد يشوفك');
CS.beep(980, 0.12, 'sine');
}
}
function paintHud() {
var c = $('#cashChip');
if (c) c.innerHTML = '💵 كاش الكافيه <b>' + Math.max(0, Math.round(S.cafeCash)) + '</b>';
var r = $('#recordChip');
if (r) {
r.innerHTML = '📁 قضايا <b>' + S.record.length + '</b>';
r.classList.toggle('bad', S.record.length > 0);
}
var t = $('#rankChip');
if (t) t.innerHTML = '🎖️ ' + rank().name + ' <b>' + S.rankDays + '/' + (rank().need || '—') + '</b> · تقييم ' + Math.round(S.score);
var sb = $('#sceneBtn');
if (sb && isFired()) { sb.classList.add('locked'); sb.innerHTML = '<span>🚫</span>مطرود ' + firedLeft(); }
else if (sb) { sb.classList.remove('locked'); }
}
var JOBS = [
{ id: 'delivery', name: 'توصيل طلبات', pay: [18, 26], need: 0, clean: false, where: 'شركة توصيل' },
{ id: 'shop', name: 'وردية في محل', pay: [25, 40], need: 1, clean: true, where: 'محل هدوم' },
{ id: 'bank', name: 'موظف بنك', pay: [70, 110], need: 2, clean: true, where: 'البنك' },
{ id: 'sport', name: 'نادي رياضي', pay: [50, 80], need: 1, clean: true, where: 'النادي' }
];
function cvLines() {
return [
'الاسم: ' + ((S.player && S.player.name) || '—'),
'الرتبة: ' + rank().name,
'أيام شغل: ' + S.workedDays,
'مشروبات اتقدمت صح: ' + S.drinksOk,
'تقييم الأداء: ' + Math.round(S.score) + '/100',
'ملف القضايا: ' + (S.record.length ? S.record.length + ' قضية' : 'نضيف')
];
}
function scoreFor(job) {
var base = 30 + Math.min(40, S.drinksOk) + (S.score - 60) + (S.rank * 8) - (job.clean ? S.record.length * 35 : S.record.length * 8);
if (window.CSShops) base += CSShops.clothingBonus();
if (job.id === 'bank' && window.CSShops && CSShops.phoneTier() < 2) base -= 30;
if (job.id === 'delivery' && window.CSShops && CSShops.phoneTier() < 1) base -= 25;
return Math.max(0, Math.min(100, Math.round(base)));
}
function paintCV() {
var box = $('#cvBody');
if (!box) return;
box.innerHTML =
'<div class="cv">' + cvLines().map(function (l) { return '<div class="cvline">' + l + '</div>'; }).join('') + '</div>' +
'<h3 class="cvh">شغل متاح</h3>' +
JOBS.map(function (j) {
var chance = scoreFor(j);
var ok = chance >= (j.clean ? 45 : 25);
return '<div class="up"><div class="ic">' + (j.id === 'bank' ? '🏦' : j.id === 'sport' ? '🏅' : j.id === 'shop' ? '👕' : '🚚') + '</div>' +
'<div class="tx"><div class="t">' + j.name + ' <span class="mini">(' + j.where + ')</span></div>' +
'<div class="d">مرتب ' + j.pay[0] + '-' + j.pay[1] + ' 🪙 · فرصة القبول ' + chance + '%</div></div>' +
'<button data-job="' + j.id + '">قدّم</button></div>';
}).join('') +
'<p class="hint">صاحب الشغل بيقرا ملفك: الرتبة، المشروبات اللي قدمتها صح، تقييمك، والقضايا. القضية بتقفل الشغل النضيف.</p>';
Array.prototype.forEach.call(box.querySelectorAll('button[data-job]'), function (b) {
b.addEventListener('click', function () { apply(b.getAttribute('data-job')); });
});
}
function apply(id) {
var job = null;
JOBS.forEach(function (j) { if (j.id === id) job = j; });
if (!job) return;
var chance = scoreFor(job);
S.jobApplies += 1;
var roll = Math.random() * 100;
var hired = roll <= chance;
var line = '«' + job.where + '» قرأ ملفك: ' + rank().name + '، ' + S.drinksOk + ' مشروب صح، تقييم ' + Math.round(S.score) +
(S.record.length ? '، وعليه ' + S.record.length + ' قضية' : '، وملفه نضيف') + '.';
if (hired) {
var pay = job.pay[0] + Math.floor(Math.random() * (job.pay[1] - job.pay[0] + 1));
S.coins += pay; S.points += 10;
CS.toast('✅ اتقبلت في ' + job.name + ': +' + pay + ' 🪙');
} else {
CS.toast('❌ رفضوك في ' + job.name);
}
var m = $('#cvModal');
if (m) {
var out = $('#cvResult');
if (out) out.innerHTML = '<div class="cvread">' + line + '</div><div class="verdict ' + (hired ? 'ok' : 'bad') + '">' +
(hired ? 'مقبول ✅' : 'مرفوض ❌') + '</div>';
}
CS.save(); CS.paintHud(); paintHud(); paintCV();
}
function review() {
var r = rank();
if (!r.need) return;
var pass = S.score >= r.pass;
var next = RANKS[Math.min(S.rank + 1, RANKS.length - 1)];
var body = '<div class="taskBig">مراجعة المدير</div>' +
'<p class="hint">' + r.name + ' — ' + S.rankDays + ' يوم خدمة، تقييمك ' + Math.round(S.score) + '/100 (المطلوب ' + r.pass + ').</p>';
if (pass) {
S.rank = Math.min(S.rank + 1, RANKS.length - 1);
S.rankDays = 0;
S.coins += 80; S.points += 40;
body += '<div class="verdict ok">عدّيت المراجعة ✅ — بقيت ' + rank().name + ' ومرتبك زاد</div>';
CS.beep(1040, 0.18, 'sine');
} else {
S.rankDays = 0;
body += '<div class="verdict bad">مانجحتش ❌ — المدير قال: «زباين كتير مشيوا وتقييمك واطي. الفترة هتتكرر.»</div>';
CS.beep(200, 0.2, 'sawtooth');
}
var m = $('#reviewModal');
if (m) { $('#reviewBody').innerHTML = body; m.hidden = false; }
CS.save(); paintHud();
}
var oldNewDay = window.CSSleep;
window.CSSleep = function () {
if (oldNewDay) oldNewDay();
if (!isFired()) {
S.workedDays += 1;
S.rankDays += 1;
if (rank().need && S.rankDays >= rank().need) review();
}
paintHud();
};
function buildModals() {
if (!$('#firedModal')) {
var f = document.createElement('div');
f.className = 'modal'; f.id = 'firedModal'; f.hidden = true;
f.innerHTML = '<div class="sheet"><h2>🚫 مطرود</h2><div id="firedBody"></div><button class="btn ghost" id="firedClose">قفل</button></div>';
document.body.appendChild(f);
f.addEventListener('click', function (e) { if (e.target === f) f.hidden = true; });
$('#firedClose').addEventListener('click', function () { f.hidden = true; });
}
if (!$('#cvModal')) {
var c = document.createElement('div');
c.className = 'modal'; c.id = 'cvModal'; c.hidden = true;
c.innerHTML = '<div class="sheet"><h2>📁 ملفي</h2><div id="cvResult"></div><div id="cvBody"></div>' +
'<button class="btn ghost" id="cvClose">قفل</button></div>';
document.body.appendChild(c);
c.addEventListener('click', function (e) { if (e.target === c) c.hidden = true; });
$('#cvClose').addEventListener('click', function () { c.hidden = true; });
}
if (!$('#reviewModal')) {
var r = document.createElement('div');
r.className = 'modal'; r.id = 'reviewModal'; r.hidden = true;
r.innerHTML = '<div class="sheet"><div id="reviewBody"></div><button class="btn ghost" id="revClose">تمام</button></div>';
document.body.appendChild(r);
$('#revClose').addEventListener('click', function () { r.hidden = true; });
}
}
function addChips() {
var bar = document.querySelector('.daybar');
if (!bar) return;
if (!$('#cashChip')) {
['cashChip', 'recordChip', 'rankChip'].forEach(function (id) {
var s = document.createElement('span');
s.id = id; s.className = 'hudchip';
if (id === 'rankChip') {
s.className = 'hudchip rank';
s.style.cursor = 'pointer';
s.addEventListener('click', function () { buildModals(); paintCV(); $('#cvResult').innerHTML = ''; $('#cvModal').hidden = false; });
}
bar.appendChild(s);
});
}
if (!$('#quitBtn')) {
var q = document.createElement('button');
q.id = 'quitBtn'; q.className = 'hudchip';
q.textContent = '🚪 اسيب الشغل';
q.addEventListener('click', quitAsk);
bar.appendChild(q);
}
paintHud();
}
function quitAsk() {
var m = sheetQuit();
$('#quitBody').innerHTML = '<div class="taskBig">تسيب شغل الكافيه؟</div>' +
'<p class="hint">لو سيبت الشغل، الكافيه هيبقى مقفول عليك 3 أيام زي الطرد بالظبط، وبعدها تقدر تقدم تاني.</p>' +
'<button class="btn danger" id="quitYes">أيوة، هسيب الشغل</button>' +
'<button class="btn ghost" id="quitNo">لأ، هكمل</button>';
$('#quitNo').addEventListener('click', function () { m.hidden = true; });
$('#quitYes').addEventListener('click', function () {
m.hidden = true;
S.firedUntil = S.day + 3;
CS.save(); paintHud();
CS.toast('🚪 سيبت الشغل — الكافيه مقفول 3 أيام');
CS.beep(220, 0.2, 'sawtooth');
});
m.hidden = false;
}
function sheetQuit() {
var m = $('#quitModal');
if (m) return m;
m = document.createElement('div');
m.className = 'modal'; m.id = 'quitModal'; m.hidden = true;
m.innerHTML = '<div class="sheet"><h2>🚪 سيب الشغل</h2><div id="quitBody"></div></div>';
document.body.appendChild(m);
m.addEventListener('click', function (e) { if (e.target === m) m.hidden = true; });
return m;
}
if (document.readyState === 'complete') setTimeout(function () { buildModals(); addChips(); }, 700);
else window.addEventListener('load', function () { setTimeout(function () { buildModals(); addChips(); }, 700); });
setInterval(function () { if (document.querySelector('#sceneBtn')) paintHud(); }, 2000);
window.CSCareer = { review: review, fire: fire, isFired: isFired };
})();
;
(function () {
'use strict';
var $ = function (s) { return document.querySelector(s); };
var S = window.CS.state;
var SHOPS = [
{ id: 'cafe', name: 'كافيه الشارع', open: 8, close: 22, ic: '☕' },
{ id: 'clothes', name: 'هدوم', open: 10, close: 21, ic: '👕' },
{ id: 'grocery', name: 'بقالة سيد', open: 7, close: 23, ic: '🥫' },
{ id: 'phone', name: 'موبايلات', open: 10, close: 20, ic: '📱' },
{ id: 'bank', name: 'البنك', open: 9, close: 14, ic: '🏦' },
{ id: 'club', name: 'النادي', open: 9, close: 22, ic: '🏅' },
{ id: 'restaurant', name: 'مطعم', open: 11, close: 23, ic: '🍽️', need: 2 },
{ id: 'workshop', name: 'ورشة', open: 8, close: 18, ic: '🔧', need: 3 },
{ id: 'showroom', name: 'معرض عربيات', open: 10, close: 20, ic: '🚗', need: 4 },
{ id: 'company', name: 'شركة كبيرة', open: 9, close: 17, ic: '🏢', need: 5 }
];
function hourNow() { return (S.dayMin || 480) / 60; }
function isOpen(s) { var h = hourNow(); return h >= s.open && h < s.close; }
function isNight() { var h = hourNow(); return h < 6.5 || h >= 19; }
function paintStreet() {
var st = $('#street');
if (!st) return;
var night = isNight();
st.classList.toggle('night', night);
st.innerHTML =
'<div class="sk-sky"></div>' +
'<div class="sk-sun"></div>' +
'<div class="sk-buildings">' +
'<div class="sk-bld b1"></div><div class="sk-bld b2"></div><div class="sk-bld b3"></div>' +
'<div class="sk-bld b4"></div><div class="sk-bld b5"></div>' +
'</div>' +
'<div class="sk-shops">' +
SHOPS.map(function (s) {
var locked = s.need && S.level < s.need;
var open = isOpen(s) && !locked;
return '<button class="sk-shop' + (open ? '' : ' shut') + (locked ? ' locked' : '') + '" data-shop="' + s.id + '">' +
'<span class="ssign">' + s.name + '</span>' +
'<span class="sfront"><i>' + s.ic + '</i></span>' +
'<span class="shutter"></span>' +
'<span class="shours">' + (locked ? '🔒 مستوى ' + s.need + ' (انت ' + S.level + ')' : s.open + ':00–' + s.close + ':00') + '</span>' +
'</button>';
}).join('') +
'</div>' +
'<div class="sk-pave"><i></i><i></i><i></i></div>' +
'<div class="sk-road"><div class="sk-line"></div><div class="sk-cross"></div></div>' +
'<div class="sk-lamp l1"></div><div class="sk-lamp l2"></div>' +
'<div class="sk-signal"><span class="r"></span><span class="y"></span><span class="g"></span></div>' +
'<div class="sk-cars">' +
'<div class="sk-car c1">🚗</div><div class="sk-car c2">🚙</div>' +
'</div>' +
'<div class="sk-parked">🚕</div>' +
'<div class="sk-people"><i>🚶</i><i>🚶‍♀️</i><i>🧍</i><i>🚶‍♂️</i></div>';
Array.prototype.forEach.call(st.querySelectorAll('[data-shop]'), function (b) {
b.addEventListener('click', function () { shopTap(b.getAttribute('data-shop')); });
});
}
function shopTap(id) {
var s = null;
SHOPS.forEach(function (x) { if (x.id === id) s = x; });
if (!s) return;
if (s.need && S.level < s.need) {
CS.toast('🔒 ' + s.name + ' محتاج مستوى ' + s.need + ' — انت مستوى ' + S.level);
CS.beep(200, 0.14, 'sawtooth');
return;
}
if (isOpen(s)) {
CS.toast(s.name + ' فاتح — تقدر تدخل');
if (s.id === 'clothes' && window.CSClothes) window.CSClothes.open();
if (s.id === 'phone' && window.CSShops) window.CSShops.openPhone();
if (s.id === 'bank' && window.CSShops) window.CSShops.openBank();
if (s.id === 'club' && window.CSSport) window.CSSport.open();
if (s.id === 'restaurant') CS.toast('🍽️ المطعم فاتح — تقدر تشتغل شيف مساعد');
if (s.id === 'workshop') CS.toast('🔧 الورشة فاتحة — تقدر تشتغل فيها');
if (s.id === 'showroom') CS.toast('🚗 المعرض فاتح — تقدر تشوف عربيات');
if (s.id === 'company') CS.toast('🏢 الشركة فاتحة — تقدر تقدم على وظيفة مكتبية');
if (s.id === 'cafe') { if ($('#sceneBtn')) $('#sceneBtn').click(); }
} else {
CS.toast('🔒 ' + s.name + ' مقفول — بيفتح ' + s.open + ':00');
CS.beep(200, 0.14, 'sawtooth');
}
}
var ambT = null;
function ambience() {
if (!S.sound || !window.CSAudio) return;
if (Math.random() < 0.5) {
if (window.CSAmb) CSAmb('horn');
}
}
var lastKey = '';
setInterval(function () {
if (!$('#street') || $('#street').hidden) return;
var key = (isNight() ? 'n' : 'd') + SHOPS.map(function (s) { return isOpen(s) ? 1 : 0; }).join('');
if (key !== lastKey) { lastKey = key; paintStreet(); }
}, 3000);
if (document.readyState === 'complete') setTimeout(paintStreet, 800);
else window.addEventListener('load', function () { setTimeout(paintStreet, 800); });
window.CSStreet = { paint: paintStreet, isOpen: isOpen, shops: SHOPS };
})();
