import { getSetting } from '../db.js';

export function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function doc({ title, description = '', body, bodyClass = '', head = '' }) {
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}" />
<link rel="preload" href="/fonts/Tajawal-700.woff2" as="font" type="font/woff2" crossorigin />
<link rel="stylesheet" href="/styles.css" />
<link rel="stylesheet" href="/overhaul.css" />
<link rel="stylesheet" href="/gym.css" />
<link rel="stylesheet" href="/guards.css" />
<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
${head}
</head>
<body class="${esc(bodyClass)}">
${body}
</body>
</html>`;
}

export const I = {
  globe: '<svg class="globe" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 2.5 15.4 0 18M12 3c-2.5 2.6-2.5 15.4 0 18"/></svg>',
  home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10.6 12 3.4l9 7.2"/><path d="M5.4 9.4V20.6h13.2V9.4"/></svg>',
  users: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9.4" cy="8.6" r="3.2"/><path d="M3.6 19.4c.8-3 3.2-4.6 5.8-4.6s5 1.6 5.8 4.6"/><path d="M16 5.9a3 3 0 0 1 0 5.6M17.4 15.2c1.7.5 2.8 1.9 3.2 3.9"/></svg>',
  card: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.4" y="5.4" width="17.2" height="13.2" rx="2.4"/><path d="M3.4 10h17.2"/><path d="M7 14.6h3.4"/></svg>',
  calendar: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5.4" width="16" height="14.6" rx="2.2"/><path d="M4 10h16M8.6 3.4v3.6M15.4 3.4v3.6"/></svg>',
  clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.4"/><path d="M12 7.6V12l3.2 2"/></svg>',
  list: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.6 6.4h11M8.6 12h11M8.6 17.6h11"/><circle cx="4.6" cy="6.4" r="1.3"/><circle cx="4.6" cy="12" r="1.3"/><circle cx="4.6" cy="17.6" r="1.3"/></svg>',
  dumbbell: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.4 8.4v7.2M3.4 10.4v3.2M17.6 8.4v7.2M20.6 10.4v3.2M6.4 12h11.2"/></svg>',
  chart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20V4"/><path d="M4 20h16"/><rect x="7" y="12" width="3" height="5"/><rect x="12" y="8.5" width="3" height="8.5"/><rect x="17" y="5.5" width="3" height="11.5"/></svg>',
  gear: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M12 3.6v2.2M12 18.2v2.2M4.6 12H6.8M17.2 12h2.2M6.8 6.8l1.6 1.6M15.6 15.6l1.6 1.6M17.2 6.8l-1.6 1.6M8.4 15.6l-1.6 1.6"/></svg>',
  bell: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 10a5.5 5.5 0 0 1 11 0c0 4 1.4 5.4 2 6H4.5c.6-.6 2-2 2-6Z"/><path d="M10 19a2 2 0 0 0 4 0"/></svg>',
  qr: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2.6v2.6H14zM19 14h1M14 19h1M17.6 19H20v1.2"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4.6" y="4.6" width="14.8" height="14.8" rx="3"/><path d="M8.4 12.2l2.6 2.6 4.6-5"/></svg>',
  user: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.4" r="3.6"/><path d="M4.8 20.2c1-3.6 3.8-5.4 7.2-5.4s6.2 1.8 7.2 5.4"/></svg>',
  phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.4 4.6 5 6.2c-.8.5-.9 1.4-.6 2.4 1.6 5.6 5.4 9.4 11 11 .9.3 1.9.2 2.4-.6l1.6-2.4-4.4-2.4-1.8 1.8a12 12 0 0 1-3.8-3.8l1.8-1.8z"/></svg>',
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s6.4-6 6.4-11A6.4 6.4 0 0 0 5.6 10c0 5 6.4 11 6.4 11Z"/><circle cx="12" cy="10" r="2.4"/></svg>',
  water: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8.4c2.4-1.8 4.4-1.8 6.6 0s4.4 1.8 6.6 0 4.4-1.8 4.8-1.4M3 13.4c2.4-1.8 4.4-1.8 6.6 0s4.4 1.8 6.6 0 4.4-1.8 4.8-1.4M3 18.4c2.4-1.8 4.4-1.8 6.6 0s4.4 1.8 6.6 0 4.4-1.8 4.8-1.4"/></svg>',
};

export function publicNav({ active = '' } = {}) {
  const links = [
    ['/', 'الرئيسية'],
    ['/#plans', 'الاشتراكات'],
    ['/#trainers', 'المدربين'],
    ['/#classes', 'الحصص'],
    ['/#pricing', 'الأسعار'],
  ];
  return `<header class="nav">
  <div class="nav-inner">
    <a class="brand" href="/">جيم مانجر</a>
    <nav class="nav-links">
      ${links
        .map(([href, label]) => `<a href="${href}"${active === label ? ' class="nav-on"' : ''}>${label}</a>`)
        .join('\n      ')}
    </nav>
    <details class="nav-toggle">
      <summary aria-label="القائمة"><span class="burger"></span></summary>
      <nav class="nav-links-mobile">
        ${links.map(([href, label]) => `<a href="${href}">${label}</a>`).join('')}
      </nav>
    </details>
    <div class="nav-actions">
      <span class="lang-pill">${I.globe}<span>عربي | EN</span></span>
      <a class="btn" href="/login">ابدأ مجانًا</a>
    </div>
  </div>
</header>`;
}

export function publicFooter() {
  const company = getSetting('company_name', 'جيم مانجر');
  return `<footer class="footer">
  <div class="footer-inner">
    <div>
      <div class="brand" style="font-size:20px;margin-bottom:8px">${esc(company)}</div>
      <p style="color:#94a3b8;font-size:14px;line-height:1.9">إدارة الجيم والعضويات والحصص والمدفوعات في مكان واحد، من أسيوط لكل المحافظات.</p>
    </div>
    <div>
      <h4>المنتج</h4>
      <a href="#classes">الحصص</a>
      <a href="#trainers">المدربين</a>
      <a href="#pricing">الأسعار</a>
    </div>
    <div>
      <h4>الشركة</h4>
      <a href="/login">تسجيل الدخول</a>
      <a href="/">من نحن</a>
      <a href="/">اتصل بنا</a>
    </div>
    <div>
      <h4>تواصل</h4>
      <p style="color:#94a3b8;font-size:14px;line-height:2">${esc(getSetting('phone', '088 234 5678'))}<br />${esc(getSetting('address', 'أسيوط — شارع الجمهورية'))}</p>
    </div>
  </div>
  <div class="footer-bottom">© ${new Date().getFullYear()} ${esc(company)} · كل الحقوق محفوظة</div>
</footer>`;
}

const NAV = [
  ['/app', 'الرئيسية', 'home'],
  ['/app/members', 'الأعضاء', 'users'],
  ['/app/plans', 'الخطط', 'card'],
  ['/app/subscriptions', 'الاشتراكات', 'calendar'],
  ['/app/attendance', 'الحضور', 'clock'],
  ['/app/classes', 'الحصص', 'list'],
  ['/app/workouts', 'التمارين', 'dumbbell'],
  ['/app/payments', 'المدفوعات', 'card'],
  ['/app/reports', 'التقارير', 'chart'],
  ['/app/admin', 'الإعدادات', 'gear'],
];

export function adminShell({ user, active, title, subtitle = '', body, actions = '' }) {
  const nav = NAV.map(
    ([href, label, icon]) =>
      `<a href="${href}"${active === href ? ' class="on"' : ''}>${I[icon]}<span>${esc(label)}</span></a>`
  ).join('\n        ');
  return doc({
    title: `${title} · جيم مانجر`,
    description: subtitle,
    body: `<div class="shell">
  <aside class="sidebar">
    <div class="side-brand">جيم مانجر</div>
    <nav class="side-nav">
        ${nav}
    </nav>
    <div class="side-foot">
      <div class="avatar">${esc(user.name.slice(0, 1))}</div>
      <div>
        <div style="font-weight:700">${esc(user.name)}</div>
        <div style="font-size:12.5px;color:#c7d8a8">${esc(user.job_title)}</div>
      </div>
      <a href="/logout" class="btn btn-sm btn-outline" style="margin-inline-start:auto;color:#fff;border-color:#5b8c1a">خروج</a>
    </div>
  </aside>
  <div class="main">
    <header class="topbar">
      <div>
        <h1>${esc(title)}</h1>
        ${subtitle ? `<div class="cell-muted" style="font-size:13px;margin-top:2px">${esc(subtitle)}</div>` : ''}
      </div>
      <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">
        ${actions}
        <button class="icon-btn" type="button" title="التنبيهات">${I.bell}<span class="dot">4</span></button>
        <div class="user-chip"><span class="avatar">${esc(user.name.slice(0, 1))}</span><span>${esc(user.name)}</span></div>
      </div>
    </header>
    <div class="content">
      ${body}
    </div>
  </div>
</div>`,
  });
}

export function flashBlock(flash = '', error = '') {
  if (error) return `<div class="alert alert-error">${esc(error)}</div>`;
  if (flash) return `<div class="alert alert-ok">${esc(flash)}</div>`;
  return '';
}
