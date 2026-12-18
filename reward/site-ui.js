/* ============================================================
   MSAPS 5 · Marice Study AI Powered System 5
   全站共享 UI 脚本 v5.1
   - 右上角「⚙ 设置」按钮 + 设置抽屉（四个 tab：通用 / 复习 / 音效与动效 / 关于·更新日志）
   - 全局配置 localStorage: gk5_settings（各页面共用）
   - Web Audio 合成音效（无外部资源），首次交互后解锁
   - 暴露 window.GK = { version, settings, set(patch), sound, toast, openSettings }
   ============================================================ */
(function () {
  if (window.GK && window.GK.__loaded) return;
  var VERSION = '5.1';
  var KEY = 'gk5_settings';
  var DEFAULTS = {
    theme: 'light',      // light | dark
    fontScale: 100,      // 90 - 125
    anim: 'full',        // full | reduced
    textMode: false,     // 纯文本模式（隐藏助记可视化元素）
    ticker: true,        // 薄弱点页顶部滚动记忆条
    sound: true,
    volume: 0.6,         // 0 - 1
    dailyGoal: 12,       // 每日过关目标张数
    order: 'smart',      // smart | order | random
    requeue: true,       // 不知道/模模糊糊同轮再滚
    chemFmt: true        // 化学式 / 离子 / 同位素上下标自动渲染
  };
  var CHANGELOG = [
    { v: '5.1', date: '2026-12-19', tag: 'Fix Bugs · 表达式优化',
      add: [
        '化学式 / 离子 / 同位素上下标全站自动渲染：H₂O、CO₂、O₂、C₃ / C₅、H₂¹⁸O、¹⁸O₂、CrO₄²⁻、Cr₂O₇²⁻、Fe³⁺、Ca(OH)₂、Al₂(SO₄)₃、NADP⁺ 等。',
        '设置抽屉「通用」新增「化学式上下标美化」开关（关闭后按普通基线文字显示，不改动任何数据）。',
        '更新日志升级为三段式：每版固定分「新增 / 优化 / 修复」三段，配版本标签。'
      ],
      opt: [
        '表达式排版统一：上下标字号（0.72em）、基线、上下标间距与正文协调，微弱加深强调，阅读时一眼分清系数、角标与电荷。',
        '全站 6 页 + 云端镜像共用同一套渲染引擎：卡片、答题框、滚动记忆条、错题、知识卡、看板文案与倒计时动态刷新全部实时生效。',
        '跳过 pre / code / 输入框 / 设置抽屉，不破坏 LaTeX 源码与用户输入。'
      ],
      fix: [
        '修复薄弱点过关页卡片顶部标签行（知识点 / 第 N 阶 / 下次复习）被撑成 380px 竖条、标题被挤下去的大片空白：容器 .stage 与标签 .chip.stage 类名冲突，容器选择器改为 #stage。',
        '修复设置抽屉「关于」页长文本更新日志的段间距与换行。'
      ] },
    { v: '5.0', date: '2026-12-19', tag: '系统命名 MSAPS 5 · 滚动过关',
      add: [
        '系统正式命名：MSAPS 5 — Marice Study AI Powered System 5。',
        '薄弱点「滚动过关」：三档滑块（不知道 / 模模糊糊 / 已掌握（此次））+ 艾宾浩斯间隔（0/1/2/4/7/15/30/60/120/240 天）+ 同轮重现。',
        '助记元素（口诀 / 画面联想 / 流程链 / 易混对比 / 关键词）与举一反三答题框（27 道变式）；12 个生物薄弱点全部配齐。',
        '全站右上角「⚙ 设置」抽屉：通用 / 复习 / 音效与动效 / 关于·更新日志；Web Audio 合成音效。'
      ],
      opt: [
        '顶部滚动记忆条、统计条（距高考 / 今日待过关 / 已掌握 / 今日已过关 / 累计滚动）、过关完成小结。',
        '服务端新增 /api/wp/progress、/review、/quiz、/request、/reset，进度落盘 wp_progress.json。'
      ],
      fix: [] },
    { v: '4.2', date: '2026-12-18', tag: '多学科薄弱点库',
      add: [
        '多学科薄弱点库 v2：学科标签切换、按知识点分组、原始材料复选框筛选并路由回原始 PDF / 图片。',
        '入库工具 weak_points_ingest.py：同知识点自动合并、材料引用累加、计划去重重排、自动刷新页面快照。'
      ],
      opt: [
        '看板「薄弱点与诊断」摘要适配多学科：各科计数、跨学科 Top 6、最近计划日期。'
      ],
      fix: [
        '取消薄弱点卡片上的来源页码，只在「数据源」区用复选框与文件链接呈现。'
      ] },
    { v: '4.1', date: '2026-12-18', tag: '本地闭环与静默运行',
      add: [
        '本地联动服务 8766：复习看板实时读写 cards.json，成长值 / 段位奖赏闭环，复核清单与造假倒扣。',
        'NextTodo 联动：Study 待办可联动为成长任务，带 growth 标签的任务当天完成自动 +60；每日可做任务自动发放。',
        '知识卡双视图多期打印（动态版实时刷新、A4 打印版下拉选期）与薄弱点诊断入库。'
      ],
      opt: [
        '静默运行：服务用 pythonw 启动、子进程隐藏窗口，不再闪黑框；改 cards.json 后必须跑 build_cards_views.py。',
        '开场强制顺序：每次对话先查复核清单要材料，再报状态，最后答疑。'
      ],
      fix: [
        '消除 4.0 文档中「不启本地 HTTP 服务」与后续章节的规则冲突，只保留 8766 一个标准库服务。'
      ] },
    { v: '4.0', date: '2026-12-17', tag: '双图层与新起点',
      add: [
        '双图层数据：题卡（questions.json）+ 知识卡（cards.json）分离，单题可挂多张知识卡。',
        '原图不转写（render_engine = figure / math / mixed）、反虚假通关（听懂 ≠ 掌握，仅听讲不推进节点）、自学习三闭环（词表 / 判例 / 掌握度校准）。'
      ],
      opt: [
        '只读引用旧错题库与卷刷刷资料；统一产出规范：五页导航、打印隐藏导航、A4 单页、不裸链 .md。'
      ],
      fix: [] }
  ];

  function load() {
    try {
      var raw = JSON.parse(localStorage.getItem(KEY) || '{}') || {};
      var out = {};
      for (var k in DEFAULTS) out[k] = (raw[k] === undefined || raw[k] === null) ? DEFAULTS[k] : raw[k];
      return out;
    } catch (e) {
      var o = {}; for (var k2 in DEFAULTS) o[k2] = DEFAULTS[k2]; return o;
    }
  }
  var S = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function apply() {
    var de = document.documentElement;
    de.setAttribute('data-gk-theme', S.theme);
    de.setAttribute('data-gk-anim', S.anim);
    de.setAttribute('data-gk-textmode', S.textMode ? '1' : '0');
    de.setAttribute('data-gk-chem', S.chemFmt ? '1' : '0');
    de.style.setProperty('--gk-zoom', (Number(S.fontScale) / 100).toFixed(2));
  }
  function emit() {
    try {
      document.dispatchEvent(new CustomEvent('gk:settings', { detail: JSON.parse(JSON.stringify(S)) }));
    } catch (e) {}
  }

  /* ---------------- 音效（Web Audio 合成） ---------------- */
  var AC = null, master = null;
  function ctx() {
    if (!S.sound) return null;
    try {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      if (!AC) {
        AC = new C();
        master = AC.createGain();
        master.gain.value = Math.max(0, Number(S.volume)) * 0.8;
        master.connect(AC.destination);
      }
      if (AC.state === 'suspended') AC.resume();
      return AC;
    } catch (e) { return null; }
  }
  function tone(freq, dur, type, gain, delay, slideTo) {
    var c = ctx(); if (!c) return;
    try {
      var t0 = c.currentTime + (delay || 0);
      var o = c.createOscillator(), g = c.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, t0);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain || 0.2), t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(master);
      o.start(t0); o.stop(t0 + dur + 0.04);
    } catch (e) {}
  }
  var Sound = {
    tick: function () { tone(920, 0.035, 'square', 0.045); },
    click: function () { tone(640, 0.05, 'triangle', 0.07); },
    swipe: function () { tone(240, 0.09, 'sine', 0.06, 0, 520); },
    open: function () { tone(520, 0.09, 'sine', 0.07, 0, 720); },
    close: function () { tone(620, 0.09, 'sine', 0.07, 0, 400); },
    pass: function () { [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) { tone(f, 0.2, 'triangle', 0.14, i * 0.07); }); },
    fuzzy: function () { tone(440, 0.12, 'sine', 0.11); tone(415, 0.17, 'sine', 0.1, 0.11); },
    unknown: function () { tone(210, 0.18, 'sine', 0.16, 0, 110); tone(150, 0.2, 'triangle', 0.08, 0.02, 90); },
    quizRight: function () { tone(659.25, 0.12, 'triangle', 0.12); tone(880, 0.2, 'triangle', 0.12, 0.1); },
    quizWrong: function () { tone(330, 0.14, 'sine', 0.11, 0, 247); },
    preview: function () { [392, 523.25, 659.25, 880].forEach(function (f, i) { tone(f, 0.18, 'sine', 0.12, i * 0.08); }); }
  };
  // 首次交互解锁音频（浏览器策略）
  ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) {
    window.addEventListener(ev, function () { if (S.sound) { try { ctx(); } catch (e) {} } }, { passive: true, once: false });
  });

  /* ---------------- Toast ---------------- */
  function wrap() {
    var w = document.getElementById('gkToastWrap');
    if (!w) { w = document.createElement('div'); w.id = 'gkToastWrap'; document.body.appendChild(w); }
    return w;
  }
  function toast(msg, ms) {
    var w = wrap();
    var d = document.createElement('div');
    d.className = 'gk-toast';
    d.textContent = msg;
    w.appendChild(d);
    setTimeout(function () { d.classList.add('out'); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 380); }, ms || 2200);
  }

  /* ---------------- 抽屉 DOM ---------------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]); }); }

  var TABS = [
    { id: 'general', label: '通用' },
    { id: 'review', label: '复习' },
    { id: 'effect', label: '音效与动效' },
    { id: 'about', label: '关于 · 更新日志' }
  ];

  function panelHTML() {
    function clSection(label, kind, arr) {
      if (!arr || !arr.length) return '';
      return '<div class="gk-cl-sec"><div class="gk-cl-lbl ' + kind + '">' + label + '</div><ul>' +
        arr.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div>';
    }
    var cl = CHANGELOG.map(function (c) {
      return '<li class="gk-cl-item"><div class="gk-cl-head"><b>v' + esc(c.v) + '</b><span class="gk-cl-date">' + esc(c.date) + '</span>' +
        (c.tag ? '<span class="gk-cl-tag">' + esc(c.tag) + '</span>' : '') + '</div>' +
        clSection('新增', 'add', c.add) + clSection('优化', 'opt', c.opt) + clSection('修复', 'fix', c.fix) + '</li>';
    }).join('');
    return '' +
      '<div class="gk-head">' +
        '<div><h2>设置 <span class="gk-badge" style="margin-left:4px">v' + VERSION + '</span></h2><div class="gk-head-sub">配置全站共用 · 自动保存到本机</div></div>' +
        '<button class="gk-close" id="gkClose" type="button" aria-label="关闭设置">✕</button>' +
      '</div>' +
      '<div class="gk-tabs">' + TABS.map(function (t, i) { return '<button type="button" class="gk-tab' + (i === 0 ? ' on' : '') + '" data-tab="' + t.id + '">' + t.label + '</button>'; }).join('') + '</div>' +
      '<div class="gk-body">' +
        /* 通用 */
        '<div class="gk-panel on" data-panel="general">' +
          '<div class="gk-row"><div class="gk-info"><div class="gk-name">主题</div><div class="gk-hint">浅色清爽 / 深色护眼（对浅色页面生效）</div></div>' +
            '<div class="gk-seg" id="gkTheme"><button type="button" data-v="light">浅色</button><button type="button" data-v="dark">深色</button></div></div>' +
          '<div class="gk-row"><div class="gk-info"><div class="gk-name">字号缩放</div><div class="gk-hint">当前 <b id="gkFontOut">' + esc(S.fontScale) + '%</b>，影响全站文字大小</div></div>' +
            '<input class="gk-range" id="gkFont" type="range" min="90" max="125" step="5" value="' + esc(S.fontScale) + '"></div>' +
          '<div class="gk-row"><div class="gk-info"><div class="gk-name">纯文本模式</div><div class="gk-hint">隐藏助记里的流程链 / 对比表等可视化元素，只留文字，专注默背</div></div>' +
            '<label class="gk-sw"><input type="checkbox" id="gkTextMode"' + (S.textMode ? ' checked' : '') + '><span></span></label></div>' +
          '<div class="gk-row"><div class="gk-info"><div class="gk-name">顶部滚动记忆条</div><div class="gk-hint">薄弱点页把必背结论做成滚动条，路过就扫一眼</div></div>' +
            '<label class="gk-sw"><input type="checkbox" id="gkTicker"' + (S.ticker ? ' checked' : '') + '><span></span></label></div>' +
          '<div class="gk-row"><div class="gk-info"><div class="gk-name">化学式上下标美化</div><div class="gk-hint">全站自动把 H2O / CO2 / C3 / H2^18O / CrO4^2- 渲染成 H₂O、CO₂、C₃、H₂¹⁸O、CrO₄²⁻；关闭则按普通基线文字显示</div></div>' +
            '<label class="gk-sw"><input type="checkbox" id="gkChem"' + (S.chemFmt ? ' checked' : '') + '><span></span></label></div>' +
          '<div class="gk-actions"><button type="button" class="gk-btn" id="gkDefaults">恢复默认设置</button></div>' +
        '</div>' +
        /* 复习 */
        '<div class="gk-panel" data-panel="review">' +
          '<div class="gk-row"><div class="gk-info"><div class="gk-name">每日过关目标</div><div class="gk-hint">每天计划过关的张数（含新知识点与到期复习），页头进度条按它显示</div></div>' +
            '<input class="gk-num" id="gkDailyGoal" type="number" min="4" max="60" step="1" value="' + esc(S.dailyGoal) + '"></div>' +
          '<div class="gk-row"><div class="gk-info"><div class="gk-name">出题顺序</div><div class="gk-hint">智能：到期最久 / 掌握最弱的优先 → 新知识点按重要度；顺序：按排名；随机：打乱抽</div></div>' +
            '<select class="gk-select" id="gkOrder"><option value="smart">智能排序</option><option value="order">按排名顺序</option><option value="random">随机打乱</option></select></div>' +
          '<div class="gk-row"><div class="gk-info"><div class="gk-name">同轮再来一次</div><div class="gk-hint">划「不知道」后 2 张重现、划「模模糊糊」后 4 张重现，直到本轮过关；关掉则本轮只出现一次</div></div>' +
            '<label class="gk-sw"><input type="checkbox" id="gkRequeue"' + (S.requeue ? ' checked' : '') + '><span></span></label></div>' +
          '<div class="gk-row"><div class="gk-info"><div class="gk-name">清空薄弱点复习进度</div><div class="gk-hint">清除全部学科的过关记录、滑块结果与答题统计（原始薄弱点内容不变），不可恢复</div></div></div>' +
          '<div class="gk-actions"><button type="button" class="gk-btn danger" id="gkResetWp">清空复习进度</button></div>' +
        '</div>' +
        /* 音效与动效 */
        '<div class="gk-panel" data-panel="effect">' +
          '<div class="gk-row"><div class="gk-info"><div class="gk-name">音效</div><div class="gk-hint">滑块刻度、过关三连音、不知道提示音等（Web Audio 实时合成，无音频文件）</div></div>' +
            '<label class="gk-sw"><input type="checkbox" id="gkSound"' + (S.sound ? ' checked' : '') + '><span></span></label></div>' +
          '<div class="gk-row"><div class="gk-info"><div class="gk-name">音量</div><div class="gk-hint">当前 <b id="gkVolOut">' + Math.round(S.volume * 100) + '%</b></div></div>' +
            '<input class="gk-range" id="gkVolume" type="range" min="0" max="1" step="0.05" value="' + esc(S.volume) + '"></div>' +
          '<div class="gk-row"><div class="gk-info"><div class="gk-name">动效</div><div class="gk-hint">精简：关闭大部分过渡与粒子，流畅优先</div></div>' +
            '<div class="gk-seg" id="gkAnim"><button type="button" data-v="full">完整</button><button type="button" data-v="reduced">精简</button></div></div>' +
          '<div class="gk-actions"><button type="button" class="gk-btn" id="gkTestSound">🔊 试听音效</button></div>' +
        '</div>' +
        /* 关于 */
        '<div class="gk-panel" data-panel="about">' +
          '<div class="gk-about-top"><div class="gk-logo">🎓</div><div><h3>MSAPS 5 <span class="gk-badge">v' + VERSION + '</span></h3>' +
            '<div class="gk-about-sub"><b>Marice Study AI Powered System 5</b><br>作者：<b>@Marice</b> · 由 AI 辅助完成<br>本地离线学习系统：复习看板 · 知识卡 · 薄弱点过关 · 成长段位</div></div></div>' +
          '<div class="gk-cl-title">更新日志</div>' +
          '<ul class="gk-cl">' + cl + '</ul>' +
          '<div class="gk-about-foot">数据都在本机 <code>AI答疑/</code> 工作区：<code>03_review/weak_points.json</code>（薄弱点）、<code>03_review/wp_progress.json</code>（过关进度）、<code>03_review/growth_ledger.jsonl</code>（成长值账本）。设置保存在浏览器本机（localStorage）。</div>' +
        '</div>' +
      '</div>';
  }

  function build() {
    if (document.getElementById('gkDock')) return;
    var dock = document.createElement('div');
    dock.id = 'gkDock';
    dock.innerHTML = '<button id="gkGear" type="button" title="MSAPS 5 设置（全站共用）"><span class="gk-ico">⚙</span><span class="gk-txt">设置</span><span class="gk-ver">v' + VERSION + '</span></button>';
    document.body.appendChild(dock);
    var mask = document.createElement('div'); mask.id = 'gkMask'; document.body.appendChild(mask);
    var dr = document.createElement('aside'); dr.id = 'gkDrawer'; dr.setAttribute('aria-label', '设置'); dr.innerHTML = panelHTML(); document.body.appendChild(dr);

    var gear = document.getElementById('gkGear');
    function open(tab) {
      mask.classList.add('open'); dr.classList.add('open');
      if (tab) switchTab(tab);
      Sound.open();
    }
    function close() { mask.classList.remove('open'); dr.classList.remove('open'); Sound.close(); }
    gear.addEventListener('click', function () { open(); });
    mask.addEventListener('click', close);
    document.getElementById('gkClose').addEventListener('click', close);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });

    function switchTab(id) {
      document.querySelectorAll('#gkDrawer .gk-tab').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-tab') === id); });
      document.querySelectorAll('#gkDrawer .gk-panel').forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-panel') === id); });
    }
    document.querySelectorAll('#gkDrawer .gk-tab').forEach(function (b) {
      b.addEventListener('click', function () { switchTab(b.getAttribute('data-tab')); Sound.click(); });
    });

    function setAndRefresh(patch, silent) {
      for (var k in patch) S[k] = patch[k];
      save(); apply(); refreshUI();
      if (!silent) { emit(); }
      Sound.click();
    }
    function refreshUI() {
      // theme seg
      document.querySelectorAll('#gkTheme button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === S.theme); });
      document.querySelectorAll('#gkAnim button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === S.anim); });
      var f = document.getElementById('gkFont'); if (f) f.value = S.fontScale;
      var fo = document.getElementById('gkFontOut'); if (fo) fo.textContent = S.fontScale + '%';
      var tm = document.getElementById('gkTextMode'); if (tm) tm.checked = !!S.textMode;
      var tk = document.getElementById('gkTicker'); if (tk) tk.checked = !!S.ticker;
      var cm = document.getElementById('gkChem'); if (cm) cm.checked = !!S.chemFmt;
      var dg = document.getElementById('gkDailyGoal'); if (dg) dg.value = S.dailyGoal;
      var od = document.getElementById('gkOrder'); if (od) od.value = S.order;
      var rq = document.getElementById('gkRequeue'); if (rq) rq.checked = !!S.requeue;
      var sd = document.getElementById('gkSound'); if (sd) sd.checked = !!S.sound;
      var vo = document.getElementById('gkVolume'); if (vo) vo.value = S.volume;
      var vout = document.getElementById('gkVolOut'); if (vout) vout.textContent = Math.round(S.volume * 100) + '%';
      if (master) { try { master.gain.value = Math.max(0, Number(S.volume)) * 0.8; } catch (e) {} }
    }
    refreshUI();

    document.querySelectorAll('#gkTheme button').forEach(function (b) {
      b.addEventListener('click', function () { setAndRefresh({ theme: b.getAttribute('data-v') }); });
    });
    document.querySelectorAll('#gkAnim button').forEach(function (b) {
      b.addEventListener('click', function () { setAndRefresh({ anim: b.getAttribute('data-v') }); });
    });
    document.getElementById('gkFont').addEventListener('input', function (e) { setAndRefresh({ fontScale: Number(e.target.value) || 100 }, true); });
    document.getElementById('gkFont').addEventListener('change', function () { emit(); Sound.click(); });
    document.getElementById('gkTextMode').addEventListener('change', function (e) { setAndRefresh({ textMode: e.target.checked }); });
    document.getElementById('gkTicker').addEventListener('change', function (e) { setAndRefresh({ ticker: e.target.checked }); });
    document.getElementById('gkChem').addEventListener('change', function (e) { setAndRefresh({ chemFmt: e.target.checked }); if (e.target.checked) paintTree(document.body); });
    document.getElementById('gkDailyGoal').addEventListener('change', function (e) {
      var v = Math.max(4, Math.min(60, parseInt(e.target.value, 10) || DEFAULTS.dailyGoal));
      e.target.value = v; setAndRefresh({ dailyGoal: v });
    });
    document.getElementById('gkOrder').addEventListener('change', function (e) { setAndRefresh({ order: e.target.value }); });
    document.getElementById('gkRequeue').addEventListener('change', function (e) { setAndRefresh({ requeue: e.target.checked }); });
    document.getElementById('gkSound').addEventListener('change', function (e) { setAndRefresh({ sound: e.target.checked }); });
    document.getElementById('gkVolume').addEventListener('input', function (e) { setAndRefresh({ volume: Number(e.target.value) || 0 }, true); });
    document.getElementById('gkVolume').addEventListener('change', function () { emit(); Sound.tick(); });
    document.getElementById('gkTestSound').addEventListener('click', function () { Sound.preview(); });
    document.getElementById('gkDefaults').addEventListener('click', function () {
      for (var k in DEFAULTS) S[k] = DEFAULTS[k];
      save(); apply(); refreshUI(); emit(); Sound.click();
      toast('已恢复默认设置');
    });
    document.getElementById('gkResetWp').addEventListener('click', function () {
      if (!window.confirm('确定清空全部学科的薄弱点复习进度吗？\n（滑块结果、掌握度、答题统计都会归零，不可恢复）')) return;
      fetch('/api/wp/reset', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({}) })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (j && j.ok) {
            try { localStorage.removeItem('gk5_wp_progress'); } catch (e) {}
            toast(j.message || '复习进度已清空');
            document.dispatchEvent(new CustomEvent('gk:progress-reset', { detail: j }));
            Sound.click();
          } else { toast((j && j.error) || '清空失败'); }
        })
        .catch(function () { toast('本地服务未连接，无法清空（请通过 127.0.0.1:8766 打开）'); });
    });
  }

  /* ---------------- 化学式 / 离子 / 同位素上下标渲染（v5.1） ---------------- */
  var ELEMENTS = (function () {
    var arr = ('H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr ' +
      'Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu ' +
      'Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr').split(' ');
    var m = {}; for (var i = 0; i < arr.length; i++) m[arr[i]] = 1; return m;
  })();
  var ISOTOPES = { '3': 1, '13': 1, '14': 1, '15': 1, '18': 1, '32': 1, '35': 1 };
  var CHEM_ABBR = {
    'NADP+': 'NADP<sup class="gk-sup">+</sup>',
    'NAD+': 'NAD<sup class="gk-sup">+</sup>',
    'FADH2': 'FADH<sub class="gk-sub">2</sub>',
    'FADH2+': 'FADH<sub class="gk-sub">2</sub><sup class="gk-sup">+</sup>'
  };
  function escHtml(t) { return String(t).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
  function chemParse(tok) {
    var i = 0, n = tok.length, out = '', els = 0, changed = false;
    var m = tok.match(/^(\d{1,2})/);
    if (m) {
      if (ISOTOPES[m[1]] && /[A-Z]/.test(tok.charAt(m[1].length))) { out += '<sup class="gk-sup gk-caret">' + m[1] + '</sup>'; changed = true; }
      else out += m[1];
      i = m[1].length;
    }
    while (i < n) {
      var ch = tok.charAt(i);
      if (ch === '^') {
        var mm = tok.slice(i + 1).match(/^(\d{1,2})/);
        if (mm) { out += '<sup class="gk-sup gk-caret">' + mm[1] + '</sup>'; i += 1 + mm[1].length; changed = true; continue; }
        var sg = tok.charAt(i + 1);
        if (sg === '+' || sg === '-') { out += '<sup class="gk-sup gk-caret">' + sg + '</sup>'; i += 2; changed = true; continue; }
        return null;
      }
      if (ch === '(') {
        var j = tok.indexOf(')', i);
        if (j < 0) return null;
        var inner = tok.slice(i + 1, j);
        if (!/^[A-Za-z0-9]+$/.test(inner)) return null;
        var sub = chemParse(inner);
        if (!sub || !sub.els) return null;
        els += sub.els;
        if (sub.changed) changed = true;
        var k = j + 1, d = '';
        while (k < n && /\d/.test(tok.charAt(k))) { d += tok.charAt(k); k++; }
        out += '(' + sub.html + ')' + (d ? '<sub class="gk-sub">' + d + '</sub>' : '');
        if (d) changed = true;
        i = k; continue;
      }
      if (/[A-Z]/.test(ch)) {
        var sym = ch, j2 = i + 1;
        if (j2 < n && /[a-z]/.test(tok.charAt(j2))) {
          var two = tok.substr(i, 2);
          if (!ELEMENTS[two]) return null;
          sym = two; j2 = i + 2;
        }
        if (!ELEMENTS[sym]) return null;
        els++;
        var num = '';
        while (j2 < n && /\d/.test(tok.charAt(j2))) { num += tok.charAt(j2); j2++; }
        if (num && j2 < n && /[+\-]/.test(tok.charAt(j2))) {
          if (num.length > 1) out += sym + '<sub class="gk-sub">' + num.slice(0, -1) + '</sub><sup class="gk-sup">' + num.slice(-1) + '</sup>';
          else out += sym + '<sup class="gk-sup">' + num + '</sup>';
          changed = true; i = j2 + 1;
          if (i < n) return null;
          break;
        }
        out += sym + (num ? '<sub class="gk-sub">' + num + '</sub>' : '');
        if (num) changed = true;
        i = j2; continue;
      }
      if ((ch === '+' || ch === '-') && i === n - 1) {
        out += '<sup class="gk-sup">' + ch + '</sup>'; changed = true; i++; continue;
      }
      return null;
    }
    if (!els || !changed) return null;
    return { html: out, els: els, changed: changed };
  }
  var FORM_RE = /(^|[^A-Za-z0-9])(\d{1,2})?(?:(?:[A-Z][a-z]?\d*|\^\d{1,2}|\([A-Za-z0-9]{1,16}\)\d*)+)(?:\^?\d{0,2}[+\-])?(?![A-Za-z0-9(])/g;
  function chemHTML(text) {
    var out = '', last = 0, changed = false, m;
    FORM_RE.lastIndex = 0;
    while ((m = FORM_RE.exec(text))) {
      var b = m[1] || '', tok = m[0].slice(b.length);
      if (!tok) continue;
      var r = chemParse(tok);
      if (!r && CHEM_ABBR[tok]) r = { html: CHEM_ABBR[tok] };
      if (!r) continue;
      out += escHtml(text.slice(last, m.index)) + escHtml(b) + r.html;
      last = m.index + m[0].length;
      changed = true;
    }
    if (!changed) return null;
    return out + escHtml(text.slice(last));
  }
  var SKIP_TAGS = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, SELECT: 1, OPTION: 1, CODE: 1, PRE: 1, NOSCRIPT: 1, KBD: 1, SAMP: 1, SUB: 1, SUP: 1, TITLE: 1, SVG: 1, MATH: 1 };
  function skipChem(el) {
    if (!el || el.nodeType !== 1) return true;
    if (SKIP_TAGS[el.tagName]) return true;
    if (el.isContentEditable) return true;
    if (el.closest && (el.closest('[data-no-chem]') || el.closest('#gkDrawer') || el.closest('#gkDock') || el.closest('#gkToastWrap') ||
      el.closest('pre,code,textarea,script,style'))) return true;
    return false;
  }
  function paintText(node) {
    if (!node || node.nodeType !== 3) return;
    var txt = node.nodeValue;
    if (!txt || txt.length < 2) return;
    if (!/[A-Z]/.test(txt) || !/[0-9+\-^()]/.test(txt)) return;
    var p = node.parentNode;
    if (!p || skipChem(p)) return;
    var html = chemHTML(txt);
    if (!html) return;
    var box = document.createElement('span');
    box.innerHTML = html;
    var frag = document.createDocumentFragment();
    while (box.firstChild) frag.appendChild(box.firstChild);
    p.replaceChild(frag, node);
  }
  function paintTree(root) {
    if (!S.chemFmt || !root) return;
    if (root.nodeType === 3) { paintText(root); return; }
    if (root.nodeType !== 1 || skipChem(root)) return;
    var walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var list = [], n;
    while ((n = walk.nextNode())) list.push(n);
    for (var i = 0; i < list.length; i++) paintText(list[i]);
  }
  var chemObs = null;
  function startChem() {
    if (chemObs || !window.MutationObserver || !document.body) return;
    paintTree(document.body);
    chemObs = new MutationObserver(function (muts) {
      if (!S.chemFmt) return;
      for (var i = 0; i < muts.length; i++) {
        var m = muts[i];
        if (m.type === 'characterData') { paintText(m.target); continue; }
        for (var j = 0; j < m.addedNodes.length; j++) {
          var nd = m.addedNodes[j];
          if (nd.nodeType === 3) paintText(nd);
          else if (nd.nodeType === 1) {
            if (nd.id === 'gkDock' || nd.id === 'gkMask' || nd.id === 'gkDrawer' || nd.id === 'gkToastWrap') continue;
            paintTree(nd);
          }
        }
      }
    });
    chemObs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  apply();
  function boot() { build(); startChem(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.GK = {
    __loaded: true,
    version: VERSION,
    changelog: CHANGELOG,
    get settings() { return JSON.parse(JSON.stringify(S)); },
    set: function (patch) {
      for (var k in patch) S[k] = patch[k];
      save(); apply();
      try { document.dispatchEvent(new CustomEvent('gk:settings', { detail: JSON.parse(JSON.stringify(S)) })); } catch (e) {}
    },
    sound: Sound,
    toast: toast,
    chemHTML: chemHTML,
    renderChem: paintTree,
    openSettings: function (tab) {
      var g = document.getElementById('gkGear'); if (g) g.click();
      if (tab) { var b = document.querySelector('#gkDrawer .gk-tab[data-tab="' + tab + '"]'); if (b) b.click(); }
    }
  };
})();
