/* TRAVEL ARCADE｜旅行遊戲儀表板
   純前端，無需建置。所有資料只存在使用者瀏覽器內。 */
(function () {
  'use strict';

  /* ---------- 像素圖示 ---------- */
  var PX = {
    heart: { c: { X: '#ff5a8a', o: '#141414', w: '#ffffff' }, g: [
      '.oo...oo.', 'oXXo.oXXo', 'oXwXoXXXo', 'oXXXXXXXo', '.oXXXXXo.', '..oXXXo..', '...oXo...', '....o....'] },
    heartOff: { c: { X: '#ffffff', o: '#141414' }, g: [
      '.oo...oo.', 'oXXo.oXXo', 'oXXXoXXXo', 'oXXXXXXXo', '.oXXXXXo.', '..oXXXo..', '...oXo...', '....o....'] },
    star: { c: { X: '#ffe066', o: '#141414', w: '#ffffff' }, g: [
      '....o....', '...oXo...', '...oXo...', 'ooooXoooo', 'oXXwXXXXo', '.oXXXXXo.', '.oXXXXXo.', 'oXXXoXXXo', 'oXXo.oXXo', '.oo...oo.'] },
    coin: { c: { X: '#ffe066', o: '#141414', d: '#e0a800', w: '#ffffff' }, g: [
      '..oooo..', '.oXXXXo.', 'oXwddXXo', 'oXwdXXXo', 'oXwdXXXo', 'oXwddXXo', '.oXXXXo.', '..oooo..'] },
    pad: { c: { X: '#4fa9e6', o: '#141414', r: '#ff5a8a', w: '#ffffff' }, g: [
      '...rr.....', '...rr.....', '...oo.....', '...oo.....', '.oooooooo.', 'oXXXXXXXXo', 'oXwXXXXrXo', 'oXXXXXXXXo', '.oooooooo.'] },
    flag: { c: { X: '#ff5a8a', o: '#141414' }, g: [
      'oo......', 'oXXXX...', 'oXXXXXX.', 'oXXXX...', 'oo......', 'oo......', 'oo......', 'oo......'] },
    cam: { c: { X: '#ffffff', o: '#141414', b: '#4fa9e6' }, g: [
      '..ooo.....', '.oooooooo.', 'oXXXXXXXXo', 'oXXXoooXXo', 'oXXobbboXo', 'oXXobbboXo', 'oXXXoooXXo', '.oooooooo.'] }
  };
  function px(name) {
    var d = PX[name]; if (!d) return '';
    var w = d.g[0].length, h = d.g.length, out = '';
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      var ch = d.g[y].charAt(x);
      if (d.c[ch]) out += '<rect x="' + x + '" y="' + y + '" width="1.02" height="1.02" fill="' + d.c[ch] + '"/>';
    }
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" shape-rendering="crispEdges" aria-hidden="true">' + out + '</svg>';
  }

  /* ---------- 工具 ---------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  var seq = 0;
  function uid() { return Date.now().toString(36) + (seq++).toString(36) + Math.random().toString(36).slice(2, 6); }
  function pDate(s) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s || '')) return null;
    var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]);
  }
  function iso(d) {
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  function addDays(d, n) { var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }
  function diffDays(a, b) { return Math.round((b.getTime() - a.getTime()) / 86400000); }
  var WK = ['日', '一', '二', '三', '四', '五', '六'];
  function fmtDate(s) { var d = pDate(s); return d ? (d.getMonth() + 1) + '/' + d.getDate() + '（' + WK[d.getDay()] + '）' : ''; }
  function num(v) { var n = parseFloat(v); return isFinite(n) ? n : 0; }
  function money(n) { return Math.round(n).toLocaleString('en-US'); }

  /* ---------- 狀態 ---------- */
  var PREFS = ['美食', '購物', '文化歷史', '自然風景', '咖啡廳', '夜生活', '主題樂園', '拍照打卡', '放鬆慢活', 'K-POP 追星'];
  var PREF_QUEST = {
    '美食': ['美食任務｜吃一間當地人推薦的餐廳', '晚上'],
    '購物': ['購物任務｜逛一條商店街或市集', '下午'],
    '文化歷史': ['文化任務｜參觀一處博物館或歷史建築', '上午'],
    '自然風景': ['風景任務｜找一個看日落的地點', '下午'],
    '咖啡廳': ['咖啡任務｜找一間想打卡的咖啡廳', '下午'],
    '夜生活': ['夜間任務｜看夜景或逛夜市', '晚上'],
    '主題樂園': ['樂園任務｜安排主題樂園或遊樂設施', '上午'],
    '拍照打卡': ['拍照任務｜拍一張今日代表照', '下午'],
    '放鬆慢活': ['慢活任務｜留一段不排行程的時間', '下午'],
    'K-POP 追星': ['追星任務｜巡禮一個應援或聖地地點', '下午']
  };
  var SLOTS = ['上午', '下午', '晚上'];
  var TABS = [
    { id: 'setup', zh: '旅行設定', en: 'PLAYER SETUP' },
    { id: 'stages', zh: '每日關卡', en: 'STAGE MAP' },
    { id: 'quests', zh: '行前任務', en: 'QUEST LOG' },
    { id: 'budget', zh: '金幣預算', en: 'COIN BANK' },
    { id: 'photos', zh: '景點相簿', en: 'PHOTO BOOTH' }
  ];

  function blank() {
    return {
      v: 1,
      trip: { country: '', cities: '', start: '', end: '', days: '', people: '', companions: '', budget: '', currency: '', prefs: [], prefNote: '' },
      flights: [], stays: [], spots: [],
      stages: [], quests: [],
      budget: { cats: [], expenses: [], edited: false },
      generated: false, dirty: false
    };
  }
  function normalize(d) {
    var b = blank(); if (!d || typeof d !== 'object') return b;
    var k;
    for (k in b.trip) if (d.trip && d.trip[k] != null) b.trip[k] = d.trip[k];
    if (!Array.isArray(b.trip.prefs)) b.trip.prefs = [];
    ['flights', 'stays', 'spots', 'stages', 'quests'].forEach(function (n) { if (Array.isArray(d[n])) b[n] = d[n]; });
    if (d.budget) {
      if (Array.isArray(d.budget.cats)) b.budget.cats = d.budget.cats;
      if (Array.isArray(d.budget.expenses)) b.budget.expenses = d.budget.expenses;
      b.budget.edited = !!d.budget.edited;
    }
    b.generated = !!d.generated; b.dirty = !!d.dirty;
    return b;
  }
  var S = normalize(window.TAStore.load());
  var ui = { tab: 'setup', stage: 0 };
  var saveTimer = null;
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      var ok = window.TAStore.save(S);
      var el = $('#saveState');
      if (!window.TAStore.persistent) el.textContent = 'MEMORY ONLY｜請用「匯出存檔」保存';
      else el.textContent = ok ? 'AUTO SAVE ● OK' : 'SAVE FAILED｜容量不足，請減少照片';
    }, 150);
  }
  function touchSettings() { if (S.generated) S.dirty = true; }

  /* ---------- 衍生數值 ---------- */
  function tripDays() { var n = Math.floor(num(S.trip.days)); return n > 0 ? Math.min(n, 60) : 0; }
  function stats() {
    var sq = 0, sd = 0, cleared = 0;
    S.stages.forEach(function (st) {
      var d = st.quests.filter(function (q) { return q.done; }).length;
      sq += st.quests.length; sd += d;
      if (st.quests.length && d === st.quests.length) cleared++;
    });
    var pq = S.quests.length, pd = S.quests.filter(function (q) { return q.done; }).length;
    var total = num(S.trip.budget);
    var spent = S.budget.expenses.reduce(function (a, e) { return a + num(e.amt); }, 0);
    var xp = (sd + pd) * 10;
    return { sq: sq, sd: sd, cleared: cleared, pq: pq, pd: pd, total: total, spent: spent, xp: xp, lv: Math.floor(xp / 100) + 1 };
  }
  function countdown() {
    var s = pDate(S.trip.start); if (!s) return { main: '--', sub: '尚未設定出發日' };
    var now = new Date(); var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var d = diffDays(today, s), n = tripDays();
    if (d > 0) return { main: 'D-' + d, sub: '距離出發 ' + d + ' 天' };
    if (d === 0) return { main: 'D-DAY', sub: '今天出發' };
    if (n && -d < n) return { main: 'DAY ' + (-d + 1), sub: '旅行進行中' };
    return { main: 'CLEAR', sub: '旅程已結束' };
  }

  /* ---------- 生成 ---------- */
  function generate() {
    var n = tripDays();
    if (!n) { toast('請先填寫出發及回程日期，或旅行天數'); go('setup'); return; }
    var start = pDate(S.trip.start);
    var oldDone = {}, oldCustom = [];
    S.stages.forEach(function (st, i) {
      st.quests.forEach(function (q) {
        if (q.key && q.done) oldDone[q.key] = true;
        if (q.custom) oldCustom.push({ day: i, q: q });
      });
    });
    var stages = [];
    for (var i = 0; i < n; i++) {
      var title = n === 1 ? '一日冒險' : i === 0 ? '出發關' : i === n - 1 ? '回程關' : '探索關';
      stages.push({ day: i + 1, date: start ? iso(addDays(start, i)) : '', title: title, quests: [] });
    }
    function dayOf(dateStr, fallback) {
      if (dateStr) for (var j = 0; j < stages.length; j++) if (stages[j].date === dateStr) return j;
      return fallback;
    }
    function slotOf(t, fb) {
      if (!t) return fb; var h = parseInt(t, 10);
      return h < 12 ? '上午' : h < 18 ? '下午' : '晚上';
    }
    function push(di, key, text, slot, kind) {
      stages[di].quests.push({ id: uid(), key: key, text: text, slot: slot, kind: kind, done: !!oldDone[key], custom: false });
    }
    S.flights.forEach(function (f) {
      var di = dayOf(f.date, f.dir === '回程' ? n - 1 : 0);
      var label = [f.dir, f.no].filter(Boolean).join(' ');
      var route = (f.from || f.to) ? '（' + (f.from || '?') + ' → ' + (f.to || '?') + '）' : '';
      push(di, 'fl:' + f.id, '搭乘航班｜' + (label || '航班') + route + (f.time ? ' ' + f.time : ''), slotOf(f.time, f.dir === '回程' ? '下午' : '上午'), 'fix');
    });
    S.stays.forEach(function (h) {
      var nm = h.name || '住宿';
      push(dayOf(h.cin, 0), 'in:' + h.id, '入住｜' + nm, '下午', 'fix');
      if (n > 1) push(dayOf(h.cout, n - 1), 'out:' + h.id, '退房｜' + nm, '上午', 'fix');
    });
    var explore = [];
    for (var e = 0; e < n; e++) if (n < 3 || (e > 0 && e < n - 1)) explore.push(e);
    var load = {}, outRange = 0, rot = 0;
    S.spots.forEach(function (sp) {
      if (!sp.name) return;
      var di = dayOf(sp.date, -1);
      if (di < 0) {
        if (sp.date && start) outRange++;
        di = explore.slice().sort(function (a, b) { return (load[a] || 0) - (load[b] || 0) || a - b; })[0];
      }
      load[di] = (load[di] || 0) + 1;
      push(di, 'sp:' + sp.id, (sp.booked ? '預約行程｜' : '景點｜') + sp.name + (sp.time ? ' ' + sp.time : ''), slotOf(sp.time, SLOTS[rot++ % 2]), sp.booked ? 'fix' : 'spot');
    });
    var prefs = S.trip.prefs || [], pi = 0;
    if (prefs.length) explore.forEach(function (di) {
      var count = Math.min(2, prefs.length);
      for (var c = 0; c < count; c++) {
        var p = prefs[pi++ % prefs.length], q = PREF_QUEST[p];
        if (q) push(di, 'pf:' + di + ':' + p, q[0], q[1], 'sug');
      }
    });
    oldCustom.forEach(function (o) { stages[Math.min(o.day, n - 1)].quests.push(o.q); });
    S.stages = stages;

    /* 行前任務 */
    var pdone = {}, pcustom = [];
    S.quests.forEach(function (q) { if (q.key && q.done) pdone[q.key] = true; if (q.custom) pcustom.push(q); });
    var list = [];
    function pq(key, text) { list.push({ id: uid(), key: key, text: text, done: !!pdone[key], custom: false }); }
    var place = S.trip.country || '目的地';
    pq('passport', '檢查護照有效期');
    pq('entry', '查詢' + place + '的入境及簽證要求（以官方公告為準）');
    pq(S.flights.length ? 'checkin' : 'bookflight', S.flights.length ? '辦理航班網上報到及選位' : '預訂來回航班');
    pq(S.stays.length ? 'stayok' : 'bookstay', S.stays.length ? '確認住宿訂單及入住時間' : '預訂住宿');
    pq('insurance', '購買旅遊保險');
    pq('sim', '準備上網方案（eSIM／SIM 卡／Wi-Fi 蛋）');
    pq('money', '準備當地貨幣及可用的付款方式');
    if (num(S.trip.people) > 1) pq('split', '與旅伴確認分帳方式');
    S.spots.forEach(function (sp) {
      if (!sp.name) return;
      pq('bk:' + sp.id, sp.booked ? '存好「' + sp.name + '」的預約確認' : '確認「' + sp.name + '」是否需要預約');
    });
    pq('pack', '收拾行李及充電用品');
    S.quests = list.concat(pcustom);

    if (!S.budget.cats.length || !S.budget.edited) allocBudget();
    S.generated = true; S.dirty = false; ui.stage = 0;
    save(); go('stages');
    toast(outRange ? '關卡已生成｜有 ' + outRange + ' 個景點日期不在行程內，已自動分配' : '關卡已生成｜GAME START');
  }
  function allocBudget() {
    var w = { '住宿': 30, '交通': 20, '餐飲': 25, '景點活動': 10, '購物': 10, '備用金': 5 };
    var p = S.trip.prefs || [];
    if (p.indexOf('美食') >= 0 || p.indexOf('咖啡廳') >= 0) w['餐飲'] += 5;
    if (p.indexOf('購物') >= 0) w['購物'] += 5;
    if (p.indexOf('主題樂園') >= 0 || p.indexOf('文化歷史') >= 0 || p.indexOf('K-POP 追星') >= 0) w['景點活動'] += 5;
    var sum = 0, k; for (k in w) sum += w[k];
    var total = num(S.trip.budget), old = {};
    S.budget.cats.forEach(function (c) { old[c.name] = c.id; });
    S.budget.cats = Object.keys(w).map(function (name) {
      return { id: old[name] || uid(), name: name, amt: total ? Math.round(total * w[name] / sum) : 0 };
    });
    S.budget.edited = false;
  }

  /* ---------- 繪製 ---------- */
  function renderHud() {
    var st = stats(), cd = countdown();
    var remain = st.total - st.spent, ratio = st.total ? st.spent / st.total : 0;
    var hp = !st.total ? 3 : ratio > 1 ? 0 : ratio > 0.85 ? 1 : ratio > 0.6 ? 2 : 3;
    var hearts = ''; for (var i = 0; i < 3; i++) hearts += px(i < hp ? 'heart' : 'heartOff');
    var place = [S.trip.country, S.trip.cities].filter(Boolean).join('・');
    $('#hud').innerHTML =
      '<div class="hud-card yellow wide"><p class="en-deco" style="color:#141414">COUNTDOWN</p><div class="val">' + esc(cd.main) + '</div><p class="lbl" style="color:#141414">' + esc(place || cd.sub) + '</p></div>' +
      '<div class="hud-card"><p class="en-deco">STAGE</p><div class="val">' + px('star') + st.cleared + ' / ' + S.stages.length + '</div><p class="lbl">已通關關卡</p></div>' +
      '<div class="hud-card"><p class="en-deco">QUEST</p><div class="val">' + px('flag') + st.pd + ' / ' + st.pq + '</div><p class="lbl">行前任務</p></div>' +
      '<div class="hud-card"><p class="en-deco">COIN</p><div class="val">' + px('coin') + (st.total ? money(remain) : '--') + '</div><p class="lbl">' + (st.total ? '剩餘預算 ' + esc(S.trip.currency) : '尚未設定預算') + '</p></div>' +
      '<div class="hud-card"><p class="en-deco">LV.' + st.lv + ' ／ HP</p><div class="val">' + hearts + '</div><div class="xpbar" title="經驗值 ' + st.xp + '"><i style="width:' + (st.xp % 100) + '%"></i></div></div>';
  }
  function renderTabs() {
    $('#tabs').innerHTML = TABS.map(function (t) {
      return '<button class="tab" role="tab" data-act="tab" data-tab="' + t.id + '" aria-selected="' + (ui.tab === t.id) + '"><span class="en-deco">' + t.en + '</span>' + t.zh + '</button>';
    }).join('');
    var bar = $('#tabs'), on = $('.tab[aria-selected="true"]', bar);
    if (on) bar.scrollLeft = Math.max(0, on.offsetLeft - bar.offsetLeft - (bar.clientWidth - on.offsetWidth) / 2);
  }
  function fld(label, bind, val, type, ph, cls, extra) {
    return '<label class="f ' + (cls || '') + '"><span>' + label + '</span><input type="' + (type || 'text') + '" data-bind="' + bind + '" value="' + esc(val) + '" placeholder="' + esc(ph || '') + '" ' + (extra || '') + '></label>';
  }
  function win(title, en, body, color) {
    return '<section class="win"><div class="win-bar ' + (color || '') + '"><span>' + title + '</span><span class="en-deco">' + en + '</span></div><div class="win-body">' + body + '</div></section>';
  }

  function viewSetup() {
    var t = S.trip;
    var base = '<div class="fields">' +
      fld('旅遊國家／地區', 'trip.country', t.country, 'text', '請輸入') +
      fld('城市', 'trip.cities', t.cities, 'text', '可填多個，以頓號分隔') +
      fld('出發日期', 'trip.start', t.start, 'date') +
      fld('回程日期', 'trip.end', t.end, 'date') +
      fld('旅行天數', 'trip.days', t.days, 'number', '填日期後自動計算', '', 'min="1" max="60"') +
      fld('人數', 'trip.people', t.people, 'number', '', '', 'min="1"') +
      fld('旅伴', 'trip.companions', t.companions, 'text', '姓名或暱稱', 'full') +
      fld('旅行總預算', 'trip.budget', t.budget, 'number', '金額', '', 'min="0"') +
      fld('貨幣', 'trip.currency', t.currency, 'text', '例如 HKD') +
      '</div>';
    var prefs = '<div class="chips">' + PREFS.map(function (p) {
      return '<button class="chip" data-act="pref" data-pref="' + esc(p) + '" aria-pressed="' + (t.prefs.indexOf(p) >= 0) + '">' + esc(p) + '</button>';
    }).join('') + '</div><label class="f mt"><span>其他偏好備註</span><textarea data-bind="trip.prefNote" placeholder="例如：不想太早起、想多留時間逛街">' + esc(t.prefNote) + '</textarea></label>';

    var fl = S.flights.map(function (f) {
      return '<div class="item">' +
        '<label class="f w2"><span>方向</span><select data-bind="flights:' + f.id + ':dir"><option' + (f.dir === '去程' ? ' selected' : '') + '>去程</option><option' + (f.dir === '回程' ? ' selected' : '') + '>回程</option><option' + (f.dir === '轉機' ? ' selected' : '') + '>轉機</option></select></label>' +
        fld('航班編號', 'flights:' + f.id + ':no', f.no, 'text', '', 'w2') +
        fld('日期', 'flights:' + f.id + ':date', f.date, 'date', '', 'w2') +
        fld('時間', 'flights:' + f.id + ':time', f.time, 'time', '', 'w2') +
        fld('出發機場', 'flights:' + f.id + ':from', f.from, 'text', '', 'w2') +
        fld('抵達機場', 'flights:' + f.id + ':to', f.to, 'text', '', 'w2') +
        '<button class="btn sm danger del w4" data-act="del" data-list="flights" data-id="' + f.id + '">刪除航班</button></div>';
    }).join('') || '<p class="muted">尚未加入航班。</p>';
    var st = S.stays.map(function (h) {
      return '<div class="item">' +
        fld('住宿名稱', 'stays:' + h.id + ':name', h.name, 'text', '', 'w2') +
        fld('入住日期', 'stays:' + h.id + ':cin', h.cin, 'date', '', 'w2') +
        fld('退房日期', 'stays:' + h.id + ':cout', h.cout, 'date', '', 'w2') +
        fld('地址', 'stays:' + h.id + ':addr', h.addr, 'text', '', 'w4') +
        '<button class="btn sm danger del w4" data-act="del" data-list="stays" data-id="' + h.id + '">刪除住宿</button></div>';
    }).join('') || '<p class="muted">尚未加入住宿。</p>';
    var sp = S.spots.map(function (s) {
      return '<div class="item">' +
        fld('景點／行程名稱', 'spots:' + s.id + ':name', s.name, 'text', '', 'w2') +
        fld('日期（選填）', 'spots:' + s.id + ':date', s.date, 'date', '', 'w2') +
        fld('時間', 'spots:' + s.id + ':time', s.time, 'time', '', 'w2') +
        fld('備註', 'spots:' + s.id + ':note', s.note, 'text', '地址、訂位編號等', 'w2') +
        '<label class="check w2"><input type="checkbox" class="cb" data-bind="spots:' + s.id + ':booked"' + (s.booked ? ' checked' : '') + '>已預約</label>' +
        '<button class="btn sm danger del w4" data-act="del" data-list="spots" data-id="' + s.id + '">刪除景點</button></div>';
    }).join('') || '<p class="muted">尚未加入景點或預約行程。</p>';

    return '<div class="grid2"><div class="stack">' +
      win('基本資料', 'TRIP INFO', base) +
      win('旅遊偏好', 'PLAY STYLE', prefs, 'pink') +
      '</div><div class="stack">' +
      win('航班資訊', 'FLIGHT', fl + '<button class="btn sm blue" data-act="add" data-list="flights">＋ 新增航班</button>') +
      win('住宿資訊', 'HOTEL', st + '<button class="btn sm blue" data-act="add" data-list="stays">＋ 新增住宿</button>') +
      win('已確定景點及預約', 'LOCKED SPOTS', sp + '<button class="btn sm blue" data-act="add" data-list="spots">＋ 新增景點</button>', 'yellow') +
      '</div></div>' +
      '<div class="start-bar mt"><div><p class="en-deco blink">PRESS START</p><p>填好後按下按鈕，自動生成每日關卡、行前任務及預算分配。</p></div>' +
      '<button class="btn primary big" data-act="generate">' + (S.generated ? '重新生成關卡' : '開始遊戲') + '</button></div>';
  }

  function emptyView(msg) {
    return '<div class="win"><div class="win-bar"><span>等待玩家</span><span class="en-deco">NO DATA</span></div><div class="win-body empty">' + px('pad') +
      '<h2>INSERT COIN</h2><p>' + msg + '</p><button class="btn primary" data-act="btnB">前往旅行設定</button></div></div>';
  }
  function questRow(q, bind, delAttr) {
    var tag = q.custom ? '<span class="tag">自訂</span>' : q.kind === 'sug' ? '<span class="tag sug">建議</span>' : q.kind === 'fix' ? '<span class="tag fix">已確定</span>' : '';
    return '<div class="q' + (q.done ? ' done' : '') + '"><input type="checkbox" class="cb" data-act="toggle" ' + delAttr + (q.done ? ' checked' : '') + ' aria-label="完成任務">' +
      '<input type="text" data-bind="' + bind + '" value="' + esc(q.text) + '" aria-label="任務內容">' + tag +
      '<button class="icon-btn" data-act="delq" ' + delAttr + ' aria-label="刪除任務">✕</button></div>';
  }
  function viewStages() {
    if (!S.stages.length) return emptyView('請先到「旅行設定」輸入日期或天數，然後按 A 鍵生成關卡。');
    if (ui.stage >= S.stages.length) ui.stage = 0;
    var map = S.stages.map(function (st, i) {
      var clear = st.quests.length && st.quests.every(function (q) { return q.done; });
      return (i ? '<span class="path"></span>' : '') +
        '<button class="node' + (i === ui.stage ? ' sel' : '') + (clear ? ' clear' : '') + '" data-act="stage" data-i="' + i + '" aria-label="第 ' + st.day + ' 天">' +
        (clear ? '<span class="flag">' + px('star') + '</span>' : '') + '<b>1-' + st.day + '</b><span>' + esc(st.date ? fmtDate(st.date).replace(/（.*/, '') : 'DAY ' + st.day) + '</span></button>';
    }).join('');
    var st = S.stages[ui.stage], body = '';
    SLOTS.forEach(function (sl) {
      var qs = st.quests.filter(function (q) { return q.slot === sl; });
      if (!qs.length) return;
      body += '<div><span class="slot-h">' + sl + '</span></div>' + qs.map(function (q) {
        return questRow(q, 'sq:' + ui.stage + ':' + q.id, 'data-scope="s" data-id="' + q.id + '"');
      }).join('');
    });
    if (!body) body = '<p class="muted">這一關還沒有任務，在下方新增。</p>';
    body += '<div class="addq"><select id="newSlot" aria-label="時段">' + SLOTS.map(function (s) { return '<option>' + s + '</option>'; }).join('') + '</select>' +
      '<input type="text" id="newQuest" placeholder="新增任務，例如：逛市場" aria-label="新增任務"><button class="btn sm primary" data-act="addq" data-scope="s">＋ 新增</button></div>';
    var done = st.quests.filter(function (q) { return q.done; }).length;
    return (S.dirty ? '<div class="start-bar" style="margin-bottom:14px"><p>旅行設定已更改，關卡尚未更新。</p><button class="btn primary sm" data-act="generate">重新生成</button></div>' : '') +
      win('關卡地圖', 'WORLD 1', '<div class="map">' + map + '</div><p class="hint">點選關卡查看任務；完成全部任務即可通關並獲得星星。</p>', 'yellow') +
      win('第 ' + st.day + ' 天｜' + esc(st.title) + (st.date ? '｜' + fmtDate(st.date) : ''), 'STAGE 1-' + st.day + '  ' + done + '/' + st.quests.length, body);
  }
  function viewQuests() {
    if (!S.generated && !S.quests.length) return emptyView('生成關卡後，這裡會列出出發前要完成的準備任務。');
    var body = S.quests.map(function (q) { return questRow(q, 'pq:' + q.id, 'data-scope="p" data-id="' + q.id + '"'); }).join('') || '<p class="muted">沒有任務。</p>';
    body += '<div class="addq"><input type="text" id="newQuest" placeholder="新增行前任務" aria-label="新增行前任務"><button class="btn sm primary" data-act="addq" data-scope="p">＋ 新增</button></div>' +
      '<p class="hint">每完成一項任務獲得 10 XP，每 100 XP 升一級。入境及簽證要求請以官方公告為準。</p>';
    return win('行前任務', 'BEFORE YOU GO', body, 'pink');
  }
  function budgetSummary() {
    var st = stats(), alloc = S.budget.cats.reduce(function (a, c) { return a + num(c.amt); }, 0);
    var ppl = Math.max(1, num(S.trip.people)), days = Math.max(1, tripDays());
    var cur = esc(S.trip.currency);
    function k(l, v, neg) { return '<div class="kpi' + (neg ? ' neg' : '') + '"><p class="lbl">' + l + '</p><p class="val">' + v + '</p></div>'; }
    return k('總預算 ' + cur, st.total ? money(st.total) : '--') + k('已花費', money(st.spent)) +
      k('剩餘', st.total ? money(st.total - st.spent) : '--', st.total && st.spent > st.total) +
      k('每人每日', st.total ? money(st.total / ppl / days) : '--') +
      (st.total && Math.abs(alloc - st.total) > 1 ? '<p class="muted" style="grid-column:1/-1">分類合計 ' + money(alloc) + '，與總預算相差 ' + money(alloc - st.total) + '。</p>' : '');
  }
  function catBar(c) {
    var sp = S.budget.expenses.filter(function (e) { return e.cat === c.id; }).reduce(function (a, e) { return a + num(e.amt); }, 0);
    var a = num(c.amt), pct = a ? Math.min(100, sp / a * 100) : (sp ? 100 : 0);
    return '<div class="bar' + (sp > a ? ' over' : '') + '"><i style="width:' + pct + '%"></i></div><p class="bar-cap">已用 ' + money(sp) + ' / ' + money(a) + (sp > a ? '｜超支' : '') + '</p>';
  }
  function viewBudget() {
    if (!S.budget.cats.length) return emptyView('生成關卡後，系統會按你的預算及偏好分配金幣。');
    var cats = S.budget.cats.map(function (c) {
      return '<div class="cat"><span class="nm">' + esc(c.name) + '</span><div class="bw" id="bar-' + c.id + '">' + catBar(c) + '</div>' +
        '<input type="number" min="0" data-bind="cat:' + c.id + '" value="' + esc(c.amt) + '" aria-label="' + esc(c.name) + '預算"></div>';
    }).join('');
    var opts = S.budget.cats.map(function (c) { return '<option value="' + c.id + '">' + esc(c.name) + '</option>'; }).join('');
    var names = {}; S.budget.cats.forEach(function (c) { names[c.id] = c.name; });
    var ex = S.budget.expenses.map(function (e) {
      return '<div class="exp"><span class="nm">' + esc(e.name) + '</span><span class="tag">' + esc(names[e.cat] || '其他') + '</span><span>' + money(num(e.amt)) + '</span>' +
        '<button class="icon-btn" data-act="del" data-list="expenses" data-id="' + e.id + '" aria-label="刪除支出">✕</button></div>';
    }).join('') || '<p class="muted">尚未記錄支出。</p>';
    return win('金幣總覽', 'COIN BANK', '<div class="kpis" id="budgetSummary">' + budgetSummary() + '</div>', 'yellow') +
      '<div class="grid2">' +
      win('預算分配', 'ALLOCATION', cats + '<div class="row between mt"><p class="hint" style="margin:0">金額可直接修改。</p><button class="btn sm" data-act="realloc">按偏好重新分配</button></div>') +
      win('支出記錄', 'EXPENSE LOG', ex + '<div class="addq"><input type="text" id="exName" placeholder="項目" aria-label="支出項目"><select id="exCat" aria-label="分類" style="flex:0 0 110px;width:110px">' + opts + '</select>' +
        '<input type="number" id="exAmt" min="0" placeholder="金額" aria-label="金額" style="flex:0 0 100px;width:100px"><button class="btn sm primary" data-act="addExp">＋ 記帳</button></div>') +
      '</div>';
  }
  function viewPhotos() {
    var list = S.spots.filter(function (s) { return s.name; });
    if (!list.length) return emptyView('在「旅行設定」加入已確定的景點後，這裡會變成你的拍立得相簿。');
    var cards = list.map(function (s, i) {
      return '<article class="pola"><div class="ph">' + (s.photo ? '<img src="' + esc(s.photo) + '" alt="' + esc(s.name) + '">' : px('cam') + '<span>尚未放入照片</span>') + '</div>' +
        '<p class="cap">' + esc(s.name) + '</p><p class="meta">' + esc([fmtDate(s.date), s.time].filter(Boolean).join(' ') || '日期未定') + (s.booked ? ' <span class="badge">已預約</span>' : '') + '</p>' +
        (s.note ? '<p class="meta">' + esc(s.note) + '</p>' : '') +
        '<div class="row"><button class="btn sm" data-act="photo" data-id="' + s.id + '">' + (s.photo ? '更換照片' : '上傳照片') + '</button>' +
        (s.photo ? '<button class="btn sm" data-act="rmPhoto" data-id="' + s.id + '">移除</button>' : '') + '</div>' +
        '<span class="stk">' + px(['heart', 'star', 'coin'][i % 3]) + '</span></article>';
    }).join('');
    return win('景點相簿', 'PHOTO BOOTH', '<div class="collage">' + cards + '</div><input type="file" id="photoFile" accept="image/*" hidden><p class="hint">照片只儲存在你的瀏覽器內，會自動縮小以節省空間。</p>', 'pink');
  }

  function render() {
    renderHud(); renderTabs();
    var v = { setup: viewSetup, stages: viewStages, quests: viewQuests, budget: viewBudget, photos: viewPhotos }[ui.tab];
    $('#screen').innerHTML = v();
  }
  function go(tab) { ui.tab = tab; render(); }

  /* ---------- 提示與對話框 ---------- */
  var toastTimer = null;
  function toast(msg) {
    var t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }
  var modalCb = null;
  function confirmBox(msg, cb) { $('#modalMsg').textContent = msg; $('#modal').hidden = false; modalCb = cb; }
  function closeModal() { $('#modal').hidden = true; modalCb = null; }

  /* ---------- 事件 ---------- */
  function findById(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  function questOf(scope, id) {
    if (scope === 'p') return { list: S.quests, q: findById(S.quests, id) };
    var st = S.stages[ui.stage]; return { list: st.quests, q: findById(st.quests, id) };
  }
  function syncDays(changed) {
    var t = S.trip, s = pDate(t.start), e = pDate(t.end);
    if (changed !== 'days' && s && e) {
      if (e < s) { t.end = ''; toast('回程日期不能早於出發日期'); }
      else t.days = String(diffDays(s, e) + 1);
    } else if (s && num(t.days) > 0 && (changed === 'days' || !e)) {
      t.end = iso(addDays(s, Math.floor(num(t.days)) - 1));
    }
    var a = $('[data-bind="trip.days"]'), b = $('[data-bind="trip.end"]');
    if (a && a.value !== t.days) a.value = t.days;
    if (b && b.value !== t.end) b.value = t.end;
  }

  document.addEventListener('input', function (ev) {
    var el = ev.target, bind = el.getAttribute && el.getAttribute('data-bind');
    if (!bind) return;
    var val = el.type === 'checkbox' ? el.checked : el.value;
    if (bind.indexOf('trip.') === 0) {
      var key = bind.slice(5); S.trip[key] = val; touchSettings();
      if (key === 'start' || key === 'end' || key === 'days') syncDays(key);
    } else if (bind.indexOf('sq:') === 0) {
      var p = bind.split(':'), q = findById(S.stages[+p[1]].quests, p[2]); if (q) q.text = val;
    } else if (bind.indexOf('pq:') === 0) {
      var q2 = findById(S.quests, bind.slice(3)); if (q2) q2.text = val;
    } else if (bind.indexOf('cat:') === 0) {
      var c = findById(S.budget.cats, bind.slice(4));
      if (c) { c.amt = num(val); S.budget.edited = true; $('#bar-' + c.id).innerHTML = catBar(c); $('#budgetSummary').innerHTML = budgetSummary(); }
    } else {
      var parts = bind.split(':'), it = findById(S[parts[0]], parts[1]);
      if (it) { it[parts[2]] = val; touchSettings(); }
    }
    save(); renderHud();
  });

  document.addEventListener('click', function (ev) {
    var el = ev.target.closest('[data-act]'); if (!el) return;
    var act = el.getAttribute('data-act'), id = el.getAttribute('data-id'), list = el.getAttribute('data-list');
    switch (act) {
      case 'tab': go(el.getAttribute('data-tab')); break;
      case 'btnB': go('setup'); window.scrollTo(0, 0); break;
      case 'generate': generate(); break;
      case 'pad': {
        var dir = el.getAttribute('data-dir'), idx = TABS.map(function (t) { return t.id; }).indexOf(ui.tab);
        if (dir === 'left') go(TABS[(idx + TABS.length - 1) % TABS.length].id);
        else if (dir === 'right') go(TABS[(idx + 1) % TABS.length].id);
        else window.scrollBy(0, dir === 'up' ? -320 : 320);
        break;
      }
      case 'pref': {
        var p = el.getAttribute('data-pref'), i = S.trip.prefs.indexOf(p);
        if (i >= 0) S.trip.prefs.splice(i, 1); else S.trip.prefs.push(p);
        el.setAttribute('aria-pressed', String(i < 0)); touchSettings(); save(); break;
      }
      case 'add':
        if (list === 'flights') S.flights.push({ id: uid(), dir: S.flights.length ? '回程' : '去程', no: '', date: '', time: '', from: '', to: '' });
        if (list === 'stays') S.stays.push({ id: uid(), name: '', addr: '', cin: '', cout: '' });
        if (list === 'spots') S.spots.push({ id: uid(), name: '', date: '', time: '', note: '', booked: false, photo: '' });
        touchSettings(); save(); render(); break;
      case 'del': {
        var arr = list === 'expenses' ? S.budget.expenses : S[list];
        var k = arr.indexOf(findById(arr, id)); if (k >= 0) arr.splice(k, 1);
        if (list !== 'expenses') touchSettings();
        save(); render(); break;
      }
      case 'stage': ui.stage = +el.getAttribute('data-i'); render(); break;
      case 'toggle': {
        var r = questOf(el.getAttribute('data-scope'), id);
        if (r.q) {
          r.q.done = el.checked; save(); render();
          if (r.q.done) {
            var st = S.stages[ui.stage];
            var all = el.getAttribute('data-scope') === 's' && st.quests.every(function (q) { return q.done; });
            toast(all ? 'STAGE CLEAR｜第 ' + st.day + ' 天通關' : '+10 XP');
          }
        }
        break;
      }
      case 'delq': {
        var r2 = questOf(el.getAttribute('data-scope'), id), n = r2.list.indexOf(r2.q);
        if (n >= 0) r2.list.splice(n, 1); save(); render(); break;
      }
      case 'addq': {
        var inp = $('#newQuest'), txt = inp.value.trim();
        if (!txt) { toast('請先輸入任務內容'); inp.focus(); break; }
        if (el.getAttribute('data-scope') === 'p') S.quests.push({ id: uid(), text: txt, done: false, custom: true });
        else S.stages[ui.stage].quests.push({ id: uid(), text: txt, slot: $('#newSlot').value, done: false, custom: true });
        save(); render(); break;
      }
      case 'realloc': allocBudget(); save(); render(); toast('已按偏好重新分配預算'); break;
      case 'addExp': {
        var nm = $('#exName').value.trim(), amt = num($('#exAmt').value);
        if (!nm || amt <= 0) { toast('請輸入項目及金額'); break; }
        S.budget.expenses.push({ id: uid(), name: nm, cat: $('#exCat').value, amt: amt });
        save(); render(); break;
      }
      case 'photo': { var f = $('#photoFile'); f.setAttribute('data-id', id); f.value = ''; f.click(); break; }
      case 'rmPhoto': { var s = findById(S.spots, id); if (s) s.photo = ''; save(); render(); break; }
      case 'export': exportSave(); break;
      case 'import': $('#importFile').value = ''; $('#importFile').click(); break;
      case 'reset':
        confirmBox('確定要清除所有旅行資料並重新開始嗎？此動作無法復原。', function () {
          window.TAStore.clear(); S = blank(); ui = { tab: 'setup', stage: 0 }; save(); render(); toast('已重置｜NEW GAME');
        });
        break;
      case 'modalYes': { var cb = modalCb; closeModal(); if (cb) cb(); break; }
      case 'modalNo': closeModal(); break;
    }
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Enter' && ev.target.id === 'newQuest') { var b = $('.addq [data-act="addq"]'); if (b) b.click(); }
    if (ev.key === 'Enter' && (ev.target.id === 'exAmt' || ev.target.id === 'exName')) { var c = $('[data-act="addExp"]'); if (c) c.click(); }
    if (ev.key === 'Escape' && !$('#modal').hidden) closeModal();
  });

  document.addEventListener('change', function (ev) {
    var el = ev.target;
    if (el.id === 'photoFile' && el.files && el.files[0]) loadPhoto(el.files[0], el.getAttribute('data-id'));
    if (el.id === 'importFile' && el.files && el.files[0]) {
      var rd = new FileReader();
      rd.onload = function () {
        try {
          var d = JSON.parse(rd.result);
          if (!d || typeof d !== 'object' || !d.trip) throw new Error('bad');
          S = normalize(d); ui = { tab: S.generated ? 'stages' : 'setup', stage: 0 }; save(); render(); toast('存檔已載入｜CONTINUE');
        } catch (e) { toast('無法讀取這個存檔檔案'); }
      };
      rd.readAsText(el.files[0]);
    }
  });

  function loadPhoto(file, id) {
    var sp = findById(S.spots, id); if (!sp) return;
    var rd = new FileReader();
    rd.onload = function () {
      var img = new Image();
      img.onload = function () {
        var out = rd.result;
        try {
          var max = 480, sc = Math.min(1, max / Math.max(img.width, img.height));
          var cv = document.createElement('canvas');
          cv.width = Math.round(img.width * sc); cv.height = Math.round(img.height * sc);
          cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
          out = cv.toDataURL('image/jpeg', 0.8);
        } catch (e) { /* 保留原圖 */ }
        sp.photo = out; save(); render(); toast('照片已放入相框');
      };
      img.onerror = function () { toast('無法讀取這張圖片'); };
      img.src = rd.result;
    };
    rd.readAsDataURL(file);
  }

  function exportSave() {
    try {
      var blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = url; a.download = 'travel-arcade-save.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      toast('存檔已匯出');
    } catch (e) { toast('匯出失敗'); }
  }

  /* ---------- 啟動 ---------- */
  Array.prototype.forEach.call(document.querySelectorAll('[data-px]'), function (el) { el.innerHTML = px(el.getAttribute('data-px')); });
  if (S.generated) ui.tab = 'stages';
  render(); save();
})();
