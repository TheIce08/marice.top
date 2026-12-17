/* ============================================================
 * marice.top 个人主页 - 站点数据配置
 * 所有可编辑内容集中在这里，修改后刷新即可，无需动 HTML
 * ============================================================ */

window.SITE_CONFIG = {
  /* ---- 基本信息 ---- */
  name: "Marice",
  title: "Marice 的个人主页",
  avatar: "./static/img/logo.jpg",
  avatarFrame: "./static/img/logokuang.png",
  description: "冰火之砺 · 分享技术和生活",

  /* ---- 欢迎语 ---- */
  welcome: {
    prefix: "Hi I' m",
    name: "Marice",
  },

  /* ---- 简介描述（支持 HTML）---- */
  descriptions: [
    '👦 <span class="purpleText">Ctrl C&V</span> Developer',
    '📝 Follow <span class="purpleText textBackground">yourself</span> and your goals forever.',
  ],

  /* ---- 左侧定位信息 ---- */
  location: "China - JiangSu",
  school: "JPCHS",

  /* ---- 左侧标签 ---- */
  tags: ["吃货", "摄影", "高三", "网页", "铁路", "慢跑", "前端", "骑行"],

  /* ---- 左侧时间线 ---- */
  timeline: [
    { title: "敬请期待", date: "2025.3" },
    { title: "个人主页更新", date: "2025.2" },
    { title: "注册域名 marice.top", date: "2023.12" },
    { title: "开启博客之路", date: "2021.10" },
    { title: "初识前端", date: "2019.9" },
  ],

  /* ---- 社交图标（icon 为阿里图标库符号 id）---- */
  social: [
    {
      icon: "#icon-github-fill",
      tip: "Github",
      href: "https://github.com/TheIce08",
      rel: "nofollow",
      external: true,
    },
    {
      icon: "#icon-mail",
      tip: "Mail",
      href: "mailto:i@marice.top",
      external: false,
    },
    {
      icon: "#icon-dashang",
      tip: "赞助",
      href: "javascript:void(0)",
      external: false,
      onClick: "pop('./static/img/wxzsm.jpg')",
    },
    {
      icon: "#icon-QQ",
      tip: "QQ",
      href: "javascript:void(0)",
      external: false,
      onClick: "pop('./static/img/qq.jpg')",
    },
  ],

  /* ---- Site 板块（网站导航）----
   * 已下线：云盘(sp.marice.top)、证书管道(cert.marice.top)
   * 需要时取消注释即可恢复
   */
  sites: [
    {
      title: "成长段位",
      desc: "成长值 · 段位 · 升级",
      href: "./reward/",
      img: "./reward/icon.svg",
      alt: "RW",
    },
    {
      title: "博客",
      desc: "科技与生活",
      href: "https://blog.marice.top/",
      img: "./static/img/webp/i1.webp",
      alt: "BK",
    },
    {
      title: "自媒体",
      desc: "哔哩哔哩 干杯",
      href: "https://space.bilibili.com/1466122645",
      img: "./static/img/webp/i4.webp",
      alt: "BZ",
    },
    // { title: "云盘", desc: "存储收集文件", href: "https://sp.marice.top/", img: "./static/img/webp/i2.webp", alt: "YP" },
    // { title: "证书管道", desc: "让证书永不过期", href: "https://cert.marice.top/", img: "./static/img/webp/i3.webp", alt: "ZS" },
  ],

  /* ---- Project 板块（项目）---- */
  projects: [
    {
      title: "倒数日 II",
      desc: "你的桌面轻量计时神器",
      href: "https://blog.marice.top/posts/i72s.html",
      img: "https://cdn.marice.top/img/homepage/67a94ddf68f33.png",
      alt: "dsr",
    },
    {
      title: "冰块聚能刷",
      desc: "Ctrl C&V 你懂的",
      href: "https://blog.marice.top/posts/17335.html",
      img: "https://cdn.marice.top/img/homepage/67a94e673b963.png",
      alt: "jns",
    },
    {
      title: "十年之约",
      desc: "Forever Blog",
      href: "https://www.foreverblog.cn/blog/6504.html",
      img: "https://cdn.marice.top/img/homepage/67a94f726a434.png",
      alt: "SN",
    },
    {
      title: "开往 #1164",
      desc: "Travelling.....",
      href: "https://www.travellings.cn/go-by-clouds.html",
      img: "https://cdn.marice.top/img/homepage/travelling-dark.png",
      alt: "KW",
    },
  ],

  /* ---- Skills 技能图标 ---- */
  skills: {
    pc: "./static/svg/skillPc.svg",
    wap: "./static/svg/skillWap.svg",
  },

  /* ---- 页脚备案信息 ---- */
  footer: {
    copyright: "Marice © 2026",
    icp: { text: "苏ICP备2026094185号", href: "https://beian.miit.gov.cn/" },
    police: {
      text: "苏公网安备32058102003288号",
      href: "https://beian.mps.gov.cn/#/query/webSearch?code=32058102003288",
      img: "./static/img/gonganbeian.png",
    },
  },

  /* ---- 贪吃蛇 SVG（随主题切换）---- */
  snake: {
    light: "./static/svg/snake-Light.svg",
    dark: "./static/svg/snake-Dark.svg",
  },
};
