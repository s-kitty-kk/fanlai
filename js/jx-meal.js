/*
 * 菜品档案页的「找菜台」：打字、首字母、菜系、耗时四个条件叠着筛
 * 数据来源：
 *   1) 菜名/编号照 js/app.js 里的 caipinBiao 抄了一份（app.js 没把它们挂到 window 上）
 *   2) 菜系、耗时、拼音是这一页补的检索字段；耗时按 caipu.js 里每道菜的步骤估的分钟数
 *   3) 「今天先做这道」的一句话文案读 window.caipuKu（js/caipu.js 的全局变量），不改它
 * 只负责筛和画，不动 js/app.js 的原生网格（那一块用 CSS 收起来了）
 */
(function () {
  'use strict';

  /* ---------- 28 道菜的检索表 ----------
     h 编号 / m 菜名 / k 菜系 / f 估的分钟数 / p 拼音（逐字一节，首字母串就是每节首字母连起来） */
  var CAI = [
    { h: 'hotpot', m: '麻辣香锅自留款', k: '川菜', f: 25, p: 'ma la xiang guo zi liu kuan' },
    { h: 'lazy-stew', m: '单人懒蛋烩面', k: '豫菜', f: 20, p: 'dan ren lan dan hui mian', b: '第 1 张实拍' },
    { h: 'big-chicken', m: '2-3人餐：康康大盘鸡（可吃米可下面）+空心菜+绿豆芽+西瓜', k: '西北', f: 50, p: 'da pan ji kong xin cai lv dou ya xi gua' },
    { h: 'new-year-family', m: '合家欢乐年夜饭-老少皆宜大快朵颐', k: '家常', f: 90, p: 'he jia huan le nian ye fan lao shao jie yi' },
    { h: 'lazy-soup', m: '单人懒蛋汤面条', k: '豫菜', f: 15, p: 'dan ren lan dan tang mian tiao' },
    { h: 'personal', m: '个人小食：汤面条+辣椒炒肉', k: '湘菜', f: 30, p: 'ge ren xiao shi tang mian tiao la jiao chao rou' },
    { h: 'two', m: '双人成行：空心菜，土豆香菇，康康小炒鸡', k: '湘菜', f: 35, p: 'shuang ren cheng xing kong xin cai tu dou xiang gu xiao chao ji' },
    { h: 'new-year-kids', m: '年夜饭小孩版', k: '家常', f: 40, p: 'nian ye fan xiao hai ban' },
    { h: 'new-year-together', m: '年夜饭四世同堂版', k: '家常', f: 100, p: 'nian ye fan si shi tong tang ban' },
    { h: 'steamed', m: '宇宙无敌好吃蒸面条：比外面卖的好吃', k: '豫菜', f: 45, p: 'zheng mian tiao bi wai mian mai de hao chi' },
    { h: 'marinated-fish', m: '超绝酸菜鱼', k: '川菜', f: 35, p: 'suan cai yu' },
    { h: 'four-plates', m: '四菜无汤：茄子豆角+秋葵+黄豆芽豆腐+康康小炒鸡', k: '湘菜', f: 40, p: 'si cai wu tang qie zi dou jiao qiu kui huang dou ya dou fu xiao chao ji' },
    { h: 'dinner', m: 'Dinner套餐：秋葵，热豆腐，空心菜，土豆', k: '家常', f: 30, p: 'dinner tao can qiu kui re dou fu kong xin cai tu dou' },
    { h: 'hungry', m: '不让减肥餐', k: '家常', f: 30, p: 'bu rang jian fei can' },
    { h: 'flatbread', m: '不饿套餐：主要就吃小油馍', k: '豫菜', f: 10, p: 'xiao you mo zhu yao jiu chi' },
    { h: 'steak', m: '四人吃不饱系列：牛排+火鸡面', k: '西式', f: 30, p: 'si ren chi bu bao niu pai huo ji mian' },
    { h: 'starch-noodles', m: '巨好吃的粉浆面条', k: '豫菜', f: 25, p: 'fen jiang mian tiao ju hao chi' },
    { h: 'duck', m: '干锅鸭没干+面', k: '川菜', f: 55, p: 'gan guo ya mian' },
    { h: 'chef-table', m: '康康匠心之餐：西兰花虾仁+干煸辣椒再干煸肉+空心菜+清蒸鲈鱼+apple', k: '粤菜', f: 60, p: 'xi lan hua xia ren gan bian la jiao kong xin cai qing zheng lu yu' },
    { h: 'secret', m: '康康秘制烩面-出锅了', k: '豫菜', f: 25, p: 'hui mian mi zhi' },
    { h: 'oysters', m: '清蒸生蚝：我调的料巨好吃', k: '粤菜', f: 20, p: 'qing zheng sheng hao' },
    { h: 'perch', m: '清蒸鲈鱼，云南菌子，空心菜，南瓜，茄子，热豆腐', k: '粤菜', f: 45, p: 'qing zheng lu yu yun nan jun zi kong xin cai nan gua qie zi re dou fu' },
    { h: 'sauce-mild', m: '独家配方之康康版炸酱面（不辣）', k: '京味', f: 25, p: 'zha jiang mian bu la' },
    { h: 'sauce-hot', m: '独家配方之康康版炸酱面（辣）', k: '京味', f: 25, p: 'zha jiang mian la' },
    { h: 'lamb', m: '羊排，生菜，辣椒炒肉', k: '西北', f: 40, p: 'yang pai sheng cai la jiao chao rou' },
    { h: 'noodles-soup', m: '超级无敌爆炸好吃的蒸面条+爱之丸子汤', k: '豫菜', f: 50, p: 'zheng mian tiao wan zi tang' },
    { h: 'fish-noodles', m: '酸菜鱼+烩面（买的酸菜鱼料包）', k: '川菜', f: 30, p: 'suan cai yu hui mian liao bao' },
    { h: 'lazy-again', m: '单人懒蛋烩面', k: '豫菜', f: 15, p: 'dan ren lan dan hui mian', b: '第 2 张实拍' }
  ];

  /* 菜系拼音，方便直接敲 chuan / yue 也能筛 */
  var K_PIN = {
    '川菜': 'chuan cai', '湘菜': 'xiang cai', '粤菜': 'yue cai', '豫菜': 'yu cai',
    '家常': 'jia chang', '西北': 'xi bei', '京味': 'jing wei', '西式': 'xi shi'
  };

  /* ---------- 汉字 → 拼音首字母 ----------
     只收这 28 道菜的首字和厨房里常见的字；表里没有的归到 # */
  var SHOU = {
    '麻': 'M', '单': 'D', '合': 'H', '个': 'G', '双': 'S', '年': 'N', '宇': 'Y', '超': 'C',
    '四': 'S', '不': 'B', '巨': 'J', '干': 'G', '康': 'K', '清': 'Q', '独': 'D', '羊': 'Y',
    '酸': 'S', '西': 'X', '红': 'H', '炒': 'C', '鸡': 'J', '蛋': 'D', '肉': 'R', '鱼': 'Y',
    '面': 'M', '饭': 'F', '汤': 'T', '米': 'M', '豆': 'D', '茄': 'Q', '蒜': 'S', '辣': 'L',
    '香': 'X', '蒸': 'Z', '煮': 'Z', '炖': 'D', '煎': 'J', '烤': 'K', '饼': 'B', '包': 'B',
    '饺': 'J', '粥': 'Z', '菜': 'C', '青': 'Q', '白': 'B', '黄': 'H', '黑': 'H', '土': 'T',
    '葱': 'C', '姜': 'J', '花': 'H', '生': 'S', '蚝': 'H', '椒': 'J', '藕': 'O', '冬': 'D',
    '瓜': 'G', '菇': 'G', '笋': 'S', '海': 'H', '粉': 'F', '条': 'T', '丝': 'S', '丁': 'D',
    '丸': 'W', '排': 'P', '骨': 'G', '牛': 'N', '猪': 'Z', '鸭': 'Y', '鹅': 'E', '虾': 'X',
    '蟹': 'X', '贝': 'B', '参': 'S', '翅': 'C', '腿': 'T', '皮': 'P', '冻': 'D', '糕': 'G',
    '糖': 'T', '蜜': 'M', '枣': 'Z', '桂': 'G', '莲': 'L', '银': 'Y', '耳': 'E', '木': 'M'
  };

  /* 耗时三档 */
  var SHI = [
    { zhi: '15', ming: '15 分钟' },
    { zhi: '30', ming: '半小时' },
    { zhi: '60', ming: '一小时以上' }
  ];

  /* 饭桌/面食：照 js/app.js 的 changjingFen 与 mianshiHao 抄一份，
     ?type=danren / mianshi 这类老链接带过来时按它落一次地，不另加芯片 */
  var CHANG_LIE = {
    danren: ['lazy-stew', 'lazy-soup', 'personal', 'lazy-again'],
    dahuo: ['big-chicken', 'two', 'steak'],
    nianyefan: ['new-year-family', 'new-year-kids', 'new-year-together'],
    mianshi: ['lazy-stew', 'lazy-soup', 'personal', 'big-chicken', 'steamed', 'steak', 'starch-noodles',
      'duck', 'flatbread', 'secret', 'sauce-mild', 'sauce-hot', 'noodles-soup', 'fish-noodles', 'lazy-again']
  };
  var CHANG_MING = { danren: '一个人', dahuo: '搭伙吃', nianyefan: '团圆饭', mianshi: '面食' };

  var QUAN = CAI.length;
  var ZT = { ci: '', zi: '', cai: '', shi: '', chang: '' };   // 当前条件
  var dangQian = '';                               // 今天先做这道：眼下这张卡的编号

  function $(s, g) { return (g || document).querySelector(s); }
  function $$(s, g) { return Array.prototype.slice.call((g || document).querySelectorAll(s)); }
  function zhuanYi(w) {
    return ('' + w).replace(/[&<>"']/g, function (f) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[f];
    });
  }

  /* ---------- 拼音与首字母 ---------- */
  function quanPin(c) { return c.p.replace(/ /g, ''); }
  function shouPin(c) {
    return c.p.split(' ').map(function (t) { return t.charAt(0); }).join('');
  }
  function shouZi(c) {
    var c0 = c.m.charAt(0);
    if (/[a-zA-Z]/.test(c0)) return c0.toUpperCase();
    if (/[0-9]/.test(c0)) return '#';
    return SHOU[c0] || '#';
  }

  /* ---------- 搜索：菜名、全拼、首字母、菜系都算命中 ---------- */
  function mingZhong(c, q) {
    if (!q) return true;
    if (c.m.toLowerCase().indexOf(q) !== -1) return true;
    if (quanPin(c).indexOf(q) !== -1) return true;
    if (shouPin(c).indexOf(q) !== -1) return true;
    if (c.k.indexOf(q) !== -1) return true;
    if ((K_PIN[c.k] || '').replace(/ /g, '').indexOf(q) !== -1) return true;
    return false;
  }

  function zaiShiDuan(f, duan) {
    if (!duan) return true;
    if (duan === '15') return f <= 15;
    if (duan === '30') return f > 15 && f <= 30;
    return f > 30;
  }

  function guolv() {
    return CAI.filter(function (c) {
      if (ZT.cai && c.k !== ZT.cai) return false;
      if (!zaiShiDuan(c.f, ZT.shi)) return false;
      if (ZT.chang && (CHANG_LIE[ZT.chang] || []).indexOf(c.h) === -1) return false;
      if (ZT.zi && shouZi(c) !== ZT.zi) return false;
      return mingZhong(c, ZT.ci);
    });
  }

  /* ---------- 建芯片（交给 jiaohu.js 的 .jx-xuanpian 底座点选） ---------- */
  function jianXuanpianSuan() {
    var kuang = $('#jx-caixi');
    if (!kuang) return;
    var ji = {}, shun = [];
    CAI.forEach(function (c) {
      if (ji[c.k] === undefined) { ji[c.k] = 0; shun.push(c.k); }
      ji[c.k]++;
    });
    kuang.innerHTML = shun.map(function (k) {
      return '<button class="jx-xuanpian" type="button" data-jx="' + zhuanYi(k) + '" aria-pressed="false">' +
        zhuanYi(k) + ' <small>' + ji[k] + ' 道</small></button>';
    }).join('');
  }

  function jianShiXuanpian() {
    var kuang = $('#jx-shichang');
    if (!kuang) return;
    kuang.innerHTML = SHI.map(function (d) {
      var n = CAI.filter(function (c) { return zaiShiDuan(c.f, d.zhi); }).length;
      return '<button class="jx-xuanpian" type="button" data-jx="' + d.zhi + '" aria-pressed="false">' +
        d.ming + ' <small>' + n + ' 道</small></button>';
    }).join('');
  }

  /* ---------- 建首字母条：只放有菜的字母 ---------- */
  function jianZiMu() {
    var kuang = $('#jx-zimu');
    if (!kuang) return;
    var ji = {};
    CAI.forEach(function (c) { var z = shouZi(c); ji[z] = (ji[z] || 0) + 1; });
    var ziMu = Object.keys(ji).filter(function (z) { return z !== '#'; }).sort();
    if (ji['#']) ziMu.push('#');
    kuang.innerHTML = ziMu.map(function (z) {
      return '<button class="jx-zimu-an" type="button" data-zi="' + z + '" aria-pressed="false"' +
        ' title="' + z + ' 开头的菜有 ' + ji[z] + ' 道">' + z + '</button>';
    }).join('');
  }

  /* ---------- 画菜卡 ---------- */
  function kaHtml(c) {
    return '<a class="jx-ka" href="detail.html?hao=' + encodeURIComponent(c.h) + '">' +
      '<span class="caipintukuang"><img class="caipintu" src="img/' + zhuanYi(c.h) + '-small.webp" alt="" loading="lazy"></span>' +
      '<span class="jx-ka-wen"><b class="jx-ka-ming">' + zhuanYi(c.m) + (c.b ? '（' + c.b + '）' : '') + '</b>' +
      '<span class="jx-ka-biao"><em>' + zhuanYi(c.k) + '</em><em>' + c.f + ' 分钟</em></span></span></a>';
  }

  /* ---------- 今天先做这道 ---------- */
  function zhaoShuo(c) {
    var ku = window.caipuKu || [];
    for (var i = 0; i < ku.length; i++) {
      if (ku[i].bianhao === c.h) {
        return { hua: ku[i].huashu || '', liang: ku[i].fenliang || '' };
      }
    }
    return { hua: '', liang: '' };
  }

  function huaJinTian(cai, huan) {
    var he = $('#jx-jintian');
    if (!he) return;
    if (!cai.length) { he.hidden = true; return; }
    he.hidden = false;
    var c = cai[Math.floor(Math.random() * cai.length)];
    var n = 0;
    while (cai.length > 1 && c.h === dangQian && n < 20) {
      c = cai[Math.floor(Math.random() * cai.length)];
      n++;
    }
    dangQian = c.h;
    var s = zhaoShuo(c);
    var kuai = he.querySelector('.jx-jintian-ka');
    kuai.innerHTML =
      '<a class="jx-jintian-tu" href="detail.html?hao=' + encodeURIComponent(c.h) + '">' +
      '<img src="img/' + zhuanYi(c.h) + '.webp" alt="' + zhuanYi(c.m) + '"></a>' +
      '<div class="jx-jintian-wen">' +
      '<p class="jx-jintian-biao">今天先做这道 · 从筛出来的 ' + cai.length + ' 道里挑</p>' +
      '<h3><a href="detail.html?hao=' + encodeURIComponent(c.h) + '">' + zhuanYi(c.m) + '</a></h3>' +
      (s.hua ? '<p class="jx-jintian-shuo">' + zhuanYi(s.hua) + '</p>' : '') +
      '<p class="jx-jintian-meta"><em>' + zhuanYi(c.k) + '</em><em>' + c.f + ' 分钟</em>' +
      (s.liang ? '<em>' + zhuanYi(s.liang) + '</em>' : '') + '</p>' +
      '<div class="jx-jintian-cao"><button class="anniu jx-huan" id="jx-huan" type="button">再换一道</button>' +
      '<a class="jx-jintian-lian" href="detail.html?hao=' + encodeURIComponent(c.h) + '">看这道怎么做 →</a></div>' +
      '</div>';
    if (huan) {
      kuai.classList.remove('jx-dan');
      void kuai.offsetWidth;
      kuai.classList.add('jx-dan');
    }
  }

  /* ---------- 总刷新 ---------- */
  function shua(huan) {
    var cai = guolv();
    var shu = $('#jx-jishu');
    if (shu) shu.textContent = '找到 ' + cai.length + ' 道 / 共 ' + QUAN + ' 道';

    var tiao = [];
    if (ZT.cai) tiao.push('菜系 ' + ZT.cai);
    if (ZT.chang) tiao.push('饭桌 ' + (CHANG_MING[ZT.chang] || ZT.chang));
    if (ZT.shi) {
      var d = SHI.filter(function (x) { return x.zhi === ZT.shi; })[0];
      if (d) tiao.push('耗时 ' + d.ming);
    }
    if (ZT.zi) tiao.push('首字母 ' + ZT.zi);
    if (ZT.ci) tiao.push('关键词「' + ZT.ci + '」');
    var fu = $('#jx-tiaojian');
    if (fu) {
      fu.textContent = tiao.length ? '正在叠：' + tiao.join(' · ') : '四个条件都空着，28 道全在下面。';
    }

    var qing = $('#jx-qingkong');
    if (qing) qing.disabled = !tiao.length;

    var lie = $('#jx-liebiao');
    if (lie) lie.innerHTML = cai.map(kaHtml).join('');

    var kong = $('#jx-kong');
    if (kong) kong.hidden = cai.length > 0;
    if (lie) lie.hidden = cai.length === 0;

    huaJinTian(cai, !!huan);
  }

  function chongZhi() {
    ZT.ci = ''; ZT.zi = ''; ZT.cai = ''; ZT.shi = ''; ZT.chang = '';
    var shu = $('#jx-sousuo');
    if (shu) shu.value = '';
    $$('#jx-zimu .jx-zimu-an').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
    $$('#jx-caixi .jx-xuanpian, #jx-shichang .jx-xuanpian').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
    shua(false);
  }

  /* ---------- 地址参数落地：?q= / ?type= / ?cai= ---------- */
  function xuanZhongXuanpian(kuang, zhi) {
    var b = document.querySelector(kuang + ' .jx-xuanpian[data-jx="' + zhi + '"]');
    if (!b) return false;
    $$(kuang + ' .jx-xuanpian').forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
    b.setAttribute('aria-pressed', 'true');
    return true;
  }

  /* 先认菜系，再认饭桌/面食，都不是就拿它当关键词试一次；一道也不中就当没传 */
  function daiType(v) {
    if (!v) return;
    var wen = String(v).trim();
    if (!wen) return;
    if (K_PIN[wen] && xuanZhongXuanpian('#jx-caixi', wen)) { ZT.cai = wen; return; }
    if (CHANG_LIE[wen]) { ZT.chang = wen; return; }
    var shang = ZT.ci;
    ZT.ci = wen.toLowerCase();
    if (!guolv().length) { ZT.ci = shang; return; }
    var shu = $('#jx-sousuo');
    if (shu) shu.value = wen;
  }

  /* ?cai=菜名：当关键词填进搜索框，命中了才留 */
  function daiCai(v) {
    if (!v) return;
    var wen = String(v).trim();
    if (!wen) return;
    var shang = ZT.ci;
    ZT.ci = wen.toLowerCase();
    if (!guolv().length) { ZT.ci = shang; return; }
    var shu = $('#jx-sousuo');
    if (shu) shu.value = wen;
  }

  /* ---------- 绑事件 ---------- */
  function qi() {
    jianXuanpianSuan();
    jianShiXuanpian();
    jianZiMu();

    /* 芯片容器在 HTML 里，jiaohu.js 已经按 .jx-xuanpianzu 绑过点击委托，
       这里再生成的按钮它照样能收（所以不再调 JX.xuanpian()，免得绑两遍变成点了又取消）。
       jiaohu.js 没加载时才自己兜一层。 */
    if (!window.JX) {
      $$('#jx-caixi .jx-xuanpian, #jx-shichang .jx-xuanpian').forEach(function (b) {
        b.addEventListener('click', function () {
          var yi = b.getAttribute('aria-pressed') === 'true';
          $$('.jx-xuanpian', b.parentNode).forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
          if (!yi) b.setAttribute('aria-pressed', 'true');
          b.dispatchEvent(new CustomEvent('fanlai:jx', { bubbles: true, detail: { ming: b.parentNode.getAttribute('data-jx-ming'), zhi: yi ? [] : [b.getAttribute('data-jx')] } }));
        });
      });
    }

    var shu = $('#jx-sousuo');
    if (shu) {
      shu.addEventListener('input', function () { ZT.ci = shu.value.trim().toLowerCase(); shua(false); });
      shu.addEventListener('keydown', function (e) { if (e.key === 'Escape') { shu.value = ''; ZT.ci = ''; shua(false); } });
    }

    var zi = $('#jx-zimu');
    if (zi) {
      zi.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('.jx-zimu-an') : null;
        if (!b) return;
        var z = b.getAttribute('data-zi');
        var yi = b.getAttribute('aria-pressed') === 'true';
        $$('.jx-zimu-an', zi).forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
        if (!yi) b.setAttribute('aria-pressed', 'true');
        ZT.zi = yi ? '' : z;
        shua(true);
      });
    }

    document.addEventListener('fanlai:jx', function (e) {
      var d = e.detail || {};
      if (d.ming === '菜系') { ZT.cai = (d.zhi && d.zhi[0]) || ''; shua(true); }
      if (d.ming === '耗时') { ZT.shi = (d.zhi && d.zhi[0]) || ''; shua(true); }
    });

    var qing = $('#jx-qingkong');
    if (qing) qing.addEventListener('click', chongZhi);
    var qing2 = $('#jx-qingkong2');
    if (qing2) qing2.addEventListener('click', chongZhi);

    var jin = $('#jx-jintian');
    if (jin) {
      jin.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('#jx-huan') : null;
        if (!b) return;
        huaJinTian(guolv(), true);
      });
    }

    /* 顶上的全站搜索框带 ?q=，写菜页/侧栏带 ?type= 或 ?cai= */
    var canShu = {};
    window.location.search.replace(/^\?/, '').split('&').forEach(function (p) {
      if (!p) return;
      var i = p.indexOf('=');
      var k = i < 0 ? p : p.slice(0, i);
      var v = i < 0 ? '' : p.slice(i + 1);
      try { canShu[k] = decodeURIComponent(v.replace(/\+/g, ' ')); } catch (e) { canShu[k] = ''; }
    });
    if (canShu.q && shu) { shu.value = canShu.q; ZT.ci = canShu.q.trim().toLowerCase(); }
    daiType(canShu.type);
    daiCai(canShu.cai);

    shua(false);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', qi);
  } else {
    qi();
  }
})();
