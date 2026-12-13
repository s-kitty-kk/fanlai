/* ================================================================
   饭来 · 六页共用的页面交互
   写法说明：按课堂示例，整段包在 IIFE 里，内部一律用 var、function、
   for 循环和 addEventListener；不用框架，也不用打包工具。
   数据说明：caipinBiao 里的菜名来自本人照片标题；caipu.js 里的做法是
   AI 协助整理的家常参考方案，不是本人的原始菜谱。
   ================================================================ */
(function () {
  'use strict';

  /* ---------- 元素查询的小工具 ---------- */
  // 和课堂 main.js 一样，用 $ 和 $$ 少写一截 document.querySelector
  var $ = function (xuanZe, genJie) {
    return (genJie || document).querySelector(xuanZe);
  };
  var $$ = function (xuanZe, genJie) {
    return Array.prototype.slice.call((genJie || document).querySelectorAll(xuanZe));
  };

  /* ---------- 照片数据 ---------- */
  // 一条记录对应一张实拍；changjingCanShu 用来分到单人、搭伙、年夜饭三类列表
  var caipinBiao = [
    {
      bianhao: 'hotpot',
      mingzi: '麻辣香锅自留款',
      changjingFen: 'quanbu'
    },
    {
      bianhao: 'lazy-stew',
      mingzi: '单人懒蛋烩面',
      changjingFen: 'danren'
    },
    {
      bianhao: 'big-chicken',
      mingzi: '2-3人餐：康康大盘鸡（可吃米可下面）+空心菜+绿豆芽+西瓜',
      changjingFen: 'dahuo'
    },
    {
      bianhao: 'new-year-family',
      mingzi: '合家欢乐年夜饭-老少皆宜大快朵颐',
      changjingFen: 'nianyefan'
    },
    {
      bianhao: 'lazy-soup',
      mingzi: '单人懒蛋汤面条',
      changjingFen: 'danren'
    },
    {
      bianhao: 'personal',
      mingzi: '个人小食：汤面条+辣椒炒肉',
      changjingFen: 'danren'
    },
    {
      bianhao: 'two',
      mingzi: '双人成行：空心菜，土豆香菇，康康小炒鸡',
      changjingFen: 'dahuo'
    },
    {
      bianhao: 'new-year-kids',
      mingzi: '年夜饭小孩版',
      changjingFen: 'nianyefan'
    },
    {
      bianhao: 'new-year-together',
      mingzi: '年夜饭四世同堂版',
      changjingFen: 'nianyefan'
    },
    {
      bianhao: 'steamed',
      mingzi: '宇宙无敌好吃蒸面条：比外面卖的好吃',
      changjingFen: 'quanbu'
    },
    {
      bianhao: 'marinated-fish',
      mingzi: '超绝酸菜鱼',
      changjingFen: 'quanbu'
    },
    {
      bianhao: 'four-plates',
      mingzi: '四菜无汤：茄子豆角+秋葵+黄豆芽豆腐+康康小炒鸡',
      changjingFen: 'quanbu'
    },
    {
      bianhao: 'dinner',
      mingzi: 'Dinner套餐：秋葵，热豆腐，空心菜，土豆',
      changjingFen: 'quanbu'
    },
    {
      bianhao: 'hungry',
      mingzi: '不让减肥餐',
      changjingFen: 'quanbu'
    },
    {
      bianhao: 'flatbread',
      mingzi: '不饿套餐：主要就吃小油馍',
      changjingFen: 'quanbu'
    },
    {
      bianhao: 'steak',
      mingzi: '四人吃不饱系列：牛排+火鸡面',
      changjingFen: 'dahuo'
    },
    {
      bianhao: 'starch-noodles',
      mingzi: '巨好吃的粉浆面条',
      changjingFen: 'quanbu'
    },
    {
      bianhao: 'duck',
      mingzi: '干锅鸭没干+面',
      changjingFen: 'quanbu'
    },
    {
      bianhao: 'chef-table',
      mingzi: '康康匠心之餐：西兰花虾仁+干煸辣椒再干煸肉+空心菜+清蒸鲈鱼+apple',
      changjingFen: 'quanbu'
    },
    {
      bianhao: 'secret',
      mingzi: '康康秘制烩面-出锅了',
      changjingFen: 'quanbu'
    },
    {
      bianhao: 'oysters',
      mingzi: '清蒸生蚝：我调的料巨好吃',
      changjingFen: 'quanbu'
    },
    {
      bianhao: 'perch',
      mingzi: '清蒸鲈鱼，云南菌子，空心菜，南瓜，茄子，热豆腐',
      changjingFen: 'quanbu'
    },
    {
      bianhao: 'sauce-mild',
      mingzi: '独家配方之康康版炸酱面（不辣）',
      changjingFen: 'quanbu'
    },
    {
      bianhao: 'sauce-hot',
      mingzi: '独家配方之康康版炸酱面（辣）',
      changjingFen: 'quanbu'
    },
    {
      bianhao: 'lamb',
      mingzi: '羊排，生菜，辣椒炒肉',
      changjingFen: 'quanbu'
    },
    {
      bianhao: 'noodles-soup',
      mingzi: '超级无敌爆炸好吃的蒸面条+爱之丸子汤',
      changjingFen: 'quanbu'
    },
    {
      bianhao: 'fish-noodles',
      mingzi: '酸菜鱼+烩面（买的酸菜鱼料包）',
      changjingFen: 'quanbu'
    },
    {
      bianhao: 'lazy-again',
      mingzi: '单人懒蛋烩面',
      changjingFen: 'danren'
    }
  ];

  // 【超纲】localStorage 用来跨页面保存收藏，课堂样例里没有这组持久化接口
  // 收藏按身份分桶：
  //   fanlai-shoucangBiao-v2:<身份>  当前账号（没登录时身份是 guest）
  //   fanlai-shoucangBiao-v1         改版前全站共用的那一份，只当「还没认领的老收藏」读
  //   fanlai-shoucang-v1-guishu      老收藏被谁认领了；认领之后别的身份不再读它
  // 这样老师浏览器里原来那份收藏不会消失，登录后点一下「认领」就并到账号名下。
  var cunchangJian = 'fanlai-shoucangBiao-v1';
  var guishuJian = 'fanlai-shoucang-v1-guishu';
  var tongQian = 'fanlai-shoucangBiao-v2:';

  // 没登录时返回空串，收藏就落在老键 v1 上——老师现在浏览器里那份原样不动
  function dangqianShenFen() {
    try { return localStorage.getItem('fanlai-dangqian') || ''; } catch (e) { return ''; }
  }

  function tongJian(shenFen) {
    return shenFen ? tongQian + shenFen : cunchangJian;
  }

  function duWen(jian) {
    try { return localStorage.getItem(jian) || ''; } catch (e) { return ''; }
  }

  // 读一个桶；没写过这个键返回 null，和「写过但是空的」区分开
  function duTong(jian) {
    var yuan = duWen(jian);
    if (!yuan) return null;
    try { return JSON.parse(yuan); } catch (e) { return null; }
  }

  function cunTong(jian, lie) {
    try { localStorage.setItem(jian, JSON.stringify(lie)); return true; } catch (e) { return false; }
  }

  // 面食按照片里实际记录的一餐归类，不用菜名里的单字猜
  var mianshiHao = ['lazy-stew', 'lazy-soup', 'personal', 'big-chicken', 'steamed', 'steak', 'starch-noodles',
    'duck', 'flatbread', 'secret', 'sauce-mild', 'sauce-hot', 'noodles-soup', 'fish-noodles', 'lazy-again'];

  /* ---------- 地址参数 ---------- */
  // 【超纲】decodeURIComponent 用来还原链接里带中文或空格的参数，课堂样例未出现
  // 读 ?type= 和 ?q= 两个参数，不改写浏览器地址栏
  function duCanShu(canShuMing) {
    var canShuZu = window.location.search.substring(1).split('&');
    for (var i = 0; i < canShuZu.length; i++) {
      var dengHao = canShuZu[i].indexOf('=');
      var jian = dengHao === -1 ? canShuZu[i] : canShuZu[i].substring(0, dengHao);
      var wenZi = dengHao === -1 ? '' : canShuZu[i].substring(dengHao + 1);
      try {
        if (decodeURIComponent(jian.replace(/\+/g, ' ')) === canShuMing) {
          return decodeURIComponent(wenZi.replace(/\+/g, ' '));
        }
      } catch (cuoWu) {
        // 格式不完整的参数跳过，后面的照常读取
      }
    }
    return '';
  }

  var changjingCanShu = duCanShu('type');
  var fenleiLie = ['danren', 'dahuo', 'nianyefan', 'mianshi'];
  var dangqianFenlei = fenleiLie.indexOf(changjingCanShu) !== -1 ? changjingCanShu : 'quanbu';
  // 菜品档案分页：一页九张，三列正好三行
  var dangqianYe = 1;
  var meiYeTiao = 9;
  var danganJieGuo = [];
  var shoucangBiao = duShoucang();
  var tanchuang = document.getElementById('caipintanchuang');
  var dangqianCaipin = null;
  var tanchuangDakai = null;
  var tishiJishi;

  /* ---------- 文字转义 ---------- */
  // 把菜名里的 & < > " ' 换成安全字符，避免拼进 innerHTML 后出错
  function zhuanYi(wenZi) {
    return ('' + wenZi).replace(/[&<>"']/g, function (fuHao) {
      var ziDian = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
      return ziDian[fuHao];
    });
  }

  /* ---------- 本地收藏的读写 ---------- */
  // 【超纲】JSON.parse 和 localStorage.getItem 负责读回上次存下的收藏，异常时当空数组
  // 只保留能对上照片 bianhao 的项，顺手去重
  function qingXiShouCang(lie) {
    var zhengJie = [];
    // 用 typeof 判一下长度字段，拿到不是数组就当空处理
    if (!lie || typeof lie.length !== 'number') return zhengJie;
    for (var i = 0; i < lie.length; i++) {
      var yiZhi = false;
      for (var j = 0; j < caipinBiao.length; j++) {
        if (caipinBiao[j].bianhao === lie[i]) yiZhi = true;
      }
      if (yiZhi && zhengJie.indexOf(lie[i]) === -1) zhengJie.push(lie[i]);
    }
    return zhengJie;
  }

  // 读本机收藏：有自己那份就用自己那份；没有的话，把还没人认领的老收藏先当自己的
  function duShoucang() {
    var shen = dangqianShenFen();
    var ziJi = duTong(tongJian(shen));
    if (ziJi) return qingXiShouCang(ziJi);
    if (!shen) return [];
    // 刚登录、自己还没有桶：老收藏如果没被别人认领，先按自己的显示，认领之后才落盘
    var gui = duWen(guishuJian);
    if (!gui || gui === shen) return qingXiShouCang(duTong(cunchangJian) || []);
    return [];
  }

  function cunShoucang(lie) {
    return cunTong(tongJian(dangqianShenFen()), lie);
  }

  function zhaoCaipin(bianhao) {
    for (var i = 0; i < caipinBiao.length; i++) {
      if (caipinBiao[i].bianhao === bianhao) return caipinBiao[i];
    }
    return null;
  }

  function zhaoCaipu(bianhao) {
    for (var i = 0; i < caipuKu.length; i++) {
      if (caipuKu[i].bianhao === bianhao) return caipuKu[i];
    }
    return null;
  }

  /* ---------- 菜名和菜卡 ---------- */
  // 保留原菜名；档案里有重名照片时补一个区分标签
  function tupianHao(caipin) {
    if (caipin.bianhao === 'lazy-stew') return '第 1 张实拍';
    if (caipin.bianhao === 'lazy-again') return '第 2 张实拍';
    return '';
  }

  function caipinBiaoTi(caipin) {
    var bianHaoCi = tupianHao(caipin);
    return caipin.mingzi + (bianHaoCi ? '（' + bianHaoCi + '）' : '');
  }

  // 一张菜卡的 HTML，图片、菜名、收藏按钮各管一段
  function zuoKaPian(caipin) {
    var yiShoucang = shoucangBiao.indexOf(caipin.bianhao) !== -1;
    var shoucangZhi = yiShoucang ? 'true' : 'false';
    var changjingMing = caipin.changjingFen === 'danren' ? shuoWen('单人记录') :
      caipin.changjingFen === 'dahuo' ? shuoWen('标题标注人数') :
      caipin.changjingFen === 'nianyefan' ? shuoWen('年夜饭记录') : shuoWen('人数未记');
    var bianHaoCi = tupianHao(caipin);
    return '<article class="caipinka">' +
      '<h3><button class="dakai" type="button" data-dakai="' + zhuanYi(caipin.bianhao) + '"' +
      ' aria-label="看照片和参考做法：' + zhuanYi(caipinBiaoTi(caipin)) + '">' +
      '<span class="caipintukuang">' +
      '<img class="caipintu" src="img/' + zhuanYi(caipin.bianhao) + '-small.webp" alt=""' +
      ' loading="lazy" decoding="async">' +
      '</span>' +
      '<span class="caipinming">' + zhuanYi(caiMingWen(caipin.mingzi)) + '</span></button></h3>' +
      '<button class="caipinshoucang" type="button" data-shoucang="' + zhuanYi(caipin.bianhao) + '"' +
      ' aria-pressed="' + shoucangZhi + '" aria-label="收藏：' + zhuanYi(caipinBiaoTi(caipin)) + '">' +
      (yiShoucang ? '♥' : '♡') + '</button>' +
      '<p class="caipinfuzhu">' + changjingMing + (bianHaoCi ? ' · ' + bianHaoCi : '') + ' · ' + shuoWen('看参考做法') + '</p>' +
      '</article>';
  }

  /* ---------- 筛选 ---------- */
  // 搜索框和分类按钮同时生效，两个条件都满足才留下
  function shaiDangan() {
    var sousuoKuang = document.getElementById('caipinsousuo');
    var canShuZu = sousuoKuang ? sousuoKuang.value.trim().toLowerCase() : '';
    var jieGuo = [];
    for (var i = 0; i < caipinBiao.length; i++) {
      var changjingOk = false;
      if (dangqianFenlei === 'quanbu') {
        changjingOk = true;
      } else if (dangqianFenlei === 'mianshi') {
        changjingOk = mianshiHao.indexOf(caipinBiao[i].bianhao) !== -1;
      } else {
        changjingOk = caipinBiao[i].changjingFen === dangqianFenlei;
      }
      var mingziOk = !canShuZu || caipinBiao[i].mingzi.toLowerCase().indexOf(canShuZu) !== -1;
      if (changjingOk && mingziOk) jieGuo.push(caipinBiao[i]);
    }
    return jieGuo;
  }

  /* ---------- 列表渲染 ---------- */
  // 每个带 data-caipin-liebiao 的盒子各自取数据，渲染完再逐张绑事件
  function ranLieBiao(zhiMing) {
    var lieBiaoZu = $$('[data-caipin-liebiao]');
    for (var i = 0; i < lieBiaoZu.length; i++) {
      var heZi = lieBiaoZu[i];
      var fenLei = heZi.getAttribute('data-caipin-liebiao');
      if (zhiMing && zhiMing !== fenLei) continue;
      var xiangMu = [];
      var shouyeHao = ['big-chicken', 'lazy-soup', 'new-year-family', 'secret'];
      for (var j = 0; j < caipinBiao.length; j++) {
        var caipin = caipinBiao[j];
        if (fenLei === 'shouye' && shouyeHao.indexOf(caipin.bianhao) !== -1) {
          xiangMu.push(caipin);
        } else if ((fenLei === 'danren' || fenLei === 'dahuo' || fenLei === 'nianyefan') && caipin.changjingFen === fenLei) {
          xiangMu.push(caipin);
        } else if (fenLei === 'shoucang' && shoucangBiao.indexOf(caipin.bianhao) !== -1) {
          xiangMu.push(caipin);
        }
      }
      if (fenLei === 'dangan') {
        xiangMu = shaiDangan();
        danganJieGuo = xiangMu;
      }
      var yeXiang = xiangMu;
      if (fenLei === 'dangan') {
        var zongYeShu = Math.max(1, Math.ceil(xiangMu.length / meiYeTiao));
        if (dangqianYe > zongYeShu) dangqianYe = zongYeShu;
        if (dangqianYe < 1) dangqianYe = 1;
        var qiShiHang = (dangqianYe - 1) * meiYeTiao;
        yeXiang = xiangMu.slice(qiShiHang, qiShiHang + meiYeTiao);
      }
      var pianDuan = '';
      for (var k = 0; k < yeXiang.length; k++) pianDuan += zuoKaPian(yeXiang[k]);
      heZi.innerHTML = pianDuan;

      // 每张菜卡单独绑事件，和课堂的 getElementById + addEventListener 一个路数
      var dakaiAnniu = $$('[data-dakai]', heZi);
      for (var a = 0; a < dakaiAnniu.length; a++) {
        dakaiAnniu[a].addEventListener('click', function () {
          dakaiCaipin(this.getAttribute('data-dakai'), this);
        });
      }
      var shoucangAnniu = $$('[data-shoucang]', heZi);
      for (var b = 0; b < shoucangAnniu.length; b++) {
        shoucangAnniu[b].addEventListener('click', function () {
          qieShoucang(this.getAttribute('data-shoucang'));
        });
      }

      if (fenLei === 'shoucang') {
        var kong = document.getElementById('shoucangkong');
        var gaiYao = document.getElementById('shoucanggaiyao');
        if (kong) kong.hidden = xiangMu.length > 0;
        if (gaiYao) {
          gaiYao.textContent = xiangMu.length ?
            '收藏夹里有 ' + xiangMu.length + ' 道，想撤回就再点一次爱心。' :
            '收藏夹还空着，先去挑一道想再吃的。';
        }
      }

      if (fenLei === 'dangan') {
        var sousuoNei = document.getElementById('caipinsousuo');
        var chongZhi = document.getElementById('chongzhifenlei');
        if (chongZhi) chongZhi.disabled = !sousuoNei.value && dangqianFenlei === 'quanbu';
        var qingKong = document.getElementById('qingkongsousuo');
        if (qingKong) qingKong.disabled = !sousuoNei.value;
        var fenleiAnniu = $$('[data-fenlei]');
        for (var c = 0; c < fenleiAnniu.length; c++) {
          var xuanZhong = fenleiAnniu[c].getAttribute('data-fenlei') === dangqianFenlei;
          if (xuanZhong) {
            fenleiAnniu[c].classList.add('xuanzhong');
          } else {
            fenleiAnniu[c].classList.remove('xuanzhong');
          }
          fenleiAnniu[c].setAttribute('aria-pressed', xuanZhong ? 'true' : 'false');
        }
        var danganKong = document.getElementById('dangankong');
        var lieBiaoWei = document.getElementById('liebiaowei');
        var jiShu = document.getElementById('jieguoshu');
        if (danganKong) danganKong.hidden = xiangMu.length > 0;
        var zongYe = Math.max(1, Math.ceil(xiangMu.length / meiYeTiao));
        if (lieBiaoWei) lieBiaoWei.hidden = xiangMu.length === 0 || dangqianYe < zongYe;
        huaFenYe(xiangMu.length);
        if (jiShu) {
          jiShu.textContent = xiangMu.length ?
            shuoWen('找到') + ' ' + xiangMu.length + ' ' + shuoWen('条记录，挑中哪道算哪道。') :
            shuoWen('没搜着这道，换个短菜名试试。');
        }
      }
    }

    var changjingShu = $$('[data-changjing-shu]');
    for (var m = 0; m < changjingShu.length; m++) {
      var heJi = 0;
      for (var n = 0; n < caipinBiao.length; n++) {
        if (caipinBiao[n].changjingFen === changjingShu[m].getAttribute('data-changjing-shu')) heJi++;
      }
      changjingShu[m].textContent = '' + heJi;
    }
    gengXinShoucangShu();
  }

  // 头部和弹窗里的收藏数字一起更新
  function gengXinShoucangShu() {
    var jiShuBiao = $$('[data-shoucang-shu]');
    for (var i = 0; i < jiShuBiao.length; i++) jiShuBiao[i].textContent = '' + shoucangBiao.length;
    var yetouLianjie = $('.yetoushoucang');
    if (yetouLianjie) yetouLianjie.setAttribute('aria-label', '我的收藏，共 ' + shoucangBiao.length + ' 条');
  }

  /* ---------- 收藏提示 ---------- */
  // 弹窗开着就提示在弹窗里，否则用页面底部的状态条，几秒后自己收回去
  function shoucangTishi(tiShiWen, shiBai) {
    var zaiTanchuang = tanchuang && tanchuang.hasAttribute('open');
    var zhuangTai = document.getElementById(zaiTanchuang ? 'tanchuangtishi' : 'shoucangzhuangtai');
    if (!zhuangTai) return;
    clearTimeout(tishiJishi);
    zhuangTai.textContent = tiShiWen;
    zhuangTai.hidden = false;
    if (shiBai) {
      zhuangTai.classList.add('cuowu');
    } else {
      zhuangTai.classList.remove('cuowu');
    }
    if (!zaiTanchuang) {
      tishiJishi = setTimeout(function () {
        zhuangTai.hidden = true;
        zhuangTai.classList.remove('cuowu');
      }, shiBai ? 5000 : 2600);
    }
  }

  /* ---------- 收藏开关 ---------- */
  // 【超纲】JSON.stringify 和 localStorage.setItem 负责把收藏写回本机，课堂样例未出现
  // 先写存储，写成功再改页面状态；普通菜卡只换爱心，不打断焦点
  function qieShoucang(bianhao) {
    var yiShoucang = shoucangBiao.indexOf(bianhao) === -1;
    var xiaYiShu = [];
    for (var i = 0; i < shoucangBiao.length; i++) {
      if (shoucangBiao[i] !== bianhao) xiaYiShu.push(shoucangBiao[i]);
    }
    if (yiShoucang) xiaYiShu.push(bianhao);
    if (!cunShoucang(xiaYiShu)) {
      shoucangTishi('浏览器这次没收住，收藏保持原样；检查存储设置后再试。', true);
      return;
    }
    shoucangBiao = xiaYiShu;

    var lieBiao = $('[data-caipin-liebiao="shoucang"]');
    if (lieBiao) {
      var kongZhiBiao = $$('[data-shoucang]', lieBiao);
      var shanChuWei = 0;
      for (var j = 0; j < kongZhiBiao.length; j++) {
        if (kongZhiBiao[j].getAttribute('data-shoucang') === bianhao) shanChuWei = j;
      }
      ranLieBiao('shoucang');
      kongZhiBiao = $$('[data-shoucang]', lieBiao);
      var xiaYiWei = Math.min(shanChuWei, kongZhiBiao.length - 1);
      var beiYong = kongZhiBiao[xiaYiWei] || $('#shoucangkong a');
      if (tanchuang && tanchuang.hasAttribute('open')) {
        if (tanchuangDakai && !document.body.contains(tanchuangDakai)) tanchuangDakai = beiYong;
      } else if (beiYong) {
        beiYong.focus();
      }
    } else {
      var quanBuAnniu = $$('[data-shoucang]');
      for (var k = 0; k < quanBuAnniu.length; k++) {
        if (quanBuAnniu[k].getAttribute('data-shoucang') === bianhao) {
          quanBuAnniu[k].setAttribute('aria-pressed', yiShoucang ? 'true' : 'false');
          quanBuAnniu[k].textContent = yiShoucang ? '♥' : '♡';
        }
      }
    }
    gengXinShoucangShu();
    gengXinTanchuang();
    shoucangTishi(yiShoucang ? '收进收藏小本本了。' : '从小本本里拿出来了。', false);
  }

  // 配菜和操作上的几句话，按菜的类别给
  function dapeiJianyi(caipin) {
    var caiMing = caipin.mingzi;
    if (/鱼|生蚝|虾/.test(caiMing)) return '可配清淡蔬菜或米饭；海鲜口味与同桌菜品按实际情况调整。';
    if (/面|粉|油馍/.test(caiMing)) return '可加一份青菜或蛋类，搭配和份量按个人食量及手边食材调整。';
    if (/年夜饭|四菜|Dinner|匠心之餐/.test(caiMing)) return '多人同桌可安排一份主食和清淡蔬菜，避免每道菜都用重口味。';
    if (/香锅|大盘鸡|鸭|羊排|牛排|炒肉/.test(caiMing)) return '这类口味较浓的菜可搭清爽蔬菜或水果，别整桌都是重口。';
    return '可配一份清爽蔬菜和主食，按手边现有的料凑。';
  }

  function chufangTieshi(caipin) {
    var caiMing = caipin.mingzi;
    if (/鱼|生蚝|虾/.test(caiMing)) return '海鲜要充分加热至熟；包装料包的用水和时间以说明为准。';
    if (/豆角/.test(caiMing)) return '豆角先充分加热至熟，再与其他食材合炒并调味。';
    if (/面|粉|油馍/.test(caiMing)) return '面条分批下锅、边煮边拨散；时间按面坯厚度和包装说明调整。';
    return '先处理较耐煮的食材，再放易熟蔬菜；出锅前尝味，酌量补调味。';
  }

  /* ---------- 做法详情 ---------- */
  // 用量文字拆成「名字 / 数字 / 单位 / 括号备注」，拆不出来的按口味处理
  var HAN_SHU = { 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10 };
  var DAN_WEI = ['小把', '毫升', '千克', '茶匙', '汤匙', '个', '只', '根', '朵', '瓣', '片', '块',
    '张', '条', '颗', '粒', '枚', '袋', '包', '份', '把', '克', '升', '杯', '碗', '斤', '勺', '撮', '盒', '罐'];
  var YONG_LIANG = new RegExp('^(.*?)\\s*(\\d+(?:\\.\\d+)?|[一二两三四五六七八九十半])\\s*(' +
    DAN_WEI.join('|') + ')\\s*(.*)$');
  var KE_SHU = /个|只|根|朵|瓣|片|块|条|颗|粒|枚/;

  // 把「鸡翅 4 个」拆开；「洋葱半个」「盐约 2 克」也认得
  function fenJieYongLiang(wen) {
    var pi = wen.match(YONG_LIANG);
    if (!pi) return null;
    var shu;
    if (pi[2] === '半') shu = 0.5;
    else if (HAN_SHU[pi[2]]) shu = HAN_SHU[pi[2]];
    else shu = parseFloat(pi[2]);
    if (!shu || isNaN(shu)) return null;
    var qian = pi[1].replace(/[，,、\s]+$/, '').trim();
    var yue = '';
    if (/约$/.test(qian)) { yue = '约 '; qian = qian.replace(/约$/, '').trim(); }
    return { qian: qian, shu: shu, danwei: pi[3], hou: pi[4].trim(), yue: yue };
  }

  // 换算后取个像人定的数：克和毫升按 5 取整，个数按半个取整，最少半个
  function zhengLiang(shu, danwei) {
    if (danwei === '克' || danwei === '毫升') {
      if (shu < 20) return Math.max(1, Math.round(shu));
      return Math.max(5, Math.round(shu / 5) * 5);
    }
    if (danwei === '千克' || danwei === '升') return Math.max(0.1, Math.round(shu * 10) / 10);
    if (danwei === '袋' || danwei === '包' || danwei === '盒' || danwei === '罐') return Math.max(1, Math.round(shu));
    return Math.max(0.5, Math.round(shu * 2) / 2);
  }

  // 半个、1 个半这种写法更像做饭的人说话
  function geShiLiang(shu, danwei) {
    var zhi = zhengLiang(shu, danwei);
    if (KE_SHU.test(danwei) && zhi % 1 === 0.5) {
      var zheng = Math.floor(zhi);
      return zheng === 0 ? '半' + danwei : zheng + ' ' + danwei + '半';
    }
    return zhi + ' ' + danwei;
  }

  // 一条用量按人数换算，返回可以塞进列表的三段：名字、数量、备注
  function huaSuanYongLiang(wen, ren, jishu) {
    var pi = fenJieYongLiang(wen);
    if (!pi) {
      var ming = wen;
      var biao = '按口味';
      var wei = wen.match(/^(.*?)(少许|适量|一点点)(（[^）]*）)?$/);
      if (wei && wei[1]) {
        ming = wei[1].trim();
        biao = wei[2] + '，按口味';
        if (wei[3]) ming += wei[3];
      } else if (/按包装|按说明/.test(wen)) biao = '按包装';
      else if (/按人数|按饭量|按库存/.test(wen)) biao = '按饭量';
      // 「盐、胡椒各少许」拆开后会剩下一个孤零零的「各」，去掉它
      ming = ming.replace(/^各/, '').replace(/各$/, '');
      return { ming: ming, shu: '', zhu: biao };
    }
    var biLi = ren / (jishu || 1);
    var beiZhu = pi.hou;
    // 括号里的「约 1.2 千克」也要跟着人数走，不然会出现「1 只半（约 1.2 千克）」
    if (beiZhu && ren !== jishu) {
      beiZhu = beiZhu.replace(/(约\s*)([\d.]+)\s*(千克|克|毫升|升)/, function (quan, qianZhui, shuZi, danWei) {
        return qianZhui + zhengLiang(parseFloat(shuZi) * biLi, danWei) + ' ' + danWei;
      });
    }
    return {
      ming: pi.qian,
      shu: pi.yue + geShiLiang(pi.shu * biLi, pi.danwei),
      zhu: beiZhu
    };
  }

  // 一条里可能挤了好几样（姜 4 片、蒜 4 瓣），先按顿号拆开再各算各的
  function shengChengQingDan(caipuXiang, ren) {
    var jishu = caipuXiang.jishu || 2;
    var fen = [[
      '准备食材', caipuXiang.zhunbei
    ], [
      '调味配料', caipuXiang.tiaowei
    ]];
    var he = '';
    for (var i = 0; i < fen.length; i++) {
      var hang = '';
      for (var j = 0; j < fen[i][1].length; j++) {
        var duan = String(fen[i][1][j]).split('、');
        for (var k = 0; k < duan.length; k++) {
          var tiao = huaSuanYongLiang(duan[k], ren, jishu);
          if (!tiao.ming) continue;
          // 名字里已经带了「按口味」，就不再重复标一行备注
          if (tiao.zhu && tiao.ming.indexOf(tiao.zhu) !== -1) tiao.zhu = '';
          hang += '<li><span class="shicaiming">' + zhuanYi(shiCaiMing(tiao.ming)) + waiCai(tiao.ming) + '</span>' +
            (tiao.shu ? '<span class="shicaishu">' + zhuanYi(waiLiang(tiao.shu)) + '</span>' : '') +
            (tiao.zhu ? '<span class="shicaizhu">' + zhuanYi(tiao.zhu) + '</span>' : '') + '</li>';
        }
      }
      he += '<section class="shicaikuai"><h3>' + shuoWen(fen[i][0]) + '</h3><ul>' + hang + '</ul></section>';
    }
    return he;
  }

  // ---------- 语言小工具 ----------
  // 食材名：日语模式直接换成日文（不然会出现「鸡腿肉鶏もも肉」这种并排），
  // 英语模式保留中文打底、外文跟在后面，方便两边对照
  function shiCaiMing(zh) {
    if (!window.YUYAN) return zh;
    if (window.YUYAN.xianzai() !== 'ja') return zh;
    return window.YUYAN.cai(zh) || zh;
  }

  // 菜名走单独的菜名表，翻不出来就原样返回
  function caiMingWen(zh) {
    if (window.YUYAN && window.YUYAN.caiming) return window.YUYAN.caiming(zh);
    return zh;
  }

  function shuoWen(zhong) {
    return window.YUYAN ? YUYAN.t(zhong) : zhong;
  }

  function waiCai(ming) {
    if (!window.YUYAN) return '';
    if (window.YUYAN.xianzai() === 'ja') return '';
    var wai = YUYAN.cai(ming);
    return wai ? '<em class="waiti">' + zhuanYi(wai) + '</em>' : '';
  }

  function waiLiang(shu) {
    return window.YUYAN ? YUYAN.liang(shu) : shu;
  }

  function waiDongZuo(wen) {
    if (!window.YUYAN || YUYAN.xianzai() === 'zh') return '';
    var dong = YUYAN.dongzuo(wen);
    return dong ? '<span class="buzhoudongzuo">' + zhuanYi(dong) + '</span>' : '';
  }

  function shuaYuyan() {
    if (window.YUYAN) YUYAN.shua();
  }

  // 换语言后，把数据渲染出来的部分重新画一遍，动态文案才会跟着换
  document.addEventListener('fanlai:yuyan', function () {
    ranLieBiao();
    gengXinShoucangShu();
    if (tanchuang && tanchuang.open && dangqianCaipuHao) {
      var hao = dangqianCaipuHao;
      xianShiZuofa(hao);
    }
    // 详情页也要跟着换语言
    if (document.getElementById('xiangqing')) xuanRanXiangQing();
  });

  // 步骤标题取第一小句，太长就掐掉
  function buZhouBiaoTi(wen) {
    var ti = String(wen).split(/[，。；]/)[0].replace(/^[，、\s]+/, '');
    if (ti.length > 18) {
      // 切在数字中间会读成「约 300 …」，往回退到数字前面
      ti = ti.slice(0, 18).replace(/\s+$/, '').replace(/[\d.]+$/, '').replace(/[约、，\s]+$/, '') + '…';
    }
    return ti;
  }

  // 每步配一句小提示：先按关键词挑，挑不到就轮着给
  var TI_SHI_GUI = [
    [/焯/, '水开再下锅，血沫撇干净，汤才不腥。'],
    [/腌/, '腌十来分钟就够，别贪久，肉会发紧。'],
    [/煎/, '锅烧热再放油，下锅后别急着翻，能动了自然会脱锅。'],
    [/炸/, '油温六七成热再下，筷子插进去冒小泡就对了。'],
    [/焖|炖|小火/, '盖严盖子小火慢慢来，中途别老开盖看，香味跑一次少一次。'],
    [/收汁/, '汁能挂在食材上就关火，再收就该发苦了。'],
    [/下面|煮面|面坯|面条/, '面下锅先拨散，粘成一坨就只能叫面饼。'],
    [/蒸/, '水开再上锅，计时从冒汽开始算。'],
    [/炒/, '大火快炒，菜下锅后手别停。'],
    [/切|改刀/, '切的大小尽量一致，熟得才均匀。'],
    [/洗/, '洗完沥干再下锅，带水下锅会溅油。'],
    [/调|料汁|酱/, '调料先在小碗里拌开再往锅里倒，省得手忙脚乱。'],
    [/尝味|加盐|调味/, '盐分两次放，出锅前尝一口，够了就停。'],
    [/装盘|摆盘|盛出/, '装盘前把盘边擦一下，拍照好看一倍。'],
    [/静置|放凉|醒/, '出锅别急着吃，静置两分钟味道更稳。']
  ];
  var TI_SHI_BEI = [
    '这一步不用急，火候比速度重要。',
    '下一步要用的料先摆到手边，锅上就不慌。',
    '中途尝一口，味道不对当场补，别等端上桌。',
    '台面留块空地，出锅时能直接放。',
    '做完这步把锅边擦一下，下一步更顺手。'
  ];

  function buZhouTiShi(wen, xuhao) {
    for (var i = 0; i < TI_SHI_GUI.length; i++) {
      if (TI_SHI_GUI[i][0].test(wen)) return TI_SHI_GUI[i][1];
    }
    return TI_SHI_BEI[xuhao % TI_SHI_BEI.length];
  }

  /* ---------- 勾选进度：勾过的存本地，下次打开还在 ---------- */
  var GOU_JIAN = 'fanlai-zuofa-';

  function duGouXuan(bianhao) {
    try {
      var yuan = window.localStorage.getItem(GOU_JIAN + bianhao);
      var zu = yuan ? JSON.parse(yuan) : [];
      return Object.prototype.toString.call(zu) === '[object Array]' ? zu : [];
    } catch (e) {
      return [];
    }
  }

  function cunGouXuan(bianhao, zu) {
    try {
      window.localStorage.setItem(GOU_JIAN + bianhao, JSON.stringify(zu));
    } catch (e) { /* 浏览器不让存就算了，不影响当前这次 */ }
  }

  function dangQianGouXuan() {
    var heZi = document.getElementById('tanchuangzuofa');
    var gou = $$('input[data-gou]', heZi);
    var zu = [];
    for (var i = 0; i < gou.length; i++) {
      if (gou[i].checked) zu.push(parseInt(gou[i].getAttribute('data-gou'), 10));
    }
    return zu;
  }

  function gengXinJindu() {
    var heZi = document.getElementById('tanchuangzuofa');
    if (!heZi) return;
    var gou = $$('input[data-gou]', heZi);
    var wan = dangQianGouXuan();
    var tiao = $('.jindutiao i', heZi);
    var shu = $('.buzhoujindu', heZi);
    var tishi = $('.quanwancheng', heZi);
    if (tiao) tiao.style.width = (gou.length ? (wan.length / gou.length * 100) : 0) + '%';
    if (shu) {
      var douGou = gou.length > 0 && wan.length === gou.length;
      shu.textContent = douGou ? shuoWen('全勾完了 ✓') : shuoWen('已勾') + ' ' + wan.length + ' / ' + gou.length;
      if (douGou) shu.classList.add('wan');
      else shu.classList.remove('wan');
    }
    if (tishi) tishi.hidden = !(gou.length && wan.length === gou.length);
    // 勾过的步骤把卡片标成完成，扫一眼就知道做到哪
    for (var i = 0; i < gou.length; i++) {
      var ka = gou[i].closest('.buzhouka');
      if (ka) {
        if (gou[i].checked) ka.classList.add('yiwancheng');
        else ka.classList.remove('yiwancheng');
      }
    }
  }

  // 生成可折叠的步骤卡片
  function shengChengBuZhou(caipuXiang, bianhao) {
    var gouGuo = duGouXuan(bianhao);
    var he = '';
    for (var i = 0; i < caipuXiang.zuofa.length; i++) {
      var wen = caipuXiang.zuofa[i];
      he += '<details class="buzhouka"' + (i === 0 ? ' open' : '') + '>' +
        '<summary class="buzhoutiao">' +
        '<label class="buzhougou" title="做完这步打个勾">' +
        '<input type="checkbox" data-gou="' + i + '"' +
        (gouGuo.indexOf(i) !== -1 ? ' checked' : '') + '>' +
        '<span class="goukuang" aria-hidden="true"></span>' +
        '<span class="buzhougouzi">打勾</span>' +
        '</label>' +
        '<span class="buzhouhao">' + (window.YUYAN ? YUYAN.buHao(i + 1) : ('第 ' + (i + 1) + ' 步')) + '</span>' +
        '<span class="buzhouming">' + waiDongZuo(wen) + zhuanYi(buZhouBiaoTi(wen)) + '</span>' +
        '<span class="buzhoujiantou" aria-hidden="true"></span>' +
        '</summary>' +
        '<div class="buzhounei">' +
        '<p class="buzhouwen">' + zhuanYi(wen) + '</p>' +
        '<p class="buzhoutishi"><b>小提示</b>' + zhuanYi(buZhouTiShi(wen, i)) + '</p>' +
        '</div></details>';
    }
    return he;
  }

  // 人数按钮：1 到 8 人，点一下重算清单
  function shengChengRenshu(caipuXiang, ren) {
    var he = '<div class="renshuanniu" id="renshuanniu" role="group" aria-label="按几个人做">';
    for (var i = 1; i <= 8; i++) {
      he += '<button type="button" class="renshuanniu1' + (i === ren ? ' xuanzhong' : '') +
        '" data-renshu="' + i + '" aria-pressed="' + (i === ren ? 'true' : 'false') + '">' + i + ' 人</button>';
    }
    return he + '</div>';
  }

  function renShuTiShi(caipuXiang, ren) {
    var jishu = caipuXiang.jishu || 2;
    var duiBi = Math.abs(ren - jishu) < 0.01 ? '就是原方份量' :
      (ren > jishu ? '在原方基础上加量' : '在原方基础上减量');
    var lingSui = ren < jishu ? '零碎的食材按最小一份取，别真去买五分之一个洋葱。' : '';
    return '原方按 ' + jishu + ' 人算，现在按 ' + ren + ' 人换算，' + duiBi + '。' + lingSui;
  }

  // 换人数只重画清单和提示，步骤的勾选状态不能丢
  function chongHuaQingDan() {
    var heZi = document.getElementById('tanchuangzuofa');
    if (!heZi || !dangqianCaipuXiang) return;
    var qingdan = $('#shicaiqingdan', heZi);
    var tiShi = $('#renshutishi', heZi);
    if (qingdan) qingdan.innerHTML = shengChengQingDan(dangqianCaipuXiang, dangqianRenshu);
    if (tiShi) tiShi.textContent = renShuTiShi(dangqianCaipuXiang, dangqianRenshu);
    var an = $$('.renshuanniu1', heZi);
    for (var i = 0; i < an.length; i++) {
      var shiBenRen = parseInt(an[i].getAttribute('data-renshu'), 10) === dangqianRenshu;
      if (shiBenRen) an[i].classList.add('xuanzhong');
      else an[i].classList.remove('xuanzhong');
      an[i].setAttribute('aria-pressed', shiBenRen ? 'true' : 'false');
    }
  }

  // 按语义结构生成开场白、人数、食材、步骤和实用边记
  function xianShiZuofa(bianhao) {
    var heZi = document.getElementById('tanchuangzuofa');
    var caipuXiang = zhaoCaipu(bianhao);
    var caipin = zhaoCaipin(bianhao);
    if (!heZi) return;
    if (!caipuXiang || !caipin) {
      heZi.innerHTML = '<p>' + shuoWen('这道菜的参考做法还没有整理。') + '</p>';
      return;
    }
    dangqianCaipuXiang = caipuXiang;
    dangqianCaipuHao = bianhao;
    dangqianRenshu = Math.round(caipuXiang.jishu || 2);
    if (dangqianRenshu < 1) dangqianRenshu = 1;

    heZi.innerHTML = '<p class="kanzheng"><a class="lianjieanniu" href="detail.html?hao=' +
      encodeURIComponent(bianhao) + '">' + shuoWen('整页看这道菜 →') + '</a></p>' +
      '<div class="zuofading"><span>' + shuoWen('家常参考做法') + '</span>' +
      '<b>' + zhuanYi(caipuXiang.fenliang) + '</b></div>' +
      (caipuXiang.huashu ? '<p class="zuofahuashu">' + zhuanYi(caipuXiang.huashu) + '</p>' : '') +
      '<section class="renshuqu">' +
      '<div class="renshutou"><h3>' + shuoWen('按几个人做') + '</h3>' +
      '<p class="renshutishi" id="renshutishi">' + zhuanYi(renShuTiShi(caipuXiang, dangqianRenshu)) + '</p></div>' +
      shengChengRenshu(caipuXiang, dangqianRenshu) +
      '</section>' +
      '<div class="shicaiqingdan" id="shicaiqingdan">' + shengChengQingDan(caipuXiang, dangqianRenshu) + '</div>' +
      '<section class="buzhouqu">' +
      '<div class="buzhoutou"><h3>' + shuoWen('分步做法') + '</h3><span class="buzhoujindu">' + shuoWen('已勾') + ' 0 / ' + caipuXiang.zuofa.length + '</span></div>' +
      '<div class="jindutiao"><i style="width:0%"></i></div>' +
      shengChengBuZhou(caipuXiang, bianhao) +
      '<p class="quanwancheng" hidden>' + shuoWen('全部勾完了，趁热吃。记得拍张照，下次照着这张单子做更快。') + '</p>' +
      '</section>' +
      '<div class="zuofajianyi">' +
      '<section><h3>' + shuoWen('搭配建议') + '</h3><p>' + zhuanYi(dapeiJianyi(caipin)) + '</p></section>' +
      '<section><h3>' + shuoWen('厨房小贴士') + '</h3><p>' + zhuanYi(chufangTieshi(caipin)) + '</p></section></div>' +
      '<p class="zuofajiaozhu">' + shuoWen('说明：照片与菜名来自本人提供的实拍记录；食材、用量和步骤是 AI 按菜名协助整理的家常参考方案，不代表康康当时的原始做法。请按手边食材、产品包装和实际口味核对。') + '</p>';
    gengXinJindu();
    shuaYuyan();
  }

  /* ---------- 弹窗里的点击：换人数、打勾、折叠 ---------- */
  var dangqianRenshu = 2;
  var dangqianCaipuXiang = null;
  var dangqianCaipuHao = '';

  var zuofaKuai = document.getElementById('tanchuangzuofa');
  if (zuofaKuai) {
    zuofaKuai.addEventListener('click', function (shiJian) {
      var muBiao = shiJian.target;
      // 点人数按钮
      var an = muBiao.closest('.renshuanniu1');
      if (an) {
        var ren = parseInt(an.getAttribute('data-renshu'), 10);
        if (ren && ren !== dangqianRenshu) {
          dangqianRenshu = ren;
          chongHuaQingDan();
        }
        return;
      }
      // 点打勾的方块：别让它把折叠卡片也一起开关了
      if (muBiao.closest('.buzhougou')) {
        shiJian.stopPropagation();
      }
    });
    zuofaKuai.addEventListener('change', function (shiJian) {
      if (!shiJian.target.hasAttribute('data-gou')) return;
      gengXinJindu();
      if (dangqianCaipuHao) cunGouXuan(dangqianCaipuHao, dangQianGouXuan());
    });
  }

  /* ---------- 打开和关闭详情 ---------- */
  // 【超纲】tanchuang.showModal() 和 tanchuang.close() 是浏览器原生模态窗，课堂样例未出现
  function dakaiCaipin(bianhao, dakaiZhe) {
    dangqianCaipin = zhaoCaipin(bianhao);
    if (!dangqianCaipin || !tanchuang) return;
    tanchuangDakai = dakaiZhe;
    var tuPian = document.getElementById('tanchuangtu');
    document.getElementById('tanchuangtucuowu').hidden = true;
    tuPian.alt = dangqianCaipin.mingzi + '，饭菜实拍照片';
    tuPian.hidden = false;
    tuPian.src = 'img/' + dangqianCaipin.bianhao + '.webp';
    if (tuPian.complete && !tuPian.naturalWidth) xianShiQueTu();
    document.getElementById('tanchuangbiaoti').textContent = caiMingWen(caipinBiaoTi(dangqianCaipin));
    var tanchuangZhuangTai = document.getElementById('tanchuangtishi');
    if (tanchuangZhuangTai) {
      tanchuangZhuangTai.textContent = '';
      tanchuangZhuangTai.hidden = true;
      tanchuangZhuangTai.classList.remove('cuowu');
    }
    gengXinTanchuang();
    xianShiZuofa(bianhao);
    if (typeof tanchuang.showModal === 'function') {
      tanchuang.showModal();
    } else {
      tanchuang.setAttribute('open', '');
    }
    var guanBiAnniu = document.getElementById('tanchuangguanbi');
    // 【超纲】focus 的 preventScroll 参数用来避免聚焦时带着底层页面一起滚，课堂样例未出现
    if (guanBiAnniu) guanBiAnniu.focus({ preventScroll: true });
    tanchuang.scrollTop = 0;
  }

  function gengXinTanchuang() {
    var anNiu = document.getElementById('tanchuangshoucang');
    if (!anNiu || !dangqianCaipin) return;
    var yiShoucang = shoucangBiao.indexOf(dangqianCaipin.bianhao) !== -1;
    anNiu.textContent = yiShoucang ? '已收藏' : '收藏这道';
    anNiu.setAttribute('aria-label', '收藏这道');
    anNiu.setAttribute('aria-pressed', yiShoucang ? 'true' : 'false');
  }

  // 【超纲】tanchuang.close() 会触发 close 事件，关闭后把焦点还给打开它的那张卡
  function guanTanchuang() {
    if (!tanchuang) return;
    if (typeof tanchuang.close === 'function') {
      tanchuang.close();
    } else {
      tanchuang.removeAttribute('open');
      huanJiaodian();
    }
  }

  function huanJiaodian() {
    if (tanchuangDakai && document.body.contains(tanchuangDakai)) tanchuangDakai.focus();
    tanchuangDakai = null;
    dangqianCaipin = null;
  }

  var tanchuangShoucang = document.getElementById('tanchuangshoucang');
  var tanchuangGuanbi = document.getElementById('tanchuangguanbi');
  if (tanchuangShoucang) {
    tanchuangShoucang.addEventListener('click', function () {
      if (dangqianCaipin) qieShoucang(dangqianCaipin.bianhao);
    });
  }
  if (tanchuangGuanbi) tanchuangGuanbi.addEventListener('click', guanTanchuang);
  if (tanchuang) {
    // 点遮罩空白处也关掉，和课堂里判断点击目标的做法一致
    tanchuang.addEventListener('click', function (shiJian) {
      if (shiJian.muBiao === tanchuang) guanTanchuang();
    });
    tanchuang.addEventListener('close', huanJiaodian);
  }

  // 搭伙页的菜单票是静态内容，也用同一种按钮事件打开详情
  var caidanAnniu = $$('.caidanpiao [data-dakai]');
  for (var mb = 0; mb < caidanAnniu.length; mb++) {
    caidanAnniu[mb].addEventListener('click', function () {
      dakaiCaipin(this.getAttribute('data-dakai'), this);
    });
  }

  // 缺图时只换提示，不影响下面的参考做法
  function xianShiQueTu() {
    if (!dangqianCaipin) return;
    document.getElementById('tanchuangtu').hidden = true;
    document.getElementById('tanchuangtucuowu').hidden = false;
  }

  var tanchuangTu = document.getElementById('tanchuangtu');
  if (tanchuangTu) tanchuangTu.addEventListener('error', xianShiQueTu);


  /* ---------- 同源标签页的收藏同步 ---------- */
  // 【超纲】storage 事件和 document.activeElement 课堂样例未出现；
  // 作用：另一个标签页改了收藏时，本页数量和按钮跟着变，并尽量保住焦点。
  window.addEventListener('storage', function (shiJian) {
    if (shiJian.jian !== cunchangJian && shiJian.jian !== null) return;
    shoucangBiao = duShoucang();
    var lieBiao = $('[data-caipin-liebiao="shoucang"]');
    if (lieBiao) {
      var juJiaoYuan = document.activeElement;
      var juJiaoHao = '';
      if (juJiaoYuan && lieBiao.contains(juJiaoYuan)) {
        juJiaoHao = juJiaoYuan.getAttribute('data-shoucang') || juJiaoYuan.getAttribute('data-dakai');
      }
      var dakaiHao = '';
      if (tanchuangDakai && lieBiao.contains(tanchuangDakai)) {
        dakaiHao = tanchuangDakai.getAttribute('data-dakai');
      }
      ranLieBiao('shoucang');
      if (juJiaoHao) {
        var kongZhiMing = juJiaoYuan.hasAttribute('data-shoucang') ? 'data-shoucang' : 'data-dakai';
        var tiHuan = $(('[' + kongZhiMing + '="' + juJiaoHao + '"]'), lieBiao) ||
          $('[data-dakai]', lieBiao) || $('#shoucangkong a');
        if (tiHuan) tiHuan.focus();
      }
      if (dakaiHao) {
        tanchuangDakai = $('[data-dakai="' + dakaiHao + '"]', lieBiao) ||
          $('[data-dakai]', lieBiao) || $('#shoucangkong a');
      }
    } else {
      var anNiuBiao = $$('[data-shoucang]');
      for (var i = 0; i < anNiuBiao.length; i++) {
        var yiShoucang = shoucangBiao.indexOf(anNiuBiao[i].getAttribute('data-shoucang')) !== -1;
        anNiuBiao[i].setAttribute('aria-pressed', yiShoucang ? 'true' : 'false');
        anNiuBiao[i].textContent = yiShoucang ? '♥' : '♡';
      }
    }
    gengXinShoucangShu();
    gengXinTanchuang();
  });

  /* ---------- 搜索和分类筛选 ---------- */
  // 中文输入法打字时先不筛，选完字再更新，避免拼到一半列表乱跳
  // 【超纲】compositionstart / compositionend 是输入法组合事件，课堂样例未出现
  var sousuoKuang = document.getElementById('caipinsousuo');
  var shuruZhong = false;

  // 画分页：首页 / 上一页 / 页码 / 下一页 / 末页
  function huaFenYe(zongShu) {
    var heZi = document.getElementById('fenye');
    if (!heZi) return;
    var zongYe = Math.max(1, Math.ceil(zongShu / meiYeTiao));
    if (zongYe <= 1) {
      heZi.innerHTML = '';
      heZi.hidden = true;
      return;
    }
    heZi.hidden = false;
    var pian = '';
    pian += '<button type="button" class="yebutton" data-ye="1"' + (dangqianYe === 1 ? ' disabled' : '') + '>' + shuoWen('首页') + '</button>';
    pian += '<button type="button" class="yebutton" data-ye="' + (dangqianYe - 1) + '"' + (dangqianYe === 1 ? ' disabled' : '') + '>' + shuoWen('上一页') + '</button>';
    for (var i = 1; i <= zongYe; i++) {
      if (i === dangqianYe) {
        pian += '<span class="yema dangqian" aria-current="page">' + i + '</span>';
      } else {
        pian += '<button type="button" class="yebutton yema" data-ye="' + i + '">' + i + '</button>';
      }
    }
    pian += '<button type="button" class="yebutton" data-ye="' + (dangqianYe + 1) + '"' + (dangqianYe === zongYe ? ' disabled' : '') + '>' + shuoWen('下一页') + '</button>';
    pian += '<button type="button" class="yebutton" data-ye="' + zongYe + '"' + (dangqianYe === zongYe ? ' disabled' : '') + '>' + shuoWen('末页') + '</button>';
    heZi.innerHTML = pian;
    var anNiu = $$('[data-ye]', heZi);
    for (var j = 0; j < anNiu.length; j++) {
      anNiu[j].addEventListener('click', function () {
        var muBiao = parseInt(this.getAttribute('data-ye'), 10);
        if (!muBiao || muBiao === dangqianYe) return;
        dangqianYe = muBiao;
        ranLieBiao('dangan');
        var biao = document.querySelector('[data-caipin-liebiao="dangan"]');
        if (biao) {
          var ding = biao.getBoundingClientRect().top + window.pageYOffset - 80;
          window.scrollTo({ top: ding, behavior: 'smooth' });
        }
      });
    }
  }

  function gengXinDangan() {
    if (!sousuoKuang || shuruZhong) return;
    dangqianYe = 1;
    ranLieBiao('dangan');
  }

  if (sousuoKuang) {
    sousuoKuang.value = duCanShu('q');
    var qingKongAnniu = document.getElementById('qingkongsousuo');
    sousuoKuang.addEventListener('compositionstart', function () {
      shuruZhong = true;
    });
    sousuoKuang.addEventListener('compositionend', function () {
      shuruZhong = false;
      gengXinDangan();
    });
    sousuoKuang.addEventListener('input', gengXinDangan);
    var sousuoBiao = document.getElementById('dangansousuo');
    if (sousuoBiao) {
      sousuoBiao.addEventListener('submit', function (shiJian) {
        shiJian.preventDefault();
        gengXinDangan();
      });
    }
    if (qingKongAnniu) {
      qingKongAnniu.addEventListener('click', function () {
        sousuoKuang.value = '';
        sousuoKuang.focus();
        gengXinDangan();
      });
    }
    var chongZhiAnniu = document.getElementById('chongzhifenlei');
    if (chongZhiAnniu) {
      chongZhiAnniu.addEventListener('click', function () {
        sousuoKuang.value = '';
        dangqianFenlei = 'quanbu';
        gengXinDangan();
        sousuoKuang.focus();
      });
    }
  }

  var fenleiAnniu = $$('[data-fenlei]');
  for (var fb = 0; fb < fenleiAnniu.length; fb++) {
    fenleiAnniu[fb].addEventListener('click', function () {
      dangqianFenlei = this.getAttribute('data-fenlei');
      gengXinDangan();
    });
  }

  /* ---------- 详情页（detail.html）：整页版的做法 ---------- */
  var xqRenshu = 2; // 详情页自己的换算人数，和弹窗那组互不干扰

  function xuanRanXiangQing() {
    var heZi = document.getElementById('xiangqing');
    if (!heZi) return;
    var hao = duCanShu('hao') || 'big-chicken';
    var caipin = zhaoCaipin(hao);
    var caipu = zhaoCaipu(hao);
    var cuo = document.getElementById('xqcuo');
    if (!caipin || !caipu) {
      if (cuo) cuo.hidden = false;
      heZi.hidden = true;
      return;
    }
    var ren = Math.round(caipu.jishu || 2);
    if (ren < 1) ren = 1;
    var tu = document.getElementById('xqtu');
    if (tu) {
      tu.src = 'img/' + caipin.bianhao + '.webp';
      tu.alt = caipinBiaoTi(caipin) + '的实拍';
    }
    var ming = document.getElementById('xqmingzi');
    if (ming) ming.textContent = caiMingWen(caipin.mingzi);
    var fu = document.getElementById('xqfu');
    if (fu) {
      var changjingMing = caipin.changjingFen === 'danren' ? '单人记录' :
        caipin.changjingFen === 'dahuo' ? '标题标注人数' :
        caipin.changjingFen === 'nianyefan' ? '年夜饭记录' : '人数未记';
      fu.textContent = shuoWen(changjingMing) + ' · ' + shuoWen('原方按') + ' ' + ren + ' ' +
        shuoWen('人算') + ' · ' + shuoWen('照片是本人实拍');
    }
    var hua = document.getElementById('xqhuashu');
    if (hua) hua.textContent = caipu.huashu || '';

    // 人数换算：详情页同样按 1–8 人重算清单
    xqRenshu = ren;
    var renQu = document.getElementById('xqrenshu');
    if (renQu) {
      renQu.innerHTML = '<div class="renshutou"><h3>' + shuoWen('按几个人做') + '</h3>' +
        '<p class="renshutishi" id="renshutishi">' + zhuanYi(renShuTiShi(caipu, xqRenshu)) + '</p></div>' +
        shengChengRenshu(caipu, xqRenshu);
      if (!renQu.dataset.yibang) {
        renQu.dataset.yibang = '1';
        renQu.addEventListener('click', function (shiJian) {
          var an = shiJian.target.closest('.renshuanniu1');
          if (!an) return;
          xqRenshu = parseInt(an.getAttribute('data-renshu'), 10);
          var qd = document.getElementById('xqshicai');
          var ts = document.getElementById('renshutishi');
          var pu = zhaoCaipu(duCanShu('hao') || 'big-chicken');
          if (qd && pu) qd.innerHTML = shengChengQingDan(pu, xqRenshu);
          if (ts && pu) ts.textContent = renShuTiShi(pu, xqRenshu);
          var anNiu = $$('.renshuanniu1', renQu);
          for (var k = 0; k < anNiu.length; k++) {
            var ben = anNiu[k] === an;
            if (ben) anNiu[k].classList.add('xuanzhong'); else anNiu[k].classList.remove('xuanzhong');
            anNiu[k].setAttribute('aria-pressed', ben ? 'true' : 'false');
          }
        });
      }
    }

    var qingDan = document.getElementById('xqshicai');
    if (qingDan) qingDan.innerHTML = shengChengQingDan(caipu, xqRenshu);

    var buZhou = document.getElementById('xqbuzhou');
    if (buZhou) {
      var pian = '';
      for (var i = 0; i < caipu.zuofa.length; i++) {
        var wen = caipu.zuofa[i];
        pian += '<li class="buzhouka yizhankai">' +
          '<div class="buzhoutiao"><span class="buzhouhao">' + YUYAN.buHao(i + 1) + '</span>' +
          '<span class="buzhouming">' + zhuanYi(buZhouBiaoTi(wen)) + '</span></div>' +
          '<div class="buzhounei"><p class="buzhouwen">' + zhuanYi(wen) + '</p>' +
          '<p class="buzhoutishi"><b>小提示</b>' + zhuanYi(buZhouTiShi(wen, i)) + '</p></div>' +
          '</li>';
      }
      buZhou.innerHTML = pian;
    }

    var jianYi = document.getElementById('xqjianyi');
    if (jianYi) {
      var jian = dapeiJianyi(caipin) + ' ' + chufangTieshi(caipin);
      jianYi.innerHTML = '<li>' + zhuanYi(jian) + '</li>';
    }

    var wei = '';
    for (var m = 0; m < caipinBiao.length; m++) {
      if (caipinBiao[m].bianhao === caipin.bianhao) { wei = m; break; }
    }
    var shangHao = caipinBiao[(wei - 1 + caipinBiao.length) % caipinBiao.length];
    var xiaHao = caipinBiao[(wei + 1) % caipinBiao.length];
    var shang = document.getElementById('xqshang');
    var xia = document.getElementById('xqxia');
    if (shang) {
      shang.href = 'detail.html?hao=' + encodeURIComponent(shangHao.bianhao);
      shang.textContent = '← ' + shangHao.mingzi.slice(0, 10);
    }
    if (xia) {
      xia.href = 'detail.html?hao=' + encodeURIComponent(xiaHao.bianhao);
      xia.textContent = xiaHao.mingzi.slice(0, 10) + ' →';
    }
    var tongLei = document.getElementById('xqtonglei');
    if (tongLei) {
      var xiangTong = [];
      for (var q = 0; q < caipinBiao.length; q++) {
        var ta = caipinBiao[q];
        if (ta.bianhao === caipin.bianhao) continue;
        if (ta.changjingFen === caipin.changjingFen) xiangTong.push(ta);
        if (xiangTong.length >= 3) break;
      }
      var tp = '';
      for (var z = 0; z < xiangTong.length; z++) {
        tp += '<a class="tongleika" href="detail.html?hao=' +
          encodeURIComponent(xiangTong[z].bianhao) + '">' +
          '<img src="img/' + xiangTong[z].bianhao + '-small.webp" alt="" loading="lazy">' +
          '<span>' + zhuanYi(caipinBiaoTi(xiangTong[z])) + '</span></a>';
      }
      tongLei.innerHTML = tp || '<p class="tishiwenzi">这一类目前只有这一道。</p>';
    }

    document.title = caipin.mingzi + '｜饭来';
  }

  /* ---------- 视频出错提示 ---------- */
  var chufangShipin = document.getElementById('chufangshipin');
  if (chufangShipin) {
    var shipinCuowu = document.getElementById('shipincuowu');
    var xianShiShipinCuo = function () {
      if (shipinCuowu) shipinCuowu.hidden = false;
    };
    chufangShipin.addEventListener('error', xianShiShipinCuo);
    if (chufangShipin.cuoWu) xianShiShipinCuo();
  }

  /* ---------- 年夜饭照片轮播 ---------- */
  var nianyefanZu = [
    { bianhao: 'new-year-family', shuoMing: '合家欢乐年夜饭-老少皆宜大快朵颐' },
    { bianhao: 'new-year-kids', shuoMing: '年夜饭小孩版' },
    { bianhao: 'new-year-together', shuoMing: '年夜饭四世同堂版' }
  ];
  var nianyefanHao = 0;

  function xianShiNianyefan(xuHao) {
    var xiaYiHao = (xuHao + nianyefanZu.length) % nianyefanZu.length;
    if (xiaYiHao === nianyefanHao) return;
    nianyefanHao = xiaYiHao;
    var zhaoPian = nianyefanZu[nianyefanHao];
    var tuPian = document.getElementById('nianyefantu');
    if (!tuPian) return;
    tuPian.classList.remove('qiehuanzhong');
    tuPian.src = 'img/' + zhaoPian.bianhao + '.webp';
    tuPian.alt = zhaoPian.shuoMing;
    // 读一次宽度，让连续点击时也从这张照片重新淡入
    if (tuPian.offsetWidth > 0) tuPian.classList.add('qiehuanzhong');
    document.getElementById('nianyefanshuoming').textContent = zhaoPian.shuoMing;
    document.getElementById('nianyefanshu').textContent = (nianyefanHao + 1) + ' / ' + nianyefanZu.length;
    document.getElementById('nianyefanzhuangtai').textContent =
      '第 ' + (nianyefanHao + 1) + ' 张，共 ' + nianyefanZu.length + ' 张：' + zhaoPian.shuoMing;
    var xiangQingAnniu = document.getElementById('nianyefanxiangqing');
    if (xiangQingAnniu) xiangQingAnniu.setAttribute('data-dakai', zhaoPian.bianhao);
    var nianyefanAnniu = $$('[data-nianyefan]');
    for (var i = 0; i < nianyefanAnniu.length; i++) {
      var xuanZhong = parseInt(nianyefanAnniu[i].getAttribute('data-nianyefan'), 10) === nianyefanHao;
      nianyefanAnniu[i].setAttribute('aria-pressed', xuanZhong ? 'true' : 'false');
    }
  }

  var shangYiAnniu = document.getElementById('nianyefanshangyi');
  var xiaYiAnniu = document.getElementById('nianyefanxiayi');
  if (shangYiAnniu) {
    shangYiAnniu.addEventListener('click', function () {
      xianShiNianyefan(nianyefanHao - 1);
    });
  }
  if (xiaYiAnniu) {
    xiaYiAnniu.addEventListener('click', function () {
      xianShiNianyefan(nianyefanHao + 1);
    });
  }
  // 年夜饭展台右边那颗「看完整照片」跟着当前这一桌走，点它也能开做法弹窗
  var xiangQingAnniu = document.getElementById('nianyefanxiangqing');
  if (xiangQingAnniu) {
    xiangQingAnniu.addEventListener('click', function () {
      var hao = this.getAttribute('data-dakai');
      if (hao) dakaiCaipin(hao, this);
    });
  }
  var nianyefanAnniu = $$('[data-nianyefan]');
  for (var fi = 0; fi < nianyefanAnniu.length; fi++) {
    nianyefanAnniu[fi].addEventListener('click', function () {
      xianShiNianyefan(parseInt(this.getAttribute('data-nianyefan'), 10));
    });
  }

  /* ---------- 首页场景预览 ---------- */
  // 鼠标悬停或键盘聚焦换大图，点击仍旧进原页面；手机上不启用，直接点卡片
  var yulanLianjie = $$('.changjingka[data-yulan-tu]');
  var yulanTuPian = [
    document.getElementById('yulantua'),
    document.getElementById('yulantub')
  ];
  var yulanBiaoTi = document.getElementById('yulanbiaoti');
  var yulanShuoMing = document.getElementById('yulanshuoming');
  var yulanTiShi = document.getElementById('yulantishi');
  var yulanDangqian = 0;
  var yulanQingqiu = 0;

  function xianShiYulan(lianJie) {
    if (!yulanTuPian[0] || !yulanTuPian[1]) return;
    if (!yulanTuPian[0].parentNode.offsetWidth) return;
    // 即使移回已经显示的照片，也要让还没加载完的旧请求失效
    yulanQingqiu++;
    var qingqiuHao = yulanQingqiu;
    var biaoTi = lianJie.getAttribute('data-yulan-biaoti');
    var shuoMing = lianJie.getAttribute('data-yulan-shuoming');
    var tupianLu = lianJie.getAttribute('data-yulan-tu');
    var dangqianTu = yulanTuPian[yulanDangqian];
    if (dangqianTu.getAttribute('src') === tupianLu) return;
    var xiaYiHao = yulanDangqian === 0 ? 1 : 0;
    var xiaYiTu = yulanTuPian[xiaYiHao];

    var huanTu = function () {
      if (qingqiuHao !== yulanQingqiu) return;
      xiaYiTu.onload = null;
      xiaYiTu.onerror = null;
      xiaYiTu.alt = lianJie.getAttribute('data-yulan-tishi');
      xiaYiTu.removeAttribute('aria-hidden');
      xiaYiTu.classList.add('dangqian');
      dangqianTu.classList.remove('dangqian');
      dangqianTu.alt = '';
      dangqianTu.setAttribute('aria-hidden', 'true');
      yulanDangqian = xiaYiHao;
      yulanBiaoTi.textContent = biaoTi;
      yulanShuoMing.textContent = shuoMing;
      yulanTiShi.textContent = biaoTi + '：' + shuoMing;
    };

    xiaYiTu.onload = huanTu;
    xiaYiTu.onerror = function () {
      if (qingqiuHao === yulanQingqiu) {
        yulanTiShi.textContent = '这张预览菜照暂时没加载出来，入口照常能打开。';
      }
    };
    xiaYiTu.src = tupianLu;
    if (xiaYiTu.complete && xiaYiTu.naturalWidth > 0) huanTu();
  }

  for (var pi = 0; pi < yulanLianjie.length; pi++) {
    yulanLianjie[pi].addEventListener('mouseenter', function () {
      if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) xianShiYulan(this);
    });
    yulanLianjie[pi].addEventListener('focus', function () {
      xianShiYulan(this);
    });
  }

  /* ---------- 手机导航 ---------- */
  var daohangAnniu = document.getElementById('daohanganniu');
  var zhuDaoHang = document.getElementById('zhudaohang');

  // 打开页面时先按屏幕宽度给出默认状态：手机上收起，电脑上展开
  function shuaXinDaoHang() {
    if (!daohangAnniu || !zhuDaoHang) return;
    var shouJi = window.matchMedia('(max-width: 760px)').matches;
    if (shouJi) {
      zhuDaoHang.classList.remove('zhankai');
      daohangAnniu.setAttribute('aria-expanded', 'false');
      daohangAnniu.textContent = '展开导航';
    } else {
      zhuDaoHang.classList.add('zhankai');
      daohangAnniu.setAttribute('aria-expanded', 'true');
      daohangAnniu.textContent = '收起导航';
    }
  }
  shuaXinDaoHang();

  if (daohangAnniu) {
    daohangAnniu.addEventListener('click', function () {
      var zhanKai = daohangAnniu.getAttribute('aria-expanded') !== 'true';
      daohangAnniu.setAttribute('aria-expanded', zhanKai ? 'true' : 'false');
      daohangAnniu.textContent = zhanKai ? '收起导航' : '展开导航';
      if (!zhuDaoHang) return;
      if (zhanKai) {
        zhuDaoHang.classList.add('zhankai');
      } else {
        zhuDaoHang.classList.remove('zhankai');
      }
    });
  }

  // 同页按 Esc 收起导航并把焦点交还按钮；打开新标签时不折叠当前导航
  var yetouKuai = $('.yetou');
  if (yetouKuai && daohangAnniu && zhuDaoHang) {
    yetouKuai.addEventListener('keydown', function (shiJian) {
      if (shiJian.jian !== 'Escape') return;
      if (!daohangAnniu.offsetWidth) return;
      if (!zhuDaoHang.classList.contains('zhankai')) return;
      daohangAnniu.click();
      daohangAnniu.focus();
    });
  }

  /* ---------- 首页横幅轮播 ---------- */
  // 照课堂模板的写法：先取到全部 .lunbotu，再按序号一张一张切换
  var lunboTu = $$('#shouyelunbo .lunbotu');
  var lunboDian = document.getElementById('shouyelunbodiang');
  var lunboXuHao = 0;
  var lunboDingshi = null;

  function huanLunbo(xuHao) {
    if (!lunboTu.length) return;
    lunboXuHao = xuHao;
    if (lunboXuHao < 0) lunboXuHao = lunboTu.length - 1;
    if (lunboXuHao >= lunboTu.length) lunboXuHao = 0;
    for (var i = 0; i < lunboTu.length; i++) {
      if (i === lunboXuHao) {
        lunboTu[i].classList.add('on');
      } else {
        lunboTu[i].classList.remove('on');
      }
    }
    if (!lunboDian) return;
    var dianBiao = lunboDian.querySelectorAll('button');
    for (var j = 0; j < dianBiao.length; j++) {
      if (j === lunboXuHao) {
        dianBiao[j].classList.add('on');
        dianBiao[j].setAttribute('aria-current', 'true');
      } else {
        dianBiao[j].classList.remove('on');
        dianBiao[j].removeAttribute('aria-current');
      }
    }
  }

  function ziDongLunbo() {
    lunboDingshi = setInterval(function () {
      huanLunbo(lunboXuHao + 1);
    }, 5200);
  }

  if (lunboTu.length > 1 && lunboDian) {
    for (var li = 0; li < lunboTu.length; li++) {
      var dian = document.createElement('button');
      dian.type = 'button';
      dian.className = li === 0 ? 'on' : '';
      dian.setAttribute('aria-label', '第 ' + (li + 1) + ' 张横幅');
      if (li === 0) dian.setAttribute('aria-current', 'true');
      lunboDian.appendChild(dian);
    }
    lunboDian.addEventListener('click', function (shiJian) {
      var dianBiao = lunboDian.querySelectorAll('button');
      for (var k = 0; k < dianBiao.length; k++) {
        if (dianBiao[k] === shiJian.target) huanLunbo(k);
      }
    });
    var shangYiAnniu = $('.lunboanniu.shangyi');
    var xiaYiAnniu = $('.lunboanniu.xiayi');
    if (shangYiAnniu) {
      shangYiAnniu.addEventListener('click', function () {
        huanLunbo(lunboXuHao - 1);
      });
    }
    if (xiaYiAnniu) {
      xiaYiAnniu.addEventListener('click', function () {
        huanLunbo(lunboXuHao + 1);
      });
    }
    // 系统开了“减少动态效果”就不自动轮播，按钮和圆点照常能点
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) ziDongLunbo();
  }

  /* ---------- 随手推一道 ---------- */
  function suiJiTuiJian() {
    var anNiu = document.getElementById('suijianniu');
    var jieGuo = document.getElementById('suijijieguo');
    if (!anNiu || !jieGuo) return;
    anNiu.addEventListener('click', function () {
      var xuan = caipinBiao[Math.floor(Math.random() * caipinBiao.length)];
      jieGuo.textContent = '';
      var kan = document.createElement('button');
      kan.type = 'button';
      kan.className = 'lianjieanniu';
      kan.textContent = (window.YUYAN && YUYAN.xianzai() !== 'zh' ? 'See how to cook it →' : '看这道菜怎么做 →');
      kan.addEventListener('click', function () {
        dakaiCaipin(xuan.bianhao, kan);
      });
      jieGuo.appendChild(document.createTextNode('今天吃 '));
      var ming = document.createElement('b');
      ming.textContent = caipinBiaoTi(xuan);
      jieGuo.appendChild(ming);
      jieGuo.appendChild(document.createTextNode('。 '));
      jieGuo.appendChild(kan);
    });
  }

  /* ---------- 回到顶部 ---------- */
  var huiDingBu = document.getElementById('huidingbu');
  if (huiDingBu) {
    window.addEventListener('scroll', function () {
      var gunDong = document.documentElement.scrollTop || document.body.scrollTop;
      if (gunDong > 320) {
        huiDingBu.classList.add('xianshi');
      } else {
        huiDingBu.classList.remove('xianshi');
      }
    });
    huiDingBu.addEventListener('click', function () {
      window.scrollTo(0, 0);
    });
  }

  /* ---------- 老收藏认领 ---------- */
  // 老收藏（v1 键）还在、当前身份还没有自己的桶、也没被别人认领，就该提示认领
  function keRenLingShu() {
    var shen = dangqianShenFen();
    if (!shen) return 0;
    if (duTong(tongJian(shen))) return 0;
    var gui = duWen(guishuJian);
    if (gui && gui !== shen) return 0;
    return qingXiShouCang(duTong(cunchangJian) || []).length;
  }

  function renLingLaoShouCang() {
    var shen = dangqianShenFen();
    var jiu = qingXiShouCang(duTong(cunchangJian) || []);
    var he = qingXiShouCang((duTong(tongJian(shen)) || []).concat(jiu));
    if (!cunTong(tongJian(shen), he)) return false;
    try { localStorage.setItem(guishuJian, shen); } catch (e) { }
    shoucangBiao = he;
    gengXinShoucangShu();
    ranLieBiao();
    return true;
  }

  function kanRenLingTiao() {
    var n = keRenLingShu();
    var tiao = document.getElementById('renlingtiao');
    if (!n) {
      if (tiao) tiao.hidden = true;
      return;
    }
    var shen = dangqianShenFen();
    if (!tiao) {
      tiao = document.createElement('div');
      tiao.className = 'renlingtiao';
      tiao.id = 'renlingtiao';
      tiao.setAttribute('role', 'region');
      tiao.setAttribute('aria-label', '老收藏认领');
      tiao.innerHTML =
        '<span>这台设备上还有 <b data-renling-shu>0</b> 道没归属的收藏。</span>' +
        '<button type="button" class="anniu" data-renling-yao>认领</button>' +
        '<button type="button" class="lianjieanniu" data-renling-bu>先放着</button>';
      document.body.appendChild(tiao);
      tiao.querySelector('[data-renling-yao]').addEventListener('click', function () {
        if (renLingLaoShouCang()) {
          shoucangTishi('老收藏已经认领到「' + dangqianShenFen() + '」名下。', false);
        }
        kanRenLingTiao();
      });
      tiao.querySelector('[data-renling-bu]').addEventListener('click', function () {
        tiao.hidden = true;
      });
    }
    var shu = tiao.querySelector('[data-renling-shu]');
    if (shu) shu.textContent = '' + n;
    var biao = tiao.querySelector('[data-renling-yao]');
    if (biao) biao.title = '并到「' + shen + '」名下，之后别的账号看不到这一份';
    tiao.hidden = false;
    if (window.YUYAN && window.YUYAN.shua) window.YUYAN.shua();
  }

  // 登录 / 退出之后换一身收藏，不刷新页面也能对上
  document.addEventListener('fanlai:denglu', function () {
    shoucangBiao = duShoucang();
    gengXinShoucangShu();
    ranLieBiao();
    kanRenLingTiao();
  });

  // 给别的脚本（比如登录弹窗）留一个口子
  window.FANLAI_SHOUCANG = {
    shenFen: dangqianShenFen,
    du: duShoucang,
    renLing: renLingLaoShouCang,
    keRenLing: keRenLingShu
  };

  /* ---------- 导航上的消息红点 ----------
     分享页那边把「赞我 / 评我 / 私信」写进 fanlai-xiaoxi:用户名，
     这里只负责在导航的「分享」后面画一个小圆点，10 个页面都有。 */
  function hongDianShu() {
    try {
      var ming = localStorage.getItem('fanlai-dangqian');
      if (!ming) return 0;
      var lie = JSON.parse(localStorage.getItem('fanlai-xiaoxi:' + ming) || '[]');
      var n = 0;
      for (var i = 0; i < lie.length; i++) if (!lie[i].du) n++;
      return n;
    } catch (e) { return 0; }
  }

  function gengXinHongDian() {
    var a = document.querySelector('#zhudaohang a[href="fenxiang.html"]');
    if (!a) return;
    var n = hongDianShu();
    var dian = a.querySelector('.hongdian');
    if (!n) { if (dian) dian.parentNode.removeChild(dian); return; }
    if (!dian) {
      dian = document.createElement('i');
      dian.className = 'hongdian';
      a.appendChild(dian);
    }
    dian.textContent = n > 99 ? '99+' : String(n);
  }

  window.fanlaiGengXinHongDian = gengXinHongDian;

  /* ---------- 启动 ---------- */
  ranLieBiao();
  gengXinHongDian();
  suiJiTuiJian();
  xuanRanXiangQing();
  kanRenLingTiao();

  // 上面这些都是脚本拼出来的内容，语言不是中文时再扫一遍
  if (window.YUYAN && window.YUYAN.shua) {
    setTimeout(function () { window.YUYAN.shua(); }, 60);
  }
})();
