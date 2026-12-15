/* مِنهاج — بيانات تجريبية لسنتر تعليمي (كل الأسماء والأرقام وهمية) */
(function (root) {
  'use strict';
  const M = (root.M = root.M || {});

  let seed = 20261215;
  function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
  function pick(arr) { return arr[Math.floor(rnd() * arr.length) % arr.length]; }

  function iso(d) {
    const p = (n) => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }
  function addDays(d, n) { const x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }
  function startOfDay(d) { const x = new Date(d.getTime()); x.setHours(0, 0, 0, 0); return x; }

  const CENTRE = {
    name: 'سنتر المدى',
    area: 'المعادي — القاهرة',
    phone: '02 2524 1180',
    address: '١٢ شارع ٧٧، المعادي الجديدة، القاهرة'
  };

  const ROLES = {
    teacher: 'مدرس', assistant: 'مساعد', student: 'طالب', parent: 'ولي أمر', admin: 'إدارة السنتر'
  };

  /* ---------------- الناس ---------------- */
  const teachers = [
    { id: 'u-t1', role: 'teacher', name: 'أ. محمود الشريف', short: 'م.ش', subject: 'فيزياء', phone: '0100 214 7735', color: '#1d6f5b', joined: '2023-09-01' },
    { id: 'u-t2', role: 'teacher', name: 'أ. كريم فتحي', short: 'ك.ف', subject: 'رياضيات', phone: '0122 908 4417', color: '#7a5c1e', joined: '2024-02-11' }
  ];
  const assistants = [
    { id: 'u-a1', role: 'assistant', name: 'سارة عبد الله', short: 'س.ع', phone: '0111 664 2093', color: '#2f5f8a', teacherId: 'u-t1' }
  ];
  const admins = [
    { id: 'u-adm', role: 'admin', name: 'أ. هالة منصور', short: 'ه.م', phone: '0128 337 5510', color: '#6b3f74' }
  ];

  const studentNames = [
    'يوسف إبراهيم', 'مريم عادل', 'أحمد سامي', 'جنى خالد', 'عمر مصطفى', 'سلمى حسام',
    'علي طارق', 'حبيبة وليد', 'مازن رامي', 'نور الدين شريف', 'رنا أشرف', 'كريم فؤاد',
    'حسين عمرو', 'ليلى سعيد', 'طه مجدي', 'ملك أيمن', 'زياد هشام', 'فاطمة رضا',
    'بلال سمير', 'أسماء نبيل', 'يحيى عادل',
    'مصطفى كامل', 'دينا رمضان', 'سيف الدين عمر', 'هاجر مصطفى', 'إياد شعبان', 'مروة فتحي', 'أنس جمال', 'نادين عمرو'
  ];
  const parentNames = ['إبراهيم سعد', 'عادل فؤاد', 'سامي عبد الحميد', 'خالد منير', 'مصطفى حسين', 'حسام الدين علي'];

  const groups = [
    { id: 'g-1', name: 'فيزياء — ثالثة ثانوي (أ)', grade: 'ثالثة ثانوي', teacherId: 'u-t1', assistantIds: ['u-a1'], room: 'قاعة ١', weekdays: [6, 2], start: '17:00', end: '19:00', fee: 450 },
    { id: 'g-2', name: 'فيزياء — ثانية ثانوي (ب)', grade: 'ثانية ثانوي', teacherId: 'u-t1', assistantIds: ['u-a1'], room: 'قاعة ٣', weekdays: [1, 4], start: '16:00', end: '18:00', fee: 400 },
    { id: 'g-3', name: 'رياضيات — ثالثة ثانوي', grade: 'ثالثة ثانوي', teacherId: 'u-t2', assistantIds: [], room: 'قاعة ٢', weekdays: [0, 3], start: '18:00', end: '20:00', fee: 500 }
  ];

  function phoneFor(i) {
    const pre = ['010', '011', '012', '015'][i % 4];
    const rest = String(10000000 + ((i * 613) % 89999999)).slice(0, 8);
    return pre + ' ' + rest.slice(0, 3) + ' ' + rest.slice(3);
  }

  const students = [];
  const parents = [];
  let si = 0;
  studentNames.forEach((name, i) => {
    const gid = i < 12 ? 'g-1' : i < 21 ? 'g-2' : 'g-3';
    const sid = 'u-s' + (i + 1);
    const hasParent = i % 3 === 0 || i === 0 || i === 1;
    let parentId = null;
    if (hasParent) {
      const pi = parents.length;
      parentId = 'u-p' + (pi + 1);
      parents.push({
        id: parentId, role: 'parent', name: parentNames[pi % parentNames.length],
        short: 'و.أ', phone: phoneFor(60 + pi), color: '#5a6b52',
        childIds: [sid], relation: 'الأب'
      });
    }
    students.push({
      id: sid, role: 'student', name, short: name.slice(0, 2), phone: phoneFor(i),
      color: ['#2f5f8a', '#6b3f74', '#7a5c1e', '#1d6f5b', '#8a4a2f'][i % 5],
      groupIds: [gid], parentId, grade: gid === 'g-2' ? 'ثانية ثانوي' : 'ثالثة ثانوي',
      enrolled: gid === 'g-1' ? '2026-09-05' : gid === 'g-2' ? '2026-09-12' : '2026-09-08'
    });
    si++;
  });

  const users = [].concat(teachers, assistants, admins, students, parents);
  const byId = {};
  users.forEach((u) => { byId[u.id] = u; });

  /* ---------------- الحصص والحضور ---------------- */
  const now = M.__now ? new Date(M.__now) : new Date();
  const today = startOfDay(now);
  const sessions = [];
  const attendance = {};
  let sesCounter = 1;
  const topicsByGroup = {
    'g-1': ['الحركة في خط مستقيم', 'قوانين نيوتن', 'الشغل والطاقة', 'التصادمات', 'الحركة الدورانية', 'الجاذبية', 'الموجات الصوتية', 'الضوء والعدسات'],
    'g-2': ['المتجهات', 'الحركة بعجلة ثابتة', 'قوة الاحتكاك', 'الزخم', 'الطاقة الميكانيكية', 'الضغط'],
    'g-3': ['النهايات', 'التفاضل', 'تطبيقات التفاضل', 'التكامل', 'المتتابعات', 'الهندسة الفراغية']
  };

  groups.forEach((g) => {
    const topics = topicsByGroup[g.id];
    let ti = 0;
    const slots = [];
    (g.weekdays || [g.weekday]).forEach((wd) => {
      for (let w = -4; w <= 2; w++) {
        const d = addDays(today, w * 7);
        const delta = (wd - d.getDay() + 7) % 7;
        slots.push(addDays(d, delta));
      }
    });
    slots.sort((a, b) => a - b).forEach((sdate) => {
      if (sdate < addDays(today, -28) || sdate > addDays(today, 21)) return;
      const id = 'ses-' + (sesCounter++);
      const isPast = sdate < today;
      const isToday = iso(sdate) === iso(today);
      sessions.push({
        id, groupId: g.id, date: iso(sdate), start: g.start, end: g.end, room: g.room,
        topic: topics[ti++ % topics.length],
        status: isPast ? 'done' : isToday ? 'today' : 'upcoming',
        note: ''
      });
      if (isPast || isToday) {
        const marks = {};
        g.id === 'g-3'
          ? students.filter((s) => s.groupIds[0] === g.id).forEach((s) => { marks[s.id] = 'present'; })
          : students.filter((s) => s.groupIds[0] === g.id).forEach((s, idx) => {
              const r = rnd();
              marks[s.id] = r > 0.12 ? 'present' : r > 0.06 ? 'late' : 'absent';
              if (idx === 3 && g.id === 'g-1' && rnd() < 0.45) marks[s.id] = 'absent';
              if (idx === 6 && g.id === 'g-1' && rnd() < 0.3) marks[s.id] = 'late';
            });
        attendance[id] = marks;
      }
    });
  });
  if (!sessions.some((s) => s.status === 'today')) {
    const g = groups[0];
    sessions.push({
      id: 'ses-today', groupId: g.id, date: iso(today), start: g.start, end: g.end, room: g.room,
      topic: topicsByGroup[g.id][2], status: 'today', note: 'حصة النهاردة'
    });
    const marks = {};
    students.filter((s) => s.groupIds[0] === g.id).forEach((s) => { marks[s.id] = 'present'; });
    attendance['ses-today'] = marks;
  }

  /* ---------------- الفلوس ---------------- */
  function monthKey(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); }
  const thisMonth = monthKey(now);
  const lastMonth = monthKey(addDays(today, -30));

  const fees = [];
  const payments = [];
  let payCounter = 1;
  students.forEach((s, i) => {
    const g = groups.find((x) => x.id === s.groupIds[0]);
    [lastMonth, thisMonth].forEach((mk) => {
      fees.push({
        id: 'fee-' + s.id + '-' + mk, studentId: s.id, groupId: g.id, month: mk,
        amount: g.fee, dueDate: mk + '-05'
      });
    });
    // payments: last month mostly paid, this month mixed
    const payLast = i % 7 !== 5;
    if (payLast) payments.push({ id: 'pay-' + (payCounter++), studentId: s.id, groupId: g.id, month: lastMonth, amount: g.fee, date: lastMonth + '-04', method: 'كاش', by: 'u-t1', note: '' });
    const r = (i * 7) % 10;
    if (r < 5) payments.push({ id: 'pay-' + (payCounter++), studentId: s.id, groupId: g.id, month: thisMonth, amount: g.fee, date: thisMonth + '-03', method: i % 2 ? 'فودافون كاش' : 'كاش', by: 'u-t1', note: '' });
    else if (r < 7) payments.push({ id: 'pay-' + (payCounter++), studentId: s.id, groupId: g.id, month: thisMonth, amount: Math.round(g.fee / 2), date: thisMonth + '-08', method: 'إنستاباي', by: 'u-t1', note: 'دفعة أولى' });
  });

  /* ---------------- أكواد الاشتراك (الدروس المسجلة) ---------------- */
  function code(i) {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let s = '';
    let x = i * 7919 + 104729;
    for (let k = 0; k < 8; k++) { s += chars[x % chars.length]; x = Math.floor(x / 3) + 37 * (k + 3); }
    return 'MNH-' + s.slice(0, 4) + '-' + s.slice(4);
  }
  const codes = [];
  let ci = 1;
  students.forEach((s, i) => {
    const g = groups.find((x) => x.id === s.groupIds[0]);
    const c = code(i + 1);
    const used = i !== 0 && i % 4 !== 1;
    codes.push({ code: c, studentId: s.id, groupId: g.id, month: thisMonth, used, usedAt: used ? thisMonth + '-02' : null, issuedBy: 'u-t1' });
  });

  /* ---------------- الدروس المسجلة ---------------- */
  const lessons = [];
  const lessonTitles = {
    'g-1': ['مراجعة الحركة في خط مستقيم', 'قوانين نيوتن — شرح وأمثلة', 'الشغل والطاقة — مسائل محلولة', 'التصادمات في بعد واحد', 'مراجعة ليلة الامتحان — فصل ١'],
    'g-2': ['المتجهات من الصفر', 'الحركة بعجلة ثابتة', 'قوة الاحتكاك — مسائل', 'الزخم وحفظه'],
    'g-3': ['النهايات — الحصة الأولى', 'التفاضل — قواعد الاشتقاق', 'تطبيقات التفاضل', 'التكامل — الأساسيات']
  };
  let li = 1;
  groups.forEach((g) => {
    lessonTitles[g.id].forEach((t, i) => {
      lessons.push({
        id: 'les-' + (li++), groupId: g.id, title: t, minutes: 24 + ((i * 7) % 30),
        addedAt: iso(addDays(today, -(i * 6 + 3))), videoId: 'demo-' + li,
        summary: 'شرح كامل بالسبورة + حل مسائل من امتحانات السنوات السابقة.'
      });
    });
  });

  /* ---------------- الواجبات والتسليمات ---------------- */
  const homework = [];
  let hi = 1;
  groups.forEach((g) => {
    const gs = students.filter((s) => s.groupIds[0] === g.id);
    [
      { title: 'واجب قوانين نيوتن', due: iso(addDays(today, 2)), total: 10, brief: 'حل المسائل ١ إلى ٨ في مذكرة الفصل الثالث، وارفع صورة الحل.' },
      { title: 'واجب الحركة بعجلة ثابتة', due: iso(addDays(today, -2)), total: 10, brief: 'المسائل من ١٢ لـ ٢٠. الحل بالخطوات.' },
      { title: 'مراجعة الفصل الأول', due: iso(addDays(today, -9)), total: 20, brief: 'امتحان الفصل الأول — اختياري ومقالي.' }
    ].forEach((h, idx) => {
      const subs = [];
      gs.forEach((s, i) => {
        const r = idx === 0 && i === 0 ? 0.72 : rnd();
        if (idx === 0) { // newest: mixed, some uploaded
          if (r > 0.55) subs.push({ studentId: s.id, status: r > 0.8 ? 'graded' : 'submitted', score: r > 0.8 ? 7 + Math.floor(rnd() * 4) : null, at: iso(addDays(today, -1)), file: 'hw-' + s.id + '.pdf', size: 340 + Math.floor(rnd() * 900), note: '' });
        } else {
          if (r > 0.15) subs.push({ studentId: s.id, status: 'graded', score: Math.round(h.total * (0.55 + rnd() * 0.45)), at: h.due, file: 'hw-' + s.id + '.pdf', size: 300 + Math.floor(rnd() * 1100), note: '' });
        }
      });
      homework.push({ id: 'hw-' + (hi++), groupId: g.id, title: h.title, brief: h.brief, due: h.due, total: h.total, createdAt: iso(addDays(today, idx === 0 ? -3 : idx === 1 ? -8 : -16)), by: g.teacherId, submissions: subs });
    });
  });

  /* ---------------- الامتحانات والنتائج ---------------- */
  const exams = [];
  let ei = 1;
  groups.forEach((g) => {
    const gs = students.filter((s) => s.groupIds[0] === g.id);
    [{ title: 'امتحان الشهر — نوفمبر', total: 30, date: iso(addDays(today, -18)) },
     { title: 'امتحان تجريبي — ديسمبر', total: 40, date: iso(addDays(today, 4)) }].forEach((e, idx) => {
      const results = [];
      if (idx === 0) gs.forEach((s) => { results.push({ studentId: s.id, score: Math.round(e.total * (0.5 + rnd() * 0.48)) }); });
      exams.push({ id: 'ex-' + (ei++), groupId: g.id, title: e.title, total: e.total, date: e.date, published: idx === 0, results });
    });
  });

  /* ---------------- الملفات ---------------- */
  const materials = [];
  let mi = 1;
  groups.forEach((g) => {
    [['مذكرة الفصل الثالث — PDF', 'PDF', '2.4 ميجا'], ['ورقة مسائل الأسبوع', 'PDF', '640 كيلو'], ['ملخص القوانين', 'صورة', '1.1 ميجا']].forEach((m, i) => {
      materials.push({ id: 'mat-' + (mi++), groupId: g.id, title: m[0], type: m[1], size: m[2], addedAt: iso(addDays(today, -(i * 5 + 2))), by: g.teacherId });
    });
  });

  /* ---------------- الرسائل ---------------- */
  const messages = [
    { id: 'msg-1', groupId: 'g-1', fromId: 'u-t1', at: iso(addDays(today, -1)) + 'T19:40', audience: 'all', body: 'تذكير: حصة السبت القادم تبدأ ٥:٠٠ بالضبط، وهنحل امتحان ٢٠٢٤ كامل. اللي عنده سؤال يبعته هنا.' },
    { id: 'msg-2', groupId: 'g-1', fromId: 'u-t1', at: iso(addDays(today, -4)) + 'T20:10', audience: 'parents', body: 'أولياء الأمور الكرام، اشتراك ديسمبر مستحق. اللي دفع يبعتلي صورة التحويل، وشكرًا لمتابعتكم.' },
    { id: 'msg-3', groupId: 'g-2', fromId: 'u-a1', at: iso(addDays(today, -2)) + 'T17:05', audience: 'all', body: 'رفعتوا واجب المتجهات؟ آخر ميعاد الخميس ٨ بالليل.' },
    { id: 'msg-4', groupId: 'g-3', fromId: 'u-t2', at: iso(addDays(today, -3)) + 'T20:30', audience: 'all', body: 'امتحان التفاضل الأسبوع الجاي على الفصل كله، راجعوا الأمثلة المحلولة.' }
  ];

  /* ---------------- الإشعارات ---------------- */
  const notifications = [];
  let ni = 1;
  function notify(userId, kind, title, body, href, at) {
    notifications.push({ id: 'n-' + (ni++), userId, kind, title, body, href: href || '', at: at || new Date(now.getTime() - ni * 3600 * 1000).toISOString(), read: ni > 14 });
  }
  // notifications seeded for the demo accounts
  notify('u-t1', 'submission', '٤ تسليمات جديدة', '٤ طلبة رفعوا واجب قوانين نيوتن مستنيين تصحيح.', '#/homework');
  notify('u-t1', 'payment', 'دفعة جديدة', 'مريم عادل دفعت ٤٥٠ ج.م اشتراك ديسمبر.', '#/finance');
  notify('u-t1', 'attendance', 'غياب متكرر', 'جنى خالد غابت ٣ حصص الشهر ده.', '#/students');
  notify('u-a1', 'session', 'حصة النهاردة', 'حصة فيزياء ثالثة ثانوي ٥:٠٠ م — قاعة ١.', '#/attendance');
  notify('u-s1', 'homework', 'واجب جديد', 'أ. محمود أضاف واجب «قوانين نيوتن» — آخر ميعاد بعد بكرة.', '#/homework');
  notify('u-s1', 'lesson', 'درس جديد', 'درس «مراجعة ليلة الامتحان» متاح للمشتركين.', '#/lessons');
  notify('u-p1', 'fees', 'اشتراك ديسمبر', 'اشتراك يوسف لشهر ديسمبر لسه مستحق ٤٥٠ ج.م.', '#/finance');
  notify('u-p1', 'attendance', 'حضور يوسف', 'يوسف حضر آخر حصة، وحضوره الشهر ٩٢٪.', '#/dashboard');
  notify('u-adm', 'fees', 'متأخرات الشهر', '١٤ طالب عليهم متأخرات بإجمالي ٤٬٨٥٠ ج.م.', '#/finance');

  const db = {
    centre: CENTRE, roles: ROLES,
    users, teachers, assistants, admins, students, parents,
    groups, sessions, attendance, fees, payments, codes, lessons, homework, exams, materials, messages, notifications,
    meta: { builtAt: now.toISOString(), seed: 20261215 }
  };

  M.buildSeed = function () { return JSON.parse(JSON.stringify(db)); };
  M.db = db;
  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
