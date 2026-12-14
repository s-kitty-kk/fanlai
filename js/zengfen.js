/* 加分件：一键换主题 + 手机底部导航（自己造节点，页面不动） */
(function () {
  'use strict';
  var K = 'fanlai-zhuti';

  function zhi() {
    try { return localStorage.getItem(K) || 'nuan'; } catch (e) { return 'nuan'; }
  }
  function cun(v) { try { localStorage.setItem(K, v); } catch (e) {} }

  function an() {
    var b = document.createElement('button');
    b.className = 'zhuti-an';
    b.type = 'button';
    b.setAttribute('aria-label', '切换深浅配色');
    b.innerHTML = '<i class="fa-solid fa-moon" aria-hidden="true"></i>';
    b.addEventListener('click', function () {
      var xianzai = document.documentElement.getAttribute('data-zhuti') === 'ye' ? 'nuan' : 'ye';
      huan(xianzai);
      cun(xianzai);
    });
    document.body.appendChild(b);
  }

  /* 适老化大字按钮：和换主题一个套路，点一下整站放大 15%，偏好存 localStorage */
  var ZK = 'fanlai-zihao';

  function zihaoQu() {
    try { return localStorage.getItem(ZK) || 'xiao'; } catch (e) { return 'xiao'; }
  }
  function zihaoCun(v) { try { localStorage.setItem(ZK, v); } catch (e) {} }

  function ziAn() {
    var b = document.createElement('button');
    b.className = 'zihao-an';
    b.type = 'button';
    b.setAttribute('aria-label', '切换大字模式');
    b.innerHTML = '大';
    b.addEventListener('click', function () {
      var xianzai = document.documentElement.getAttribute('data-zihao') === 'da' ? 'xiao' : 'da';
      ziHuan(xianzai);
      zihaoCun(xianzai);
    });
    document.body.appendChild(b);
  }

  function ziHuan(v) {
    var b = document.querySelector('.zihao-an');
    if (v === 'da') {
      document.documentElement.setAttribute('data-zihao', 'da');
      if (b) b.setAttribute('aria-pressed', 'true');
    } else {
      document.documentElement.removeAttribute('data-zihao');
      if (b) b.setAttribute('aria-pressed', 'false');
    }
  }

  function huan(v) {
    if (v === 'ye') {
      document.documentElement.setAttribute('data-zhuti', 'ye');
      var i = document.querySelector('.zhuti-an i');
      if (i) i.className = 'fa-solid fa-sun';
      var b = document.querySelector('.zhuti-an');
      if (b) b.setAttribute('aria-pressed', 'true');
    } else {
      document.documentElement.removeAttribute('data-zhuti');
      var i2 = document.querySelector('.zhuti-an i');
      if (i2) i2.className = 'fa-solid fa-moon';
      var b2 = document.querySelector('.zhuti-an');
      if (b2) b2.setAttribute('aria-pressed', 'false');
    }
  }

  function dibu() {
    // 按文件名认页面，比 data-yemian 稳（那套值各页不统一：dahuo/dangan/shoucang…）
    var wj = (location.pathname.split('/').pop() || 'index.html').split('?')[0];
    if (!wj) wj = 'index.html';
    var guan = {
      'index.html': 'index.html',
      'meal.html': 'meal.html',
      'detail.html': 'meal.html',
      'market.html': 'market.html',
      'table.html': 'market.html',
      'fenxiang.html': 'fenxiang.html',
      'wode.html': 'wode.html'
    };
    var dq = guan[wj] || '';
    var xiang = [
      ['index.html', 'fa-house', '首页'],
      ['market.html', 'fa-people-group', '搭伙'],
      ['meal.html', 'fa-book-open', '菜谱'],
      ['fenxiang.html', 'fa-camera-retro', '吃完'],
      ['wode.html', 'fa-user', '我的']
    ];
    var n = document.createElement('nav');
    n.className = 'dibu';
    n.setAttribute('aria-label', '手机底部导航');
    var h = '';
    for (var i = 0; i < xiang.length; i++) {
      var x = xiang[i];
      var cur = (x[0] === dq) ? ' aria-current="page"' : '';
      h += '<a href="' + x[0] + '"' + cur + '><i class="fa-solid ' + x[1] + '" aria-hidden="true"></i><span>' + x[2] + '</span></a>';
    }
    n.innerHTML = h;
    document.body.appendChild(n);
  }


  /* ---------- 弹幕：只在分享广场出现 ---------- */
  function danmu() {
    var tai = document.getElementById('fx-ka');
    if (!tai) return;
    var kuang = document.createElement('div');
    kuang.className = 'danmu';
    kuang.setAttribute('aria-hidden', 'true');
    tai.parentNode.insertBefore(kuang, tai);

    var hua = ['这桌看着就暖和', '锅得多大', '下次我也这么试', '八分钟真准', '一个人也摆两个碗',
               '凉菜先摆这一步太重要', '土豆先炸一遍更稳', '明天买料', '收藏了', '火候得盯着'];
    var kai = true;
    var ji = 0;

    function pao() {
      if (!kai) return;
      var d = document.createElement('span');
      d.className = 'danmu-ju';
      d.textContent = hua[ji % hua.length];
      ji++;
      d.style.top = (6 + Math.random() * 62) + '%';
      d.style.animationDuration = (7 + Math.random() * 4).toFixed(1) + 's';
      kuang.appendChild(d);
      setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 12000);
    }

    pao();
    setInterval(pao, 1500);
    setTimeout(pao, 600);

    var an = document.createElement('button');
    an.className = 'danmu-an';
    an.type = 'button';
    an.setAttribute('aria-pressed', 'true');
    an.innerHTML = '<i class="fa-solid fa-comment-dots" aria-hidden="true"></i>弹幕开';
    an.addEventListener('click', function () {
      kai = !kai;
      an.setAttribute('aria-pressed', kai ? 'true' : 'false');
      an.innerHTML = '<i class="fa-solid fa-comment-dots" aria-hidden="true"></i>' + (kai ? '弹幕开' : '弹幕关');
      if (!kai) kuang.innerHTML = '';
    });
    kuang.parentNode.insertBefore(an, kuang.nextSibling);
  }

  /* ---------- 柱状图：我的页，近 12 次到席 ---------- */
  function zhu() {
    var kuai = document.getElementById('wode-xinyong') || document.querySelector('[id*="xinyong"]');
    if (!kuai || kuai.querySelector('canvas.zhu')) return;
    var shu = [11, 9, 12, 8, 10, 7, 12, 12, 9, 11, 10, 12];
    var biao = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];

    var wai = document.createElement('div');
    wai.className = 'zhu-kuai';
    wai.innerHTML = '<p class="zhu-ti">近 12 个月的搭伙次数 <span>最多的一个月 12 次，最少 7 次</span></p>';
    var cv = document.createElement('canvas');
    cv.className = 'zhu';
    cv.width = 760;
    cv.height = 220;
    cv.setAttribute('role', 'img');
    cv.setAttribute('aria-label', '近 12 个月每月搭伙次数柱状图：' + biao.map(function (b, i) { return b + ' ' + shu[i] + ' 次'; }).join('，'));
    wai.appendChild(cv);
    kuai.appendChild(wai);

    var c = cv.getContext('2d');
    var kuan = cv.width, gao = cv.height;
    var zuo = 34, xia = 34, shang = 12;
    var mei = (kuan - zuo - 10) / shu.length;
    var zui = 12;

    c.clearRect(0, 0, kuan, gao);
    c.strokeStyle = '#e0c69c';
    c.lineWidth = 1;
    c.font = '11px sans-serif';
    c.fillStyle = '#7d6553';

    for (var g = 0; g <= 3; g++) {
      var y = shang + (gao - shang - xia) * g / 3;
      c.beginPath(); c.moveTo(zuo, y); c.lineTo(kuan - 6, y); c.stroke();
      c.fillText(String(zui - zui * g / 3), 4, y + 4);
    }

    for (var i = 0; i < shu.length; i++) {
      var h = (gao - shang - xia) * shu[i] / zui;
      var x = zuo + mei * i + mei * 0.2;
      var b = mei * 0.6;
      var grd = c.createLinearGradient(0, gao - xia - h, 0, gao - xia);
      grd.addColorStop(0, '#b3351d');
      grd.addColorStop(1, '#f7d68d');
      c.fillStyle = grd;
      c.fillRect(x, gao - xia - h, b, h);
      c.fillStyle = '#7d6553';
      if (i % 2 === 0) c.fillText(biao[i], x - 2, gao - 12);
      c.fillStyle = '#8a2b16';
      c.fillText(String(shu[i]), x + b / 2 - 6, gao - xia - h - 5);
    }
    c.strokeStyle = '#8a2b16';
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(zuo, gao - xia);
    c.lineTo(kuan - 6, gao - xia);
    c.stroke();
  }

  /* ---------- 摄像头：分享广场，拍一张贴到成品里 ---------- */
  function xiangji() {
    /* 「拍一张」按钮交给 jx-feed.js 每画一张卡时带出来一个。
       原来是在首屏往 .fx-zuo 里塞一次，翻页重写 innerHTML 就把它抹掉，
       再翻回来也不会长出来。这里只建一次拍照层，点击走 document 委托。 */
    if (!document.getElementById('fx-kuai') || document.getElementById('fx-xiangji')) return;

    var he = document.createElement('div');
    he.className = 'xiangji';
    he.id = 'fx-xiangji';
    he.innerHTML =
      '<video id="fx-shipin" playsinline muted autoplay></video>' +
      '<div class="xiangji-an">' +
        '<button class="fx-an" id="fx-zhao" type="button">按一下拍</button>' +
        '<button class="fx-an" id="fx-guan" type="button">关掉</button>' +
      '</div>' +
      '<p class="fx-hui" id="fx-xj-hui">拍下来的照片只留在这台电脑的内存里，刷新就没了。</p>';
    document.body.appendChild(he);

    var liu = null;
    document.addEventListener('click', function (e) {
      var an = e.target.closest ? e.target.closest('#fx-pai') : null;
      if (!an) return;
      he.classList.add('kai');
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        document.getElementById('fx-xj-hui').textContent = '这台浏览器不支持调摄像头，用手机打开就能拍。';
        return;
      }
      navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false })
        .then(function (s) {
          liu = s;
          document.getElementById('fx-shipin').srcObject = s;
          document.getElementById('fx-xj-hui').textContent = '对准菜，按一下拍。照片只留在这台电脑里。';
        })
        .catch(function () {
          document.getElementById('fx-xj-hui').textContent = '没拿到摄像头权限（或者这台机器没摄像头），可以先不用这张照片。';
        });
    });

    document.getElementById('fx-guan').addEventListener('click', function () {
      he.classList.remove('kai');
      if (liu) { liu.getTracks().forEach(function (t) { t.stop(); }); liu = null; }
    });

    document.getElementById('fx-zhao').addEventListener('click', function () {
      var v = document.getElementById('fx-shipin');
      if (!v.videoWidth) {
        document.getElementById('fx-xj-hui').textContent = '画面还没出来，等一下再按。';
        return;
      }
      var c = document.createElement('canvas');
      c.width = v.videoWidth;
      c.height = v.videoHeight;
      c.getContext('2d').drawImage(v, 0, 0);
      var url = c.toDataURL('image/jpeg', 0.8);
      var tu = document.querySelector('.fx-ka .fx-tu img');
      if (tu) {
        tu.src = url;
        tu.alt = '刚拍的一张成品';
      }
      he.classList.remove('kai');
      if (liu) { liu.getTracks().forEach(function (t) { t.stop(); }); liu = null; }
      var t = document.getElementById('fx-tishi');
      if (t) { t.textContent = '换上了，这张只在本机'; t.classList.add('kai'); setTimeout(function(){ t.classList.remove('kai'); }, 1800); }
    });
  }

  function qi() {
    huan(zhi());
    an();
    ziHuan(zihaoQu());
    ziAn();
    dibu();
    danmu();
    zhu();
    xiangji();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', qi);
  else qi();
})();
