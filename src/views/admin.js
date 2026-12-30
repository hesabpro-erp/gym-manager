import { unit } from '../plural.js';
import { adminShell, esc, I, flashBlock } from './layout.js';
import { isEn } from '../i18n.js';
import { money, num, cur, arDate, arShortDate, arDateTime, clockOf, tickDate, monthLabel, arCount } from '../format.js';

// Numbers, money and ranges are isolated so bidi cannot move separators or the
// currency run. Never put Arabic words inside these spans.
const nz = (v) => `<span class="nz">${v}</span>`;
const amt = (v) => `<span class="amt"><span class="pv">${num(v)}</span><span class="pc">${cur()}</span></span>`;

function kpi(label, value, hint = '', tone = '') {
  return `<div class="kpi"><div class="l">${esc(label)}</div><div class="num ${tone}">${value}</div><div class="h">${esc(hint)}</div></div>`;
}

function clock(d) {
  return clockOf(d);
}

function bars(series, key = 'count', fmt = (v) => num(v), mode = 'day') {
  const max = Math.max(...series.map((s) => s[key]), 1);
  const cap = (d) => (mode === 'month' ? monthLabel(d) : String(new Date(d).getDate()));
  const tip = (d) => (mode === 'month' ? monthLabel(d) : arShortDate(d));
  return `<div class="chart">
    ${series
      .map((s) => {
        const h = Math.max(4, Math.round((s[key] / max) * 100));
        const d = s.date || s.from;
        return `<div class="col" title="${esc(tip(d))} · ${esc(fmt(s[key]))}">
          <div class="bar" style="height:${h}%"></div>
          <div class="cap">${esc(cap(d))}</div>
        </div>`;
      })
      .join('')}
  </div>`;
}

function capacityBar(booked, capacity) {
  const p = Math.min(100, Math.round((booked / capacity) * 100));
  return `<div class="cap-bar"><span style="width:${p}%"></span></div><span class="cell-muted" style="font-size:12.5px">${num(booked)} / ${num(capacity)}</span>`;
}

function daysUntil(dateStr) {
  return Math.max(0, Math.ceil((new Date(dateStr).getTime() - Date.now()) / 86400000));
}

export function dashboardPage({ user, kpis, series, classes, checkins, renewals, flash }) {
  const body = `${flashBlock(flash)}
  <div class="kpi-grid four">
    ${kpi('الأعضاء', num(kpis.members), `${num(kpis.activeMembers)} عضوية نشطة`)}
    ${kpi('حضور اليوم', num(kpis.todayAttendance), isEn() ? `${num(kpis.classesToday)} classes today` : `${arCount(kpis.classesToday, 'حصة', 'حصتان', 'حصص', 'حصة')} النهاردة`, 'green')}
    ${kpi('تجديد قريب', num(kpis.renewals), 'خلال 14 يوم', kpis.renewals ? 'amber' : '')}
    ${kpi('إيراد الشهر', money(kpis.revenueMonth), `النهاردة ${money(kpis.revenueToday)}`)}
  </div>

  <div class="grid-2" style="margin-top:16px;align-items:start">
    <div class="card">
      <div class="card-head"><h3>الأداء خلال 14 يوم</h3><span class="chip">${num(series.reduce((a, s) => a + s.count, 0))} حضور</span></div>
      ${bars(series)}
    </div>
    <div class="card">
      <div class="card-head"><h3>حصص اليوم</h3><a class="btn btn-sm btn-ghost" href="/app/classes">كل الحصص</a></div>
      ${classes
        .map(
          (c) => `<div class="activity-row"><span class="cell-icon">${I.list}</span>
            <div><div class="cell-strong">${esc(c.name)} · ${esc(c.room)}</div>
            <div class="cell-muted">${esc(clock(c.starts_at))} · ${esc(c.coach)} · ${num(c.duration_min)} دقيقة</div></div>
            <span class="chip" style="margin-inline-start:auto">${num(c.booked)}/${num(c.capacity)}</span></div>`
        )
        .join('')}
    </div>
  </div>

  <div class="grid-2" style="margin-top:16px;align-items:start">
    <div class="card">
      <div class="card-head"><h3>آخر تسجيل حضور</h3><a class="btn btn-sm btn-ghost" href="/app/attendance">سجل الحضور</a></div>
      <div class="table-wrap">
        <table class="data">
          <thead><tr><th>العضو</th><th>الخطة</th><th>الوقت</th><th>الطريقة</th></tr></thead>
          <tbody>
            ${checkins
              .map(
                (a) => `<tr>
                  <td class="cell-strong">${esc(a.member_name)}</td>
                  <td>${esc(a.plan_name)}</td>
                  <td>${esc(clock(a.checked_in_at))}</td>
                  <td><span class="badge badge-soft">${esc(a.method)}</span></td>
                </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </div>
    <div class="card">
      <div class="card-head"><h3>تجديدات قريبة</h3><a class="btn btn-sm btn-ghost" href="/app/subscriptions?filter=soon">الكل</a></div>
      <div class="table-wrap">
        <table class="data">
          <thead><tr><th>العضو</th><th>الخطة</th><th>ينتهي</th><th>باقي</th></tr></thead>
          <tbody>
            ${renewals
              .map(
                (s) => `<tr>
                  <td class="cell-strong">${esc(s.member_name)}</td>
                  <td>${esc(s.plan_name)}</td>
                  <td class="cell-muted">${esc(arShortDate(s.ends_at))}</td>
                  <td>${daysUntil(s.ends_at) <= 3 ? `<span class="badge badge-red">${num(daysUntil(s.ends_at))} يوم</span>` : `<span class="badge badge-soft">${num(daysUntil(s.ends_at))} يوم</span>`}</td>
                </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </div>
  </div>`;

  return adminShell({ user, active: '/app', title: 'لوحة التحكم', subtitle: 'ملخص الجيم — فرع أسيوط', body });
}

// One pager for every list: previous, next, the page and the number of pages,
// carrying the filters and the language so page 3 of a filtered list stays filtered.
function pager({ page = 1, pageSize = 20, total = 0, filters = {}, base = '' }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1) return '';
  const link = (target) => {
    const qs = new URLSearchParams();
    for (const [key, value] of Object.entries(filters)) if (value) qs.set(key, value);
    if (target > 1) qs.set('page', String(target));
    if (isEn()) qs.set('lang', 'en');
    const q = qs.toString();
    return q ? `${base}?${q}` : base;
  };
  const prev = page > 1
    ? `<a class="btn btn-sm btn-outline" href="${link(page - 1)}">${isEn() ? 'Previous' : 'السابق'}</a>`
    : `<span class="btn btn-sm btn-outline" aria-disabled="true" style="opacity:.45;pointer-events:none">${isEn() ? 'Previous' : 'السابق'}</span>`;
  const next = page < pages
    ? `<a class="btn btn-sm btn-outline" href="${link(page + 1)}">${isEn() ? 'Next' : 'التالي'}</a>`
    : `<span class="btn btn-sm btn-outline" aria-disabled="true" style="opacity:.45;pointer-events:none">${isEn() ? 'Next' : 'التالي'}</span>`;
  const label = isEn() ? `Page ${num(page)} of ${num(pages)}` : `صفحة ${num(page)} من ${num(pages)}`;
  return `<div class="pager" style="display:flex;gap:10px;align-items:center;justify-content:center;padding:14px 0">${prev}<span class="muted">${label}</span>${next}</div>`;
}

function resultCount(rows) {
  const total = rows.total == null ? rows.length : rows.total;
  return isEn() ? `showing ${num(rows.length)} of ${num(total)}` : `بتعرض ${num(rows.length)} من ${num(total)}`;
}

function totalTitle(rows, forms) {
  const total = rows.total == null ? rows.length : rows.total;
  const word = unit(total, { ...forms, english: isEn() });
  // The dual already means two, so it stands on its own in Arabic.
  return total === 2 && !isEn() ? word : `${num(total)} ${word}`;
}

export function membersPage({ user, members, statuses, plans, status = '', flash, error = '', page = 1, pageSize = 60 }) {
  const body = `${flashBlock(flash, error)}
  <div class="card">
    <div class="card-head"><h3>إضافة عضو</h3></div>
    <form method="post" action="/app/members" class="form-grid">
      <div class="field"><label>الاسم</label><input name="name" required maxlength="80" placeholder="اسم العضو" /></div>
      <div class="field"><label>الموبايل</label><input name="phone" dir="ltr" required maxlength="20" placeholder="0100 000 0000" /></div>
      <div class="field"><label>المدينة</label><input name="city" required maxlength="40" placeholder="أسيوط" /></div>
      <div class="field"><label>النوع</label><select name="gender"><option value="ذكر">ذكر</option><option value="أنثى">أنثى</option></select></div>
      <div class="field"><label>الخطة</label><select name="plan_id">${plans.map((p) => `<option value="${p.id}">${esc(p.name)} · ${money(p.price)}</option>`).join('')}</select></div>
      <div class="field"><label>الحالة</label><select name="status"><option value="نشط">نشط</option><option value="متوقف">متوقف</option></select></div>
      <div class="field form-grid-action"><button class="btn" type="submit">${I.plus}<span>إضافة العضو</span></button></div>
    </form>
  </div>
  <div class="filters">
    <a class="chip${status ? '' : ' on'}" href="/app/members">الكل</a>
    ${statuses.map((s) => `<a class="chip${status === s.status ? ' on' : ''}" href="/app/members?status=${encodeURIComponent(s.status)}">${esc(s.status)} · ${num(s.n)}</a>`).join('')}
  </div>
  <div class="card">
    <div class="card-head"><h3>الأعضاء · ${esc(totalTitle(members, { one: 'عضو', two: 'عضوان', few: 'أعضاء', many: 'عضو', enOne: 'member', enMany: 'members' }))}</h3><span class="chip">${esc(resultCount(members))}</span></div>
    <div class="table-wrap">
      <table class="data">
        <thead><tr><th>الاسم</th><th>الموبايل</th><th>المدينة</th><th>الخطة</th><th>الاشتراك ينتهي</th><th>الحالة</th><th>تاريخ الانضمام</th><th></th></tr></thead>
        <tbody>
          ${members
            .map(
              (m) => `<tr>
                <td class="cell-strong">${esc(m.name)}</td>
                <td dir="ltr">${esc(m.phone)}</td>
                <td>${esc(m.city)}</td>
                <td><span class="badge badge-soft">${esc(m.plan_name)}</span></td>
                <td class="cell-muted">${m.ends_at ? esc(arDate(m.ends_at)) : '—'}</td>
                <td>${m.status === 'نشط' ? '<span class="badge badge-ok">نشط</span>' : '<span class="badge badge-red">متوقف</span>'}</td>
                <td class="cell-muted">${esc(arDate(m.joined_at))}</td>
                <td class="cell-actions"><button class="icon-btn danger" type="button" data-delete="/app/members/delete" data-id="${m.id}" data-name="${esc(m.name)}" title="حذف العضو" aria-label="حذف ${esc(m.name)}">${I.trash}</button></td>
              </tr>`
            )
            .join('')}
        </tbody>
      </table>
    </div>
    ${pager({ page, pageSize, total: members.total || members.length, filters: {}, base: '/app/members' })}
  </div>`;
  return adminShell({ user, active: '/app/members', title: 'الأعضاء', subtitle: 'كل عضويات الجيم وبياناتها', body });
}

export function plansPage({ user, plans, flash }) {
  const baseline = (plans.find((p) => p.months === 1) || {}).price || null;
  // Savings are computed from this card's own price against the monthly plan,
  // never taken from the seeded label.
  const savePct = (p) => (baseline && p.months > 1 ? Math.round((1 - p.price / p.months / baseline) * 100) : null);
  const body = `${flashBlock(flash)}
  <div class="plan-grid">
    ${plans
      .map((p) => {
        const sv = savePct(p);
        const per = p.months === 1 ? 'شهر' : 'شهور';
        const tagHtml = /^توفير/.test(p.tag) && sv !== null ? `توفير ${nz(`${sv}%`)}` : esc(p.tag);
        return `<div class="card plan-card">
        <div class="card-head"><h3>${esc(p.name)}</h3><span class="chip">${tagHtml}</span></div>
        <div class="plan-price"><span class="pv">${nz(num(p.price))}</span><span class="pc">${cur()}</span><span class="sep">/</span><span class="pv">${nz(num(p.months))}</span><span class="per">${per}</span></div>
        <p class="cell-muted" style="line-height:1.9;margin:6px 0 12px">${esc(p.features)}</p>
        <div class="plan-foot"><span>${nz(num(p.members))} ${isEn() ? (p.members === 1 ? 'member' : 'members') : 'عضو'}</span>${amt(p.price * p.members)}</div>
      </div>`;
      })
      .join('')}
  </div>`;
  return adminShell({ user, active: '/app/plans', title: 'خطط العضوية', subtitle: 'باقات العضوية وأسعارها', body });
}

export function subscriptionsPage({ user, subs, filter = '', kpis, flash, page = 1, pageSize = 60 }) {
  const body = `${flashBlock(flash)}
  <div class="filters">
    <a class="chip${filter === 'soon' ? '' : ' on'}" href="/app/subscriptions">كل الاشتراكات</a>
    <a class="chip${filter === 'soon' ? ' on' : ''}" href="/app/subscriptions?filter=soon">تجديد خلال 14 يوم · ${num(kpis.renewals)}</a>
  </div>
  <div class="card">
    <div class="card-head"><h3>الاشتراكات · ${esc(totalTitle(subs, { one: 'اشتراك', two: 'اشتراكان', few: 'اشتراكات', many: 'اشتراك', enOne: 'subscription', enMany: 'subscriptions' }))}</h3><span class="chip">${esc(resultCount(subs))}</span></div>
    <div class="table-wrap">
      <table class="data">
        <thead><tr><th>العضو</th><th>الخطة</th><th>يبدأ</th><th>ينتهي</th><th>القيمة</th><th>الحالة</th></tr></thead>
        <tbody>
          ${subs
            .map(
              (s) => `<tr>
                <td class="cell-strong">${esc(s.member_name)}</td>
                <td>${esc(s.plan_name)}</td>
                <td class="cell-muted">${esc(arDate(s.starts_at))}</td>
                <td class="cell-muted">${esc(arDate(s.ends_at))}</td>
                <td class="money">${money(s.amount)}</td>
                <td>${s.status === 'نشط' ? '<span class="badge badge-ok">نشط</span>' : '<span class="badge badge-red">موقوف</span>'}</td>
              </tr>`
            )
            .join('')}
        </tbody>
      </table>
    </div>
    ${pager({ page, pageSize, total: subs.total || subs.length, filters: {}, base: '/app/subscriptions' })}
  </div>`;
  return adminShell({ user, active: '/app/subscriptions', title: 'الاشتراكات', subtitle: 'مدة كل اشتراك وتاريخ تجديده', body });
}

export function attendancePage({ user, rows, hours, methods, kpis, flash, page = 1, pageSize = 60 }) {
  const maxHour = Math.max(...hours.map((h) => h.n), 1);
  const body = `${flashBlock(flash)}
  <div class="kpi-grid">
    ${kpi('حضور اليوم', num(kpis.todayAttendance), 'تسجيل مباشر من الاستقبال والتطبيق', 'green')}
    ${kpi('حصص اليوم', num(kpis.classesToday), 'موزعة على القاعات')}
    ${kpi('أعضاء', num(kpis.members), 'مسجلين في الجيم')}
  </div>
  <div class="card" style="margin-top:16px">
    <div class="card-head"><h3>الحضور حسب الساعة</h3><span class="chip">النهاردة</span></div>
    <div class="chart hours">
      ${hours
        .map(
          (h) => `<div class="col" title="${num(h.hour)}:00 · ${num(h.n)}"><div class="bar" style="height:${Math.max(3, Math.round((h.n / maxHour) * 100))}%"></div><div class="cap">${num(h.hour)}</div></div>`
        )
        .join('')}
    </div>
  </div>
  <div class="grid-2" style="margin-top:16px;align-items:start">
    <div class="card">
      <div class="card-head"><h3>سجل الحضور · ${esc(totalTitle(rows, { one: 'تسجيل', two: 'تسجيلان', few: 'تسجيلات', many: 'تسجيل', enOne: 'check-in', enMany: 'check-ins' }))}</h3><span class="chip">${esc(resultCount(rows))}</span></div>
      <div class="table-wrap">
        <table class="data">
          <thead><tr><th>العضو</th><th>الخطة</th><th>الدخول</th><th>الخروج</th><th>الطريقة</th></tr></thead>
          <tbody>
            ${rows
              .map(
                (a) => `<tr>
                  <td class="cell-strong">${esc(a.member_name)}</td>
                  <td>${esc(a.plan_name)}</td>
                  <td>${esc(clock(a.checked_in_at))}</td>
                  <td class="cell-muted">${a.checked_out_at ? esc(clock(a.checked_out_at)) : 'لسه جوه'}</td>
                  <td><span class="badge badge-soft">${esc(a.method)}</span></td>
                </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </div>
    <div class="card">
      <div class="card-head"><h3>طرق التسجيل — 30 يوم</h3></div>
      ${methods
        .map(
          (m) => `<div class="activity-row"><span class="cell-icon">${I.qr}</span>
            <div><div class="cell-strong">${esc(m.method)}</div><div class="cell-muted">${num(m.n)} تسجيل</div></div></div>`
        )
        .join('')}
    </div>
    ${pager({ page, pageSize, total: rows.total || rows.length, filters: {}, base: '/app/attendance' })}
  </div>`;
  return adminShell({ user, active: '/app/attendance', title: 'الحضور', subtitle: 'تسجيل الدخول والخروج اليومي', body });
}

export function classesPage({ user, rows, flash, page = 1, pageSize = 60 }) {
  const body = `${flashBlock(flash)}
  <div class="card">
    <div class="card-head"><h3>جدول الحصص · ${esc(totalTitle(rows, { one: 'حصة', two: 'حصتان', few: 'حصص', many: 'حصة', enOne: 'class', enMany: 'classes' }))}</h3><span class="chip">${esc(resultCount(rows))}</span></div>
    <div class="table-wrap">
      <table class="data">
        <thead><tr><th>الحصة</th><th>المدرب</th><th>القاعة</th><th>الموعد</th><th>المستوى</th><th>الحجز</th></tr></thead>
        <tbody>
          ${rows
            .map(
              (c) => `<tr>
                <td class="cell-strong">${esc(c.name)}</td>
                <td>${esc(c.coach)}</td>
                <td>${esc(c.room)}</td>
                <td class="cell-muted">${esc(arShortDate(c.starts_at))} · ${esc(clock(c.starts_at))}</td>
                <td><span class="badge badge-soft">${esc(c.level)}</span></td>
                <td>${capacityBar(c.booked, c.capacity)}</td>
              </tr>`
            )
            .join('')}
        </tbody>
      </table>
    </div>
    ${pager({ page, pageSize, total: rows.total || rows.length, filters: {}, base: '/app/classes' })}
  </div>`;
  return adminShell({ user, active: '/app/classes', title: 'الحصص', subtitle: 'جدول الحصص الجماعية والقاعات', body });
}

export function workoutsPage({ user, rows, flash }) {
  const body = `${flashBlock(flash)}
  <div class="card">
    <div class="card-head"><h3>خطط التمرين</h3><span class="chip">${num(rows.length)} خطة</span></div>
    <div class="table-wrap">
      <table class="data">
        <thead><tr><th>الخطة</th><th>العضو</th><th>المدرب</th><th>التركيز</th><th>أيام الأسبوع</th><th>المستوى</th><th>تاريخ الإنشاء</th></tr></thead>
        <tbody>
          ${rows
            .map(
              (w) => `<tr>
                <td class="cell-strong">${esc(w.title)}</td>
                <td>${esc(w.member_name)}</td>
                <td>${esc(w.trainer_name)}</td>
                <td class="cell-muted">${esc(w.focus)}</td>
                <td>${num(w.days_per_week)}</td>
                <td><span class="badge badge-soft">${esc(w.level)}</span></td>
                <td class="cell-muted">${esc(arDate(w.created_at))}</td>
              </tr>`
            )
            .join('')}
        </tbody>
      </table>
    </div>
  </div>`;
  return adminShell({ user, active: '/app/workouts', title: 'التمارين', subtitle: 'خطط التدريب المخصصة للأعضاء', body });
}

export function paymentsPage({ user, rows, methods, kpis, flash, page = 1, pageSize = 50 }) {
  const body = `${flashBlock(flash)}
  <div class="kpi-grid">
    ${kpi('إيراد الشهر', money(kpis.revenueMonth), 'مدفوعات محصّلة')}
    ${kpi('إيراد النهاردة', money(kpis.revenueToday), 'من الاشتراكات والتمارين', 'green')}
    ${kpi('اشتراكات نشطة', num(kpis.activeSubs), 'سارية المفعول')}
  </div>
  <div class="grid-2" style="margin-top:16px;align-items:start">
    <div class="card">
      <div class="card-head"><h3>آخر المدفوعات · ${esc(totalTitle(rows, { one: 'عملية', two: 'عمليتان', few: 'عمليات', many: 'عملية', enOne: 'payment', enMany: 'payments' }))}</h3><span class="chip">${esc(resultCount(rows))}</span></div>
      <div class="table-wrap">
        <table class="data">
          <thead><tr><th>الفاتورة</th><th>العضو</th><th>القيمة</th><th>الطريقة</th><th>التاريخ</th><th>الحالة</th></tr></thead>
          <tbody>
            ${rows
              .map(
                (p) => `<tr>
                  <td dir="ltr" class="cell-muted">${esc(p.invoice_no)}</td>
                  <td class="cell-strong">${esc(p.member_name)}</td>
                  <td class="money">${money(p.amount)}</td>
                  <td><span class="badge badge-soft">${esc(p.method)}</span></td>
                  <td class="cell-muted">${esc(arDate(p.paid_at))}</td>
                  <td>${p.status === 'مدفوع' ? '<span class="badge badge-ok">مدفوع</span>' : '<span class="badge badge-red">مسترد</span>'}</td>
                </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </div>
    <div class="card">
      <div class="card-head"><h3>حسب طريقة الدفع</h3></div>
      ${methods
        .map(
          (m) => `<div class="activity-row"><span class="cell-icon">${I.card}</span>
            <div><div class="cell-strong">${esc(m.method)}</div><div class="cell-muted">${num(m.n)} عملية</div></div>
            <span class="chip" style="margin-inline-start:auto">${money(m.total)}</span></div>`
        )
        .join('')}
    </div>
    ${pager({ page, pageSize, total: rows.total || rows.length, filters: {}, base: '/app/payments' })}
  </div>`;
  return adminShell({ user, active: '/app/payments', title: 'المدفوعات', subtitle: 'الفواتير وطرق التحصيل', body });
}

export function reportsPage({ user, kpis, revenue, signups, plans, series, methods, flash }) {
  const totalRev = revenue.reduce((a, r) => a + r.total, 0);
  const body = `${flashBlock(flash)}
  <div class="kpi-grid four">
    ${kpi('إيراد 6 شهور', money(totalRev), 'مدفوعات محصّلة')}
    ${kpi('أعضاء جدد — الشهر', num(signups[signups.length - 1].n), 'انضموا الشهر ده', 'green')}
    ${kpi('متوسط الاشتراك', money(Math.round(kpis.revenueMonth / Math.max(1, kpis.activeSubs))), 'لكل اشتراك نشط')}
    ${kpi('حضور النهاردة', num(kpis.todayAttendance), `${num(kpis.activeMembers)} عضوية نشطة`)}
  </div>
  <div class="grid-2" style="margin-top:16px;align-items:start">
    <div class="card">
      <div class="card-head"><h3>الإيراد الشهري</h3><span class="chip">${money(totalRev)}</span></div>
      ${bars(revenue, 'total', (v) => money(v), 'month')}
    </div>
    <div class="card">
      <div class="card-head"><h3>أعضاء جدد</h3><span class="chip">${num(signups.reduce((a, s) => a + s.n, 0))}</span></div>
      ${bars(signups, 'n', (v) => num(v), 'month')}
    </div>
  </div>
  <div class="grid-2" style="margin-top:16px;align-items:start">
    <div class="card">
      <div class="card-head"><h3>الحضور — آخر 14 يوم</h3></div>
      ${bars(series)}
    </div>
    <div class="card">
      <div class="card-head"><h3>توزيع الخطط</h3></div>
      <div class="table-wrap">
        <table class="data">
          <thead><tr><th>الخطة</th><th>أعضاء</th><th>القيمة</th></tr></thead>
          <tbody>
            ${plans
              .map((p) => `<tr><td class="cell-strong">${esc(p.name)}</td><td>${num(p.n)}</td><td class="money">${money(p.value)}</td></tr>`)
              .join('')}
          </tbody>
        </table>
      </div>
      <div style="margin-top:14px">
        ${methods
          .map(
            (m) => `<div class="activity-row"><span class="cell-icon">${I.card}</span>
              <div><div class="cell-strong">${esc(m.method)}</div><div class="cell-muted">${num(m.n)} عملية</div></div>
              <span class="chip" style="margin-inline-start:auto">${money(m.total)}</span></div>`
          )
          .join('')}
      </div>
    </div>
  </div>`;
  return adminShell({ user, active: '/app/reports', title: 'التقارير', subtitle: 'الأداء والإيراد على مدار الشهر', body });
}

export function adminPage({ user, settings, kpis, users, flash, error }) {
  const map = Object.fromEntries(settings.map((s) => [s.key, s.value]));
  const admins = users.filter((u) => u.role === 'admin').length;
  const body = `${flashBlock(flash)}
  ${error ? `<div class="alert alert-error">${esc(error)}</div>` : ''}
  <div class="grid-2" style="align-items:start">
    <div class="card">
      <div class="card-head"><h3>بيانات الجيم</h3></div>
      <form method="post" action="/app/admin" class="stack">
        <div class="field"><label>اسم الجيم</label><input name="company_name" value="${esc(map.company_name || '')}" /></div>
        <div class="field"><label>الفرع</label><input name="branch_name" value="${esc(map.branch_name || '')}" /></div>
        <div class="field"><label>التليفون</label><input name="phone" dir="ltr" value="${esc(map.phone || '')}" /></div>
        <div class="field"><label>العنوان</label><input name="address" value="${esc(map.address || '')}" /></div>
        <div class="field"><label>مواعيد العمل</label><input name="open_hours" value="${esc(map.open_hours || '')}" /></div>
        <button class="btn" type="submit">حفظ</button>
      </form>
    </div>
    <div>
      <div class="card">
        <div class="card-head"><h3>إضافة مستخدم</h3><span class="chip">${num(users.length)} مستخدم</span></div>
        <form method="post" action="/app/admin/users" class="stack">
          <div class="field"><label>الاسم</label><input name="name" required maxlength="80" /></div>
          <div class="field"><label>البريد الإلكتروني</label><input name="email" type="email" dir="ltr" required /></div>
          <div class="field"><label>كلمة المرور</label><input name="password" type="text" dir="ltr" required minlength="8" placeholder="8 أحرف على الأقل" /></div>
          <div class="field"><label>الدور</label><select name="role"><option value="admin">مدير</option><option value="staff">موظف</option></select></div>
          <div class="field"><label>المسمى الوظيفي</label><input name="job_title" required maxlength="40" placeholder="مدير الجيم" /></div>
          <button class="btn" type="submit">${I.plus}<span>إضافة المستخدم</span></button>
        </form>
      </div>
      <div class="card" style="margin-top:16px">
        <div class="card-head"><h3>مستخدمو النظام</h3><span class="chip">${num(admins)} مدير</span></div>
        <div class="table-wrap">
          <table class="data">
            <thead><tr><th>الاسم</th><th>البريد</th><th>الدور</th><th></th></tr></thead>
            <tbody>
              ${users
                .map((u) => {
                  const isSelf = u.id === user.id;
                  const isLastAdmin = u.role === 'admin' && admins <= 1;
                  const blocked = isSelf || isLastAdmin;
                  const title = isSelf ? 'لا يمكنك حذف حسابك' : isLastAdmin ? 'لا يمكن حذف آخر مدير' : `حذف ${u.name}`;
                  return `<tr><td class="cell-strong">${esc(u.name)}${isSelf ? ' <span class="badge badge-soft">أنت</span>' : ''}</td><td dir="ltr" class="cell-muted">${esc(u.email)}</td><td><span class="badge badge-soft">${esc(u.job_title)}</span></td><td class="cell-actions">${
                    blocked
                      ? `<button class="icon-btn" type="button" disabled title="${esc(title)}" aria-label="${esc(title)}">${I.trash}</button>`
                      : `<button class="icon-btn danger" type="button" data-delete="/app/admin/users/delete" data-id="${u.id}" data-name="${esc(u.name)}" title="${esc(title)}" aria-label="${esc(title)}">${I.trash}</button>`
                  }</td></tr>`;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
      <div class="card" style="margin-top:16px">
        <div class="card-head"><h3>ملخص سريع</h3></div>
        ${kpi('أعضاء', num(kpis.members), 'مسجلين في الجيم')}
        ${kpi('اشتراكات نشطة', num(kpis.activeSubs), 'في قاعدة البيانات')}
      </div>
    </div>
  </div>`;
  return adminShell({ user, active: '/app/admin', title: 'الإعدادات', subtitle: 'بيانات الجيم والمستخدمين', body });
}
