/*
 * 全站交互底座（jx = 交互）
 *   1. 右侧跟随解释栏：鼠标停在哪一块，右栏就说清这块是干什么的、能点什么
 *   2. 选择芯片：一键多选/单选，不用打字
 *   3. 本地“数据库”：localStorage 存吃过的、搭过的桌、点赞评论、成就
 *
 * 页面用法（不写 JS 也能用）：
 *   模块上写 data-js-ti / data-js-shuo / data-js-dong（动作用 | 分隔）
 *   选项写 <button class="jx-xuanpian" data-jx="值">文字</button>，外层 .jx-xuanpianzu
 *   选完的组会自动派发 fanlai:jx 事件，detail = { ming, zhi, quan }
 */
(function () {
  'use strict';

  var JIAN = 'fanlai-db-';

  /* ============================================================
     一、本地数据库：老师问“数据存哪”，答：浏览器本地，键名带前缀
     ============================================================ */
  function du(k, mo) {
    try {
      var v = localStorage.getItem(JIAN + k);
      return v === null ? mo : JSON.parse(v);
    } catch (e) { return mo; }
  }
  function xie(k, v) {
    try { localStorage.setItem(JIAN + k, JSON.stringify(v)); return true; }
    catch (e) { return false; }
  }
  function tui(k, v) {
    var a = du(k, []);
    if (!Array.isArray(a)) a = [];
    a.unshift(v);
    xie(k, a.slice(0, 200));
    return a;
  }

  var db = {
    du: du,
    xie: xie,
    tui: tui,
    jia: function (k, v) {           // 数值累加
      var n = Number(du(k, 0)) || 0;
      xie(k, n + v);
      return n + v;
    },
    shan: function (k) { try { localStorage.removeItem(JIAN + k); } catch (e) {} }
  };

  /* ============================================================
     二、选择芯片：不用打字，点就行
     ============================================================ */
  function qiDongXuanpian() {
    var zu = [].slice.call(document.querySelectorAll('.jx-xuanpianzu'));
    zu.forEach(function (q) {
      var mo = q.getAttribute('data-jx-mo') === 'duo' ? 'duo' : 'dan';
      var ming = q.getAttribute('data-jx-ming') || 'xuan';
      q.setAttribute('role', mo === 'duo' ? 'group' : 'radiogroup');
      q.setAttribute('aria-label', q.getAttribute('data-jx-biao') || ming);

      q.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('.jx-xuanpian') : null;
        if (!b || !q.contains(b)) return;
        var yi = b.getAttribute('aria-pressed') === 'true';
        if (mo === 'dan') {
          [].slice.call(q.querySelectorAll('.jx-xuanpian')).forEach(function (o) {
            o.setAttribute('aria-pressed', 'false');
          });
          if (!yi) b.setAttribute('aria-pressed', 'true');
        } else {
          b.setAttribute('aria-pressed', yi ? 'false' : 'true');
        }
        pafa(q, ming);
      });
    });
  }

  function pafa(q, ming) {
    var zhi = [].slice.call(q.querySelectorAll('.jx-xuanpian[aria-pressed="true"]'))
      .map(function (o) { return o.getAttribute('data-jx') || o.textContent.trim(); });
    var xijie = { ming: ming, zhi: zhi, quan: quZhi(q.getAttribute('data-jx-quan')) };
    q.dispatchEvent(new CustomEvent('fanlai:jx', { bubbles: true, detail: xijie }));
    document.dispatchEvent(new CustomEvent('fanlai:jx', { bubbles: false, detail: xijie }));
    var shu = q.parentNode ? q.parentNode.querySelector('[data-jx-shuchu]') : null;
    if (shu) shu.textContent = zhi.length ? zhi.join('、') : (shu.getAttribute('data-jx-kong') || '');
  }

  /* 整组把可选值读出来（给需要自己算的页面用） */
  function quZhi(q) {
    if (!q) return [];
    return [].slice.call(document.querySelectorAll('.jx-xuanpianzu[data-jx-ming="' + q + '"] .jx-xuanpian'))
      .map(function (o) { return o.getAttribute('data-jx') || o.textContent.trim(); });
  }

  /* ============================================================
     四、对外
     ============================================================ */
  window.JX = {
    db: db,
    xuanpian: function () { qiDongXuanpian(); },
    pai: function (ming) {
      var c = document.querySelector('.jx-xuanpianzu[data-jx-ming="' + ming + '"]');
      if (!c) return [];
      return [].slice.call(c.querySelectorAll('.jx-xuanpian[aria-pressed="true"]'))
        .map(function (o) { return o.getAttribute('data-jx') || o.textContent.trim(); });
    },
    zhi: function (ming, v) {
      var c = document.querySelector('.jx-xuanpianzu[data-jx-ming="' + ming + '"]');
      if (!c) return;
      [].slice.call(c.querySelectorAll('.jx-xuanpian')).forEach(function (o) {
        o.setAttribute('aria-pressed', String((o.getAttribute('data-jx') || o.textContent.trim()) === v));
      });
      pafa(c, ming);
    },
    shu: quZhi
  };

  function qi() { qiDongXuanpian(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', qi);
  else qi();
})();
