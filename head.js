/* LIG Agent ポータル 追加スクリプト（<head>内で読み込む分）
   読み込み位置: タグ設定「Google Analyticsタグ」
   各機能は try/catch で区切り、1つが失敗しても他が止まらないようにしている。
   中身のコードはタグ設定にあったものをそのまま移している。 */

/* ===== 求人詳細「企業情報」→「求人取扱企業」 ===== */
try {
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.detail_table h2').forEach(h2 => {
    if (h2.textContent.replace(/\s+/g, '') === '企業情報') h2.textContent = '求人取扱企業';
  });
});
} catch (e) { console.error('[lig head.js] 求人詳細「企業情報」→「求人取扱企業」', e); }

/* ===== 特定求人に動画・「会社を知る」テーブルを追加 ===== */
try {
document.addEventListener('DOMContentLoaded', function () {
  // 求人ごとの設定。article が無ければ動画のみ
  const JOBS = {
    '/kyujin/2616': {
      videoId: 'YeY3XalQyDg',
      videoTitle: '【1日密着】選ばれ続けるデザイナーになるために｜グラフィックもWebも企画も、すべてを武器にできるキューの成長環境とは',
      person: '佐々木 織月さん',
      dept: '株式会社キュー デザイナー',
      article: {
        url: 'https://liginc.co.jp/679039',
        title: '選ばれ続けるデザイナーになる。グラフィックもWebも企画も、すべてを武器にできるキューの成長環境とは。',
        thumb: 'https://liginc.co.jp/wp-content/uploads/2026/03/ec_260316_m.jpg',
      },
    },
    '/kyujin/2171': {
      videoId: 'GW6VB8pAM6w',
      videoTitle: '動画を見る',
      person: '',
      dept: '',
      article: null,
    },
  };

  const key = Object.keys(JOBS).find(k => location.pathname.includes(k));
  if (!key) return;
  const C = JOBS[key];
  const meta = (C.person || C.dept) ? `<p class="lig-know-meta">${C.person}<br>${C.dept}</p>` : '';

  // ① excerptBox を非表示にして YouTube 埋め込み
  const ex = document.querySelector('.mod-jobDetailBox__excerptBox, .mod-excerptBox, .excerptBox-primary');
  if (ex) {
    ex.style.display = 'none';
    ex.insertAdjacentHTML('afterend', `
      <div class="lig-video-wrapper">
        <iframe src="https://www.youtube.com/embed/${C.videoId}"
          style="position:absolute;top:0;left:0;width:100%;height:100%;border:none;"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowfullscreen></iframe>
      </div>
    `);
  }

  // ② 「会社を知る」テーブル
  const detailTable = document.querySelector('.detail_table');
  if (detailTable) {
    const articleRow = C.article ? `
      <tr>
        <th>記事で見る</th>
        <td>
          <div class="lig-know-inner">
            <a href="${C.article.url}" target="_blank" rel="noopener" class="lig-know-thumb"><img src="${C.article.thumb}"></a>
            <div>
              <a href="${C.article.url}" target="_blank" rel="noopener" class="lig-know-title">${C.article.title}</a>
              ${meta}
            </div>
          </div>
        </td>
      </tr>` : '';

    detailTable.insertAdjacentHTML('afterend', `
      <div>
        <h2 style="font-size:18px;font-weight:bold;border-left:4px solid #1633FF;padding-left:10px;margin:32px 0 16px;">会社を知る</h2>
        <table class="lig-know-table">
          ${articleRow}
          <tr>
            <th>動画で見る</th>
            <td>
              <div class="lig-know-inner">
                <div class="lig-know-video-wrap">
                  <a href="https://youtu.be/${C.videoId}" target="_blank" rel="noopener">
                    <img src="https://img.youtube.com/vi/${C.videoId}/mqdefault.jpg">
                    <div class="lig-know-play"><div class="lig-know-play-arrow"></div></div>
                  </a>
                </div>
                <div>
                  <a href="https://youtu.be/${C.videoId}" target="_blank" rel="noopener" class="lig-know-title">${C.videoTitle}</a>
                  ${meta}
                </div>
              </div>
            </td>
          </tr>
        </table>
      </div>
    `);
  }
});
} catch (e) { console.error('[lig head.js] 特定求人に動画・「会社を知る」テーブルを追加', e); }

/* ===== ①非公開求人CTA（TOP・求人特集の前） ===== */
try {
!function(){function e(e,t,n){var d=document.createElement(e);return t&&(d.className=t),n&&(d.textContent=n),d}function t(){if("/"===location.pathname||""===location.pathname){var t=document.querySelector('input[name="login_user_id"],#login_user_id');if(!(t&&""!==t.value&&"0"!==t.value||document.querySelector('.member:not(.hide) a[href*="/mypage/logout"]')||document.querySelector(".lg-hidden-cta"))){var n=[].filter.call(document.querySelectorAll("h2"),function(e){return"求人特集"===e.textContent.replace(/\s/g,"")})[0];if(n){var d=n.closest("section")||n.parentElement,a=e("section","lg-hidden-cta"),i=e("div","lg-hidden-cta__text");i.appendChild(e("p","lg-hidden-cta__ttl","非公開求人多数"));var o=e("p","lg-hidden-cta__body");["Webに掲載しているのは、求人全体のごく一部。","会員登録いただくと、サイトには載せていない","非公開求人をご紹介できます"].forEach(function(t,n){n&&o.appendChild(e("br")),o.appendChild(document.createTextNode(t))}),i.appendChild(o);var r=e("div","lg-hidden-cta__btnwrap");r.appendChild(e("p","lg-hidden-cta__note","簡単1分で完了"));var l=e("a","lg-hidden-cta__btn","LIG Agentに登録する（無料）");l.href="/member/register",r.appendChild(l),a.appendChild(i),a.appendChild(r),d.parentNode.insertBefore(a,d)}}}}"loading"===document.readyState?document.addEventListener("DOMContentLoaded",t):t()}();
} catch (e) { console.error('[lig head.js] ①非公開求人CTA（TOP・求人特集の前）', e); }

/* ===== ②注目求人をデザイナー系でランダム表示（TOP） ===== */
try {
!function(){var t={path:"/zenkoku/MB1",pages:5,fetchPages:2,count:8,jobFilter:/デザイナー|アートディレクター/,salaryMax:30};function e(t,e,n){var r=document.createElement(t);return e&&(r.className=e),null!=n&&(r.textContent=n),r}function n(t){for(var e=t.length-1;e>0;e--){var n=Math.floor(Math.random()*(e+1)),r=t[e];t[e]=t[n],t[n]=r}return t}function r(e){var n=(new DOMParser).parseFromString(e,"text/html"),r=[];return n.querySelectorAll(".mod-jobResultBox").forEach(function(e){var n=e.querySelector(".mod-h1 a");if(n){var o={href:n.getAttribute("href"),company:"",job:"",salary:"",pic:e.querySelector(".job-photo picture")},a=e.querySelector(".job-excerpt a");a&&(o.company=a.textContent.trim()),e.querySelectorAll(".mod-table2 tr").forEach(function(t){var e=t.querySelector("th"),n=t.querySelector("td");if(e&&n){var r=e.textContent.trim(),a=n.textContent.trim();"職種"===r?o.job=a:"給与"===r&&(o.salary=a)}}),t.jobFilter&&!t.jobFilter.test(o.job)||r.push(o)}}),r}var o=null;function a(){var n=document.querySelector("#hot-job .widget-inner");if(n&&o&&!n.getAttribute("data-lg-random")){for(;n.firstChild;)n.removeChild(n.firstChild);o.forEach(function(r){n.appendChild(function(n){var r=e("div","widget-data"),o=e("div","mod-jobResultBox"),a=e("div","mod-jobResultBox__body"),i=e("a");i.href=n.href;var c=e("span","img");n.pic&&c.appendChild(document.importNode(n.pic,!0)),i.appendChild(c),i.appendChild(e("p","description",n.company)),i.appendChild(e("p","description",n.job));var l=n.salary.split("\n")[0];return l.length>t.salaryMax&&(l=l.slice(0,t.salaryMax)+"..."),i.appendChild(e("p","description",l)),a.appendChild(i),o.appendChild(a),r.appendChild(o),r}(r))}),n.setAttribute("data-lg-random","1")}}function i(){Promise.all(function(){for(var e=[],r=1;r<=t.pages;r++)e.push(r);return n(e).slice(0,t.fetchPages)}().map(function(e){return fetch(t.path+"?page="+e,{credentials:"same-origin"}).then(function(t){return t.text()}).then(r).catch(function(){return[]})})).then(function(e){var r={},i=[];[].concat.apply([],e).forEach(function(t){r[t.href]||(r[t.href]=1,i.push(t))});var c=n(i).slice(0,t.count);c.length<t.count||(o=c,a())})}function c(){if("/"===location.pathname||""===location.pathname){var t=document.getElementById("hot-job");if(t){i(),new MutationObserver(function(){a()}).observe(t,{childList:!0,subtree:!0});var e=Date.now(),n=setInterval(function(){a(),Date.now()-e>15e3&&clearInterval(n)},500)}}}"loading"===document.readyState?document.addEventListener("DOMContentLoaded",c):c()}();
} catch (e) { console.error('[lig head.js] ②注目求人をデザイナー系でランダム表示（TOP）', e); }

/* ===== ③検索結果ページ：検索条件をタイトル下に表示 ===== */
try {
!function(){function e(e,n,t){var d=document.createElement(e);return n&&(d.className=n),null!=t&&(d.textContent=t),d}function n(){if("search-result"===document.body.id){var n=document.querySelector(".resultTitle");if(n&&!document.querySelector(".lg-cond")){var t=[];document.querySelectorAll(".header-search-item li").forEach(function(e){var n=e.textContent.replace(/\s+/g," ").trim();n&&t.push(n)});var d=e("div","lg-cond");d.appendChild(e("span","lg-cond__ttl","検索条件")),t.length?t.forEach(function(n){d.appendChild(e("span","lg-cond__item",n))}):d.appendChild(e("span","lg-cond__none","指定なし（すべての求人）"));var o=e("a","lg-cond__chg","検索条件を変更");o.href="/kyujin/search-detail",o.addEventListener("click",function(e){var n=document.forms.form;n&&(e.preventDefault(),n.submit())}),d.appendChild(o),n.parentNode.insertBefore(d,n.nextSibling)}}}"loading"===document.readyState?document.addEventListener("DOMContentLoaded",n):n()}();
} catch (e) { console.error('[lig head.js] ③検索結果ページ：検索条件をタイトル下に表示', e); }

/* ===== マーブルデザイン求人：雇用形態の表示に注記を付ける ===== */
try {
(function(){
var L=['正社員','※入社後は契約社員として雇用し、6ヶ月を目途に面談を実施のうえ、会社とご本人双方の合意により正社員へ登用します。'];
var IDS={'4515':1,'2171':1};
function run(){
var m=location.pathname.match(/\/kyujin\/(\d+)/);
if(!m||!IDS[m[1]])return;
var c=document.querySelectorAll('th,dt');
for(var i=0;i<c.length;i++){
if(c[i].textContent.replace(/\s/g,'')!=='雇用形態')continue;
var v=c[i].nextElementSibling;
if(!v||!/契約社員|正社員/.test(v.textContent)||v.textContent.indexOf(L[1])>=0)continue;
v.textContent=L[0];
for(var j=1;j<L.length;j++){
v.appendChild(document.createElement('br'));
v.appendChild(document.createTextNode(L[j]));
}
}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
})();
} catch (e) { console.error('[lig head.js] マーブルデザイン求人：雇用形態の表示に注記を付ける', e); }

/* ===== マイページ：スカウト導線を非表示 [2/2 JS]（var R=0 を 1 にすると直アクセス時リダイレクトON） ===== */
try {
(function(){var R=0,P=['/mypage/secure/scout-message/','/mypage/secure/notification/update','/mypage/secure/scout-block-client/'];function q(s){return[].slice.call(document.querySelectorAll(s))}function v(){if(window.Message&&window.Message.noReadCount!=null)return String(parseInt(window.Message.noReadCount,10)||0);var s=document.querySelector('.message-count');return s?(s.textContent||'').trim():null}function f(){var n=v();if(n===null)return;q('.messageCountShow').forEach(function(e){if((e.textContent||'').trim()!==n)e.textContent=n})}function i(){var p=location.pathname;if(R&&P.some(function(x){return p.indexOf(x)===0}))return location.replace('/mypage/secure');var ok=0;try{ok=window.CSS&&CSS.supports('selector(li:has(> a))')}catch(e){}if(!ok)P.forEach(function(x){q('#mp-page-top > ul > li a[href*="'+x+'"], #mp-side-menu > li > a[href*="'+x+'"]').forEach(function(a){var l=a.closest('li');if(l)l.classList.add('js-hide-scout-item')})});f();if(window.MutationObserver){var o={childList:1,characterData:1,subtree:1};q('.messageCountShow,.message-count').forEach(function(e){new MutationObserver(f).observe(e,o)})}[300,1000,3000].forEach(function(m){setTimeout(f,m)})}document.readyState==='loading'?document.addEventListener('DOMContentLoaded',i):i()})();
} catch (e) { console.error('[lig head.js] マイページ：スカウト導線を非表示 [2/2 JS]（var R=0 を 1 にすると直アクセス時リダイレクトON）', e); }
