/*
 * 写菜页（create.html）的点选向导
 *   1. 词表：32 道菜，每道带主料、调料、三步做法、一句提示、预计分钟、锅
 *   2. 选完自动算一版，写进 .jx-jieguo；「换一道」在候选里轮换
 *   3. 存进本机菜盘、照这个买、上次配的是哪道，都走 JX.db
 *   本文件只服务 create.html，不碰站里别的页面
 */
(function () {
  'use strict';

  /* ============================================================
     一、词表
     ============================================================ */
  var LIANG = {
    '鸡蛋': '3 个', '鸡腿': '2 个', '鸡翅': '8 个', '五花肉': '300 克',
    '排骨': '500 克', '牛肉': '300 克', '土豆': '2 个', '西红柿': '2 个',
    '青椒': '2 个', '茄子': '2 根', '豆角': '400 克', '白菜': '半棵',
    '豆腐': '1 盒', '香菇': '6 朵', '木耳': '一小把', '面条': '200 克',
    '米饭': '2 碗', '面粉': '200 克', '虾': '200 克', '鱼': '1 条，约 600 克',
    '葱姜蒜': '各一小把', '粉丝': '1 把', '年糕': '200 克'
  };

  /* 锅不够用时的替代说法 */
  var DAIYONG = {
    '炒锅': '平底锅也能顶',
    '汤锅': '炒锅多添水，小火一样炖',
    '蒸锅': '炒锅里架个隔水架就能蒸',
    '电饭煲': '汤锅小火焖，中间别开盖',
    '空气炸锅': '炒锅小火煎，时间翻倍'
  };

  var CAI = [
    {
      ming: '西红柿炒鸡蛋', lei: '炒菜', kou: '咸鲜', fen: 12, guo: '炒锅',
      zhu: ['鸡蛋', '西红柿'], liao: ['盐', '白糖', '葱花'],
      bu: [
        '鸡蛋打散，加一勺清水，搅到看不见蛋清。',
        '西红柿切块下锅炒出汁，先盛出一半。',
        '倒蛋液等边缘定型再推散，回西红柿，撒盐和半勺糖出锅。'
      ],
      ti: '蛋液里那勺水决定嫩不嫩，别用大火追时间。'
    },
    {
      ming: '青椒炒鸡蛋', lei: '炒菜', kou: '微辣', fen: 10, guo: '炒锅',
      zhu: ['鸡蛋', '青椒'], liao: ['盐', '生抽'],
      bu: [
        '青椒去籽切丝，鸡蛋打散。',
        '热锅多放一点油，蛋液下去炒成块盛出。',
        '青椒下锅炒到断生，回鸡蛋，淋生抽撒盐翻两下。'
      ],
      ti: '青椒别炒太久，颜色一深就发苦。'
    },
    {
      ming: '蒜蓉茄子', lei: '炒菜', kou: '咸鲜', fen: 18, guo: '炒锅',
      zhu: ['茄子', '葱姜蒜'], liao: ['生抽', '蚝油', '糖'],
      bu: [
        '茄子切条，撒一点盐抓匀，静置五分钟挤掉水。',
        '多放油把茄子煎到软塌，盛出。',
        '蒜末下锅炒香，回茄子，加生抽蚝油和一点糖翻匀。'
      ],
      ti: '茄子先脱水再煎，不然一锅油都吃进去了。'
    },
    {
      ming: '干煸豆角', lei: '炒菜', kou: '重口', fen: 20, guo: '炒锅',
      zhu: ['豆角', '葱姜蒜'], liao: ['盐', '干辣椒', '生抽'],
      bu: [
        '豆角掐头去尾，掰成段，擦干水。',
        '中小火慢慢煸到起皱，盛出。',
        '蒜末辣椒炒香，回豆角，撒盐淋生抽翻匀。'
      ],
      ti: '豆角必须煸透，半生的豆角吃了难受。'
    },
    {
      ming: '醋溜白菜', lei: '炒菜', kou: '酸甜', fen: 12, guo: '炒锅',
      zhu: ['白菜', '葱姜蒜'], liao: ['醋', '生抽', '糖', '盐'],
      bu: [
        '白菜帮子斜刀片薄，叶子和帮分开放。',
        '蒜片炝锅，先下帮子炒一分钟，再下叶子。',
        '沿锅边淋醋，加生抽糖盐，大火翻两下出锅。'
      ],
      ti: '醋分两次放，出锅前再补一点，酸味才立得住。'
    },
    {
      ming: '麻婆豆腐', lei: '炒菜', kou: '重口', fen: 15, guo: '炒锅',
      zhu: ['豆腐', '葱姜蒜'], liao: ['豆瓣酱', '花椒', '生抽'],
      bu: [
        '豆腐切块，放淡盐水里泡三分钟捞出。',
        '蒜末豆瓣酱小火炒出红油，加水烧开。',
        '下豆腐轻推，煮三分钟，勾薄芡撒花椒面。'
      ],
      ti: '全程用推的，别拿铲子翻，豆腐才不碎。'
    },
    {
      ming: '香菇木耳炒肉', lei: '炒菜', kou: '咸鲜', fen: 20, guo: '炒锅',
      zhu: ['五花肉', '香菇', '木耳'], liao: ['生抽', '料酒', '盐'],
      bu: [
        '木耳提前泡开，香菇切片，五花肉切薄片。',
        '肉片下锅煸出油，淋料酒去腥。',
        '下香菇木耳炒软，加生抽和盐，收一下汁。'
      ],
      ti: '肉片煸到边角微焦再下别的，香味才出来。'
    },
    {
      ming: '酸辣土豆丝', lei: '炒菜', kou: '微辣', fen: 15, guo: '炒锅',
      zhu: ['土豆', '葱姜蒜'], liao: ['醋', '盐', '干辣椒'],
      bu: [
        '土豆切细丝，清水冲两遍洗掉淀粉，沥干。',
        '干辣椒和蒜末下锅，小火出味。',
        '大火下土豆丝快炒，沿锅边淋醋，撒盐出锅。'
      ],
      ti: '洗完一定沥干，带水下锅就成炖土豆了。'
    },
    {
      ming: '虾仁滑蛋', lei: '炒菜', kou: '清淡', fen: 12, guo: '炒锅',
      zhu: ['虾', '鸡蛋'], liao: ['盐', '料酒', '葱'],
      bu: [
        '虾去壳去虾线，用一点盐和料酒抓匀。',
        '鸡蛋打散，加两勺清水。',
        '小火炒虾到变色，倒蛋液，半凝固就关火，撒葱花。'
      ],
      ti: '蛋液半凝固时关火，余温会把它焖熟。'
    },
    {
      ming: '年糕炒白菜', lei: '炒菜', kou: '咸鲜', fen: 15, guo: '炒锅',
      zhu: ['年糕', '白菜'], liao: ['生抽', '糖', '盐'],
      bu: [
        '年糕片用温水泡软。',
        '白菜切块下锅炒软，加生抽和一点糖。',
        '下年糕翻炒到裹上汁，撒盐出锅。'
      ],
      ti: '年糕容易粘锅，中途勤翻，别舍不得油。'
    },
    {
      ming: '懒蛋汤面', lei: '面条', kou: '清淡', fen: 13, guo: '汤锅',
      zhu: ['面条', '鸡蛋', '葱姜蒜'], liao: ['生抽', '香油', '盐'],
      bu: [
        '水烧开，下面条煮三分钟。',
        '磕一个鸡蛋进去，别搅，等它自己凝住。',
        '碗里放生抽香油葱花，面汤冲开，捞面进去。'
      ],
      ti: '鸡蛋下锅就别动它，蛋黄完整才算懒蛋面。'
    },
    {
      ming: '西红柿鸡蛋面', lei: '面条', kou: '酸甜', fen: 18, guo: '汤锅',
      zhu: ['面条', '西红柿', '鸡蛋'], liao: ['盐', '葱花', '香油'],
      bu: [
        '西红柿切块，锅里炒出汁，加水烧开。',
        '下面条煮三分钟，加盐调味。',
        '蛋液绕圈淋进去，停十秒再推散，撒葱花淋香油。'
      ],
      ti: '蛋液淋进去先别搅，成片才好看。'
    },
    {
      ming: '葱油拌面', lei: '面条', kou: '咸鲜', fen: 15, guo: '炒锅',
      zhu: ['面条', '葱姜蒜'], liao: ['生抽', '糖', '油'],
      bu: [
        '葱切长段，冷油下锅，小火熬到焦黄捞出一半。',
        '加生抽和糖，小火熬一分钟成葱油汁。',
        '面条煮熟捞出，浇两勺葱油汁拌匀，撒葱段。'
      ],
      ti: '葱要冷油下锅慢慢熬，急火只会发苦。'
    },
    {
      ming: '牛肉炒面', lei: '面条', kou: '重口', fen: 25, guo: '炒锅',
      zhu: ['面条', '牛肉', '青椒'], liao: ['生抽', '蚝油', '料酒'],
      bu: [
        '牛肉逆纹切片，用生抽料酒抓匀腌十分钟。',
        '面条煮到八分熟，捞出过凉水沥干。',
        '大火炒牛肉到变色盛出，炒青椒和面，回牛肉淋蚝油。'
      ],
      ti: '面煮八分就够，后面还要下锅炒。'
    },
    {
      ming: '蛋炒饭', lei: '米饭', kou: '咸鲜', fen: 10, guo: '炒锅',
      zhu: ['米饭', '鸡蛋'], liao: ['盐', '葱花', '生抽'],
      bu: [
        '隔夜饭用手抓散，别留结块。',
        '鸡蛋炒散盛出，锅里补一点油。',
        '下饭大火翻炒到粒粒分开，回鸡蛋，撒盐和葱花。'
      ],
      ti: '饭要用隔夜的，新煮的水汽重，炒不散。'
    },
    {
      ming: '香菇鸡腿焖饭', lei: '米饭', kou: '咸鲜', fen: 40, guo: '电饭煲',
      zhu: ['米饭', '鸡腿', '香菇'], liao: ['生抽', '蚝油', '姜'],
      bu: [
        '鸡腿去骨切块，用生抽蚝油姜丝腌十分钟。',
        '米洗好放进电饭煲，水比平时少一点，铺上鸡腿和香菇。',
        '按煮饭键，跳了以后焖五分钟再开盖拌匀。'
      ],
      ti: '水少一点，鸡肉自己会出水，多了就成粥。'
    },
    {
      ming: '虾仁蛋炒饭', lei: '米饭', kou: '清淡', fen: 15, guo: '炒锅',
      zhu: ['米饭', '虾', '鸡蛋'], liao: ['盐', '葱白', '生抽'],
      bu: [
        '虾仁用盐抓一下，厨房纸吸干水。',
        '虾仁下锅炒到变色盛出，鸡蛋炒散。',
        '下饭炒松，回虾和蛋，撒盐和葱白。'
      ],
      ti: '虾一定吸干再下锅，带水会溅油。'
    },
    {
      ming: '土豆炖牛肉', lei: '一锅炖', kou: '咸鲜', fen: 50, guo: '汤锅',
      zhu: ['牛肉', '土豆'], liao: ['生抽', '八角', '姜', '盐'],
      bu: [
        '牛肉切块冷水下锅焯一遍，撇掉浮沫。',
        '姜片八角炒香，下牛肉翻炒，加生抽和热水没过。',
        '小火炖三十分钟，下土豆块再炖十五分钟，收汁加盐。'
      ],
      ti: '水一次加够，中途加冷水肉会紧。'
    },
    {
      ming: '排骨炖豆角', lei: '一锅炖', kou: '咸鲜', fen: 45, guo: '汤锅',
      zhu: ['排骨', '豆角'], liao: ['生抽', '姜', '盐'],
      bu: [
        '排骨冷水下锅焯水，捞出冲净。',
        '姜片炒香，下排骨煎到微黄，加生抽和热水。',
        '炖二十分钟下豆角，再炖十五分钟，撒盐收汁。'
      ],
      ti: '豆角后放，跟排骨一起下锅会烂成泥。'
    },
    {
      ming: '排骨粉丝煲', lei: '一锅炖', kou: '咸鲜', fen: 40, guo: '汤锅',
      zhu: ['排骨', '粉丝'], liao: ['生抽', '姜', '盐'],
      bu: [
        '排骨焯水，姜片炒香后下锅煎一下。',
        '加热水和生抽，小火炖三十分钟。',
        '粉丝温水泡软，最后五分钟下锅，撒盐。'
      ],
      ti: '粉丝最后放，早放就把汤吸干了。'
    },
    {
      ming: '白菜豆腐煲', lei: '一锅炖', kou: '清淡', fen: 25, guo: '汤锅',
      zhu: ['白菜', '豆腐'], liao: ['生抽', '盐', '姜'],
      bu: [
        '豆腐切厚片，两面煎黄。',
        '白菜垫底，豆腐铺上，加姜丝和生抽。',
        '添半碗水，小火焖十分钟，撒盐。'
      ],
      ti: '白菜本身出水，水别加多。'
    },
    {
      ming: '西红柿豆腐汤', lei: '汤', kou: '清淡', fen: 15, guo: '汤锅',
      zhu: ['西红柿', '豆腐'], liao: ['盐', '葱', '香油'],
      bu: [
        '西红柿切块炒出汁。',
        '加两碗水烧开，下豆腐块煮五分钟。',
        '加盐，撒葱花，滴两滴香油。'
      ],
      ti: '豆腐下去用推的，别翻。'
    },
    {
      ming: '面粉疙瘩汤', lei: '汤', kou: '酸甜', fen: 20, guo: '汤锅',
      zhu: ['面粉', '西红柿', '鸡蛋'], liao: ['盐', '葱花'],
      bu: [
        '面粉里一点点淋水，用筷子搅成小疙瘩。',
        '西红柿炒出汁加水烧开，把疙瘩撒进去。',
        '煮三分钟，淋蛋液，撒盐和葱花。'
      ],
      ti: '水要一点一点加，一次倒多了就成大面团。'
    },
    {
      ming: '白菜豆腐汤', lei: '汤', kou: '清淡', fen: 15, guo: '汤锅',
      zhu: ['白菜', '豆腐'], liao: ['盐', '姜丝'],
      bu: [
        '白菜切段，豆腐切块。',
        '水开下姜丝和白菜，煮三分钟。',
        '下豆腐再煮三分钟，撒盐。'
      ],
      ti: '清汤别放酱油，颜色一深就不清爽了。'
    },
    {
      ming: '清蒸鱼', lei: '硬菜', kou: '清淡', fen: 25, guo: '蒸锅',
      zhu: ['鱼', '葱姜蒜'], liao: ['蒸鱼豉油', '料酒', '盐'],
      bu: [
        '鱼身两面划两刀，抹盐和料酒，肚子里塞姜片。',
        '水开上锅，大火蒸八分钟，关火焖两分钟。',
        '倒掉盘里的水，铺葱丝，淋蒸鱼豉油，浇一勺热油。'
      ],
      ti: '蒸出来的水一定要倒掉，那是腥味来源。'
    },
    {
      ming: '蒜蓉粉丝蒸虾', lei: '硬菜', kou: '咸鲜', fen: 20, guo: '蒸锅',
      zhu: ['虾', '粉丝', '葱姜蒜'], liao: ['蒜', '生抽', '油'],
      bu: [
        '粉丝温水泡软铺盘底，虾开背摆在上面。',
        '蒜末一半炸香一半生用，拌生抽铺在虾上。',
        '水开上锅蒸六分钟，出锅淋热油。'
      ],
      ti: '蒜分两次用，一半香一半冲，味道才有层次。'
    },
    {
      ming: '红烧肉', lei: '硬菜', kou: '重口', fen: 65, guo: '炒锅',
      zhu: ['五花肉', '葱姜蒜'], liao: ['冰糖', '生抽', '老抽', '料酒'],
      bu: [
        '五花肉切块焯水，捞出擦干。',
        '小火炒冰糖到褐色，下肉块裹匀上色。',
        '加料酒生抽老抽和热水，小火焖四十分钟收汁。'
      ],
      ti: '炒糖色宁浅勿深，发黑就苦了。'
    },
    {
      ming: '红烧鸡翅', lei: '硬菜', kou: '咸鲜', fen: 30, guo: '炒锅',
      zhu: ['鸡翅', '葱姜蒜'], liao: ['生抽', '老抽', '糖'],
      bu: [
        '鸡翅两面划两刀，冷水下锅焯一下。',
        '姜蒜炒香，下鸡翅煎到微黄。',
        '加生抽老抽糖和水，小火焖十五分钟收汁。'
      ],
      ti: '收汁时勤翻，糖分高容易糊底。'
    },
    {
      ming: '空气炸锅鸡翅', lei: '硬菜', kou: '咸鲜', fen: 30, guo: '空气炸锅',
      zhu: ['鸡翅'], liao: ['生抽', '蜂蜜', '黑胡椒'],
      bu: [
        '鸡翅划刀，用生抽蜂蜜黑胡椒腌二十分钟。',
        '铺进炸锅，一百八十度烤十分钟。',
        '翻面再烤八分钟，最后两分钟刷一层蜂蜜。'
      ],
      ti: '腌够时间再烤，不然只有表面有味。'
    },
    {
      ming: '凉拌木耳', lei: '凉菜', kou: '清淡', fen: 12, guo: '汤锅',
      zhu: ['木耳', '葱姜蒜'], liao: ['醋', '生抽', '香油', '糖'],
      bu: [
        '木耳冷水泡开，撕成小朵。',
        '水开下锅焯两分钟，捞出过凉水。',
        '蒜末醋生抽糖香油调成汁，浇上去拌匀。'
      ],
      ti: '木耳别用热水泡，泡出来发软没口感。'
    },
    {
      ming: '凉拌粉丝', lei: '凉菜', kou: '微辣', fen: 12, guo: '汤锅',
      zhu: ['粉丝', '葱姜蒜'], liao: ['醋', '生抽', '辣椒油'],
      bu: [
        '粉丝温水泡软，下开水烫一分钟捞出过凉。',
        '沥干水放碗里，别带汤。',
        '蒜末醋生抽辣椒油拌匀，浇上去。'
      ],
      ti: '粉丝一定沥干，带水拌出来味都被冲淡了。'
    },
    {
      ming: '凉拌白菜丝', lei: '凉菜', kou: '酸甜', fen: 15, guo: '汤锅',
      zhu: ['白菜', '粉丝'], liao: ['醋', '糖', '盐'],
      bu: [
        '白菜帮切细丝，撒盐腌十分钟挤掉水。',
        '粉丝泡软烫一下，过凉沥干。',
        '加醋和糖拌匀，放五分钟再吃。'
      ],
      ti: '腌出来的水一定挤干，不然拌完一盘汤。'
    }
  ];

  /* 时间档位换算成分钟，用来判断这道菜赶不赶得上 */
  var SHIJIAN_MIN = { '15 分钟': 15, '半小时': 35, '一小时': 65, '不赶时间': 900 };
  var REN_SHU = { '1': 1, '2': 2, '3': 3, '4': 4, '5-6': 6, '7-8': 8 };
  var BU_MING = ['shihou', 'leixing', 'kouwei', 'zhuliao', 'ren', 'shijian', 'guo'];

  var XUAN = {
    shihou: '', leixing: '', kouwei: '',
    zhuliao: [], ren: '', shijian: '', guo: []
  };

  /* 当前这一盘：cai 这道菜，lie 候选序列，i 轮到第几个，lai 怎么配出来的 */
  var PAN = { cai: null, lie: [], i: 0, lai: '' };

  var K_RECENT = 'create-recent';
  var K_PAN = 'create-pan';
  var K_GOU = 'create-gou';

  function dbDu(k, mo) {
    return (window.JX && JX.db) ? JX.db.du(k, mo) : mo;
  }
  function dbXie(k, v) {
    if (window.JX && JX.db) JX.db.xie(k, v);
  }

  function $(s, g) { return (g || document).querySelector(s); }
  function $$(s, g) { return [].slice.call((g || document).querySelectorAll(s)); }

  /* ============================================================
     二、读选择、算候选
     ============================================================ */
  function duXuan() {
    var x = { shihou: '', leixing: '', kouwei: '', zhuliao: [], ren: '', shijian: '', guo: [] };
    if (!window.JX || !JX.pai) return x;
    x.shihou = (JX.pai('shihou')[0] || '');
    x.leixing = (JX.pai('leixing')[0] || '');
    x.kouwei = (JX.pai('kouwei')[0] || '');
    x.zhuliao = JX.pai('zhuliao');
    x.ren = (JX.pai('ren')[0] || '');
    x.shijian = (JX.pai('shijian')[0] || '');
    x.guo = JX.pai('guo');
    return x;
  }

  function guoGou(caiGuo, xuanGuo) {
    if (!xuanGuo.length) return true;
    if (xuanGuo.indexOf(caiGuo) >= 0) return true;
    /* 只有一口锅：炒锅、汤锅这类最普通的锅算有 */
    if (xuanGuo.indexOf('只有一口锅') >= 0 && (caiGuo === '炒锅' || caiGuo === '汤锅')) return true;
    return false;
  }

  function deFen(cai, x) {
    var f = 0;
    if (x.leixing && cai.lei === x.leixing) f += 8;
    for (var i = 0; i < x.zhuliao.length; i++) {
      if (cai.zhu.indexOf(x.zhuliao[i]) >= 0) f += 4;
    }
    if (x.kouwei && x.kouwei !== '随便') {
      if (cai.kou === x.kouwei) f += 3;
      else if ((x.kouwei === '想吃辣但怕上火' || x.kouwei === '微辣') && cai.kou === '微辣') f += 3;
      else if (x.kouwei === '重口' && cai.kou === '咸鲜') f += 1;
      else if (x.kouwei === '想吃辣但怕上火' && cai.kou === '重口') f -= 2;
    }
    var t = SHIJIAN_MIN[x.shijian] || 0;
    if (t) {
      if (cai.fen <= t) f += 3;
      else if (cai.fen - t <= 15) f += 0;
      else f -= 3;
    }
    if (x.guo.length) f += guoGou(cai.guo, x.guo) ? 2 : -4;
    return f;
  }

  /* 匹配顺序：类型 + 主料 → 只按主料 → 都没配上就给最省事的 */
  function xuanCai(x) {
    var da = [];
    if (x.leixing && x.zhuliao.length) {
      da = CAI.filter(function (c) {
        return c.lei === x.leixing && c.zhu.some(function (z) { return x.zhuliao.indexOf(z) >= 0; });
      });
      if (da.length) return { lie: paiXu(da, x), lai: '按类型和主料配的' };
    }
    if (x.zhuliao.length) {
      da = CAI.filter(function (c) {
        return c.zhu.some(function (z) { return x.zhuliao.indexOf(z) >= 0; });
      });
      if (da.length) return { lie: paiXu(da, x), lai: '按你点的主料配的' };
    }
    if (x.leixing) {
      da = CAI.filter(function (c) { return c.lei === x.leixing; });
      if (da.length) return { lie: paiXu(da, x), lai: '按你想吃的类型配的' };
    }
    /* 什么主料都没配上：按人数给一道最省事的 */
    var ren = REN_SHU[x.ren] || 2;
    da = CAI.slice().sort(function (a, b) { return a.fen - b.fen; });
    var kuai = da.slice(0, ren >= 3 ? 6 : 4);
    return { lie: kuai, lai: '没凑上你想的，先给一道最省事的' };
  }

  function paiXu(lie, x) {
    return lie.map(function (c, i) { return { c: c, f: deFen(c, x), i: i }; })
      .sort(function (a, b) { return b.f - a.f || a.i - b.i; })
      .map(function (o) { return o.c; });
  }

  /* ============================================================
     三、画结果卡
     ============================================================ */
  function xuanWen(x) {
    var a = [];
    if (x.shihou) a.push(x.shihou);
    if (x.leixing) a.push(x.leixing);
    if (x.kouwei) a.push(x.kouwei);
    if (x.zhuliao.length) a.push(x.zhuliao.join('、'));
    if (x.ren) a.push(x.ren + ' 人');
    if (x.shijian) a.push(x.shijian);
    if (x.guo.length) a.push(x.guo.join('、'));
    return a.length ? a.join(' · ') : '什么都还没点';
  }

  function chaShenMe(cai, x) {
    var a = [];
    var ren = REN_SHU[x.ren] || 0;
    if (ren >= 5) {
      a.push('你点了 ' + x.ren + ' 人，这份按两人量写的，料按 ' + Math.ceil(ren / 2) + ' 倍买。');
    } else if (ren === 1) {
      a.push('一人量：调料先按一半放，尝了再补。');
    }
    if (x.guo.length && !guoGou(cai.guo, x.guo)) {
      a.push('还差一口' + cai.guo + '；' + (DAIYONG[cai.guo] || '换个能盖盖子的锅也行') + '。');
    }
    var t = SHIJIAN_MIN[x.shijian] || 0;
    if (t && cai.fen > t) {
      a.push('这道要 ' + cai.fen + ' 分钟，比你留的 ' + x.shijian + ' 多 ' + (cai.fen - t) + ' 分钟；先腌上再洗菜，就挤得出来。');
    }
    if (x.kouwei && x.kouwei !== '随便' && cai.kou !== x.kouwei) {
      a.push('你点的是' + x.kouwei + '，这道偏' + cai.kou + '；酱油或辣椒减一半。');
    }
    var que = cai.zhu.filter(function (z) { return x.zhuliao.indexOf(z) < 0; });
    if (que.length && x.zhuliao.length) {
      a.push('这道还要' + que.join('、') + '，你没点它，先看看冰箱有没有。');
    }
    if (!a.length) a.push('跟你点的都对得上，缺的不多，直接开火。');
    return a.slice(0, 3);
  }

  function huaJieguo(cai, x, lai) {
    var kuang = $('#jx-jieguo');
    if (!kuang) return;
    var cha = chaShenMe(cai, x);
    var h = '';
    h += '<p class="jx-jieguo-biao">给你配的 · ' + lai + '</p>';
    h += '<h3 class="jx-jieguo-ming">' + cai.ming +
      '<span class="jx-biao">' + cai.fen + ' 分钟</span>' +
      '<span class="jx-biao">' + cai.guo + '</span>' +
      '<span class="jx-biao">' + cai.lei + '</span></h3>';
    if (xuanWen(x) !== '什么都还没点') {
      h += '<p class="jx-jieguo-yong">你的选择：' + xuanWen(x) + '</p>';
    }

    h += '<div class="jx-jieguo-kuai"><h4>用料（两人量）</h4><ul>';
    cai.zhu.forEach(function (z) {
      h += '<li>' + z + '　' + (LIANG[z] || '一把') + '</li>';
    });
    cai.liao.forEach(function (l) {
      h += '<li class="jx-liao">' + l + '　适量</li>';
    });
    h += '</ul></div>';

    h += '<div class="jx-jieguo-kuai"><h4>三步做法</h4><ol class="jx-buzhou">';
    cai.bu.forEach(function (b) { h += '<li>' + b + '</li>'; });
    h += '</ol></div>';

    h += '<div class="jx-jieguo-kuai"><h4>一句实话</h4><p class="jx-ti">' + cai.ti + '</p></div>';

    h += '<div class="jx-jieguo-kuai"><h4>还差什么</h4><ul class="jx-cha">';
    cha.forEach(function (c) { h += '<li>' + c + '</li>'; });
    h += '</ul></div>';

    kuang.innerHTML = h;
    kuang.classList.remove('jx-dan');
    void kuang.offsetWidth;
    kuang.classList.add('jx-dan');
  }

  function huaJieguoKong(wen) {
    var kuang = $('#jx-jieguo');
    if (!kuang) return;
    kuang.innerHTML = '<p class="jx-jieguo-kong">' + (wen || '还没配。上面随便点两下，或者直接点「随便配一道」。') + '</p>';
  }

  /* ============================================================
     四、配一道 / 换一道
     ============================================================ */
  function pei(buHuan) {
    var x = duXuan();
    var r = xuanCai(x);
    PAN = { cai: r.lie[0], lie: r.lie, i: 0, lai: r.lai, xuan: x };
    huaJieguo(PAN.cai, x, r.lai);
    huaQingdan(PAN.cai, x);
    dbXie(K_RECENT, { ming: PAN.cai.ming, ts: Date.now() });
    huiShangci(PAN.cai.ming);
    $('#jx-cunshuo').textContent = '';
    if (buHuan) $('#jx-cun') && $('#jx-cun').focus();
  }

  function huan() {
    if (!PAN.cai) { pei(); return; }
    if (PAN.lie.length < 2) {
      /* 候选只剩一道：顺手在同类型里再抓几道，别让「换一道」原地打转 */
      var x = duXuan();
      var kuo = CAI.filter(function (c) {
        return c.lei === PAN.cai.lei && c.ming !== PAN.cai.ming;
      });
      PAN.lie = PAN.lie.concat(paiXu(kuo, x));
    }
    PAN.i = (PAN.i + 1) % PAN.lie.length;
    PAN.cai = PAN.lie[PAN.i];
    huaJieguo(PAN.cai, duXuan(), PAN.lai);
    huaQingdan(PAN.cai, duXuan());
    dbXie(K_RECENT, { ming: PAN.cai.ming, ts: Date.now() });
    $('#jx-cunshuo').textContent = '';
  }

  /* ============================================================
     五、照这个买
     ============================================================ */
  function gouList(cai) {
    var a = cai.zhu.map(function (z) {
      return { ming: z, liang: LIANG[z] || '一把', shu: '主料' };
    });
    cai.liao.forEach(function (l) {
      a.push({ ming: l, liang: '适量', shu: '调料' });
    });
    return a;
  }

  function gouKey(cai, ming) { return cai.ming + '|' + ming; }

  function gouDu() {
    var o = dbDu(K_GOU, {});
    return (o && typeof o === 'object' && !Array.isArray(o)) ? o : {};
  }

  function huaQingdan(cai, x) {
    var kuang = $('#jx-gou');
    var shu = $('#jx-gou-shu');
    if (!kuang) return;
    if (!cai) {
      kuang.innerHTML = '<p class="jx-gou-kong">配一道菜，这里就列出要买的东西。</p>';
      if (shu) shu.textContent = '还差 0 样';
      return;
    }
    var lie = gouList(cai);
    var yi = gouDu();
    var h = '';
    lie.forEach(function (o) {
      var k = gouKey(cai, o.ming);
      var gou = yi[k] === 1;
      h += '<button class="jx-gou-hang" type="button" role="checkbox" aria-checked="' + (gou ? 'true' : 'false') + '" data-gou="' + k + '">' +
        '<span class="jx-gou-kuang" aria-hidden="true"></span>' +
        '<span class="jx-gou-wen">' + o.ming + '<i>' + o.liang + '</i></span>' +
        '<span class="jx-gou-shu-biao">' + o.shu + '</span>' +
        '</button>';
    });
    kuang.innerHTML = h;
    gengXinGouShu(cai);
  }

  function gengXinGouShu(cai) {
    var shu = $('#jx-gou-shu');
    if (!shu) return;
    var c = cai || (PAN.cai);
    if (!c) { shu.textContent = '还差 0 样'; return; }
    var lie = gouList(c);
    var yi = gouDu();
    var cha = lie.filter(function (o) { return yi[gouKey(c, o.ming)] !== 1; }).length;
    shu.textContent = cha === 0 ? '都买齐了' : '还差 ' + cha + ' 样';
  }

  /* ============================================================
     六、我这一盘：存、列、点回来
     ============================================================ */
  function panDu() {
    var a = dbDu(K_PAN, []);
    return Array.isArray(a) ? a : [];
  }

  function huaPan() {
    var kuang = $('#jx-pan');
    if (!kuang) return;
    var lie = panDu();
    if (!lie.length) {
      kuang.innerHTML = '<p class="jx-pan-kong">菜盘是空的。配一道，点上面的「存进我的菜盘」。</p>';
      return;
    }
    var h = '';
    lie.forEach(function (o, i) {
      h += '<button class="jx-pan-ka" type="button" data-pan="' + i + '">' +
        o.ming + '<small>' + (o.lei || '') + ' · ' + (o.fen || '') + ' 分钟</small></button>';
    });
    kuang.innerHTML = h;
  }

  function cun() {
    if (!PAN.cai) {
      $('#jx-cunshuo').textContent = '先配一道，再存。';
      return;
    }
    var c = PAN.cai;
    var lie = panDu().filter(function (o) { return o.ming !== c.ming; });
    lie.unshift({ ming: c.ming, lei: c.lei, fen: c.fen, ts: Date.now() });
    dbXie(K_PAN, lie.slice(0, 20));
    huaPan();
    $('#jx-cunshuo').textContent = '存好了：' + c.ming + '。刷新也还在。';
  }

  function zaiRu(i) {
    var lie = panDu();
    var o = lie[i];
    if (!o) return;
    var cai = null;
    for (var k = 0; k < CAI.length; k++) if (CAI[k].ming === o.ming) { cai = CAI[k]; break; }
    if (!cai) return;
    PAN = { cai: cai, lie: [cai], i: 0, lai: '从菜盘里翻出来的', xuan: duXuan() };
    huaJieguo(cai, duXuan(), PAN.lai);
    huaQingdan(cai, duXuan());
    dbXie(K_RECENT, { ming: cai.ming, ts: Date.now() });
    huiShangci(cai.ming);
    $('#jx-jieguo').scrollIntoView({ block: 'center', behavior: 'smooth' });
  }

  /* ============================================================
     七、上次配的是哪道
     ============================================================ */
  function huiShangci(ming) {
    var p = $('#jx-shangci');
    if (!p) return;
    var o = dbDu(K_RECENT, null);
    var c = ming || (o && o.ming);
    if (!c) { p.hidden = true; return; }
    p.hidden = false;
    p.innerHTML = '上次你配的是 <b>' + c + '</b>。' +
      (ming ? '再点几下还在改这道。' : '') +
      '<button class="jx-shangci-an" type="button" id="jx-jixu">接着看这道</button>' +
      '<button class="jx-shangci-an" type="button" id="jx-chongdian">重新点</button>';
    var ji = $('#jx-jixu');
    if (ji) ji.addEventListener('click', function () {
      for (var k = 0; k < CAI.length; k++) {
        if (CAI[k].ming === c) { zaiRuMing(CAI[k]); return; }
      }
    });
    var cq = $('#jx-chongdian');
    if (cq) cq.addEventListener('click', function () { qingKong(); });
  }

  function zaiRuMing(cai) {
    PAN = { cai: cai, lie: [cai], i: 0, lai: '上次配的那道', xuan: duXuan() };
    huaJieguo(cai, duXuan(), PAN.lai);
    huaQingdan(cai, duXuan());
  }

  /* ============================================================
     八、进度、重来、随便配
     ============================================================ */
  function gengXinJindu() {
    var x = duXuan();
    var n = 0;
    if (x.shihou) n++;
    if (x.leixing) n++;
    if (x.kouwei) n++;
    if (x.zhuliao.length) n++;
    if (x.ren) n++;
    if (x.shijian) n++;
    if (x.guo.length) n++;
    var wen = $('#jx-jindu');
    if (!wen) return;
    if (!n) { wen.textContent = '已选 0 / 7 步'; return; }
    var bu = '已选 ' + n + ' / 7 步';
    if (n < 4 && x.zhuliao.length && x.zhuliao.length < 3) bu += '，主料再点两个更准';
    if (n === 7) bu += '，够配了';
    wen.textContent = bu;
  }

  function qingKong() {
    $$('.jx-xuanpian[aria-pressed="true"]').forEach(function (b) {
      b.setAttribute('aria-pressed', 'false');
    });
    PAN = { cai: null, lie: [], i: 0, lai: '' };
    huaJieguoKong();
    huaQingdan(null, null);
    gengXinJindu();
    $('#jx-cunshuo').textContent = '';
  }

  function suiBian() {
    var yuan = {
      shihou: ['早饭', '午饭', '晚饭', '宵夜', '加班回来'],
      leixing: ['面条', '米饭', '炒菜', '汤', '硬菜', '凉菜', '一锅炖'],
      kouwei: ['清淡', '微辣', '重口', '酸甜', '咸鲜'],
      ren: ['1', '2', '3', '4'],
      shijian: ['15 分钟', '半小时', '一小时', '不赶时间'],
      guo: ['炒锅', '汤锅', '蒸锅', '电饭煲', '空气炸锅']
    };
    function tiao(a) { return a[Math.floor(Math.random() * a.length)]; }
    qingKong();
    if (window.JX && JX.zhi) {
      JX.zhi('shihou', tiao(yuan.shihou));
      JX.zhi('leixing', tiao(yuan.leixing));
      JX.zhi('kouwei', tiao(yuan.kouwei));
      JX.zhi('ren', tiao(yuan.ren));
      JX.zhi('shijian', tiao(yuan.shijian));
      JX.zhi('guo', tiao(yuan.guo));
    }
    /* 主料随机点三样 */
    var zl = $$('.jx-xuanpianzu[data-jx-ming="zhuliao"] .jx-xuanpian');
    var ji = zl.slice().sort(function () { return Math.random() - 0.5; }).slice(0, 3);
    ji.forEach(function (b) { if (b.getAttribute('aria-pressed') !== 'true') b.click(); });
    pei();
    $('#jx-jieguo').scrollIntoView({ block: 'center', behavior: 'smooth' });
  }

  /* ============================================================
     九、接线
     ============================================================ */
  function jie() {
    /* 芯片：任何一组选完，进度跟着变；配得起来就自动给一版 */
    document.addEventListener('fanlai:jx', function () {
      gengXinJindu();
      var x = duXuan();
      if (x.leixing || x.zhuliao.length) pei();
    });

    var anPei = $('#jx-pei');
    if (anPei) anPei.addEventListener('click', function () {
      pei();
      $('#jx-jieguo').scrollIntoView({ block: 'center', behavior: 'smooth' });
    });

    var anHuan = $('#jx-huan');
    if (anHuan) anHuan.addEventListener('click', huan);

    var anCun = $('#jx-cun');
    if (anCun) anCun.addEventListener('click', cun);

    var anSb = $('#jx-suibian');
    if (anSb) anSb.addEventListener('click', suiBian);

    var anQ = $('#jx-qing');
    if (anQ) anQ.addEventListener('click', function () {
      qingKong();
      huiShangci(null);
    });

    /* 清单：点一行划一样 */
    var kuangGou = $('#jx-gou');
    if (kuangGou) kuangGou.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.jx-gou-hang') : null;
      if (!b) return;
      var k = b.getAttribute('data-gou');
      var o = gouDu();
      if (o[k] === 1) delete o[k]; else o[k] = 1;
      dbXie(K_GOU, o);
      b.setAttribute('aria-checked', o[k] === 1 ? 'true' : 'false');
      gengXinGouShu(PAN.cai);
    });

    var anGq = $('#jx-gou-qing');
    if (anGq) anGq.addEventListener('click', function () {
      if (!PAN.cai) return;
      var o = gouDu();
      gouList(PAN.cai).forEach(function (x) { delete o[gouKey(PAN.cai, x.ming)]; });
      dbXie(K_GOU, o);
      huaQingdan(PAN.cai, duXuan());
    });

    /* 菜盘：点一张调回来，清空整盘 */
    var kuangPan = $('#jx-pan');
    if (kuangPan) kuangPan.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.jx-pan-ka') : null;
      if (!b) return;
      zaiRu(Number(b.getAttribute('data-pan')));
    });

    var anPq = $('#jx-pan-qing');
    if (anPq) anPq.addEventListener('click', function () {
      dbXie(K_PAN, []);
      huaPan();
      $('#jx-cunshuo').textContent = '菜盘清空了。';
    });

    gengXinJindu();
    huaPan();
    huaQingdan(null, null);
    huiShangci(null);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', jie);
  else jie();
})();
