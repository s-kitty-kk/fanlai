/*
 * jx-market.js —— market.html 的「同时开找」模块（本文件独占）
 *
 * 一、三样都点按钮，不用打字：想吃什么（单选）、你能承担什么（多选）、忌口（多选）
 * 二、按说明得清的规则找人：
 *     1) 先按「想吃的类型」筛人——不会做这一路的不拉进来，「随便」就全留
 *     2) 再把「你忌的那口正好是他的拿手菜」的人往后排
 *     3) 按「能承担」填空格：主厨 → 备菜 → 带饮料 → 洗碗，每格挑分最高的人
 *        没人专干这格，就挑最接近的顶上，并在理由里直说
 * 三、2.3 秒后给一张四人分工卡；「就这么定」进 localStorage（键 market-zhuo）
 *
 * 依赖 js/jiaohu.js 的 JX.db 和 .jx-xuanpianzu；JX 不在时自己顶上，键名保持一致。
 */
(function () {
  'use strict';

  var JI_JIAN = 'market-zhuo';       // JX.db 里用的键
  var QIAN = 'fanlai-db-';           // JX 不在时的兜底前缀（和 jiaohu.js 一致）
  var DIAN = '望江小区';
  var SHI = '19:30';
  var FEN = ['主厨', '备菜', '带饮料', '洗碗'];

  /* ============================================================
     一、附近同时在点的人（写死的假数据，12 位，都在 1.2 公里内）
     ju 米 / shan 擅长 / biao 一句实话 / chi 能做哪一路 / neng 能承担 / jin 拿手菜离不开的东西
     ============================================================ */
  var LIN = [
    { m: '王野', ju: 320, se: '', shan: '红烧', biao: '会红烧，32 公分炒锅在他手里', chi: ['家常菜', '硬菜'], neng: ['主厨', '带锅具'], jin: [] },
    { m: '李知', ju: 540, se: 'se-ye', shan: '凉拌', biao: '只会凉拌，说到就到', chi: ['家常菜'], neng: ['备菜'], jin: ['香菜'] },
    { m: '周晚', ju: 860, se: 'se-jin', shan: '买饮料', biao: '住 860 米，楼下就是超市', chi: ['随便'], neng: ['带饮料'], jin: [] },
    { m: '陈默', ju: 210, se: 'se-ye', shan: '收拾', biao: '住 210 米，收碗擦桌不嫌多', chi: ['随便'], neng: ['洗碗'], jin: [] },
    { m: '何川', ju: 1200, se: '', shan: '炖菜', biao: '炖锅是他的，牛腩能炖到烂', chi: ['硬菜', '家常菜'], neng: ['主厨', '带锅具'], jin: [] },
    { m: '陶一', ju: 430, se: 'se-jin', shan: '手擀面', biao: '面条现擀，一小时出四碗', chi: ['面食'], neng: ['主厨', '备菜'], jin: [] },
    { m: '孙梨', ju: 700, se: 'se-ye', shan: '火锅', biao: '自带牛油底料，鸳鸯锅也有', chi: ['火锅', '硬菜'], neng: ['带锅具', '备菜'], jin: ['辣'] },
    { m: '吴照', ju: 960, se: '', shan: '炒青菜', biao: '青菜炒不塌，火候稳', chi: ['家常菜', '随便'], neng: ['备菜', '带菜'], jin: [] },
    { m: '郑小满', ju: 150, se: 'se-jin', shan: '买单', biao: '住 150 米，只出钱不碰锅', chi: ['随便'], neng: ['只出钱'], jin: [] },
    { m: '林可', ju: 1050, se: 'se-ye', shan: '拼盘', biao: '带一次性碗筷，凉菜能拼两样', chi: ['家常菜', '面食'], neng: ['备菜', '洗碗'], jin: ['香菜'] },
    { m: '沈七', ju: 640, se: '', shan: '火锅', biao: '电磁炉加鸳鸯锅，说开就开', chi: ['火锅'], neng: ['主厨', '带锅具'], jin: ['辣'] },
    { m: '白露', ju: 1180, se: 'se-jin', shan: '蒸鱼', biao: '蒸鱼不腥，掐着点上桌', chi: ['硬菜', '家常菜'], neng: ['主厨', '备菜'], jin: ['海鲜'] }
  ];

  /* 每种角色的收尾一句，拼在人的那句实话后面 */
  var WEI = {
    '主厨': '，灶台归他',
    '备菜': '，切配递东西归他',
    '带饮料': '，正好拎上去',
    '洗碗': '，锅碗他收'
  };

  /* 相邻能力：没人专干这格时，谁最接近 */
  var JINJIE = {
    '主厨': ['带锅具', '备菜'],
    '备菜': ['带菜', '洗碗'],
    '带饮料': ['带菜', '只出钱'],
    '洗碗': ['备菜', '带饮料']
  };

  var jiShi = [];
  var shangLun = [];   // 最近两轮分进来的人（近的在后），再找时先让开，别每次都同一桌

  function $(ming) { return document.getElementById(ming); }

  function xuan(ming) {
    var q = document.querySelector('.jx-xuanpianzu[data-jx-ming="' + ming + '"]');
    if (!q) return [];
    return [].slice.call(q.querySelectorAll('.jx-xuanpian[aria-pressed="true"]'))
      .map(function (b) { return b.getAttribute('data-jx') || b.textContent.trim(); });
  }

  function liang(n) { return (n < 10 ? '0' : '') + n; }

  function xianzai() {
    var d = new Date();
    return liang(d.getMonth() + 1) + '-' + liang(d.getDate()) + ' ' +
      liang(d.getHours()) + ':' + liang(d.getMinutes());
  }

  /* ============================================================
     二、先定我坐哪一格
     ============================================================ */
  function woFen(neng) {
    var gan = neng.filter(function (x) { return x !== '只出钱'; });
    if (gan.indexOf('做主厨') >= 0) return { fen: '主厨', li: '你自己点的做主厨，火和锅都归你' };
    if (gan.indexOf('带锅具') >= 0) return { fen: '主厨', li: '锅在你手上，灶台这一格顺手就是你的' };
    if (gan.indexOf('带菜') >= 0) return { fen: '备菜', li: '你带菜，切好摆盘递到灶台' };
    if (gan.indexOf('带饮料') >= 0) return { fen: '带饮料', li: '你带饮料，两瓶冰着拎过去' };
    if (gan.indexOf('洗碗收拾') >= 0) return { fen: '洗碗', li: '你收碗擦桌，最后一个走' };
    return { fen: '洗碗', li: '你只勾了出钱；洗碗这格没人抢，先记你头上，钱照摊' };
  }

  /* ============================================================
     三、挑人：类型筛 → 忌口往后排 → 按格子打分
     ============================================================ */
  function chong(a, b) {
    for (var i = 0; i < a.length; i++) if (b.indexOf(a[i]) >= 0) return true;
    return false;
  }

  function dianGei(p, chi, ji, ge) {
    var s = 0;
    if (p.neng.indexOf(ge) >= 0) s += 4;
    else if (chong(JINJIE[ge] || [], p.neng)) s += 1.2;
    if (chi !== '随便' && p.chi.indexOf(chi) >= 0) s += 2;
    if (p.ju <= 800) s += 1;
    if (chong(p.jin, ji)) s -= 2;           // 你忌的那口正好是他的拿手菜
    var n = shangLun.length;
    for (var i = 0; i < n; i++) {
      if (shangLun[i].indexOf(p.m) >= 0) s -= (i === n - 1 ? 2.6 : 1.2);  // 上轮/上上轮坐过这桌
    }
    s += Math.random() * 2.4;               // 同分的人里换着来
    return s;
  }

  function liYou(p, ge) {
    if (p.neng.indexOf(ge) >= 0) return p.biao + WEI[ge];
    return '这一格没人专接，' + p.biao + '，先让他顶上';
  }

  function fenPei(chi, ji, neng) {
    var wo = woFen(neng);
    var hou = LIN.filter(function (p) {
      return chi === '随便' || p.chi.indexOf('随便') >= 0 || p.chi.indexOf(chi) >= 0;
    });
    var kong = FEN.filter(function (f) { return f !== wo.fen; });
    var sheng = hou.slice();
    var zuo = [];
    var que = '';

    for (var i = 0; i < kong.length; i++) {
      if (!sheng.length) { que = que || kong[i]; continue; }
      var zui = null;
      var zuiFen = -999;
      for (var k = 0; k < sheng.length; k++) {
        var d = dianGei(sheng[k], chi, ji, kong[i]);
        if (d > zuiFen) { zuiFen = d; zui = sheng[k]; }
      }
      sheng.splice(sheng.indexOf(zui), 1);
      zuo.push({
        ming: zui.m,
        fen: kong[i],
        li: liYou(zui, kong[i]),
        shan: zui.shan,
        biao: zui.biao,
        tou: zui.m.charAt(0),
        se: zui.se
      });
    }

    return {
      chi: chi,
      ji: ji,
      place: DIAN,
      time: SHI,
      woFen: wo.fen,
      woLi: wo.li,
      zuo: zuo,
      que: que,
      zhu: wo.fen === '主厨' ? '你' : (zuo.filter(function (x) { return x.fen === '主厨'; })[0] || {}).ming || '',
      renMing: ['你'].concat(zuo.map(function (x) { return x.ming; }))
    };
  }

  /* ============================================================
     四、动画：2.3 秒，三个人错开 220ms 冒出来
     ============================================================ */
  function ting() {
    for (var i = 0; i < jiShi.length; i++) clearTimeout(jiShi[i]);
    jiShi = [];
  }

  function huaSou(r) {
    var sou = $('jx-sou');
    var jian = r.chi === '随便' ? '1.2 公里内同时在点的人' : '1.2 公里内同时在点、能接' + r.chi + '的人';
    var ren = r.zuo.filter(function (x) { return x.ming; }).slice(0, 3);

    sou.hidden = false;
    sou.innerHTML =
      '<p class="jx-sou-wen"><span class="jx-sou-dian" aria-hidden="true"></span>' +
      '正在找 ' + jian + '……' + (ren.length ? '<b>' + ren.length + ' 个</b>对上号了' : '') + '</p>' +
      '<div class="jx-sou-ren" id="jx-sou-ren">' +
      ren.map(function (p, i) {
        return '<div class="jx-ren" data-i="' + i + '">' +
          '<i class="jx-tou ' + p.se + '" aria-hidden="true">' + p.tou + '</i>' +
          '<span class="jx-ren-wen"><b>' + p.ming + '</b>' +
          '<small>擅长' + p.shan + ' · ' + p.biao + '</small></span></div>';
      }).join('') +
      '</div>' +
      '<div class="jx-sou-tiao" aria-hidden="true"><span></span></div>';

    var kuai = sou.querySelectorAll('.jx-ren');
    for (var i = 0; i < kuai.length; i++) {
      (function (el, n) {
        jiShi.push(setTimeout(function () { el.classList.add('lai'); }, 120 + n * 220));
      })(kuai[i], i);
    }
  }

  /* ============================================================
     五、结果卡
     ============================================================ */
  function xieJieguo(r) {
    var kuang = $('jx-jieguo');
    var hang = '';

    for (var i = 0; i < FEN.length; i++) {
      var ge = FEN[i];
      if (ge === r.woFen) {
        hang += '<div class="jx-fen-hang wo">' +
          '<i class="jx-tou se-wo" aria-hidden="true">我</i>' +
          '<div class="jx-fen-ming">' +
          '<span class="jx-fen-shang"><b>你</b><span class="jx-jiao">' + ge + '</span></span>' +
          '<small>' + r.woLi + '</small></div></div>';
        continue;
      }
      var p = null;
      for (var k = 0; k < r.zuo.length; k++) if (r.zuo[k].fen === ge) p = r.zuo[k];
      if (p) {
        hang += '<div class="jx-fen-hang">' +
          '<i class="jx-tou ' + p.se + '" aria-hidden="true">' + p.tou + '</i>' +
          '<div class="jx-fen-ming">' +
          '<span class="jx-fen-shang"><b>' + p.ming + '</b><span class="jx-jiao">' + ge + '</span></span>' +
          '<small>' + p.li + '</small></div></div>';
      } else {
        hang += '<div class="jx-fen-hang que">' +
          '<i class="jx-tou" aria-hidden="true">?</i>' +
          '<div class="jx-fen-ming">' +
          '<span class="jx-fen-shang"><b>没人接</b><span class="jx-jiao">' + ge + '</span></span>' +
          '<small>这一格空着，' + (ge === '洗碗' ? '锅碗得你收' : '活还缺人') + '，要不要再找一轮</small></div></div>';
      }
    }

    var queWen = r.que ? (r.que === '主厨' ? '还缺一个主厨' : '还缺一个' + r.que + '的') + '，要不要再找？' : '';
    var jie = r.que
      ? queWen + (r.zhu ? '现在主厨是' + (r.zhu === '你' ? '你自己' : r.zhu) + '，你负责' + r.woFen + '。' : '你先负责' + r.woFen + '。')
      : '4 人齐了，' + r.time + ' ' + r.place + '，主厨是' + (r.zhu === '你' ? '你自己' : r.zhu) + '，你负责' + r.woFen;

    kuang.innerHTML =
      '<div class="jx-fen">' +
      '<p class="jx-fen-tou"><b>这一桌的分工</b><span>' + r.chi + ' · ' + r.place + ' · 今天 ' + r.time + ' 开饭</span></p>' +
      '<div class="jx-fen-lie">' + hang + '</div>' +
      '<p class="jx-jie' + (r.que ? ' que' : '') + '">' + jie + '</p>' +
      '<div class="jx-fen-cao">' +
      '<button class="anniu zhu" type="button" id="jx-ding">就这么定</button>' +
      '<button class="anniu" type="button" id="jx-zai">再找一个</button>' +
      '</div>' +
      '<p class="jx-ding-zt" id="jx-ding-zt" role="status" aria-live="polite"></p>' +
      '</div>';

    shangLun.push(r.renMing.filter(function (x) { return x !== '你'; }));
    if (shangLun.length > 2) shangLun.shift();

    $('jx-ding').addEventListener('click', function () { dingXia(r, this); });
    $('jx-zai').addEventListener('click', function () { kaiShi(); });
  }

  /* ============================================================
     六、存下这一桌
     ============================================================ */
  function cun(o) {
    if (window.JX && window.JX.db) { window.JX.db.tui(JI_JIAN, o); return true; }
    try {
      var k = QIAN + JI_JIAN;
      var a = JSON.parse(localStorage.getItem(k) || '[]');
      if (!Array.isArray(a)) a = [];
      a.unshift(o);
      localStorage.setItem(k, JSON.stringify(a.slice(0, 200)));
      return true;
    } catch (e) { return false; }
  }

  function duS() {
    if (window.JX && window.JX.db) {
      var v = window.JX.db.du(JI_JIAN, []);
      return Array.isArray(v) ? v : [];
    }
    try {
      var a = JSON.parse(localStorage.getItem(QIAN + JI_JIAN) || '[]');
      return Array.isArray(a) ? a : [];
    } catch (e) { return []; }
  }

  function dingXia(r, an) {
    var zt = $('jx-ding-zt');
    var ji = {
      ming: r.place + ' · ' + r.chi + '这桌',
      cai: r.chi,
      place: r.place,
      time: r.time,
      zhu: r.zhu,
      wo: r.woFen,
      ren: r.renMing.join('、'),
      ji: r.ji,
      at: xianzai()
    };
    if (!cun(ji)) {
      zt.textContent = '本机存不下，浏览器可能禁了本地存储。';
      return;
    }
    if (an) { an.disabled = true; an.textContent = '已定下'; }
    zt.textContent = '已记下，' + r.time + ' 前到。下面「我的搭伙」里能看到这一桌。';
    huaWode();
  }

  /* ============================================================
     七、我的搭伙
     ============================================================ */
  function huaWode() {
    var ul = $('jx-wode-zhuo');
    if (!ul) return;
    var a = duS();
    if (!a.length) {
      ul.innerHTML = '<li class="jx-wode-kong"><span>同时找定下的桌，会记在这一行。</span>' +
        '<button class="jx-kong-an" type="button" id="jx-kong-kai">去开找</button></li>';
      var an = $('jx-kong-kai');
      if (an) an.addEventListener('click', function () {
        var m = $('tongshi');
        if (m) m.scrollIntoView({ behavior: 'smooth', block: 'start' });
        var b = $('jx-kai-qu');
        if (b) b.focus({ preventScroll: true });
      });
      return;
    }
    ul.innerHTML = a.slice(0, 6).map(function (x) {
      return '<li>' +
        '<span>' + (x.ming || '搭伙桌') + '</span>' +
        '<small>' + (x.time || '19:30') + ' 开饭 · 我负责' + (x.wo || '待定') +
        (x.zhu ? ' · 主厨' + (x.zhu === '你' ? '是你' : x.zhu) : '') +
        ' · ' + (x.at || '') + ' 定下</small></li>';
    }).join('');
  }

  /* ============================================================
     八、启动
     ============================================================ */
  function kaiShi() {
    var chi = xuan('chi')[0] || '';
    var neng = xuan('neng');
    var ji = xuan('ji').filter(function (x) { return x !== '无'; });
    var zt = $('jx-kai-zt');

    if (!chi) {
      zt.className = 'jx-kai-ji cuo';
      zt.textContent = '先点一个想吃的类型，不然不知道该拉谁。';
      return;
    }
    if (!neng.length) {
      zt.className = 'jx-kai-ji cuo';
      zt.textContent = '先勾一项你能干的：做主厨、带菜、带饮料、带锅具、洗碗收拾，随便一项都行。';
      return;
    }

    ting();
    $('jx-jieguo').innerHTML = '';
    var r = fenPei(chi, ji, neng);
    zt.className = 'jx-kai-ji';
    zt.textContent = '按「' + chi + '」在筛人，2.3 秒出分工。';
    huaSou(r);
    jiShi.push(setTimeout(function () { xieJieguo(r); }, 2300));
  }

  /* JX 没加载时，芯片也得能点 */
  function xuanpianLuoDi() {
    if (window.JX) return;
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.jx-xuanpian');
      if (!b) return;
      var q = b.closest('.jx-xuanpianzu');
      if (!q) return;
      var yi = b.getAttribute('aria-pressed') === 'true';
      if (q.getAttribute('data-jx-mo') === 'dan') {
        [].slice.call(q.querySelectorAll('.jx-xuanpian')).forEach(function (o) {
          o.setAttribute('aria-pressed', 'false');
        });
        if (!yi) b.setAttribute('aria-pressed', 'true');
      } else {
        b.setAttribute('aria-pressed', yi ? 'false' : 'true');
      }
    });
  }

  function qi() {
    if (!$('jx-kai-qu')) return;
    xuanpianLuoDi();
    /* 单选组不许空着：点已选中的那个不会把整组清空，否则按钮点了没反应 */
    var chiQ = document.querySelector('.jx-xuanpianzu[data-jx-ming="chi"]');
    if (chiQ) chiQ.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.jx-xuanpian');
      if (!b) return;
      if (!xuan('chi').length) b.setAttribute('aria-pressed', 'true');
    });
    $('jx-kai-qu').addEventListener('click', kaiShi);
    huaWode();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', qi);
  else qi();

  window.JX_MARKET = { fenPei: fenPei, LIN: LIN, duS: duS };
})();
