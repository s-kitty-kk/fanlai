/*
 * 登录 / 注册入口与弹窗（全站共用，原来叫 kaimen.js）
 * 原则：游客直接进页面正常浏览，不拦、不跳转；
 *       点顶部的「登录 / 注册」才开窗，账号只存本机 localStorage。
 */
(function () {
  'use strict';

  var ZHANG = 'fanlai-zhanghao';
  var DANGQIAN = 'fanlai-dangqian';

  var kuang = null;
  var ruKou = null;
  var zhuangTai = null;
  var tiShi = null;
  var biaoQian = [];
  var biaoDan = {};

  /* ---------- 存取 ---------- */
  function du(ming) {
    try { return localStorage.getItem(ming) || ''; } catch (e) { return ''; }
  }

  function cun(ming, zhi) {
    try {
      if (zhi) localStorage.setItem(ming, zhi);
      else localStorage.removeItem(ming);
    } catch (e) { }
  }

  function duZhang() {
    try {
      var yuan = du(ZHANG);
      return yuan ? JSON.parse(yuan) : {};
    } catch (e) { return {}; }
  }

  function cunZhang(x) {
    cun(ZHANG, JSON.stringify(x));
  }

  function xianZai() {
    return du(DANGQIAN);
  }

  /* ---------- 页面底部的状态行 ---------- */
  function gaoZhuangTai(wen) {
    var hang = document.getElementById('shoucangzhuangtai');
    if (!hang) return;
    hang.textContent = wen;
    hang.hidden = false;
  }

  /* ---------- 入口按钮 ---------- */
  function gengXinRuKou() {
    if (!ruKou) return;
    var ming = xianZai();
    ruKou.textContent = ming ? ming : '登录 / 注册';
    ruKou.title = ming ? '现在是 ' + ming + ' 在逛，点开可退出' : '登录或注册，不登录也能继续看';
  }

  /* ---------- 弹窗 ---------- */
  function zaoKuang() {
    kuang = document.createElement('dialog');
    kuang.className = 'dengluchuang';
    kuang.id = 'dengluchuang';
    kuang.setAttribute('aria-labelledby', 'dengluchuangbiaoti');
    kuang.innerHTML =
      '<div class="tanchuanglan">' +
        '<h2 id="dengluchuangbiaoti">登录 / 注册</h2>' +
        '<button class="tanchuangguanbi" type="button" data-dengluguan>关闭</button>' +
      '</div>' +
      '<div class="denglunei">' +
        '<div class="denglubiaoqian" role="tablist" aria-label="登录或注册">' +
          '<button type="button" role="tab" data-biaoqian="denglu" aria-selected="true">登录</button>' +
          '<button type="button" role="tab" data-biaoqian="zhuce" aria-selected="false">注册</button>' +
        '</div>' +
        '<p class="dengluzhuangtai" id="dengluzhuangtai">还没登录。</p>' +
        '<div class="denglukuaijie">' +
          '<p class="denglukuaijie-biao">不想打字：点一个身份直接进</p>' +
          '<div class="denglukuaijie-pai">' +
            '<button type="button" class="anniu" data-shenfen="陈默">陈默<small>开过三桌</small></button>' +
            '<button type="button" class="anniu" data-shenfen="李知">李知<small>带过菜</small></button>' +
            '<button type="button" class="anniu" data-shenfen="王野">王野<small>负责火</small></button>' +
          '</div>' +
        '</div>' +
        '<form class="dengluBiao" id="dengluchuangbiao" novalidate>' +
          '<div class="zaocaihang">' +
            '<label class="zaocaibiao" for="dengluchuangkou">用户名</label>' +
            '<input class="zaocaishu" id="dengluchuangkou" name="yonghu" type="text" autocomplete="username" placeholder="起一个自己记得住的" maxlength="20">' +
          '</div>' +
          '<div class="zaocaihang">' +
            '<label class="zaocaibiao" for="dengluchuangmi">密码</label>' +
            '<input class="zaocaishu" id="dengluchuangmi" name="mima" type="password" autocomplete="current-password" placeholder="至少 6 位">' +
          '</div>' +
          '<div class="zaocaihang">' +
            '<label class="zaocaijilu"><input type="checkbox" id="dengluchuangji" checked> 下次打开还记着我</label>' +
          '</div>' +
          '<div class="zaocaicaozuo">' +
            '<button class="anniu" type="submit">登录</button>' +
            '<button class="lianjieanniu" type="button" data-dengluguan>先逛，不登录</button>' +
            '<button class="lianjieanniu" type="button" data-denglutui hidden>退出登录</button>' +
          '</div>' +
        '</form>' +
        '<form class="dengluBiao" id="zhucechuangbiao" novalidate hidden>' +
          '<div class="zaocaihang">' +
            '<label class="zaocaibiao" for="zhucechuangkou">用户名</label>' +
            '<input class="zaocaishu" id="zhucechuangkou" name="yonghu" type="text" autocomplete="username" placeholder="两个字以上" maxlength="20">' +
          '</div>' +
          '<div class="zaocaihang">' +
            '<label class="zaocaibiao" for="zhucechuangmi">密码</label>' +
            '<input class="zaocaishu" id="zhucechuangmi" name="mima" type="password" autocomplete="new-password" placeholder="六位以上">' +
          '</div>' +
          '<div class="zaocaihang">' +
            '<label class="zaocaibiao" for="zhucechuangmi2">再输一遍</label>' +
            '<input class="zaocaishu" id="zhucechuangmi2" name="mima2" type="password" autocomplete="new-password" placeholder="和上一格一样">' +
          '</div>' +
          '<div class="zaocaicaozuo">' +
            '<button class="anniu" type="submit">注册并登录</button>' +
            '<button class="lianjieanniu" type="button" data-dengluguan>先逛，不登录</button>' +
          '</div>' +
        '</form>' +
        '<p class="zaocaijieguo" id="dengluchuangtishi" role="status"></p>' +
        '<p class="denglushuoming">账号只存在这台设备的浏览器里，不联网；不想登录也能接着逛，菜照样看。</p>' +
      '</div>';
    document.body.appendChild(kuang);

    zhuangTai = kuang.querySelector('#dengluzhuangtai');
    tiShi = kuang.querySelector('#dengluchuangtishi');
    biaoDan.denglu = kuang.querySelector('#dengluchuangbiao');
    biaoDan.zhuce = kuang.querySelector('#zhucechuangbiao');
    biaoQian = Array.prototype.slice.call(kuang.querySelectorAll('[data-biaoqian]'));

    biaoQian.forEach(function (b) {
      b.addEventListener('click', function () {
        qieBiao(b.getAttribute('data-biaoqian'));
      });
    });

    // 一键身份：不想打字就点一个名字，账号没建过就先建一个
    Array.prototype.slice.call(kuang.querySelectorAll('[data-shenfen]')).forEach(function (b) {
      b.addEventListener('click', function () {
        var ming = b.getAttribute('data-shenfen');
        var zhang = duZhang();
        if (!zhang[ming]) { zhang[ming] = '123456'; cunZhang(zhang); }
        cun(DANGQIAN, ming);
        shuaZhuangTai();
        guanKuang();
        shuoHao('已用 ' + ming + ' 登录，收藏按账号分开存了。');
        document.dispatchEvent(new CustomEvent('fanlai:denglu', { detail: { ming: ming } }));
      });
    });

    kuang.addEventListener('click', function (e) {
      if (e.target.closest('[data-dengluguan]')) guanKuang();
      if (e.target.closest('[data-denglutui]')) tuiChu();
    });

    // 点弹窗外的遮罩关窗：事件 target 是 dialog 本身，用坐标判断落在框外
    kuang.addEventListener('pointerdown', function (e) {
      if (e.target !== kuang) return;
      var r = kuang.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
        guanKuang();
      }
    });

    biaoDan.denglu.addEventListener('submit', dengLu);
    biaoDan.zhuce.addEventListener('submit', zhuCe);

    kuang.addEventListener('close', function () {
      document.body.classList.remove('youchuang');
    });
  }

  function qieBiao(na) {
    biaoQian.forEach(function (b) {
      var xuan = b.getAttribute('data-biaoqian') === na;
      b.setAttribute('aria-selected', xuan ? 'true' : 'false');
    });
    biaoDan.denglu.hidden = na !== 'denglu';
    biaoDan.zhuce.hidden = na !== 'zhuce';
    if (tiShi) tiShi.textContent = '';
    var di = kuang.querySelector(na === 'denglu' ? '#dengluchuangkou' : '#zhucechuangkou');
    if (di) di.focus();
  }

  function shuaZhuangTai() {
    var ming = xianZai();
    if (zhuangTai) zhuangTai.textContent = ming ? '现在是 ' + ming + ' 在逛。' : '还没登录，也能正常看菜。';
    var tui = kuang.querySelector('[data-denglutui]');
    if (tui) tui.hidden = !ming;
    gengXinRuKou();
  }

  function kaiKuang(na) {
    if (!kuang) return;
    shuaZhuangTai();
    if (tiShi) tiShi.textContent = '';
    if (typeof kuang.showModal === 'function') {
      if (!kuang.open) kuang.showModal();
    } else {
      kuang.setAttribute('open', '');
    }
    document.body.classList.add('youchuang');
    // 先让窗显示出来再切标签，focus 才落得进去
    qieBiao(na || 'denglu');
  }

  function guanKuang() {
    if (!kuang) return;
    if (typeof kuang.close === 'function' && kuang.open) kuang.close();
    else kuang.removeAttribute('open');
    document.body.classList.remove('youchuang');
    if (ruKou) ruKou.focus();
  }

  function shuoHao(wen) {
    gaoZhuangTai(wen);
  }

  function dengLu(e) {
    e.preventDefault();
    var ming = document.getElementById('dengluchuangkou').value.trim();
    var ma = document.getElementById('dengluchuangmi').value;
    var zhang = duZhang();
    if (ming.length < 2) { tiShi.textContent = '用户名至少两个字。'; return; }
    if (ma.length < 6) { tiShi.textContent = '密码至少六位。'; return; }
    if (!zhang[ming]) {
      qieBiao('zhuce');
      document.getElementById('zhucechuangkou').value = ming;
      tiShi.textContent = '这个用户名还没注册过，先在这边建一个。';
      return;
    }
    if (zhang[ming] !== ma) { tiShi.textContent = '密码对不上，再试一次。'; return; }
    cun(DANGQIAN, ming);
    shuaZhuangTai();
    guanKuang();
    shuoHao('已用 ' + ming + ' 登录，收藏按账号分开存了。');
    document.dispatchEvent(new CustomEvent('fanlai:denglu', { detail: { ming: ming } }));
  }

  function zhuCe(e) {
    e.preventDefault();
    var ming = document.getElementById('zhucechuangkou').value.trim();
    var ma = document.getElementById('zhucechuangmi').value;
    var ma2 = document.getElementById('zhucechuangmi2').value;
    var zhang = duZhang();
    if (ming.length < 2) { tiShi.textContent = '用户名至少两个字。'; return; }
    if (ma.length < 6) { tiShi.textContent = '密码至少六位。'; return; }
    if (ma !== ma2) { tiShi.textContent = '两次密码不一样。'; return; }
    if (zhang[ming]) { tiShi.textContent = '这个名字有人用了，换一个。'; return; }
    zhang[ming] = ma;
    cunZhang(zhang);
    cun(DANGQIAN, ming);
    shuaZhuangTai();
    guanKuang();
    shuoHao('注册好了，已经用 ' + ming + ' 登录。');
    document.dispatchEvent(new CustomEvent('fanlai:denglu', { detail: { ming: ming } }));
  }

  function tuiChu() {
    var ming = xianZai();
    cun(DANGQIAN, '');
    shuaZhuangTai();
    if (tiShi) tiShi.textContent = '已经退出，账号里的收藏下次登录还在。';
    if (ming) shuoHao('已经退出 ' + ming + '，页面照常看。');
    document.dispatchEvent(new CustomEvent('fanlai:denglu', { detail: { ming: '' } }));
  }

  /* ---------- 启动 ---------- */
  function qiDong() {
    var hu = document.querySelector('.zhanghu');
    if (hu) {
      ruKou = document.createElement('button');
      ruKou.type = 'button';
      ruKou.className = 'anniu dengluanniu';
      ruKou.id = 'denglurukou';
      ruKou.addEventListener('click', function () { kaiKuang(); });
      hu.insertBefore(ruKou, hu.firstChild);
    }

    zaoKuang();
    gengXinRuKou();

    var chuan = /[?&]denglu=([a-z]+)/.exec(location.search);
    if (chuan) {
      kaiKuang(chuan[1] === 'zhuce' ? 'zhuce' : 'denglu');
      var qing = location.search.replace(/[?&]denglu=[a-z]+/, '');
      try { history.replaceState(null, '', location.pathname + qing + location.hash); } catch (e) { }
    } else if (location.hash === '#denglu') {
      kaiKuang();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', qiDong);
  } else {
    qiDong();
  }

  window.FANLAI_DENGLU = {
    ming: xianZai,
    dakai: kaiKuang,
    guanbi: guanKuang
  };
})();
