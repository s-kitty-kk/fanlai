/*
 * 「这桌缺的几个人」· services.html 专用（前缀 pd = 配对）
 *
 * 做的事：排完一桌菜，按「今晚的处境」从 12 个人里挑出最像的 3 位，邀进这桌。
 *   1. 三项处境点选（今晚在哪 / 老家多远 / 你能干什么），走 jiaohu.js 的 .jx-xuanpianzu
 *   2. 点「找同款的人」→ 按标签交集打分，出 3 张卡：匹配度 / 共同点 / 他的一句话
 *   3. 点「邀他入桌」→ 调 window.FANLAI_PAIZHUO.yaoRen()
 *      人数 +1，配方条、菜单道数、时间轴、成本人手全部按新人数重算
 *
 * 匹配度不是随机数：四件事加起来满分 100，再折算到 62–96
 *   处境相同 40 + 老家距离相同 30 + 角色互补 20 + 有共同忌口 10
 * 所以答辩时能说清这个百分比是怎么来的。具体算法见 daFen()。
 *
 * 人从 data/peidui.js 读（window.PEIDUI_REN），不走 fetch——
 * 双击打开时浏览器会拦 file:// 下的 json 请求，跟桌数据同一个坑。
 */
(function () {
  'use strict';

  var REN = window.PEIDUI_REN || [];

  var yLie = null, yShu = null, yBei = null, yZuo = null, yZhao = null, yYin = null;
  var YI = [];          // 已经邀进这桌的人的 id
  var YI_LAI = false;   // 回写芯片时别再进事件

  var LIU_HUA = { '留下': '也回不去，留在这', '本地': '也是本地的', '家人在': '家里人也在' };
  var JU_HUA = { '跨省': '也是跨省', '省内': '也是省内', '同城': '也住这一片' };
  var JIAO_HUA = { '会做菜': '会做菜', '打下手': '打下手', '只负责吃': '只负责吃' };

  /* ============================================================
     一、打分
     ============================================================ */
  function daFen(r, y) {
    var fen = 0;
    var gong = [];

    if (r.liu === y.liu) { fen += 40; gong.push(LIU_HUA[y.liu] || '处境一样'); }
    if (r.ju === y.ju) { fen += 30; gong.push(JU_HUA[y.ju] || '老家差不多远'); }

    /* 角色：一个掌勺一个管吃最搭；都掌勺会抢锅，都只会吃没人做 */
    var a = r.jiao, b = y.jiao;
    if ((a === '会做菜' && b === '只负责吃') || (a === '只负责吃' && b === '会做菜')) {
      fen += 20;
      gong.push(a === '会做菜' ? '他掌勺，你管吃' : '你掌勺，他管吃');
    } else if (a === b) {
      if (a === '会做菜') { fen += 14; gong.push('都掌勺，得商量谁先起锅'); }
      else if (a === '只负责吃') { fen += 8; gong.push('都只会吃，得有人带锅'); }
      else { fen += 16; gong.push('两个打下手的凑一块'); }
    } else {
      fen += 12;
      gong.push('一个' + JIAO_HUA[a] + '、一个' + JIAO_HUA[b]);
    }

    /* 忌口有交集：点菜时少吵两句 */
    var tong = [];
    for (var i = 0; i < r.ji.length; i++) {
      if (y.ji.indexOf(r.ji[i]) >= 0) tong.push(r.ji[i]);
    }
    if (tong.length) { fen += 10; gong.push('都不吃' + tong[0]); }

    return {
      fen: fen,
      du: Math.round(62 + fen * 0.34),
      gong: gong.slice(0, 3),
      tong: tong
    };
  }

  /* 12 人全打一遍分，按分数从高到低取前 3 */
  function paiHang(y) {
    var lie = [];
    for (var i = 0; i < REN.length; i++) {
      var d = daFen(REN[i], y);
      lie.push({ ren: REN[i], du: d.du, fen: d.fen, gong: d.gong });
    }
    /* 同分时排「更久没回家过年」的在前：分一样，先邀更需要这桌的人 */
    lie.sort(function (a, b) { return b.fen - a.fen || (b.ren.nian - a.ren.nian); });
    return lie.slice(0, 3);
  }

  /* ============================================================
     二、读访客选的处境
     ============================================================ */
  function qu(pai, mo) {
    if (window.JX && window.JX.pai) {
      var z = window.JX.pai(pai);
      if (z.length) return z[0];
    }
    var q = document.querySelector('.jx-xuanpianzu[data-jx-ming="' + pai + '"] .jx-xuanpian[aria-pressed="true"]');
    return q ? (q.getAttribute('data-jx') || q.textContent.trim()) : mo;
  }

  function qingJing() {
    return {
      liu: qu('pdliu', '留下'),
      ju: qu('pdju', '跨省'),
      jiao: qu('pdjiao', '只负责吃'),
      ji: (window.JX && window.JX.pai) ? window.JX.pai('pdji') : []
    };
  }

  /* ============================================================
     三、渲染
     ============================================================ */
  function shou(r) {
    return (r.ming || '?').charAt(0);
  }

  function jiaBiao(r) {
    var s = r.chu + ' · ' + r.ju;
    if (r.nian > 0) s += ' · ' + r.nian + ' 年没回家过年';
    else if (r.liu === '本地') s += ' · 本地人';
    else s += ' · 家里人在';
    return s;
  }

  function ka(r, d) {
    var ru = YI.indexOf(r.id) >= 0;
    return '<article class="pd-ka' + (ru ? ' pd-ru' : '') + '" data-ren="' + r.id + '">' +
      '<span class="pd-zhang" aria-hidden="true">' + shou(r) + '</span>' +
      '<div class="pd-zhu">' +
        '<p class="pd-tou"><b>' + r.ming + '</b><span>' + jiaBiao(r) + '</span></p>' +
        '<p class="pd-shuo">“' + r.shuo + '”</p>' +
        '<p class="pd-gong">' +
          d.gong.map(function (g) { return '<span>' + g + '</span>'; }).join('') +
        '</p>' +
      '</div>' +
      '<div class="pd-you">' +
        '<b class="pd-du">' + d.du + '<i>%</i></b>' +
        '<span class="pd-biao2">合得来</span>' +
        '<button class="anniu pd-an" type="button" data-yao="' + r.id + '">' +
          (ru ? '请出这桌' : '邀他入桌') +
        '</button>' +
      '</div>' +
    '</article>';
  }

  function shuaLie(lie) {
    if (!yLie) return;
    if (!lie.length) { yLie.innerHTML = ''; return; }
    yLie.innerHTML = lie.map(function (d) { return ka(d.ren, d); }).join('');
    shuaAn();
  }

  /* 顶部人数 / 底部这桌现状，都从排桌那边要真数 */
  function shuaZhuang() {
    var s = window.FANLAI_PAIZHUO ? window.FANLAI_PAIZHUO.du() : null;
    if (!s) return;
    if (yShu) {
      yShu.textContent = s.man ? ('这桌 ' + s.ren + ' 人 · 坐满了')
        : ('这桌 ' + s.ren + ' 人 · 还差 ' + s.sheng + ' 位');
    }
    if (yZuo) {
      var ming = [];
      for (var i = 0; i < YI.length; i++) {
        for (var k = 0; k < REN.length; k++) if (REN[k].id === YI[i]) ming.push(REN[k].ming);
      }
      var hua = '这桌现在 ' + s.ren + ' 个人、' + s.dao + ' 道菜、¥' + s.qian +
        '（人均 ¥' + s.dan + '）。';
      hua += ming.length ? ('已入桌：' + ming.join('、') + '。') : '还没邀人。';
      yZuo.hidden = false;
      yZuo.textContent = hua;
    }
  }

  /* 坐满之后，还没入桌的那几个按钮点不动了，免得点了只说一句「挤了」 */
  function shuaAn() {
    if (!yLie) return;
    var s = window.FANLAI_PAIZHUO ? window.FANLAI_PAIZHUO.du() : null;
    if (!s) return;
    var an = yLie.querySelectorAll('[data-yao]');
    for (var i = 0; i < an.length; i++) {
      var ru = YI.indexOf(an[i].getAttribute('data-yao')) >= 0;
      if (ru) continue;
      an[i].disabled = s.man;
      an[i].textContent = s.man ? '坐满了' : '邀他入桌';
    }
  }

  function tiShi(wen) {
    if (yBei) yBei.textContent = wen;
  }

  /* ============================================================
     四、交互
     ============================================================ */
  function zhao() {
    var y = qingJing();
    var lie = paiHang(y);
    shuaLie(lie);
    shuaZhuang();
    var top = lie[0];
    tiShi('按「' + y.liu + ' · ' + y.ju + ' · ' + JIAO_HUA[y.jiao] + '」比对了 ' + REN.length +
      ' 个人，最像的是 ' + top.ren.ming + '（' + top.du + '%）。点「邀他入桌」，这桌的人数、菜量、成本会跟着变。');
  }

  /* 邀 / 请出：同一个按钮，已入桌再点就退掉 */
  function dian(e) {
    var b = e.target.closest ? e.target.closest('[data-yao]') : null;
    if (!b || !yLie || !yLie.contains(b)) return;
    var id = b.getAttribute('data-yao');
    var pai = window.FANLAI_PAIZHUO;
    if (!pai) return;

    var yi = YI.indexOf(id) >= 0;
    var jieguo = yi ? pai.tuiRen() : pai.yaoRen();

    if (!jieguo.cheng) { tiShi(jieguo.shuo + '。'); return; }

    if (yi) {
      YI.splice(YI.indexOf(id), 1);
      tiShi('请出去了。这桌回到 ' + jieguo.ren + ' 个人、' + jieguo.dao + ' 道菜。');
    } else {
      YI.push(id);
      var ming = '';
      for (var i = 0; i < REN.length; i++) if (REN[i].id === id) ming = REN[i].ming;
      tiShi('邀了 ' + ming + '。这桌变成 ' + jieguo.ren + ' 个人、' + jieguo.dao +
        ' 道菜、¥' + jieguo.qian + '，上面的配方条和成本已经跟着改了。');
    }

    /* 卡片上的按钮和角标就地换掉，不整块重绘，免得滚动位置跳 */
    var kaEl = b.closest ? b.closest('.pd-ka') : null;
    if (kaEl) {
      kaEl.classList.toggle('pd-ru', !yi);
      b.textContent = yi ? '邀他入桌' : '请出这桌';
      var mingEl = kaEl.querySelector('.pd-tou b');
      kaEl.setAttribute('aria-label',
        (mingEl ? mingEl.textContent : '') + (yi ? '' : '，已入桌'));
    }
    shuaZhuang();
    shuaAn();
  }

  /* 处境改了：旧结果已经不对了，提示重新比一次 */
  function qingJingBian(e) {
    if (YI_LAI) return;
    var d = e.detail;
    if (!d || ['pdliu', 'pdju', 'pdjiao', 'pdji'].indexOf(d.ming) < 0) return;
    if (!yLie || !yLie.children.length) return;
    tiShi('处境改了，上面三张卡还是按旧处境挑的。再点一次「找同款的人」。');
  }

  /* ============================================================
     五、起飞
     ============================================================ */
  function qi() {
    yLie = document.getElementById('pd-lie');
    yShu = document.getElementById('pd-shu');
    yBei = document.getElementById('pd-bei');
    yZuo = document.getElementById('pd-zuo');
    yZhao = document.getElementById('pd-zhao');
    yYin = document.getElementById('pd-yin');
    if (!yLie || !yZhao) return;
    if (!REN.length) {
      tiShi('候选池没读到（data/peidui.js 没引上），这一块先空着。');
      return;
    }
    shuaZhuang();
    yZhao.addEventListener('click', zhao);
    yLie.addEventListener('click', dian);
    document.addEventListener('fanlai:jx', qingJingBian);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', qi);
  else qi();
})();
