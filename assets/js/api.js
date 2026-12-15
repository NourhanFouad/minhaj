/* مِنهاج — طبقة الـAPI والصلاحيات. نفس الكود بيشتغل في المتصفح (نسخة العرض) وعلى السيرفر (Node). */
(function (root) {
  'use strict';
  const M = (root.M = root.M || {});
  const P = (n) => String(n).padStart(2, '0');
  const iso = (d) => d.getFullYear() + '-' + P(d.getMonth() + 1) + '-' + P(d.getDate());
  const monthKey = (d) => d.getFullYear() + '-' + P(d.getMonth() + 1);

  const DENY = {
    auth: 'لازم تسجل دخول الأول.',
    role: 'الدور اللي داخل بيه مالوش الصلاحية دي.',
    group: 'المجموعة دي مش ضمن مجموعاتك.',
    self: 'البيانات دي مش بتاعتك.',
    grade: 'التصحيح صلاحية المدرس المسؤول عن المجموعة.',
    money: 'الفلوس والمدفوعات صلاحية المدرس أو الإدارة.',
    admin: 'الصفحة دي للإدارة بس.'
  };

  function createApi(opts) {
    const state = { db: opts.seed, onChange: opts.onChange || function () {}, log: [] };
    const db = () => state.db;
    const now = () => new Date();
    const user = (id) => db().users.find((u) => u.id === id) || null;
    const group = (id) => db().groups.find((g) => g.id === id) || null;

    function childrenOf(u) { return u.role === 'parent' ? u.childIds.map(user).filter(Boolean) : []; }
    function groupsOf(u) {
      if (u.role === 'admin') return db().groups.slice();
      if (u.role === 'teacher') return db().groups.filter((g) => g.teacherId === u.id);
      if (u.role === 'assistant') return db().groups.filter((g) => (g.assistantIds || []).includes(u.id));
      if (u.role === 'student') return db().groups.filter((g) => u.groupIds.includes(g.id));
      if (u.role === 'parent') {
        const ids = childrenOf(u).flatMap((c) => c.groupIds);
        return db().groups.filter((g) => ids.includes(g.id));
      }
      return [];
    }
    function groupIdsOf(u) { return groupsOf(u).map((g) => g.id); }
    function studentsOf(u) {
      if (u.role === 'student') return [u];
      if (u.role === 'parent') return childrenOf(u);
      const gids = groupIdsOf(u);
      return db().students.filter((s) => s.groupIds.some((g) => gids.includes(g)));
    }
    function canMoney(u) { return u.role !== 'assistant'; }
    function canSeePhone(u, target) {
      if (u.role === 'teacher' || u.role === 'assistant' || u.role === 'admin') return true;
      if (u.role === 'student') return target.id === u.id;
      if (u.role === 'parent') return u.childIds.includes(target.id);
      return false;
    }
    const parentOf = (s) => (s.parentId ? user(s.parentId) : null);

    function attendanceStats(studentId) {
      const s = user(studentId);
      if (!s) return { total: 0, present: 0, rate: null };
      const gid = s.groupIds[0];
      let total = 0, present = 0;
      db().sessions.forEach((ses) => {
        if (ses.groupId !== gid) return;
        const marks = db().attendance[ses.id];
        if (!marks || !marks[studentId]) return;
        total++;
        if (marks[studentId] === 'present' || marks[studentId] === 'late') present++;
      });
      return { total, present, rate: total ? Math.round((present / total) * 100) : null };
    }
    function feeRows(studentId, month) {
      return db().fees.filter((f) => f.studentId === studentId && f.month === month).map((f) => {
        const paid = db().payments.filter((p) => p.studentId === studentId && p.groupId === f.groupId && p.month === month).reduce((a, p) => a + p.amount, 0);
        return { ...f, paid, remaining: Math.max(0, f.amount - paid) };
      });
    }
    const balance = (studentId, month) => feeRows(studentId, month).reduce((a, f) => a + f.remaining, 0);
    function subscription(studentId, groupId) {
      const mk = monthKey(now());
      const c = db().codes.find((x) => x.studentId === studentId && x.groupId === groupId && x.month === mk && x.used);
      return { active: !!c, month: mk, code: c ? c.code : null };
    }
    function pushNotif(userId, kind, title, body, href) {
      if (!user(userId)) return;
      db().notifications.unshift({ id: 'n-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6), userId, kind, title, body, href: href || '', at: now().toISOString(), read: false });
    }
    const ok = (data, meta) => ({ status: 200, data, meta: meta || null });
    function deny(code, msg) { const e = new Error(msg || DENY.role); e.status = code === 'auth' ? 401 : 403; e.code = code; throw e; }
    function bad(msg) { const e = new Error(msg); e.status = 400; throw e; }
    function notFound(msg) { const e = new Error(msg || 'مش موجود.'); e.status = 404; throw e; }
    function requireGroup(u, gid) {
      const g = group(gid);
      if (!g) notFound('المجموعة مش موجودة.');
      if (!groupIdsOf(u).includes(gid)) deny('group');
      return g;
    }
    const publicUser = (u) => ({ id: u.id, name: u.name, role: u.role, short: u.short, color: u.color, subject: u.subject || null });
    function studentCard(u, s, month) {
      const g = group(s.groupIds[0]);
      const card = { id: s.id, name: s.name, short: s.short, color: s.color, groupId: g.id, groupName: g.name, grade: s.grade, attendance: attendanceStats(s.id), enrolled: s.enrolled };
      if (canSeePhone(u, s)) card.phone = s.phone;
      const p = parentOf(s);
      if (canSeePhone(u, s) && p) card.parent = { id: p.id, name: p.name, phone: p.phone, relation: p.relation };
      if (canMoney(u)) card.balance = balance(s.id, month);
      return card;
    }
    function recentPayments(gids, limit) {
      return db().payments.filter((p) => !gids || gids.includes(p.groupId))
        .sort((a, b) => b.date.localeCompare(a.date)).slice(0, limit)
        .map((p) => ({ ...p, studentName: user(p.studentId).name, groupName: group(p.groupId).name }));
    }
    function summarise(marks, sts) {
      const out = { present: 0, absent: 0, late: 0, excused: 0, unmarked: 0, total: sts.length };
      sts.forEach((s) => { const m = marks[s.id]; if (!m) out.unmarked++; else out[m]++; });
      return out;
    }
    function capsOf(u) {
      const r = u.role;
      return {
        money: r === 'teacher' || r === 'admin',
        myMoney: r === 'student' || r === 'parent',
        grade: r === 'teacher',
        attendance: r === 'teacher' || r === 'assistant',
        addHomework: r === 'teacher' || r === 'assistant',
        uploadHomework: r === 'student',
        addLesson: r === 'teacher' || r === 'admin',
        addMaterial: r === 'teacher' || r === 'admin',
        message: r === 'teacher' || r === 'assistant' || r === 'admin',
        codes: r === 'teacher' || r === 'admin',
        redeem: r === 'student',
        allGroups: r === 'admin'
      };
    }

    /* ---------- dashboard ---------- */
    function dashboard(u) {
      const mk = monthKey(now());
      const todayStr = iso(now());
      const gids = groupIdsOf(u);
      const todaySessions = db().sessions.filter((s) => s.date === todayStr && gids.includes(s.groupId));
      const upcoming = db().sessions.filter((s) => s.date >= todayStr && gids.includes(s.groupId))
        .sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start)).slice(0, 5)
        .map((s) => ({ ...s, groupName: group(s.groupId).name, taken: !!db().attendance[s.id] }));

      if (u.role === 'teacher' || u.role === 'assistant') {
        const myStudents = studentsOf(u);
        const hw = db().homework.filter((h) => gids.includes(h.groupId));
        const pending = hw.reduce((a, h) => a + h.submissions.filter((s) => s.status === 'submitted').length, 0);
        const owed = u.role === 'teacher' ? myStudents.reduce((a, s) => a + balance(s.id, mk), 0) : null;
        const risky = myStudents.map((s) => ({ s, st: attendanceStats(s.id), bal: balance(s.id, mk) }))
          .filter((x) => (x.st.rate !== null && x.st.rate < 78) || (u.role === 'teacher' && x.bal > 0))
          .sort((a, b) => (a.st.rate || 0) - (b.st.rate || 0)).slice(0, 5)
          .map((x) => ({ id: x.s.id, name: x.s.name, short: x.s.short, color: x.s.color, rate: x.st.rate, balance: u.role === 'teacher' ? x.bal : null }));
        return {
          role: u.role,
          kpis: [
            { label: 'طلابي', value: myStudents.length, foot: groupsOf(u).length + ' مجموعات' },
            { label: 'حصص النهاردة', value: todaySessions.length, foot: todaySessions.length ? 'محتاجة تسجيل حضور' : 'مفيش حصص النهاردة' },
            { label: u.role === 'teacher' ? 'متأخرات الشهر' : 'واجبات مستلمة', value: u.role === 'teacher' ? owed : pending, money: u.role === 'teacher', foot: u.role === 'teacher' ? 'على الطلبة' : 'مستنية تصحيح' },
            { label: 'مشتركين الشهر', value: myStudents.filter((s) => subscription(s.id, s.groupIds[0]).active).length, foot: 'من ' + myStudents.length }
          ],
          todaySessions: todaySessions.map((s) => ({ ...s, groupName: group(s.groupId).name, taken: !!db().attendance[s.id] })),
          upcoming, risky,
          recentPayments: u.role === 'teacher' ? recentPayments(gids, 5) : []
        };
      }

      if (u.role === 'student' || u.role === 'parent') {
        const cards = studentsOf(u).map((s) => {
          const gid = s.groupIds[0];
          const hw = db().homework.filter((h) => h.groupId === gid);
          return {
            id: s.id, name: s.name, short: s.short, color: s.color, groupName: group(gid).name,
            attendance: attendanceStats(s.id), balance: balance(s.id, mk), fee: group(gid).fee,
            subscription: subscription(s.id, gid),
            homework: hw.map((h) => {
              const sub = h.submissions.find((x) => x.studentId === s.id);
              return { id: h.id, title: h.title, due: h.due, total: h.total, status: sub ? sub.status : 'pending', score: sub ? sub.score : null };
            }),
            nextSession: db().sessions.filter((x) => x.groupId === gid && x.date >= todayStr).sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start))[0] || null,
            lastPayment: db().payments.filter((p) => p.studentId === s.id).sort((a, b) => b.date.localeCompare(a.date))[0] || null
          };
        });
        return { role: u.role, children: cards, upcoming };
      }

      const all = db().students;
      const collected = db().payments.filter((p) => p.month === mk).reduce((a, p) => a + p.amount, 0);
      const due = all.reduce((a, s) => a + feeRows(s.id, mk).reduce((x, f) => x + f.amount, 0), 0);
      return {
        role: 'admin',
        kpis: [
          { label: 'طلبة السنتر', value: all.length, foot: db().groups.length + ' مجموعات' },
          { label: 'محصّل الشهر', value: collected, money: true, foot: 'من إجمالي ' + due },
          { label: 'متأخرات', value: Math.max(0, due - collected), money: true, foot: 'لسه متحصّلتش' },
          { label: 'مدرسين', value: db().teachers.length, foot: db().assistants.length + ' مساعدين' }
        ],
        groups: db().groups.map((g) => ({ ...g, students: db().students.filter((s) => s.groupIds.includes(g.id)).length, teacher: user(g.teacherId).name })),
        recentPayments: recentPayments(null, 6),
        todaySessions: todaySessions.map((s) => ({ ...s, groupName: group(s.groupId).name, taken: !!db().attendance[s.id] })),
        upcoming
      };
    }

    /* ---------- routes ---------- */
    const routes = [];
    function route(method, pattern, handler) {
      const keys = [];
      const re = new RegExp('^' + pattern.replace(/:[a-zA-Z]+/g, (m) => { keys.push(m.slice(1)); return '([^/]+)'; }) + '$');
      routes.push({ method, re, keys, handler });
    }

    route('GET', '/api/me', (u) => ok({
      user: { ...publicUser(u), phone: u.phone },
      roleLabel: db().roles[u.role],
      centre: db().centre,
      groups: groupsOf(u).map((g) => ({ id: g.id, name: g.name })),
      unread: db().notifications.filter((n) => n.userId === u.id && !n.read).length,
      caps: capsOf(u)
    }));

    route('GET', '/api/dashboard', (u) => ok(dashboard(u)));

    route('GET', '/api/groups', (u) => ok(groupsOf(u).map((g) => ({
      id: g.id, name: g.name, grade: g.grade, room: g.room, weekday: g.weekday, start: g.start, end: g.end, fee: g.fee,
      teacher: publicUser(user(g.teacherId)),
      assistants: (g.assistantIds || []).map((id) => publicUser(user(id))),
      students: db().students.filter((s) => s.groupIds.includes(g.id)).length
    }))));

    route('GET', '/api/groups/:id', (u, p) => {
      const g = requireGroup(u, p.id);
      const mk = monthKey(now());
      return ok({
        group: { id: g.id, name: g.name, grade: g.grade, room: g.room, weekday: g.weekday, start: g.start, end: g.end, fee: g.fee, teacher: publicUser(user(g.teacherId)) },
        students: db().students.filter((s) => s.groupIds.includes(g.id)).map((s) => studentCard(u, s, mk)),
        sessions: db().sessions.filter((s) => s.groupId === g.id).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8)
      });
    });

    route('GET', '/api/sessions', (u, p, q) => {
      const gids = groupIdsOf(u);
      const from = q.get('from') || '0000-00-00';
      const to = q.get('to') || '9999-99-99';
      return ok(db().sessions.filter((s) => gids.includes(s.groupId) && s.date >= from && s.date <= to)
        .sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start))
        .map((s) => ({ ...s, groupName: group(s.groupId).name, teacher: user(group(s.groupId).teacherId).name, taken: !!db().attendance[s.id] })));
    });

    route('GET', '/api/sessions/:id/attendance', (u, p) => {
      const s = db().sessions.find((x) => x.id === p.id);
      if (!s) notFound('الحصة مش موجودة.');
      requireGroup(u, s.groupId);
      const marks = db().attendance[s.id] || {};
      let sts = db().students.filter((x) => x.groupIds.includes(s.groupId));
      if (u.role === 'student') sts = sts.filter((x) => x.id === u.id);
      if (u.role === 'parent') sts = sts.filter((x) => u.childIds.includes(x.id));
      return ok({
        session: { ...s, groupName: group(s.groupId).name },
        editable: u.role === 'teacher' || u.role === 'assistant',
        students: sts.map((x) => ({ id: x.id, name: x.name, short: x.short, color: x.color, mark: marks[x.id] || null })),
        summary: summarise(marks, sts)
      });
    });

    route('POST', '/api/sessions/:id/attendance', (u, p, q, body) => {
      const s = db().sessions.find((x) => x.id === p.id);
      if (!s) notFound('الحصة مش موجودة.');
      requireGroup(u, s.groupId);
      if (u.role !== 'teacher' && u.role !== 'assistant') deny('role', 'تسجيل الحضور للمدرس أو المساعد بس.');
      const valid = ['present', 'absent', 'late', 'excused'];
      const allowed = db().students.filter((x) => x.groupIds.includes(s.groupId)).map((x) => x.id);
      const clean = {};
      Object.keys(body.marks || {}).forEach((k) => { if (allowed.includes(k) && valid.includes(body.marks[k])) clean[k] = body.marks[k]; });
      db().attendance[s.id] = clean;
      Object.keys(clean).filter((k) => clean[k] === 'absent').forEach((sid) => {
        const st = user(sid);
        if (st.parentId) pushNotif(st.parentId, 'attendance', 'غياب ' + st.name.split(' ')[0], 'اتسجل غياب في حصة ' + s.date + '.', '#/dashboard');
      });
      pushNotif(group(s.groupId).teacherId, 'attendance', 'اتسجل حضور حصة', 'حصة ' + s.date + ' — ' + Object.keys(clean).length + ' طالب.', '#/attendance');
      state.onChange();
      return ok({ saved: true, session: s.id, count: Object.keys(clean).length, summary: summarise(clean, db().students.filter((x) => x.groupIds.includes(s.groupId))) });
    });

    route('GET', '/api/students', (u, p, q) => {
      if (u.role === 'student' || u.role === 'parent') deny('role', 'قايمة الطلبة للمدرس والمساعد والإدارة بس.');
      const mk = monthKey(now());
      let sts = studentsOf(u);
      if (q.get('groupId')) { requireGroup(u, q.get('groupId')); sts = sts.filter((s) => s.groupIds.includes(q.get('groupId'))); }
      return ok(sts.map((s) => studentCard(u, s, mk)));
    });

    route('GET', '/api/students/:id', (u, p) => {
      const s = user(p.id);
      if (!s || s.role !== 'student') notFound('الطالب مش موجود.');
      if (u.role === 'student' && u.id !== s.id) deny('self');
      if (u.role === 'parent' && !u.childIds.includes(s.id)) deny('self');
      if ((u.role === 'teacher' || u.role === 'assistant') && !s.groupIds.some((g) => groupIdsOf(u).includes(g))) deny('group');
      const mk = monthKey(now());
      const gid = s.groupIds[0];
      return ok({
        student: studentCard(u, s, mk),
        attendance: attendanceStats(s.id),
        fees: canMoney(u) ? feeRows(s.id, mk) : [],
        payments: canMoney(u) ? db().payments.filter((x) => x.studentId === s.id).sort((a, b) => b.date.localeCompare(a.date)) : [],
        homework: db().homework.filter((h) => h.groupId === gid).map((h) => {
          const sub = h.submissions.find((x) => x.studentId === s.id);
          return { id: h.id, title: h.title, due: h.due, total: h.total, status: sub ? sub.status : 'pending', score: sub ? sub.score : null };
        }),
        exams: db().exams.filter((e) => e.groupId === gid && e.published).map((e) => {
          const r = e.results.find((x) => x.studentId === s.id);
          return { id: e.id, title: e.title, total: e.total, date: e.date, score: r ? r.score : null };
        }),
        subscription: subscription(s.id, gid),
        sessions: db().sessions.filter((x) => x.groupId === gid).slice(-6).map((x) => ({ ...x, mark: (db().attendance[x.id] || {})[s.id] || null }))
      });
    });

    route('GET', '/api/finance', (u, p, q) => {
      if (u.role !== 'teacher' && u.role !== 'admin') deny('money');
      const mk = q.get('month') || monthKey(now());
      let sts = studentsOf(u);
      if (q.get('groupId')) { requireGroup(u, q.get('groupId')); sts = sts.filter((s) => s.groupIds.includes(q.get('groupId'))); }
      const rows = sts.map((s) => {
        const f = feeRows(s.id, mk)[0] || { amount: 0, paid: 0, remaining: 0 };
        const g = group(s.groupIds[0]);
        const last = db().payments.filter((x) => x.studentId === s.id && x.month === mk).sort((a, b) => b.date.localeCompare(a.date))[0];
        return {
          studentId: s.id, name: s.name, groupName: g.name, groupId: g.id,
          amount: f.amount, paid: f.paid, remaining: f.remaining,
          status: f.remaining === 0 ? 'paid' : f.paid > 0 ? 'partial' : 'unpaid',
          lastPayment: last ? { amount: last.amount, date: last.date, method: last.method } : null,
          parentPhone: parentOf(s) ? parentOf(s).phone : null
        };
      });
      const total = rows.reduce((a, r) => a + r.amount, 0);
      const paid = rows.reduce((a, r) => a + r.paid, 0);
      return ok({
        month: mk, rows,
        totals: { due: total, paid, remaining: total - paid, count: rows.length, paidCount: rows.filter((r) => r.status === 'paid').length },
        payments: recentPayments(groupIdsOf(u), 12)
      });
    });

    route('POST', '/api/payments', (u, p, q, body) => {
      if (u.role !== 'teacher' && u.role !== 'admin') deny('money');
      const s = user(body.studentId);
      if (!s || s.role !== 'student') bad('الطالب مش موجود.');
      const gid = s.groupIds[0];
      requireGroup(u, gid);
      const amount = Number(body.amount);
      if (!(amount > 0)) bad('اكتب مبلغ صحيح.');
      const mk = body.month || monthKey(now());
      const pay = { id: 'pay-' + Date.now(), studentId: s.id, groupId: gid, month: mk, amount, date: iso(now()), method: body.method || 'كاش', by: u.id, note: body.note || '' };
      db().payments.push(pay);
      if (s.parentId) pushNotif(s.parentId, 'payment', 'تم تسجيل دفعة', 'اتسجلت دفعة ' + amount + ' ج.م لـ' + s.name.split(' ')[0] + '.', '#/finance');
      state.onChange();
      return ok({ payment: pay, remaining: balance(s.id, mk) });
    });

    route('GET', '/api/my-fees', (u) => {
      if (u.role !== 'student' && u.role !== 'parent') deny('money', 'الشاشة دي للطالب وولي الأمر.');
      const mk = monthKey(now());
      return ok(studentsOf(u).map((s) => ({
        studentId: s.id, name: s.name, groupName: group(s.groupIds[0]).name,
        fees: feeRows(s.id, mk),
        history: db().payments.filter((x) => x.studentId === s.id).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6)
      })));
    });

    route('GET', '/api/lessons', (u, p, q) => {
      const gids = q.get('groupId') ? [requireGroup(u, q.get('groupId')).id] : groupIdsOf(u);
      const studentSide = u.role === 'student' || u.role === 'parent';
      return ok(db().lessons.filter((l) => gids.includes(l.groupId)).map((l) => {
        const base = { id: l.id, groupId: l.groupId, groupName: group(l.groupId).name, title: l.title, minutes: l.minutes, addedAt: l.addedAt };
        if (!studentSide) return { ...base, summary: l.summary, locked: false };
        const active = studentsOf(u).filter((s) => s.groupIds.includes(l.groupId)).some((s) => subscription(s.id, l.groupId).active);
        return active ? { ...base, summary: l.summary, locked: false } : { ...base, summary: null, locked: true };
      }));
    });

    route('GET', '/api/homework', (u, p, q) => {
      const gids = q.get('groupId') ? [requireGroup(u, q.get('groupId')).id] : groupIdsOf(u);
      const studentSide = u.role === 'student' || u.role === 'parent';
      const kids = studentsOf(u).map((s) => s.id);
      return ok(db().homework.filter((h) => gids.includes(h.groupId)).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((h) => {
        const total = db().students.filter((s) => s.groupIds.includes(h.groupId)).length;
        const subs = studentSide ? h.submissions.filter((s) => kids.includes(s.studentId)) : h.submissions;
        return {
          id: h.id, title: h.title, brief: h.brief, due: h.due, total: h.total, groupId: h.groupId,
          groupName: group(h.groupId).name, createdAt: h.createdAt,
          counts: { submitted: h.submissions.filter((s) => s.status !== 'pending').length, graded: h.submissions.filter((s) => s.status === 'graded').length, all: total },
          mine: subs.map((m) => ({ studentId: m.studentId, status: m.status, score: m.score, at: m.at, file: m.file }))
        };
      }));
    });

    route('GET', '/api/homework/:id', (u, p) => {
      const h = db().homework.find((x) => x.id === p.id);
      if (!h) notFound('الواجب مش موجود.');
      requireGroup(u, h.groupId);
      let sts = db().students.filter((s) => s.groupIds.includes(h.groupId));
      if (u.role === 'student') sts = sts.filter((s) => s.id === u.id);
      if (u.role === 'parent') sts = sts.filter((s) => u.childIds.includes(s.id));
      return ok({
        homework: { id: h.id, title: h.title, brief: h.brief, due: h.due, total: h.total, groupId: h.groupId, groupName: group(h.groupId).name, createdAt: h.createdAt },
        rows: sts.map((s) => {
          const sub = h.submissions.find((x) => x.studentId === s.id);
          return { studentId: s.id, name: s.name, short: s.short, color: s.color, status: sub ? sub.status : 'pending', score: sub ? sub.score : null, at: sub ? sub.at : null, file: sub ? sub.file : null, size: sub ? sub.size : null, note: sub ? sub.note : '' };
        }),
        canGrade: u.role === 'teacher', canUpload: u.role === 'student'
      });
    });

    route('POST', '/api/homework', (u, p, q, body) => {
      if (u.role !== 'teacher' && u.role !== 'assistant') deny('role', 'إضافة الواجب للمدرس أو المساعد بس.');
      requireGroup(u, body.groupId);
      if (!body.title || !String(body.title).trim()) bad('اكتب عنوان الواجب.');
      const h = { id: 'hw-' + Date.now(), groupId: body.groupId, title: String(body.title).trim(), brief: body.brief || '', due: body.due || iso(now()), total: Number(body.total) || 10, createdAt: iso(now()), by: u.id, submissions: [] };
      db().homework.unshift(h);
      db().students.filter((s) => s.groupIds.includes(h.groupId)).forEach((s) => {
        pushNotif(s.id, 'homework', 'واجب جديد', 'أضاف ' + u.name + ' واجب «' + h.title + '» — آخر ميعاد ' + h.due + '.', '#/homework/' + h.id);
        if (s.parentId) pushNotif(s.parentId, 'homework', 'واجب جديد', 'واجب «' + h.title + '» لـ' + s.name.split(' ')[0] + ' — آخر ميعاد ' + h.due + '.', '#/homework/' + h.id);
      });
      state.onChange();
      return ok({ homework: h });
    });

    route('POST', '/api/homework/:id/submit', (u, p, q, body) => {
      const h = db().homework.find((x) => x.id === p.id);
      if (!h) notFound('الواجب مش موجود.');
      if (u.role !== 'student') deny('role', 'رفع الواجب من حساب الطالب بس.');
      requireGroup(u, h.groupId);
      const existing = h.submissions.find((x) => x.studentId === u.id);
      if (existing && existing.status === 'graded') bad('الواجب اتصحح خلاص، مش هينفع تعدّل.');
      if (!body.file) bad('اختار ملف الحل الأول.');
      const sub = { studentId: u.id, status: 'submitted', score: null, at: iso(now()), file: String(body.file).slice(0, 80), size: Number(body.size) || 420, note: body.note || '' };
      if (existing) Object.assign(existing, sub); else h.submissions.push(sub);
      const g = group(h.groupId);
      pushNotif(g.teacherId, 'submission', 'تسليم جديد', u.name + ' رفع حل «' + h.title + '».', '#/homework/' + h.id);
      state.onChange();
      return ok({ submission: sub });
    });

    route('POST', '/api/homework/:id/grade', (u, p, q, body) => {
      const h = db().homework.find((x) => x.id === p.id);
      if (!h) notFound('الواجب مش موجود.');
      requireGroup(u, h.groupId);
      if (u.role !== 'teacher') deny('grade');
      const sub = h.submissions.find((x) => x.studentId === body.studentId);
      if (!sub) notFound('مفيش تسليم من الطالب ده.');
      const score = Number(body.score);
      if (!(score >= 0 && score <= h.total)) bad('الدرجة لازم تكون بين ٠ و' + h.total + '.');
      sub.score = score; sub.status = 'graded'; sub.note = body.note || sub.note;
      const st = user(sub.studentId);
      pushNotif(sub.studentId, 'grade', 'واجب اتصحح', 'درجتك في «' + h.title + '»: ' + score + ' من ' + h.total + '.', '#/homework/' + h.id);
      if (st.parentId) pushNotif(st.parentId, 'grade', 'درجة واجب', st.name.split(' ')[0] + ' جاب ' + score + ' من ' + h.total + ' في «' + h.title + '».', '#/homework/' + h.id);
      state.onChange();
      return ok({ graded: true, score });
    });

    route('GET', '/api/exams', (u, p, q) => {
      const gids = q.get('groupId') ? [requireGroup(u, q.get('groupId')).id] : groupIdsOf(u);
      const kids = studentsOf(u).map((s) => s.id);
      return ok(db().exams.filter((e) => gids.includes(e.groupId)).map((e) => {
        const showResults = e.published || u.role === 'teacher' || u.role === 'admin';
        const mine = e.results.filter((r) => kids.includes(r.studentId));
        const all = u.role === 'teacher' || u.role === 'admin'
          ? db().students.filter((s) => s.groupIds.includes(e.groupId)).map((s) => {
              const r = e.results.find((x) => x.studentId === s.id);
              return { studentId: s.id, name: s.name, short: s.short, color: s.color, score: r ? r.score : null };
            })
          : [];
        return {
          id: e.id, title: e.title, total: e.total, date: e.date, groupId: e.groupId, groupName: group(e.groupId).name,
          published: e.published, entered: e.results.length, canEnter: u.role === 'teacher',
          results: showResults ? mine.map((r) => ({ studentId: r.studentId, name: user(r.studentId).name, score: r.score })) : [],
          rows: all
        };
      }));
    });

    route('POST', '/api/exams/:id/results', (u, p, q, body) => {
      const e = db().exams.find((x) => x.id === p.id);
      if (!e) notFound('الامتحان مش موجود.');
      requireGroup(u, e.groupId);
      if (u.role !== 'teacher') deny('grade');
      const st = user(body.studentId);
      if (!st || st.role !== 'student' || !st.groupIds.includes(e.groupId)) bad('الطالب مش في المجموعة.');
      const score = Number(body.score);
      if (!(score >= 0 && score <= e.total)) bad('الدرجة لازم تكون بين ٠ و' + e.total + '.');
      const r = e.results.find((x) => x.studentId === st.id);
      if (r) r.score = score; else e.results.push({ studentId: st.id, score });
      pushNotif(st.id, 'grade', 'نتيجة امتحان', 'درجتك في «' + e.title + '»: ' + score + ' من ' + e.total + '.', '#/exams');
      if (st.parentId) pushNotif(st.parentId, 'grade', 'نتيجة امتحان', st.name.split(' ')[0] + ' جاب ' + score + ' من ' + e.total + ' في «' + e.title + '».', '#/exams');
      state.onChange();
      return ok({ saved: true, score });
    });

    route('GET', '/api/materials', (u, p, q) => {
      const gids = q.get('groupId') ? [requireGroup(u, q.get('groupId')).id] : groupIdsOf(u);
      return ok(db().materials.filter((m) => gids.includes(m.groupId)).map((m) => ({ ...m, groupName: group(m.groupId).name, byName: user(m.by) ? user(m.by).name : '' })));
    });

    route('POST', '/api/materials', (u, p, q, body) => {
      if (u.role !== 'teacher' && u.role !== 'admin') deny('role', 'رفع الملفات للمدرس أو الإدارة.');
      requireGroup(u, body.groupId);
      if (!body.title) bad('اكتب اسم الملف.');
      const m = { id: 'mat-' + Date.now(), groupId: body.groupId, title: body.title, type: body.type || 'PDF', size: body.size || '1 ميجا', addedAt: iso(now()), by: u.id };
      db().materials.unshift(m);
      db().students.filter((s) => s.groupIds.includes(m.groupId)).forEach((s) => pushNotif(s.id, 'material', 'ملف جديد', 'اتضاف «' + m.title + '» في ملفات المجموعة.', '#/materials'));
      state.onChange();
      return ok({ material: m });
    });

    route('GET', '/api/messages', (u, p, q) => {
      const gids = q.get('groupId') ? [requireGroup(u, q.get('groupId')).id] : groupIdsOf(u);
      return ok(db().messages.filter((m) => gids.includes(m.groupId)).sort((a, b) => b.at.localeCompare(a.at)).map((m) => ({
        ...m, groupName: group(m.groupId).name, from: publicUser(user(m.fromId))
      })));
    });

    route('POST', '/api/messages', (u, p, q, body) => {
      if (u.role === 'student' || u.role === 'parent') deny('role', 'الرسائل الجماعية للمدرس والمساعد والإدارة.');
      requireGroup(u, body.groupId);
      if (!body.body || !String(body.body).trim()) bad('اكتب نص الرسالة.');
      const m = { id: 'msg-' + Date.now(), groupId: body.groupId, fromId: u.id, at: new Date().toISOString().slice(0, 16), audience: body.audience || 'all', body: String(body.body).trim() };
      db().messages.unshift(m);
      db().students.filter((s) => s.groupIds.includes(m.groupId)).forEach((s) => {
        if (m.audience === 'parents') { if (s.parentId) pushNotif(s.parentId, 'message', 'رسالة من ' + u.name, m.body.slice(0, 70), '#/messages'); }
        else { pushNotif(s.id, 'message', 'رسالة من ' + u.name, m.body.slice(0, 70), '#/messages'); if (s.parentId) pushNotif(s.parentId, 'message', 'رسالة من ' + u.name, m.body.slice(0, 70), '#/messages'); }
      });
      state.onChange();
      return ok({ message: m });
    });

    route('GET', '/api/notifications', (u) => ok({
      unread: db().notifications.filter((n) => n.userId === u.id && !n.read).length,
      rows: db().notifications.filter((n) => n.userId === u.id).sort((a, b) => b.at.localeCompare(a.at)).slice(0, 40)
    }));

    route('POST', '/api/notifications/read', (u, p, q, body) => {
      const ids = body.ids || null;
      db().notifications.forEach((n) => { if (n.userId === u.id && (!ids || ids.includes(n.id))) n.read = true; });
      state.onChange();
      return ok({ ok: true });
    });

    route('GET', '/api/codes', (u, p, q) => {
      if (u.role !== 'teacher' && u.role !== 'admin') deny('role', 'أكواد الاشتراك للمدرس والإدارة.');
      const gids = groupIdsOf(u);
      return ok(db().codes.filter((c) => gids.includes(c.groupId)).map((c) => ({ ...c, studentName: user(c.studentId).name, groupName: group(c.groupId).name })));
    });

    route('POST', '/api/codes/redeem', (u, p, q, body) => {
      if (u.role !== 'student') deny('role', 'تفعيل الكود من حساب الطالب.');
      const c = db().codes.find((x) => x.code === String(body.code || '').trim().toUpperCase());
      if (!c) bad('الكود مش صحيح. راجع الكود اللي أخدته من السنتر.');
      if (c.studentId !== u.id) deny('self', 'الكود ده مش بتاعك.');
      if (c.used) bad('الكود ده مستخدم قبل كده.');
      c.used = true; c.usedAt = iso(now());
      pushNotif(u.id, 'lesson', 'تم تفعيل الاشتراك', 'الدروس المسجلة اتفتحت لك شهر ' + c.month + '.', '#/lessons');
      state.onChange();
      return ok({ activated: true, month: c.month });
    });

    route('GET', '/api/codes/mine', (u) => {
      if (u.role !== 'student') deny('role');
      const mk = monthKey(now());
      return ok(db().codes.filter((c) => c.studentId === u.id).map((c) => ({ code: c.code, month: c.month, used: c.used, groupName: group(c.groupId).name, isCurrent: c.month === mk })));
    });

    /* ---------- permissions probe ---------- */
    const PROBES = [
      { id: 'students', label: 'قايمة كل الطلبة وأرقامهم', method: 'GET', path: '/api/students' },
      { id: 'finance', label: 'فلوس المجموعة ومين دفع', method: 'GET', path: '/api/finance' },
      { id: 'other-group', label: 'مجموعة مش بتاعتي (رياضيات)', method: 'GET', path: '/api/groups/g-3' },
      { id: 'other-student', label: 'ملف طالب تاني (مريم عادل)', method: 'GET', path: '/api/students/u-s2' },
      { id: 'codes', label: 'أكواد الاشتراك', method: 'GET', path: '/api/codes' },
      { id: 'grade', label: 'تصحيح واجب', method: 'POST', path: '/api/homework/hw-1/grade', body: { studentId: 'u-s1', score: 5 } },
      { id: 'addhw', label: 'إضافة واجب', method: 'POST', path: '/api/homework', body: { groupId: 'g-1', title: 'اختبار صلاحيات', due: '2026-12-20', total: 10 } },
      { id: 'pay', label: 'تسجيل دفعة', method: 'POST', path: '/api/payments', body: { studentId: 'u-s1', amount: 10 } }
    ];
    route('GET', '/api/permissions', (u) => ok({
      role: u.role,
      caps: capsOf(u),
      matrix: [
        { cap: 'يشوف مجموعاته', teacher: 'مجموعاته', assistant: 'المسندة له', student: 'مجموعته', parent: 'مجموعة ابنه', admin: 'كل المجموعات' },
        { cap: 'تسجيل الحضور', teacher: true, assistant: true, student: false, parent: false, admin: false },
        { cap: 'إضافة واجب', teacher: true, assistant: true, student: false, parent: false, admin: false },
        { cap: 'رفع حل الواجب', teacher: false, assistant: false, student: true, parent: false, admin: false },
        { cap: 'تصحيح ورفع درجات', teacher: true, assistant: false, student: false, parent: false, admin: false },
        { cap: 'رؤية فلوس الطلبة', teacher: true, assistant: false, student: 'فلوسه', parent: 'فلوس ابنه', admin: true },
        { cap: 'تسجيل دفعة', teacher: true, assistant: false, student: false, parent: false, admin: true },
        { cap: 'أكواد الاشتراك', teacher: true, assistant: false, student: 'يفعّل كوده', parent: false, admin: true },
        { cap: 'رفع ملفات ومذكرات', teacher: true, assistant: false, student: false, parent: false, admin: true },
        { cap: 'رسالة جماعية', teacher: true, assistant: true, student: false, parent: false, admin: true },
        { cap: 'أرقام الطلبة وأولياء الأمور', teacher: true, assistant: true, student: 'رقمه', parent: 'رقم ابنه', admin: true }
      ],
      probes: PROBES.map((p) => ({ id: p.id, label: p.label, method: p.method, path: p.path }))
    }));

    route('GET', '/api/audit', (u) => {
      if (u.role !== 'admin') deny('admin');
      return ok(db().notifications.slice(0, 30));
    });

    /* ---------- dispatcher ---------- */
    function request(userId, method, path, body) {
      const u = userId ? user(userId) : null;
      const url = String(path || '');
      const qi = url.indexOf('?');
      const clean = qi === -1 ? url : url.slice(0, qi);
      const q = new URLSearchParams(qi === -1 ? '' : url.slice(qi + 1));
      const entry = { at: new Date().toISOString(), method, path: url, role: u ? u.role : null };
      try {
        if (!u) deny('auth');
        const r = routes.find((x) => x.method === method && x.re.test(clean));
        if (!r) { const e = new Error('الطلب مش موجود.'); e.status = 404; throw e; }
        const m = clean.match(r.re);
        const params = {};
        r.keys.forEach((k, i) => { params[k] = decodeURIComponent(m[i + 1]); });
        const res = r.handler(u, params, q, body || {});
        state.log.push({ ...entry, status: 200 });
        return res;
      } catch (err) {
        const status = err.status || 500;
        state.log.push({ ...entry, status, reason: err.message });
        return { status, error: { message: err.message, code: err.code || 'error' } };
      }
    }

    return {
      request,
      db: () => state.db,
      log: () => state.log.slice(-60),
      users: () => db().users.map((u) => ({ id: u.id, name: u.name, role: u.role, short: u.short, color: u.color, sub: u.subject || (u.role === 'parent' ? 'ولي أمر ' + (user(u.childIds[0]) || {}).name : u.role === 'assistant' ? 'مساعدة ' + (user(u.teacherId) || {}).name : u.role === 'admin' ? 'إدارة السنتر' : '') })),
      replaceDb: (next) => { state.db = next; state.onChange(); }
    };
  }

  M.createApi = createApi;
  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
