/*
 * 首页的厨房实拍短片
 * 浏览器只允许静音自动播放，这里默认静音循环；
 * 系统开了「减少动态效果」就不自动播，等用户点。
 * 「开声音」按钮让用户亲手取消静音——点一下就算用户手势，浏览器会放行。
 */
(function () {
  'use strict';

  function qiDong() {
    var shiPin = document.getElementById('shouyeshipin');
    var anNiu = document.getElementById('shipinanniu');
    var shengAn = document.getElementById('shipinshengyin');
    if (!shiPin || !anNiu) return;

    var jianShao = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var shuoWen = (window.YUYAN && window.YUYAN.t) ? window.YUYAN.t : function (x) { return x; };

    function gengXin() {
      var bo = !shiPin.paused && !shiPin.ended;
      anNiu.textContent = shuoWen(bo ? '暂停' : '播放');
      anNiu.setAttribute('aria-pressed', bo ? 'true' : 'false');
    }

    function gengSheng() {
      if (!shengAn) return;
      var jing = shiPin.muted || shiPin.volume === 0;
      shengAn.textContent = shuoWen(jing ? '开声音' : '静音');
      shengAn.setAttribute('aria-pressed', jing ? 'false' : 'true');
      shengAn.setAttribute('aria-label', jing ? '打开灶台声' : '关掉声音');
    }

    function bo() {
      var p = shiPin.play();
      if (p && p.catch) p.catch(function () { gengXin(); });
    }

    function qieBo() {
      if (shiPin.paused || shiPin.ended) bo(); else shiPin.pause();
    }

    anNiu.addEventListener('click', qieBo);

    // 点画面也能控制，不用非得瞄按钮
    shiPin.addEventListener('click', qieBo);

    if (shengAn) {
      shengAn.addEventListener('click', function () {
        shiPin.muted = !shiPin.muted;
        // 从静音切成有声时，顺手把画面也放起来，不然听着声看静止画面很怪
        if (!shiPin.muted && (shiPin.paused || shiPin.ended)) bo();
        gengSheng();
      });
      shiPin.addEventListener('volumechange', gengSheng);
    }

    shiPin.addEventListener('play', gengXin);
    shiPin.addEventListener('pause', gengXin);

    if (!jianShao) bo();
    gengXin();
    gengSheng();
  }

  document.addEventListener('DOMContentLoaded', qiDong);
})();
