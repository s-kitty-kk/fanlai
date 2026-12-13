/*
 * 首页这一段的小交互：手边有多少时间 → 直接给这档能上桌的
 * 数据和样式都不换，只把原来那张三行表变成可以点的芯片
 */
(function () {
  'use strict';

  var kuang = document.getElementById('shijian-jieguo');
  var zu = document.querySelector('.jx-xuanpianzu[data-jx-ming="时长"]');
  if (!kuang || !zu) return;

  /* 三档：菜名、为什么这么久、一句话提醒 */
  var DANG = {
    '15': {
      ti: '十五分钟：一锅水烧开就能下',
      cai: ['汤面', '蛋炒饭', '西红柿鸡蛋面'],
      li: '全是一口锅的事，水开下面，面熟关火。',
      tiShi: '先烧水，等水的时候切葱、打蛋，别反过来。',
      qu: 'meal.html'
    },
    '30': {
      ti: '半小时：要蒸、要腌、要收汁',
      cai: ['蒸面条', '辣椒炒肉配饭', '蒜香排骨'],
      li: '蒸锅占一头，炒锅占一头，中间那十分钟别闲着。',
      tiShi: '排骨要先腌，腌的时候正好烧水蒸面。',
      qu: 'meal.html'
    },
    '60': {
      ti: '一小时以上：炖和蒸都急不得',
      cai: ['大盘鸡', '清蒸鲈鱼', '一桌年夜饭'],
      li: '火候靠时间换，中途几乎不用管，适合一边干活一边等。',
      tiShi: '先起最费时间的那道，剩下的按耗时排。',
      qu: 'meal.html'
    }
  };

  function hua(zh) {
    var d = DANG[zh];
    if (!d) { kuang.hidden = true; return; }
    kuang.hidden = false;
    kuang.innerHTML =
      '<h3>' + d.ti + ' <span class="jx-biao">' + d.cai.length + ' 道能选</span></h3>' +
      '<ul>' + d.cai.map(function (c) { return '<li>' + c + '</li>'; }).join('') + '</ul>' +
      '<p class="jx-shijian-li">' + d.li + '</p>' +
      '<p class="jx-shijian-tishi">' + d.tiShi + '</p>' +
      '<p><a class="anniu" href="' + d.qu + '">去菜谱照这个时长挑</a></p>';
    kuang.classList.remove('jx-dan');
    void kuang.offsetWidth;
    kuang.classList.add('jx-dan');
  }

  document.addEventListener('fanlai:jx', function (e) {
    if (!e.detail || e.detail.ming !== '时长') return;
    var zhi = e.detail.zhi || [];
    if (!zhi.length) { kuang.hidden = true; return; }
    hua(zhi[0]);
  });

  /* 进页面默认停在「半小时」，让第一屏就有东西看 */
  if (window.JX && JX.zhi) {
    JX.zhi('时长', '30');
  } else {
    hua('30');
  }
})();
