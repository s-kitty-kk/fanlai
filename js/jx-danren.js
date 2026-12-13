/*
 * jx-danren.js —— route.html（一个人吃）四块可点模块
 *   1. 一个人怎么做不剩菜：选做几顿 → 买多少 / 怎么分装 / 哪天吃什么
 *   2. 一口锅能做几样：选锅 → 列菜 → 点一道看做法
 *   3. 十五分钟能上桌的：选面/饭/蛋/菜/汤 → 给组合和三步顺序
 *   4. 一个人也要好好吃：三条做法，点开看为什么
 *
 * 芯片沿用 jiaohu.js 的 .jx-xuanpianzu / .jx-xuanpian，选中状态由它维护；
 * 这里只监听它派发的 fanlai:jx 事件，不再自己管 aria-pressed。
 * 不改其它页面的任何文件。
 */
(function () {
  'use strict';

  /* ============================================================
     一、数据
     ============================================================ */

  var DUN = {
    '一顿': {
      biao: '做一顿：按一顿的量买，回家直接下锅',
      hang: [
        ['买多少', '干面 100 克；肉 120 克，约一个手掌大；青菜 200 克；鸡蛋 2 个。'],
        ['怎么分装', '不用分。青菜洗好甩干，垫一张厨房纸放保鲜盒，多放两天不发黄。'],
        ['哪天吃', '就今天这一顿。面汤别留，剩下的半碗倒掉不心疼。']
      ]
    },
    '两顿': {
      biao: '做两顿：一次买齐，回家分两袋',
      hang: [
        ['买多少', '干面 200 克；肉 300 克；青菜 400 克；鸡蛋 4 个；葱一把。'],
        ['怎么分装', '肉切丝分两袋、每袋 150 克，压平冷冻，用前提前 20 分钟拿出来；青菜一半冷藏一半当晚吃；面分两把，别一把抓。'],
        ['哪天吃', '今天汤面加烫青菜；明天肉丝炒饭，配剩下的青菜。']
      ]
    },
    '三天': {
      biao: '做三天：耐放的菜打底，肉和饭一次备好',
      hang: [
        ['买多少', '米 450 克；肉 500 克；土豆、胡萝卜、白菜这类耐放的菜 1 千克；鸡蛋 10 个。'],
        ['怎么分装', '肉分三袋冷冻，一袋一顿；米饭一次煮三份，趁热分盒冷藏，第二天炒饭、第三天煮粥；叶菜两天内吃完，第三天靠土豆胡萝卜。'],
        ['哪天吃', '第 1 天炒菜配饭；第 2 天剩饭炒蛋加一个青菜；第 3 天土豆炖肉，下面条收尾。']
      ]
    }
  };

  var GUO = {
    '小奶锅': {
      miao: '18 厘米，水开得快，一个人煮面、煮蛋、热牛奶都靠它。',
      cai: [
        { ming: '一人份汤面', bu: [
          '水 500 毫升烧开，下 100 克面煮 3 分钟。',
          '青菜最后 30 秒下，别跟着面一起煮。',
          '盐和香油关火后再放，汤才清。'
        ], ti: '锅小就别整把下面，掰一半煮，宁可再煮一次。' },
        { ming: '番茄鸡蛋面', bu: [
          '番茄切小块，先用一点油炒到出汁。',
          '加水烧开，再下面条煮 3 分钟。',
          '蛋液画圈淋进去，等 10 秒再搅。'
        ], ti: '番茄炒到出沙再加水，汤才不寡。' },
        { ming: '牛奶燕麦', bu: [
          '牛奶 250 毫升小火加热。',
          '燕麦 40 克下锅煮 2 分钟。',
          '关火盖盖焖 1 分钟再吃。'
        ], ti: '牛奶别开大火，边上冒小泡就够了。' },
        { ming: '水煮蛋', bu: [
          '冷水下蛋，水开开始计时。',
          '全熟 7 分钟，溏心 5 分半。',
          '捞出立刻过凉水，剥壳前一敲一滚。'
        ], ti: '蛋从冰箱拿出来先回温 5 分钟，不容易裂。' },
        { ming: '一人份小火锅', bu: [
          '清水加一勺豆瓣酱烧开。',
          '先下土豆片煮 5 分钟。',
          '再下肉片和青菜，变色就关火。'
        ], ti: '蘸料单独调，锅里就不用放太多盐。' }
      ]
    },
    '平底锅': {
      miao: '24 厘米，煎蛋、炒饭、煎一块肉，一个人最常用的一口。',
      cai: [
        { ming: '煎蛋', bu: [
          '中小火，油薄薄一层。',
          '蛋打下去别动，等蛋白凝固。',
          '盖盖 20 秒，蛋黄上一层白膜就好。'
        ], ti: '想边脆就把火调小，多等 30 秒。' },
        { ming: '一人份炒饭', bu: [
          '隔夜饭一碗，先用手抓散。',
          '鸡蛋炒散盛出，饭下锅压散。',
          '回蛋，撒葱花，盐最后放。'
        ], ti: '饭太湿就提前摊开晾 10 分钟。' },
        { ming: '煎鸡腿排', bu: [
          '去骨鸡腿用盐和黑胡椒腌 10 分钟。',
          '皮朝下中小火 6 分钟，别急着翻。',
          '翻面再 4 分钟，出锅静置 2 分钟再切。'
        ], ti: '静置这一步别省，不然汁流一盘子。' },
        { ming: '手抓饼加蛋', bu: [
          '饼不用解冻，直接下冷锅。',
          '一分钟翻面，打个蛋摊开。',
          '刷酱，卷起来对半切。'
        ], ti: '锅太热饼会外焦里生，中火就够。' },
        { ming: '蒜香青菜', bu: [
          '蒜片小火煸出香味。',
          '青菜大火 90 秒，翻两下就够。',
          '盐出锅前放，早放出水。'
        ], ti: '菜下锅前甩干水，不然变成煮菜。' }
      ]
    },
    '电饭煲': {
      miao: '3 升，不用看火，按下键就能去洗澡。',
      cai: [
        { ming: '一人份米饭', bu: [
          '米 80 克、水 100 毫升。',
          '内胆薄薄抹一层油，不粘底。',
          '跳闸后再焖 10 分钟开盖。'
        ], ti: '米先泡 15 分钟，粒更松。' },
        { ming: '腊肠焖饭', bu: [
          '米和水按 1 比 1.2。',
          '腊肠切片铺在米面上。',
          '跳闸后焖 10 分钟再拌。'
        ], ti: '腊肠本身咸，别再放盐。' },
        { ming: '蒸蛋', bu: [
          '蛋液和温水按 1 比 1.5 搅匀。',
          '过筛倒进碗里，盖保鲜膜。',
          '水开后蒸 12 分钟。'
        ], ti: '过筛别省，表面才平；蒸的时候别开盖看。' },
        { ming: '番茄排骨汤', bu: [
          '排骨先焯水，冲掉浮沫。',
          '加番茄和两片姜，水没过食材。',
          '煲汤键 60 分钟，最后放盐。'
        ], ti: '番茄一半先炒再下锅，汤更红。' },
        { ming: '蒸红薯', bu: [
          '红薯洗净放蒸架。',
          '水一杯，蒸 25 分钟。',
          '筷子能扎透就熟了。'
        ], ti: '选细长的，粗的要加 10 分钟。' }
      ]
    },
    '空气炸锅': {
      miao: '4 升，烤、复热、烤蔬菜，油烟最少的一口。',
      cai: [
        { ming: '烤鸡翅', bu: [
          '翅中划两刀，生抽和蚝油腌 20 分钟。',
          '180 度 12 分钟。',
          '翻面再 5 分钟。'
        ], ti: '腌好擦掉表面酱汁，不然容易糊。' },
        { ming: '烤蔬菜', bu: [
          '土豆和胡萝卜切一样大的块。',
          '拌一点油和盐，铺平别叠。',
          '190 度 18 分钟，中途翻一次。'
        ], ti: '块切一样大，不然小的焦了大的还生。' },
        { ming: '复热剩菜', bu: [
          '昨天的炸物铺开，别叠。',
          '160 度 4 分钟。',
          '中途翻一次更脆。'
        ], ti: '比微波炉脆，剩的炸鸡能救回来。' },
        { ming: '吐司披萨', bu: [
          '吐司抹一层番茄酱。',
          '铺火腿，再盖芝士。',
          '180 度 6 分钟。'
        ], ti: '芝士盖住吐司边，不然吐司先焦。' },
        { ming: '烤玉米', bu: [
          '玉米刷一层油。',
          '200 度 15 分钟。',
          '中途翻面一次。'
        ], ti: '包一层锡纸更嫩，不包更香。' }
      ]
    }
  };

  var ZHU = {
    '面': {
      zu: '面 + 煎蛋 + 一把青菜',
      bu: [
        '先烧一锅水，别先切菜。',
        '水开前洗青菜、打一个蛋。',
        '面下锅 3 分钟，青菜最后 30 秒。',
        '蛋用平底锅单煎，或直接卧进面汤。',
        '盐和香油关火后放。'
      ],
      ti: '只下一人份，多出来的面留在袋子里。'
    },
    '饭': {
      zu: '蛋炒饭 + 一碗紫菜汤',
      bu: [
        '隔夜饭一碗，先用手抓散。',
        '蛋炒散盛出，饭下锅压散。',
        '回蛋，撒葱花，盐最后放。',
        '紫菜撕碎放碗里，开水冲开，滴两滴香油。'
      ],
      ti: '饭凉、蛋先炒，这两步决定炒饭散不散。'
    },
    '蛋': {
      zu: '蒸蛋 + 米饭 + 一勺酱',
      bu: [
        '蛋液和温水按 1 比 1.5 搅匀，过筛。',
        '盖保鲜膜，水开后蒸 8 分钟。',
        '同一时间热一碗剩饭。',
        '出锅淋一勺生抽。'
      ],
      ti: '蒸的时候别开盖看，表面会起蜂窝。'
    },
    '菜': {
      zu: '蒜蓉青菜 + 煎豆腐',
      bu: [
        '豆腐切厚片，厨房纸吸干水。',
        '平底锅两面煎黄，盛出。',
        '蒜末小火煸香，青菜大火 90 秒。',
        '回豆腐，盐和一点生抽拌匀。'
      ],
      ti: '豆腐不吸干水下锅会炸油，也煎不黄。'
    },
    '汤': {
      zu: '番茄蛋汤 + 馒头',
      bu: [
        '番茄切块，炒到出汁。',
        '加水烧开，转小火。',
        '蛋液画圈淋进去，等 10 秒再搅。',
        '馒头切片，平底锅烘 1 分钟。'
      ],
      ti: '蛋液下锅先别搅，成片才好看。'
    }
  };

  /* ============================================================
     二、渲染
     ============================================================ */

  function zhao(id) { return document.getElementById(id); }

  function huaDun(zhi) {
    var d = DUN[zhi] || DUN['一顿'];
    var html = '<p class="dr-biao">' + d.biao + '</p><ul class="dr-liebiao">';
    for (var i = 0; i < d.hang.length; i++) {
      html += '<li><b>' + d.hang[i][0] + '</b>' + d.hang[i][1] + '</li>';
    }
    html += '</ul>';
    return html;
  }

  function huaGuo(guoMing, caiIndex) {
    var g = GUO[guoMing] || GUO['小奶锅'];
    var i = Number(caiIndex) || 0;
    if (!g.cai[i]) i = 0;
    var d = g.cai[i];

    var html = '<p class="dr-biao">' + guoMing + '：' + g.cai.length + ' 样</p>' +
      '<p class="dr-miao">' + g.miao + '</p>' +
      '<div class="dr-cai" role="group" aria-label="' + guoMing + '能做的菜">';
    for (var k = 0; k < g.cai.length; k++) {
      html += '<button class="dr-cai-btn" type="button" data-i="' + k + '" aria-pressed="' +
        (k === i ? 'true' : 'false') + '">' + g.cai[k].ming + '</button>';
    }
    html += '</div>';

    html += '<div class="dr-zuofa"><h3>' + d.ming + '</h3><ol>';
    for (var j = 0; j < d.bu.length; j++) html += '<li>' + d.bu[j] + '</li>';
    html += '</ol><p class="dr-ti">' + d.ti + '</p></div>';
    return html;
  }

  function huaZhu(zhi) {
    var z = ZHU[zhi] || ZHU['面'];
    var html = '<p class="dr-biao">' + z.zu + '</p><ol class="dr-buz">';
    for (var i = 0; i < z.bu.length; i++) html += '<li>' + z.bu[i] + '</li>';
    html += '</ol><p class="dr-ti">' + z.ti + '</p>';
    return html;
  }

  /* 当前值：芯片组选了啥就记下啥，取消选中时按回去 */
  var DANGQIAN = {};
  var CAI = {};

  var PEI = {
    'dr-dun': { id: 'dr-sheng-jieguo', hua: huaDun, moren: '一顿' },
    'dr-guo': { id: 'dr-guo-jieguo', hua: huaGuo, moren: '小奶锅' },
    'dr-zhu': { id: 'dr-jie-jieguo', hua: huaZhu, moren: '面' }
  };

  function huaYiGe(ming, zhi) {
    var p = PEI[ming];
    if (!p) return;
    var kuang = zhao(p.id);
    if (!kuang) return;
    DANGQIAN[ming] = zhi;
    if (ming === 'dr-guo') {
      kuang.innerHTML = p.hua(zhi, CAI[zhi] || 0);
    } else {
      kuang.innerHTML = p.hua(zhi);
    }
  }

  /* ============================================================
     三、交互
     ============================================================ */

  function qiDong() {
    /* 首屏先把三块的结果填上，不留空白 */
    Object.keys(PEI).forEach(function (ming) {
      var q = document.querySelector('.jx-xuanpianzu[data-jx-ming="' + ming + '"]');
      var xuan = q ? q.querySelector('.jx-xuanpian[aria-pressed="true"]') : null;
      var zhi = xuan ? (xuan.getAttribute('data-jx') || '') : PEI[ming].moren;
      huaYiGe(ming, zhi || PEI[ming].moren);
    });

    /* 芯片：jiaohu.js 先把 aria-pressed 改好，再派发 fanlai:jx；
       它会在 document 上再派发一次同样的事件，用 e.target 去重 */
    document.addEventListener('fanlai:jx', function (e) {
      if (e.target === document) return;
      var q = e.target;
      if (!q || !q.getAttribute) return;
      var ming = q.getAttribute('data-jx-ming');
      var pei = PEI[ming];
      if (!pei) return;

      var zhi = e.detail && e.detail.zhi && e.detail.zhi[0];
      if (!zhi) {
        /* 又点了已经选中的那个：按回去，结果保持 */
        zhi = DANGQIAN[ming] || pei.moren;
        var an = q.querySelector('.jx-xuanpian[data-jx="' + zhi + '"]');
        if (an) an.setAttribute('aria-pressed', 'true');
      }
      huaYiGe(ming, zhi);
    });

    /* 一口锅：点菜名换做法 */
    var guoKuang = zhao('dr-guo-jieguo');
    if (guoKuang) {
      guoKuang.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('.dr-cai-btn') : null;
        if (!b || !guoKuang.contains(b)) return;
        var guoMing = DANGQIAN['dr-guo'] || '小奶锅';
        CAI[guoMing] = Number(b.getAttribute('data-i')) || 0;
        huaYiGe('dr-guo', guoMing);
      });
    }

    /* 好好吃：点标题展开「为什么」 */
    var hao = zhao('dr-hao-biao');
    if (hao) {
      hao.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('.dr-hao-ti') : null;
        if (!b || !hao.contains(b)) return;
        var xiang = b.parentNode;
        var kai = !xiang.classList.contains('dr-hao-kai');
        xiang.classList.toggle('dr-hao-kai', kai);
        b.setAttribute('aria-expanded', kai ? 'true' : 'false');
      });
    }
  }

  if (!document.getElementById('dr-sheng-jieguo')) return;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', qiDong);
  } else {
    qiDong();
  }
})();
