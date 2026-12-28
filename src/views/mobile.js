import { doc, esc, I } from './layout.js';
import { money, num, arShortDate } from '../format.js';

function clock(d) {
  const date = new Date(d);
  const h = date.getHours();
  const m = String(date.getMinutes()).padStart(2, '0');
  const suffix = h >= 12 ? 'م' : 'ص';
  const hh = h > 12 ? h - 12 : h === 0 ? 12 : h;
  return `${hh}:${m} ${suffix}`;
}

function shell({ title, subtitle, body, user, active = 'home', home = '/m/member' }) {
  const tabs = [
    [home, 'الرئيسية', I.home, active === 'home'],
    [`${home}?act=1`, 'التنبيهات', I.bell, false],
    [`${home}?act=2`, 'الجدول', I.list, active === 'list'],
    [`${home}?act=3`, 'حسابي', I.user, false],
  ];
  return doc({
    title: `${title} · جيم مانجر`,
    description: subtitle,
    body: `<div class="mobile-stage">
  <div class="device">
    <div class="device-screen">
      <header class="m-head">
        <div class="t">جيم مانجر</div>
        <div class="s">${esc(subtitle)}</div>
      </header>
      <div class="m-body">${body}</div>
      <nav class="m-tabs">
        ${tabs.map(([href, label, icon, on]) => `<a href="${href}" class="${on ? 'on' : ''}" title="${esc(label)}">${icon}</a>`).join('')}
      </nav>
    </div>
  </div>
</div>
<p class="m-note" style="margin-top:14px">${esc(user.name)} · ${esc(user.job_title)} · <a href="/logout" style="color:#4d7c0f">خروج</a></p>`,
  });
}

function qrBox(seed) {
  // deterministic 9x9 block pattern, drawn from the member's id
  const cells = [];
  let s = Number(seed) || 7;
  for (let i = 0; i < 81; i += 1) {
    s = (s * 1103515245 + 12345) % 2147483648;
    cells.push(s % 100 > 46 ? 1 : 0);
  }
  const rects = cells
    .map((v, i) => (v ? `<rect x="${(i % 9) * 4 + 1}" y="${Math.floor(i / 9) * 4 + 1}" width="3.4" height="3.4" rx="0.6" />` : ''))
    .join('');
  return `<svg class="qr" viewBox="0 0 38 38" role="img" aria-label="كود الدخول">${rects}
    <rect x="0.6" y="0.6" width="10" height="10" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.6" />
    <rect x="27.4" y="0.6" width="10" height="10" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.6" />
    <rect x="0.6" y="27.4" width="10" height="10" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.6" />
  </svg>`;
}

function daysLeft(endsAt) {
  if (!endsAt) return 0;
  return Math.max(0, Math.ceil((new Date(endsAt).getTime() - Date.now()) / 86400000));
}

export function memberApp({ user, member, nextClass, workout, kpis, flash = '', error = '', act = '' }) {
  const note = flash
    ? `<div class="alert alert-ok" style="margin:0">${esc(flash)}</div>`
    : error
      ? `<div class="alert alert-error" style="margin:0">${esc(error)}</div>`
      : '';
  const left = daysLeft(member && member.ends_at);

  const body = `${note}
    <div class="m-qr">
      ${qrBox(member ? member.id : 11)}
      <div class="m-qr-t">كود QR للدخول</div>
      <div class="m-qr-s">${member ? `عضوية رقم ${member.id}` : 'عضوية'}</div>
    </div>
    <div class="m-row"><span>اشتراكك: ${left} يوم باقي</span><span class="m-ic">${I.calendar}</span></div>
    <div class="m-row"><span>${nextClass ? `${esc(nextClass.name)} ${esc(clock(nextClass.starts_at))}` : 'لا توجد حصة قادمة'}</span><span class="m-ic">${I.list}</span></div>
    <div class="m-row"><span>${workout ? esc(workout.title) : 'برنامج التمرين'}</span><span class="m-ic">${I.dumbbell}</span></div>
    <form method="post" action="/m/member/book"><button class="m-btn" type="submit">احجز الحصة</button></form>
    <div class="m-row plain" style="background:#fff;border:1px solid #e3e9f1;display:block">
      <div style="font-size:12.5px;color:#6b7a90;margin-bottom:6px">خطتك الحالية</div>
      <div style="font-weight:700;margin-bottom:4px">${member ? esc(member.plan_name) : '—'}</div>
      <div style="font-size:12px;color:#6b7a90">${member ? esc(member.features) : ''}</div>
      <div style="margin-top:10px;font-size:12.5px;color:#6b7a90">${member ? `ينتهي ${esc(arShortDate(member.ends_at))}` : ''}</div>
    </div>
    <div class="m-row plain" style="background:#fff;border:1px solid #e3e9f1;display:block">
      <div style="font-size:12.5px;color:#6b7a90;margin-bottom:8px">برنامج التمرين</div>
      ${workout
        ? `<div style="display:flex;justify-content:space-between;gap:8px;padding:6px 0;border-bottom:1px solid #eef2f7"><span style="font-size:13px">${esc(workout.focus)}</span><span style="font-size:13px;color:#4d7c0f;font-weight:700">${num(workout.days_per_week)} أيام</span></div>
           <div style="display:flex;justify-content:space-between;gap:8px;padding:6px 0"><span style="font-size:13px">المدرب</span><span style="font-size:13px;color:#4d7c0f;font-weight:700">${esc(workout.trainer_name)}</span></div>`
        : '<div style="font-size:13px;color:#6b7a90">لا يوجد برنامج مسجّل</div>'}
    </div>`;

  return shell({
    title: 'تطبيق العضو',
    subtitle: 'العضو · عربي | EN',
    body,
    user,
    active: act ? 'list' : 'home',
    home: '/m/member',
  });
}

export function trainerApp({ user, today, week, clients, members, kpis, flash = '', error = '', act = '' }) {
  const note = flash
    ? `<div class="alert alert-ok" style="margin:0">${esc(flash)}</div>`
    : error
      ? `<div class="alert alert-error" style="margin:0">${esc(error)}</div>`
      : '';
  const first = today[0];
  const booked = today.reduce((sum, c) => sum + c.booked, 0);

  let body;
  if (act === 'checkin') {
    body = `${note}
      <form class="m-form" method="post" action="/m/trainer/checkin">
        <div><label>العضو</label>
          <select name="member_id" required>${members.map((m) => `<option value="${m.id}">${esc(m.name)} — ${esc(m.plan_name)}</option>`).join('')}</select>
        </div>
        <div><label>طريقة التسجيل</label>
          <select name="method"><option>يدوي</option><option>QR</option><option>التطبيق</option></select>
        </div>
        <button class="m-btn" type="submit">تأكيد الحضور</button>
        <a class="m-note" href="/m/trainer">إلغاء</a>
      </form>`;
  } else {
    body = `${note}
      <div class="m-row"><span>${first ? `${esc(first.name)} ${esc(clock(first.starts_at))}` : 'لا توجد حصة النهاردة'}</span><span class="m-ic">${I.list}</span></div>
      <div class="m-row"><span>${num(booked)} متدرب محجوز النهاردة</span><span class="m-ic">${I.users}</span></div>
      <div class="m-row"><span>${num(clients)} متدرب في خططك</span><span class="m-ic">${I.dumbbell}</span></div>
      <div class="m-row"><span>${num(week.length)} حصة في جدولك</span><span class="m-ic">${I.calendar}</span></div>
      <a class="m-btn" href="/m/trainer?act=checkin">سجّل الحضور</a>
      <div class="m-row plain" style="background:#fff;border:1px solid #e3e9f1;display:block">
        <div style="font-size:12.5px;color:#6b7a90;margin-bottom:8px">حصص النهاردة</div>
        ${today.length
          ? today
              .map(
                (c) => `<div style="display:flex;justify-content:space-between;gap:8px;padding:6px 0;border-bottom:1px solid #eef2f7">
            <span style="font-size:13px">${esc(c.name)} · ${esc(c.room)}</span>
            <span style="font-size:13px;color:#4d7c0f;font-weight:700">${num(c.booked)}/${num(c.capacity)}</span>
          </div>`
              )
              .join('')
          : '<div style="font-size:13px;color:#6b7a90">مفيش حصص النهاردة</div>'}
      </div>`;
  }

  return shell({
    title: 'تطبيق المدرب',
    subtitle: 'المدرب · عربي | EN',
    body,
    user,
    active: act === 'checkin' ? 'list' : 'home',
    home: '/m/trainer',
  });
}
