/* ============================================================
   4.0 成长段位 · 联动版 (00_index/reward.html + marice.top/reward/)
   - 本地：数据来自 /api/reward（服务端账本 growth_ledger.jsonl）
   - 云端：/api/reward 不可用时退化为只读 ./state.json 镜像
   - 无任何手动领经验按钮；升级动效 / 音效 / 粒子
   ============================================================ */
(function () {
  'use strict';
  var GK_DATE = new Date(2027, 5, 7);
  var ST = { open: '进行中', done: '已完成' };
  var ACT_ICON = { daily_auto: '🌅', nexttodo_growth: '🏷️', review_pass: '✅', review_relapse: '🔶', new_question_archive: '🧩', lesson_record: '🎬', weekly_review: '📊', custom_task_done: '⭐', review_penalty: '⛔' };
  var state = null, online = false, lastXp = null, lastLevel = null, lastTierIdx = null;

  /* ---------------- 工具 ---------------- */
  function $(s) { return document.querySelector(s); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function hexA(hex, a) {
    var h = String(hex || '#ffd166').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }
  function uid() { uid.n = (uid.n || 0) + 1; return 'em' + uid.n; }
  function todayLocal() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }

  /* ---------------- 徽章 SVG ---------------- */
  function starPoints(R, r, n) {
    var pts = [];
    for (var i = 0; i < n * 2; i++) {
      var rad = (i % 2 === 0) ? R : r, ang = (Math.PI / n) * i - Math.PI / 2;
      pts.push((Math.cos(ang) * rad).toFixed(1) + ',' + (Math.sin(ang) * rad).toFixed(1));
    }
    return pts.join(' ');
  }
  var ICONS = {
    sprout:  '<path d="M0 26 V2" stroke="#fff" stroke-width="4.2" stroke-linecap="round" fill="none"/><path d="M0 6 C-16 6 -24 -6 -24 -18 C-10 -18 0 -8 0 6 Z" fill="#fff"/><path d="M0 0 C16 0 24 -12 24 -24 C10 -24 0 -14 0 0 Z" fill="#fff" opacity=".9"/>',
    book:    '<path d="M-30 -18 C-18 -23 -8 -21 0 -15 C8 -21 18 -23 30 -18 V20 C18 15 8 17 0 23 C-8 17 -18 15 -30 20 Z" fill="#fff"/><path d="M0 -15 V23" stroke="rgba(0,0,0,.35)" stroke-width="2.4"/>',
    quill:   '<path d="M26 -26 C6 -22 -10 -10 -18 6 L-22 22 L-12 16 C2 10 18 -4 26 -26 Z" fill="#fff"/><path d="M-20 20 L4 -4" stroke="rgba(0,0,0,.35)" stroke-width="2.6" stroke-linecap="round"/>',
    compass: '<circle r="24" fill="none" stroke="#fff" stroke-width="3.4"/><path d="M0 -17 L7 0 L0 17 L-7 0 Z" fill="#fff"/><circle r="3.2" fill="rgba(0,0,0,.45)"/>',
    diamond: '<path d="M-24 -4 L-12 -18 H12 L24 -4 L0 24 Z" fill="#fff"/><path d="M-24 -4 H24 M-12 -18 L0 -4 L12 -18 M0 -4 V24" stroke="rgba(0,0,0,.35)" stroke-width="2" fill="none"/>',
    star:    '<polygon points="' + starPoints(26, 11, 5) + '" fill="#fff"/>',
    crown:   '<path d="M-26 18 L-30 -14 L-12 0 L0 -22 L12 0 L30 -14 L26 18 Z" fill="#fff"/><rect x="-26" y="20" width="52" height="5" rx="2.5" fill="rgba(255,255,255,.85)"/>',
    flame:   '<path d="M0 -28 C12 -10 24 0 20 14 C17 25 9 29 0 29 C-9 29 -17 25 -20 14 C-23 2 -14 -4 -10 -14 C-7 -7 -3 -6 -1 -10 C-1 -17 -1 -23 0 -28 Z" fill="#fff"/><path d="M0 -2 C6 8 10 11 8 18 C6 23 3 25 0 25 C-3 25 -6 23 -8 18 C-10 11 -4 8 0 -2 Z" fill="rgba(0,0,0,.3)"/>',
    orbit:   '<circle r="12" fill="#fff"/><ellipse rx="30" ry="11" fill="none" stroke="#fff" stroke-width="3" transform="rotate(-24)"/><circle cx="24" cy="-13" r="4" fill="#fff"/>'
  };
  function emblemSVG(tier, rank) {
    var id = uid();
    return '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + esc(tier.name) + ' 段位徽章">' +
      '<defs><linearGradient id="' + id + 'a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + tier.c1 + '"/><stop offset="1" stop-color="' + tier.c2 + '"/></linearGradient>' +
      '<linearGradient id="' + id + 'b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.42)"/><stop offset="1" stop-color="rgba(0,0,0,.42)"/></linearGradient></defs>' +
      '<polygon points="60,6 106,32 106,88 60,114 14,88 14,32" fill="url(#' + id + 'a)" stroke="rgba(255,255,255,.6)" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<polygon points="60,15 98,37 98,83 60,105 22,83 22,37" fill="url(#' + id + 'b)" stroke="rgba(255,255,255,.3)" stroke-width="1.4" stroke-linejoin="round"/>' +
      '<g transform="translate(60,60) scale(' + (rank === 'mini' ? 0.86 : 1) + ')">' + (ICONS[tier.icon] || '') + '</g></svg>';
  }

  /* ---------------- 音效 ---------------- */
  var actx = null, soundOn = true;
  try { soundOn = localStorage.getItem('reward_sound') !== '0'; } catch (e) {}
  function AC() {
    if (!soundOn) return null;
    try {
      if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      return actx;
    } catch (e) { return null; }
  }
  function tone(freq, delay, dur, type, vol, slideTo) {
    var c = AC(); if (!c) return;
    try {
      var t0 = c.currentTime + (delay || 0), osc = c.createOscillator(), g = c.createGain();
      osc.type = type || 'sine'; osc.frequency.setValueAtTime(freq, t0);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol || 0.07, t0 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(g); g.connect(c.destination);
      osc.start(t0); osc.stop(t0 + dur + 0.03);
    } catch (e) {}
  }
  var SFX = {
    click: function () { tone(620, 0, 0.06, 'triangle', 0.045, 760); },
    xp: function () { tone(880, 0, 0.12, 'sine', 0.075); tone(1318.5, 0.08, 0.16, 'sine', 0.06); tone(1760, 0.16, 0.22, 'sine', 0.045); },
    levelUp: function () { [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) { tone(f, i * 0.11, 0.32, 'triangle', 0.07); }); tone(1046.5, 0.46, 0.7, 'sine', 0.06); },
    rankUp: function () { [392, 523.25, 659.25, 783.99, 1046.5, 1318.5, 1568].forEach(function (f, i) { tone(f, i * 0.085, 0.4, 'triangle', 0.068); }); tone(130.8, 0, 1.1, 'sawtooth', 0.035); tone(1046.5, 0.72, 1.1, 'sine', 0.055); },
    error: function () { tone(220, 0, 0.12, 'square', 0.04, 180); }
  };

  /* ---------------- Canvas 粒子 ---------------- */
  var cv = null, ctx = null, parts = [], raf = null, W = 0, H = 0;
  function initCanvas() {
    cv = $('#fxCanvas'); ctx = cv.getContext('2d'); resize();
    window.addEventListener('resize', resize);
  }
  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  var PALETTE = ['#ffd166', '#ffb347', '#7c5cff', '#4de3ff', '#ff5c8a', '#3ddc97', '#ffffff'];
  function addParticles(x, y, n, opt) {
    opt = opt || {};
    for (var i = 0; i < n; i++) {
      var ang = Math.random() * Math.PI * 2, sp = (opt.speed || 6) * (0.4 + Math.random() * 0.9);
      parts.push({ x: x, y: y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - (opt.up || 0), g: opt.g != null ? opt.g : 0.16,
        life: 1, dec: 0.012 + Math.random() * 0.014, size: (opt.size || 4) * (0.5 + Math.random() * 0.9),
        color: PALETTE[(Math.random() * PALETTE.length) | 0], shape: Math.random() < 0.45 ? 'rect' : 'circle',
        rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.3 });
    }
    if (!raf) loop();
  }
  function confettiRain(n) {
    for (var i = 0; i < n; i++) {
      parts.push({ x: Math.random() * W, y: -20 - Math.random() * H * 0.4, vx: (Math.random() - 0.5) * 2.2, vy: 2 + Math.random() * 3.2,
        g: 0.045, life: 1, dec: 0.004 + Math.random() * 0.004, size: 4 + Math.random() * 5,
        color: PALETTE[(Math.random() * PALETTE.length) | 0], shape: Math.random() < 0.6 ? 'rect' : 'circle',
        rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.35 });
    }
    if (!raf) loop();
  }
  function loop() {
    ctx.clearRect(0, 0, W, H);
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i];
      p.vy += p.g; p.x += p.vx; p.y += p.vy; p.vx *= 0.992; p.rot += p.vr; p.life -= p.dec;
      if (p.life <= 0 || p.y > H + 40) { parts.splice(i, 1); continue; }
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.4)); ctx.fillStyle = p.color;
      if (p.shape === 'rect') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillRect(-p.size, -p.size * 0.55, p.size * 2, p.size * 1.1); ctx.restore(); }
      else { ctx.beginPath(); ctx.arc(p.x, p.y, p.size * 0.8, 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
    if (parts.length) raf = requestAnimationFrame(loop); else { raf = null; ctx.clearRect(0, 0, W, H); }
  }
  function floatText(text, x, y) {
    var el = document.createElement('div'); el.className = 'float-xp'; el.textContent = text;
    el.style.left = x + 'px'; el.style.top = y + 'px'; document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 1250);
  }
  function toast(msg, err) {
    var t = $('#toast'); t.textContent = msg; t.className = 'toast show' + (err ? ' err' : '');
    clearTimeout(toast.tm); toast.tm = setTimeout(function () { t.className = 'toast'; }, 2800);
  }
  function animateNum(el, from, to, dur) {
    var t0 = performance.now();
    function step(now) { var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(from + (to - from) * e); if (k < 1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }

  /* ---------------- 渲染 ---------------- */
  function render(p) {
    state = p;
    var info = p.level, tier = p.tier;
    var hero = $('#hero');
    hero.style.setProperty('--tier-c1', tier.c1); hero.style.setProperty('--tier-c2', tier.c2);
    hero.style.setProperty('--tier-glow', hexA(tier.c1, 0.55));

    $('#heroEmblem').innerHTML = emblemSVG(tier);
    $('#brandMark').innerHTML = emblemSVG(tier, 'mini');
    $('#tierName').textContent = tier.name;
    $('#tierSub').textContent = tier.sub;
    $('#lvPill').textContent = 'Lv.' + info.level;
    $('#curLv').textContent = info.level;
    $('#nextLv').textContent = info.level + 1;
    $('#xpTotal').textContent = p.xp;
    $('#xpProgressTxt').textContent = info.have + ' / ' + info.need;
    $('#xpNeedTxt').textContent = (info.need - info.have);
    $('#xpToday').textContent = '+' + p.xp_today;
    $('#streakN').textContent = p.streak || 0;
    $('#doneN').textContent = p.done_count || 0;
    requestAnimationFrame(function () { $('#xpFill').style.width = info.pct + '%'; });

    // 阶梯
    $('#ladder').innerHTML = p.tiers.map(function (t) {
      var range = t.max ? ('Lv.' + t.min + ' – ' + t.max) : ('Lv.' + t.min + '+');
      var cls = 'tier-card' + (t.current ? ' current' : (t.passed ? ' passed' : ' locked'));
      return '<div class="' + cls + '" style="--tier-c1:' + t.c1 + ';--tier-c2:' + t.c2 + ';--tier-glow:' + hexA(t.c1, 0.55) + '" title="' + esc(t.sub) + '">' +
        '<span class="tc-ico">' + emblemSVG(t, 'mini') + '</span><div class="tc-name">' + esc(t.name) + '</div><div class="tc-lv">' + range + '</div></div>';
    }).join('');

    // 内置任务
    $('#builtinList').innerHTML = p.builtin_tasks.map(function (t) {
      var done = t.state === 'done';
      return '<div class="task' + (done ? ' done' : '') + '">' +
        '<span class="t-ico">' + esc(t.icon) + '</span>' +
        '<div class="t-main"><div class="t-title">' + esc(t.title) + '<span class="mode-badge ' + (t.mode === 'auto' ? 'auto' : 'agent') + '">' + (t.mode === 'auto' ? '自动发放' : 'agent 登记') + '</span></div>' +
        '<div class="t-desc">' + esc(t.desc) + '</div></div>' +
        '<span class="t-xp">' + (typeof t.xp === 'number' ? '+' + t.xp : esc(String(t.xp))) + '</span>' +
        '<span class="t-state' + (done ? ' done' : '') + '">' + esc(t.state_text) + '</span></div>';
    }).join('');

    // 自定义任务
    var custom = p.custom_tasks || [];
    if (!custom.length) {
      $('#customList').innerHTML = '<div class="history-empty">还没有自定义任务。点下面「设定一个自定义成长任务」试试。</div>';
    } else {
      $('#customList').innerHTML = custom.map(function (t) {
        var done = t.state === 'done';
        return '<div class="task' + (done ? ' done' : '') + '" data-id="' + esc(t.id) + '">' +
          '<span class="t-ico">' + esc(t.icon || '⭐') + '</span>' +
          '<div class="t-main"><div class="t-title">' + esc(t.title) + '<span class="mode-badge ' + (t.repeat === 'daily' ? 'auto' : 'agent') + '">' + (t.repeat === 'daily' ? '每日自动发放' : 'agent 确认') + '</span>' +
          (t.nexttodo ? '<span class="mode-badge nt">NextTodo #' + esc(t.nexttodo.number) + (t.nexttodo_done_today ? ' · 今日已完成 ✓' : ' · 未完成') + '</span>' : '') + '</div>' +
          '<div class="t-desc">' + (t.repeat === 'daily' ? '每日自动发放 · 无需点击 · 进入复核清单；绑定 NextTodo 的任务在 NextTodo 显示今日已完成时自动通过复核，造假倒扣' : '一次性 · 完成后点「申请复核」，下次对话由教练核对材料') + '</div></div>' +
          '<span class="t-xp">+' + t.xp + '</span>' +
          '<span class="t-state' + (done ? ' done' : '') + '">' + esc(t.state_text) + '</span>' +
          (done ? '' : '<button class="claim-btn" type="button" data-claim="' + esc(t.id) + '">申请复核</button>') +
          '<button class="del-btn" type="button" data-del="' + esc(t.id) + '">删除</button></div>';
      }).join('');
    }

    // NextTodo 联动面板
    renderNt(p.nexttodo);

    // 复核清单
    renderReviews(p.reviews || { pending: [], recent: [] });

    // 流水
    var led = p.ledger || [];
    if (!led.length) {
      $('#ledgerList').innerHTML = '<li class="history-empty">还没有成长值记录。去复习看板完成一次到期复习试试！</li>';
    } else {
      $('#ledgerList').innerHTML = led.map(function (e) {
        var d = new Date(e.ts);
        var tm = isNaN(d) ? (e.date || '') : (pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()));
        var neg = e.xp < 0;
        return '<li><span>' + (ACT_ICON[e.action] || '✨') + '</span><span>' + esc(e.title) + (e.note ? '　<span style="color:var(--muted)">「' + esc(e.note) + '」</span>' : '') + '</span>' +
          '<span class="h-time">' + tm + '</span><span class="h-xp' + (neg ? ' neg' : '') + '">' + (neg ? '' : '+') + e.xp + '</span></li>';
      }).join('');
    }

    // 连接状态
    var pill = $('#connPill');
    pill.textContent = online ? '● 已连接本地服务 · 实时' : '● 只读同步镜像';
    pill.style.color = online ? '#7cf5bc' : '#ffc98a';
    $('#banner').classList.toggle('show', !online);
    $('#addBox').classList.toggle('offline-disabled', !online);
    $('#btnSound').textContent = soundOn ? '🔊 音效' : '🔇 静音';
    $('#btnSound').classList.toggle('off', !soundOn);
  }

  /* ---------------- NextTodo 联动 ---------------- */
  function renderNt(nt) {
    var box = $('#ntList'); if (!box) return;
    var st = $('#ntStatus');
    if (!nt || !nt.ok) {
      box.innerHTML = '<div class="history-empty">暂时读不到 NextTodo：' + esc((nt && nt.error) || '未知原因') + '（不影响成长值发放与复核）</div>';
      if (st) st.textContent = '';
      return;
    }
    var tasks = nt.tasks || [];
    if (st) st.textContent = '读取于 ' + String(nt.fetched_at || '').replace('T', ' ').slice(0, 19) + ' · 共 ' + tasks.length + ' 条 Study 联动待办';
    if (!tasks.length) {
      box.innerHTML = '<div class="history-empty">NextTodo 里还没有带 Study 标签的待办。</div>';
      return;
    }
    box.innerHTML = tasks.map(function (t) {
      var done = !!t.done_today;
      var linked = t.linked;
      var badge = done ? '<span class="nt-badge done">今日已完成 ✓</span>' : '<span class="nt-badge">' + (t.status === 'waiting' ? '等待前置' : '待完成') + '</span>';
      var right = linked
        ? '<span class="nt-linked">已联动：' + esc(linked.title) + ' · +' + linked.xp + (linked.repeat === 'daily' ? ' / 每日' : ' / 一次性') + '</span>'
        : '<button class="claim-btn" type="button" data-nt="' + t.number + '" data-nt-title="' + esc(t.title) + '" data-nt-daily="' + (t.is_daily ? '1' : '0') + '">联动为成长任务</button>';
      var growthTag = (t.tags || []).map(function (x) { return String(x).toLowerCase(); }).indexOf('growth') >= 0;
      if (growthTag && !done) {
        right += '<button class="claim-btn" type="button" data-ntclaim="' + t.number + '" data-nt-title="' + esc(t.title) + '">已完成？点此申报 +60</button>';
      }
      return '<div class="nt-item' + (done ? ' done' : '') + '">' +
        '<span class="nt-num">#' + esc(t.number) + '</span>' +
        '<div class="nt-main"><div class="nt-title">' + esc(t.title) + '</div>' +
        '<div class="nt-desc">' + esc(t.folder || '') + (t.due_date ? ' · 到期 ' + esc(t.due_date) : '') + (t.is_daily ? ' · 每日重复' : '') +
        (t.tags && t.tags.length ? ' · ' + t.tags.map(esc).join(' / ') : '') + '</div></div>' +
        badge + right + '</div>';
    }).join('');
  }
  function linkNtTodo(num, title, isDaily) {
    if (!online) { SFX.error(); toast('只读镜像不能联动，请通过本地服务打开', true); return; }
    var def = isDaily ? 20 : 30;
    var v = window.prompt('为 NextTodo #' + num + '「' + title + '」设定成长值（10–100，类型：' + (isDaily ? '每日自动发放' : '一次性') + '）', String(def));
    if (v === null) return;
    var xp = parseInt(v, 10);
    if (isNaN(xp) || xp < 10 || xp > 100) { SFX.error(); toast('成长值需为 10–100 的数字', true); return; }
    fetch('/api/reward/task/add', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nexttodo_number: num, xp: xp, repeat: isDaily ? 'daily' : 'once', icon: '📘' }) })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j.ok) throw new Error(j.error || '联动失败');
        SFX.click(); toast(j.message || '已联动');
        if (j.reward) applyPayload(j.reward, false);
      })
      .catch(function (err) { SFX.error(); toast('联动失败：' + err.message, true); });
  }
  function linkAllStudy() {
    if (!online) { SFX.error(); toast('只读镜像不能联动，请通过本地服务打开', true); return; }
    var tasks = (state && state.nexttodo && state.nexttodo.ok) ? state.nexttodo.tasks : [];
    var todo = tasks.filter(function (t) {
      return !t.linked && (t.tags || []).map(function (x) { return String(x).toLowerCase(); }).indexOf('study') >= 0;
    });
    if (!todo.length) { toast('没有需要联动的 Study 待办'); return; }
    if (!confirm('将为 ' + todo.length + ' 条 Study 待办各创建一个成长任务（每日 20 成长值 / 一次性 30 成长值），继续？')) return;
    var i = 0, okN = 0, failN = 0;
    function next() {
      if (i >= todo.length) { toast('联动完成：成功 ' + okN + ' 条' + (failN ? '，失败 ' + failN + ' 条' : '')); load(true); return; }
      var t = todo[i++];
      fetch('/api/reward/task/add', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nexttodo_number: t.number, xp: t.is_daily ? 20 : 30, repeat: t.is_daily ? 'daily' : 'once', icon: '📘' }) })
        .then(function (r) { return r.json(); })
        .then(function (j) { if (j.ok) okN++; else failN++; next(); })
        .catch(function () { failN++; next(); });
    }
    next();
  }

  /* ---------------- 复核清单 ---------------- */
  function renderReviews(rv) {
    var box = $('#reviewList');
    if (!box) return;
    rv = rv || { pending: [], recent: [] };
    var html = '';
    var pend = rv.pending || [];
    if (!pend.length) {
      html += '<div class="history-empty">复核清单为空。每日自动发放 / 你点「申请复核」后会出现在这里。</div>';
    } else {
      html += pend.map(function (it) {
        var req = it.status === 'requested';
        var badge = req ? '已申请复核 · 待教练核查' : '待复核';
        return '<div class="rv-item ' + esc(it.status) + '">' +
          '<span class="rv-badge ' + esc(it.status) + '">' + badge + '</span>' +
          '<div class="rv-main"><div class="rv-title">' + esc(it.title) +
          '<span class="mode-badge ' + (it.type === 'daily_auto' ? 'auto' : 'agent') + '">' + (it.type === 'daily_auto' ? '每日自动发放' : '自定义任务申请') + '</span></div>' +
          '<div class="rv-desc">' + esc(it.date) + ' · +' + it.xp + ' 成长值' +
          (it.request_note ? ' · 材料说明：' + esc(it.request_note) : '') + '</div></div>' +
          (req ? '<span class="rv-wait">等待下次对话核查</span>' : '<button class="claim-btn" type="button" data-rv="' + esc(it.id) + '">申请复核</button>') +
          '</div>';
      }).join('');
    }
    var rec = rv.recent || [];
    if (rec.length) {
      html += '<div class="rv-recent-title">最近复核结果</div>' + rec.map(function (it) {
        var ok = it.status === 'approved';
        return '<div class="rv-item ' + esc(it.status) + '">' +
          '<span class="rv-badge ' + esc(it.status) + '">' + (ok ? '复核通过' : ('不通过 · 已倒扣' + (it.penalty_xp ? ' ' + it.penalty_xp : ''))) + '</span>' +
          '<div class="rv-main"><div class="rv-title">' + esc(it.title) + '</div>' +
          '<div class="rv-desc">' + esc(it.date) + ' · ' + (it.verdict_note ? esc(it.verdict_note) : '') + '</div></div></div>';
      }).join('');
    }
    box.innerHTML = html;
  }

  function submitReview(body) {
    if (!online) { SFX.error(); toast('只读镜像不能申请复核，请通过本地服务打开', true); return; }
    var note = window.prompt('申请复核：写一句材料说明（例如「NextTodo 已打卡」「笔记照片已备」「下次对话我讲一遍」）', '');
    if (note === null) return;
    body.note = note;
    fetch('/api/reward/review/request', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j.ok) throw new Error(j.error || '申请失败');
        SFX.click(); toast(j.message || '已申请复核');
        if (j.reward) applyPayload(j.reward, false);
      })
      .catch(function (err) { SFX.error(); toast('申请失败：' + err.message, true); });
  }

  /* ---------------- 升级弹层 ---------------- */
  function showLevelUp(info, tier, rankChanged) {
    var mask = $('#levelupMask'), card = mask.querySelector('.levelup-card');
    card.style.setProperty('--lu-c1', tier.c1); card.style.setProperty('--lu-glow', hexA(tier.c1, 0.55));
    $('#luEmblem').innerHTML = emblemSVG(tier);
    $('#luKicker').textContent = rankChanged ? 'RANK UP · 段位晋升' : 'LEVEL UP · 升级';
    $('#luTitle').textContent = 'Lv.' + info.level + ' · ' + tier.name;
    $('#luSub').textContent = rankChanged ? ('新段位解锁：' + tier.sub) : tier.sub;
    mask.hidden = false;
    confettiRain(rankChanged ? 140 : 80);
    addParticles(window.innerWidth / 2, window.innerHeight / 2 - 40, rankChanged ? 36 : 22, { speed: 9, size: 5, up: 1 });
  }
  function hideLevelUp() { var m = $('#levelupMask'); if (m) m.hidden = true; }

  /* ---------------- 数据加载 ---------------- */
  function applyPayload(p, animate) {
    var oldXp = state ? state.xp : null, oldLv = state ? state.level.level : null, oldTier = state ? state.tier.index : null;
    render(p);
    if (animate && oldXp != null && p.xp > oldXp) {
      var diff = p.xp - oldXp;
      var r = $('#xpTotal').getBoundingClientRect();
      floatText('+' + diff + ' 成长值', r.left + r.width / 2, r.top + 6);
      addParticles(r.left + r.width / 2, r.top + r.height / 2, 18, { speed: 5.5, size: 3.6, up: 2 });
      animateNum($('#xpTotal'), oldXp, p.xp, 800);
      if (p.level.level > oldLv) {
        var rankChanged = p.tier.index > oldTier;
        if (rankChanged) SFX.rankUp(); else SFX.levelUp();
        setTimeout(function () { showLevelUp(p.level, p.tier, rankChanged); }, 450);
      } else { SFX.xp(); }
    }
  }

  function fetchJson(url) {
    return fetch(url, { cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    });
  }

  function load(animate) {
    fetchJson('/api/reward').then(function (j) {
      if (!j || !j.ok || typeof j.xp !== 'number') throw new Error('bad payload');
      online = true; applyPayload(j, animate !== false); return;
    }).catch(function () {
      // 云端/只读回退
      fetchJson('./state.json').then(function (j) {
        if (!j || typeof j.xp !== 'number') throw new Error('bad state');
        online = false; applyPayload(j, false);
      }).catch(function () {
        online = false;
        var pill = $('#connPill'); pill.textContent = '● 未连接'; pill.style.color = '#ff9c9c';
        $('#banner').classList.add('show');
      });
    });
  }

  /* ---------------- 交互 ---------------- */
  function bind() {
    $('#btnRefresh').addEventListener('click', function () { SFX.click(); load(true); toast(online ? '已刷新' : '只读镜像已刷新'); });
    $('#btnSound').addEventListener('click', function () {
      soundOn = !soundOn;
      try { localStorage.setItem('reward_sound', soundOn ? '1' : '0'); } catch (e) {}
      $('#btnSound').textContent = soundOn ? '🔊 音效' : '🔇 静音';
      $('#btnSound').classList.toggle('off', !soundOn);
      if (soundOn) SFX.click();
      toast(soundOn ? '音效已开启' : '音效已静音');
    });

    document.addEventListener('click', function (e) {
      var ntc = e.target.closest ? e.target.closest('[data-ntclaim]') : null;
      if (ntc) {
        if (!online) { SFX.error(); toast('只读镜像不能申报，请通过本地服务打开', true); return; }
        var num = parseInt(ntc.getAttribute('data-ntclaim'), 10);
        var ttl = ntc.getAttribute('data-nt-title') || '';
        var ntNote = window.prompt('申报 NextTodo #' + num + '「' + ttl + '」今日已完成（growth 标签 +60）：写一句材料说明（例如「已经在 NextTodo 点了完成，待发截图」）', '');
        if (ntNote === null) return;
        fetch('/api/reward/ntclaim', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ number: num, note: ntNote }) })
          .then(function (r) { return r.json(); })
          .then(function (j) {
            if (!j.ok) throw new Error(j.error || '申报失败');
            SFX.click(); toast(j.message || '已申报');
            if (j.reward) applyPayload(j.reward, false);
          })
          .catch(function (err) { SFX.error(); toast('申报失败：' + err.message, true); });
        return;
      }
      var nt = e.target.closest ? e.target.closest('[data-nt]') : null;
      if (nt) {
        linkNtTodo(parseInt(nt.getAttribute('data-nt'), 10), nt.getAttribute('data-nt-title') || '', nt.getAttribute('data-nt-daily') === '1');
        return;
      }
      var rv = e.target.closest ? e.target.closest('[data-rv]') : null;
      if (rv) { submitReview({ id: rv.getAttribute('data-rv') }); return; }
      var cl = e.target.closest ? e.target.closest('[data-claim]') : null;
      if (cl) { submitReview({ task_id: cl.getAttribute('data-claim') }); return; }
      var del = e.target.closest ? e.target.closest('[data-del]') : null;
      if (!del) return;
      if (!online) { toast('只读镜像不能删除任务', true); return; }
      if (!confirm('删除这个自定义任务？（已获得的成长值不退回）')) return;
      fetch('/api/reward/task/delete', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: del.getAttribute('data-del') }) })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (!j.ok) throw new Error(j.error || '删除失败');
          SFX.click(); toast(j.message || '已删除');
          if (j.reward) applyPayload(j.reward, false);
        })
        .catch(function (err) { SFX.error(); toast('删除失败：' + err.message, true); });
    });

    var btnAll = $('#btnLinkAll');
    if (btnAll) btnAll.addEventListener('click', linkAllStudy);

    var form = $('#addForm');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!online) { SFX.error(); toast('只读镜像不能添加任务，请通过本地服务打开', true); return; }
      var title = $('#tTitle').value.trim(), xp = parseInt($('#tXp').value, 10), repeat = $('#tRepeat').value;
      if (!title) return;
      fetch('/api/reward/task/add', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: title, xp: xp, repeat: repeat, icon: $('#tIcon').value }) })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (!j.ok) throw new Error(j.error || '添加失败');
          form.reset(); $('#tXp').value = 40;
          SFX.click(); toast(j.message || '已添加');
          if (j.reward) applyPayload(j.reward, false);
        })
        .catch(function (err) { SFX.error(); toast('添加失败：' + err.message, true); });
    });

    $('#luBtn').addEventListener('click', function () { SFX.click(); hideLevelUp(); });
    $('#levelupMask').addEventListener('click', function (e) { if (e.target === this) hideLevelUp(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hideLevelUp(); });
    document.addEventListener('click', function () { if (!actx) AC(); }, { once: true });
  }

  /* ---------------- 星星 ---------------- */
  function makeStars() {
    var h = '';
    for (var i = 0; i < 70; i++) h += '<span class="star" style="left:' + (Math.random() * 100).toFixed(2) + '%;top:' + (Math.random() * 100).toFixed(2) + '%;animation-delay:-' + (Math.random() * 4).toFixed(2) + 's"></span>';
    $('#stars').innerHTML = h;
  }

  /* ---------------- 启动 ---------------- */
  function init() {
    initCanvas(); makeStars(); bind();
    var chips = document.querySelector('.mini-chips');
    if (chips) {
      var days = Math.max(0, Math.ceil((GK_DATE - new Date()) / 86400000));
      chips.insertAdjacentHTML('beforeend', '<span class="mchip" title="2027-06-07 高考">🎯 距 2027 高考 <b>' + days + '</b> 天</span>');
    }
    load(false);
    setInterval(function () { if (!document.hidden) load(true); }, 7000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) load(true); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
