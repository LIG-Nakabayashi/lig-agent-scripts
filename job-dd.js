/* 希望職種・経験職種セレクト カテゴリ折りたたみ＋検索ドロップダウン化
 * 箱③（その他解析タグ）に追記。既存の勤務地DD・ウィザードCSSはそのまま。
 * 対象: option120/123/129(希望第一〜三) option102/118/119(経験①〜③)
 * 非破壊: 元selectはdisplay:none、値/name/changeイベント維持。setTimeoutでウィザード再描画に追従。
 */
(function () {
  "use strict";
  if (!/\/member\/register(\/)?$/.test(location.pathname)) return;

  var JOBS = [
    ["デザイン・クリエイティブ", ["Webデザイナー","UIデザイナー","UXデザイナー","プロダクトデザイナー","Webディレクター","クリエイティブディレクター","アートディレクター","グラフィックデザイナー","コミュニケーションデザイナー","映像クリエイター/動画編集","映像プロデューサー","ライター/コンテンツ制作","カメラマン","デザイン・クリエイティブ職種その他"]],
    ["エンジニア（開発）", ["フロントエンドエンジニア","バックエンドエンジニア","フルスタックエンジニア","業務系システムエンジニア","データエンジニア","BIエンジニア/アナリティクスエンジニア","データアナリスト","AIエンジニア","クラウドエンジニア","QAエンジニア","エンジニア（開発）職種その他"]],
    ["エンジニア（インフラ・専門）", ["サーバーエンジニア","ネットワークエンジニア","セキュリティエンジニア","SRE","社内SE/情報システム","エンジニア（インフラ・専門）職種その他"]],
    ["プロジェクト・プロダクト", ["プロジェクトマネージャー（PM）","プロダクトマネージャー（PdM）","制作プロデューサー","プランナー","コンサルタント","ITコンサルタント","プロジェクト・プロダクト職種その他"]],
    ["マーケティング", ["Webマーケター","広告運用（リスティング/SNS）","SEO","マーケティング職種その他"]],
    ["ビジネス・コーポレート", ["営業","カスタマーサクセス","事業開発","経営企画","広報/PR","人事","経理/財務","法務","総務/事務","ビジネス/コーポレート職種その他"]]
  ];
  var KEYS = ["option120","option123","option129","option102","option118","option119"];

  var opens = [];
  document.addEventListener("mousedown", function (ev) {
    opens.forEach(function (p) { if (p.el.style.display !== "none" && !p.root.contains(ev.target)) p.c(); });
  });

  function enhance(sel) {
    if (!sel || sel.dataset.ligJd) return;
    sel.dataset.ligJd = "1";
    var vmap = {};
    Array.prototype.forEach.call(sel.options, function (o) { vmap[o.text.trim()] = o.value; });
    sel.style.display = "none";

    var root = document.createElement("div");
    root.style.cssText = "position:relative;font-family:sans-serif;max-width:420px";
    var trg = document.createElement("button"); trg.type = "button";
    trg.style.cssText = "width:100%;box-sizing:border-box;height:44px;display:flex;align-items:center;justify-content:space-between;padding:0 12px;background:#fff;border:1px solid #bbb;border-radius:6px;cursor:pointer;font-size:15px;color:#999";
    var lab = document.createElement("span"); lab.textContent = "選択してください";
    var car = document.createElement("span"); car.textContent = "▾"; car.style.cssText = "color:#666;transition:transform .15s";
    trg.appendChild(lab); trg.appendChild(car);

    var pan = document.createElement("div");
    pan.style.cssText = "display:none;position:absolute;z-index:9999;left:0;right:0;margin-top:6px;background:#fff;border:1px solid #ddd;border-radius:10px;overflow:hidden;box-shadow:0 4px 16px rgba(0,0,0,.12)";
    pan.addEventListener("mousedown", function (e) { e.stopPropagation(); });
    var sw = document.createElement("div"); sw.style.cssText = "padding:8px;border-bottom:1px solid #eee";
    var si = document.createElement("input"); si.type = "text"; si.placeholder = "職種を検索";
    si.style.cssText = "width:100%;box-sizing:border-box;height:36px;padding:0 10px;border:1px solid #ddd;border-radius:6px;font-size:14px";
    sw.appendChild(si);
    var lst = document.createElement("div"); lst.style.cssText = "max-height:320px;overflow-y:auto;padding:4px 0";
    pan.appendChild(sw); pan.appendChild(lst);
    root.appendChild(trg); root.appendChild(pan);
    sel.parentNode.insertBefore(root, sel.nextSibling);

    var open = false, sl = null, exp = {};
    function setLab(t) { if (t) { lab.textContent = t; lab.style.color = "#222"; } else { lab.textContent = "選択してください"; lab.style.color = "#999"; } }
    function commit(t) { sl = t; setLab(t); if (vmap.hasOwnProperty(t)) { sel.value = vmap[t]; sel.dispatchEvent(new Event("change", { bubbles: true })); } }
    sel.__sync = function () {
      var c = Array.prototype.filter.call(sel.options, function (o) { return o.value === sel.value; })[0];
      var t = (c && c.text.trim().indexOf("選択してください") < 0) ? c.text.trim() : null;
      sl = t; setLab(t); if (open) close();
    };
    function render(f) {
      f = (f || "").trim().toLowerCase(); lst.innerHTML = "";
      JOBS.forEach(function (cat, ci) {
        var nm = cat[0], it = cat[1];
        var ms = f ? it.filter(function (x) { return x.toLowerCase().indexOf(f) > -1; }) : it;
        if (!ms.length) return;
        var io = f ? true : !!exp[ci];
        var h = document.createElement("button"); h.type = "button";
        h.style.cssText = "width:100%;display:flex;align-items:center;justify-content:space-between;padding:9px 14px;background:transparent;border:none;cursor:pointer;font-size:13px;font-weight:bold;color:#555";
        h.innerHTML = "<span>" + nm + "</span><span>" + (io ? "▾" : "▸") + "</span>";
        h.addEventListener("mousedown", function (e) { e.preventDefault(); exp[ci] = !io; render(si.value); });
        lst.appendChild(h);
        if (io) ms.forEach(function (x) {
          var s = x === sl, o = document.createElement("button"); o.type = "button";
          o.style.cssText = "width:100%;box-sizing:border-box;text-align:left;padding:8px 14px 8px 28px;border:none;cursor:pointer;font-size:14px;display:flex;align-items:center;justify-content:space-between;background:" + (s ? "#E6F1FB" : "transparent") + ";color:" + (s ? "#185FA5" : "#222");
          o.innerHTML = "<span>" + x + "</span>" + (s ? "<span>✓</span>" : "");
          o.onmouseenter = function () { if (!s) o.style.background = "#f4f4f2"; };
          o.onmouseleave = function () { if (!s) o.style.background = "transparent"; };
          o.addEventListener("mousedown", function (e) { e.preventDefault(); commit(x); close(); });
          lst.appendChild(o);
        });
      });
      if (!lst.children.length) { var e = document.createElement("div"); e.style.cssText = "padding:16px 14px;font-size:13px;color:#999;text-align:center"; e.textContent = "該当する職種がありません"; lst.appendChild(e); }
    }
    function openP() { open = true; pan.style.display = "block"; car.style.transform = "rotate(180deg)"; trg.style.borderColor = "#378ADD"; si.value = ""; render(""); setTimeout(function () { si.focus(); }, 30); }
    function close() { open = false; pan.style.display = "none"; car.style.transform = ""; trg.style.borderColor = "#bbb"; }
    trg.addEventListener("mousedown", function (e) { e.stopPropagation(); e.preventDefault(); open ? close() : openP(); });
    si.oninput = function () { render(si.value); };
    opens.push({ root: root, el: pan, c: close });
    sel.__sync();
  }

  function run() {
    KEYS.forEach(function (k) {
      var tr = document.getElementById("profile-form-" + k + "-tr");
      if (tr) enhance(tr.querySelector("select"));
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
  setTimeout(run, 300);
})();
