/*
 * article.js
 * 記事ページ（/articles/〜）用。
 * 本文に <nav class="lig-art__toc"></nav> を空で置くと、本文の h3（と h4）から目次を自動で作る。
 * 中身を手で書いてある目次には何もしない。
 */
(function () {
  'use strict';
  if (window.__ligArticle) return;
  window.__ligArticle = true;

  function build() {
    var root = document.querySelector('.lig-art');
    if (!root) return;
    var nav = root.querySelector('nav.lig-art__toc');
    if (!nav || nav.querySelector('li')) return;
    var heads = root.querySelectorAll('h3, h4');
    if (!heads.length) { nav.style.display = 'none'; return; }
    var withSub = nav.getAttribute('data-depth') !== '1';
    var top = document.createElement('ol');
    var sub = null;
    var n = 0;
    for (var i = 0; i < heads.length; i++) {
      var h = heads[i];
      if (h.closest('.lig-art__toc, .lig-art__box, .lig-art__cta, .lig-art__profile')) continue;
      var isH3 = h.tagName === 'H3';
      if (!isH3 && (!withSub || !top.lastElementChild)) continue;
      n++;
      if (!h.id) h.id = 'sec-' + n;
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = '#' + h.id;
      a.textContent = h.textContent.trim();
      li.appendChild(a);
      if (isH3) {
        top.appendChild(li);
        sub = null;
      } else {
        if (!sub) {
          sub = document.createElement('ol');
          top.lastElementChild.appendChild(sub);
        }
        sub.appendChild(li);
      }
    }
    if (!top.children.length) { nav.style.display = 'none'; return; }
    nav.appendChild(top);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build);
  } else {
    build();
  }
})();
