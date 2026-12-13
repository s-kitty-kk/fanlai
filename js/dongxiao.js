/*
 * 全站动效基础层 JS（配合 css/dongxiao.css）
 * 只做四件事：滚动进场、数字滚动、提示条、折叠展开。
 * 不引第三方库，不监听 scroll 事件改布局。
 */
(function () {
  'use strict';

  var jianShao = false;
  try {
    jianShao = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (e) {
    jianShao = false;
  }

  /* ---------- 1. 滚动进场：元素真正露出一点才播，播过就取消观察 ---------- */
  function qiDongChuxian() {
    var dian = document.querySelectorAll('.dx-chuxian:not(.dx-dao)');
    if (!dian.length) return;

    if (jianShao || !('IntersectionObserver' in window)) {
      dian.forEach(function (el) { el.classList.add('dx-dao'); });
      return;
    }

    var kan = new IntersectionObserver(function (tiao) {
      tiao.forEach(function (t) {
        if (!t.isIntersecting) return;
        t.target.classList.add('dx-dao');
        kan.unobserve(t.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    dian.forEach(function (el) { kan.observe(el); });
  }

  /* ---------- 2. 数字滚动：从旧值滚到新值，先快后慢 ---------- */
  function gunShuzi(el, dao, shichang) {
    var cong = parseFloat(el.getAttribute('data-dx-zhi') || '0') || 0;
    var zhong = parseFloat(dao) || 0;
    var ms = shichang || 420;
    if (jianShao || cong === zhong) {
      el.textContent = String(zhong);
      el.setAttribute('data-dx-zhi', String(zhong));
      return;
    }
    var kai = performance.now();
    function bu(now) {
      var p = Math.min(1, (now - kai) / ms);
      var ruan = 1 - Math.pow(1 - p, 3);          /* ease-out cubic，先快后慢 */
      var zhi = Math.round(cong + (zhong - cong) * ruan);
      el.textContent = String(zhi);
      if (p < 1) {
        requestAnimationFrame(bu);
      } else {
        el.textContent = String(zhong);
        el.setAttribute('data-dx-zhi', String(zhong));
      }
    }
    requestAnimationFrame(bu);
  }

  /* ---------- 3. 提示条：从下沿滑进来，几秒后自己收走 ---------- */
  var tishiJi = null;
  function tishi(wen, ms) {
    var kuang = document.querySelector('.dx-tishi');
    if (!kuang) {
      kuang = document.createElement('div');
      kuang.className = 'dx-tishi';
      kuang.setAttribute('role', 'status');
      kuang.setAttribute('aria-live', 'polite');
      document.body.appendChild(kuang);
    }
    kuang.textContent = wen;
    /* 先强制一帧，保证从收起态过渡到展开态有过程，而不是直接出现 */
    void kuang.offsetWidth;
    kuang.classList.add('dx-lai');
    if (tishiJi) clearTimeout(tishiJi);
    tishiJi = setTimeout(function () {
      kuang.classList.remove('dx-lai');
    }, ms || 2600);
  }

  /* ---------- 4. 折叠展开：高度平滑撑开，箭头同步转 ---------- */
  function kaiHe(neirong, kai) {
    if (!neirong) return;
    var jiantou = document.querySelector('[data-dx-jiantou="' + neirong.id + '"]');
    if (kai) {
      neirong.style.height = neirong.scrollHeight + 'px';
      neirong.classList.add('dx-kai');
      if (jiantou) jiantou.classList.add('dx-fan-zhuan');
      setTimeout(function () {
        /* 展开完把高度交回去，避免内容变了高度不跟着变 */
        if (neirong.classList.contains('dx-kai')) neirong.style.height = 'auto';
      }, 340);
    } else {
      neirong.style.height = neirong.scrollHeight + 'px';
      void neirong.offsetWidth;
      neirong.style.height = '0px';
      neirong.classList.remove('dx-kai');
      if (jiantou) jiantou.classList.remove('dx-fan-zhuan');
    }
  }

  function bang() {
    qiDongChuxian();

    /* 认领、收藏这类按钮：点完数字翻一下，并弹一条提示 */
    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-dx-fan]');
      if (t) {
        var shu = t.querySelector('[data-dx-shuzi]') || t;
        shu.classList.add('dx-fan-guo');
        setTimeout(function () { shu.classList.remove('dx-fan-guo'); }, 320);
      }
    }, true);

    /* 页面里用 data-dx-tishi="文案" 声明要给什么反馈 */
    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-dx-tishi]');
      if (!t) return;
      tishi(t.getAttribute('data-dx-tishi'));
    });
  }

  window.FANLAI_DX = {
    chuxian: qiDongChuxian,
    shuzi: gunShuzi,
    tishi: tishi,
    kaiHe: kaiHe,
    jianShao: jianShao
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bang);
  } else {
    bang();
  }
})();
