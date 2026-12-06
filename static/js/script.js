/* ============================================================
 * marice.top 个人主页 - 脚本
 * 数据渲染 + 主题切换 + 图片预览
 * ============================================================ */
console.log('%cCopyright © 2025 marice.top',
  'background-color: #ff00ff; color: white; font-size: 24px; font-weight: bold; padding: 10px;'
);

/* ---- 工具 ---- */
function $(sel, root) {
  return (root || document).querySelector(sel);
}

/* ---- 从 config 渲染页面 ---- */
function renderPage() {
  const C = window.SITE_CONFIG;
  if (!C) return;

  // 位置信息
  $('#cfg-location').textContent = C.location || '';
  $('#cfg-school').textContent = C.school || '';
  $('#cfg-name').textContent = C.name || '';

  // 简介
  const descBox = $('#cfg-descriptions');
  descBox.innerHTML = (C.descriptions || []).map(d => `<div class="description">${d}</div>`).join('');

  // 标签
  $('#cfg-tags').innerHTML = (C.tags || [])
    .map(t => `<div class="left-tag-item">${t}</div>`).join('');

  // 时间线
  $('#line').innerHTML = (C.timeline || [])
    .map(item => `<li><div class="focus"></div><div>${item.title}</div><div>${item.date}</div></li>`)
    .join('');

  // 社交图标 + 主题切换开关
  $('#cfg-social').innerHTML = (C.social || []).map(s => {
    const click = s.onClick ? ` onclick="${s.onClick}"` : '';
    const rel = s.rel || (s.external ? 'nofollow' : '');
    const target = s.external ? ' target="_blank"' : '';
    return `<a class="iconItem" href="${s.href}"${click}${target}${rel ? ` rel="${rel}"` : ''}>
      <svg class="icon" aria-hidden="true"><use xlink:href="${s.icon}"></use></svg>
      <div class="iconTip">${s.tip}</div>
    </a>`;
  }).join('') + `
    <a class="switch" href="javascript:void(0)" aria-label="切换主题">
      <div class="onoffswitch">
        <input type="checkbox" name="onoffswitch" class="onoffswitch-checkbox" id="myonoffswitch" checked>
        <label class="onoffswitch-label" for="myonoffswitch">
          <span class="onoffswitch-inner"></span>
          <span class="onoffswitch-switch"></span>
        </label>
      </div>
    </a>`;

  // Site 板块
  $('#cfg-sites').innerHTML = (C.sites || []).map(item =>
    `<a class="projectItem a" target="_blank" href="${item.href}" rel="nofollow">
      <div class="projectItemLeft"><h1>${item.title}</h1><p>${item.desc}</p></div>
      <div class="projectItemRight"><img src="${item.img}" alt="${item.alt}" loading="lazy"></div>
    </a>`
  ).join('');

  // Project 板块
  $('#cfg-projects').innerHTML = (C.projects || []).map(item =>
    `<a class="projectItem b" target="_blank" href="${item.href}" rel="nofollow">
      <div class="projectItemLeft"><h1>${item.title}</h1><p>${item.desc}</p></div>
      <div class="projectItemRight"><img src="${item.img}" alt="${item.alt}" loading="lazy"></div>
    </a>`
  ).join('');

  // Skills
  const sk = C.skills || {};
  $('#cfg-skills').innerHTML =
    `<img id="skillPc" src="${sk.pc}" alt="技能" loading="lazy">` +
    `<img id="skillWap" src="${sk.wap}" alt="技能" loading="lazy">`;

  // 页脚
  const f = C.footer || {};
  $('#cfg-footer').innerHTML = `
    <span>${f.copyright || ''}</span>
    <span>|</span>
    <a href="${f.icp.href}" target="_blank" style="text-decoration:none;">${f.icp.text}</a>
    <span>|</span>
    <a href="${f.police.href}" rel="noreferrer" target="_blank" class="police-link">
      <img src="${f.police.img}" alt="公安备案" class="police-icon">
      <span>${f.police.text}</span>
    </a>`;

  // 绑定项目卡片按压效果
  bindProjectPress();
}

/* ---- 项目卡片按压效果 ---- */
function bindProjectPress() {
  document.querySelectorAll('.projectItem').forEach(function (btn) {
    ['mousedown', 'touchstart'].forEach(ev => btn.addEventListener(ev, () => btn.classList.add('pressed')));
    ['mouseup', 'mouseleave', 'touchend', 'touchcancel'].forEach(ev => btn.addEventListener(ev, () => btn.classList.remove('pressed')));
  });
}

/* ---- 图片预览弹窗 ---- */
function pop(imageURL) {
  const tcMain = document.querySelector('.tc-img');
  if (imageURL) tcMain.src = imageURL;
  document.querySelector('.tc-main').classList.toggle('active');
  document.querySelector('.tc').classList.toggle('active');
}

/* ---- Cookie 工具 ---- */
function setCookie(name, value, days) {
  let expires = '';
  if (days) {
    const date = new Date();
    date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
    expires = '; expires=' + date.toUTCString();
  }
  document.cookie = name + '=' + value + expires + '; path=/';
}
function getCookie(name) {
  const eq = name + '=';
  const cookies = document.cookie.split(';');
  for (let c of cookies) {
    c = c.trim();
    if (c.indexOf(eq) === 0) return c.substring(eq.length);
  }
  return null;
}

/* ---- 初始化 ---- */
document.addEventListener('DOMContentLoaded', function () {
  // 渲染数据
  renderPage();

  // 弹窗关闭
  document.querySelector('.tc').addEventListener('click', () => pop());
  document.querySelector('.tc-main').addEventListener('click', e => e.stopPropagation());

  // 主题切换
  const html = document.documentElement;
  const tanChiShe = document.getElementById('tanChiShe');
  const Checkbox = document.getElementById('myonoffswitch');
  let themeState = getCookie('themeState') || 'Light';

  function changeTheme(theme) {
    tanChiShe.src = `./static/svg/snake-${theme}.svg`;
    html.dataset.theme = theme;
    setCookie('themeState', theme, 365);
    themeState = theme;
  }

  Checkbox.addEventListener('change', () => {
    changeTheme(themeState === 'Dark' ? 'Light' : 'Dark');
  });
  if (themeState === 'Dark') Checkbox.checked = false;
  changeTheme(themeState);
});
