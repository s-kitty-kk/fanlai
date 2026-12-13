/*
 * 登录 / 注册（denglu.html）
 * 课程演示：账号存 localStorage，不联网、不加密传输（本来也不发出去）。
 */
(function () {
  'use strict';

  var ZHANG = 'fanlai-zhanghao';
  var DANGQIAN = 'fanlai-dangqian';

  function duZhang() {
    try {
      var y = localStorage.getItem(ZHANG);
      return y ? JSON.parse(y) : {};
    } catch (e) { return {}; }
  }

  function cunZhang(x) {
    try { localStorage.setItem(ZHANG, JSON.stringify(x)); } catch (e) { }
  }

  function xianZai() {
    try { return localStorage.getItem(DANGQIAN) || ''; } catch (e) { return ''; }
  }

  function sheZai(ming) {
    try {
      if (ming) localStorage.setItem(DANGQIAN, ming);
      else localStorage.removeItem(DANGQIAN);
    } catch (e) { }
  }

  function huaTiShi() {
    var t = document.getElementById('dlTiShi');
    if (!t) return;
    var ming = xianZai();
    t.textContent = ming ? '现在是 ' + ming + ' 在逛。' : '还没登录。';
  }

  // 从哪一页被拦下来的，登录完回哪一页
  function huiTiao() {
    var m = /[?&]next=([^&]+)/.exec(location.search);
    var qu = m ? decodeURIComponent(m[1]) : 'index.html';
    if (qu.indexOf('denglu.html') !== -1) qu = 'index.html';
    location.replace(qu);
  }

  function jiaZai() {
    var dl = document.getElementById('dengluBiao');
    var zc = document.getElementById('zhuceBiao');
    if (!dl) return;
    huaTiShi();

    // 注意：denglu.html 里有一个 document 捕获阶段的 submit 监听（约 419 行），
    // 它先于这里执行，负责抖动/提示/「正在登录…」这些动效，并在校验不过时截住提交。
    // 也就是说校验规则现在有两份：这份和页面里那份。改任意一条（长度门槛、文案、
    // localStorage 键名）都要两份一起改，否则动效和真实校验会各说各话。
    dl.addEventListener('submit', function (e) {
      e.preventDefault();
      var ming = document.getElementById('dlyonghu').value.trim();
      var ma = document.getElementById('dlmima').value;
      var ti = document.getElementById('dlTiShi');
      var zhang = duZhang();
      if (ming.length < 2) { ti.textContent = '用户名至少两个字。'; return; }
      if (ma.length < 6) { ti.textContent = '密码至少六位。'; return; }
      if (!zhang[ming]) { ti.textContent = '这个用户名还没注册过，去下面的注册表建一个。'; return; }
      if (zhang[ming] !== ma) { ti.textContent = '密码对不上，再试一次。'; return; }
      sheZai(ming);
      huaTiShi();
      ti.textContent = '登录成功。收藏现在按账号分开存，本机原来那份可以在首页认领给 ' + ming + '。';
      document.dispatchEvent(new CustomEvent('fanlai:denglu', { detail: { ming: ming } }));
      huiTiao();
    });

    zc.addEventListener('submit', function (e) {
      e.preventDefault();
      var ming = document.getElementById('zcyonghu').value.trim();
      var ma = document.getElementById('zcmima').value;
      var ma2 = document.getElementById('zcmima2').value;
      var ti = document.getElementById('zcTiShi');
      var zhang = duZhang();
      if (ming.length < 2) { ti.textContent = '用户名至少两个字。'; return; }
      if (ma.length < 6) { ti.textContent = '密码至少六位。'; return; }
      if (ma !== ma2) { ti.textContent = '两次密码不一样。'; return; }
      if (zhang[ming]) { ti.textContent = '这个名字有人用了，换一个。'; return; }
      zhang[ming] = ma;
      cunZhang(zhang);
      sheZai(ming);
      huaTiShi();
      ti.textContent = '注册好了，已经用 ' + ming + ' 登录。';
      document.dispatchEvent(new CustomEvent('fanlai:denglu', { detail: { ming: ming } }));
      huiTiao();
    });

    var you = document.getElementById('dlYoke');
    if (you) {
      you.addEventListener('click', function () {
        try { localStorage.setItem('fanlai-youxu', '1'); } catch (e) { }
        huiTiao();
      });
    }

    var tui = document.getElementById('dlTui');
    if (tui) {
      tui.addEventListener('click', function () {
        sheZai('');
        huaTiShi();
        document.dispatchEvent(new CustomEvent('fanlai:denglu', { detail: { ming: '' } }));
        var ti = document.getElementById('dlTiShi');
        if (ti) ti.textContent = '已经退出，账号里的收藏留着，下次登录还在。';
      });
    }
  }

  document.addEventListener('DOMContentLoaded', jiaZai);
})();
