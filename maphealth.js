/* كافيه الشارع — الخريطة الصغيرة + التعب والمرض والمستشفى */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var S = window.CS.state;

  if (typeof S.sick !== 'boolean') S.sick = false;
  if (typeof S.energy !== 'number') S.energy = 60;
  if (typeof S.ateToday !== 'number') S.ateToday = 0;

  /* ================= التعب ================= */
  function clampEnergy() { S.energy = Math.max(0, Math.min(100, Math.round(S.energy))); }

  function drain(n, why) {
    S.energy -= n;
    clampEnergy();
    if (S.energy <= 0 && !S.sick) {
      S.sick = true;
      CS.toast('🤒 تعبت خالص — محتاج المستشفى');
      CS.beep(180, 0.25, 'sawtooth');
    }
    CS.save(); paintHealth();
  }

  function paintHealth() {
    var e = $('#energyChip');
    if (e) {
      e.innerHTML = (S.sick ? '🤒 مريض' : '⚡ ' + Math.round(S.energy)) + (S.sick ? '' : '/100');
      e.classList.toggle('bad', S.sick || S.energy < 25);
    }
  }

  /* خدمة كل زبون بتتعب شوية */
  window.CSOn = window.CSOn || {};
  var prevServe = window.CSOn.serve;
  window.CSOn.serve = function (d) {
    if (S.sick) { if (prevServe) prevServe(d); return; }
    drain(3);
    if (prevServe) prevServe(d);
  };

  /* لو مريض، مفيش تقديم */
  var prevHook = window.CSOn.serve;
  window.CSOn.serve = function (d) {
    if (S.sick) { CS.toast('🤒 انت مريض — روح المستشفى الأول'); return; }
    if (prevHook) prevHook(d);
  };

  /* ================= المستشفى ================= */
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

  var COST = 120;
  function openHospital() {
    var m = sheet('hospModal', '🏥 المستشفى');
    $('#hospModalBody').innerHTML =
      '<div class="rowline"><span>حالتك</span><b class="' + (S.sick ? 'bad' : 'ok') + '">' + (S.sick ? 'مريض 🤒' : 'كويس ✅') + '</b></div>' +
      '<div class="rowline"><span>طاقتك</span><b>' + Math.round(S.energy) + '/100</b></div>' +
      '<div class="rowline"><span>تكلفة العلاج</span><b>' + COST + ' 🪙 + 3 ساعات من يومك</b></div>' +
      '<button class="btn primary" id="treatBtn"' + (S.sick && S.coins >= COST ? '' : ' disabled') + '>اتعالج</button>' +
      '<p class="hint">لو طاقتك خلصت بتتعب ومش تقدر تشتغل. النوم في شقة نضيفة بيرجّع طاقتك، والأكل كمان.</p>';
    if ($('#treatBtn')) $('#treatBtn').addEventListener('click', function () {
      if (!S.sick || S.coins < COST) return;
      S.coins -= COST; S.sick = false; S.energy = 75;
      S.dayMin = Math.min(22 * 60, (S.dayMin || 480) + 180);
      CS.paintHud(); CS.save(); paintHealth(); openHospital();
      CS.toast('🏥 اتعالجت — رجعت شغال'); CS.beep(900, 0.16, 'sine');
    });
    m.hidden = false;
  }

  /* أكل وشرب في الشقة */
  function eat() {
    if (S.coins < 25) { CS.toast('مش معاك فلوس أكل'); return; }
    S.coins -= 25; S.energy = Math.min(100, S.energy + 25); S.ateToday += 1;
    CS.paintHud(); CS.save(); paintHealth();
    CS.toast('🍞 أكلت — طاقتك زادت');
  }

  /* ================= الخريطة ================= */
  var SPOTS = [
    { id: 'cafe', name: 'الكافيه', ic: '☕', x: 26, y: 58 },
    { id: 'clothes', name: 'محل هدوم', ic: '👕', x: 46, y: 40 },
    { id: 'phone', name: 'موبايلات', ic: '📱', x: 66, y: 40 },
    { id: 'bank', name: 'البنك', ic: '🏦', x: 78, y: 62 },
    { id: 'club', name: 'النادي', ic: '🏅', x: 54, y: 74 },
    { id: 'hospital', name: 'المستشفى', ic: '🏥', x: 16, y: 30 }
  ];

  function openMap() {
    var m = sheet('mapModal', '🗺️ خريطة الشارع');
    $('#mapModalBody').innerHTML =
      '<div class="mapbox">' +
      '<div class="mroad"></div>' +
      SPOTS.map(function (s) {
        return '<button class="mspot" data-spot="' + s.id + '" style="left:' + s.x + '%;top:' + s.y + '%">' +
          '<span>' + s.ic + '</span><b>' + s.name + '</b></button>';
      }).join('') +
      '<div class="myou">📍</div>' +
      '</div><p class="hint">دوس على أي مكان تروحه على طول.</p>';
    Array.prototype.forEach.call($('#mapModalBody').querySelectorAll('[data-spot]'), function (b) {
      b.addEventListener('click', function () { go(b.getAttribute('data-spot')); });
    });
    m.hidden = false;
  }

  function go(id) {
    $('#mapModal').hidden = true;
    if (id === 'cafe') { if ($('#sceneBtn')) $('#sceneBtn').click(); return; }
    if (id === 'hospital') { openHospital(); return; }
    if (id === 'clothes' && window.CSShops) return CSShops.openClothes();
    if (id === 'phone' && window.CSShops) return CSShops.openPhone();
    if (id === 'bank' && window.CSShops) return CSShops.openBank();
    if (id === 'club' && window.CSSport) return CSSport.open();
  }

  /* زر الخريطة والطاقة */
  function addBits() {
    var bar = document.querySelector('.daybar');
    if (bar && !$('#energyChip')) {
      var e = document.createElement('button');
      e.id = 'energyChip'; e.className = 'hudchip';
      e.addEventListener('click', openHospital);
      bar.appendChild(e);
    }
    if (!document.querySelector('#mapBtn')) {
      var b = document.createElement('button');
      b.id = 'mapBtn'; b.className = 'nav-btn';
      b.innerHTML = '<span>🗺️</span>خريطة';
      var foot = document.querySelector('.foot');
      if (foot) foot.insertBefore(b, foot.children[2] || null);
      b.addEventListener('click', openMap);
    }
    var hv = $('#houseView');
    if (hv && !$('#eatBtn')) {
      var eb = document.createElement('button');
      eb.id = 'eatBtn'; eb.className = 'btn'; eb.textContent = '🍞 كل حاجة (25 🪙)';
      eb.style.marginTop = '6px';
      eb.addEventListener('click', eat);
      hv.parentNode.insertBefore(eb, hv.nextSibling);
    }
    paintHealth();
  }

  if (document.readyState === 'complete') setTimeout(addBits, 1000);
  else window.addEventListener('load', function () { setTimeout(addBits, 1000); });
  setInterval(addBits, 2500);

  /* تعب مع الوقت */
  setInterval(function () {
    if (S.sick) return;
    S.energy -= 0.5;
    clampEnergy();
    if (S.energy <= 0 && !S.sick) { S.sick = true; CS.toast('🤒 تعبت — روح المستشفى'); }
    paintHealth();
  }, 6000);

  /* ================= ساعة الحيطة ================= */
  function clockHands() {
    var c = document.querySelector('.k-clock');
    if (!c) return;
    if (!c.querySelector('.hand')) {
      c.innerHTML = '<div class="hand h"></div><div class="hand m"></div><div class="pin"></div>';
    }
    var mins = S.dayMin || 480;
    var h = Math.floor(mins / 60) % 12, m = Math.floor(mins % 60);
    var hDeg = (h + m / 60) * 30, mDeg = m * 6;
    var hh = c.querySelector('.hand.h'), mm = c.querySelector('.hand.m');
    if (hh) hh.style.transform = 'rotate(' + hDeg + 'deg)';
    if (mm) mm.style.transform = 'rotate(' + mDeg + 'deg)';
  }
  setInterval(clockHands, 700);

  window.CSHealth = { hospital: openHospital, map: openMap, eat: eat };
})();
