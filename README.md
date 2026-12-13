# 饭来 · 家常饭桌

> 一个人吃面，人多就加菜。

「饭来」是一个**家庭做饭场景网站**：把自己亲手做过的家常菜拍下来、记成菜谱，按「一个人 / 搭伙吃 / 摆一桌」这些真实用餐场景，找到一顿当下想吃的饭。

纯静态实现，**零第三方库、零构建工具**，用原生 HTML + CSS + JavaScript 手写完成。

## 功能一览

- **首页**：焦点图轮播、视频区、按场景入口（一个人吃面 / 搭伙吃 / 摆一桌）
- **菜品档案**：28 条实拍菜谱记录，支持按菜系、口味、辣度、耗时筛选
- **一道菜**：单道菜的详细做法页
- **一个人 / 搭伙吃 / 摆一桌**：按用餐场景组织的菜品浏览
- **配一道（点着配一道）**：按人数、口味、预算自动配菜
- **转盘 / 抽签**：Canvas 手写的「今天吃什么」转盘与抽签
- **分享广场**：一屏一张的吃完记录
- **我的**：成就、擅长、发过的菜
- **登录 / 注册**：本地模拟的用户体系
- **多语言**：内置中 / 英 / 日 三语切换

## 技术特点

- **HTML 语义化标签**：`header / nav / main / section / article / aside / footer / figure / figcaption`
- **CSS**：Flexbox 三栏布局、粘性导航（`position: sticky`）、绝对定位文字标签与渐变遮罩、响应式适配
- **JavaScript**：焦点图轮播、Swiper 初始化、Canvas 手写转盘与柱状图（不引图表库）
- **手写为主**：布局、交互、图表（Canvas 手写转盘与柱状图）均为手写；图标使用 FontAwesome（免费版）

## 目录结构

```
├── index.html          首页
├── route.html          一个人
├── market.html         搭伙吃
├── services.html       摆一桌
├── meal.html           菜品档案
├── detail.html         一道菜
├── create.html         配一道
├── table.html          单桌详情
├── fenxiang.html       分享广场
├── wode.html           我的
├── denglu.html         登录 / 注册
├── css/                样式
├── js/                 脚本
├── img/                图片资源
└── data/               数据
```

## 使用方式

纯静态站点，无需构建。直接用浏览器打开 `index.html`，或起一个本地静态服务器：

```bash
# Python
python -m http.server 8000
# 然后访问 http://localhost:8000
```

## 许可

[MIT](./LICENSE)
