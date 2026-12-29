import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { one, all, run, isSeeded } from './src/db.js';
import { seed } from './src/seed.js';
import { verifyPassword, hashPassword, signSession, readSession } from './src/auth.js';
import { setLang, langFromRequest, setPath, langCookie } from './src/i18n.js';
import * as q from './src/queries.js';
import { landingPage } from './src/views/landing.js';
import { loginPage } from './src/views/login.js';
import { doc } from './src/views/layout.js';
import * as admin from './src/views/admin.js';
import { getLang } from './src/i18n.js';
import { memberApp, trainerApp } from './src/views/mobile.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, 'public');
const PORT = Number(process.env.PORT || 3000);

if (!isSeeded()) {
  seed();
  console.log('seeded demo database');
}

// the demo-data footer line is gone from every surface; clean existing databases too
run("UPDATE settings SET value = 'كل الحقوق محفوظة.' WHERE key = 'footer_note' AND value LIKE '%تجريبية%'"); // footer_note_migrated

const MIME = {
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

function parseCookies(header = '') {
  const out = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx > -1) out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
  }
  return out;
}

function currentUser(req) {
  const token = parseCookies(req.headers.cookie || '').gm_session;
  const session = readSession(token);
  if (!session) return null;
  return one('SELECT * FROM users WHERE id = ?', session.uid) || null;
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (c) => {
      raw += c;
      if (raw.length > 1e6) req.destroy();
    });
    req.on('end', () => resolve(new URLSearchParams(raw)));
    req.on('error', reject);
  });
}

let langCookieHeader = null;

function redirect(res, location, headers = {}) {
  const extra = langCookieHeader ? { 'Set-Cookie': langCookieHeader } : {};
  const merged = { ...extra, ...headers };
  if (extra['Set-Cookie'] && headers['Set-Cookie']) merged['Set-Cookie'] = [extra['Set-Cookie'], headers['Set-Cookie']];
  res.writeHead(302, { Location: location, ...merged });
  res.end();
}

function errorShell(status, mark) {
  const en = getLang() === 'en';
  const dir = en ? 'ltr' : 'rtl';
  const title = status === 404 ? (en ? 'Page not found' : 'الصفحة غير موجودة') : (en ? 'Something went wrong' : 'خطأ غير متوقع');
  const body = status === 404
    ? (en ? 'This link does not exist or has moved. Start again from the home page.' : 'الرابط ده مش موجود أو اتنقل. ارجع للرئيسية وابدأ من هناك.')
    : (en ? 'That did not go through. Try again, and contact support if it keeps happening.' : 'العملية ما تمتش. جرّب تاني، ولو المشكلة كررت كلّم الدعم.');
  return `<!doctype html><html lang="${en ? 'en' : 'ar'}" dir="${dir}"><head><meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${title}</title>
<style>body{font-family:system-ui,-apple-system,'Segoe UI',sans-serif;background:#f6f8fc;color:#0f172a;display:grid;place-items:center;min-height:100vh;margin:0;padding:24px}
.box{background:#fff;border:1px solid #e3e9f1;border-radius:16px;padding:28px 32px;max-width:460px;text-align:center;box-shadow:0 18px 40px rgba(15,23,42,.08)}
.mark{display:flex;justify-content:center;margin-bottom:14px}
h1{font-size:20px;margin:0 0 8px}p{margin:0;color:#475569;line-height:1.7;font-size:14px}
a{display:inline-block;margin-top:18px;color:#0f766e;font-weight:600;text-decoration:none}</style></head>
<body><div class="box"><div class="mark">${mark}</div><h1>${title}</h1>
<p>${body}</p>
<a href="/">${en ? 'Back to home' : 'رجوع للرئيسية'}</a></div></body></html>`;
}

const ERROR_MARK = `<svg width="44" height="44" viewBox="0 0 40 40" role="img" aria-label="Gym Manager"><rect width="40" height="40" rx="11" fill="#1d231a"/><rect x="8" y="17" width="4" height="6" rx="1.6" fill="#ffffff"/><rect x="28" y="17" width="4" height="6" rx="1.6" fill="#ffffff"/><rect x="13" y="14.5" width="4" height="11" rx="1.8" fill="#ffffff"/><rect x="23" y="14.5" width="4" height="11" rx="1.8" fill="#ffffff"/><path d="M17 20h6" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round"/></svg>`;

function notFoundPage() {
  return errorShell(404, ERROR_MARK);
}

function errorPage() {
  return errorShell(500, ERROR_MARK);
}


function sendHtml(res, html, status = 200) {
  const headers = { 'Content-Type': 'text/html; charset=utf-8' };
  if (langCookieHeader) headers['Set-Cookie'] = langCookieHeader;
  res.writeHead(status, headers);
  res.end(html);
}

function serveStatic(req, res, pathname) {
  const file = path.join(PUBLIC_DIR, pathname.replace(/^\/+/, ''));
  if (!file.startsWith(PUBLIC_DIR) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) return false;
  const ext = path.extname(file);
  const body = fs.readFileSync(file);
  res.writeHead(200, {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Cache-Control': ext === '.woff2' ? 'public, max-age=31536000, immutable' : 'public, max-age=60',
    'Content-Length': body.length,
  });
  res.end(body);
  return true;
}

function homeFor(user) {
  if (!user) return '/login';
  if (user.role === 'staff') return '/m/trainer';
  if (user.role === 'member') return '/m/member';
  return '/app';
}

async function handleRequest(req, res) {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  let pathname;
  try { pathname = decodeURIComponent(url.pathname); } catch { pathname = url.pathname; }
  const msg = url.searchParams.get('msg') || '';
  const err = url.searchParams.get('err') || '';

  const lang = setLang(langFromRequest(req, url));
  langCookieHeader = url.searchParams.has('lang') ? langCookie(lang) : null;
  const cleanParams = new URLSearchParams(url.search);
  cleanParams.delete('lang');
  const cleanQs = cleanParams.toString();
  setPath(pathname + (cleanQs ? `?${cleanQs}` : ''));

  if (pathname === '/api/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, members: one('SELECT count(*) AS n FROM members').n }));
    return;
  }

  if (serveStatic(req, res, pathname)) return;

  const user = currentUser(req);

  try {
    if (pathname === '/' && req.method === 'GET') {
      sendHtml(
        res,
        landingPage({
          kpis: q.kpis(),
          series: q.attendanceSeries(14),
          classes: q.classesToday(8).length ? q.classesToday(8) : q.classesList(4),
          plans: q.plans(),
          trainers: q.trainersList(),
        })
      );
      return;
    }

    if (pathname === '/login' && req.method === 'GET') {
      if (user) return redirect(res, homeFor(user));
      sendHtml(res, loginPage({ kpis: q.kpis(), next: url.searchParams.get('next') || '' }));
      return;
    }

    if (pathname === '/login' && req.method === 'POST') {
      const body = await readBody(req);
      const email = String(body.get('email') || '').trim().toLowerCase();
      const found = one('SELECT * FROM users WHERE lower(email) = ?', email);
      if (!found || !verifyPassword(String(body.get('password') || ''), found.password_hash)) {
        sendHtml(res, loginPage({ error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة', kpis: q.kpis(), next: String(body.get('next') || '') }), 401);
        return;
      }
      const token = signSession({ uid: found.id, exp: Date.now() + 7 * 86400000 });
      redirect(res, body.get('next') || homeFor(found), {
        'Set-Cookie': `gm_session=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${7 * 86400}`,
      });
      return;
    }

    if (pathname.startsWith('/login/demo/') && req.method === 'GET') {
      if (process.env.DISABLE_QUICK_LOGIN === '1') return redirect(res, '/login');
      const DEMO_EMAIL = { admin: 'admin@gymmanager.app', staff: 'trainer@gymmanager.app', member: 'member@gymmanager.app' };
      const target = one('SELECT * FROM users WHERE email = ?', DEMO_EMAIL[pathname.split('/').pop()] || '');
      if (!target) return redirect(res, '/login');
      const token = signSession({ uid: target.id, exp: Date.now() + 7 * 86400000 });
      redirect(res, homeFor(target), {
        'Set-Cookie': `gm_session=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${7 * 86400}`,
      });
      return;
    }

    if (pathname === '/logout') {
      redirect(res, '/', { 'Set-Cookie': 'gm_session=; Path=/; HttpOnly; Max-Age=0' });
      return;
    }

    if (pathname.startsWith('/app')) {
      if (!user) return redirect(res, `/login?next=${encodeURIComponent(pathname)}`);
      if (user.role !== 'admin') return redirect(res, homeFor(user));

      if (pathname === '/app/members' && req.method === 'POST') {
        const body = await readBody(req);
        const name = String(body.get('name') || '').trim();
        const phone = String(body.get('phone') || '').trim();
        const city = String(body.get('city') || '').trim();
        const gender = String(body.get('gender') || 'ذكر');
        const planId = Number(body.get('plan_id'));
        const status = String(body.get('status') || 'نشط');
        const plan = one('SELECT * FROM plans WHERE id = ?', planId);
        if (!name || !phone || !city || !plan) {
          redirect(res, `/app/members?err=${encodeURIComponent('لازم تكتب الاسم والموبايل والمدينة وتختار خطة')}`);
          return;
        }
        const joined = new Date().toISOString().slice(0, 10);
        const info = run('INSERT INTO members (name, phone, city, gender, plan_id, status, joined_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
          name, phone, city, gender, plan.id, status, joined);
        const memberId = Number(info.lastInsertRowid);
        const starts = new Date();
        const ends = new Date(starts);
        ends.setMonth(ends.getMonth() + Number(plan.months));
        run('INSERT INTO subscriptions (member_id, plan_id, starts_at, ends_at, status, amount) VALUES (?, ?, ?, ?, ?, ?)',
          memberId, plan.id, starts.toISOString().slice(0, 10), ends.toISOString().slice(0, 10), status === 'نشط' ? 'نشط' : 'موقوف', plan.price);
        redirect(res, `/app/members?msg=${encodeURIComponent(`تم إضافة العضو ${name}`)}`);
        return;
      }

      if (pathname === '/app/members/delete' && req.method === 'POST') {
        const body = await readBody(req);
        const id = Number(body.get('id'));
        const member = one('SELECT * FROM members WHERE id = ?', id);
        if (!member) {
          redirect(res, `/app/members?err=${encodeURIComponent('العضو غير موجود')}`);
          return;
        }
        const payments = one('SELECT count(*) AS n FROM payments WHERE member_id = ?', id).n;
        const visits = one('SELECT count(*) AS n FROM attendance WHERE member_id = ?', id).n;
        if (payments || visits) {
          redirect(res, `/app/members?err=${encodeURIComponent(`العضو ${member.name} عليه ${payments} دفعة و${visits} حضور، أوقف عضويته بدل حذفها`)}`);
          return;
        }
        for (const table of ['class_bookings', 'workouts', 'subscriptions']) {
          run(`DELETE FROM ${table} WHERE member_id = ?`, id);
        }
        run('DELETE FROM members WHERE id = ?', id);
        redirect(res, `/app/members?msg=${encodeURIComponent(`تم حذف العضو ${member.name}`)}`);
        return;
      }

      if (pathname === '/app/admin/users' && req.method === 'POST') {
        const body = await readBody(req);
        const name = String(body.get('name') || '').trim();
        const email = String(body.get('email') || '').trim().toLowerCase();
        const password = String(body.get('password') || '');
        const role = String(body.get('role') || 'staff');
        const jobTitle = String(body.get('job_title') || '').trim();
        if (!name || !email || password.length < 8 || !jobTitle || !['admin', 'staff'].includes(role)) {
          redirect(res, `/app/admin?err=${encodeURIComponent('راجع البيانات: كلمة المرور 8 أحرف على الأقل، وكل الحقول مطلوبة')}`);
          return;
        }
        if (one('SELECT id FROM users WHERE lower(email) = ?', email)) {
          redirect(res, `/app/admin?err=${encodeURIComponent('البريد الإلكتروني مستخدم بالفعل')}`);
          return;
        }
        run('INSERT INTO users (name, email, password_hash, role, job_title) VALUES (?, ?, ?, ?, ?)',
          name, email, hashPassword(password), role, jobTitle);
        redirect(res, `/app/admin?msg=${encodeURIComponent(`تم إضافة المستخدم ${name}، ويقدر يدخل ببياناته على طول`)}`);
        return;
      }

      if (pathname === '/app/admin/users/delete' && req.method === 'POST') {
        const body = await readBody(req);
        const id = Number(body.get('id'));
        const target = one('SELECT * FROM users WHERE id = ?', id);
        if (!target) {
          redirect(res, `/app/admin?err=${encodeURIComponent('المستخدم غير موجود')}`);
          return;
        }
        if (target.id === user.id) {
          redirect(res, `/app/admin?err=${encodeURIComponent('لا يمكن حذف الحساب المسجل به الآن')}`);
          return;
        }
        if (target.role === 'admin') {
          const admins = one("SELECT count(*) AS n FROM users WHERE role = 'admin'").n;
          if (admins <= 1) {
            redirect(res, `/app/admin?err=${encodeURIComponent('لا يمكن حذف آخر مدير في النظام')}`);
            return;
          }
        }
        run('DELETE FROM users WHERE id = ?', id);
        redirect(res, `/app/admin?msg=${encodeURIComponent(`تم حذف المستخدم ${target.name}`)}`);
        return;
      }

      if (pathname === '/app') {
        sendHtml(res, admin.dashboardPage({
          user,
          kpis: q.kpis(),
          series: q.attendanceSeries(14),
          classes: q.classesToday(8),
          checkins: q.recentCheckins(7),
          renewals: q.subscriptionsList(7, 'soon'),
          flash: msg,
        }));
        return;
      }

      if (pathname === '/app/members') {
        const status = url.searchParams.get('status') || '';
        let page = Math.max(1, Number(url.searchParams.get('page') || 1));
        const pageSize = 60;
        let memberRows = q.membersList(pageSize, status, (page - 1) * pageSize);
        const lastPage = Math.max(1, Math.ceil((memberRows.total || 0) / pageSize));
        if (page > lastPage) { page = lastPage; memberRows = q.membersList(pageSize, status, (page - 1) * pageSize); }
        sendHtml(res, admin.membersPage({
          user,
          members: memberRows, page, pageSize,
          statuses: q.memberStatuses(),
          plans: q.plans(),
          status,
          flash: msg,
          error: err,
        }));
        return;
      }

      if (pathname === '/app/plans') {
        sendHtml(res, admin.plansPage({ user, plans: q.plans(), flash: msg }));
        return;
      }

      if (pathname === '/app/subscriptions') {
        const filter = url.searchParams.get('filter') || '';
        let page = Math.max(1, Number(url.searchParams.get('page') || 1));
        const pageSize = 60;
        let subRows = q.subscriptionsList(pageSize, filter, (page - 1) * pageSize);
        const lastPage = Math.max(1, Math.ceil((subRows.total || 0) / pageSize));
        if (page > lastPage) { page = lastPage; subRows = q.subscriptionsList(pageSize, filter, (page - 1) * pageSize); }
        sendHtml(res, admin.subscriptionsPage({
          user,
          subs: subRows, page, pageSize,
          filter,
          kpis: q.kpis(),
          flash: msg,
        }));
        return;
      }

      if (pathname === '/app/attendance') {
        let page = Math.max(1, Number(url.searchParams.get('page') || 1));
        const pageSize = 60;
        let attRows = q.attendanceList(pageSize, 0, (page - 1) * pageSize);
        const lastPage = Math.max(1, Math.ceil((attRows.total || 0) / pageSize));
        if (page > lastPage) { page = lastPage; attRows = q.attendanceList(pageSize, 0, (page - 1) * pageSize); }
        sendHtml(res, admin.attendancePage({
          user,
          rows: attRows, page, pageSize,
          hours: q.attendanceByHour(),
          methods: q.methodBreakdown(),
          kpis: q.kpis(),
          flash: msg,
        }));
        return;
      }

      if (pathname === '/app/classes') {
        let page = Math.max(1, Number(url.searchParams.get('page') || 1));
        const pageSize = 60;
        let classRows = q.classesList(pageSize, 0, (page - 1) * pageSize);
        const lastPage = Math.max(1, Math.ceil((classRows.total || 0) / pageSize));
        if (page > lastPage) { page = lastPage; classRows = q.classesList(pageSize, 0, (page - 1) * pageSize); }
        sendHtml(res, admin.classesPage({ user, rows: classRows, page, pageSize, flash: msg }));
        return;
      }

      if (pathname === '/app/workouts') {
        sendHtml(res, admin.workoutsPage({ user, rows: q.workoutsList(60), flash: msg }));
        return;
      }

      if (pathname === '/app/payments') {
        let page = Math.max(1, Number(url.searchParams.get('page') || 1));
        const pageSize = 50;
        let payRows = q.paymentsList(pageSize, '', (page - 1) * pageSize);
        const lastPage = Math.max(1, Math.ceil((payRows.total || 0) / pageSize));
        if (page > lastPage) { page = lastPage; payRows = q.paymentsList(pageSize, '', (page - 1) * pageSize); }
        sendHtml(res, admin.paymentsPage({
          user,
          rows: payRows, page, pageSize,
          methods: q.paymentMethods(),
          kpis: q.kpis(),
          flash: msg,
        }));
        return;
      }

      if (pathname === '/app/reports') {
        sendHtml(res, admin.reportsPage({
          user,
          kpis: q.kpis(),
          revenue: q.revenueByMonth(6),
          signups: q.signupsByMonth(6),
          plans: q.planBreakdown(),
          series: q.attendanceSeries(14),
          methods: q.paymentMethods(),
        }));
        return;
      }

      if (pathname === '/app/admin') {
        if (req.method === 'POST') {
          const body = await readBody(req);
          for (const key of ['company_name', 'branch_name', 'phone', 'address', 'open_hours']) {
            const value = String(body.get(key) || '').trim();
            if (value) run('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', key, value);
          }
          redirect(res, `/app/admin?msg=${encodeURIComponent('تم حفظ الإعدادات')}`);
          return;
        }
        sendHtml(res, admin.adminPage({
          user,
          settings: q.settingsAll(),
          kpis: q.kpis(),
          users: all('SELECT * FROM users ORDER BY id'),
          flash: msg,
          error: err,
        }));
        return;
      }

      sendHtml(res, notFoundPage(), 404);
      return;
    }

    if (pathname.startsWith('/m/member')) {
      if (!user) return redirect(res, '/login?next=/m/member');
      if (user.role !== 'member' && user.role !== 'admin') return redirect(res, homeFor(user));
      const member = q.memberFor(user);

      if (pathname === '/m/member/book' && req.method === 'POST') {
        if (!member) return redirect(res, '/m/member?err=' + encodeURIComponent('مفيش عضوية مرتبطة بالحساب'));
        const nextClass = q.memberNextClass(member.id);
        if (!nextClass) return redirect(res, '/m/member?err=' + encodeURIComponent('مفيش حصص متاحة للحجز'));
        run(
          "INSERT INTO class_bookings (class_id, member_id, booked_at, status) VALUES (?, ?, ?, 'مؤكد')",
          nextClass.id,
          member.id,
          new Date().toISOString()
        );
        redirect(res, `/m/member?msg=${encodeURIComponent(`تم حجز حصة ${nextClass.name}`)}`);
        return;
      }

      sendHtml(res, memberApp({
        user,
        member,
        nextClass: member ? q.memberNextClass(member.id) : null,
        workout: member ? q.memberWorkout(member.id) : null,
        kpis: q.kpis(),
        act: url.searchParams.get('act') || '',
        flash: msg,
        error: err,
      }));
      return;
    }

    if (pathname.startsWith('/m/trainer')) {
      if (!user) return redirect(res, '/login?next=/m/trainer');
      if (user.role !== 'staff' && user.role !== 'admin') return redirect(res, homeFor(user));

      if (pathname === '/m/trainer/checkin' && req.method === 'POST') {
        const body = await readBody(req);
        const memberId = Number(body.get('member_id'));
        const member = one('SELECT name FROM members WHERE id = ?', memberId);
        if (!member) return redirect(res, '/m/trainer?err=' + encodeURIComponent('العضو غير موجود'));
        q.logAttendance(memberId, String(body.get('method') || 'يدوي'));
        redirect(res, `/m/trainer?msg=${encodeURIComponent(`تم تسجيل حضور ${member.name}`)}`);
        return;
      }

      sendHtml(res, trainerApp({
        user,
        today: q.trainerToday(user.name),
        week: q.trainerWeek(user.name),
        clients: q.trainerClients(user.name),
        members: q.membersList(120),
        kpis: q.kpis(),
        act: url.searchParams.get('act') || '',
        flash: msg,
        error: err,
      }));
      return;
    }

    sendHtml(res, notFoundPage(), 404);
  } catch (error) {
    console.error(error);
    sendHtml(res, errorPage(), 500);
  }
}

const server = http.createServer((req, res) => {
  handleRequest(req, res).catch((e) => {
    console.error('[error]', req.method, req.url, e && e.message);
    if (res.headersSent) { try { res.end(); } catch {} return; }
    sendHtml(res, errorPage(), 500);
  });
});

server.listen(PORT, () => console.log(`Gym Manager running on http://localhost:${PORT}`));
