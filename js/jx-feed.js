/* 分享广场：一屏一张的成品流
   数据全在本地（种子 + localStorage），不联网、不要人先发布 */
(function () {
  'use strict';

  var KZ = 'fanlai-feed-zan';      // 我赞过哪几条
  var KP = 'fanlai-feed-ping';     // 我自己补的评论

  /* 12 条预置成品：跟站里那 28 张实拍对得上 */
  var SHU = [
    { id: 'f1', tu: 'big-chicken', ming: '大盘鸡', shui: '陈默', ren: 3, qian: '4 分钟前',
      hua: '鸡块先煎到皮发紧再下土豆，土豆才不散；锅小，最后一份是端上桌现炒的。',
      san: '19:30 开饭 · 21:10 收桌', ti: '今晚这桌', zan: 18 },
    { id: 'f2', tu: 'lazy-stew', ming: '懒人一锅炖', shui: '李知', ren: 2, qian: '22 分钟前',
      hua: '牛肉炖了一个半钟头，第二天的汤泡饭比第一顿还香。',
      san: '18:40 开饭 · 20:05 收桌', ti: '剩菜改造', zan: 11 },
    { id: 'f3', tu: 'marinated-fish', ming: '清蒸鲈鱼', shui: '周晚', ren: 4, qian: '1 小时前',
      hua: '水开上锅八分钟，关火再焖两分钟，肉正好离骨。',
      san: '19:00 开饭 · 20:40 收桌', ti: '带锅的人', zan: 26 },
    { id: 'f4', tu: 'fish-noodles', ming: '鱼汤面', shui: '陈默', ren: 1, qian: '2 小时前',
      hua: '一个人也摆两个碗，一个装面一个装汤，吃着像有人坐对面。',
      san: '12:30 吃完', ti: '一个人也吃', zan: 9 },
    { id: 'f5', tu: 'four-plates', ming: '四个小盘', shui: '王野', ren: 4, qian: '3 小时前',
      hua: '四盘菜一个辣的就够，其余全走清淡，谁都能伸筷子。',
      san: '18:20 开饭 · 19:50 收桌', ti: '今晚这桌', zan: 22 },
    { id: 'f6', tu: 'hotpot', ming: '一锅汤底', shui: '何苗', ren: 5, qian: '4 小时前',
      hua: '菜按耐煮程度下，粉条最后放，不然全糊在锅底。',
      san: '19:10 开饭 · 21:30 收桌', ti: '带锅的人', zan: 15 },
    { id: 'f7', tu: 'duck', ming: '酱鸭', shui: '李知', ren: 2, qian: '5 小时前',
      hua: '拍黄瓜早半小时拌，蒜味才进得去；卤味是楼下买的，不装。',
      san: '18:50 开饭 · 19:40 收桌', ti: '今晚这桌', zan: 12 },
    { id: 'f8', tu: 'lamb', ming: '羊肉汤', shui: '周晚', ren: 3, qian: '昨天',
      hua: '汤先吊好，面另锅煮，端上桌才不糊。',
      san: '19:00 开饭 · 20:20 收桌', ti: '带锅的人', zan: 20 },
    { id: 'f9', tu: 'flatbread', ming: '烙饼配小炒', shui: '王野', ren: 2, qian: '昨天',
      hua: '面醒够四十分钟，饼才鼓得起来；小炒就一盘，卷着吃。',
      san: '18:30 开饭 · 19:15 收桌', ti: '一个人也吃', zan: 8 },
    { id: 'f10', tu: 'dinner', ming: '一桌年夜饭', shui: '陈默', ren: 6, qian: '前天',
      hua: '六道菜加一锅汤，凉的先摆好，热的按起锅顺序上，谁也没等。',
      san: '18:00 开饭 · 21:00 收桌', ti: '今晚这桌', zan: 41 },
    { id: 'f11', tu: 'hungry', ming: '饿着也要吃', shui: '何苗', ren: 1, qian: '前天',
      hua: '下班十点，煮一把面卧个蛋，比点外卖快，也不贵。',
      san: '22:10 吃完', ti: '一个人也吃', zan: 14 },
    { id: 'f12', tu: 'new-year-family', ming: '四世同堂那桌', shui: '李知', ren: 8, qian: '三天前',
      hua: '八个人六个槽位，前一天定稿，开饭前十分钟还在摆碗。',
      san: '17:30 开饭 · 20:40 收桌', ti: '今晚这桌', zan: 33 }
  ];

  /* 别人写过的评论：抽屉一打开就有东西看 */
  var PING = {
    f1: [
      { ming: '周晚', ci: '土豆先炸一遍更稳，我上次没炸就散了。', shi: '2 分钟前' },
      { ming: '王野', ci: '这个锅得多大？我家只有 28 公分。', shi: '1 分钟前' }
    ],
    f2: [
      { ming: '陈默', ci: '第二天泡饭这招我学会了。', shi: '18 分钟前' },
      { ming: '何苗', ci: '牛肉买哪块？牛腩还是腱子。', shi: '12 分钟前' }
    ],
    f3: [
      { ming: '李知', ci: '八分钟真准，我蒸了十分钟就老了。', shi: '40 分钟前' }
    ],
    f10: [
      { ming: '何苗', ci: '这桌看着就暖和，明年我也想凑一桌。', shi: '昨天' },
      { ming: '周晚', ci: '凉菜先摆这一步太重要了。', shi: '昨天' }
    ]
  };

  var PING_YU = [
    '这道我做过，火候确实得盯着',
    '下次我也这么试一次',
    '看着就想吃，明天买料',
    '锅是多大的？',
    '这一步我老是翻车',
    '收藏了，周末做',
    '几个人吃刚合适',
    '剩的第二天更好吃'
  ];

  var zan = doc(KZ, {});
  var ping = doc(KP, {});
  var idx = 0;
  var hua = '';

  /* 我自己发过的成品：存本机，刷新还在。倒着塞回去，最新的排最前 */
  var KW = 'fanlai-feed-wo';
  var woFa = doc(KW, []);
  if (woFa.length) {
    for (var wi = woFa.length - 1; wi >= 0; wi--) SHU.unshift(woFa[wi]);
  }

  var lie = SHU.slice();

  function doc(k, d) {
    try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; }
  }
  function cun(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
  }
  function $(id) { return document.getElementById(id); }

  /* 取某一组芯片里当前选中的那一个（选中的标志是 aria-pressed="true"） */
  function qXuanpian(ming) {
    return document.querySelector('.jx-xuanpianzu[data-jx-ming="' + ming + '"] .jx-xuanpian[aria-pressed="true"]');
  }

  function shaiLie() {
    lie = hua ? SHU.filter(function (x) { return x.ti === hua; }) : SHU.slice();
    if (idx > lie.length - 1) idx = 0;
    if (!lie.length) idx = 0;
  }

  function pingLie(x) {
    return (PING[x.id] || []).concat(ping[x.id] || []);
  }

  function shua() {
    var ka = $('fx-ka');
    if (!ka) return;
    if (!lie.length) {
      ka.innerHTML = '<div class="fx-shen"><p class="fx-hua">这个话题下面还没有成品。换一个，或者先看全部。</p></div>';
      $('fx-jindu').textContent = '这个话题 0 条';
      $('fx-weizhi').textContent = '0';
      return;
    }
    var x = lie[idx];
    var woZan = !!zan[x.id];
    var n = x.zan + (woZan ? 1 : 0);
    var pingShu = pingLie(x).length;
    ka.innerHTML =
      '<div class="fx-tu">' +
        '<img src="img/' + x.tu + '.webp" alt="' + x.ming + '的实拍" loading="lazy">' +
        '<span class="fx-shuiyin">饭来 · ' + x.shui + '</span>' +
        '<span class="fx-ti">#' + x.ti + '</span>' +
      '</div>' +
      '<div class="fx-shen">' +
        '<p class="fx-ming">' + x.ming + '</p>' +
        '<p class="fx-hua">' + x.hua + '</p>' +
        '<div class="fx-xiao">' +
          '<span><b>' + x.shui + '</b> 做的</span>' +
          '<span>' + x.ren + ' 个人吃</span>' +
          '<span>' + x.qian + '</span>' +
          '<span>' + x.san + '</span>' +
        '</div>' +
        '<div class="fx-zuo">' +
          '<button class="fx-an" id="fx-zan" type="button" aria-pressed="' + (woZan ? 'true' : 'false') + '">' +
            '<i class="fa-solid fa-heart" aria-hidden="true"></i>' +
            '<span id="fx-zan-shu">' + n + '</span>' +
          '</button>' +
          '<button class="fx-an" id="fx-ping-an" type="button">' +
            '<i class="fa-solid fa-comment" aria-hidden="true"></i>' +
            '<span id="fx-ping-shu">' + pingShu + '</span>' +
          '</button>' +
          '<button class="fx-an" id="fx-fen-an" type="button">' +
            '<i class="fa-solid fa-share-nodes" aria-hidden="true"></i>分享' +
          '</button>' +
          /* 拍一张跟着卡片一起画出来：每翻一页都在，不用等别的脚本往里塞 */
          '<button class="fx-an" id="fx-pai" type="button">' +
            '<i class="fa-solid fa-camera" aria-hidden="true"></i>拍一张' +
          '</button>' +
        '</div>' +
      '</div>';

    $('fx-jindu').textContent = '第 ' + (idx + 1) + ' / ' + lie.length + ' 条' +
      (hua ? '（#' + hua + '）' : '');
    $('fx-weizhi').textContent = String(idx + 1);
    $('fx-shang').disabled = idx === 0;
    $('fx-xia').disabled = idx === lie.length - 1;

    /* 换一张的时候轻轻推上来一下。节点是同一个，动画不会自己重放，
       所以先摘掉类、逼一次重排、再挂回去。 */
    ka.classList.remove('fx-jin');
    void ka.offsetWidth;
    ka.classList.add('fx-jin');

    bangKa(x);
  }

  function bangKa(x) {
    var z = $('fx-zan');
    if (z) z.addEventListener('click', function () {
      zan[x.id] = !zan[x.id];
      cun(KZ, zan);
      var shu = x.zan + (zan[x.id] ? 1 : 0);
      $('fx-zan-shu').textContent = String(shu);
      z.setAttribute('aria-pressed', zan[x.id] ? 'true' : 'false');
      tiShi(zan[x.id] ? '赞了，' + shu + ' 个人觉得这桌可以' : '取消了');
    });
    var p = $('fx-ping-an');
    if (p) p.addEventListener('click', function () { kaiPing(x); });
    var f = $('fx-fen-an');
    if (f) f.addEventListener('click', function () { kaiFen(x); });
  }

  /* 评论抽屉 */
  function kaiPing(x) {
    var zhe = $('fx-zhe');
    $('fx-zhe-ti').textContent = x.ming + ' · ' + pingLie(x).length + ' 条评论';
    huaPing(x);
    var lie2 = $('fx-xuanpianzu');
    lie2.innerHTML = '';
    PING_YU.forEach(function (t) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'jx-xuanpian';
      b.textContent = t;
      b.addEventListener('click', function () {
        if (!ping[x.id]) ping[x.id] = [];
        ping[x.id].push({ ming: '我', ci: t, shi: '刚刚' });
        cun(KP, ping);
        huaPing(x);
        $('fx-zhe-ti').textContent = x.ming + ' · ' + pingLie(x).length + ' 条评论';
        $('fx-ping-shu').textContent = String(pingLie(x).length);
        tiShi('发上去了');
      });
      lie2.appendChild(b);
    });
    suoGun();
    zhe.classList.add('kai');
    $('fx-zhe-guan').focus();
  }

  function huaPing(x) {
    var ul = $('fx-ping-lie');
    var l = pingLie(x);
    ul.innerHTML = l.length ? l.map(function (c) {
      return '<div class="fx-ping"><span class="fx-touxiang">' + c.ming.slice(0, 1) + '</span>' +
        '<div><b>' + c.ming + '</b>' + c.ci + '<i>' + (c.shi || '刚刚') + '</i></div></div>';
    }).join('') : '<p class="fx-hua">还没人说话，下面挑一句就行。</p>';
  }

  /* 分享面板 */
  function kaiFen(x) {
    $('fx-fen-ti').textContent = '把「' + x.ming + '」发给谁';
    $('fx-fen-shuo').textContent = '这条只有菜名、做法和一句实话，不带位置、不带账号。';
    suoGun();
    $('fx-fen').classList.add('kai');
    $('fx-fen-guan').focus();
  }

  function fenQu(n) {
    var x = lie[idx];
    var lian = location.origin + location.pathname + '#' + x.id;
    if (n === 'lianjie') {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(lian).then(function () { tiShi('链接复制好了'); },
          function () { tiShi('复制没成功，地址栏里那段就是链接'); });
      } else {
        var ta = document.createElement('textarea');
        ta.value = lian;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); tiShi('链接复制好了'); }
        catch (e) { tiShi('复制没成功，地址栏里那段就是链接'); }
        document.body.removeChild(ta);
      }
    } else if (n === 'weixin') {
      tiShi('微信：链接已放到剪贴板，去聊天窗粘贴');
      fenQu('lianjie');
    } else if (n === 'pengyouquan') {
      tiShi('朋友圈：链接已复制，配一句自己的话再发');
      fenQu('lianjie');
    } else {
      tiShi('图片：右键这张成品图另存就行');
    }
    $('fx-fen').classList.remove('kai');
  }

  var tiTimer = null;
  function tiShi(t) {
    var d = $('fx-tishi');
    if (!d) return;
    d.textContent = t;
    d.classList.add('kai');
    clearTimeout(tiTimer);
    tiTimer = setTimeout(function () { d.classList.remove('kai'); }, 1900);
  }

  function zou(n) {
    var k = idx + n;
    if (k < 0 || k > lie.length - 1) return;
    idx = k;
    shua();
  }

  /* 抽屉、分享面板是从下面压上来的，背景不能跟着滚。
     锁住根滚动条，关的时候把 scrollY 放回原处，顺便补上滚动条让出的宽度。 */
  var suoY = 0, yiSuo = false;
  function suoGun() {
    if (yiSuo) return;
    yiSuo = true;
    suoY = window.scrollY || document.documentElement.scrollTop || 0;
    var kuan = window.innerWidth - document.documentElement.clientWidth;
    document.documentElement.style.overflow = 'hidden';
    if (kuan > 0) document.body.style.paddingRight = kuan + 'px';
  }
  function jieGun() {
    if (!yiSuo) return;
    yiSuo = false;
    document.documentElement.style.overflow = '';
    document.body.style.paddingRight = '';
    if (suoY) window.scrollTo(0, suoY);
  }
  function guanZhe() {
    var z = $('fx-zhe');
    if (!z.classList.contains('kai')) return;
    z.classList.remove('kai');
    if (!$('fx-fen').classList.contains('kai')) jieGun();
  }
  function guanFen() {
    var f = $('fx-fen');
    if (!f.classList.contains('kai')) return;
    f.classList.remove('kai');
    if (!$('fx-zhe').classList.contains('kai')) jieGun();
  }

  function bang() {
    $('fx-xia').addEventListener('click', function () { zou(1); });
    $('fx-shang').addEventListener('click', function () { zou(-1); });

    $('fx-shai').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-hua]');
      if (!b) return;
      var ks = $('fx-shai').querySelectorAll('button');
      for (var i = 0; i < ks.length; i++) ks[i].setAttribute('aria-pressed', ks[i] === b ? 'true' : 'false');
      hua = b.getAttribute('data-hua');
      idx = 0;
      shaiLie();
      shua();
    });

    document.addEventListener('keydown', function (e) {
      if ($('fx-zhe').classList.contains('kai') || $('fx-fen').classList.contains('kai')) {
        if (e.key === 'Escape') { guanZhe(); guanFen(); }
        else if (e.key === 'PageDown' || e.key === 'PageUp' || e.key === ' ' || e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
        }
        return;
      }
      if (e.key === 'ArrowDown' || e.key === 'PageDown') { e.preventDefault(); zou(1); }
      if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); zou(-1); }
    });

    var suo = false;
    window.addEventListener('wheel', function (e) {
      /* 抽屉/面板开着的时候，滚轮只该在抽屉里待着，不能顺手把后面那屏换掉 */
      if ($('fx-zhe').classList.contains('kai') || $('fx-fen').classList.contains('kai')) return;
      var t = $('fx-kuai');
      if (!t) return;
      var r = t.getBoundingClientRect();
      if (r.top > window.innerHeight * 0.6 || r.bottom < 120) return;
      if (suo) return;
      if (Math.abs(e.deltaY) < 28) return;
      suo = true;
      zou(e.deltaY > 0 ? 1 : -1);
      setTimeout(function () { suo = false; }, 620);
    }, { passive: true });

    $('fx-zhe-guan').addEventListener('click', function () { guanZhe(); });
    $('fx-zhe').addEventListener('click', function (e) {
      if (e.target === $('fx-zhe')) guanZhe();
    });
    $('fx-fen-guan').addEventListener('click', function () { guanFen(); });
    $('fx-fen').addEventListener('click', function (e) {
      if (e.target === $('fx-fen')) guanFen();
    });

    /* 发出去：四步点选完，造一条新卡插到最前面，再翻到第 1 条让人看见 */
    var fa = $('jxFa');
    if (fa) fa.addEventListener('click', function () {
      var cai = qXuanpian('cai'), ren = qXuanpian('ren'), qh = qXuanpian('hua'), di = qXuanpian('di');
      if (!cai) { tiShi('先选一道这次做的菜'); return; }
      if (!ren) { tiShi('再说一句几个人吃'); return; }
      if (!qh) { tiShi('挑一句当时的实话'); return; }
      var diFang = di ? di.textContent.trim() : '在家做的';
      var xin = {
        id: 'wo-' + Date.now(),
        tu: cai.getAttribute('data-jx'),
        ming: cai.textContent.trim(),
        shui: (function () {
          try { return localStorage.getItem('fanlai-dangqian') || '我'; } catch (e) { return '我'; }
        })(),
        ren: parseInt(ren.getAttribute('data-jx'), 10) || 1,
        qian: '刚刚',
        hua: qh.textContent.trim(),
        san: diFang + ' · 刚发的',
        ti: '今晚这桌',
        zan: 0
      };
      SHU.unshift(xin);
      woFa.unshift(xin);
      cun(KW, woFa);
      /* 话题筛选复位到「全部」，否则新卡可能被筛掉、看不见 */
      hua = '';
      var shai = $('fx-shai');
      if (shai) {
        var ks = shai.querySelectorAll('button');
        for (var i = 0; i < ks.length; i++) {
          ks[i].setAttribute('aria-pressed', (ks[i].getAttribute('data-hua') || '') === '' ? 'true' : 'false');
        }
      }
      idx = 0;
      shaiLie();
      shua();
      tiShi('发出去了，就在最前面');
      var kuai = $('fx-kuai');
      if (kuai) kuai.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    $('fx-fen-qu').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-qu]');
      if (b) fenQu(b.getAttribute('data-qu'));
    });
  }

  function qi() {
    if (!$('fx-ka')) return;
    shaiLie();
    shua();
    bang();
    // 带 #f3 这种锚点直接落到那一条
    var h = (location.hash || '').replace('#', '');
    if (h) {
      var k = lie.findIndex(function (x) { return x.id === h; });
      if (k > -1) { idx = k; shua(); }
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', qi);
  else qi();
})();
