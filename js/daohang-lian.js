/*
 * 导航联动（首页专用）
 *   1. 导航「首页」悬停/聚焦展开二级面板，列出这一页的六块
 *   2. 吸顶章节条跟着滚动高亮当前块，底部一条进度线走完全页
 *   3. 点章节或面板里的条目，平滑滚到对应块，留出章节条的高度
 *
 * 别页不引这个文件，也不加 .bj-zijicaidan，就不会有任何副作用。
 */
(function () {
  'use strict';

  var tiao = document.getElementById('bj-zijicaidan');
  if (!tiao) return;

  var jindu = document.getElementById('bj-jindu');
  var neibu = tiao.querySelector('.bj-zijicaidan-nei');
  var xiangs = [].slice.call(tiao.querySelectorAll('a[data-bj-qu]'));
  var mianban = [].slice.call(document.querySelectorAll('.bj-er a[data-bj-qu]'));
  var chufa = document.querySelector('.bj-dh-xiang > a');
  var er = document.getElementById('bj-er-shouye');

  var kuai = xiangs.map(function (a) {
    return document.getElementById(a.getAttribute('data-bj-qu'));
  });

  var jianShao = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 一、当前在哪一块 ---------- */
  var dangqian = -1;

  function gao() {
    return tiao.offsetHeight || 44;
  }

  function pan() {
    var xian = window.scrollY + gao() + 24;
    var zhaodao = 0;
    for (var i = 0; i < kuai.length; i++) {
      var el = kuai[i];
      if (el && el.getBoundingClientRect().top + window.scrollY <= xian) zhaodao = i;
    }
    /* 滚到底时把最后一块点亮，不然最后一块永远差一点 */
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
      zhaodao = kuai.length - 1;
    }
    if (zhaodao !== dangqian) huanLiang(zhaodao);
    huaJin();
  }

  function huanLiang(i) {
    dangqian = i;
    xiangs.forEach(function (a, n) {
      var on = n === i;
      a.classList.toggle('bj-xianzai', on);
      if (on) {
        a.setAttribute('aria-selected', 'true');
        /* 章节条窄的时候，把当前项滚进可视区 */
        if (neibu) {
          var kuang = neibu.getBoundingClientRect();
          var zi = a.getBoundingClientRect();
          if (zi.left < kuang.left || zi.right > kuang.right) {
            neibu.scrollTo({ left: a.offsetLeft - 12, behavior: jianShao ? 'auto' : 'smooth' });
          }
        }
      } else {
        a.removeAttribute('aria-selected');
      }
    });
    mianban.forEach(function (a, n) {
      a.classList.toggle('bj-er-xianzai', n === i);
    });
  }

  function huaJin() {
    if (!jindu) return;
    var quan = document.documentElement.scrollHeight - window.innerHeight;
    var bi = quan > 0 ? Math.min(1, Math.max(0, window.scrollY / quan)) : 0;
    jindu.style.width = (bi * 100).toFixed(2) + '%';
  }

  /* ---------- 二、点击滚过去 ---------- */
  function gun(el) {
    var y = el.getBoundingClientRect().top + window.scrollY - gao() - 10;
    window.scrollTo({ top: y, behavior: jianShao ? 'auto' : 'smooth' });
  }

  xiangs.concat(mianban).forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('data-bj-qu');
      var el = document.getElementById(id);
      if (!el) return;
      e.preventDefault();
      gun(el);
      if (history.replaceState) history.replaceState(null, '', '#' + id);
      /* 点完把面板收起来，不然鼠标一走又盖住内容 */
      if (er) {
        er.classList.remove('bj-kai');
        if (chufa) chufa.setAttribute('aria-expanded', 'false');
      }
      el.setAttribute('tabindex', '-1');
      el.focus({ preventScroll: true });
    });
  });

  /* ---------- 三、面板开合（悬停靠 CSS，这里补键盘和触屏） ---------- */
  var ding = null;
  function kai() {
    if (!er) return;
    clearTimeout(ding);
    er.classList.add('bj-kai');
    if (chufa) chufa.setAttribute('aria-expanded', 'true');
  }
  function guan() {
    if (!er) return;
    er.classList.remove('bj-kai');
    if (chufa) chufa.setAttribute('aria-expanded', 'false');
  }

  if (chufa && er) {
    var xiang = chufa.parentNode;
    xiang.addEventListener('mouseenter', kai);
    xiang.addEventListener('mouseleave', function () {
      ding = setTimeout(guan, 140);
    });
    /* 触屏：第一次点只开面板，第二次点才跳转 */
    chufa.addEventListener('click', function (e) {
      if (window.matchMedia('(hover: none)').matches && !er.classList.contains('bj-kai')) {
        e.preventDefault();
        kai();
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && er.classList.contains('bj-kai')) {
        guan();
        chufa.focus();
      }
    });
    document.addEventListener('click', function (e) {
      if (!xiang.contains(e.target)) guan();
    });
    er.addEventListener('focusin', kai);
    er.addEventListener('focusout', function () {
      setTimeout(function () {
        if (!xiang.contains(document.activeElement)) guan();
      }, 60);
    });
  }

  /* ---------- 四、挂上滚动 ---------- */
  var pai = false;
  function qingqiu() {
    if (pai) return;
    pai = true;
    requestAnimationFrame(function () {
      pai = false;
      pan();
    });
  }

  window.addEventListener('scroll', qingqiu, { passive: true });
  window.addEventListener('resize', qingqiu);
  pan();

  /* 首屏哈希直达也要点亮 */
  if (location.hash) {
    var mubiao = document.getElementById(location.hash.slice(1));
    if (mubiao) setTimeout(function () { gun(mubiao); }, 60);
  }
})();
