/*
 * 写菜页的大模型配置
 *
 * 这里**不放密钥**。原因：前端代码谁都能看，密钥写在 js 里等于公开；
 * 一旦把项目开源或发给老师，key 就跟着文件走了。真实上线的做法是
 * 把请求转给自家服务端，由服务端拿密钥去调模型。
 *
 * 现在这样处理：
 *   1. 打开 create.html，默认用「本地规则」把菜谱补齐，功能照常演示，
 *      页面会标「本地预演」，不联网、不花钱、也不需要账号。
 *   2. 想试真模型，在「我的 → 个人设置 → 模型密钥」里填一次，
 *      密钥只存在你自己这台浏览器的 localStorage（键名 fanlai-moxing-miyao），
 *      不会写进任何文件，也不会提交到仓库。
 *   3. 清掉那条 localStorage，就等于把密钥撤掉，页面回到本地规则。
 *
 * 接口是 OpenAI 兼容格式（POST /chat/completions），换服务商只要改前两行。
 */
(function () {
  'use strict';

  var KEY_JIAN = 'fanlai-moxing-miyao';
  var miyao = '';
  try {
    miyao = localStorage.getItem(KEY_JIAN) || '';
  } catch (e) {
    miyao = '';
  }

  window.FANLAI_MOXING = {
    /* 演示模式：pingshen.js 里的传输层用预置数据回复，不联网、不花钱。
       这里保留接口地址只是为了让「高级」栏能显示在用哪个模型，
       浏览器不会真的往这个地址发请求。 */
    yanshi: !miyao,
    jiekou: 'https://api.deepseek.com',
    moxing: 'deepseek-flash',
    miyao: miyao,
    /* 有没有可用的密钥，页面据此决定走模型还是本地规则 */
    youMiyao: function () {
      try {
        return !!localStorage.getItem(KEY_JIAN);
      } catch (e) {
        return false;
      }
    },
    /* 设置页保存后立刻生效，不用刷新 */
    cunMiyao: function (xin) {
      try {
        if (xin) localStorage.setItem(KEY_JIAN, xin);
        else localStorage.removeItem(KEY_JIAN);
        window.FANLAI_MOXING.miyao = xin || '';
        return true;
      } catch (e) {
        return false;
      }
    }
  };
})();
