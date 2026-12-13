/*
  我的页（wode.html）：
  三块——我发过的菜、收藏、个人设置。
  账号和资料都存在这台设备的 localStorage 里，没有服务器。
  依赖 js/fenxiang.js 里那套数据（window.fanlaiShequ），没加载成功就退回只读提示。
*/
(function () {
  'use strict';

  var she = window.fanlaiShequ || null;
  var SE_BEI = ['#a02f1d', '#375541', '#a8813c', '#762a1d', '#5b6b8c', '#8c5b6b'];
  var KOUWEI = ['清淡', '重口', '面食为主', '爱吃辣', '少油', '带汤'];
  var JIAN = 'fanlai-ziliao:';

  function $(x, gen) { return (gen || document).querySelector(x); }
  function $$(x, gen) { return Array.prototype.slice.call((gen || document).querySelectorAll(x)); }

  /* ---------- 账号 ---------- */
  function dangQian() {
    try { return localStorage.getItem('fanlai-dangqian') || ''; } catch (e) { return ''; }
  }

  function duZi(jian) {
    try { return localStorage.getItem(jian); } catch (e) { return null; }
  }

  function duZiliao(ming) {
    var mo = { ming: ming, jianjie: '', se: SE_BEI[0], kouwei: [] };
    if (!ming) return mo;
    var s = duZi(JIAN + ming);
    if (!s) return mo;
    try {
      var z = JSON.parse(s) || {};
      return {
        ming: z.ming || ming,
        jianjie: z.jianjie || '',
        se: z.se || SE_BEI[0],
        kouwei: Array.isArray(z.kouwei) ? z.kouwei : []
      };
    } catch (e) { return mo; }
  }

  function cunZiliao(ming, z) {
    try { localStorage.setItem(JIAN + ming, JSON.stringify(z)); return true; } catch (e) { return false; }
  }

  function shouZi(ming) {
    var s = (ming || '').replace(/\s/g, '');
    return s ? s.slice(0, 1) : '?';
  }

  function zhuanYi(wen) {
    return String(wen == null ? '' : wen)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function shiJian(shu) {
    if (!shu) return '';
    var d = new Date(shu), x = new Date(), cha = (x - d) / 1000;
    if (cha < 60) return '刚刚';
    if (cha < 3600) return Math.floor(cha / 60) + ' 分钟前';
    if (cha < 86400) return Math.floor(cha / 3600) + ' 小时前';
    if (cha < 86400 * 7) return Math.floor(cha / 86400) + ' 天前';
    return (d.getMonth() + 1) + ' 月 ' + d.getDate() + ' 日';
  }

  /* ---------- 头部：头像与名字 ---------- */
  function huaTou() {
    var ming = dangQian();
    var tou = $('#wodeTou');
    var mingBiao = $('#wodeMing');
    var shuo = $('#wodeShuo');
    var deng = $('#wodeDenglu');
    if (!tou) return;

    if (!ming) {
      tou.textContent = '?';
      tou.style.background = '#dcc7a8';
      tou.style.color = '#7a6558';
      mingBiao.textContent = '还没登录';
      shuo.textContent = '下面的数字是这台电脑上的记录，登录后按账号单独算。';
      if (deng) deng.textContent = '登录 / 注册';
      return;
    }
    var z = duZiliao(ming);
    tou.textContent = shouZi(z.ming);
    tou.style.background = z.se;
    tou.style.color = '#fffaf0';
    mingBiao.textContent = z.ming;
    shuo.textContent = z.jianjie || ('账号 ' + ming + '，这里是你自己的一摊。');
    if (deng) {
      deng.textContent = '换个账号';
      deng.setAttribute('href', 'denglu.html');
    }
  }

  /* ---------- 标签切换 ---------- */
  var mianBiao = ['cai', 'shoucang', 'shezhi'];

  function qieMian(mian, juJiao) {
    if (mianBiao.indexOf(mian) === -1) mian = 'cai';
    $$('[data-wodemian]').forEach(function (an) {
      var zi = an.getAttribute('data-wodemian') === mian;
      an.classList.toggle('on', zi);
      an.setAttribute('aria-selected', zi ? 'true' : 'false');
      an.setAttribute('tabindex', zi ? '0' : '-1');
    });
    $$('[data-mian]').forEach(function (qu) {
      var zi = qu.getAttribute('data-mian') === mian;
      qu.hidden = !zi;
      if (zi && juJiao) qu.setAttribute('tabindex', '-1');
    });
    try { history.replaceState(null, '', '#' + mian); } catch (e) { }
    if (mian === 'cai') huaCai();
  }

  function bangTiao() {
    var anBiao = $$('[data-wodemian]');
    anBiao.forEach(function (an, i) {
      an.addEventListener('click', function () { qieMian(this.getAttribute('data-wodemian'), true); });
      an.addEventListener('keydown', function (e) {
        var wei = i;
        if (e.key === 'ArrowRight') wei = (i + 1) % anBiao.length;
        else if (e.key === 'ArrowLeft') wei = (i - 1 + anBiao.length) % anBiao.length;
        else if (e.key === 'Home') wei = 0;
        else if (e.key === 'End') wei = anBiao.length - 1;
        else return;
        e.preventDefault();
        anBiao[wei].focus();
        qieMian(anBiao[wei].getAttribute('data-wodemian'), false);
      });
    });
  }

  /* ---------- 我的菜 ---------- */
  function huaCai() {
    var ming = dangQian();
    var kuang = $('#wodeCaiLie');
    var kong = $('#wodeCaiKong');
    var shu = $('#wodeCaiShu');
    if (!kuang) return;

    if (!she) {
      kuang.innerHTML = '<p class="kongzhuang">数据脚本没加载上，刷新一下再看。</p>';
      if (kong) kong.hidden = true;
      return;
    }
    if (!ming) {
      kuang.innerHTML = '';
      if (shu) shu.textContent = '0';
      if (kong) {
        kong.hidden = false;
        var wen = $('#wodeCaiKongWen');
        if (wen) wen.textContent = '登录之后，你在广场发的东西才算到这个名字下。';
      }
      return;
    }

    var quan = she.duTie().filter(function (t) { return t.zuozhe === ming; });
    quan.sort(function (a, b) { return b.shijian - a.shijian; });
    if (shu) shu.textContent = quan.length;
    if (!quan.length) {
      kuang.innerHTML = '';
      if (kong) {
        kong.hidden = false;
        var wen2 = $('#wodeCaiKongWen');
        if (wen2) wen2.textContent = '当前账号：' + duZiliao(ming).ming;
      }
      return;
    }
    if (kong) kong.hidden = true;

    kuang.innerHTML = quan.map(function (t) {
      var zan = 0, ping = 0;
      try {
        var q = JSON.parse(duZi('fanlai-dianzan') || '{}');
        for (var k in q) if ((q[k] || []).indexOf(t.id) !== -1) zan++;
        var p = JSON.parse(duZi('fanlai-pinglun') || '{}');
        ping = (p[t.id] || []).length;
      } catch (e) { }
      return '<article class="tiezi">' +
        '<div class="tiezitou">' +
          '<span class="touxiang xiao" style="background:' + duZiliao(ming).se + '" aria-hidden="true">' + zhuanYi(shouZi(duZiliao(ming).ming)) + '</span>' +
          '<div><b>' + zhuanYi(duZiliao(ming).ming) + '</b><small>' + shiJian(t.shijian) + ' · ' + zhuanYi(t.fenlei || '家常') + '</small></div>' +
        '</div>' +
        '<h3 class="tiezicaiming">' + zhuanYi(t.caiming) + '</h3>' +
        '<img class="tiezitu" src="img/' + zhuanYi(t.bianhao) + '.webp" alt="' + zhuanYi(t.caiming) + '的实拍" loading="lazy">' +
        '<p class="tieziwenzi">' + zhuanYi(t.xinde) + '</p>' +
        '<div class="tiezihudong">' +
          '<span class="hudonganniu"><i class="fa-solid fa-heart" aria-hidden="true"></i><span>赞</span><b>' + zan + '</b></span>' +
          '<span class="hudonganniu"><i class="fa-solid fa-comment-dots" aria-hidden="true"></i><span>评论</span><b>' + ping + '</b></span>' +
          '<a class="hudonganniu" href="fenxiang.html#' + zhuanYi(t.id) + '"><i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i><span>去广场看</span></a>' +
          '<button class="hudonganniu weixian" type="button" data-shan="' + zhuanYi(t.id) + '"><i class="fa-solid fa-trash" aria-hidden="true"></i><span>删掉</span></button>' +
        '</div>' +
      '</article>';
    }).join('');

    if (!kuang.dataset.shan) {
      kuang.dataset.shan = '1';
      kuang.addEventListener('click', function (e) {
        var an = e.target.closest('[data-shan]');
        if (!an) return;
        if (!window.confirm('删掉这条？广场上也会一起消失。')) return;
        var id = an.getAttribute('data-shan');
        she.cunTie(she.duTie().filter(function (t) { return t.id !== id; }));
        huaCai();
      });
    }
  }

  /* ---------- 个人设置 ---------- */
  var xuanSe = SE_BEI[0];

  function huaShezhi() {
    var ming = dangQian();
    var z = duZiliao(ming);
    xuanSe = z.se;

    var mingKuang = $('#shezhiMing');
    var jianKuang = $('#shezhiJianjie');
    if (mingKuang) {
      mingKuang.value = ming ? z.ming : '';
      mingKuang.disabled = !ming;
    }
    if (jianKuang) {
      jianKuang.value = ming ? z.jianjie : '';
      jianKuang.disabled = !ming;
    }

    var seKuang = $('#shezhiSe');
    if (seKuang) {
      seKuang.innerHTML = SE_BEI.map(function (s) {
        return '<button class="touxiangse' + (s === xuanSe ? ' on' : '') + '" type="button" role="radio"' +
          ' aria-checked="' + (s === xuanSe ? 'true' : 'false') + '" data-se="' + s + '"' +
          ' style="background:' + s + '" aria-label="头像底色 ' + s + '"></button>';
      }).join('');
      $$('[data-se]', seKuang).forEach(function (an) {
        an.addEventListener('click', function () {
          xuanSe = this.getAttribute('data-se');
          $$('[data-se]', seKuang).forEach(function (o) {
            var zi = o.getAttribute('data-se') === xuanSe;
            o.classList.toggle('on', zi);
            o.setAttribute('aria-checked', zi ? 'true' : 'false');
          });
        });
      });
    }

    var kouKuang = $('#shezhiKouwei');
    if (kouKuang) {
      kouKuang.innerHTML = KOUWEI.map(function (k) {
        var zi = z.kouwei.indexOf(k) !== -1;
        return '<label class="kouwei"><input type="checkbox" value="' + zhuanYi(k) + '"' +
          (zi ? ' checked' : '') + (ming ? '' : ' disabled') + '><span>' + zhuanYi(k) + '</span></label>';
      }).join('');
    }

    var zhang = $('#shezhiZhanghao');
    if (zhang) {
      zhang.textContent = ming
        ? '当前账号：' + ming + '　（密码存在这台浏览器里，没有服务器）'
        : '当前没有登录。登录后才能保存设置。';
    }

    /* 模型密钥：回填已存的那条（只给本机看，不显示在页面上给旁人） */
    var miKuang = $('#shezhiMiyao');
    if (miKuang) {
      var mi = '';
      try { mi = localStorage.getItem('fanlai-moxing-miyao') || ''; } catch (e) { mi = ''; }
      miKuang.value = mi;
      miKuang.disabled = !ming;
    }
  }

  function cunShezhi(e) {
    e.preventDefault();
    var ming = dangQian();
    var tiShi = $('#shezhiTishi');
    function shuo(wen, cuo) {
      if (!tiShi) return;
      tiShi.textContent = wen;
      tiShi.style.color = cuo ? '#a02f1d' : '#375541';
      clearTimeout(shuo._t);
      shuo._t = setTimeout(function () { tiShi.textContent = ''; }, 3800);
    }
    if (!ming) { shuo('先登录再改设置。', true); return; }

    var xinMing = ($('#shezhiMing') ? $('#shezhiMing').value : '').trim();
    if (!xinMing) { shuo('昵称不能空着。', true); if ($('#shezhiMing')) $('#shezhiMing').focus(); return; }
    if (xinMing.length > 12) { shuo('昵称最多 12 个字。', true); return; }

    var kou = $$('#shezhiKouwei input:checked').map(function (x) { return x.value; });
    var z = {
      ming: xinMing,
      jianjie: ($('#shezhiJianjie') ? $('#shezhiJianjie').value : '').trim().slice(0, 40),
      se: xuanSe,
      kouwei: kou
    };
    if (!cunZiliao(ming, z)) { shuo('浏览器没存住，检查一下存储设置。', true); return; }

    /* 密钥单独存：跟账号资料分开，换账号不会互相覆盖 */
    var miKuang = $('#shezhiMiyao');
    if (miKuang) {
      var mi = miKuang.value.trim();
      try {
        if (mi) localStorage.setItem('fanlai-moxing-miyao', mi);
        else localStorage.removeItem('fanlai-moxing-miyao');
        if (window.FANLAI_MOXING && typeof window.FANLAI_MOXING.cunMiyao === 'function') {
          window.FANLAI_MOXING.cunMiyao(mi);
        }
      } catch (e) { }
    }

    shuo('存好了。广场上的名字也跟着变了。');
    huaTou();
    huaShezhi();
    huaCai();
  }

  function huiFu() {
    var ming = dangQian();
    var tiShi = $('#shezhiTishi');
    if (!ming) { if (tiShi) tiShi.textContent = '先登录。'; return; }
    try { localStorage.removeItem(JIAN + ming); } catch (e) { }
    huaTou();
    huaShezhi();
    huaCai();
    if (tiShi) {
      tiShi.style.color = '#375541';
      tiShi.textContent = '恢复成默认了：头像用账号首字，没有简介和口味。';
      clearTimeout(huiFu._t);
      huiFu._t = setTimeout(function () { tiShi.textContent = ''; }, 3800);
    }
  }

  /* ---------- 启动 ---------- */
  function kaiShi() {
    huaTou();
    bangTiao();
    huaShezhi();

    var biao = $('#shezhiBiao');
    if (biao) biao.addEventListener('submit', cunShezhi);
    var hui = $('#shezhiQing');
    if (hui) hui.addEventListener('click', huiFu);

    var hash = (location.hash || '').replace('#', '');
    qieMian(mianBiao.indexOf(hash) !== -1 ? hash : 'cai', false);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', kaiShi);
  else kaiShi();
})();
