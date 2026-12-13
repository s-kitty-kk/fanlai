/* ============================================================
   桌卡片 · index 与 market 共用同一套渲染
   ------------------------------------------------------------
   对外接口（window.FANLAI_TAHUO）：
     loadTables()                读 data/tahuo.json，返回 Promise<桌数组>，已排好序
     renderTableCard(t, opt)     返回一个 <article class="tahuo-ka"> 元素
     paibiao(list)               排序：缺口的在前，其次距离
     xuqiu(t)                    这一桌缺什么（urgent 且没人认的）
     jindu(t, renling)           { yi, zong } 已认领 / 总项数
     duRenling / renling / chexiao   localStorage 认领读写
     duWode / cunWode            我开的桌
     dangqianYonghu()            当前演示身份，取站内已有的 fanlai-dangqian
   认领状态只存本机 localStorage，不发任何请求。
   ============================================================ */
(function () {
  'use strict';

  var LUJING = 'data/tahuo.json';
  var RENLING_JIAN = 'fanlai-tahuo-renling'; /* { 桌id: { 项序号: {name, at} } } */
  var WODE_JIAN = 'fanlai-tahuo-wode';       /* [ {id, cai, ren, place, time} ] */
  var SHENFEN_JIAN = 'fanlai-dangqian';      /* 站内已有的登录身份键 */

  var CHANGSHI = { veg: '素菜', meat: '荤菜', pot: '锅具', other: '杂事' };
  var CHANGSHI_SHUN = ['veg', 'meat', 'pot', 'other'];

  var huanCun = null;

  function zhuan(wen) {
    return String(wen == null ? '' : wen).replace(/[&<>"']/g, function (zi) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[zi];
    });
  }

  function juli(mi) {
    var m = Number(mi) || 0;
    if (m < 1000) return Math.round(m / 10) * 10 + ' 米';
    return (m / 1000).toFixed(1) + ' 公里';
  }

  function duWen(jian) {
    try { return localStorage.getItem(jian) || ''; } catch (e) { return ''; }
  }

  function duJSON(jian, mo) {
    var yuan = duWen(jian);
    if (!yuan) return mo;
    try { return JSON.parse(yuan); } catch (e) { return mo; }
  }

  function cunJSON(jian, zhi) {
    try { localStorage.setItem(jian, JSON.stringify(zhi)); return true; } catch (e) { return false; }
  }

  function dangqianYonghu() {
    return duWen(SHENFEN_JIAN) || '我';
  }

  function xianzai() {
    var d = new Date();
    var shi = d.getHours();
    var fen = d.getMinutes();
    return (shi < 10 ? '0' + shi : '' + shi) + ':' + (fen < 10 ? '0' + fen : '' + fen);
  }

  /* ---------- 认领读写 ---------- */
  function duRenling(zhuoId) {
    var quan = duJSON(RENLING_JIAN, {});
    return (quan && quan[zhuoId]) || {};
  }

  function renling(zhuoId, xu, ming) {
    var quan = duJSON(RENLING_JIAN, {});
    if (!quan[zhuoId]) quan[zhuoId] = {};
    quan[zhuoId][String(xu)] = { name: ming || dangqianYonghu(), at: xianzai() };
    if (!cunJSON(RENLING_JIAN, quan)) return null;
    return quan[zhuoId][String(xu)];
  }

  function chexiao(zhuoId, xu) {
    var quan = duJSON(RENLING_JIAN, {});
    if (!quan[zhuoId] || !quan[zhuoId][String(xu)]) return false;
    delete quan[zhuoId][String(xu)];
    return cunJSON(RENLING_JIAN, quan);
  }

  /* 一项的最终状态：本机认领优先，其次数据里预置的 */
  function xiangZhuangtai(xiang, renlingBiao) {
    var wo = renlingBiao && renlingBiao[String(xiang.xu)];
    if (wo) return { name: wo.name, at: wo.at, ziJi: true };
    if (xiang.taken) return { name: xiang.taken.name, at: xiang.taken.at, ziJi: false };
    return null;
  }

  function jindu(zhuo, renlingBiao) {
    var zong = 0;
    var yi = 0;
    for (var i = 0; i < zhuo.needs.length; i++) {
      zong++;
      if (xiangZhuangtai({ xu: i, taken: zhuo.needs[i].taken }, renlingBiao)) yi++;
    }
    return { yi: yi, zong: zong };
  }

  function xuqiu(zhuo) {
    var lie = [];
    for (var i = 0; i < zhuo.needs.length; i++) {
      var x = zhuo.needs[i];
      if (x.urgent && !x.taken) lie.push(x);
    }
    return lie;
  }

  function queHua(lie) {
    if (!lie.length) return '';
    if (lie.length === 1) {
      var x = lie[0];
      return '缺 1 个' + (x.slot === 'pot' ? '带锅的' : '带' + String(x.label).replace(/[（(].*$/, '') + '的');
    }
    return '缺 ' + (lie.length) + ' 项没着落';
  }

  function duanMing(place) {
    var duan = String(place || '').split(/[\s·|]+/)[0];
    return duan || String(place || '');
  }

  /* ---------- 读数据 ---------- */
  function paibiao(list) {
    return list.slice().sort(function (a, b) {
      var qa = xuqiu(a).length ? 0 : 1;
      var qb = xuqiu(b).length ? 0 : 1;
      if (qa !== qb) return qa - qb;
      var ma = Number(a.distanceM) || 0;
      var mb = Number(b.distanceM) || 0;
      if (ma !== mb) return ma - mb;
      return String(a.id) < String(b.id) ? -1 : 1;
    });
  }

  function loadTables() {
    if (huanCun) return huanCun;
    /* 双击打开（file://）时，浏览器会拦掉对 data/tahuo.json 的 fetch，
       拦完数据就是空的，后面的定位、列表、按钮全都动不了。
       所以同一份内容另存了 data/tahuo.js，直接给 window.TAHUO_ZHUO。
       有这个就先用它；走 http 时没有也行，退回读 json。 */
    if (window.TAHUO_ZHUO) {
      huanCun = Promise.resolve(paibiao((window.TAHUO_ZHUO && window.TAHUO_ZHUO.zhuo) || []));
      return huanCun;
    }
    huanCun = fetch(LUJING, { cache: 'no-cache' })
      .then(function (r) {
        if (!r.ok) throw new Error('读不到 data/tahuo.json（HTTP ' + r.status + '）');
        return r.json();
      })
      .then(function (shu) {
        var lie = (shu && shu.zhuo) || [];
        return paibiao(lie);
      })
      .catch(function (cuo) {
        huanCun = null;
        throw cuo;
      });
    return huanCun;
  }

  /* ---------- 卡片 ---------- */
  function renderTableCard(zhuo, xuan) {
    xuan = xuan || {};
    var que = xuqiu(zhuo);
    var jiu = Number(zhuo.seats && zhuo.seats.now) || 0;
    var shangXian = Number(zhuo.seats && zhuo.seats.max) || 0;
    var man = shangXian > 0 && jiu >= shangXian;
    var lian = 'table.html?id=' + encodeURIComponent(zhuo.id);
    var pin = '';
    var taste = zhuo.taste || [];
    var avoid = zhuo.avoid || [];
    var i;

    for (i = 0; i < taste.length; i++) pin += '<li>' + zhuan(taste[i]) + '</li>';
    for (i = 0; i < avoid.length; i++) pin += '<li class="ji">忌口 ' + zhuan(avoid[i]) + '</li>';

    var biaoji = '';
    if (que.length) biaoji += '<span class="tahuo-badge ji">' + zhuan(queHua(que)) + '</span>';
    if (man) biaoji += '<span class="tahuo-badge man">已满员 ' + jiu + ' / ' + shangXian + '</span>';

    var jiaru = man
      ? '<span class="tahuo-kawei-man">这桌人满了，看看别的桌</span>'
      : '<a class="anniu zhu" href="' + lian + '">进这桌</a>';

    var zhu = zhuo.host || {};
    var jiaRuShi = String(zhu.joined || '').split('-');
    var jiaRuWen = jiaRuShi.length >= 2
      ? jiaRuShi[0] + ' 年 ' + Number(jiaRuShi[1]) + ' 月加入'
      : (zhu.joined || '加入时间不详');

    var ka = document.createElement('article');
    ka.className = 'tahuo-ka';
    ka.setAttribute('data-id', zhuan(zhuo.id));
    if (man) ka.setAttribute('data-man', '1');
    ka.innerHTML =
      '<div class="tahuo-ka-ding">' +
        '<span class="tahuo-juli">' + zhuan(juli(zhuo.distanceM)) + '</span>' +
        '<span class="tahuo-shijian">今天 ' + zhuan(zhuo.startAt) + ' 开饭</span>' +
      '</div>' +
      '<h3 class="tahuo-ka-ti"><a href="' + lian + '">' + zhuan(duanMing(zhuo.place)) + '</a></h3>' +
      '<p class="tahuo-ka-di">' + zhuan(zhuo.place) + '</p>' +
      (pin ? '<ul class="tahuo-biaoqian">' + pin + '</ul>' : '') +
      (biaoji ? '<p class="tahuo-biaoji">' + biaoji + '</p>' : '') +
      '<p class="tahuo-zuowei">已到 <b>' + jiu + ' / ' + shangXian + '</b> · ' +
        (man ? '没有空位' : '还差 ' + (shangXian - jiu) + ' 人') + '</p>' +
      '<div class="tahuo-ka-zhu">' +
        '<img class="tahuo-touxiang" src="' + zhuan(zhu.host_avatar || zhu.avatar) + '" alt="' +
          zhuan((zhu.name || '发起人') + '的头像') + '" width="40" height="40" loading="lazy" decoding="async">' +
        '<span class="tahuo-zhu-ming">' + zhuan(zhu.name || '发起人') +
          '<small>信用 ' + zhuan(Number(zhu.credit || 0).toFixed(1)) + ' · ' + zhuan(jiaRuWen) + '</small>' +
        '</span>' +
      '</div>' +
      '<div class="tahuo-ka-wei">' + jiaru + '</div>';
    return ka;
  }

  /* ---------- 我开的桌 ---------- */
  function duWode() {
    var lie = duJSON(WODE_JIAN, []);
    return Array.isArray(lie) ? lie : [];
  }

  function cunWode(tiao) {
    var lie = duWode();
    lie.unshift(tiao);
    if (lie.length > 20) lie = lie.slice(0, 20);
    return cunJSON(WODE_JIAN, lie) ? lie : null;
  }

  window.FANLAI_TAHUO = {
    LUJING: LUJING,
    CHANGSHI: CHANGSHI,
    CHANGSHI_SHUN: CHANGSHI_SHUN,
    zhuan: zhuan,
    juli: juli,
    loadTables: loadTables,
    paibiao: paibiao,
    renderTableCard: renderTableCard,
    xuqiu: xuqiu,
    queHua: queHua,
    duanMing: duanMing,
    jindu: jindu,
    xiangZhuangtai: xiangZhuangtai,
    duRenling: duRenling,
    renling: renling,
    chexiao: chexiao,
    duWode: duWode,
    cunWode: cunWode,
    dangqianYonghu: dangqianYonghu,
    xianzai: xianzai
  };
})();
