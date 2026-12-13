/*
 * 一桌菜怎么排 · services.html 专用（前缀 pz = 排桌）
 *   1. 人数 / 场合  → 一张配方条：几凉几热几荤几素、汤 1、主食 1
 *   2. 排一桌      → 菜单表：每道写「为什么排在这」「什么时候做」
 *   3. 上菜顺序    → 按钟点倒排的时刻表，点一条高亮对应那道菜
 *   4. 换一桌      → 五套轮换，第六次回到第一套
 *   5. 成本和人手  → 按人头算菜量、锅、人手、花费
 *   6. 缺的几个人  → 挑同款处境的人邀入桌，上面 1–5 按新人数重算一遍
 *                    （挑人和匹配度在 js/jx-peidui.js，这里只提供人数和接口）
 *
 * 依赖 js/jiaohu.js 的 .jx-xuanpianzu（点击与 aria-pressed 归它管），
 * 没有它也能跑：本文件自己兜住按钮状态。不联网、不调 AI，全在本机算。
 */
(function () {
  'use strict';

  var REN = '5-6';        // 当前人数档
  var CHANG = '请客';      // 当前场合
  var TAO = 0;            // 当前第几套菜单（0-4）
  var CAI = [];           // 当前菜单
  var JISHU = 0;          // 点过几次「换一桌」
  var XUAN = null;        // 时间轴上被点亮的那道菜（半成品版本漏了声明，点一下就抛 ReferenceError）

  /* 「这桌缺的几个人」邀进来的人。不算进人数档，是加在档位之上的增量：
     选了 5–6 人（按 6 算）再邀 1 个，这桌就是 7 个人。
     切人数档时不清零——你改了规模，已经坐下的人不该被赶走。 */
  var ZENG = 0;
  var ZUI_DUO = 2;        // 一桌最多再邀 2 位，再多就不是一桌了

  /* ============================================================
     一、菜库
        m 菜名 · lei 类别 · why 为什么排在这 · jie 什么时候做 · t 钟点
     顺序就是轮换顺序：同一套里取连续几道，五套自然不重样。
     ============================================================ */
  var LIANG = [
    { m: '拍黄瓜', why: '先上凉菜垫底，人没坐齐就有东西可夹', jie: '开饭前 30 分钟现拍', t: '18:30', zuo: '上凉菜' },
    { m: '卤牛肉', why: '冷着吃不走味，切好就能端', jie: '提前一天卤好', t: '18:45', zuo: '切片装盘' },
    { m: '凉拌木耳', why: '硬菜之间夹一筷，解腻', jie: '提前一晚泡发', t: '18:35', zuo: '拌好上桌' },
    { m: '酱鸭', why: '买现成的，摆盘就算一道', jie: '当天上午买回', t: '18:40', zuo: '切块摆盘' },
    { m: '糖醋藕片', why: '桌上得有一样甜的，孩子先动这盘', jie: '开饭前 40 分钟拌', t: '18:20', zuo: '拌好冰着' },
    { m: '口水鸡', why: '凉菜里唯一的辣，先把口味拉起来', jie: '提前一天煮好冰镇', t: '18:38', zuo: '浇汁上桌' },
    { m: '皮蛋豆腐', why: '零火候，最后才拌，不占灶', jie: '开饭前 5 分钟', t: '18:55', zuo: '拌好上桌' },
    { m: '桂花糯米藕', why: '收尾的甜口，凉着最好吃', jie: '提前一天蒸好', t: '18:42', zuo: '切片摆盘' }
  ];

  var HUN = [
    { m: '红烧肉', why: '硬菜压轴，炖得越久越入味', jie: '提前一天炖上', t: '17:20', zuo: '起锅' },
    { m: '清蒸鲈鱼', why: '鱼要热着吃，排在最后上', jie: '开饭前 25 分钟上锅', t: '18:35', zuo: '上蒸锅' },
    { m: '可乐鸡翅', why: '一锅到底，不占第二个灶眼', jie: '开饭前 50 分钟', t: '18:10', zuo: '起锅' },
    { m: '粉蒸排骨', why: '跟米饭一个蒸锅，一次出两样', jie: '开饭前 60 分钟', t: '18:00', zuo: '上蒸锅' },
    { m: '啤酒鸭', why: '耐放，早做完不慌', jie: '提前一天焖好', t: '17:10', zuo: '起锅' },
    { m: '糖醋里脊', why: '现炸现浇汁，凉了就软', jie: '开饭前 20 分钟', t: '18:40', zuo: '下油锅' },
    { m: '油焖大虾', why: '五分钟一盘，颜色压得住桌', jie: '开饭前 15 分钟', t: '18:45', zuo: '起锅' },
    { m: '小炒黄牛肉', why: '大火快炒，最后几盘一起出', jie: '开饭前 10 分钟', t: '18:50', zuo: '现炒' },
    { m: '盐焗鸡', why: '能凉着上，给热菜腾灶', jie: '当天下午焗好', t: '16:30', zuo: '焗上' },
    { m: '炸带鱼', why: '提前炸好，复炸一遍更脆', jie: '提前一天炸', t: '18:25', zuo: '复炸' }
  ];

  var SU = [
    { m: '蒜蓉西兰花', why: '颜色最绿，摆上桌好看', jie: '开饭前 12 分钟', t: '18:48', zuo: '现炒' },
    { m: '清炒时蔬', why: '换口，硬菜之间夹一筷', jie: '开饭前 8 分钟', t: '18:52', zuo: '现炒' },
    { m: '干煸豆角', why: '费火但耐放，可以早做', jie: '开饭前 40 分钟', t: '18:20', zuo: '起锅' },
    { m: '地三鲜', why: '油大，先做，凉了也不难吃', jie: '开饭前 45 分钟', t: '18:15', zuo: '起锅' },
    { m: '香菇油菜', why: '勾芡快，和鱼一起出', jie: '开饭前 18 分钟', t: '18:42', zuo: '现炒' },
    { m: '手撕包菜', why: '大火两分钟，必须最后炒', jie: '开饭前 6 分钟', t: '18:54', zuo: '现炒' },
    { m: '蚝油生菜', why: '三十秒出锅，接最后一道热菜', jie: '开饭前 4 分钟', t: '18:56', zuo: '现炒' },
    { m: '醋溜土豆丝', why: '解腻，配红烧肉刚好', jie: '开饭前 22 分钟', t: '18:38', zuo: '起锅' },
    { m: '番茄炒蛋', why: '不挑人，总有人只吃这盘', jie: '开饭前 25 分钟', t: '18:35', zuo: '现炒' }
  ];

  var TANG = [
    { m: '玉米排骨汤', why: '最早起锅，炖够两小时才出味', jie: '提前一天炖好', t: '17:00', zuo: '起锅' },
    { m: '番茄蛋汤', why: '最后十分钟做，蛋花才嫩', jie: '开饭前 10 分钟', t: '18:50', zuo: '起锅' },
    { m: '冬瓜丸子汤', why: '清口，配硬菜刚好', jie: '开饭前 30 分钟', t: '18:30', zuo: '起锅' },
    { m: '菌菇鸡汤', why: '早炖上，晚饭前一直是热的', jie: '当天 15:00 起锅', t: '15:00', zuo: '起锅' },
    { m: '萝卜牛腩汤', why: '费时间，能提前一天做完', jie: '提前一天炖好', t: '16:40', zuo: '起锅' }
  ];

  var ZHUSHI = [
    { m: '米饭', why: '一锅焖够，分两次会夹生', jie: '开饭前 40 分钟', t: '18:20', zuo: '焖上' },
    { m: '饺子', why: '现煮现捞，最后上桌', jie: '开饭前 5 分钟', t: '18:55', zuo: '下锅' },
    { m: '葱花饼', why: '现烙，配汤吃', jie: '开饭前 20 分钟', t: '18:40', zuo: '烙上' },
    { m: '八宝饭', why: '甜口收尾，跟凉菜一起蒸', jie: '开饭前 30 分钟', t: '18:30', zuo: '上蒸锅' },
    { m: '手擀面', why: '汤喝完再下，不占桌子', jie: '吃完再煮', t: '19:20', zuo: '下锅' }
  ];

  var KAIFAN = 19 * 60;   // 19:00 开饭

  /* ============================================================
     二、配方：人数 + 场合 → 几凉几热几荤几素
        热菜 = 荤 + 素；汤 1、主食 1 单算
     ============================================================ */
  function fangAn(ren, chang) {
    var n = (ren === '3-4' ? 4 : (ren === '8+' ? 8 : 6)) + ZENG;
    var liang = Math.ceil(n / 2);
    var hun = Math.ceil(n / 2);
    var su = Math.floor(n / 2);
    if (chang === '请客') { liang += 1; hun += 1; }
    else if (chang === '过年') { liang += 1; hun += 1; su += 1; }
    else if (chang === '生日') { liang += 1; su += 1; }
    return {
      n: n,
      liang: liang,
      hun: hun,
      su: su,
      re: hun + su,
      tang: 1,
      zhu: 1,
      he: liang + hun + su + 2
    };
  }

  function renShu(ren) {
    return ren === '3-4' ? '4 人' : (ren === '8+' ? '8 人' : '6 人');
  }

  /* ============================================================
     三、取菜：从第 pian 道开始，连续取 n 道
     ============================================================ */
  function qu(pool, n, pian) {
    var out = [];
    for (var i = 0; i < n; i++) out.push(pool[(pian + i) % pool.length]);
    return out;
  }

  function zaoCai(pian) {
    var f = fangAn(REN, CHANG);
    var lie = [];
    var i;

    var l = qu(LIANG, f.liang, pian);
    for (i = 0; i < l.length; i++) lie.push(jia(l[i], 'liang', '凉菜'));
    var h = qu(HUN, f.hun, pian);
    for (i = 0; i < h.length; i++) lie.push(jia(h[i], 're', '荤菜'));
    var s = qu(SU, f.su, pian);
    for (i = 0; i < s.length; i++) lie.push(jia(s[i], 're', '素菜'));
    lie.push(jia(qu(TANG, 1, pian)[0], 'tang', '汤'));
    lie.push(jia(qu(ZHUSHI, 1, pian)[0], 'zhu', '主食'));

    for (i = 0; i < lie.length; i++) lie[i].id = 'c' + i;
    return lie;
  }

  function jia(d, lei, leiMing) {
    return { m: d.m, lei: lei, leiMing: leiMing, why: d.why, jie: d.jie, t: d.t, zuo: d.zuo, id: '' };
  }

  function fenZhong(t) {
    var a = t.split(':');
    return Number(a[0]) * 60 + Number(a[1]);
  }

  function ju(t) {
    var d = KAIFAN - fenZhong(t);
    if (d === 0) return '开饭';
    if (d > 0) return '开饭前 ' + d + ' 分钟';
    return '开饭后 ' + (-d) + ' 分钟';
  }

  /* ============================================================
     四、渲染
     ============================================================ */
  var yPeiTi = null, yPei = null, yPeiHui = null;
  var yBiao = null, yCai = null, yJishu = null, yZhuHui = null;
  var yShike = null, yShikeBei = null;
  var yTaoShu = null, yTao = null, yHuanHui = null;
  var yCheng = null, yChengHui = null;

  function yao() {
    yPeiTi = document.getElementById('pz-pei-ti');
    yPei = document.getElementById('pz-pei');
    yPeiHui = document.getElementById('pz-pei-hui');
    yBiao = document.getElementById('pz-biao');
    yCai = document.getElementById('pz-cai');
    yJishu = document.getElementById('pz-jishu');
    yZhuHui = document.getElementById('pz-zhu-hui');
    yShike = document.getElementById('pz-shike');
    yShikeBei = document.getElementById('pz-shike-bei');
    yTaoShu = document.getElementById('pz-tao-shu');
    yTao = document.getElementById('pz-tao');
    yHuanHui = document.getElementById('pz-huan-hui');
    yCheng = document.getElementById('pz-cheng');
    yChengHui = document.getElementById('pz-cheng-hui');
  }

  var YI = false;   // 回写芯片时别再进事件

  /* 01 配方条 */
  function shuaPeifang() {
    var f = fangAn(REN, CHANG);
    if (!yPei) return;
    yPeiTi.innerHTML = '<b>' + f.n + ' 人 · ' + CHANG + '</b>　一共 ' + f.he + ' 道上桌' +
      (ZENG ? '　<span class="pz-zeng">含另邀 ' + ZENG + ' 位</span>' : '');
    yPei.innerHTML =
      cell(f.liang, '道凉菜') + cell(f.re, '道热菜') + cell(f.hun, '道荤菜') +
      cell(f.su, '道素菜') + cell(f.tang, '道汤') + cell(f.zhu, '样主食');
    if (yPeiHui) {
      yPeiHui.textContent = f.n + ' 个人，' + f.he + ' 道菜，人均 ' +
        (Math.round(f.he / f.n * 10) / 10) + ' 道；热菜 ' + f.re + ' 道里荤 ' + f.hun + '、素 ' + f.su + '。';
    }
  }

  function cell(shu, ming) {
    return '<div class="pz-pei-x"><b>' + shu + '</b><span>' + ming + '</span></div>';
  }

  /* 02 菜单表 */
  function shuaCai() {
    if (!yCai) return;
    var f = fangAn(REN, CHANG);
    var h = '';
    for (var i = 0; i < CAI.length; i++) {
      var c = CAI[i];
      h += '<li class="pz-hang" data-cai="' + c.id + '">' +
        '<span class="pz-lei ' + c.lei + '">' + c.leiMing + '</span>' +
        '<span class="pz-ming">' + c.m + '</span>' +
        '<span class="pz-why">' + c.why + '</span>' +
        '<span class="pz-when">' + c.jie + ' · ' + c.t + '</span>' +
        '</li>';
    }
    yCai.innerHTML = h;
    yBiao.hidden = false;

    if (yJishu) yJishu.textContent = f.n + ' 人 · ' + CHANG + ' · 共 ' + CAI.length + ' 道';
    if (yZhuHui) {
      yZhuHui.hidden = false;
      yZhuHui.textContent = '凉菜 ' + f.liang + ' 道上完才动热菜，' + f.hun + ' 道荤菜里最早的一道 ' +
        zaoTi('re', '荤菜') + ' 就要起锅；素菜留到最后两盘现炒。';
    }
  }

  function zaoTi(lei, leiMing) {
    var zao = null;
    for (var i = 0; i < CAI.length; i++) {
      var c = CAI[i];
      if (c.lei !== lei || c.leiMing !== leiMing) continue;
      if (!zao || fenZhong(c.t) < fenZhong(zao.t)) zao = c;
    }
    return zao ? (zao.t + ' ' + zao.m) : '—';
  }

  /* 03 时间轴：按钟点从早排到晚，19:00 开饭 */
  function shuaShike() {
    if (!yShike) return;
    var lie = CAI.slice().sort(function (a, b) { return fenZhong(a.t) - fenZhong(b.t) || (a.m < b.m ? -1 : 1); });
    var h = '';
    for (var i = 0; i < lie.length; i++) {
      var c = lie[i];
      h += '<li><button class="pz-shike" type="button" data-cai="' + c.id + '" aria-pressed="' +
        (XUAN === c.id ? 'true' : 'false') + '">' +
        '<b>' + c.t + '</b><span>' + zhi(c) + '</span><small>' + ju(c.t) + '</small></button></li>';
    }
    yShike.innerHTML = h;
    if (yShikeBei) {
      yShikeBei.textContent = '这桌最早 ' + lie[0].t + ' 起锅，最晚 ' +
        lie[lie.length - 1].t + ' 下锅；点一条，上面菜单里那道会亮起来。';
    }
    xuanTai();
  }

  function zhi(c) {
    if (c.lei === 'liang') return '上凉菜 · ' + c.m;
    if (c.lei === 'tang') return '上汤 · ' + c.m;
    if (c.lei === 'zhu') return '主食 · ' + c.m;
    return c.m + ' · ' + c.zuo;
  }

  /* 高亮：时间轴和菜单表两边对同一道菜 */
  function xuanTai() {
    var hang = document.querySelectorAll('.pz-hang');
    for (var i = 0; i < hang.length; i++) {
      if (hang[i].getAttribute('data-cai') === XUAN) hang[i].classList.add('pz-liang');
      else hang[i].classList.remove('pz-liang');
    }
    if (!yShike) return;
    var nniu = yShike.querySelectorAll('.pz-shike');
    for (var k = 0; k < nniu.length; k++) {
      nniu[k].setAttribute('aria-pressed',
        nniu[k].getAttribute('data-cai') === XUAN ? 'true' : 'false');
    }
  }

  /* 04 换一桌 */
  function shuaTao() {
    if (yTaoShu) yTaoShu.textContent = '第 ' + (TAO + 1) + ' 套 / 共 5 套' + (JISHU ? '　已换 ' + JISHU + ' 次' : '');
    if (!yTao) return;
    var b = yTao.querySelectorAll('button');
    for (var i = 0; i < b.length; i++) {
      b[i].setAttribute('aria-pressed', Number(b[i].getAttribute('data-tao')) === TAO ? 'true' : 'false');
    }
  }

  function shuaHuanHui() {
    if (!yHuanHui || !CAI.length) return;
    var ya = null, zui = null;
    for (var i = 0; i < CAI.length; i++) {
      var c = CAI[i];
      if (c.leiMing === '荤菜' && (!ya || fenZhong(c.t) > fenZhong(ya.t))) ya = c;
      if (c.leiMing === '素菜' && (!zui || fenZhong(c.t) > fenZhong(zui.t))) zui = c;
    }
    yHuanHui.textContent = '这套压轴的是' + (ya ? ya.m + '（' + ya.t + '）' : '—') + '，最后一道素菜是' +
      (zui ? zui.m : '—') +
      '接最后一道热菜；五套菜单的菜不重样，第六次回到第一套。';
  }

  /* 05 成本和人手 */
  function shuaChengben() {
    if (!yCheng) return;
    var f = fangAn(REN, CHANG);
    var jin = 0;
    var i;
    for (i = 0; i < CAI.length; i++) {
      jin += CAI[i].lei === 'tang' ? 1.5 : (CAI[i].lei === 'zhu' ? 1.2 : (CAI[i].lei === 'liang' ? 0.3 : (CAI[i].leiMing === '荤菜' ? 0.9 : 0.5)));
    }
    jin = Math.round(jin * 10) / 10;

    var guo = f.re >= 9 ? 4 : (f.re >= 6 ? 3 : 2);
    /* 按人数区间分档，不写死 4/6/8——邀进人后人数会是 5、7、9 这种奇数 */
    var ren = f.n <= 4 ? 2 : (f.n <= 6 ? 3 : 4);
    var dan = CHANG === '请客' ? 65 : (CHANG === '过年' ? 80 : (CHANG === '生日' ? 55 : 40));
    var qian = dan * f.n;

    yCheng.innerHTML =
      '<div class="pz-cheng-x"><b>' + jin + ' 斤</b><span>主料按生重算</span></div>' +
      '<div class="pz-cheng-x"><b>' + guo + ' 口锅</b><span>炒锅 + 蒸锅 + 汤锅' + (guo > 3 ? ' + 电饭锅' : '') + '</span></div>' +
      '<div class="pz-cheng-x"><b>' + ren + ' 个人</b><span>同时开火才不慌</span></div>' +
      '<div class="pz-cheng-x"><b>¥' + qian + '</b><span>人均 ¥' + dan + '，买菜钱</span></div>';

    var zao = CAI[0];
    for (i = 0; i < CAI.length; i++) if (fenZhong(CAI[i].t) < fenZhong(zao.t)) zao = CAI[i];
    if (yChengHui) {
      yChengHui.textContent = f.n + ' 个人 ' + CAI.length + ' 道菜，' + zao.t + ' 就得起锅；' +
        '这桌至少要 ' + ren + ' 个人，才能在 19:00 前上齐。';
    }
  }

  /* 一次渲染三块：表、时间轴、成本 */
  function shuaQuan() {
    shuaCai();
    shuaShike();
    shuaChengben();
    shuaHuanHui();
  }

  /* ============================================================
     五、交互
     ============================================================ */
  function ding(ming, zhi) {
    if (!window.JX || !window.JX.zhi) return;
    YI = true;
    window.JX.zhi(ming, zhi);
    YI = false;
  }

  function jieZhi(d) {
    if (!d || !d.zhi || !d.zhi.length) return;
    if (d.ming === 'pzren') {
      REN = d.zhi[0];
      shuaPeifang();
      if (CAI.length) { CAI = zaoCai(TAO); shuaQuan(); }
      return;
    }
    if (d.ming === 'pzchang') {
      CHANG = d.zhi[0];
      shuaPeifang();
      if (CAI.length) { CAI = zaoCai(TAO); shuaQuan(); }
    }
  }

  function bang() {
    /* 人数 / 场合：jiaohu.js 负责点亮，这里只管算 */
    document.addEventListener('fanlai:jx', function (e) {
      if (YI) return;
      jieZhi(e.detail);
    });

    /* 用户把已选的芯片又点掉：把上一次的选择按回去，别让状态空着 */
    document.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.jx-xuanpian') : null;
      if (!b) return;
      var q = b.parentNode;
      if (!q || !q.classList || !q.classList.contains('jx-xuanpianzu')) return;
      var ming = q.getAttribute('data-jx-ming');
      if (ming !== 'pzren' && ming !== 'pzchang') return;
      setTimeout(function () {
        if (q.querySelector('.jx-xuanpian[aria-pressed="true"]')) return;
        ding(ming, ming === 'pzren' ? REN : CHANG);
      }, 0);
    });

    /* 排一桌 */
    var pai = document.getElementById('pz-pai');
    if (pai) {
      pai.addEventListener('click', function () {
        CAI = zaoCai(TAO);
        shuaQuan();
        var bei = document.getElementById('pz-pai-bei');
        if (bei) bei.textContent = '排好了：凉菜先上、硬菜压轴，往下看时刻表。';
        pai.textContent = '重排一桌';
      });
    }

    /* 换一桌 */
    var huan = document.getElementById('pz-huan-btn');
    if (huan) {
      huan.addEventListener('click', function () {
        JISHU += 1;
        TAO = (TAO + 1) % 5;
        CAI = zaoCai(TAO);
        XUAN = null;
        shuaTao();
        shuaQuan();
      });
    }

    /* 直接跑到第几套 */
    if (yTao) {
      yTao.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('button[data-tao]') : null;
        if (!b) return;
        var k = Number(b.getAttribute('data-tao'));
        if (k === TAO) return;
        TAO = k;
        CAI = zaoCai(TAO);
        XUAN = null;
        shuaTao();
        shuaQuan();
      });
    }

    /* 时间轴：点一次亮，再点取消 */
    if (yShike) {
      yShike.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('.pz-shike') : null;
        if (!b) return;
        var id = b.getAttribute('data-cai');
        XUAN = XUAN === id ? null : id;
        xuanTai();
      });
    }
  }

  /* ============================================================
     六、给「这桌缺的几个人」的接口
       人数、菜量、成本归这里管，匹配那块只管挑人。
       邀进来一个人，配方条 / 菜单 / 时间轴 / 成本 全部按新人数重算——
       这一步不做，匹配就只是个假列表。
     ============================================================ */
  function xianZhuang() {
    var f = fangAn(REN, CHANG);
    var dan = CHANG === '请客' ? 65 : (CHANG === '过年' ? 80 : (CHANG === '生日' ? 55 : 40));
    return {
      ren: f.n,
      dao: CAI.length || f.he,
      qian: dan * f.n,
      dan: dan,
      chang: CHANG,
      zeng: ZENG,
      sheng: Math.max(0, ZUI_DUO - ZENG),
      man: ZENG >= ZUI_DUO
    };
  }

  function suanYiBian() {
    if (CAI.length) { CAI = zaoCai(TAO); XUAN = null; }
    shuaPeifang();
    shuaQuan();
  }

  window.FANLAI_PAIZHUO = {
    du: xianZhuang,
    /* 邀一位入桌 */
    yaoRen: function () {
      var guo = { cheng: false, shuo: '' };
      if (ZENG >= ZUI_DUO) {
        guo.shuo = '这桌坐满了，再加就挤了';
      } else {
        ZENG += 1;
        suanYiBian();
        guo.cheng = true;
        guo.shuo = '已入桌';
      }
      var s = xianZhuang();
      for (var k in s) if (Object.prototype.hasOwnProperty.call(s, k)) guo[k] = s[k];
      return guo;
    },
    /* 反悔：把刚邀的人请出去 */
    tuiRen: function () {
      var guo = { cheng: false, shuo: '' };
      if (ZENG <= 0) {
        guo.shuo = '这一桌还没有邀过人';
      } else {
        ZENG -= 1;
        suanYiBian();
        guo.cheng = true;
        guo.shuo = '已退出这桌';
      }
      var s = xianZhuang();
      for (var k in s) if (Object.prototype.hasOwnProperty.call(s, k)) guo[k] = s[k];
      return guo;
    }
  };

  /* ============================================================
     七、起飞
     ============================================================ */
  function qi() {
    yao();
    if (!yPei || !yCai) return;

    /* 首屏就按默认的 5–6 人 · 请客 铺一版，用户不用先点 */
    shuaPeifang();
    CAI = zaoCai(TAO);
    shuaCai();
    shuaShike();
    shuaChengben();
    shuaTao();
    shuaHuanHui();
    bang();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', qi);
  else qi();
})();
