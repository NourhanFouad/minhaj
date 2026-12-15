/* مِنهاج — الواجهة */
(function () {
  'use strict';
  const M = window.M;
  const S = { userId: null, route: 'dashboard', params: {}, me: null, log: [] };

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = (n) => new Intl.NumberFormat('en-US').format(Math.round(Number(n) || 0)) + ' ج.م';
  const num = (n) => new Intl.NumberFormat('en-US').format(Number(n) || 0);
  const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  const fmtDay = (iso) => {
    if (!iso) return '';
    const d = new Date(iso + 'T12:00:00');
    return DAYS[d.getDay()] + ' ' + new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'long' }).format(d);
  };
  const shortDate = (iso) => (iso || '').slice(5).replace('-', '/');
  const initials = (name) => String(name || '').replace(/^(أ\.|د\.)\s*/, '').split(' ').slice(0, 2).map((w) => w[0]).join('');
  const avatar = (p, cls) => '<span class="avatar ' + (cls || '') + '" style="background:' + esc(p.color || '#1d6f5b') + '">' + esc(p.short || initials(p.name)) + '</span>';

  const ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    users: '<circle cx="9" cy="8" r="3.2"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><path d="M17 6.5a3 3 0 0 1 0 6M18 20c0-2.6-.8-4.4-2-5.6"/>',
    check: '<path d="M4 12.5 9 18 20 6.5"/>',
    wallet: '<rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10h18M16.5 14.5h.01"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5"/>',
    play: '<circle cx="12" cy="12" r="9"/><path d="M10 8.5 16 12l-6 3.5z"/>',
    file: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/>',
    bell: '<path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6z"/><path d="M10 19a2 2 0 0 0 4 0"/>',
    shield: '<path d="M12 3 5 6v6c0 4.4 3 7.5 7 9 4-1.5 7-4.6 7-9V6z"/><path d="m9 12 2 2 4-4"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 8-8 3 3-3 3-2-2-3 3"/>',
    exam: '<path d="M7 3h7l4 4v14H7z"/><path d="m10 13 2 2 4-4"/>',
    chart: '<path d="M4 20V4M4 20h16"/><path d="M8 16v-5M13 16V7M18 16v-8"/>'
  };
  const icon = (n) => '<svg class="ico" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[n] || '') + '</svg>';

  const NAV = {
    teacher: [
      ['لوحة التحكم', 'dashboard', 'home'], ['الجدول', 'timetable', 'cal'], ['مجموعاتي', 'groups', 'users'],
      ['الحضور', 'attendance', 'check'], ['الطلاب', 'students', 'users'], ['الفلوس', 'finance', 'wallet'],
      ['الواجبات', 'homework', 'book'], ['الدروس المسجلة', 'lessons', 'play'], ['الامتحانات', 'exams', 'exam'],
      ['الملفات', 'materials', 'file'], ['الرسائل', 'messages', 'chat'], ['أكواد الاشتراك', 'codes', 'key'],
      ['الصلاحيات', 'permissions', 'shield']
    ],
    assistant: [
      ['لوحة التحكم', 'dashboard', 'home'], ['الجدول', 'timetable', 'cal'], ['مجموعاتي', 'groups', 'users'],
      ['الحضور', 'attendance', 'check'], ['الطلاب', 'students', 'users'], ['الواجبات', 'homework', 'book'],
      ['الملفات', 'materials', 'file'], ['الرسائل', 'messages', 'chat'], ['الصلاحيات', 'permissions', 'shield']
    ],
    student: [
      ['لوحة التحكم', 'dashboard', 'home'], ['جدولي', 'timetable', 'cal'], ['حضوري', 'attendance', 'check'],
      ['واجباتي', 'homework', 'book'], ['الدروس المسجلة', 'lessons', 'play'], ['الامتحانات', 'exams', 'exam'],
      ['الملفات', 'materials', 'file'], ['فلوسي', 'finance', 'wallet'], ['الرسائل', 'messages', 'chat'],
      ['الإشعارات', 'notifications', 'bell']
    ],
    parent: [
      ['لوحة التحكم', 'dashboard', 'home'], ['الحضور', 'attendance', 'check'], ['الواجبات', 'homework', 'book'],
      ['الامتحانات', 'exams', 'exam'], ['الدروس المسجلة', 'lessons', 'play'], ['الفلوس', 'finance', 'wallet'],
      ['الرسائل', 'messages', 'chat'], ['الإشعارات', 'notifications', 'bell']
    ],
    admin: [
      ['لوحة التحكم', 'dashboard', 'home'], ['الجدول', 'timetable', 'cal'], ['المجموعات', 'groups', 'users'],
      ['الطلاب', 'students', 'users'], ['الفلوس', 'finance', 'wallet'], ['الواجبات', 'homework', 'book'],
      ['الدروس المسجلة', 'lessons', 'play'], ['الامتحانات', 'exams', 'exam'], ['الملفات', 'materials', 'file'],
      ['الرسائل', 'messages', 'chat'], ['أكواد الاشتراك', 'codes', 'key'], ['الصلاحيات', 'permissions', 'shield']
    ]
  };
  const TABS = {
    teacher: [['dashboard', 'الرئيسية', 'home'], ['attendance', 'الحضور', 'check'], ['homework', 'الواجبات', 'book'], ['finance', 'الفلوس', 'wallet'], ['messages', 'الرسائل', 'chat']],
    assistant: [['dashboard', 'الرئيسية', 'home'], ['attendance', 'الحضور', 'check'], ['homework', 'الواجبات', 'book'], ['students', 'الطلاب', 'users'], ['messages', 'الرسائل', 'chat']],
    student: [['dashboard', 'الرئيسية', 'home'], ['homework', 'واجباتي', 'book'], ['lessons', 'الدروس', 'play'], ['exams', 'الامتحانات', 'exam'], ['finance', 'فلوسي', 'wallet']],
    parent: [['dashboard', 'الرئيسية', 'home'], ['attendance', 'الحضور', 'check'], ['homework', 'الواجبات', 'book'], ['finance', 'الفلوس', 'wallet'], ['notifications', 'الإشعارات', 'bell']],
    admin: [['dashboard', 'الرئيسية', 'home'], ['groups', 'المجموعات', 'users'], ['finance', 'الفلوس', 'wallet'], ['students', 'الطلاب', 'users'], ['messages', 'الرسائل', 'chat']]
  };

  /* ---------- api + feedback ---------- */
  function api(method, path, body) {
    const r = M.api.request(S.userId, method, path, body);
    S.log.unshift({ method, path, status: r.status, at: new Date(), msg: r.error ? r.error.message : '' });
    if (S.log.length > 60) S.log.pop();
    paintLog();
    if (r.status === 403) toast(r.error.message, 'deny');
    return r;
  }
  function toast(msg, kind) {
    const root = document.getElementById('toast-root');
    const t = document.createElement('div');
    t.className = 'toast ' + (kind || '');
    t.textContent = msg;
    root.appendChild(t);
    setTimeout(() => { t.style.opacity = '0'; t.style.transition = 'opacity .3s'; }, 2600);
    setTimeout(() => t.remove(), 3000);
  }
  function paintLog() {
    const list = document.getElementById('log-list');
    if (!list) return;
    list.innerHTML = S.log.map((l) => '<li class="' + (l.status < 400 ? 'ok' : 'deny') + '"><span class="st">' + l.status + '</span><span class="m">' + esc(l.method) + '</span><span class="p">' + esc(l.path) + '</span></li>').join('') || '<li><span class="p">لسه مفيش طلبات</span></li>';
  }
  function modal(opts) {
    const root = document.getElementById('modal-root');
    root.innerHTML = '<div class="modal-back"><div class="modal" role="dialog" aria-modal="true"><header><h3>' + esc(opts.title) + '</h3><button class="icon-btn" data-close aria-label="إغلاق">✕</button></header><div class="body">' + opts.body + '</div><footer>' + (opts.footer || '') + '</footer></div></div>';
    const close = () => { root.innerHTML = ''; };
    root.querySelector('[data-close]').onclick = close;
    root.querySelector('.modal-back').addEventListener('click', (e) => { if (e.target.classList.contains('modal-back')) close(); });
    if (opts.onMount) opts.onMount(root, close);
    return close;
  }

  /* ---------- login ---------- */
  function renderLogin() {
    const app = document.getElementById('app');
    const users = M.api.users();
    const groupsOfRole = [['teacher', 'مدرس'], ['assistant', 'مساعد'], ['student', 'طالب'], ['parent', 'ولي أمر'], ['admin', 'إدارة']];
    const acctBtn = (u, label) => '<button class="acct" data-login="' + esc(u.id) + '">' + avatar(u) +
      '<span><span class="nm">' + esc(u.name) + '</span><span class="rl">' + esc(u.sub || label) + '</span></span>' +
      '<span class="go">دخول ←</span></button>';
    const rows = groupsOfRole.map(([role, label]) => {
      const list = users.filter((u) => u.role === role);
      const head = list.slice(0, role === 'student' || role === 'parent' ? 2 : 3);
      const rest = list.slice(head.length);
      return '<div style="margin-top:6px"><p class="section-title">' + label + (list.length > 1 ? ' — ' + list.length + ' حسابات' : '') + '</p>' +
        '<div class="acct-list">' + head.map((u) => acctBtn(u, label)).join('') + '</div>' +
        (rest.length ? '<details class="more"><summary>عرض باقي ' + rest.length + ' حساب</summary><div class="acct-list" style="margin-top:8px">' + rest.map((u) => acctBtn(u, label)).join('') + '</div></details>' : '') +
        '</div>';
    }).join('');
    app.innerHTML =
      '<div class="login">' +
      '<div class="login-brand">' +
      '<div class="brand" style="padding:0"><span class="brand-mark">م</span><span><span class="brand-name" style="color:#fff">مِنهاج</span><br><span class="brand-sub" style="color:#c9e0d8">' + esc(M.api.db().centre.name) + '</span></span></div>' +
      '<h1>السنتر كله في مكان واحد: مدرس، مساعد، طالب، وولي أمر.</h1>' +
      '<p>مجموعات وجدول حصص، حضور، اشتراكات وفلوس، واجبات ورفع حلول، دروس مسجلة بأكواد اشتراك، امتحانات ودرجات، ورسائل وإشعارات — كل دور بيشوف اللي يخصه بس، والصلاحيات متطبّقة على السيرفر مش مخفية في الشاشة.</p>' +
      '<ul>' +
      '<li><span>✓</span> المدرس يضيف واجب، الطالب يرفع الحل، والمدرس يصحح.</li>' +
      '<li><span>✓</span> أرقام الطلبة وأولياء الأمور مسجّلة، والتذكير بيفتح واتساب جاهز.</li>' +
      '<li><span>✓</span> اشتراك الشهر بكود، والدروس المسجلة مقفولة لحد ما الكود يتفعّل.</li>' +
      '<li><span>✓</span> إشعارات لكل دور: واجب جديد، غياب، دفعة، درجة.</li>' +
      '</ul>' +
      '</div>' +
      '<div class="login-panel"><div><h2>دخول سريع للتجربة</h2><p class="muted small" style="margin-top:4px">اختار حساب تشوف المنصة من عينه — بيانات تجريبية وهمية بالكامل.</p></div>' +
      rows +
      '<p class="demo-note">نسخة عرض (Demo): البيانات وهمية وبتتحفظ في المتصفح. مفيش رسائل واتساب بتتبعت من المنصة، ولا مدفوعات حقيقية، ولا رفع ملفات على سيرفر — الرفع بيسجّل اسم الملف وحجمه بس.</p>' +
      '</div></div>';
    app.querySelectorAll('[data-login]').forEach((b) => { b.onclick = () => login(b.dataset.login); });
  }

  function login(id) {
    S.userId = id;
    try { localStorage.setItem('minhaj.user', id); } catch (e) {}
    S.me = api('GET', '/api/me').data;
    S.route = 'dashboard';
    S.params = {};
    if (location.hash !== '#/dashboard') location.hash = '#/dashboard';
    else render();
  }

  /* ---------- shell ---------- */
  function render() {
    if (!S.userId) return renderLogin();
    const me = api('GET', '/api/me');
    if (me.status !== 200) { S.userId = null; return renderLogin(); }
    S.me = me.data;
    const role = S.me.user.role;
    const nav = NAV[role] || NAV.teacher;
    const app = document.getElementById('app');
    app.innerHTML =
      '<div class="shell">' +
      '<aside class="sidebar">' +
      '<div class="brand"><span class="brand-mark">م</span><span><span class="brand-name">مِنهاج</span><br><span class="brand-sub">' + esc(S.me.centre.name) + '</span></span></div>' +
      '<nav class="nav">' + nav.map(([label, r, ic]) =>
        '<a href="#/' + r + '" ' + (S.route === r || S.route.indexOf(r + '/') === 0 ? 'aria-current="page"' : '') + '>' + icon(ic) + '<span>' + label + '</span></a>').join('') + '</nav>' +
      '<div class="side-foot">' +
      '<div class="who">' + avatar(S.me.user) + '<div><div class="nm">' + esc(S.me.user.name) + '</div><div class="rl">' + esc(S.me.roleLabel) + (S.me.user.subject ? ' · ' + esc(S.me.user.subject) : '') + '</div></div></div>' +
      '<button class="btn btn-sm" id="switch">تبديل الحساب</button>' +
      '</div></aside>' +
      '<main id="view"></main></div>' +
      '<nav class="tabbar">' + (NAV[role] || NAV.teacher).map(([label, r, ic]) =>
        '<a href="#/' + r + '" ' + (S.route === r ? 'aria-current="page"' : '') + '>' + icon(ic) + '<span>' + label + '</span></a>').join('') +
        '<a href="#/switch">' + icon('users') + '<span>تبديل الحساب</span></a></nav>';
    document.getElementById('switch').onclick = () => { S.userId = null; try { localStorage.removeItem('minhaj.user'); } catch (e) {} renderLogin(); };
    paintLog();
    renderView();
  }

  function header(title, sub, actions) {
    return '<div class="topbar"><div><h1>' + esc(title) + '</h1>' + (sub ? '<p class="sub">' + esc(sub) + '</p>' : '') + '</div><div class="topbar-actions">' + (actions || '') + '</div></div>';
  }
  function card(title, body, headRight) {
    return '<section class="card"><div class="card-head"><h2>' + esc(title) + '</h2>' + (headRight || '') + '</div>' + body + '</section>';
  }
  function empty(msg) { return '<div class="empty">' + esc(msg) + '</div>'; }
  function rateChip(rate) {
    if (rate === null || rate === undefined) return '<span class="chip chip-muted">—</span>';
    const cls = rate >= 85 ? 'chip-ok' : rate >= 70 ? 'chip-warn' : 'chip-danger';
    return '<span class="chip ' + cls + '">' + rate + '٪</span>';
  }
  function bar(rate) {
    const cls = rate >= 85 ? '' : rate >= 70 ? 'warn' : 'danger';
    return '<div class="progress"><i class="' + cls + '" style="width:' + Math.max(3, Math.min(100, rate || 0)) + '%"></i></div>';
  }
  function statusChip(status) {
    const map = { paid: ['chip-ok', 'مدفوع'], partial: ['chip-warn', 'دفعة جزئية'], unpaid: ['chip-danger', 'لسه مستحق'], graded: ['chip-ok', 'اتصحح'], submitted: ['chip-warn', 'مستني التصحيح'], pending: ['chip-muted', 'لسه مرفعش'] };
    const [cls, label] = map[status] || ['chip-muted', status];
    return '<span class="chip ' + cls + '">' + label + '</span>';
  }
  function rowActions(studentId, name, phone) {
    const msg = encodeURIComponent('السلام عليكم، أنا من سنتر المدى بخصوص ' + name + '. ');
    return '<div class="row" style="gap:6px;justify-content:flex-end">' +
      (phone ? '<a class="btn btn-sm" href="https://wa.me/2' + esc(String(phone).replace(/\D/g, '').replace(/^0/, '')) + '?text=' + msg + '" target="_blank" rel="noopener">واتساب</a>' : '') +
      '<a class="btn btn-sm btn-ghost" href="#/student/' + esc(studentId) + '">الملف</a></div>';
  }

  /* ---------- router ---------- */
  function parseHash() {
    const h = location.hash.replace(/^#\/?/, '');
    const parts = h.split('/').filter(Boolean);
    S.route = parts[0] || 'dashboard';
    S.params = { id: parts[1] || null };
  }
  function go(route) { location.hash = '#/' + route; }
  function renderView() {
    const el = document.getElementById('view');
    const map = {
      dashboard: viewDashboard, timetable: viewTimetable, groups: viewGroups, group: viewGroup,
      attendance: viewAttendance, students: viewStudents, student: viewStudent, finance: viewFinance,
      homework: viewHomework, lessons: viewLessons, exams: viewExams, materials: viewMaterials,
      messages: viewMessages, notifications: viewNotifications, permissions: viewPermissions, codes: viewCodes
    };
    if (S.route === 'switch') { S.userId = null; try { localStorage.removeItem('minhaj.user'); } catch (e) {} return renderLogin(); }
    const fn = map[S.route] || viewDashboard;
    el.innerHTML = fn();
    bind(el);
  }
  function bind(root) {
    root.querySelectorAll('[data-go]').forEach((b) => { b.onclick = () => go(b.dataset.go); });
  }

  /* ---------- dashboard ---------- */
  function kpiRow(kpis) {
    return '<div class="grid g-4">' + kpis.map((k) =>
      '<div class="card kpi' + (k.money ? ' accent' : '') + '"><span class="k-label">' + esc(k.label) + '</span>' +
      '<span class="k-val num">' + (k.money ? money(k.value) : num(k.value)) + '</span>' +
      '<span class="k-foot">' + esc(k.foot || '') + '</span></div>').join('') + '</div>';
  }
  function sessionItem(s, withAction) {
    return '<div class="list-item"><div class="avatar-sq">' + esc(shortDate(s.date)) + '</div><div class="grow">' +
      '<div class="nm">' + esc(s.groupName) + '</div>' +
      '<div class="cell-sub">' + esc(fmtDay(s.date)) + ' · ' + esc(s.start) + '–' + esc(s.end) + ' · ' + esc(s.room || '') + ' · ' + esc(s.topic || '') + '</div></div>' +
      (withAction ? (s.taken ? '<span class="chip chip-ok">اتسجل</span>' : '<a class="btn btn-sm btn-primary" href="#/attendance/' + esc(s.id) + '">سجّل الحضور</a>') : '') + '</div>';
  }

  function viewDashboard() {
    const d = api('GET', '/api/dashboard').data;
    const role = S.me.user.role;
    const unread = S.me.unread;

    if (role === 'teacher' || role === 'assistant') {
      return header('أهلاً ' + S.me.user.name.replace(/^أ\.\s*/, 'أ. '), S.me.centre.name + ' · ' + S.me.roleLabel,
        '<a class="btn" href="#/notifications">الإشعارات' + (unread ? ' (' + unread + ')' : '') + '</a>' +
        (role === 'teacher' ? '<a class="btn btn-primary" href="#/homework">+ واجب جديد</a>' : '<a class="btn btn-primary" href="#/attendance">تسجيل حضور</a>')) +
        kpiRow(d.kpis) +
        '<div class="grid g-2-1" style="margin-top:14px">' +
        card('حصص النهاردة', d.todaySessions.length ? '<div class="list">' + d.todaySessions.map((s) => sessionItem(s, true)).join('') + '</div>' : empty('مفيش حصص النهاردة — شوف الجدول.'), '<a class="hint" href="#/timetable">الجدول ←</a>') +
        card('محتاجين متابعة', d.risky.length ? '<div class="list">' + d.risky.map((r) =>
          '<div class="list-item">' + avatar(r) + '<div class="grow"><div class="nm">' + esc(r.name) + '</div>' +
          '<div class="cell-sub">' + (r.rate !== null ? 'حضور ' + r.rate + '٪' : 'لسه مفيش حضور') + (r.balance ? ' · عليه ' + money(r.balance) : '') + '</div></div>' +
          '<a class="btn btn-sm btn-ghost" href="#/student/' + esc(r.id) + '">فتح</a></div>').join('') + '</div>' : empty('مفيش حد محتاج متابعة دلوقتي.')) +
        '</div>' +
        '<div class="grid g-2-1" style="margin-top:14px">' +
        card('الجاي', d.upcoming.length ? '<div class="list">' + d.upcoming.map((s) => sessionItem(s, false)).join('') + '</div>' : empty('مفيش حصص جاية.')) +
        (role === 'teacher' ? card('آخر الدفعات', d.recentPayments.length ? '<div class="list">' + d.recentPayments.map((p) =>
          '<div class="list-item"><div class="grow"><div class="nm">' + esc(p.studentName) + '</div><div class="cell-sub">' + esc(shortDate(p.date)) + ' · ' + esc(p.method) + '</div></div>' +
          '<strong class="num">' + money(p.amount) + '</strong></div>').join('') + '</div>' : empty('مفيش دفعات لسه.'), '<a class="hint" href="#/finance">الفلوس ←</a>') : '') +
        '</div>';
    }

    if (role === 'student' || role === 'parent') {
      const c = d.children[0];
      if (!c) return header('لوحة التحكم', '') + empty('مفيش بيانات.');
      const hwDue = c.homework.filter((h) => h.status === 'pending');
      return header(role === 'parent' ? 'متابعة ' + c.name.split(' ')[0] : 'أهلاً ' + c.name.split(' ')[0], c.groupName,
        '<a class="btn" href="#/notifications">الإشعارات' + (unread ? ' (' + unread + ')' : '') + '</a>') +
        '<div class="grid g-4">' +
        '<div class="card kpi"><span class="k-label">الحضور</span><span class="k-val num">' + (c.attendance.rate === null ? '—' : c.attendance.rate + '٪') + '</span><span class="k-foot">' + c.attendance.present + ' من ' + c.attendance.total + ' حصة</span></div>' +
        '<div class="card kpi accent"><span class="k-label">' + (role === 'parent' ? 'المستحق على ' + c.name.split(' ')[0] : 'عليّ') + '</span><span class="k-val num">' + money(c.balance) + '</span><span class="k-foot">اشتراك الشهر ' + money(c.fee) + '</span></div>' +
        '<div class="card kpi"><span class="k-label">واجبات مستنية</span><span class="k-val num">' + hwDue.length + '</span><span class="k-foot">من ' + c.homework.length + ' واجب</span></div>' +
        '<div class="card kpi"><span class="k-label">الاشتراك</span><span class="k-val" style="font-size:18px">' + (c.subscription.active ? '<span class="chip chip-ok">مفعّل</span>' : '<span class="chip chip-danger">مقفول</span>') + '</span><span class="k-foot">' + (c.subscription.active ? 'الدروس المسجلة متاحة' : 'فعّل الكود عشان تفتح الدروس') + '</span></div>' +
        '</div>' +
        '<div class="grid g-2-1" style="margin-top:14px">' +
        card('واجباتي', c.homework.length ? '<div class="list">' + c.homework.map((h) =>
          '<div class="list-item"><div class="grow"><div class="nm">' + esc(h.title) + '</div><div class="cell-sub">آخر ميعاد ' + esc(fmtDay(h.due)) + '</div></div>' +
          statusChip(h.status) + (h.score !== null && h.score !== undefined ? '<strong class="num">' + h.score + '/' + h.total + '</strong>' : '') + '</div>').join('') + '</div>' : empty('مفيش واجبات.'), '<a class="hint" href="#/homework">الكل ←</a>') +
        card('الحصة الجاية', c.nextSession ? '<div class="card-pad"><p class="section-title">' + esc(fmtDay(c.nextSession.date)) + '</p><h2 style="font-size:18px">' + esc(c.nextSession.topic) + '</h2><p class="muted small" style="margin-top:6px">' + esc(c.nextSession.start) + '–' + esc(c.nextSession.end) + ' · ' + esc(c.nextSession.room) + '</p></div>' : empty('مفيش حصة جاية.')) +
        '</div>' +
        (role === 'parent' ? '<div style="margin-top:14px">' + card('آخر دفعة', c.lastPayment ? '<div class="card-pad row-between"><div><div class="nm">' + money(c.lastPayment.amount) + '</div><div class="cell-sub">' + esc(fmtDay(c.lastPayment.date)) + ' · ' + esc(c.lastPayment.method) + '</div></div><a class="btn btn-sm" href="#/finance">التفاصيل</a></div>' : empty('مفيش دفعات مسجلة.')) + '</div>' : '');
    }

    // admin
    return header('لوحة السنتر', S.me.centre.name + ' · ' + S.me.centre.area,
      '<a class="btn" href="#/notifications">الإشعارات</a><a class="btn btn-primary" href="#/finance">تحصيل الشهر</a>') +
      kpiRow(d.kpis) +
      '<div class="grid g-2-1" style="margin-top:14px">' +
      card('المجموعات', '<div class="table-wrap"><table class="responsive"><thead><tr><th>المجموعة</th><th>المدرس</th><th>طلبة</th><th>القاعة</th><th>الاشتراك</th></tr></thead><tbody>' +
        d.groups.map((g) => '<tr><td data-th="المجموعة"><span class="nm">' + esc(g.name) + '</span></td><td data-th="المدرس">' + esc(g.teacher) + '</td><td data-th="طلبة">' + g.students + '</td><td data-th="القاعة">' + esc(g.room) + '</td><td data-th="الاشتراك">' + money(g.fee) + '</td></tr>').join('') +
        '</tbody></table></div>') +
      card('آخر الدفعات', d.recentPayments.length ? '<div class="list">' + d.recentPayments.map((p) =>
        '<div class="list-item"><div class="grow"><div class="nm">' + esc(p.studentName) + '</div><div class="cell-sub">' + esc(p.groupName) + ' · ' + esc(shortDate(p.date)) + '</div></div><strong class="num">' + money(p.amount) + '</strong></div>').join('') + '</div>' : empty('مفيش دفعات.')) +
      '</div>';
  }

  /* ---------- timetable ---------- */
  function viewTimetable() {
    const today = new Date();
    const rows = api('GET', '/api/sessions?from=' + isoOf(addDays(today, -1)) + '&to=' + isoOf(addDays(today, 20))).data;
    const byDay = {};
    rows.forEach((s) => { (byDay[s.date] = byDay[s.date] || []).push(s); });
    const days = Object.keys(byDay).sort().slice(0, 7);
    const week = '<div class="week">' + days.map((d) => {
      const isToday = d === isoOf(today);
      return '<div class="day-col' + (isToday ? ' today' : '') + '"><h4><span>' + esc(fmtDay(d)) + '</span>' + (isToday ? '<span class="chip chip-ok">النهاردة</span>' : '') + '</h4>' +
        byDay[d].map((s) => '<a class="slot' + (isToday ? ' today' : '') + '" href="#/attendance/' + esc(s.id) + '" style="display:block"><span class="t">' + esc(s.start) + ' · ' + esc(s.groupName) + '</span><span class="m">' + esc(s.room || '') + ' · ' + esc(s.topic || '') + '</span></a>').join('') + '</div>';
    }).join('') + '</div>';
    return header('الجدول', 'حصص الأسبوع الجاي — دوس على أي حصة تسجّل الحضور') + card('الأسبوع', '<div class="card-pad">' + week + '</div>');
  }
  const isoOf = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const addDays = (d, n) => { const x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; };

  /* ---------- groups ---------- */
  function viewGroups() {
    const gs = api('GET', '/api/groups').data;
    return header(S.me.user.role === 'admin' ? 'المجموعات' : 'مجموعاتي', gs.length + ' مجموعات') +
      '<div class="grid g-3">' + gs.map((g) =>
        '<section class="card card-pad" style="display:flex;flex-direction:column;gap:10px">' +
        '<div class="row-between"><h2 style="font-size:16px">' + esc(g.name) + '</h2><span class="chip">' + esc(g.grade) + '</span></div>' +
        '<p class="muted small">' + esc(g.teacher.name) + (g.assistants.length ? ' · مساعد: ' + g.assistants.map((a) => a.name).join('، ') : '') + '</p>' +
        '<div class="row" style="gap:14px;font-size:12.5px" class="muted">' +
        '<span>' + num(g.students) + ' طالب</span><span>' + esc(g.room) + '</span><span>' + esc(DAYS[g.weekday]) + ' ' + esc(g.start) + '</span><span>' + money(g.fee) + '</span></div>' +
        '<a class="btn btn-sm" href="#/group/' + esc(g.id) + '">فتح المجموعة</a></section>').join('') + '</div>';
  }

  function viewGroup() {
    const r = api('GET', '/api/groups/' + S.params.id);
    if (r.status !== 200) return header('المجموعة', '') + '<div class="notice deny">' + esc(r.error.message) + '</div>';
    const { group: g, students, sessions } = r.data;
    const canMoney = S.me.caps.money;
    return header(g.name, g.teacher.name + ' · ' + g.room + ' · ' + DAYS[g.weekday] + ' ' + g.start + '–' + g.end,
      '<a class="btn" href="#/attendance">الحضور</a><a class="btn" href="#/homework">الواجبات</a>') +
      '<div class="grid g-2-1">' +
      card('الطلاب (' + students.length + ')', '<div class="table-wrap"><table class="responsive"><thead><tr><th>الطالب</th><th>الحضور</th>' + (canMoney ? '<th>المستحق</th>' : '') + '<th></th></tr></thead><tbody>' +
        students.map((s) => '<tr><td data-th="الطالب"><span class="nm">' + esc(s.name) + '</span></td><td data-th="الحضور">' + rateChip(s.attendance.rate) + '</td>' +
          (canMoney ? '<td data-th="المستحق"><span class="num">' + (s.balance ? money(s.balance) : '—') + '</span></td>' : '') +
          '<td>' + rowActions(s.id, s.name, s.phone) + '</td></tr>').join('') + '</tbody></table></div>') +
      card('آخر الحصص', '<div class="list">' + sessions.map((s) =>
        '<div class="list-item"><div class="avatar-sq">' + esc(shortDate(s.date)) + '</div><div class="grow"><div class="nm">' + esc(s.topic) + '</div><div class="cell-sub">' + esc(fmtDay(s.date)) + '</div></div>' +
        '<a class="btn btn-sm btn-ghost" href="#/attendance/' + esc(s.id) + '">حضور</a></div>').join('') + '</div>') +
      '</div>';
  }

  /* ---------- attendance ---------- */
  function viewAttendance() {
    const sessRes = api('GET', '/api/sessions?from=' + isoOf(addDays(new Date(), -30)) + '&to=' + isoOf(addDays(new Date(), 14)));
    const sessions = sessRes.data;
    let sid = S.params.id;
    if (!sid) {
      const today = isoOf(new Date());
      const t = sessions.find((s) => s.date === today) || sessions.filter((s) => s.date >= today)[0] || sessions[sessions.length - 1];
      sid = t ? t.id : null;
    }
    if (!sid) return header('الحضور', '') + empty('مفيش حصص.');
    const r = api('GET', '/api/sessions/' + sid + '/attendance');
    if (r.status !== 200) return header('الحضور', '') + '<div class="notice deny">' + esc(r.error.message) + '</div>';
    const { session, students, editable, summary } = r.data;
    const opts = sessions.slice().reverse().map((s) => '<option value="' + esc(s.id) + '"' + (s.id === sid ? ' selected' : '') + '>' + esc(shortDate(s.date)) + ' — ' + esc(s.groupName) + '</option>').join('');
    const marks = {};
    students.forEach((s) => { marks[s.id] = s.mark || 'present'; });
    const body = '<div class="card-pad" style="border-bottom:1px solid var(--line-2)"><div class="row-between" style="flex-wrap:wrap;gap:10px">' +
      '<div><h2 style="font-size:17px">' + esc(session.groupName) + '</h2><p class="muted small">' + esc(fmtDay(session.date)) + ' · ' + esc(session.start) + '–' + esc(session.end) + ' · ' + esc(session.topic || '') + '</p></div>' +
      '<div class="row" style="gap:8px"><span class="chip chip-ok">حاضر ' + summary.present + '</span><span class="chip chip-warn">متأخر ' + summary.late + '</span><span class="chip chip-danger">غايب ' + summary.absent + '</span></div></div></div>' +
      '<div class="list" id="att-list">' + students.map((s) =>
        '<div class="list-item">' + avatar(s) + '<div class="grow"><div class="nm">' + esc(s.name) + '</div><div class="cell-sub">' + (s.mark ? 'متسجل: ' + ({ present: 'حاضر', absent: 'غايب', late: 'متأخر', excused: 'بعذر' }[s.mark] || '') : 'لسه متسجلش') + '</div></div>' +
        (editable ? '<div class="seg" data-student="' + esc(s.id) + '">' +
          ['present', 'late', 'absent', 'excused'].map((st) => '<button type="button" data-mark="' + st + '" class="st-' + st + '" aria-pressed="' + (marks[s.id] === st) + '">' + ({ present: 'حاضر', late: 'متأخر', absent: 'غايب', excused: 'بعذر' }[st]) + '</button>').join('') + '</div>'
          : '<span class="chip ' + (s.mark === 'absent' ? 'chip-danger' : s.mark === 'late' ? 'chip-warn' : 'chip-ok') + '">' + ({ present: 'حاضر', absent: 'غايب', late: 'متأخر', excused: 'بعذر' }[s.mark] || '—') + '</span>') +
        '</div>').join('') + '</div>' +
      (editable ? '<div class="card-pad row-between"><span class="muted small">الحضور بيتسجل على السيرفر، والغياب بيبعت إشعار لولي الأمر.</span><button class="btn btn-primary" id="save-att">حفظ الحضور</button></div>' : '<div class="card-pad"><div class="notice info">الشاشة دي للعرض بس لحسابك — تسجيل الحضور صلاحية المدرس والمساعد.</div></div>');
    const html = header('الحضور', 'اختار الحصة وسجّل', '<select id="session-pick" class="btn" style="padding-inline:12px">' + opts + '</select>') +
      '<section class="card">' + body + '</section>';
    setTimeout(() => {
      const pick = document.getElementById('session-pick');
      if (pick) pick.onchange = () => { location.hash = '#/attendance/' + pick.value; };
      const root = document.getElementById('view');
      root.querySelectorAll('.seg [data-mark]').forEach((b) => {
        b.onclick = () => {
          const seg = b.parentElement;
          seg.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', 'false'));
          b.setAttribute('aria-pressed', 'true');
          marks[seg.dataset.student] = b.dataset.mark;
        };
      });
      const save = document.getElementById('save-att');
      if (save) save.onclick = () => {
        const r2 = api('POST', '/api/sessions/' + sid + '/attendance', { marks });
        if (r2.status === 200) { toast('اتسجل حضور ' + r2.data.count + ' طالب', 'ok'); renderView(); }
        else toast(r2.error.message, 'deny');
      };
    }, 0);
    return html;
  }

  /* ---------- students ---------- */
  function viewStudents() {
    const sts = api('GET', '/api/students').data;
    const canMoney = S.me.caps.money;
    const canPhone = S.me.user.role !== 'student' && S.me.user.role !== 'parent';
    return header('الطلاب', sts.length + ' طالب في مجموعاتك',
      '<a class="btn" href="#/finance">الفلوس</a>') +
      card('القايمة', '<div class="table-wrap"><table class="responsive"><thead><tr><th>الطالب</th><th>المجموعة</th>' +
        (canPhone ? '<th>الموبايل</th><th>ولي الأمر</th>' : '') + '<th>الحضور</th>' + (canMoney ? '<th>المستحق</th>' : '') + '<th></th></tr></thead><tbody>' +
        sts.map((s) => '<tr><td data-th="الطالب"><span class="nm">' + esc(s.name) + '</span><div class="cell-sub">' + esc(s.grade) + '</div></td>' +
          '<td data-th="المجموعة">' + esc(s.groupName) + '</td>' +
          (canPhone ? '<td data-th="الموبايل"><span class="num">' + esc(s.phone || '—') + '</span></td>' +
            '<td data-th="ولي الأمر">' + (s.parent ? esc(s.parent.name) + '<div class="cell-sub num">' + esc(s.parent.phone) + '</div>' : '<span class="muted">مفيش</span>') + '</td>' : '') +
          '<td data-th="الحضور">' + rateChip(s.attendance.rate) + '</td>' +
          (canMoney ? '<td data-th="المستحق"><span class="num">' + (s.balance ? money(s.balance) : '—') + '</span></td>' : '') +
          '<td>' + rowActions(s.id, s.name, s.parent ? s.parent.phone : s.phone) + '</td></tr>').join('') +
        '</tbody></table></div>');
  }

  function viewStudent() {
    const r = api('GET', '/api/students/' + S.params.id);
    if (r.status !== 200) return header('ملف الطالب', '') + '<div class="notice deny">' + esc(r.error.message) + '</div>';
    const d = r.data, s = d.student;
    const canMoney = S.me.caps.money;
    return header(s.name, s.groupName + ' · ' + s.grade, '<a class="btn" href="#/students">رجوع</a>') +
      '<div class="grid g-4">' +
      '<div class="card kpi"><span class="k-label">الحضور</span><span class="k-val num">' + (d.attendance.rate === null ? '—' : d.attendance.rate + '٪') + '</span><span class="k-foot">' + d.attendance.present + ' من ' + d.attendance.total + '</span></div>' +
      (canMoney ? '<div class="card kpi accent"><span class="k-label">المستحق عليه</span><span class="k-val num">' + money(s.balance) + '</span><span class="k-foot">شهر ' + esc((d.fees[0] || {}).month || '') + '</span></div>' : '') +
      '<div class="card kpi"><span class="k-label">الاشتراك</span><span class="k-val" style="font-size:18px">' + (d.subscription.active ? '<span class="chip chip-ok">مفعّل</span>' : '<span class="chip chip-danger">مقفول</span>') + '</span><span class="k-foot">' + esc(d.subscription.month) + '</span></div>' +
      '<div class="card kpi"><span class="k-label">الموبايل</span><span class="k-val" style="font-size:15px">' + esc(s.phone || '—') + '</span><span class="k-foot">' + (s.parent ? 'ولي الأمر: ' + esc(s.parent.phone) : 'مفيش ولي أمر مسجل') + '</span></div>' +
      '</div>' +
      '<div class="grid g-2" style="margin-top:14px">' +
      card('الواجبات', '<div class="list">' + d.homework.map((h) =>
        '<div class="list-item"><div class="grow"><div class="nm">' + esc(h.title) + '</div><div class="cell-sub">آخر ميعاد ' + esc(fmtDay(h.due)) + '</div></div>' + statusChip(h.status) + (h.score !== null ? '<strong class="num">' + h.score + '/' + h.total + '</strong>' : '') + '</div>').join('') + '</div>') +
      card('الامتحانات', d.exams.length ? '<div class="list">' + d.exams.map((e) =>
        '<div class="list-item"><div class="grow"><div class="nm">' + esc(e.title) + '</div><div class="cell-sub">' + esc(fmtDay(e.date)) + '</div></div><strong class="num">' + (e.score === null ? '—' : e.score + '/' + e.total) + '</strong></div>').join('') + '</div>' : empty('مفيش امتحانات منشورة.')) +
      '</div>' +
      (canMoney ? '<div style="margin-top:14px">' + card('الفلوس', '<div class="table-wrap"><table class="responsive"><thead><tr><th>الشهر</th><th>الاشتراك</th><th>مدفوع</th><th>الباقي</th></tr></thead><tbody>' +
        d.fees.map((f) => '<tr><td data-th="الشهر">' + esc(f.month) + '</td><td data-th="الاشتراك">' + money(f.amount) + '</td><td data-th="مدفوع">' + money(f.paid) + '</td><td data-th="الباقي"><strong>' + money(f.remaining) + '</strong></td></tr>').join('') +
        '</tbody></table></div><div class="card-pad"><p class="section-title">آخر الدفعات</p>' + (d.payments.length ? d.payments.slice(0, 4).map((p) => '<div class="row-between" style="padding:6px 0;border-bottom:1px solid var(--line-2)"><span>' + esc(fmtDay(p.date)) + ' · ' + esc(p.method) + '</span><strong class="num">' + money(p.amount) + '</strong></div>').join('') : '<span class="muted small">مفيش</span>') + '</div>') + '</div>' : '');
  }

  /* ---------- finance ---------- */
  function viewFinance() {
    const role = S.me.user.role;
    if (role === 'student' || role === 'parent') {
      const rows = api('GET', '/api/my-fees').data;
      return header(role === 'parent' ? 'فلوس ' + rows[0].name.split(' ')[0] : 'فلوسي', 'اشتراك الشهر والدفعات',
        '<a class="btn" href="#/notifications">الإشعارات</a>') +
        rows.map((r) => '<div class="grid g-2-1" style="margin-bottom:14px">' +
          card('اشتراك ' + esc(r.groupName), '<div class="card-pad">' + r.fees.map((f) =>
            '<div class="row-between" style="padding:10px 0;border-bottom:1px solid var(--line-2)"><div><div class="nm">شهر ' + esc(f.month) + '</div><div class="cell-sub">مستحق ' + esc(f.dueDate) + '</div></div>' +
            '<div style="text-align:end"><div class="num" style="font-weight:600">' + money(f.remaining) + '</div><div class="cell-sub">من ' + money(f.amount) + '</div></div></div>').join('') +
            '<div class="notice info" style="margin-top:12px">الدفع كاش في السنتر أو فودافون كاش — المنصة بتسجّل اللي المدرس بيدخله، مفيش دفع أونلاين.</div></div>') +
          card('آخر الدفعات', r.history.length ? '<div class="list">' + r.history.map((p) =>
            '<div class="list-item"><div class="grow"><div class="nm">' + money(p.amount) + '</div><div class="cell-sub">' + esc(fmtDay(p.date)) + ' · ' + esc(p.method) + '</div></div><span class="chip chip-ok">اتسجلت</span></div>').join('') + '</div>' : empty('مفيش دفعات مسجلة.')) +
          '</div>').join('');
    }
    const month = S.params.month || '';
    const r = api('GET', '/api/finance' + (month ? '?month=' + month : ''));
    const d = r.data;
    const months = [];
    const nowD = new Date();
    for (let i = 0; i < 3; i++) { const x = new Date(nowD.getFullYear(), nowD.getMonth() - i, 1); months.push(x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0')); }
    const html = header('الفلوس', 'اشتراكات شهر ' + d.month + ' — ' + d.totals.paidCount + ' من ' + d.totals.count + ' دفعوا كامل',
      '<select id="month-pick" class="btn" style="padding-inline:12px">' + months.map((m) => '<option value="' + m + '"' + (m === d.month ? ' selected' : '') + '>' + m + '</option>').join('') + '</select>') +
      '<div class="grid g-4">' +
      '<div class="card kpi"><span class="k-label">إجمالي الشهر</span><span class="k-val num">' + money(d.totals.due) + '</span><span class="k-foot">' + d.totals.count + ' طالب</span></div>' +
      '<div class="card kpi accent"><span class="k-label">اتحصّل</span><span class="k-val num">' + money(d.totals.paid) + '</span><span class="k-foot">' + Math.round((d.totals.paid / Math.max(1, d.totals.due)) * 100) + '٪ من الشهر</span></div>' +
      '<div class="card kpi"><span class="k-label">لسه مستحق</span><span class="k-val num">' + money(d.totals.remaining) + '</span><span class="k-foot">' + (d.totals.count - d.totals.paidCount) + ' طالب</span></div>' +
      '<div class="card kpi"><span class="k-label">متوسط الاشتراك</span><span class="k-val num">' + money(Math.round(d.totals.due / Math.max(1, d.totals.count))) + '</span><span class="k-foot">للطالب</span></div>' +
      '</div>' +
      '<div style="margin-top:14px">' + card('التحصيل', '<div class="table-wrap"><table class="responsive"><thead><tr><th>الطالب</th><th>المجموعة</th><th>الاشتراك</th><th>مدفوع</th><th>الباقي</th><th>الحالة</th><th></th></tr></thead><tbody>' +
        d.rows.map((row) => '<tr><td data-th="الطالب"><span class="nm">' + esc(row.name) + '</span></td><td data-th="المجموعة">' + esc(row.groupName) + '</td>' +
          '<td data-th="الاشتراك" class="num">' + money(row.amount) + '</td><td data-th="مدفوع" class="num">' + money(row.paid) + '</td>' +
          '<td data-th="الباقي" class="num"><strong>' + money(row.remaining) + '</strong></td><td data-th="الحالة">' + statusChip(row.status) + '</td>' +
          '<td><div class="row" style="gap:6px;justify-content:flex-end">' +
          (row.remaining > 0 ? '<button class="btn btn-sm btn-primary" data-pay="' + esc(row.studentId) + '" data-name="' + esc(row.name) + '" data-remaining="' + row.remaining + '">تسجيل دفعة</button>' : '') +
          (row.parentPhone ? '<a class="btn btn-sm" target="_blank" rel="noopener" href="https://wa.me/2' + esc(row.parentPhone.replace(/\D/g, '').replace(/^0/, '')) + '?text=' + encodeURIComponent('السلام عليكم، تذكير بخصوص اشتراك ' + row.name + ' — المتبقي ' + row.remaining + ' ج.م. شكرًا، سنتر المدى.') + '">تذكير واتساب</a>' : '') +
          '</div></td></tr>').join('') + '</tbody></table></div>') + '</div>';
    setTimeout(() => {
      const pick = document.getElementById('month-pick');
      if (pick) pick.onchange = () => { location.hash = '#/finance/' + pick.value; };
      document.querySelectorAll('[data-pay]').forEach((b) => {
        b.onclick = () => payModal(b.dataset.pay, b.dataset.name, Number(b.dataset.remaining));
      });
    }, 0);
    return html;
  }

  function payModal(studentId, name, remaining) {
    modal({
      title: 'تسجيل دفعة — ' + name,
      body: '<div class="field"><label>المبلغ (ج.م)</label><input id="pay-amount" type="number" min="1" value="' + remaining + '"></div>' +
        '<div class="field"><label>طريقة الدفع</label><select id="pay-method"><option>كاش</option><option>فودافون كاش</option><option>إنستاباي</option><option>تحويل بنكي</option></select></div>' +
        '<div class="field"><label>ملاحظة (اختياري)</label><input id="pay-note" placeholder="مثال: دفعة أولى"></div>' +
        '<div class="notice info">المبلغ بيتسجل على السيرفر، وبيوصل إشعار لولي الأمر لو مسجل.</div>',
      footer: '<button class="btn" data-close>إلغاء</button><button class="btn btn-primary" id="pay-save">تسجيل</button>',
      onMount(root, close) {
        root.querySelector('#pay-save').onclick = () => {
          const r = api('POST', '/api/payments', { studentId, amount: Number(root.querySelector('#pay-amount').value), method: root.querySelector('#pay-method').value, note: root.querySelector('#pay-note').value });
          if (r.status === 200) { close(); toast('اتسجلت الدفعة — الباقي ' + money(r.data.remaining), 'ok'); renderView(); }
          else toast(r.error.message, 'deny');
        };
        root.querySelectorAll('[data-close]').forEach((b) => { b.onclick = close; });
      }
    });
  }

  /* ---------- homework ---------- */
  function viewHomework() {
    const hws = api('GET', '/api/homework').data;
    const canAdd = S.me.caps.addHomework;
    const html = header('الواجبات', hws.length + ' واجبات', canAdd ? '<button class="btn btn-primary" id="add-hw">+ واجب جديد</button>' : '') +
      '<div class="grid g-3">' + hws.map((h) => {
        const total = h.counts.all || 1;
        const pct = Math.round((h.counts.submitted / total) * 100);
        const mineStatus = h.mine[0] ? h.mine[0].status : null;
        return '<section class="card card-pad" style="display:flex;flex-direction:column;gap:10px">' +
          '<div class="row-between"><span class="chip">' + esc(h.groupName) + '</span>' + (mineStatus ? statusChip(mineStatus) : '<span class="chip chip-muted">' + esc(fmtDay(h.due)) + '</span>') + '</div>' +
          '<h2 style="font-size:16px">' + esc(h.title) + '</h2>' +
          '<p class="muted small">آخر ميعاد ' + esc(fmtDay(h.due)) + ' · الدرجة من ' + h.total + '</p>' +
          (canAdd ? '<div>' + bar(pct) + '<p class="cell-sub" style="margin-top:5px">' + h.counts.submitted + ' سلّموا · ' + h.counts.graded + ' اتصححوا</p></div>' : '') +
          '<a class="btn btn-sm" href="#/homework/' + esc(h.id) + '">' + (canAdd ? 'التسليمات' : 'التفاصيل') + '</a></section>';
      }).join('') + '</div>';
    setTimeout(() => {
      const b = document.getElementById('add-hw');
      if (b) b.onclick = () => addHomeworkModal();
    }, 0);
    return html;
  }

  function addHomeworkModal() {
    const gs = api('GET', '/api/groups').data;
    modal({
      title: 'واجب جديد',
      body: '<div class="field"><label>المجموعة</label><select id="hw-group">' + gs.map((g) => '<option value="' + esc(g.id) + '">' + esc(g.name) + '</option>').join('') + '</select></div>' +
        '<div class="field"><label>عنوان الواجب</label><input id="hw-title" placeholder="مثال: واجب قوانين نيوتن"></div>' +
        '<div class="field"><label>التفاصيل</label><textarea id="hw-brief" placeholder="اكتب المطلوب من الطالب"></textarea></div>' +
        '<div class="row" style="gap:10px"><div class="field" style="flex:1"><label>آخر ميعاد</label><input id="hw-due" type="date" value="' + isoOf(addDays(new Date(), 3)) + '"></div>' +
        '<div class="field" style="width:110px"><label>الدرجة من</label><input id="hw-total" type="number" value="10"></div></div>' +
        '<div class="notice info">الواجب بيتبعت إشعار لكل طالب في المجموعة ولولي أمره.</div>',
      footer: '<button class="btn" data-close>إلغاء</button><button class="btn btn-primary" id="hw-save">إضافة الواجب</button>',
      onMount(root, close) {
        root.querySelector('#hw-save').onclick = () => {
          const r = api('POST', '/api/homework', { groupId: root.querySelector('#hw-group').value, title: root.querySelector('#hw-title').value, brief: root.querySelector('#hw-brief').value, due: root.querySelector('#hw-due').value, total: Number(root.querySelector('#hw-total').value) });
          if (r.status === 200) { close(); toast('الواجب اتضاف والإشعارات اتبعتت', 'ok'); go('homework'); renderView(); }
          else toast(r.error.message, 'deny');
        };
        root.querySelectorAll('[data-close]').forEach((b) => { b.onclick = close; });
      }
    });
  }

  function viewHomeworkDetail() {
    const r = api('GET', '/api/homework/' + S.params.id);
    if (r.status !== 200) return header('الواجب', '') + '<div class="notice deny">' + esc(r.error.message) + '</div>';
    const d = r.data, h = d.homework;
    const rows = d.rows.map((row) => {
      const grade = d.canGrade && row.status === 'submitted';
      return '<tr><td data-th="الطالب"><span class="nm">' + esc(row.name) + '</span></td>' +
        '<td data-th="الحالة">' + statusChip(row.status) + '</td>' +
        '<td data-th="الملف">' + (row.file ? '<span class="num small">' + esc(row.file) + ' · ' + row.size + ' ك.ب</span>' : '<span class="muted">—</span>') + '</td>' +
        '<td data-th="الدرجة">' + (row.score !== null && row.score !== undefined ? '<strong class="num">' + row.score + '/' + h.total + '</strong>' : (grade ? '<input class="num" data-score="' + esc(row.studentId) + '" type="number" min="0" max="' + h.total + '" placeholder="0" style="width:70px;border:1px solid var(--line);border-radius:8px;padding:4px 6px">' : '—')) + '</td>' +
        (d.canGrade ? '<td>' + (grade ? '<button class="btn btn-sm btn-primary" data-grade="' + esc(row.studentId) + '">تصحيح</button>' : '') + '</td>' : '') + '</tr>';
    }).join('');
    const upload = d.canUpload ? '<div class="card-pad" style="border-top:1px solid var(--line-2)">' +
      '<div class="row-between" style="flex-wrap:wrap;gap:10px"><div><p class="section-title">ارفع حلّك</p><p class="muted small">صوّر الحل أو ارفع PDF. في النسخة التجريبية بيتسجل اسم الملف وحجمه بس.</p></div>' +
      '<div class="row" style="gap:8px"><input type="file" id="hw-file" style="font-size:12px"><button class="btn btn-primary" id="hw-upload">رفع الحل</button></div></div></div>' : '';
    const html = header(h.title, h.groupName + ' · آخر ميعاد ' + fmtDay(h.due) + ' · الدرجة من ' + h.total, '<a class="btn" href="#/homework">رجوع</a>') +
      '<div class="grid g-2-1"><section class="card"><div class="card-pad"><p class="section-title">تفاصيل الواجب</p><p>' + esc(h.brief || '—') + '</p></div>' +
      '<div class="table-wrap"><table class="responsive"><thead><tr><th>الطالب</th><th>الحالة</th><th>الملف</th><th>الدرجة</th>' + (d.canGrade ? '<th></th>' : '') + '</tr></thead><tbody>' + rows + '</tbody></table></div>' + upload + '</section>' +
      '<div>' + card('ملخص', '<div class="card-pad">' +
        '<div class="row-between" style="padding:6px 0"><span>سلّموا</span><strong class="num">' + d.rows.filter((x) => x.status !== 'pending').length + ' من ' + d.rows.length + '</strong></div>' +
        '<div class="row-between" style="padding:6px 0"><span>اتصححوا</span><strong class="num">' + d.rows.filter((x) => x.status === 'graded').length + '</strong></div>' +
        '<div class="row-between" style="padding:6px 0"><span>لسه مرفعوش</span><strong class="num">' + d.rows.filter((x) => x.status === 'pending').length + '</strong></div>' +
        '<div class="notice info" style="margin-top:10px">التصحيح صلاحية المدرس المسؤول. المساعد بيشوف التسليمات بس.</div></div>') + '</div></div>';
    setTimeout(() => {
      document.querySelectorAll('[data-grade]').forEach((b) => {
        b.onclick = () => {
          const sid = b.dataset.grade;
          const input = document.querySelector('[data-score="' + sid + '"]');
          const r2 = api('POST', '/api/homework/' + h.id + '/grade', { studentId: sid, score: Number(input.value) });
          if (r2.status === 200) { toast('اتصحح — الدرجة اتسجلت', 'ok'); renderView(); } else toast(r2.error.message, 'deny');
        };
      });
      const up = document.getElementById('hw-upload');
      if (up) up.onclick = () => {
        const f = document.getElementById('hw-file').files[0];
        if (!f) return toast('اختار ملف الأول', 'deny');
        const r2 = api('POST', '/api/homework/' + h.id + '/submit', { file: f.name, size: Math.max(1, Math.round(f.size / 1024)) });
        if (r2.status === 200) { toast('الحل اترفع — المدرس هيتصفحه', 'ok'); renderView(); } else toast(r2.error.message, 'deny');
      };
    }, 0);
    return html;
  }

  /* ---------- lessons ---------- */
  function viewLessons() {
    const rows = api('GET', '/api/lessons').data;
    const isStudent = S.me.user.role === 'student';
    const locked = rows.filter((l) => l.locked).length;
    let redeem = '';
    if (isStudent) {
      const mine = api('GET', '/api/codes/mine');
      const c = (mine.data || []).find((x) => x.isCurrent) || (mine.data || [])[0];
      redeem = '<div style="margin-bottom:14px">' + card('اشتراك الشهر', '<div class="card-pad"><div class="row-between" style="flex-wrap:wrap;gap:12px">' +
        '<div><p class="section-title">فعّل كود الشهر عشان تفتح الدروس المسجلة</p>' +
        (c ? '<p class="muted small">الكود اللي السنتر سلّمه لك: <strong class="num" dir="ltr" style="letter-spacing:.05em">' + esc(c.code) + '</strong>' + (c.used ? ' — <span class="chip chip-ok">مستخدم</span>' : '') + '</p>' : '<p class="muted small">مفيش كود متسجل ليك الشهر ده — كلم السنتر.</p>') +
        '</div><div class="row" style="gap:8px"><input id="code-in" placeholder="MNH-XXXX-XXXX" dir="ltr" style="border:1px solid var(--line);border-radius:10px;padding:9px 11px;width:190px" value="' + esc(c && !c.used ? c.code : '') + '">' +
        '<button class="btn btn-primary" id="code-go">تفعيل</button></div></div></div>') + '</div>';
    }
    const html = header('الدروس المسجلة', locked ? locked + ' دروس مقفولة لحد ما الاشتراك يتفعّل' : 'كل الدروس مفتوحة',
      S.me.caps.addLesson ? '<button class="btn btn-primary" id="add-lesson">+ درس</button>' : '') +
      redeem +
      '<div class="grid g-3">' + rows.map((l) =>
        '<section class="card card-pad" style="display:flex;flex-direction:column;gap:8px">' +
        '<div class="row-between"><span class="chip">' + esc(l.groupName) + '</span><span class="chip chip-muted">' + l.minutes + ' دقيقة</span></div>' +
        '<h2 style="font-size:15.5px">' + esc(l.title) + '</h2>' +
        '<p class="muted small">' + (l.locked ? 'محتوى الدرس مقفول — اشتراك الشهر مش مفعّل.' : esc(l.summary || '')) + '</p>' +
        (l.locked ? '<span class="chip chip-danger">مقفول 🔒</span>' : '<button class="btn btn-sm" data-play="' + esc(l.id) + '">▶ تشغيل الدرس</button>') +
        '<p class="cell-sub">' + esc(fmtDay(l.addedAt)) + '</p></section>').join('') + '</div>';
    setTimeout(() => {
      document.querySelectorAll('[data-play]').forEach((b) => {
        b.onclick = () => modal({
          title: 'مشغّل الدرس (نسخة تجريبية)',
          body: '<div style="background:#15211c;border-radius:12px;aspect-ratio:16/9;display:grid;place-items:center;color:#cfe3d9"><div style="text-align:center"><div style="font-size:34px">▶</div><p class="small">الفيديو مش مرفوع في النسخة التجريبية — الشكل والصلاحيات بس.</p></div></div>',
          footer: '<button class="btn" data-close>إغلاق</button>'
        });
      });
      const go2 = document.getElementById('code-go');
      if (go2) go2.onclick = () => {
        const r = api('POST', '/api/codes/redeem', { code: document.getElementById('code-in').value });
        if (r.status === 200) { toast('الاشتراك اتفعّل — الدروس اتفتحت', 'ok'); renderView(); } else toast(r.error.message, 'deny');
      };
      const add = document.getElementById('add-lesson');
      if (add) add.onclick = () => toast('إضافة فيديو حقيقي محتاجة رفع على سيرفر فيديو — مش في النسخة دي.', '');
    }, 0);
    return html;
  }

  /* ---------- exams ---------- */
  function viewExams() {
    const rows = api('GET', '/api/exams').data;
    const html = header('الامتحانات والدرجات', 'النتايج بتظهر للطالب وولي الأمر بعد النشر') +
      '<div class="grid g-2">' + rows.map((e) =>
        '<section class="card"><div class="card-head"><div><h2 style="font-size:15.5px">' + esc(e.title) + '</h2><p class="cell-sub">' + esc(e.groupName) + ' · ' + esc(fmtDay(e.date)) + ' · من ' + e.total + '</p></div>' +
        (e.published ? '<span class="chip chip-ok">منشور</span>' : '<span class="chip chip-warn">لسه</span>') + '</div>' +
        '<div class="table-wrap"><table class="responsive"><thead><tr><th>الطالب</th><th>الدرجة</th>' + (e.canEnter ? '<th></th>' : '') + '</tr></thead><tbody>' +
        (e.canEnter ? e.rows : e.results).slice(0, 12).map((r) => '<tr><td data-th="الطالب"><span class="nm">' + esc(r.name) + '</span></td>' +
          '<td data-th="الدرجة">' + (r.score !== null && r.score !== undefined ? '<strong class="num">' + r.score + '</strong> / ' + e.total : '<input data-ex="' + esc(e.id) + '" data-st="' + esc(r.studentId) + '" type="number" min="0" max="' + e.total + '" style="width:70px;border:1px solid var(--line);border-radius:8px;padding:4px 6px">') + '</td>' +
          (e.canEnter ? '<td><button class="btn btn-sm" data-exsave="' + esc(e.id) + '" data-st="' + esc(r.studentId) + '">حفظ</button></td>' : '') + '</tr>').join('') +
        '</tbody></table></div></section>').join('') + '</div>';
    setTimeout(() => {
      document.querySelectorAll('[data-exsave]').forEach((b) => {
        b.onclick = () => {
          const input = document.querySelector('[data-ex="' + b.dataset.exsave + '"][data-st="' + b.dataset.st + '"]');
          if (!input || input.value === '') return toast('اكتب الدرجة الأول', 'deny');
          const r = api('POST', '/api/exams/' + b.dataset.exsave + '/results', { studentId: b.dataset.st, score: Number(input.value) });
          if (r.status === 200) { toast('الدرجة اتسجلت', 'ok'); renderView(); } else toast(r.error.message, 'deny');
        };
      });
    }, 0);
    return html;
  }

  /* ---------- materials ---------- */
  function viewMaterials() {
    const rows = api('GET', '/api/materials').data;
    const can = S.me.caps.addMaterial;
    const html = header('الملفات والمذكرات', rows.length + ' ملف', can ? '<button class="btn btn-primary" id="add-mat">+ ملف</button>' : '') +
      card('الملفات', '<div class="list">' + rows.map((m) =>
        '<div class="list-item"><div class="avatar-sq">' + (m.type === 'PDF' ? 'PDF' : 'IMG') + '</div><div class="grow"><div class="nm">' + esc(m.title) + '</div>' +
        '<div class="cell-sub">' + esc(m.groupName) + ' · ' + esc(m.size) + ' · ' + esc(fmtDay(m.addedAt)) + '</div></div>' +
        '<button class="btn btn-sm" data-dl="' + esc(m.id) + '">تحميل</button></div>').join('') + '</div>');
    setTimeout(() => {
      document.querySelectorAll('[data-dl]').forEach((b) => { b.onclick = () => toast('التحميل شغّال في النسخة الكاملة — هنا بيبان الشكل بس.', ''); });
      const add = document.getElementById('add-mat');
      if (add) add.onclick = () => {
        const gs = api('GET', '/api/groups').data;
        modal({
          title: 'إضافة ملف',
          body: '<div class="field"><label>المجموعة</label><select id="mat-group">' + gs.map((g) => '<option value="' + esc(g.id) + '">' + esc(g.name) + '</option>').join('') + '</select></div>' +
            '<div class="field"><label>اسم الملف</label><input id="mat-title" placeholder="مثال: مذكرة الفصل الرابع"></div>' +
            '<div class="field"><label>النوع</label><select id="mat-type"><option>PDF</option><option>صورة</option><option>رابط</option></select></div>',
          footer: '<button class="btn" data-close>إلغاء</button><button class="btn btn-primary" id="mat-save">إضافة</button>',
          onMount(root, close) {
            root.querySelector('#mat-save').onclick = () => {
              const r = api('POST', '/api/materials', { groupId: root.querySelector('#mat-group').value, title: root.querySelector('#mat-title').value, type: root.querySelector('#mat-type').value });
              if (r.status === 200) { close(); toast('الملف اتضاف', 'ok'); renderView(); } else toast(r.error.message, 'deny');
            };
            root.querySelectorAll('[data-close]').forEach((b) => { b.onclick = close; });
          }
        });
      };
    }, 0);
    return html;
  }

  /* ---------- messages ---------- */
  function viewMessages() {
    const gs = api('GET', '/api/groups').data;
    const gid = S.params.id || (gs[0] || {}).id;
    const rows = api('GET', '/api/messages' + (gid ? '?groupId=' + gid : '')).data;
    const can = S.me.caps.message;
    const html = header('الرسائل', 'رسايل المجموعة — بتوصل إشعار لكل طالب وولي أمر',
      gs.length > 1 ? '<select id="msg-group" class="btn" style="padding-inline:12px">' + gs.map((g) => '<option value="' + esc(g.id) + '"' + (g.id === gid ? ' selected' : '') + '>' + esc(g.name) + '</option>').join('') + '</select>' : '') +
      (can ? card('رسالة جديدة', '<div class="card-pad"><div class="field"><textarea id="msg-body" placeholder="اكتب رسالة لكل المجموعة..."></textarea></div>' +
        '<div class="row-between" style="margin-top:10px"><select id="msg-aud" class="btn" style="padding-inline:12px"><option value="all">للطلبة وأولياء الأمور</option><option value="parents">لأولياء الأمور بس</option></select>' +
        '<button class="btn btn-primary" id="msg-send">إرسال</button></div></div>') : '') +
      card('الرسايل', rows.length ? '<div class="list">' + rows.map((m) =>
        '<div class="list-item" style="align-items:flex-start"><div class="avatar-sq">' + esc(initials(m.from.name)) + '</div><div class="grow"><div class="nm">' + esc(m.from.name) + ' <span class="chip chip-muted" style="margin-inline-start:6px">' + (m.audience === 'parents' ? 'لأولياء الأمور' : 'للمجموعة') + '</span></div>' +
        '<p style="margin-top:4px">' + esc(m.body) + '</p><div class="cell-sub">' + esc(m.groupName) + ' · ' + esc(m.at.replace('T', ' ')) + '</div></div></div>').join('') + '</div>' : empty('مفيش رسائل لسه.'));
    setTimeout(() => {
      const pick = document.getElementById('msg-group');
      if (pick) pick.onchange = () => { location.hash = '#/messages/' + pick.value; };
      const send = document.getElementById('msg-send');
      if (send) send.onclick = () => {
        const r = api('POST', '/api/messages', { groupId: gid, body: document.getElementById('msg-body').value, audience: document.getElementById('msg-aud').value });
        if (r.status === 200) { toast('الرسالة اتبعتت', 'ok'); renderView(); } else toast(r.error.message, 'deny');
      };
    }, 0);
    return html;
  }

  /* ---------- notifications ---------- */
  function viewNotifications() {
    const d = api('GET', '/api/notifications').data;
    const icons = { homework: 'book', submission: 'file', grade: 'exam', payment: 'wallet', fees: 'wallet', attendance: 'check', message: 'chat', material: 'file', lesson: 'play', session: 'cal' };
    const html = header('الإشعارات', d.unread ? d.unread + ' غير مقروء' : 'كله مقروء',
      d.unread ? '<button class="btn" id="read-all">علّم الكل كمقروء</button>' : '') +
      card('كل الإشعارات', d.rows.length ? '<div class="list">' + d.rows.map((n) =>
        '<a class="list-item" href="' + esc(n.href || '#/dashboard') + '" style="text-decoration:none;color:inherit">' +
        '<div class="avatar-sq">' + icon(icons[n.kind] || 'bell') + '</div>' +
        '<div class="grow"><div class="nm">' + esc(n.title) + (n.read ? '' : ' <span class="chip chip-ok" style="margin-inline-start:6px">جديد</span>') + '</div>' +
        '<div class="cell-sub">' + esc(n.body) + '</div><div class="cell-sub">' + esc(new Date(n.at).toLocaleString('ar-EG-u-nu-latn', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })) + '</div></div></a>').join('') + '</div>' : empty('مفيش إشعارات.'));
    setTimeout(() => {
      const b = document.getElementById('read-all');
      if (b) b.onclick = () => { api('POST', '/api/notifications/read', {}); toast('اتعلّمت كلها مقروءة', 'ok'); render(); };
    }, 0);
    return html;
  }

  /* ---------- codes ---------- */
  function viewCodes() {
    const rows = api('GET', '/api/codes').data;
    return header('أكواد الاشتراك', 'كل كود بيفتح الدروس المسجلة لطالب واحد شهر واحد') +
      card('الأكواد', '<div class="table-wrap"><table class="responsive"><thead><tr><th>الكود</th><th>الطالب</th><th>المجموعة</th><th>الشهر</th><th>الحالة</th></tr></thead><tbody>' +
        rows.map((c) => '<tr><td data-th="الكود"><span class="num" dir="ltr" style="letter-spacing:.04em">' + esc(c.code) + '</span></td><td data-th="الطالب">' + esc(c.studentName) + '</td><td data-th="المجموعة">' + esc(c.groupName) + '</td><td data-th="الشهر">' + esc(c.month) + '</td>' +
          '<td data-th="الحالة">' + (c.used ? '<span class="chip chip-ok">اتفعّل ' + esc(c.usedAt || '') + '</span>' : '<span class="chip chip-warn">لسه</span>') + '</td></tr>').join('') +
        '</tbody></table></div>');
  }

  /* ---------- permissions ---------- */
  function viewPermissions() {
    const d = api('GET', '/api/permissions').data;
    const cell = (v) => v === true ? '<span class="yes">✓</span>' : v === false ? '<span class="no">—</span>' : '<span class="tiny muted">' + esc(v) + '</span>';
    const html = header('الصلاحيات', 'كل دور بيشوف اللي يخصه بس — والطلب بيترفض على السيرفر لو مش من حقه') +
      '<div class="grid g-2-1">' +
      card('مين يقدر يعمل إيه', '<div class="table-wrap"><table class="matrix responsive"><thead><tr><th>الصلاحية</th><th>مدرس</th><th>مساعد</th><th>طالب</th><th>ولي أمر</th><th>إدارة</th></tr></thead><tbody>' +
        d.matrix.map((m) => '<tr><td data-th="الصلاحية">' + esc(m.cap) + '</td><td data-th="مدرس">' + cell(m.teacher) + '</td><td data-th="مساعد">' + cell(m.assistant) + '</td><td data-th="طالب">' + cell(m.student) + '</td><td data-th="ولي أمر">' + cell(m.parent) + '</td><td data-th="إدارة">' + cell(m.admin) + '</td></tr>').join('') +
        '</tbody></table></div>') +
      card('جرّب تطلب حاجة مش من حقك', '<div class="card-pad"><p class="muted small" style="margin-bottom:10px">دوس على أي طلب، والمنصة هتبعته فعليًا للسيرفر بحسابك الحالي وتوريك الرد.</p><div class="probe">' +
        d.probes.map((p) => '<div class="probe-row"><div><div class="nm small">' + esc(p.label) + '</div><div class="cell-sub" dir="ltr">' + esc(p.method + ' ' + p.path) + '</div></div><span class="res" data-res="' + esc(p.id) + '">—</span><button class="btn btn-sm" data-probe="' + esc(p.id) + '">جرّب</button></div>').join('') +
        '</div></div>') +
      '</div>';
    setTimeout(() => {
      const map = {};
      d.probes.forEach((p) => { map[p.id] = p; });
      document.querySelectorAll('[data-probe]').forEach((b) => {
        b.onclick = () => {
          const p = map[b.dataset.probe];
          const r = api(p.method, p.path, p.method === 'POST' ? (p.id === 'grade' ? { studentId: 'u-s2', score: 5 } : p.id === 'pay' ? { studentId: 'u-s2', amount: 10 } : p.id === 'addhw' ? { groupId: 'g-1', title: 'اختبار صلاحيات', due: isoOf(new Date()), total: 10 } : {}) : undefined);
          const out = document.querySelector('[data-res="' + p.id + '"]');
          out.className = 'res ' + (r.status === 200 ? 'ok' : 'deny');
          out.textContent = r.status === 200 ? '200 مسموح' : r.status + ' مرفوض';
        };
      });
    }, 0);
    return html;
  }

  /* ---------- boot ---------- */
  function boot() {
    M.api = M.createApi({ seed: M.buildSeed() });
    parseHash();
    let saved = null;
    try { saved = localStorage.getItem('minhaj.user'); } catch (e) {}
    if (saved && M.api.users().some((u) => u.id === saved)) { S.userId = saved; render(); }
    else renderLogin();

    const toggle = document.getElementById('log-toggle');
    const drawer = document.getElementById('log-drawer');
    toggle.onclick = () => {
      const open = drawer.hidden;
      drawer.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      paintLog();
    };
    document.getElementById('log-close').onclick = () => { drawer.hidden = true; toggle.setAttribute('aria-expanded', 'false'); };
    document.getElementById('log-clear').onclick = () => { S.log = []; paintLog(); };
    window.addEventListener('hashchange', () => { parseHash(); if (S.userId) render(); });
  }
  window.MUI = { boot };
})();
