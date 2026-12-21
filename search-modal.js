/*
 * search-modal.js
 * 検索モーダル（エリア・職種・会社形態・キーワードなど）の項目名リンクを、
 * 押したらページ遷移せずチェックが入る動きに変える。
 * リンク（a要素とhref）はHTMLに残すので、クローラー向けの内部リンクは減らない。
 * 対象：チェックボックスのlabel内にある a.searchkey-link（TOP・エリアTOP・条件詳細検索）
 */
(function () {
  'use strict';
  if (window.__ligSearchModal) return;
  window.__ligSearchModal = true;

  var SEL = 'label[for] a.searchkey-link';

  function addStyle() {
    if (document.getElementById('lig-sm-style')) return;
    var s = document.createElement('style');
    s.id = 'lig-sm-style';
    s.textContent =
      SEL + ',' + SEL + ':hover,' + SEL + ':focus{' +
      'transform:none;box-shadow:none;text-decoration:none;color:#333;cursor:pointer}' +
      SEL + '::after,' + SEL + ':hover::after{display:none}' +
      SEL + ':focus:not(:focus-visible){outline:none}';
    (document.head || document.documentElement).appendChild(s);
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var a = t.closest(SEL);
    if (!a || e.button !== 0) return;
    var label = a.closest('label[for]');
    var box = label && document.getElementById(label.getAttribute('for'));
    if (!box || box.type !== 'checkbox') return;
    e.preventDefault();
    if (!box.disabled) box.click();
  }, true);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', addStyle);
  } else {
    addStyle();
  }
})();
