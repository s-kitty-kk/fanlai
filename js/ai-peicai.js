/*
 * 搭伙页的「大模型配菜」——market.html 专用
 *
 * 做的事：给人数、忌口、已有食材，返回一桌菜（几道、为什么配、主料、怎么摆）。
 *
 * 两条路，结果里用 yuan 标出来，页面照这个写角标：
 *   yuan = 'moxing'  真调 OpenAI 兼容接口。要求「我的 → 个人设置」里填过密钥，
 *                    密钥只存在本机 localStorage（fanlai-moxing-miyao），不写进任何文件。
 *   yuan = 'bendi'   没密钥，走本地规则：从下面的菜库里按人数、忌口、已有食材挑，
 *                    理由按人数、锅、火候算，不是「这道菜很好吃」这种空话。
 *
 * 界面上的失败处理在 market.html 那一块里：模型没接上只报在配菜区，接着退回本地规则给一版，
 * 页面其它板块不动。
 *
 * 调试用：localStorage 里把 fanlai-peicai-qiangzhi 设成 'moxing'，没密钥也会去调接口，
 * 可以拿来看断网 / 401 时的样子。清掉这条就恢复「有密钥才调模型」。
 *
 * 接口写法照 js/pingshen.js：POST {jiekou}/v1/chat/completions、Bearer 头、
 * response_format: json_object、AbortController 45 秒超时。那个文件一个字没改。
 */
(function () {
  'use strict';

  var JIAN_MIYAO = 'fanlai-moxing-miyao';
  var JIAN_JIEKOU = 'fanlai-jiekou';
  var JIAN_MOXING = 'fanlai-moxing';
  var JIAN_QIANGZHI = 'fanlai-peicai-qiangzhi';
  var CHAO_SHI = 45000;

  /* ============================================================
     一、配置：和 pingshen.js 读同一批键，页面上填过就用填的
     ============================================================ */
  function du(ming, mo) {
    try {
      var v = localStorage.getItem(ming);
      return (v === null || v === '') ? mo : v;
    } catch (e) { return mo; }
  }

  function peiZhi() {
    var nei = window.FANLAI_MOXING || {};
    return {
      jie: String(du(JIAN_JIEKOU, '') || nei.jiekou || 'https://api.deepseek.com').trim(),
      mx: String(du(JIAN_MOXING, '') || nei.moxing || 'deepseek-flash').trim(),
      mi: String(du(JIAN_MIYAO, '') || nei.miyao || '').trim()
    };
  }

  function youMiyao() {
    var nei = window.FANLAI_MOXING;
    if (nei && typeof nei.youMiyao === 'function') return nei.youMiyao();
    return !!du(JIAN_MIYAO, '');
  }

  function qiangZhiMoXing() {
    if (window.FANLAI_AI_QIANGZHI === 'moxing') return true;
    return du(JIAN_QIANGZHI, '') === 'moxing';
  }

  function zhuan(wen) {
    return String(wen == null ? '' : wen).replace(/[&<>"']/g, function (zi) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[zi];
    });
  }

  /* ============================================================
     二、菜库：本地规则从这儿挑，菜名用站里已有的那几道
        lei  hun 荤 / su 素 / tang 汤 / zhu 主食
        shi  大概多少分钟；guo 占哪口锅，写理由时要用
     ============================================================ */
  var CAI_KU = [
    { ming: '康康大盘鸡', lei: 'hun', la: true, hai: false, shi: 35, guo: '炒锅',
      shicai: ['鸡腿肉 1.5 斤', '土豆 2 个', '青椒 1 个', '洋葱 半个'] },
    { ming: '干煸辣椒炒肉', lei: 'hun', la: true, hai: false, shi: 12, guo: '炒锅',
      shicai: ['五花肉 8 两', '小米辣 1 把', '蒜 4 瓣'] },
    { ming: '土豆炖牛肉', lei: 'hun', la: false, hai: false, shi: 50, guo: '炖锅',
      shicai: ['牛肉 1 斤', '土豆 3 个', '洋葱 半个'] },
    { ming: '红烧排骨', lei: 'hun', la: false, hai: false, shi: 45, guo: '炒锅',
      shicai: ['排骨 2 斤', '冰糖 1 小把', '葱姜 各 1 段'] },
    { ming: '清蒸鲈鱼', lei: 'hun', la: false, hai: true, shi: 12, guo: '蒸锅',
      shicai: ['鲈鱼 1 条', '葱 2 根', '蒸鱼豉油 2 勺'] },
    { ming: '西兰花炒虾仁', lei: 'hun', la: false, hai: true, shi: 8, guo: '炒锅',
      shicai: ['虾仁 250 克', '西兰花 1 颗'] },
    { ming: '康康小炒鸡', lei: 'hun', la: true, hai: false, shi: 15, guo: '炒锅',
      shicai: ['鸡腿肉 1 斤', '青椒 2 个', '蒜 4 瓣'] },
    { ming: '孜然羊排', lei: 'hun', la: false, hai: false, shi: 25, guo: '煎锅',
      shicai: ['羊排 1.5 斤', '孜然 1 勺', '洋葱 半个'] },
    { ming: '酸菜鱼', lei: 'hun', la: true, hai: true, shi: 25, guo: '汤锅',
      shicai: ['草鱼 1 条', '酸菜 1 袋', '蒜 4 瓣'] },
    { ming: '蒜蓉空心菜', lei: 'su', la: false, hai: false, shi: 4, guo: '炒锅',
      shicai: ['空心菜 1 把', '蒜 5 瓣'] },
    { ming: '凉拌黄瓜', lei: 'su', la: false, hai: false, shi: 5, guo: '不用锅',
      shicai: ['黄瓜 2 根', '蒜 3 瓣', '香醋 1 勺'] },
    { ming: '手撕包菜', lei: 'su', la: true, hai: false, shi: 6, guo: '炒锅',
      shicai: ['包菜 半颗', '干辣椒 3 个'] },
    { ming: '香菇油菜', lei: 'su', la: false, hai: false, shi: 6, guo: '炒锅',
      shicai: ['油菜 1 把', '香菇 4 朵'] },
    { ming: '醋溜土豆丝', lei: 'su', la: false, hai: false, shi: 7, guo: '炒锅',
      shicai: ['土豆 2 个', '青椒 半个', '香醋 1 勺'] },
    { ming: '茄子豆角', lei: 'su', la: false, hai: false, shi: 12, guo: '炒锅',
      shicai: ['茄子 1 个', '豆角 半斤'] },
    { ming: '热豆腐', lei: 'su', la: false, hai: false, shi: 8, guo: '蒸锅',
      shicai: ['北豆腐 1 块', '小葱 1 根', '生抽 1 勺'] },
    { ming: '番茄炒蛋', lei: 'su', la: false, hai: false, shi: 6, guo: '炒锅',
      shicai: ['番茄 2 个', '鸡蛋 3 个'] },
    { ming: '冬瓜排骨汤', lei: 'tang', la: false, hai: false, shi: 50, guo: '汤锅',
      shicai: ['冬瓜 半块', '排骨 1 斤', '姜 3 片'] },
    { ming: '紫菜蛋花汤', lei: 'tang', la: false, hai: true, shi: 5, guo: '汤锅',
      shicai: ['紫菜 1 小把', '鸡蛋 1 个', '虾皮 1 小把'] },
    { ming: '番茄蛋汤', lei: 'tang', la: false, hai: false, shi: 6, guo: '汤锅',
      shicai: ['番茄 1 个', '鸡蛋 1 个', '小葱 1 根'] },
    { ming: '康康炸酱面', lei: 'zhu', la: false, hai: false, shi: 15, guo: '面锅',
      shicai: ['手擀面 1 斤', '黄酱 2 勺', '五花肉末 3 两'] },
    { ming: '米饭一锅', lei: 'zhu', la: false, hai: false, shi: 30, guo: '电饭煲',
      shicai: ['大米 2 杯'] }
  ];

  /* ============================================================
     三、本地规则：按人数定几道，按忌口筛，按已有食材加分
     ============================================================ */
  var LUN = 0;   /* 每配一次加一，「再配一版」才不会永远第一套 */
  var SHANG_PAN = null;   /* 上一次配出来的菜名，撞车了就再打散一次 */

  function yiYang(cai, mingLie) {
    if (!cai || !mingLie || cai.length !== mingLie.length) return false;
    for (var i = 0; i < cai.length; i++) {
      if (!cai[i] || cai[i].ming !== mingLie[i]) return false;
    }
    return true;
  }

  function guiFan(opts) {
    var o = opts || {};
    var n = parseInt(o.renshu, 10);
    if (!(n >= 1)) n = 3;
    if (n > 10) n = 10;

    var kou = o.kouwei;
    if (typeof kou === 'string') kou = kou ? kou.split(/[、,，\s]+/) : [];
    if (!Array.isArray(kou)) kou = [];
    /* 「随便」等于没有限制，别把它当忌口写进理由里 */
    kou = kou.filter(function (x) { return Boolean(x) && x !== '随便'; });

    var you = o.you;
    if (typeof you === 'string') you = you.split(/[、,，;；\s]+/);
    if (!Array.isArray(you)) you = [];
    you = you.map(function (x) { return String(x).trim(); }).filter(Boolean);

    var ji = kou.join(' ') + ' ' + String(o.jiezhi || '');
    return {
      renshu: n,
      kouwei: kou,
      you: you,
      jin: {
        la: /不吃辣|不要辣|不辣|清淡/.test(ji),
        hai: /海鲜|虾|蟹|贝|过敏/.test(ji),
        xiangcai: /香菜/.test(ji)
      }
    };
  }

  function taoShu(n) {
    if (n <= 2) return 2;
    if (n <= 4) return 3;
    return 4;
  }

  function nengYong(c, j) {
    if (j.jin.la && c.la) return false;
    if (j.jin.hai && c.hai) return false;
    if (j.jin.xiangcai && /香菜/.test(c.ming + ' ' + c.shicai.join(' '))) return false;
    return true;
  }

  /* 已有食材命中就加分：能用上一样，买菜就少一趟 */
  function yongShang(c, j) {
    var quan = c.ming + ' ' + c.shicai.join(' ');
    var ming = [];
    for (var i = 0; i < j.you.length; i++) {
      var yang = j.you[i];
      if (yang && quan.indexOf(yang) !== -1) ming.push(yang);
    }
    return ming;
  }

  function tiaoCai(j, shu) {
    var lun = LUN;
    var ke = CAI_KU.filter(function (c) { return nengYong(c, j); });

    /* 打散用轮次做扰动，别用等距平移——整体平移不改变相对次序，点了跟没点一样 */
    ke = ke.map(function (c, i) {
      var rao = ((i + 1) * 7 + lun * 11) % 13;
      return { c: c, i: i, f: yongShang(c, j).length * 4 + (c.shi >= 30 ? 1 : 0), rao: rao };
    }).sort(function (a, b) {
      if (b.f !== a.f) return b.f - a.f;
      if (a.rao !== b.rao) return a.rao - b.rao;
      return a.i - b.i;
    }).map(function (x) { return x.c; });

    var hunShu = shu <= 2 ? 1 : 2;
    var suShu = 1;
    var tangShu = shu - hunShu - suShu;

    var yong = [];
    function qu(lei, ge) {
      var chu = [];
      for (var k = 0; k < ke.length && chu.length < ge; k++) {
        var c = ke[k];
        if (c.lei !== lei) continue;
        if (yong.indexOf(c.ming) !== -1) continue;
        chu.push(c);
      }
      return chu;
    }

    yong = qu('hun', hunShu).concat(qu('su', suShu));
    if (tangShu > 0) yong = yong.concat(qu('tang', tangShu));
    /* 忌口把某一类筛空了就拿素菜 / 主食补，不能少一道 */
    if (yong.length < shu) {
      yong = yong.concat(qu('su', shu - yong.length));
    }
    if (yong.length < shu) {
      yong = yong.concat(qu('zhu', shu - yong.length));
    }
    /* 荤的先起锅：耗时的排前面，上菜顺序才顺 */
    var hun = yong.filter(function (c) { return c.lei === 'hun'; });
    var qiTa = yong.filter(function (c) { return c.lei !== 'hun'; });
    hun.sort(function (a, b) { return b.shi - a.shi; });
    return hun.concat(qiTa).slice(0, shu);
  }

  function weiHe(c, i, quan, j) {
    var ju = [];
    var yi = yongShang(c, j);

    if (c.lei === 'hun' && i === 0) {
      ju.push(j.renshu + ' 个人先落一道硬菜，「' + c.ming + '」一份能盛两盘，不用分两次炒。');
      if (c.shi >= 30) ju.push('它最费时间（' + c.shi + ' 分钟），先起锅，中间几乎不用管。');
      else ju.push('大火 ' + c.shi + ' 分钟就上，等人到齐正好是热的。');
    } else if (c.lei === 'hun') {
      ju.push('两道荤配一道素，是 ' + j.renshu + ' 人桌不容易剩的比例；这道换个口味，不至于两盘一个味。');
    } else if (c.lei === 'su') {
      ju.push('一桌全荤会腻，这道 ' + c.shi + ' 分钟起锅，' +
        (c.guo === '不用锅' ? '不占灶，切好拌上就行。' : '用小锅或炒锅的空档炒，跟主菜错开火。'));
    } else if (c.lei === 'tang') {
      ju.push('收尾一道汤，前面吃得干，正好顺一口；' + c.shi + ' 分钟，和主菜同时走不抢灶。');
    } else {
      ju.push('主食单独算，别混在菜里；' + j.renshu + ' 个人按每人一碗半下米，宁可少一点。');
    }

    if (yi.length) ju.push('你已经有' + yi.join('、') + '，这道正好用上，少买一样。');
    if (j.jin.la && !c.la) ju.push('整桌走不辣，这道靠蒜和醋提味，不靠辣椒。');
    else if (j.jin.hai) ju.push('这桌忌海鲜，选的都是河鲜以外的料。');

    return ju.join('');
  }

  function liZuo(c, i, j) {
    var hao = ['第一道', '第二道', '第三道', '第四道'][i] || ('第 ' + (i + 1) + ' 道');
    var ju;
    if (c.lei === 'hun' && c.shi >= 25) {
      ju = hao + '上。' + c.guo + '先占住（' + c.shi + ' 分钟），这段时间切别的菜、摆碗筷。';
    } else if (c.lei === 'hun') {
      ju = hao + '上。大火 ' + c.shi + ' 分钟出锅，别提前盛，凉了发柴。';
    } else if (c.lei === 'su') {
      ju = hao + '上。最后 ' + c.shi + ' 分钟起锅，摆在外圈，谁都能够到。';
    } else if (c.lei === 'tang') {
      ju = '压轴。前面菜吃到一半端上来，凉的正好换口热的。';
    } else {
      ju = hao + '上。主食放桌子一侧，谁不够自己盛。';
    }
    if (j.renshu >= 4) ju += '炒菜以外的活分出去：一个人摆碗筷，一个人盛饭。';
    return ju;
  }

  function kaiChang(j, cai) {
    var hun = cai.filter(function (c) { return c.lei === 'hun'; }).length;
    var su = cai.filter(function (c) { return c.lei === 'su'; }).length;
    var tang = cai.filter(function (c) { return c.lei === 'tang'; }).length;
    var zhu = cai.filter(function (c) { return c.lei === 'zhu'; }).length;
    var pian = j.renshu + ' 个人：' + hun + ' 荤 ' + su + ' 素' +
      (tang ? ' 一汤' : '') + (zhu ? ' 加主食' : '') + '。';
    var man = cai[0];
    return pian + (man ? '「' + man.ming + '」先起，其余按顺序走，不用来回洗锅。' : '');
  }

  function zongTiShi(j, cai, zhuo) {
    var rou = Math.max(0.5, Math.round(j.renshu * 0.4 * 10) / 10);
    var su = Math.max(1, Math.round(j.renshu * 0.25));
    var ju = [j.renshu + ' 个人买 ' + rou + ' 斤荤、' + su + ' 把素差不多，宁少不多，不够再补比剩下强。'];

    if (j.kouwei.length) ju.push('桌卡上把「' + j.kouwei.join('、') + '」写清楚，别等上菜才说。');
    if (j.you.length) ju.push('你已有的 ' + j.you.join('、') + ' 记在「已有食材」里，谁买谁先垫，吃完当场 AA。');

    var z = zhuo && zhuo.length ? zhuo[0] : null;
    if (z) {
      var dai = '';
      for (var i = 0; i < z.needs.length; i++) {
        if (z.needs[i].taken) { dai = z.needs[i].label; break; }
      }
      if (dai) {
        ju.push('附近' + String(z.place).split(/[\s·|]+/)[0] + '那桌已经有人带了' + dai +
          '，要搭伙就写进已有食材，省一趟。');
      }
    }
    var zuiHao = cai[0];
    if (zuiHao) ju.push('先做「' + zuiHao.ming + '」，' + zuiHao.shi + ' 分钟起，其余趁这段时间备料。');
    return ju.join('');
  }

  function benDiCai(j, zhuo) {
    var shu = taoShu(j.renshu);
    var cai = tiaoCai(j, shu);
    /* 「再配一版」得真换一套：撞上一模一样的，再打散一次，最多试三次 */
    for (var shi = 0; shi < 2 && SHANG_PAN && yiYang(cai, SHANG_PAN); shi++) {
      LUN = (LUN + 1) % 97;
      cai = tiaoCai(j, shu);
    }
    SHANG_PAN = cai.map(function (c) { return c.ming; });
    LUN = (LUN + 1) % 97;

    var chu = cai.map(function (c, i) {
      return {
        ming: c.ming,
        lei: c.lei,
        weihe: weiHe(c, i, cai, j),
        shicai: c.shicai.slice(),
        lizuo: liZuo(c, i, j)
      };
    });

    return {
      tou: kaiChang(j, cai),
      cai: chu,
      tishi: zongTiShi(j, cai, zhuo),
      yuan: 'bendi'
    };
  }

  /* ============================================================
     四、模型这条：OpenAI 兼容接口，写法照 pingshen.js
     ============================================================ */
  function wenTi(j, shu) {
    var ji = j.kouwei.slice();
    if (j.jin.la) ji.push('不吃辣');
    if (j.jin.hai) ji.push('忌口海鲜');
    if (j.jin.xiangcai) ji.push('忌口香菜');
    return '我在给一桌人配菜，帮我定这几道。\n\n' +
      '人数：' + j.renshu + '\n' +
      '口味 / 忌口：' + (ji.join('、') || '没有特别要求') + '\n' +
      '已有食材：' + (j.you.join('、') || '还没买') + '\n' +
      '要几道：' + shu + ' 道，荤素搭开' + '\n\n' +
      '要求：\n' +
      '1. 每道的 weihe 要写清为什么配它：为什么是这个人数、占哪口锅、怎么避开忌口、用上了哪样已有食材。' +
      '写具体的事，不要「很好吃」「营养丰富」这种空话。\n' +
      '2. shicai 写主料带用量，2 到 4 条。\n' +
      '3. lizuo 写这一桌怎么摆：第几道上、占灶台哪一边、谁做什么。\n' +
      '4. tishi 一句话收尾：买菜量、忌口提醒、上菜顺序。\n\n' +
      '只输出一个 JSON 对象，字段名照下面写，全部中文：\n' +
      '{\n' +
      '  "tou": "一句话开场，带人数和荤素比例",\n' +
      '  "cai": [\n' +
      '    {"ming": "菜名", "weihe": "为什么配它", "shicai": ["主料 用量"], "lizuo": "一桌怎么摆"}\n' +
      '  ],\n' +
      '  "tishi": "一句总提示"\n' +
      '}';
  }

  function jieXi(wen) {
    var w = String(wen || '').trim();
    w = w.replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
    var qi = w.indexOf('{');
    var mo = w.lastIndexOf('}');
    if (qi === -1 || mo === -1) return null;
    try { return JSON.parse(w.slice(qi, mo + 1)); } catch (e) { return null; }
  }

  function ziFuChuan(x) { return String(x == null ? '' : x).trim(); }

  function ziFuChuanZu(x) {
    if (Array.isArray(x)) return x.map(ziFuChuan).filter(Boolean);
    if (x == null) return [];
    var yi = ziFuChuan(x);
    return yi ? [yi] : [];
  }

  /* 合不合格式，就看这四样：开场、菜名、为什么配、怎么摆。缺一样就抛错，
     页面那边会报一句人话 + 退回本地规则。 */
  function heFa(jie) {
    if (!jie || typeof jie !== 'object') return null;
    var lie = Array.isArray(jie.cai) ? jie.cai : null;
    if (!lie || !lie.length) return null;

    var chu = [];
    for (var i = 0; i < lie.length; i++) {
      var x = lie[i] || {};
      var ming = ziFuChuan(x.ming);
      var wei = ziFuChuan(x.weihe);
      var li = ziFuChuan(x.lizuo);
      var shi = ziFuChuanZu(x.shicai);
      if (!ming || !wei || !li || !shi.length) return null;
      chu.push({ ming: ming, weihe: wei, shicai: shi, lizuo: li });
    }
    if (chu.length < 2) return null;
    return {
      tou: ziFuChuan(jie.tou),
      cai: chu,
      tishi: ziFuChuan(jie.tishi),
      yuan: 'moxing'
    };
  }

  function jiekouDiZhi(jie) {
    var di = String(jie || '').trim().replace(/\/+$/, '');
    if (!di) return '';
    if (!/\/v1$/.test(di) && di.indexOf('/v1/') === -1 && !/\/chat\/completions$/.test(di)) di += '/v1';
    return /\/chat\/completions$/.test(di) ? di : di + '/chat/completions';
  }

  function jiaoMoXing(j, pz) {
    var wang = jiekouDiZhi(pz.jie);
    if (!wang) {
      var e = new Error('没配接口地址');
      e.zhonglei = 'peizhi';
      return Promise.reject(e);
    }

    var kong = window.AbortController ? new AbortController() : null;
    var jiShi = kong ? setTimeout(function () { kong.abort(); }, CHAO_SHI) : null;

    return window.fetch(wang, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + pz.mi
      },
      signal: kong ? kong.signal : undefined,
      body: JSON.stringify({
        model: pz.mx,
        temperature: 0.6,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content: '你是帮人配家常菜的搭档。按人数和忌口配菜，理由写具体：锅、火候、买菜量、谁做什么。只输出 JSON。'
          },
          { role: 'user', content: wenTi(j, taoShu(j.renshu)) }
        ]
      })
    }).then(function (r) {
      if (!r.ok) {
        return r.text().then(function (t) {
          var e = new Error(r.status + ' ' + String(t).slice(0, 120));
          e.zhonglei = 'http';
          e.zhuangtai = r.status;
          throw e;
        });
      }
      return r.json();
    }).then(function (d) {
      var w = d && d.choices && d.choices[0] && d.choices[0].message && d.choices[0].message.content;
      if (!w) {
        var e = new Error('返回里没有内容');
        e.zhonglei = 'geshi';
        throw e;
      }
      return w;
    }).then(function (w) {
      var jie = heFa(jieXi(w));
      if (!jie) {
        var e = new Error('返回的 JSON 不合格式');
        e.zhonglei = 'geshi';
        throw e;
      }
      jie.moxing = pz.mx;
      return jie;
    }).then(function (r) {
      if (jiShi) clearTimeout(jiShi);
      return r;
    }, function (e) {
      if (jiShi) clearTimeout(jiShi);
      throw e;
    });
  }

  /* ============================================================
     五、对外接口
     ============================================================ */
  var zhuoHuanCun = null;
  function duZhuo() {
    if (zhuoHuanCun) return zhuoHuanCun;
    /* 双击打开时 file:// 会拦掉读 json 的 fetch，所以优先用内联的那份 */
    var yuan = window.TAHUO_ZHUO
      ? Promise.resolve(window.TAHUO_ZHUO)
      : window.fetch('data/tahuo.json', { cache: 'no-cache' })
          .then(function (r) { return r.ok ? r.json() : null; });
    zhuoHuanCun = yuan
      .then(function (s) {
        var lie = (s && s.zhuo) || [];
        var kong = lie.filter(function (t) {
          return Number(t.seats && t.seats.now) < Number(t.seats && t.seats.max);
        });
        return kong.length ? kong : lie;
      })
      .catch(function () { return null; });
    return zhuoHuanCun;
  }

  function peicai(opts) {
    var j = guiFan(opts);
    var pz = peiZhi();
    var yaoMoXing = pz.mi ? true : qiangZhiMoXing();

    if (!yaoMoXing) {
      return duZhuo().then(function (zhuo) {
        return benDiCai(j, zhuo);
      });
    }

    return jiaoMoXing(j, pz).catch(function (e) {
      /* 模型没接上，模块这边也留一版本地结果挂在错误上，页面想直接用也行 */
      e.bendi = benDiCai(j, null);
      throw e;
    });
  }

  /* 页面失败时直接拿这一版，不用再等一次网络 */
  function benDi(opts) {
    var j = guiFan(opts);
    return duZhuo().then(function (zhuo) { return benDiCai(j, zhuo); });
  }

  window.FANLAI_AI = {
    peicai: peicai,
    benDi: benDi,
    youMiyao: youMiyao,
    moxingMing: function () { return peiZhi().mx; },
    taoShu: function (n) { return taoShu(guiFan({ renshu: n, kouwei: [], you: [] }).renshu); }
  };

  /* ============================================================
     六、页面这一块（只在 market.html 里有 #aipeicai-biao 时生效）
     ============================================================ */
  var SEQ = 0;

  function yiJian(id) { return document.getElementById(id); }

  function shui(ms) {
    return new Promise(function (jie) { setTimeout(jie, ms); });
  }

  function quXuan() {
    var ren = yiJian('aipeicai-ren');
    var n = ren ? parseInt(ren.value, 10) : 3;
    if (!(n >= 1)) n = 3;
    if (n > 10) n = 10;
    /* 夹完的数要写回输入框。否则框里还显示 99，实际按 10 算、配 4 道菜，
       用户看到的数和真正用的数对不上，会以为系统认了 99 人。 */
    if (ren && String(n) !== ren.value) ren.value = n;

    var kou = [];
    var gou = document.querySelectorAll('#aipeicai-biao input[name="kouwei"]:checked');
    for (var i = 0; i < gou.length; i++) kou.push(gou[i].value);

    var youKuang = yiJian('aipeicai-you');
    var you = youKuang && youKuang.value.trim() ?
      youKuang.value.trim().split(/[、,，;；\s]+/).filter(Boolean) : [];

    return { renshu: n, kouwei: kou, you: you, jiezhi: kou.join('、') };
  }

  function guJia() {
    var hang = '';
    for (var i = 0; i < 3; i++) hang += '<div class="dx-gujia aipeicai-gujia-hang"></div>';
    return '<div class="aipeicai-gujia" aria-hidden="true">' + hang + '</div>' +
      '<p class="aipeicai-deng" role="status">正在配：人数、忌口、已有食材都算进去了。骨架先摆着，别急着刷新。</p>';
  }

  function anNiu(moshi) {
    var an = yiJian('aipeicai-qu');
    var zt = yiJian('aipeicai-zt');
    if (!an) return;
    if (moshi === 'mang') {
      an.textContent = '正在配…';
      an.classList.add('dx-shengcheng');
      an.setAttribute('aria-busy', 'true');
      an.disabled = true;
      if (zt) zt.textContent = '正在配这一桌，几秒到十几秒。';
    } else {
      an.textContent = '配一桌';
      an.classList.remove('dx-shengcheng');
      an.removeAttribute('aria-busy');
      an.disabled = false;
    }
  }

  function yiJuHua(e) {
    var yuan = String((e && e.message) || e || '');
    var lei = e && e.zhonglei;
    if (lei === 'geshi' || /不合格式|没有内容/.test(yuan)) return '模型回的内容不是要的格式，没法直接用。';
    if (/abort/i.test(yuan)) return '等了 45 秒没回话，先不等了。';
    if (e && e.zhuangtai === 401) return '接口说密钥不对（401）。去「我的 → 个人设置」换一条再试。';
    if (e && e.zhuangtai === 403) return '接口说这个密钥没权限（403）。';
    if (e && e.zhuangtai === 429) return '接口说请求太密了（429），过一会儿再点。';
    if (/Failed to fetch|NetworkError|load failed|ERR_|fetch/i.test(yuan)) return '请求没发出去，多半是断网或者接口被浏览器拦了。';
    if (lei === 'peizhi') return '接口地址是空的，先在设置里填一个。';
    return '模型这次没接上：' + yuan.slice(0, 80);
  }

  function huaJieguo(r, cuoWen) {
    var kuang = yiJian('aipeicai-jieguo');
    if (!kuang) return;

    var moXing = r.yuan === 'moxing';
    var jiao = moXing ? ('模型配的 · ' + (r.moxing || '模型')) : '本地规则配的 · 演示';

    var html = '';
    if (cuoWen) {
      html += '<div class="aipeicai-cuo dx-yao" role="alert">' +
        '<p>' + zhuan(cuoWen) + '</p>' +
        '<button class="anniu dx-ya" type="button" data-ai-chongshi>重试</button></div>' +
        '<p class="aipeicai-bei">这一版是本地规则配的，先照着买；模型接上了再点「重试」。</p>';
    }

    html += '<div class="aipeicai-tou">' +
      '<span class="aipeicai-jiao' + (moXing ? ' mo' : '') + '">' + zhuan(jiao) + '</span>' +
      (r.tou ? '<p class="aipeicai-kaitou">' + zhuan(r.tou) + '</p>' : '') +
      '</div>';

    html += '<div class="aipeicai-kas dx-cuokai">';
    for (var i = 0; i < r.cai.length; i++) {
      var c = r.cai[i];
      html += '<article class="aipeicai-ka dx-chuxian dx-ya-ka" style="--dx-yan:' + (i * 90) + 'ms">' +
        '<h3 class="aipeicai-ka-ti">' + zhuan(c.ming) + '</h3>' +
        '<p class="aipeicai-ka-wei"><b>为什么配它</b>' + zhuan(c.weihe) + '</p>' +
        '<p class="aipeicai-ka-cai"><b>主料</b>' + c.shicai.map(zhuan).join(' · ') + '</p>' +
        '<p class="aipeicai-ka-bai"><b>一桌怎么摆</b>' + zhuan(c.lizuo) + '</p>' +
        '</article>';
    }
    html += '</div>';

    html += '<div class="aipeicai-wei">' +
      (r.tishi ? '<p class="aipeicai-zhishi">' + zhuan(r.tishi) + '</p>' : '') +
      '<button class="anniu zhu dx-ya" type="button" id="aipeicai-zai">再配一版</button>' +
      '</div>';

    kuang.innerHTML = html;

    /* 逐张淡入：下一帧再给 .dx-dao，才有过程 */
    var kas = kuang.querySelectorAll('.aipeicai-ka');
    window.requestAnimationFrame(function () {
      for (var k = 0; k < kas.length; k++) kas[k].classList.add('dx-dao');
    });

    var zai = yiJian('aipeicai-zai');
    if (zai) zai.addEventListener('click', function () { kaiShi(); });
    var chong = kuang.querySelector('[data-ai-chongshi]');
    if (chong) chong.addEventListener('click', function () { kaiShi(); });
  }

  function kaiShi() {
    var kuang = yiJian('aipeicai-jieguo');
    if (!kuang) return;

    var xu = ++SEQ;
    var kai = Date.now();
    var j = quXuan();

    anNiu('mang');
    kuang.innerHTML = guJia();

    var zt = yiJian('aipeicai-zt');
    if (zt && (j.you.length || j.kouwei.length)) {
      zt.textContent = '按 ' + j.renshu + ' 人' +
        (j.kouwei.length ? '、' + j.kouwei.join('、') : '') +
        (j.you.length ? '、先用手上的 ' + j.you.join('、') : '') + ' 来配。';
    }

    /* 骨架至少留 700 毫秒：本地规则是瞬间算完的，不给骨架就只剩闪一下 */
    Promise.resolve().then(function () {
      return window.FANLAI_AI.peicai(j);
    }).then(function (r) {
      if (xu !== SEQ) return null;
      return shui(Math.max(0, 700 - (Date.now() - kai))).then(function () { return r; });
    }).then(function (r) {
      if (!r || xu !== SEQ) return;
      anNiu('hao');
      huaJieguo(r, '');
      if (zt) {
        zt.textContent = '配了 ' + r.cai.length + ' 道 · ' +
          (r.yuan === 'moxing' ? '模型' : '本地规则') + '，理由在卡片里。';
      }
      if (window.FANLAI_DX && FANLAI_DX.tishi) {
        FANLAI_DX.tishi('配好了 ' + r.cai.length + ' 道 · ' + (r.yuan === 'moxing' ? '模型给的' : '本地规则给的'));
      }
    }).catch(function (e) {
      if (xu !== SEQ) return;
      var hua = yiJuHua(e);
      var ben = (e && e.bendi) ? Promise.resolve(e.bendi) : window.FANLAI_AI.benDi(j);
      return Promise.resolve(ben).then(function (r) {
        if (xu !== SEQ) return;
        anNiu('hao');
        huaJieguo(r, '这一版没接上模型：' + hua + ' 下面这版是本地规则配的，先照着买。');
        if (zt) zt.textContent = '模型没接上，退回本地规则；点「重试」再来一次。';
      });
    });
  }

  /* 桌卡是 js/table-card.js 异步渲染的，渲染完再补 .dx-chuxian 和 .dx-ya */
  function jiaDongZuo() {
    var dian = document.querySelectorAll(
      '#dw-banjing button, #paixu button, #shaixuan button, #kaitai-biao button[type="submit"], ' +
      '.tahuo-danru .anniu, .tahuo-ka-wei .anniu, .tahuo-renling, .tahuo-chexiao'
    );
    for (var i = 0; i < dian.length; i++) {
      if (!dian[i].classList.contains('dx-ya')) dian[i].classList.add('dx-ya');
    }
  }

  function kanZhuoKa() {
    var he = yiJian('tahuo-liebiao');
    if (!he || !window.MutationObserver) return;

    var ji = null;
    function bu() {
      ji = null;
      var kas = he.querySelectorAll('.tahuo-ka');
      if (!kas.length) return;
      if (!he.classList.contains('dx-cuokai')) he.classList.add('dx-cuokai');
      for (var i = 0; i < kas.length; i++) {
        if (kas[i].getAttribute('data-dx-bu') === '1') continue;
        kas[i].setAttribute('data-dx-bu', '1');
        kas[i].classList.add('dx-chuxian');
        kas[i].style.setProperty('--dx-yan', (i * 40) + 'ms');
      }
      /* 补调一次：新加进来的卡要重新进观察队列 */
      if (window.FANLAI_DX && FANLAI_DX.chuxian) FANLAI_DX.chuxian();
      jiaDongZuo();
    }

    var kan = new MutationObserver(function () {
      if (ji) clearTimeout(ji);
      ji = setTimeout(bu, 40);
    });
    kan.observe(he, { childList: true });
    bu();
  }

  function bang() {
    var biao = yiJian('aipeicai-biao');
    if (!biao) return;

    var kuang = yiJian('aipeicai-jieguo');
    if (kuang && !kuang.innerHTML.trim()) {
      kuang.innerHTML = '<p class="aipeicai-kong">还没配过。点上面的「配一桌」，先看骨架，再出一道一道的菜。</p>';
    }

    biao.addEventListener('submit', function (e) {
      e.preventDefault();
      kaiShi();
    });

    /* 选了「随便」就把别的取消，反过来也一样 */
    var gou = biao.querySelectorAll('input[name="kouwei"]');
    for (var i = 0; i < gou.length; i++) {
      gou[i].addEventListener('change', function () {
        if (!this.checked) return;
        if (this.value === '随便') {
          for (var k = 0; k < gou.length; k++) if (gou[k] !== this) gou[k].checked = false;
        } else {
          for (var m = 0; m < gou.length; m++) if (gou[m].value === '随便') gou[m].checked = false;
        }
      });
    }

    jiaDongZuo();
    kanZhuoKa();
    duZhuo();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bang);
  } else {
    bang();
  }
})();
