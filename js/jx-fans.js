/*
 * jx-fans.js —— 分享广场（fenxiang.html）的一屏一张 + 我的页（wode.html）的成就
 * 两份页面共用这一份，分享那部分只认 #fxLu，我的页只认 #jxXun。
 *
 * 数据全在这台电脑的浏览器里（前缀 fanlai-db-，和 js/jiaohu.js 同一套 JX.db）：
 *   fx-feed  12 条成品 + 每条 2~4 条别人的评论（首次打开写入种子，之后只读）
 *   fx-zan   我点过赞的成品 id —— 数字 = 种子赞数 + 是否点过
 *   fx-ping  我发的短评 { 成品 id: [{ w, t, ts }] }
 *   fx-wo / fx-zhong  我的页用的一次性数字
 * 没有服务器，刷新靠 localStorage。
 */
(function () {
  'use strict';

  var DB = (window.JX && window.JX.db) || {
    du: function (k, mo) {
      try {
        var v = localStorage.getItem('fanlai-db-' + k);
        return v === null ? mo : JSON.parse(v);
      } catch (e) { return mo; }
    },
    xie: function (k, v) {
      try { localStorage.setItem('fanlai-db-' + k, JSON.stringify(v)); return true; }
      catch (e) { return false; }
    }
  };

  function du(k, mo) { return DB.du(k, mo); }
  function cun(k, v) { return DB.xie(k, v); }

  function wen(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (z) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[z];
    });
  }

  function $(id) { return document.getElementById(id); }

  function tishi(w) {
    var t = $('jxTips');
    if (!t) {
      t = document.createElement('p');
      t.id = 'jxTips';
      t.className = 'jx-tips';
      t.setAttribute('role', 'status');
      document.body.appendChild(t);
    }
    t.textContent = w;
    t.classList.add('on');
    clearTimeout(tishi._t);
    tishi._t = setTimeout(function () { t.classList.remove('on'); }, 2200);
  }

  /* ============================================================
     一、12 条预置成品
     菜、谁做的、几个人、几分钟前、几张图、一句实话、几点散场
     ============================================================ */
  var HUA_MING = {
    jintian: '#今晚这桌',
    daiguo: '#带锅的人',
    yigeren: '#一个人也吃',
    shencai: '#剩菜改造',
    sigeren: '#四个人刚好'
  };

  var ZHONG = [
    {
      id: 'f01', cai: '大盘鸡', zuo: '陈默', tu: 'chef-table',
      di: '望江小区 · 0.4 km', shi: '6 分钟前',
      tu3: ['big-chicken', 'four-plates', 'chef-table'],
      hua: '鸡块先煎到皮发紧再下土豆，土豆才不散；锅小，最后一份是端上桌现炒的。',
      tong: [
        { n: '陈默', tu: 'chef-table' }, { n: '李知', tu: 'four-plates' },
        { n: '王野', tu: 'hotpot' }, { n: '小满', tu: 'dinner' }
      ],
      jiao: '陈默炒鸡，王野拎了两瓶啤酒，小满洗的碗',
      jiesan: '21:40', san: '碗洗完 22:05',
      zan: 18, kan: 12, tag: ['jintian', 'sigeren', 'daiguo'],
      ping: [
        { n: '李知', w: '土豆比鸡好吃，别不服', t: '2 小时前' },
        { n: '小满', w: '下次多下一把面片', t: '1 小时前' },
        { n: '王野', w: '两瓶没够，下回我带四瓶', t: '40 分钟前' },
        { n: '何苗', w: '这个辣度我能吃', t: '12 分钟前' }
      ]
    },
    {
      id: 'f02', cai: '土豆炖牛肉', zuo: '周晚', tu: 'dinner',
      di: '文化路家属院 · 1.2 km', shi: '26 分钟前',
      tu3: ['lazy-stew', 'dinner', 'flatbread'],
      hua: '牛肉炖了一个半钟头，第二天的汤泡饭比第一顿还香。',
      tong: [
        { n: '周晚', tu: 'dinner' }, { n: '小满', tu: 'duck' }, { n: '何苗', tu: 'hotpot' }
      ],
      jiao: '周晚炖的锅，何苗带了半张饼',
      jiesan: '20:10', san: '剩下的汤装了两盒带走',
      zan: 12, kan: 8, tag: ['jintian', 'shencai'],
      ping: [
        { n: '小满', w: '汤泡饭才是主角', t: '50 分钟前' },
        { n: '何苗', w: '那个饼蘸汤，一片没剩', t: '33 分钟前' },
        { n: '周晚', w: '明天热一下更浓', t: '20 分钟前' }
      ]
    },
    {
      id: 'f03', cai: '清蒸鲈鱼', zuo: '陈默', tu: 'chef-table',
      di: '望江小区 · 0.4 km', shi: '昨天 21:10',
      tu3: ['perch', 'steamed', 'chef-table'],
      hua: '水开上锅八分钟，关火再焖两分钟，肉正好离骨。',
      tong: [
        { n: '陈默', tu: 'chef-table' }, { n: '李知', tu: 'perch' }
      ],
      jiao: '陈默蒸的鱼，李知调的姜丝醋',
      jiesan: '21:10', san: '鱼骨和姜丝一起收了',
      zan: 9, kan: 6, tag: ['daiguo'],
      ping: [
        { n: '李知', w: '这个火候可以写进菜谱', t: '昨天 21:40' },
        { n: '王野', w: '鱼汤别倒，下面条', t: '昨天 22:05' }
      ]
    },
    {
      id: 'f04', cai: '西红柿鸡蛋面', zuo: '康康', tu: 'personal',
      di: '一个人在家 · 0 km', shi: '昨天 19:20',
      tu3: ['noodles-soup', 'personal', 'lazy-again'],
      hua: '一个人也摆两个碗，一个装面一个装汤，吃着像有人坐对面。',
      tong: [
        { n: '康康', tu: 'personal' }
      ],
      jiao: '就我一个人，锅直接端上桌，没洗第二个碗',
      jiesan: '19:20', san: '从开火到洗完 24 分钟',
      zan: 15, kan: 5, tag: ['yigeren', 'jintian'],
      ping: [
        { n: '周晚', w: '一个人也摆两个碗，这个我懂', t: '昨天 19:50' },
        { n: '李知', w: '汤里多放点胡椒', t: '昨天 20:12' },
        { n: '小满', w: '明天我也这么吃', t: '昨天 21:00' }
      ]
    },
    {
      id: 'f05', cai: '四个小盘', zuo: '老赵', tu: 'four-plates',
      di: '老城东门 · 2.1 km', shi: '昨天 20:30',
      tu3: ['four-plates', 'dinner', 'hotpot'],
      hua: '四盘菜一个辣的就够，其余全走清淡，谁都能伸筷子。',
      tong: [
        { n: '老赵', tu: 'four-plates' }, { n: '孙平', tu: 'steak' },
        { n: '何苗', tu: 'hotpot' }, { n: '刘一', tu: 'lamb' }
      ],
      jiao: '老赵切配，孙平掌勺，刘一买的料',
      jiesan: '20:30', san: '四个人一起收拾，八分钟收完',
      zan: 21, kan: 9, tag: ['sigeren', 'jintian'],
      ping: [
        { n: '孙平', w: '分工清楚，下回还这么干', t: '昨天 21:00' },
        { n: '刘一', w: '秋葵别焯太久', t: '昨天 21:30' }
      ]
    },
    {
      id: 'f06', cai: '一锅炖菜', zuo: '康康', tu: 'personal',
      di: '一个人在家 · 0 km', shi: '昨天 18:40',
      tu3: ['lazy-soup', 'lazy-stew', 'two'],
      hua: '菜按耐煮程度下，粉条最后放，不然全糊在锅底。',
      tong: [
        { n: '康康', tu: 'personal' }
      ],
      jiao: '一个人一锅，饭直接在锅里拌',
      jiesan: '18:40', san: '锅泡上水就去看剧了',
      zan: 6, kan: 4, tag: ['yigeren', 'daiguo'],
      ping: [
        { n: '陈默', w: '粉条最后放这条对', t: '昨天 19:10' },
        { n: '何苗', w: '饭在锅里拌，太真实了', t: '昨天 19:40' }
      ]
    },
    {
      id: 'f07', cai: '鱼汤面', zuo: '李知', tu: 'perch',
      di: '文化路家属院 · 1.2 km', shi: '三天前 12:20',
      tu3: ['fish-noodles', 'noodles-soup', 'perch'],
      hua: '汤先吊好，面另锅煮，端上桌才不糊。',
      tong: [
        { n: '李知', tu: 'perch' }, { n: '王野', tu: 'noodles-soup' }
      ],
      jiao: '李知吊的汤，王野负责下面',
      jiesan: '12:20', san: '面条一根没剩，汤剩半碗',
      zan: 7, kan: 3, tag: ['shencai', 'daiguo'],
      ping: [
        { n: '王野', w: '面另锅煮这条我记住了', t: '三天前 13:00' },
        { n: '陈默', w: '汤吊到发白要多久', t: '三天前 14:10' }
      ]
    },
    {
      id: 'f08', cai: '拍黄瓜和卤味', zuo: '何苗', tu: 'secret',
      di: '望江小区 · 0.6 km', shi: '三天前 19:50',
      tu3: ['secret', 'marinated-fish', 'sauce-mild'],
      hua: '拍黄瓜早半小时拌，蒜味才进得去；卤味是楼下买的，不装。',
      tong: [
        { n: '何苗', tu: 'secret' }, { n: '周晚', tu: 'sauce-mild' },
        { n: '孙平', tu: 'marinated-fish' }
      ],
      jiao: '何苗拌的黄瓜，卤味楼下买的，孙平带的酒',
      jiesan: '19:50', san: '剩下的黄瓜第二天早上配粥',
      zan: 11, kan: 7, tag: ['jintian'],
      ping: [
        { n: '周晚', w: '不装这句实在', t: '三天前 20:20' },
        { n: '孙平', w: '酒没喝完，剩半瓶', t: '三天前 21:00' },
        { n: '何苗', w: '那半瓶下次还带', t: '三天前 21:30' }
      ]
    },
    {
      id: 'f09', cai: '蒜蓉粉丝蒸生蚝', zuo: '孙平', tu: 'oysters',
      di: '文化路家属院 · 1.5 km', shi: '三天前 20:00',
      tu3: ['oysters', 'steamed', 'sauce-hot'],
      hua: '蒜末分两半，一半炸香一半生的，浇上去才不冲。',
      tong: [
        { n: '孙平', tu: 'oysters' }, { n: '老赵', tu: 'chef-table' },
        { n: '何苗', tu: 'steamed' }, { n: '刘一', tu: 'sauce-hot' }
      ],
      jiao: '孙平开蚝，老赵调蒜蓉，刘一洗的粉丝',
      jiesan: '20:00', san: '壳装了半袋垃圾',
      zan: 24, kan: 15, tag: ['sigeren'],
      ping: [
        { n: '老赵', w: '生蒜那半是灵魂', t: '三天前 20:30' },
        { n: '刘一', w: '粉丝比蚝还抢手', t: '三天前 21:10' }
      ]
    },
    {
      id: 'f10', cai: '剩菜炒饭', zuo: '康康', tu: 'personal',
      di: '一个人在家 · 0 km', shi: '三天前 13:10',
      tu3: ['lazy-again', 'hungry', 'two'],
      hua: '昨天的土豆炖牛肉连汤倒进饭里，炒到锅底起焦，比原菜好吃。',
      tong: [
        { n: '康康', tu: 'personal' }
      ],
      jiao: '就我一个人，昨天的剩菜一碗，饭是隔夜的',
      jiesan: '13:10', san: '锅趁热冲了水，没泡',
      zan: 13, kan: 6, tag: ['yigeren', 'shencai'],
      ping: [
        { n: '周晚', w: '连汤倒进去这招记下了', t: '三天前 14:00' },
        { n: '陈默', w: '隔夜饭才炒得散', t: '三天前 15:20' }
      ]
    },
    {
      id: 'f11', cai: '萝卜羊肉汤', zuo: '王野', tu: 'lamb',
      di: '老城东门 · 2.4 km', shi: '上周五 19:30',
      tu3: ['lamb', 'lazy-soup', 'sauce-hot'],
      hua: '羊肉先焯一遍再下锅，萝卜后放，汤才不浑。',
      tong: [
        { n: '王野', tu: 'lamb' }, { n: '老赵', tu: 'lazy-soup' }, { n: '孙平', tu: 'steak' }
      ],
      jiao: '王野炖的汤，老赵带的萝卜，孙平刷的锅',
      jiesan: '19:30', san: '汤剩一锅，第二天煮了面',
      zan: 16, kan: 10, tag: ['daiguo', 'shencai'],
      ping: [
        { n: '老赵', w: '汤不浑，火一直是小火', t: '上周五 20:10' },
        { n: '孙平', w: '第二天煮面这句我试了', t: '上周五 21:00' },
        { n: '王野', w: '萝卜别切太薄', t: '上周五 21:20' }
      ]
    },
    {
      id: 'f12', cai: '蒸菜三样', zuo: '李知', tu: 'steamed',
      di: '文化路家属院 · 1.2 km', shi: '上周四 18:50',
      tu3: ['steamed', 'nianye', 'danren'],
      hua: '三样一起上锅，按熟的先后端出来，省一个灶眼。',
      tong: [
        { n: '李知', tu: 'steamed' }, { n: '周晚', tu: 'nianye' }
      ],
      jiao: '李知摆的蒸屉，周晚掐的表',
      jiesan: '18:50', san: '蒸屉冲一下就收了',
      zan: 8, kan: 5, tag: ['shencai', 'jintian'],
      ping: [
        { n: '周晚', w: '掐表这事得有人干', t: '上周四 19:20' },
        { n: '何苗', w: '三样一起蒸，学到了', t: '上周四 20:00' }
      ]
    }
  ];

  var DANG = ['这个我也做过', '看着就香', '下次带我', '火候稳', '这盘我先夹', '汤色对了',
    '收汁收得住', '明天我也试', '比外面卖的强', '少放点盐好', '这桌人真齐', '锅洗得干净'];

  var TU = 'img/';

  /* 种子只写一次；之后哪怕改了种子数组，也不再覆盖本地库里那份 */
  function zhong() {
    var d = du('fx-feed', null);
    if (d && d.ka && d.ka.length) return d.ka;
    cun('fx-feed', { v: 1, xie: Date.now(), ka: ZHONG });
    return ZHONG;
  }

  function zanLie() {
    var a = du('fx-zan', []);
    return Array.isArray(a) ? a : [];
  }

  function pingBiao() {
    var o = du('fx-ping', {});
    return o && typeof o === 'object' ? o : {};
  }

  function woPing(id) {
    var a = pingBiao()[id];
    return Array.isArray(a) ? a : [];
  }

  function zhao(id) {
    for (var i = 0; i < QUAN.length; i++) if (QUAN[i].id === id) return QUAN[i];
    return null;
  }

  /* ============================================================
     二、一屏一张
     ============================================================ */
  var LU = $('fxLu');
  var QUAN = [];     // 12 条原样
  var XIAN = [];     // 当前话题留下来的
  var JIE = [];      // 当前话题对应的 DOM
  var idx = 0;
  var hua = '';
  var suo = false;   // 程序在滚，别被 scroll 事件反过来改状态

  function zanHtml(ka) {
    var wo = zanLie().indexOf(ka.id) >= 0;
    return '<button class="jx-hd" type="button" data-hd="zan" aria-pressed="' + wo +
      '" aria-label="给' + wen(ka.cai) + '点赞">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-9.2A4 4 0 0 1 12 8a4 4 0 0 1 7 2.8C19 15.6 12 20 12 20Z"></path></svg>' +
      '<b data-shu="zan">' + (ka.zan + (wo ? 1 : 0)) + '</b><span>赞</span></button>';
  }

  function pingHtml(ka) {
    var all = (ka.ping || []).concat(woPing(ka.id));
    if (!all.length) return '';
    return all.slice(-2).map(function (p) {
      return '<li><b>' + wen(p.n || '我') + '</b>：' + wen(p.w) + '<time>' + wen(p.t) + '</time></li>';
    }).join('');
  }

  function tuHtml(ka) {
    return ka.tu3.map(function (t, i) {
      return '<button type="button" data-tu="' + i + '" aria-pressed="' + (i === 0 ? 'true' : 'false') +
        '" aria-label="看第 ' + (i + 1) + ' 张图"><img src="' + TU + wen(t) + '-small.webp" alt="" ' +
        'width="46" height="34" loading="lazy" decoding="async"></button>';
    }).join('');
  }

  function renHtml(ka) {
    return ka.tong.map(function (r) {
      var shi = r.n === ka.zuo;
      return '<li' + (shi ? ' class="jx-ka-zuozhe"' : '') + '>' +
        '<img src="' + TU + wen(r.tu) + '-small.webp" alt="" width="21" height="21" loading="lazy" decoding="async">' +
        '<span>' + wen(r.n) + (shi ? ' · 做' : '') + '</span></li>';
    }).join('');
  }

  function kaHtml(ka) {
    var nPing = (ka.ping || []).length + woPing(ka.id).length;
    var wo = zanLie().indexOf(ka.id) >= 0;
    return '<article class="jx-ka" data-id="' + wen(ka.id) + '" role="group" aria-label="' + wen(ka.zuo + '做的' + ka.cai) + '">' +
      '<img class="jx-ka-tu" src="' + TU + wen(ka.tu3[0]) + '.webp" alt="' + wen(ka.cai) + '的实拍" decoding="async">' +
      '<span class="jx-ka-zhe" aria-hidden="true"></span>' +
      '<div class="jx-ka-tiao">' + tuHtml(ka) + '</div>' +
      '<div class="jx-ka-wen">' +
        '<p class="jx-ka-di">' + wen(ka.di) + ' · ' + wen(ka.shi) + '</p>' +
        '<h3 class="jx-ka-cai">' + wen(ka.cai) + '</h3>' +
        '<p class="jx-ka-zuo"><b>' + wen(ka.zuo) + '</b> 做的 · ' + ka.tong.length + ' 个人一起吃</p>' +
        '<ul class="jx-ka-ren">' + renHtml(ka) + '</ul>' +
        '<p class="jx-ka-hua">' + wen(ka.hua) + '</p>' +
        '<p class="jx-ka-jiao"><b>' + ka.tong.length + ' 个人：</b>' +
          wen(ka.tong.map(function (r) { return r.n; }).join('、')) + ' · ' + wen(ka.jiao) +
          ' · <b>' + wen(ka.jiesan) + '</b> 散场，' + wen(ka.san) + '</p>' +
        '<ul class="jx-ka-ping">' + pingHtml(ka) + '</ul>' +
      '</div>' +
      '<div class="jx-ka-an">' +
        '<button class="jx-hd" type="button" data-hd="zan" aria-pressed="' + wo + '" aria-label="给' + wen(ka.cai) + '点赞">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-9.2A4 4 0 0 1 12 8a4 4 0 0 1 7 2.8C19 15.6 12 20 12 20Z"></path></svg>' +
          '<b data-shu="zan">' + (ka.zan + (wo ? 1 : 0)) + '</b><span>赞</span></button>' +
        '<button class="jx-hd" type="button" data-hd="ping" aria-pressed="false" aria-label="给' + wen(ka.cai) + '评论">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12.4c0 3.6-3.6 6.4-8 6.4-1 0-2-.1-2.9-.4L4.4 20l1.2-3.4C4.6 15.5 4 14 4 12.4 4 8.8 7.6 6 12 6s8 2.8 8 6.4Z"></path></svg>' +
          '<b data-shu="ping">' + nPing + '</b><span>评论</span></button>' +
        '<button class="jx-hd" type="button" data-hd="fen" aria-pressed="false" aria-label="分享' + wen(ka.cai) + '">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4M12 4 8 8M12 4l4 4"></path><path d="M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"></path></svg>' +
          '<span>分享</span></button>' +
      '</div>' +
    '</article>';
  }

  function chongJian() {
    QUAN = zhong();
    XIAN = hua ? QUAN.filter(function (k) { return (k.tag || []).indexOf(hua) >= 0; }) : QUAN.slice();
    LU.innerHTML = XIAN.length ? XIAN.map(kaHtml).join('') :
      '<article class="jx-ka jx-ka-kong"><b>这一类今天还没人吃</b><span>换个话题看看</span></article>';
    JIE = [].slice.call(LU.children);
    idx = 0;
    LU.scrollTop = 0;
    shuaShai();
    shua(0, true);
  }

  function shuaShai() {
    var pai = document.querySelectorAll('#fxShai button');
    [].slice.call(pai).forEach(function (b) {
      var h = b.getAttribute('data-fx-hua') || '';
      var n = h ? QUAN.filter(function (k) { return (k.tag || []).indexOf(h) >= 0; }).length : QUAN.length;
      var shu = b.querySelector('b');
      if (shu) shu.textContent = n;
      b.setAttribute('aria-pressed', String(h === hua));
    });
  }

  function shua(i, shouCi) {
    var n = XIAN.length;
    if (!n) {
      $('fxTi').textContent = '这一类还没人吃';
      $('fxBiao').textContent = '换个话题';
      $('fxJindu').textContent = '已看过 第 0 / 0 张';
      return;
    }
    idx = Math.max(0, Math.min(n - 1, i));
    var ka = XIAN[idx];
    for (var j = 0; j < JIE.length; j++) JIE[j].classList.toggle('on', j === idx);
    var el = JIE[idx];
    if (el) {
      el.classList.remove('ru');
      void el.offsetWidth;
      if (!shouCi) el.classList.add('ru');
    }
    $('fxTi').textContent = (hua ? HUA_MING[hua] : '全部') + ' · ' + n + ' 条，一屏一张';
    $('fxBiao').innerHTML = '第 ' + (idx + 1) + ' 张 · ' + wen(ka.zuo) + '「' + wen(ka.cai) + '」· <b>' + wen(ka.shi) + '</b>';
    $('fxJindu').textContent = '已看过 第 ' + (idx + 1) + ' / ' + n + ' 张';
    shuaJi();
  }

  function shuaJi() {
    var zanS = 0, pingS = 0;
    var wo = zanLie();
    QUAN.forEach(function (k) {
      zanS += k.zan + (wo.indexOf(k.id) >= 0 ? 1 : 0);
      pingS += (k.ping || []).length + woPing(k.id).length;
    });
    var el = $('fxJi');
    if (el) el.textContent = QUAN.length + ' 条里累计 ' + zanS + ' 个赞、' + pingS + ' 条评论';
  }

  function go(i) {
    var n = XIAN.length;
    if (!n) return;
    if (i < 0) { tishi('已经是第一张了'); return; }
    if (i > n - 1) { tishi('已经是最后一张了'); return; }
    shua(i);
    suo = true;
    LU.scrollTo({ top: i * LU.clientHeight, behavior: 'smooth' });
    clearTimeout(go._t);
    go._t = setTimeout(function () { suo = false; }, 460);
  }

  function shuaKa(id) {
    var el = null, k = 0;
    for (var i = 0; i < JIE.length; i++) {
      if (JIE[i].getAttribute('data-id') === id) { el = JIE[i]; k = i; }
    }
    if (!el) return;
    var ka = zhao(id);
    if (!ka) return;
    var wo = zanLie().indexOf(id) >= 0;
    var a = el.querySelector('[data-hd="zan"]');
    if (a) {
      a.setAttribute('aria-pressed', String(wo));
      a.querySelector('[data-shu="zan"]').textContent = ka.zan + (wo ? 1 : 0);
    }
    var p = el.querySelector('[data-hd="ping"]');
    if (p) p.querySelector('[data-shu="ping"]').textContent = (ka.ping || []).length + woPing(id).length;
    var lie = el.querySelector('.jx-ka-ping');
    if (lie) lie.innerHTML = pingHtml(ka);
    shuaJi();
  }

  function dianZan(id, an) {
    var a = zanLie().slice();
    var i = a.indexOf(id);
    if (i >= 0) a.splice(i, 1); else a.push(id);
    cun('fx-zan', a);
    shuaKa(id);
    var shu = an.querySelector('[data-shu]');
    if (shu) {
      shu.classList.remove('jx-tan');
      void shu.offsetWidth;
      shu.classList.add('jx-tan');
    }
  }

  /* 点小图换主图 */
  function huanTu(an) {
    var ka = an.closest('.jx-ka');
    var i = Number(an.getAttribute('data-tu')) || 0;
    var k = zhao(ka.getAttribute('data-id'));
    if (!k) return;
    var tu = ka.querySelector('.jx-ka-tu');
    var src = TU + k.tu3[i] + '.webp';
    if (tu.getAttribute('src') === src) return;
    tu.setAttribute('src', src);
    tu.setAttribute('alt', k.cai + '的实拍，第 ' + (i + 1) + ' 张');
    [].slice.call(ka.querySelectorAll('.jx-ka-tiao button')).forEach(function (b) {
      b.setAttribute('aria-pressed', String(b === an));
    });
    tu.classList.remove('jr');
    void tu.offsetWidth;
    tu.classList.add('jr');
  }

  /* ============================================================
     三、评论抽屉
     ============================================================ */
  var PK = $('fxPing');
  var dangPing = '';

  function liePing() {
    var ka = zhao(dangPing);
    if (!ka) return;
    var all = (ka.ping || []).map(function (p) {
      return { n: p.n, w: p.w, t: p.t, wo: false };
    }).concat(woPing(dangPing).map(function (p) {
      return { n: '我', w: p.w, t: p.t, wo: true };
    }));
    $('fxPingShu').textContent = all.length + ' 条';
    $('fxPingLie').innerHTML = all.map(function (p, i) {
      var xin = p.wo && i >= all.length - 1 ? ' class="xin"' : (p.wo ? ' class="xin"' : '');
      return '<li' + xin + '><span class="fx-av" aria-hidden="true">' + wen(p.n.slice(0, 1)) + '</span>' +
        '<div class="fx-lie-wen"><b>' + wen(p.n) + '<time>' + wen(p.t) + '</time></b>' +
        '<span>' + wen(p.w) + '</span></div></li>';
    }).join('');
    var nei = document.querySelector('.jx-ping-nei');
    if (nei) nei.scrollTop = nei.scrollHeight;
  }

  function kaiPing(id) {
    dangPing = id;
    var ka = zhao(id);
    if (!ka || !PK) return;
    $('fxPingCai').textContent = ka.cai;
    liePing();
    PK.classList.remove('zou');
    if (!PK.open) PK.showModal();
  }

  function guanPing() {
    if (!PK || !PK.open) return;
    PK.classList.add('zou');
    setTimeout(function () { PK.close(); PK.classList.remove('zou'); }, 180);
  }

  function faPing(w) {
    if (!dangPing) return;
    var o = pingBiao();
    var a = Array.isArray(o[dangPing]) ? o[dangPing].slice() : [];
    a.push({ w: w, t: '刚刚', ts: Date.now() });
    o[dangPing] = a;
    cun('fx-ping', o);
    liePing();
    shuaKa(dangPing);
    var ka = zhao(dangPing);
    tishi('发出去了：「' + w + '」，现在是 ' + ((ka.ping || []).length + a.length) + ' 条');
  }

  /* ============================================================
     四、分享面板
     ============================================================ */
  var FEN = $('fxFen');
  var dangFen = '';

  function lianJie(id) {
    return location.href.split('#')[0] + '#' + id;
  }

  function jiuFu(t) {
    var a = document.createElement('textarea');
    try {
      a.value = t;
      a.setAttribute('readonly', '');
      a.style.position = 'fixed';
      a.style.left = '-9999px';
      a.style.opacity = '0';
      document.body.appendChild(a);
      a.select();
      return !!document.execCommand('copy');
    } catch (e) {
      return false;
    } finally {
      if (a.parentNode) a.parentNode.removeChild(a);
    }
  }

  function fuzhi(t) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(t).then(function () { return true; }, function () { return jiuFu(t); });
    }
    return Promise.resolve(jiuFu(t));
  }

  function fenJie(w) {
    var el = $('fxFenJie');
    if (el) {
      el.textContent = w;
      el.classList.add('on');
    }
    tishi(w.length > 26 ? w.slice(0, 26) + '…' : w);
  }

  function kaiFen(id) {
    dangFen = id;
    var ka = zhao(id);
    if (!ka || !FEN) return;
    $('fxFenTi').textContent = '分享「' + ka.cai + '」';
    $('fxFenShui').innerHTML = '<b>这条会被谁看到：</b>' +
      wen(ka.tong.map(function (r) { return r.n; }).join('、')) + '（' + ka.tong.length + ' 个同桌）+ 关注这桌手艺的 ' +
      ka.kan + ' 人。只有这台电脑上，不会传到任何服务器。';
    var jie = $('fxFenJie');
    jie.textContent = '四个都能点，点完这里写一句结果。';
    jie.classList.remove('on');
    FEN.classList.remove('zou');
    if (!FEN.open) FEN.showModal();
  }

  function guanFen() {
    if (!FEN || !FEN.open) return;
    FEN.classList.add('zou');
    setTimeout(function () { FEN.close(); FEN.classList.remove('zou'); }, 160);
  }

  function dianFen(t) {
    var ka = zhao(dangFen);
    if (!ka) return;
    if (t === 'lian') {
      var u = lianJie(ka.id);
      fuzhi(u).then(function (ok) {
        if (ok) fenJie('链接已复制：' + u);
        else fenJie('浏览器没让自动复制，长按地址栏也能拿到：' + u);
      });
    } else if (t === 'weixin') {
      fenJie('已发到微信「文件传输助手」（示例）：' + ka.cai + ' 的照片 + 地址一句');
    } else if (t === 'pengyou') {
      fenJie('已发到朋友圈（示例）：' + ka.cai + ' · ' + ka.zuo + ' 做的，仅 ' + ka.tong.length + ' 个同桌可见');
    } else {
      fenJie('图片已存到本机下载目录（示例）：' + ka.tu3[0] + '.webp');
    }
  }

  /* ============================================================
     五、绑事件
     ============================================================ */
  function bang() {
    if (!LU) return;

    LU.addEventListener('click', function (e) {
      var an = e.target.closest ? e.target.closest('button') : null;
      if (!an || !LU.contains(an)) return;
      var ka = an.closest('.jx-ka');
      if (!ka) return;
      var id = ka.getAttribute('data-id');
      if (an.hasAttribute('data-tu')) { huanTu(an); return; }
      var d = an.getAttribute('data-hd');
      if (d === 'zan') dianZan(id, an);
      else if (d === 'ping') kaiPing(id);
      else if (d === 'fen') kaiFen(id);
    });

    /* 滚轮：一格一张，不让页面跟着串 */
    var shangCi = 0;
    LU.addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaY) < 3) return;
      e.preventDefault();
      var now = Date.now();
      if (now - shangCi < 280) return;
      shangCi = now;
      go(idx + (e.deltaY > 0 ? 1 : -1));
    }, { passive: false });

    /* 手指滑：原生滚动，停下后按位置对一次 */
    var ting = null;
    LU.addEventListener('scroll', function () {
      if (suo) return;
      clearTimeout(ting);
      ting = setTimeout(function () {
        var h = LU.clientHeight || 1;
        var i = Math.round(LU.scrollTop / h);
        if (i !== idx) shua(i);
      }, 90);
    }, { passive: true });

    $('fxXia').addEventListener('click', function () { go(idx + 1); });
    $('fxShang').addEventListener('click', function () { go(idx - 1); });

    document.addEventListener('keydown', function (e) {
      if (document.querySelector('dialog[open]')) return;
      var t = e.target;
      if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      var k = e.key;
      if (k === 'ArrowDown' || k === 'PageDown' || k === 'j') { e.preventDefault(); go(idx + 1); }
      else if (k === 'ArrowUp' || k === 'PageUp' || k === 'k') { e.preventDefault(); go(idx - 1); }
      else if (k === 'Home') { e.preventDefault(); go(0); }
      else if (k === 'End') { e.preventDefault(); go(XIAN.length - 1); }
    });

    /* 话题筛选 */
    var shai = $('fxShai');
    if (shai) {
      shai.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('button[data-fx-hua]') : null;
        if (!b) return;
        var h = b.getAttribute('data-fx-hua') || '';
        if (h === hua) return;
        hua = h;
        chongJian();
        tishi(h ? '只看 ' + HUA_MING[h] + '，' + XIAN.length + ' 条' : '回到全部 ' + QUAN.length + ' 条');
      });
    }

    /* 评论抽屉 */
    if (PK) {
      $('fxPingGuan').addEventListener('click', guanPing);
      PK.addEventListener('click', function (e) {
        if (e.target === PK) guanPing();
      });
      PK.addEventListener('cancel', function (e) { e.preventDefault(); guanPing(); });
      var xuanpianzu = $('fxPingXuanpian');
      if (xuanpianzu) {
        xuanpianzu.addEventListener('click', function (e) {
          var b = e.target.closest ? e.target.closest('button') : null;
          if (!b) return;
          faPing(b.textContent.trim());
        });
      }
    }

    /* 分享面板 */
    if (FEN) {
      $('fxFenGuan').addEventListener('click', guanFen);
      FEN.addEventListener('click', function (e) {
        if (e.target === FEN) { guanFen(); return; }
        var b = e.target.closest ? e.target.closest('[data-fen]') : null;
        if (b) dianFen(b.getAttribute('data-fen'));
      });
      FEN.addEventListener('cancel', function (e) { e.preventDefault(); guanFen(); });
    }
  }

  /* ============================================================
     六、我的页：成就与擅长（wode.html 共用）
     ============================================================ */
  var ZHONG_MO = {
    canjia: 9, cai: 6, zhuchu: 3, daicai: 4, zhun: 4, mian: 4, ying: 3, ping: 8, nian: 1, zan: 37
  };

  function kaiWode() {
    var qiang = $('jxXun');
    if (!qiang) return;

    var zhong2 = du('fx-zhong', null);
    if (!zhong2 || typeof zhong2 !== 'object') {
      zhong2 = JSON.parse(JSON.stringify(ZHONG_MO));
      cun('fx-zhong', zhong2);
    }

    var ping = pingBiao();
    var nPing = 0;
    Object.keys(ping).forEach(function (k) { nPing += (ping[k] || []).length; });

    var woKa = du('fx-wo', []);
    if (!Array.isArray(woKa)) woKa = [];
    var nCai = (Number(zhong2.cai) || 0) + woKa.length;
    var nCan = (Number(zhong2.canjia) || 0) + woKa.length;
    var nZan = (Number(zhong2.zan) || 0) + zanLie().length +
      woKa.reduce(function (s, k) { return s + (Number(k.zan) || 0); }, 0);

    var shu = { jxShuCan: nCan, jxShuCai: nCai, jxShuDai: Number(zhong2.daicai) || 0, jxShuZan: nZan };
    Object.keys(shu).forEach(function (id) {
      var el = $(id);
      if (el) el.textContent = shu[id];
    });

    var lie = [
      { ti: '第一次搭伙', men: '参加过 1 次搭伙', cur: nCan, max: 1 },
      { ti: '常客', men: '参加过 5 次', cur: nCan, max: 5 },
      { ti: '主厨', men: '当过 3 次主厨', cur: Number(zhong2.zhuchu) || 0, max: 3 },
      { ti: '带菜的人', men: '带过 3 次东西', cur: Number(zhong2.daicai) || 0, max: 3 },
      { ti: '不迟到', men: '连续 5 次准时', cur: Number(zhong2.zhun) || 0, max: 5 },
      { ti: '会做面', men: '面食做过 5 次', cur: Number(zhong2.mian) || 0, max: 5 },
      { ti: '敢做硬菜', men: '硬菜做过 3 次', cur: Number(zhong2.ying) || 0, max: 3 },
      { ti: '评论家', men: '评论过 10 条', cur: (Number(zhong2.ping) || 0) + nPing, max: 10 },
      { ti: '一个人的年', men: '参加过一次搭伙过年', cur: Number(zhong2.nian) || 0, max: 1 }
    ];

    var nDao = 0;
    qiang.innerHTML = lie.map(function (x) {
      var dao = x.cur >= x.max;
      if (dao) nDao++;
      var bai = Math.max(0, Math.min(100, Math.round(x.cur / x.max * 100)));
      return '<div class="jx-xun' + (dao ? ' dao' : '') + '" title="' + wen(x.ti) + '：' + x.cur + ' / ' + x.max + '">' +
        '<span class="jx-xun-dian" aria-hidden="true"></span>' +
        '<p class="jx-xun-ti">' + wen(x.ti) + (dao ? '<em>已达成</em>' : '') + '</p>' +
        '<p class="jx-xun-men">' + wen(x.men) + '</p>' +
        '<div class="jx-xun-tiao"><i style="width:' + bai + '%"></i></div>' +
        '<p class="jx-xun-shu"><span>' + x.cur + ' / ' + x.max + '</span><b>' +
        (dao ? '拿到了' : '还差 ' + (x.max - x.cur) + ' 次') + '</b></p></div>';
    }).join('');

    var jie = $('jxXunShu');
    if (jie) jie.textContent = nDao + ' / ' + lie.length + ' 枚已达成';

    var zu = [
      { ti: '菜系', jiao: '做过最多的那几类', shu: [['家常', 14], ['面食', 4], ['硬菜', 3], ['汤', 5], ['凉菜', 2]] },
      { ti: '角色', jiao: '在一桌里干什么', shu: [['主厨', 3], ['带菜', 4], ['洗碗', 6], ['买料', 5]] },
      { ti: '时段', jiao: '什么时候开饭', shu: [['早饭', 2], ['午饭', 7], ['晚饭', 11], ['夜宵', 3]] }
    ];
    var shan = $('jxShan');
    if (shan) {
      shan.innerHTML = zu.map(function (z) {
        var zui = 0;
        z.shu.forEach(function (r) { if (r[1] > zui) zui = r[1]; });
        var hang = z.shu.map(function (r) {
          var bai = zui ? Math.round(r[1] / zui * 100) : 0;
          return '<div class="jx-tiao-hang" title="' + wen(r[0]) + ' ' + r[1] + ' 次">' +
            '<span class="jx-tiao-ming">' + wen(r[0]) + '</span>' +
            '<span class="jx-tiao-cao"><i style="width:' + Math.max(bai, 2) + '%"><b>' + r[1] + '</b></i></span></div>';
        }).join('');
        return '<div class="jx-shan-zu"><h3>' + wen(z.ti) + '<small>' + wen(z.jiao) + '</small></h3>' + hang + '</div>';
      }).join('');
    }
  }

  /* 个人设置：昵称和一句话改成点选，表单只收隐藏值 */
  function kaiShezhi() {
    var biao = $('shezhiBiao');
    if (!biao) return;
    var mingK = $('shezhiMing');
    var jianK = $('shezhiJianjie');
    var xian = $('jxMingXian');

    function dangQian() {
      try { return localStorage.getItem('fanlai-dangqian') || ''; } catch (e) { return ''; }
    }

    function duZi(ming) {
      try { return JSON.parse(localStorage.getItem('fanlai-ziliao:' + ming) || 'null') || {}; }
      catch (e) { return {}; }
    }

    function shua() {
      var ming = dangQian();
      var z = ming ? duZi(ming) : {};
      if (xian) xian.textContent = ming ? ('现在叫：' + (z.ming || ming)) : '现在叫：还没登录';
      if (!ming || !window.JX || !window.JX.zhi) return;
      if (z.ming) window.JX.zhi('ming', z.ming);
      if (z.jianjie) window.JX.zhi('jianjie', z.jianjie);
    }

    document.addEventListener('fanlai:jx', function (e) {
      if (!e.detail) return;
      if (e.detail.ming === 'ming' && e.detail.zhi.length && mingK) mingK.value = e.detail.zhi[0];
      if (e.detail.ming === 'jianjie' && e.detail.zhi.length && jianK) jianK.value = e.detail.zhi[0];
    });

    biao.addEventListener('submit', function () { setTimeout(shua, 60); });
    document.addEventListener('fanlai:denglu', function () { setTimeout(shua, 60); });
    shua();
  }

  /* ============================================================
     七、启动
     ============================================================ */
  function qi() {
    if (LU) {
      chongJian();
      bang();
    }
    if ($('jxXun')) kaiWode();
    kaiShezhi();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', qi);
  else qi();
})();
