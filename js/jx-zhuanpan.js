/*
 * 今晚吃什么转盘 · route.html（一个人吃）
 *
 * 为什么自己做而不是引图表库：题干第 9 条「不经允许不得使用除 swiper 外的
 * 任何第三方代码，不允许使用任何 CSS / JS 库」。转盘就一个 canvas + 一段缓动，
 * 自己写两百行能逐行解释，比引库稳。
 *
 * 做的事
 *   1. 画八格圆盘（canvas 2d，按 devicePixelRatio 放大，高分屏不糊）
 *   2. 点「转」→ 正转五圈、先快后慢停在某一格（easeOutCubic）
 *   3. 落点真的随机：用 Math.random 选格，再反算需要停在哪个角度
 *   4. 结果写进右栏，并记一笔到本机（localStorage，键名 fanlai-zhuanpan）
 *   5. 键盘：转盘在视口里时按空格等于点「转」
 *   6. 系统开了「减少动态效果」就不转圈，直接给结果
 */
(function () {
  'use strict';

  /* 八格：四样自己做、两样出去吃、两样看冰箱 */
  var GE = [
    { ming: '汤面一碗', shuo: '十分钟的事。锅小一点、汤宽一点、面少下一把，剩下那点汤是给自己留的。' },
    { ming: '蛋炒饭', shuo: '隔夜饭最合适，两个蛋、一把葱。火别太小，米饭下锅要炒到粒粒分开。' },
    { ming: '炒个菜配饭', shuo: '一个菜就够了，别贪多——洗两个锅比吃两个菜累。' },
    { ming: '下馆子', shuo: '一个人也能进店。点一个小炒加一碗饭，坐角落那桌，吃完就走。' },
    { ming: '煮饺子', shuo: '速冻的也算。水开下锅，点两次凉水，浮起来就好了。' },
    { ming: '泡面加蛋', shuo: '加个蛋、丢把青菜，就不算糊弄自己了。' },
    { ming: '热剩菜', shuo: '冰箱里有什么热什么，再配一口新煮的饭。别指望剩菜自己变好吃。' },
    { ming: '随便煮点', shuo: '真不想动就煮碗白粥，配点咸菜也算一顿。明天再说。' }
  ];

  var SE = ['#b3351d', '#a8792c', '#8a2b16', '#c0562e'];
  var JIAN = 'fanlai-zhuanpan';
  var JIAN_N = 'fanlai-zhuanpan-n';
  var BAN = 45;                 // 一格 45 度
  var PI = Math.PI / 180;
  var QUAN = 5;                 // 一次转五圈

  var yHua = null, yPan = null, yAn = null, yJieguo = null, yBei = null, yJi = null, yCi = null;
  var c = null;
  var rot = 0;                  // 盘面当前角度
  var A = 0;                    // 每格中心对准正上方时，第 0 格的中心角
  var zhuan = false;

  /* ============================================================
     一、本机记录
     ============================================================ */
  function du(k, mo) {
    try {
      var v = localStorage.getItem(k);
      return v === null ? mo : JSON.parse(v);
    } catch (e) { return mo; }
  }
  function cun(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
  }

  function shiKe() {
    var d = new Date();
    var f = d.getMinutes();
    return d.getHours() + ':' + (f < 10 ? '0' : '') + f;
  }

  /* ============================================================
     二、画盘
        第 i 格中心角 = -90 + i*45 度（-90 就是正上方），再整体加 rot
     ============================================================ */
  function bianKuan() {
    var w = yHua ? yHua.clientWidth : 360;
    return Math.max(220, Math.min(360, Math.round(w)));
  }

  function hua() {
    if (!yPan) return;
    var css = bianKuan();
    var dpr = window.devicePixelRatio || 1;

    yPan.width = Math.round(css * dpr);
    yPan.height = Math.round(css * dpr);
    yPan.style.width = css + 'px';
    yPan.style.height = css + 'px';

    c = yPan.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, css, css);

    var cx = css / 2, cy = css / 2;
    var R = css / 2 - 4;
    var zi = Math.max(11, Math.round(css * 0.042));

    for (var i = 0; i < GE.length; i++) {
      var zhong = -90 + i * BAN;
      var a0 = (zhong - BAN / 2) * PI + rot;
      var a1 = (zhong + BAN / 2) * PI + rot;

      c.beginPath();
      c.moveTo(cx, cy);
      c.arc(cx, cy, R, a0, a1);
      c.closePath();
      c.fillStyle = SE[i % SE.length];
      c.fill();
      c.strokeStyle = '#fff8e8';
      c.lineWidth = 1.6;
      c.stroke();

      /* 文字沿半径方向排，从盘沿往里读；
         左半圈要整体翻 180 度，不然那一半的字是倒着的，得歪头看 */
      c.save();
      c.translate(cx, cy);
      c.rotate(a0 + (BAN / 2) * PI);
      c.fillStyle = '#fff8e8';
      c.font = '600 ' + zi + 'px "Songti SC", "SimSun", serif';
      c.textBaseline = 'middle';
      if (Math.cos(a0 + (BAN / 2) * PI) < 0) {
        c.rotate(Math.PI);
        c.textAlign = 'left';
        c.fillText(GE[i].ming, -(R - 13), 0);
      } else {
        c.textAlign = 'right';
        c.fillText(GE[i].ming, R - 13, 0);
      }
      c.restore();
    }

    /* 盘沿一道线，把八个扇区收住 */
    c.beginPath();
    c.arc(cx, cy, R, 0, Math.PI * 2);
    c.strokeStyle = '#8a2b16';
    c.lineWidth = 2;
    c.stroke();
  }

  /* ============================================================
     三、转
     ============================================================ */
  function zhuanYi() {
    if (zhuan || !GE.length) return;
    zhuan = true;

    var jianDong = window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var luo = Math.floor(Math.random() * GE.length);   // 真的随机选一格
    var xian = ((rot % 360) + 360) % 360;             // 现在盘面在什么角度
    var muZhen = (((-luo * BAN) % 360) + 360) % 360;  // 让第 luo 格停在正上方所需的角度
    var cha = ((muZhen - xian) % 360 + 360) % 360;    // 还要正着补多少度
    var qi = rot;
    var mu = rot + QUAN * 360 + cha;                  // 转满五圈再补这一下

    var chang = jianDong ? 0 : 3600;
    var t0 = (window.performance && performance.now) ? performance.now() : Date.now();

    if (yAn) { yAn.disabled = true; yAn.textContent = '转…'; }
    if (yJieguo) yJieguo.textContent = '转着呢…';
    if (yBei) yBei.textContent = '';

    function bu(now) {
      var t = chang ? Math.min(1, (now - t0) / chang) : 1;
      var e = 1 - Math.pow(1 - t, 3);                 // 先快后慢
      rot = qi + (mu - qi) * e;
      hua();
      if (t < 1) {
        requestAnimationFrame(bu);
      } else {
        rot = mu % 360;
        hua();
        zhuan = false;
        if (yAn) { yAn.disabled = false; yAn.textContent = '再转'; }
        luoDi(luo);
      }
    }
    requestAnimationFrame(bu);
  }

  function luoDi(i) {
    var g = GE[i];
    if (yJieguo) yJieguo.innerHTML = '今晚吃 <b>' + g.ming + '</b>';
    if (yBei) yBei.textContent = g.shuo;

    var ji = du(JIAN, []);
    if (!Array.isArray(ji)) ji = [];
    ji.unshift({ ming: g.ming, shi: shiKe() });
    cun(JIAN, ji.slice(0, 20));

    var n = Number(du(JIAN_N, 0)) + 1;
    cun(JIAN_N, n);
    if (yCi) yCi.textContent = '到今天转过 ' + n + ' 次';

    huaJi(ji);
  }

  function huaJi(ji) {
    if (!yJi) return;
    if (!Array.isArray(ji) || !ji.length) { yJi.innerHTML = ''; return; }
    var h = '';
    for (var i = 0; i < Math.min(ji.length, 4); i++) {
      h += '<li><b>' + ji[i].ming + '</b><span>' + ji[i].shi + '</span></li>';
    }
    yJi.innerHTML = h;
  }

  /* ============================================================
     四、起飞
     ============================================================ */
  function kanDeJian() {
    if (!yHua) return false;
    var r = yHua.getBoundingClientRect();
    return r.top < window.innerHeight && r.bottom > 0;
  }

  function qi() {
    yHua = document.getElementById('zt-hua');
    yPan = document.getElementById('zt-pan');
    yAn = document.getElementById('zt-zhuan');
    yJieguo = document.getElementById('zt-jieguo');
    yBei = document.getElementById('zt-bei');
    yJi = document.getElementById('zt-ji');
    yCi = document.getElementById('zt-ci');
    if (!yPan || !yAn) return;

    hua();
    huaJi(du(JIAN, []));
    var n = Number(du(JIAN_N, 0));
    if (yCi) yCi.textContent = n ? ('到今天转过 ' + n + ' 次') : '还没转过';

    yAn.addEventListener('click', zhuanYi);

    /* 空格等于点「转」，但只在转盘露在视口里时接管，别抢页面滚动 */
    document.addEventListener('keydown', function (e) {
      if (e.key !== ' ' && e.code !== 'Space') return;
      var t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      if (!kanDeJian()) return;
      e.preventDefault();
      zhuanYi();
    });

    /* 窗口宽度变了要按新宽度重画，不然高分屏会糊 / 窄屏会溢出 */
    var tz = null;
    window.addEventListener('resize', function () {
      clearTimeout(tz);
      tz = setTimeout(function () { if (!zhuan) hua(); }, 180);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', qi);
  else qi();
})();
