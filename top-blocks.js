/* LIG Agent portal - TOP page blocks
 * 1) job category banners (designer / director / engineer / marketer)  2) agent introduction  3) company interviews
 * DOM is built with createElement only (no innerHTML) to stay WAF-safe.
 */
(function () {
  'use strict';
  if (location.pathname !== '/' && location.pathname !== '/index.php') return;
  var D = document;

  /* ---------- editable data ---------- */
  /* banner images live in this repo (img/), served by jsDelivr from the same tag as this file */
  var IMG_BASE = (function () {
    var c = D.currentScript && D.currentScript.src;
    return c ? c.slice(0, c.lastIndexOf('/') + 1) + 'img/' : 'https://cdn.jsdelivr.net/gh/LIG-Nakabayashi/lig-agent-scripts@main/img/';
  })();
  var CATS = [
    { name: 'デザイナー職特集', alt: '専門スキルを活かして働く デザイナー職特集', href: '/zenkoku/MC1,2,3,4,7,8', img: 'cat-designer.jpg' },
    { name: 'ディレクター職特集', alt: 'チームを導き形にする ディレクター職特集', href: '/zenkoku/MC5,50,6', img: 'cat-director.jpg' },
    { name: 'エンジニア職特集', alt: '技術力でキャリアを築く エンジニア職特集', href: '/zenkoku/MB2,3', img: 'cat-engineer.jpg' },
    { name: 'マーケター特集', alt: '戦略で売上をつくる マーケター特集', href: '/zenkoku/MB5', img: 'cat-marketer.jpg' }
  ];
  var AGENT = {
    title: 'キャリアデザイナー紹介',
    lead: '制作現場を知るキャリアデザイナーが、あなたの転職をサポートします',
    text: 'LIG Agentは、Web制作会社のLIGが運営するクリエイター向けの転職エージェントです。キャリアの相談から求人紹介、ポートフォリオ添削、内定後の条件交渉まで、すべて無料でサポートします。',
    img: '/systemdata/free-content/2026-12-10_b0453a5ee9ea39311ef0c93ade3556b1.png?public=1',
    points: [
      ['現場目線のキャリア提案', '制作会社LIGだからわかる仕事の中身や現場の空気をふまえて、合う環境を一緒に考えます。'],
      ['ポートフォリオ添削・面接対策', 'クリエイターに特化した視点で、応募書類とポートフォリオ、面接の準備を支援します。'],
      ['厳選した求人紹介', '数を追わず厳選してご紹介するので、入社後のミスマッチが少なくなります。']
    ],
    more: ['LIG Agentについて詳しく見る', '/contents/about'],
    cta: ['無料でキャリア相談する', '/member/register']
  };
  var INTERVIEWS = [
    ['https://liginc.co.jp/685258', 'デザインと経営が地続きの少数精鋭集団。「SNKRDUNK」運営元、株式会社SODAの魅力紹介！', 'https://liginc.co.jp/wp-content/uploads/2026/10/ec_260916_m_B_ogp-1.jpg'],
    ['https://liginc.co.jp/684604', 'IP案件に強い制作会社はやっぱり人気。株式会社ジュニの魅力を、エージェントの私が全力解説！', 'https://liginc.co.jp/wp-content/uploads/2026/09/ec_260914_m_ogp-2.jpg'],
    ['https://liginc.co.jp/685448', '医療の情報格差にデザインで挑む。社会貢献も数字も本気になれる、株式会社QLifeの魅力を紹介！', 'https://liginc.co.jp/wp-content/uploads/2026/10/ec_261006_m_ogp.jpg'],
    ['https://liginc.co.jp/685695', '技術力だけで人を見ない。「人を育てる」を本気で貫くSES企業、株式会社ダブルクロップを紹介！', 'https://liginc.co.jp/wp-content/uploads/2026/09/ec_261007_m4_ogp.jpg']
  ];
  var INTERVIEW_MORE = 'https://liginc.co.jp/education/featured-companies';

  /* ---------- helpers ---------- */
  function el(tag, cls, text) {
    var e = D.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function link(cls, text, href, blank) {
    var a = el('a', cls, text);
    a.href = href;
    if (blank) { a.target = '_blank'; a.rel = 'noopener'; }
    return a;
  }
  function h2By(text) {
    var a = D.querySelectorAll('h2');
    for (var i = 0; i < a.length; i++) if (a[i].textContent.indexOf(text) > -1) return a[i];
    return null;
  }
  /* every TOP widget is a direct child of the one big .widgetlayout1 that holds the search box */
  function layout() {
    var h = D.querySelector('h2.mod-h7') || h2By('求人特集');
    var w = h && h.closest('.widget');
    return w ? w.parentElement : null;
  }
  function childOf(big, n) {
    while (n && n.parentElement !== big) n = n.parentElement;
    return n || null;
  }
  function track(name, label) {
    try { if (window.gtag) window.gtag('event', name, { link_label: label }); } catch (e) {}
  }
  function shell(id, title) {
    var w = el('div', 'widget lig-tb lig-tb__widget');
    w.id = id;
    w.appendChild(el('h2', '', title));
    return { wrap: w, body: w };
  }

  var CSS = [
    '.lig-tb{clear:both;width:100%}',
    '.lig-tb__widget{padding-bottom:8px}',
    '.lig-cat{display:grid;grid-template-columns:repeat(2,1fr);gap:16px;margin:0;padding:0}',
    '.lig-cat a{display:block;overflow:hidden;border-radius:6px;background:#222;aspect-ratio:686/305}',
    '.lig-cat img{display:block;width:100%;height:100%;object-fit:cover;transition:transform .25s,opacity .25s}',
    '.lig-cat a:hover img,.lig-cat a:focus img{transform:scale(1.04);opacity:.88}',
    '.lig-ag{display:flex;gap:28px;align-items:flex-start;background:#f5f5f7;border-radius:8px;padding:28px}',
    '.lig-ag__img{flex:0 0 36%;max-width:36%}',
    '.lig-ag__img img{display:block;width:100%;height:auto;border-radius:6px}',
    '.lig-ag__b{flex:1;min-width:0;text-align:left}',
    '.lig-ag__lead{margin:0 0 10px;font-size:18px;font-weight:700;line-height:1.5;color:#0d0d0d}',
    '.lig-ag__text{margin:0 0 16px;font-size:14px;line-height:1.8;color:#333}',
    '.lig-ag__pts{list-style:none;margin:0 0 20px;padding:0}',
    '.lig-ag__pts li{position:relative;margin:0 0 10px;padding-left:18px;font-size:13px;line-height:1.7;color:#333}',
    '.lig-ag__pts li:before{content:"";position:absolute;left:0;top:.6em;width:8px;height:8px;border-radius:50%;background:#2d2dff}',
    '.lig-ag__pts b{display:block;font-size:14px;color:#0d0d0d}',
    '.lig-ag__btns{display:flex;flex-wrap:wrap;gap:10px}',
    '.lig-btn{display:inline-block;padding:12px 22px;border-radius:4px;font-size:14px;font-weight:700;line-height:1.4;text-align:center;text-decoration:none}',
    '.lig-btn:hover,.lig-btn:focus{opacity:.85;text-decoration:none}',
    '.lig-btn--p{background:#2d2dff;color:#fff!important;border:1px solid #2d2dff}',
    '.lig-btn--s{background:#fff;color:#0d0d0d!important;border:1px solid #0d0d0d}',
    '.lig-more{margin:16px 0 0;text-align:center}',
    '@media(max-width:767px){',
    '.lig-cat{grid-template-columns:1fr 1fr;gap:8px}',
    '.lig-ag{flex-direction:column;gap:16px;padding:18px}',
    '.lig-ag__img{flex:none;max-width:100%;width:100%}',
    '.lig-ag__lead{font-size:16px}',
    '.lig-btn{display:block;width:100%}',
    '}'
  ].join('');

  /* ---------- blocks ---------- */
  function buildCats() {
    var s = shell('lig-tb-cat', '職種から求人を探す');
    var nav = el('nav', 'lig-cat');
    nav.setAttribute('aria-label', '職種から求人を探す');
    CATS.forEach(function (c) {
      var a = link('', null, c.href);
      var img = el('img');
      img.src = IMG_BASE + c.img;
      img.alt = c.alt;
      img.width = 686;
      img.height = 305;
      a.appendChild(img);
      a.addEventListener('click', function () { track('top_jobcat_click', c.name); });
      nav.appendChild(a);
    });
    s.body.appendChild(nav);
    return s.wrap;
  }

  function buildAgent() {
    var s = shell('lig-tb-agent', AGENT.title);
    var box = el('div', 'lig-ag');
    var im = el('div', 'lig-ag__img');
    var img = el('img');
    img.src = AGENT.img;
    img.alt = 'LIG Agentのキャリアデザイナー';
    img.loading = 'lazy';
    im.appendChild(img);
    var b = el('div', 'lig-ag__b');
    b.appendChild(el('p', 'lig-ag__lead', AGENT.lead));
    b.appendChild(el('p', 'lig-ag__text', AGENT.text));
    var ul = el('ul', 'lig-ag__pts');
    AGENT.points.forEach(function (p) {
      var li = el('li');
      li.appendChild(el('b', '', p[0]));
      li.appendChild(D.createTextNode(p[1]));
      ul.appendChild(li);
    });
    b.appendChild(ul);
    var btns = el('div', 'lig-ag__btns');
    var c1 = link('lig-btn lig-btn--p', AGENT.cta[0], AGENT.cta[1]);
    c1.addEventListener('click', function () { track('top_agent_click', 'register'); });
    var c2 = link('lig-btn lig-btn--s', AGENT.more[0], AGENT.more[1]);
    c2.addEventListener('click', function () { track('top_agent_click', 'about'); });
    btns.appendChild(c1);
    btns.appendChild(c2);
    b.appendChild(btns);
    box.appendChild(im);
    box.appendChild(b);
    s.body.appendChild(box);
    return s.wrap;
  }

  /* same markup as the CMS "事例紹介" widget so it inherits the site styles */
  function buildInterviews() {
    var w = el('div', 'widget widget3 box-pc-2 box-sp-1 style-pc-1 style-sp-1 style-movie style-html lig-tb');
    w.id = 'lig-tb-interview';
    w.appendChild(el('h2', '', '企業インタビュー'));
    var inner = el('div', 'widget-inner');
    INTERVIEWS.forEach(function (it) {
      var d = el('div', 'widget-data');
      var n = el('div', 'no-link');
      var d2 = el('div', 'widget-data');
      var a = link('', null, it[0], true);
      var sp = el('span', 'img');
      var pic = el('picture');
      var img = el('img');
      img.src = it[2];
      img.alt = it[1];
      img.loading = 'lazy';
      pic.appendChild(img);
      sp.appendChild(pic);
      a.appendChild(sp);
      a.addEventListener('click', function () { track('top_interview_click', it[0]); });
      d2.appendChild(a);
      var h3 = el('h3', 'title');
      var a2 = link('', it[1], it[0], true);
      a2.style.color = 'inherit';
      a2.style.textDecoration = 'none';
      h3.appendChild(a2);
      n.appendChild(d2);
      n.appendChild(h3);
      d.appendChild(n);
      inner.appendChild(d);
    });
    w.appendChild(inner);
    var more = el('p', 'lig-more');
    more.appendChild(link('lig-btn lig-btn--s', '企業インタビューをもっと見る', INTERVIEW_MORE, true));
    w.appendChild(more);
    return w;
  }

  /* ---------- mount ---------- */
  function mount() {
    if (!D.getElementById('lig-tb-style')) {
      var st = el('style');
      st.id = 'lig-tb-style';
      st.textContent = CSS;
      D.head.appendChild(st);
    }
    var big = layout();
    if (!big) return;
    var hot = childOf(big, D.getElementById('hot-job'));
    var toku = childOf(big, h2By('求人特集'));
    var jirei = childOf(big, h2By('事例紹介'));
    if (hot && !D.getElementById('lig-tb-cat')) big.insertBefore(buildCats(), hot);
    if (toku && !D.getElementById('lig-tb-agent')) big.insertBefore(buildAgent(), toku.nextSibling);
    if (jirei && !D.getElementById('lig-tb-interview')) big.insertBefore(buildInterviews(), jirei.nextSibling);
  }
  function run() { mount(); setTimeout(mount, 1500); }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', run);
  else run();
})();
