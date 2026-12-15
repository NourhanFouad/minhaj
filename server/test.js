#!/usr/bin/env node
/* اختبارات الصلاحيات — بتضرب السيرفر الحقيقي عن طريق HTTP بجلسات */
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');

process.env.MINHAJ_STORE = path.join(os.tmpdir(), 'minhaj-test-' + Date.now() + '.json');
const { server } = require('./server.js');

let pass = 0, fail = 0;
function check(cond, name, extra) {
  if (cond) { pass++; console.log('  ✓ ' + name); }
  else { fail++; console.log('  ✗ ' + name + (extra ? ' — ' + extra : '')); }
}

function client(base) {
  let cookie = null;
  return {
    async call(method, url, body) {
      const res = await fetch(base + url, {
        method,
        headers: Object.assign({ 'content-type': 'application/json' }, cookie ? { cookie } : {}),
        body: body ? JSON.stringify(body) : undefined
      });
      const set = res.headers.get('set-cookie');
      if (set) cookie = set.split(';')[0];
      let json = null;
      try { json = await res.json(); } catch (e) {}
      return { status: res.status, body: json };
    },
    async login(userId) { return this.call('POST', '/api/session', { userId }); }
  };
}

(async () => {
  await new Promise((r) => server.listen(0, r));
  const base = 'http://127.0.0.1:' + server.address().port;
  const anon = client(base);

  console.log('\n— من غير دخول —');
  check((await anon.call('GET', '/api/me')).status === 401, 'من غير جلسة: /api/me بيرجع 401');
  check((await anon.call('GET', '/api/students')).status === 401, 'من غير جلسة: /api/students بيرجع 401');

  console.log('\n— مدرس (أ. محمود) —');
  const t = client(base);
  await t.login('u-t1');
  const me = await t.call('GET', '/api/me');
  check(me.status === 200 && me.body.data.user.name === 'أ. محمود الشريف', 'المدرس بيدخل ويشوف بياناته');
  const gs = await t.call('GET', '/api/groups');
  check(gs.body.data.length === 2 && !gs.body.data.some((g) => g.id === 'g-3'), 'المدرس بيشوف مجموعاته بس (٢ مش ٣)');
  check((await t.call('GET', '/api/groups/g-3')).status === 403, 'مجموعة مدرس تاني بترجع 403');
  const sts = await t.call('GET', '/api/students');
  check(sts.status === 200 && sts.body.data[0].phone && 'balance' in sts.body.data[0], 'المدرس بيشوف الموبايل والمستحق');
  check((await t.call('GET', '/api/finance')).status === 200, 'المدرس بيفتح شاشة الفلوس');
  const hw = await t.call('GET', '/api/homework/hw-1');
  const sub = hw.body.data.rows.find((r) => r.status === 'submitted');
  check(!!sub, 'فيه تسليم مستني التصحيح');
  if (sub) {
    const g = await t.call('POST', '/api/homework/hw-1/grade', { studentId: sub.studentId, score: 8 });
    check(g.status === 200 && g.body.data.score === 8, 'المدرس بيصحح ويسجل الدرجة');
  }
  if (sub) check((await t.call('POST', '/api/homework/hw-1/grade', { studentId: sub.studentId, score: 99 })).status === 400, 'درجة أكبر من الدرجة النهائية بترجع 400');

  console.log('\n— مساعد (سارة) —');
  const a = client(base);
  await a.login('u-a1');
  const as = await a.call('GET', '/api/students');
  check(as.status === 200, 'المساعد بيشوف طلبة مجموعاته');
  check(as.body.data.length > 0 && !('balance' in as.body.data[0]), 'المساعد مبيشوفش الفلوس في كارت الطالب');
  check((await a.call('GET', '/api/finance')).status === 403, 'المساعد ممنوع من شاشة الفلوس');
  check((await a.call('POST', '/api/payments', { studentId: 'u-s1', amount: 100 })).status === 403, 'المساعد ممنوع يسجل دفعة');
  check((await a.call('POST', '/api/homework/hw-1/grade', { studentId: 'u-s1', score: 5 })).status === 403, 'المساعد ممنوع يصحح');
  const sess = await a.call('GET', '/api/sessions?from=2000-01-01&to=2100-01-01');
  const sid = sess.body.data[0].id;
  const att = await a.call('POST', '/api/sessions/' + sid + '/attendance', { marks: { 'u-s1': 'present' } });
  check(att.status === 200, 'المساعد بيسجل الحضور');
  const newHw = await a.call('POST', '/api/homework', { groupId: 'g-1', title: 'واجب من المساعد', due: '2026-12-20', total: 10 });
  check(newHw.status === 200, 'المساعد بيضيف واجب');
  const newHwId = newHw.body.data.homework.id;

  console.log('\n— طالب (يوسف) —');
  const s = client(base);
  await s.login('u-s1');
  check((await s.call('GET', '/api/students')).status === 403, 'الطالب ممنوع من قايمة الطلبة');
  check((await s.call('GET', '/api/finance')).status === 403, 'الطالب ممنوع من شاشة فلوس السنتر');
  check((await s.call('GET', '/api/students/u-s2')).status === 403, 'الطالب ممنوع يفتح ملف طالب تاني');
  const mine = await s.call('GET', '/api/my-fees');
  check(mine.status === 200 && mine.body.data.length === 1 && mine.body.data[0].studentId === 'u-s1', 'الطالب بيشوف فلوسه هو بس');
  const les1 = await s.call('GET', '/api/lessons');
  check(les1.body.data.every((l) => l.locked), 'الدروس مقفولة قبل تفعيل الاشتراك');
  const codes = await s.call('GET', '/api/codes/mine');
  const code = codes.body.data.find((c) => !c.used);
  const other = await s.call('POST', '/api/codes/redeem', { code: 'MNH-AAAA-BBBB' });
  check(other.status === 400, 'كود غلط بيترفض');
  if (code) {
    const red = await s.call('POST', '/api/codes/redeem', { code: code.code });
    check(red.status === 200, 'الطالب بيفعّل كوده');
    const les2 = await s.call('GET', '/api/lessons');
    check(les2.body.data.every((l) => !l.locked), 'الدروس اتفتحت بعد التفعيل');
  }
  const up = await s.call('POST', '/api/homework/' + newHwId + '/submit', { file: 'my-solution.pdf', size: 640 });
  check(up.status === 200 && up.body.data.submission.status === 'submitted', 'الطالب بيرفع حل الواجب');
  const hwAfter = await t.call('GET', '/api/homework/' + newHwId);
  check(hwAfter.body.data.rows.find((r) => r.studentId === 'u-s1').file === 'my-solution.pdf', 'المدرس بيشوف ملف الحل اللي اترفع');
  const gradeUp = await t.call('POST', '/api/homework/' + newHwId + '/grade', { studentId: 'u-s1', score: 9 });
  check(gradeUp.status === 200, 'المدرس بيصحح التسليم الجديد');
  check((await s.call('POST', '/api/homework/' + newHwId + '/submit', { file: 'again.pdf', size: 100 })).status === 400, 'الطالب مينفعش يعدّل بعد التصحيح');

  console.log('\n— ولي أمر —');
  const p = client(base);
  await p.login('u-p1');
  const pf = await p.call('GET', '/api/my-fees');
  check(pf.status === 200 && pf.body.data[0].studentId === 'u-s1', 'ولي الأمر بيشوف فلوس ابنه بس');
  check((await p.call('GET', '/api/students')).status === 403, 'ولي الأمر ممنوع من قايمة الطلبة');
  check((await p.call('GET', '/api/students/u-s5')).status === 403, 'ولي الأمر ممنوع يفتح ملف طالب مش ابنه');
  const pn = await p.call('GET', '/api/notifications');
  check(pn.status === 200 && pn.body.data.rows.length > 0, 'ولي الأمر بيشوف إشعاراته');

  console.log('\n— إدارة السنتر —');
  const ad = client(base);
  await ad.login('u-adm');
  check((await ad.call('GET', '/api/groups')).body.data.length === 3, 'الإدارة بتشوف كل المجموعات');
  check((await ad.call('GET', '/api/finance')).status === 200, 'الإدارة بتشوف التحصيل');
  check((await ad.call('POST', '/api/homework/hw-1/grade', { studentId: 'u-s2', score: 7 })).status === 403, 'الإدارة ممنوعة تصحح (التصحيح للمدرس)');
  check((await ad.call('GET', '/api/audit')).status === 200, 'الإدارة بتشوف سجل النشاط');
  check((await t.call('GET', '/api/audit')).status === 403, 'المدرس ممنوع من سجل الإدارة');

  console.log('\n— الصفحة نفسها —');
  const page = await fetch(base + '/');
  check(page.status === 200 && (await page.text()).includes('مِنهاج'), 'الصفحة الرئيسية بتتحمل');

  console.log('\n' + pass + ' نجحت، ' + fail + ' فشلت');
  try { fs.unlinkSync(process.env.MINHAJ_STORE); } catch (e) {}
  server.close();
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); server.close(); process.exit(1); });
