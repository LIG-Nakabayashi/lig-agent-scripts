/* LIG Agent portal - job list / job detail enhancements
 * 1) list cards: annual salary badge (replaces the 給与 row when the salary can be read)   2) detail: internal link block
 * 3) detail: related job cards - image alt with company name
 * DOM is built with createElement only (no innerHTML) to stay WAF-safe.
 */
(function () {
  'use strict';
  var D = document;

  var MAP = {
    '会社形態': { '受託（制作会社）': 'MF1', 'インハウス（事業会社）': 'MF2', 'その他': 'MF3', 'どちらでも可': 'MF4' },
    '雇用形態': { '正社員': 'EC1', '契約社員': 'EC2' },
    'キーワード': { '完全出社型': 'TC1', 'フルリモート': 'TC2', 'リモートワーク可': 'TC3', 'リモート×出社': 'TC4', 'フレックス': 'TC5', '未経験可': 'TC6', '未経験者歓迎': 'TC7', '土日祝休み': 'TC8', '制作会社': 'TC9', 'インハウス': 'TC10', '服装自由': 'TC11', '副業可': 'TC12', '産休・育休利用実績あり': 'TC13', '資格取得支援制度あり': 'TC14', '年間休日120日以上': 'TC15', '駅から徒歩5分': 'TC16', '上場企業': 'TC17', '語学力を生かせる': 'TC18', '月給25万円以上': 'TC19', '平均残業時間10時間/月 以内': 'TC21', '育児中社員在籍中': 'TC22', '時短勤務可': 'TC23', '面接1回': 'TC24', '福利厚生充実': 'TC25', '家賃補助あり（規定あり）': 'TC26', '東京23区内': 'TC27', '年収６００万円以上': 'TC28', '20代の管理職実績あり': 'TC29' }
  };

  function el(tag, cls, text) {
    var e = D.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function addStyle(id, css) {
    if (D.getElementById(id)) return;
    var st = el('style');
    st.id = id;
    st.textContent = css;
    D.head.appendChild(st);
  }
  function rowText(scope, label) {
    var ths = scope.querySelectorAll('th');
    for (var i = 0; i < ths.length; i++) {
      if (ths[i].textContent.trim() === label) {
        var td = ths[i].parentElement.querySelector('td');
        return td ? td.textContent.trim() : '';
      }
    }
    return '';
  }

  /* ---------- salary parsing ---------- */
  function toMan(num, unit) {
    var v = parseFloat(String(num).replace(/,/g, ''));
    if (isNaN(v)) return null;
    return unit === '円' ? v / 10000 : v;
  }
  function parseSalary(raw) {
    var t = String(raw || '').replace(/[０-９]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 65248); })
      .replace(/，/g, ',').replace(/\s+/g, '');
    var N = '([\\d,]+(?:\\.\\d+)?)', U = '(万円|万|円)';
    var range = new RegExp(N + U + '?(?:[〜～~\\-－ー―–]|から)' + N + U);
    var monthly = /月給|月収|月額|時給|日給/;
    var i = t.search(/年収(?!例)/); /* 年収例 is an example, not the offered range */
    /* 1st: right after the word 年収 / 2nd: the head of the text, unless a monthly wage comes first */
    var segs = [];
    if (i > -1) segs.push([t.slice(i, i + 45), false]);
    segs.push([t.slice(0, 45), true]);
    var m = null, lo, hi = null;
    for (var k = 0; k < segs.length && !m; k++) {
      var seg = segs[k][0];
      var r = seg.match(range); /* only a stated range (lower - upper) is shown; a single figure is not */
      if (!r) continue;
      if (segs[k][1] && monthly.test(seg.slice(0, r.index))) continue;
      m = r;
    }
    if (!m) return null;
    if (m.length > 3) { lo = toMan(m[1], m[2] || m[4]); hi = toMan(m[3], m[4]); }
    else lo = toMan(m[1], m[2]);
    if (lo == null || lo < 150 || lo > 5000) return null;
    if (hi == null || hi < lo || hi > 9999) return null;
    return { lo: Math.round(lo), hi: hi == null ? null : Math.round(hi) };
  }
  function yen(v) {
    var n = parseFloat(String(v).replace(/[,\s円]/g, ''));
    return isNaN(n) ? NaN : n;
  }
  function salaryLabel(s) {
    var f = function (v) { return v.toLocaleString('ja-JP'); };
    if (s.exact) return f(s.lo) + '万円';
    return s.hi && s.hi !== s.lo ? f(s.lo) + '万〜' + f(s.hi) + '万円' : f(s.lo) + '万円〜';
  }

  /* ---------- 1) list cards ---------- */
  function listCards() {
    var cards = D.querySelectorAll('.mod-jobResultBox');
    if (!cards.length) return;
    addStyle('lig-jp-style-list', [
      '.lig-sal{display:inline-flex;align-items:baseline;gap:8px;margin:6px 0 10px;padding:6px 12px;background:#f0f0ff;border-left:3px solid #2d2dff;border-radius:2px;line-height:1.4}',
      '.lig-sal__l{font-size:11px;font-weight:700;color:#2d2dff}',
      '.lig-sal__v{font-size:17px;font-weight:700;color:#0d0d0d}',
      '@media(max-width:767px){.lig-sal__v{font-size:15px}}'
    ].join(''));
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i];
      if (c.querySelector('.lig-sal')) continue;
      var tbl = c.querySelector('table.mod-table2');
      if (!tbl) continue;
      /* 1st choice: the structured fields synced from PORTERS (年収下限 / 年収上限 / 給与形態).
         Their raw rows are always hidden; the badge is built from them when the unit is 年収.
         Text parsing of 給与 is only a fallback for jobs whose structured fields are still empty. */
      var unit = '', lo = NaN, hi = NaN, rowsS = tbl.querySelectorAll('tr');
      for (var r = 0; r < rowsS.length; r++) {
        var thS = rowsS[r].querySelector('th'), tdS = rowsS[r].querySelector('td');
        if (!thS || !tdS) continue;
        var key = thS.textContent.trim(), val = tdS.textContent.trim();
        if (key === '年収下限') { lo = yen(val); rowsS[r].style.display = 'none'; }
        else if (key === '年収上限') { hi = yen(val); rowsS[r].style.display = 'none'; }
        else if (key === '給与形態') { unit = val; rowsS[r].style.display = 'none'; }
      }
      /* 給与形態 is only filled for back-filled jobs; jobs synced from PORTERS carry the two amounts only,
         so an amount of 1.5 million yen or more is read as a yearly figure (monthly wages are far below it). */
      var s = null;
      if (unit || !isNaN(lo)) {
        if ((!unit || unit === '年収') && lo >= 1500000 && lo <= 50000000) {
          s = { lo: Math.round(lo / 10000), hi: hi >= lo && hi <= 99990000 ? Math.round(hi / 10000) : null, exact: hi === lo };
        }
      } else {
        s = parseSalary(rowText(tbl, '給与'));
      }
      if (!s) continue;
      var b = el('div', 'lig-sal');
      b.appendChild(el('span', 'lig-sal__l', '想定年収'));
      b.appendChild(el('span', 'lig-sal__v', salaryLabel(s)));
      /* the badge replaces the long 給与 row, so the salary is shown once per card */
      var ths = tbl.querySelectorAll('th');
      for (var j = 0; j < ths.length; j++) {
        if (ths[j].textContent.trim() === '給与') ths[j].parentElement.style.display = 'none';
      }
      var anchor = c.querySelector('.job-excerpt-wrap');
      if (anchor) anchor.parentElement.insertBefore(b, anchor.nextSibling);
      else tbl.parentElement.insertBefore(b, tbl);
    }
  }

  function isMember() {
    var u = D.getElementById('login_user_id');
    return !!(u && u.value && u.value !== '0');
  }

  /* ---------- 2) detail: internal links ---------- */
  function detailLinks() {
    if (!/^\/kyujin\/\d+/.test(location.pathname) || D.getElementById('lig-il')) return;
    var sec = D.querySelector('section.detail_table');
    if (!sec) return;
    var groups = [];
    function push(label, items) { if (items.length) groups.push([label, items]); }

    /* breadcrumb: /zenkoku/PC13, /zenkoku/PM61, /zenkoku/PM61/MB1, /zenkoku/PM61/MC2 */
    var area = [], job = [], cross = [], names = {}, seen = {};
    var as = D.querySelectorAll('.breadcrumb a[href*="/zenkoku/"]');
    for (var i = 0; i < as.length; i++) {
      var name = as[i].textContent.trim();
      var seg = (as[i].getAttribute('href').split('/zenkoku/')[1] || '').split(/[?#]/)[0].split('/');
      if (!name || !seg[0] || seen[seg.join('/')]) continue;
      seen[seg.join('/')] = 1;
      if (seg.length === 1) {
        names[seg[0]] = name;
        (/^(PC|PM)\d+$/.test(seg[0]) ? area : job).push([name, '/zenkoku/' + seg[0]]);
      } else if (seg.length === 2 && /^M[BC]\d+$/.test(seg[1])) {
        if (!seen[seg[1]]) { seen[seg[1]] = 1; job.push([name, '/zenkoku/' + seg[1]]); }
        if (names[seg[0]]) cross.push([names[seg[0]] + ' × ' + name, '/zenkoku/' + seg.join('/')]);
      }
    }
    push('勤務地', area);
    push('職種', job);
    push('勤務地×職種', cross);

    ['会社形態', '雇用形態'].forEach(function (k) {
      var v = rowText(sec, k), code = MAP[k][v];
      push(k, code ? [[v, '/zenkoku/' + code]] : []);
    });

    /* キーワード is hidden (blurred) for non-members, so only members get these links */
    if (isMember()) {
      var kwItems = [];
      rowText(sec, 'キーワード').split(/[、,]/).forEach(function (x) {
        var k = x.trim();
        if (MAP['キーワード'][k]) kwItems.push([k, '/zenkoku/' + MAP['キーワード'][k]]);
      });
      push('こだわり条件', kwItems);
    }
    if (!groups.length) return;

    addStyle('lig-jp-style-detail', [
      '.lig-il{margin:24px 0;padding:20px 24px;background:#f5f5f7;border-radius:6px;text-align:left}',
      '.lig-il__h{margin:0 0 14px;font-size:16px;font-weight:700;color:#0d0d0d}',
      '.lig-il__g{display:flex;gap:12px;margin:0 0 10px}',
      '.lig-il__g:last-child{margin-bottom:0}',
      '.lig-il__l{flex:0 0 104px;padding-top:6px;font-size:12px;font-weight:700;color:#666}',
      '.lig-il__c{flex:1;display:flex;flex-wrap:wrap;gap:8px;margin:0;padding:0;list-style:none}',
      '.lig-il__c a{display:inline-block;padding:5px 12px;background:#fff;border:1px solid #d0d0d0;border-radius:999px;font-size:12px;line-height:1.5;color:#0d0d0d;text-decoration:none}',
      '.lig-il__c a:hover,.lig-il__c a:focus{border-color:#2d2dff;color:#2d2dff;text-decoration:none}',
      '@media(max-width:767px){.lig-il{padding:16px}.lig-il__g{flex-direction:column;gap:4px}.lig-il__l{flex:none;padding-top:0}}'
    ].join(''));
    var nav = el('nav', 'lig-il');
    nav.id = 'lig-il';
    nav.setAttribute('aria-label', 'この求人に近い条件で探す');
    nav.appendChild(el('h2', 'lig-il__h', 'この求人に近い条件で探す'));
    groups.forEach(function (g) {
      var row = el('div', 'lig-il__g');
      row.appendChild(el('span', 'lig-il__l', g[0]));
      var ul = el('ul', 'lig-il__c');
      g[1].forEach(function (it) {
        var li = el('li');
        var a = el('a', '', it[0] + 'の求人');
        a.href = it[1];
        li.appendChild(a);
        ul.appendChild(li);
      });
      row.appendChild(ul);
      nav.appendChild(row);
    });
    sec.parentElement.insertBefore(nav, sec.nextSibling);
  }

  /* ---------- 3) detail: related cards ---------- */
  function relatedAlt() {
    var items = D.querySelectorAll('.mod-slider__item');
    for (var i = 0; i < items.length; i++) {
      var ps = items[i].querySelectorAll('.detail .description');
      var img = items[i].querySelector('.img img');
      if (img && ps.length >= 2) img.alt = ps[1].textContent.trim() + '（' + ps[0].textContent.trim() + '）の求人画像';
    }
  }

  function run() {
    listCards();
    detailLinks();
    relatedAlt();
  }
  function start() {
    run();
    setTimeout(run, 1500);
    D.addEventListener('pjax:end', run);
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start);
  else start();
  window.__ligSalaryParse = parseSalary;
})();
