import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { one, all, run, isSeeded } from './src/db.js';
import { seed } from './src/seed.js';
import { verifyPassword, signSession, readSession } from './src/auth.js';
import * as q from './src/queries.js';
import { landingPage } from './src/views/landing.js';
import { loginPage } from './src/views/login.js';
import { doc } from './src/views/layout.js';
import * as admin from './src/views/admin.js';
import { memberApp, trainerApp } from './src/views/mobile.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, 'public');
const PORT = Number(process.env.PORT || 3000);

if (!isSeeded()) {
  seed();
  console.log('seeded demo database');
}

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

function redirect(res, location, headers = {}) {
  res.writeHead(302, { Location: location, ...headers });
  res.end();
}

function sendHtml(res, html, status = 200) {
  res.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8' });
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

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = decodeURIComponent(url.pathname);
  const msg = url.searchParams.get('msg') || '';
  const err = url.searchParams.get('err') || '';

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
          classes: q.classesToday(8),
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
        sendHtml(res, loginPage({ error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة', kpis: q.kpis() }), 401);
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
      const target = one('SELECT * FROM users WHERE role = ?', pathname.split('/').pop());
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
        sendHtml(res, admin.membersPage({
          user,
          members: q.membersList(60, status),
          statuses: q.memberStatuses(),
          status,
          flash: msg,
        }));
        return;
      }

      if (pathname === '/app/plans') {
        sendHtml(res, admin.plansPage({ user, plans: q.plans(), flash: msg }));
        return;
      }

      if (pathname === '/app/subscriptions') {
        const filter = url.searchParams.get('filter') || '';
        sendHtml(res, admin.subscriptionsPage({
          user,
          subs: q.subscriptionsList(60, filter),
          filter,
          kpis: q.kpis(),
          flash: msg,
        }));
        return;
      }

      if (pathname === '/app/attendance') {
        sendHtml(res, admin.attendancePage({
          user,
          rows: q.attendanceList(60),
          hours: q.attendanceByHour(),
          methods: q.methodBreakdown(),
          kpis: q.kpis(),
          flash: msg,
        }));
        return;
      }

      if (pathname === '/app/classes') {
        sendHtml(res, admin.classesPage({ user, rows: q.classesList(60), flash: msg }));
        return;
      }

      if (pathname === '/app/workouts') {
        sendHtml(res, admin.workoutsPage({ user, rows: q.workoutsList(60), flash: msg }));
        return;
      }

      if (pathname === '/app/payments') {
        sendHtml(res, admin.paymentsPage({
          user,
          rows: q.paymentsList(50),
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
        }));
        return;
      }

      sendHtml(res, doc({ title: 'غير موجود', body: '<p style="padding:40px">الصفحة غير موجودة</p>' }), 404);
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

    sendHtml(res, doc({
      title: 'غير موجود · جيم مانجر',
      body: `<div style="min-height:100vh;display:grid;place-items:center;text-align:center;padding:30px">
        <div><h1 style="font-size:34px">404</h1><p style="color:#6b7a90;margin:8px 0 18px">الصفحة غير موجودة</p>
        <a class="btn" href="/">الرئيسية</a></div></div>`,
    }), 404);
  } catch (error) {
    console.error(error);
    sendHtml(res, doc({
      title: 'خطأ',
      body: `<div style="padding:40px"><h1>حدث خطأ</h1><p style="color:#6b7a90">${String(error.message)}</p><a class="btn" href="/">الرئيسية</a></div>`,
    }), 500);
  }
});

server.listen(PORT, () => console.log(`Gym Manager running on http://localhost:${PORT}`));
