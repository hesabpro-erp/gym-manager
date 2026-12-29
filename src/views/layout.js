import { getSetting } from '../db.js';
import { getLang, isEn, localizeHtml, switchUrl, htmlLangAttrs } from '../i18n.js';

export function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function doc({ title, description = '', body, bodyClass = '', head = '' }) {
  const html = `<!doctype html>
<html ${htmlLangAttrs()} class="lang-${getLang()}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}" />
<link rel="preload" href="/fonts/Tajawal-700.woff2" as="font" type="font/woff2" crossorigin />
<link rel="stylesheet" href="/styles.css" />
<link rel="stylesheet" href="/gym.css" />
<link rel="stylesheet" href="/overhaul.css" />
<link rel="stylesheet" href="/guards.css" />
<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
${head}
</head>
<body class="${esc(bodyClass)}">
${body}
</body>
</html>`;
  return localizeHtml(html);
}

/* ------------------------------------------------------------------ brand */

const BRAND = 'Gym Manager';
const brandName = () => (getLang() === 'en' ? 'Gym Manager' : 'جيم مانجر');

// One mark, one proportion: used on the landing header, dashboard sidebar,
// login page and both phone apps.
export function brandMark(size = 32, { tone = 'dark' } = {}) {
  const bg = tone === 'light' ? '#ffffff' : 'var(--navy)';
  const fg = tone === 'light' ? 'var(--navy)' : '#ffffff';
  return `<svg class="brand-mark" width="${size}" height="${size}" viewBox="0 0 40 40" role="img" aria-label="${BRAND}">
    <rect x="0" y="0" width="40" height="40" rx="11" fill="${bg}"/>
    <rect x="8" y="17" width="4" height="6" rx="1.6" fill="${fg}"/>
    <rect x="28" y="17" width="4" height="6" rx="1.6" fill="${fg}"/>
    <rect x="13" y="14.5" width="4" height="11" rx="1.8" fill="${fg}"/>
    <rect x="23" y="14.5" width="4" height="11" rx="1.8" fill="${fg}"/>
    <path d="M17 20h6" stroke="${fg}" stroke-width="2.6" stroke-linecap="round"/>
  </svg>`;
}

export function brandLockup({ size = 30, tone = 'dark', href = '/', sub = '' } = {}) {
  return `<a class="brand-lockup${tone === 'light' ? ' on-dark' : ''}" href="${href}">
    ${brandMark(size, { tone })}
    <span class="brand-text"><span class="brand-name">${brandName()}</span>${sub ? `<span class="brand-sub">${esc(sub)}</span>` : ''}</span>
  </a>`;
}

export function langSwitch({ tone = 'dark', compact = false } = {}) {
  const lang = getLang();
  return `<div class="lang-switch${tone === 'light' ? ' on-dark' : ''}${compact ? ' compact' : ''}" role="group" aria-label="Language">
    <a class="lang-opt${lang === 'en' ? ' on' : ''}" href="${esc(switchUrl('en'))}" hreflang="en" aria-current="${lang === 'en' ? 'true' : 'false'}">EN</a>
    <span class="lang-sep" aria-hidden="true"></span>
    <a class="lang-opt${lang === 'ar' ? ' on' : ''}" href="${esc(switchUrl('ar'))}" hreflang="ar" aria-current="${lang === 'ar' ? 'true' : 'false'}">عربي</a>
  </div>`;
}

/* ------------------------------------------------------------------ icons */

const ICONS = {
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  bell: '<path d="M18 8a6 6 0 1 0-12 0c0 6-2 7-2 7h16s-2-1-2-7"/><path d="M10.5 20a2 2 0 0 0 3 0"/>',
  home: '<path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z"/>',
  pin: '<path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  check: '<path d="M4 12l5 5L20 6"/>',
  building: '<path d="M4 21V6a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v15"/><path d="M15 10h3a2 2 0 0 1 2 2v9"/><path d="M8 8h3M8 12h3M8 16h3M3 21h18"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/>',
  users: '<circle cx="9" cy="8" r="3.4"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M17 5.2a3.4 3.4 0 0 1 0 6.6M18.5 20a6.4 6.4 0 0 0-2.2-4.8"/>',
  contract: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/><path d="M10 12h6M10 16h4"/>',
  wallet: '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18"/><circle cx="17" cy="14.5" r="1.2"/>',
  wrench: '<path d="M14.5 6a4.5 4.5 0 1 0 5 5l-9.8 9.8a2.4 2.4 0 0 1-3.4-3.4L16 7.6"/>',
  chart: '<path d="M4 20V4"/><path d="M4 20h16"/><path d="M8 16v-4M12.5 16V8M17 16v-6"/>',
  shield: '<path d="M12 3l7 3v6c0 4.2-2.9 7.6-7 9-4.1-1.4-7-4.8-7-9V6z"/><path d="M9 12l2 2 4-4"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8 3 3-2 2-2-2-3 3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  trash: '<path d="M4 7h16"/><path d="M9 7V5h6v2"/><path d="M6 7l1 13h10l1-13"/><path d="M10 11v6M14 11v6"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 2.5 15.4 0 18M12 3c-2.5 2.6-2.5 15.4 0 18"/>',
  arrowLeft: '<path d="M19 12H5"/><path d="M11 6l-6 6 6 6"/>',
  card: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  dumbbell: '<path d="M4 9v6M7 7v10M17 7v10M20 9v6M7 12h10"/>',
};

export function icon(name, size = 22) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
}

export function globeIcon() {
  return icon('globe', 15);
}

// The line icons the views were written against.
export const I = {
  globe: icon('globe', 15),
  home: icon('home', 18),
  users: icon('users', 18),
  card: icon('card', 18),
  calendar: icon('calendar', 18),
  clock: icon('clock', 18),
  list: icon('list', 18),
  dumbbell: icon('dumbbell', 18),
  chart: icon('chart', 18),
  bell: icon('bell', 18),
  user: icon('user', 18),
  qr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2.6v2.6H14zM19 14h1M14 19h1M17.6 19H20v1.2"/></svg>',
  check: icon('check', 18),
  pin: icon('pin', 18),
  plus: icon('plus', 18),
  trash: icon('trash', 18),
  key: icon('key', 18),
};

/* ------------------------------------------------------------- public nav */

export function publicNav({ active = '' } = {}) {
  const links = [
    ['/', 'الرئيسية', 'home'],
    ['/#classes', 'الحصص', 'classes'],
    ['/#trainers', 'المدربين', 'trainers'],
    ['/#features', 'المميزات', 'features'],
  ];
  return `<header class="nav">
  <div class="nav-inner">
    ${brandLockup({ size: 34 })}
    <nav class="nav-links">
      ${links.map(([href, label, key]) => `<a href="${href}"${active === key ? ' class="on"' : ''}>${label}</a>`).join('\n      ')}
    </nav>
    <div class="nav-actions">
      ${langSwitch()}
      <a class="btn btn-cta" href="/login">دخول</a>
    </div>
  </div>
</header>`;
}

export function publicFooter() {
  const brand = getSetting('brand_name', BRAND);
  return `<footer class="footer">
  <div class="footer-inner">
    <div>
      <div style="margin-bottom:10px">${brandLockup({ size: 30, tone: 'light' })}</div>
      <p style="color:#cbd5e1;font-size:13.5px;max-width:300px">نظام إدارة الجيم: عضويات، اشتراكات، حضور، حصص، مدربين ومدفوعات، على الكمبيوتر والموبايل.</p>
    </div>
    <div>
      <h4>المنصة</h4>
      <ul><li><a href="/#classes">الحصص</a></li><li><a href="/#trainers">المدربين</a></li><li><a href="/#features">المميزات</a></li><li><a href="/login">تسجيل الدخول</a></li></ul>
    </div>
    <div>
      <h4>الجيم</h4>
      <ul><li>${esc(brand)}</li><li>${esc(getSetting('address', 'أسيوط، مصر'))}</li><li><span dir="ltr">${esc(getSetting('support_phone', '0100 662 4488'))}</span></li></ul>
    </div>
    <div>
      <h4>الدعم</h4>
      <ul><li>دليل الاستخدام</li><li>الأسئلة الشائعة</li><li>سياسة الإلغاء</li></ul>
    </div>
  </div>
  <div class="note">© 2026 ${esc(brand)} · كل الحقوق محفوظة.</div>
</footer>`;
}

/* ---------------------------------------------------------------- console */

const NAV = [
  ['/app', 'لوحة التحكم', 'home'],
  ['/app/members', 'الأعضاء', 'users'],
  ['/app/plans', 'خطط العضوية', 'card'],
  ['/app/subscriptions', 'الاشتراكات', 'calendar'],
  ['/app/attendance', 'الحضور', 'clock'],
  ['/app/classes', 'الحصص', 'list'],
  ['/app/workouts', 'التمارين', 'dumbbell'],
  ['/app/payments', 'المدفوعات', 'wallet'],
  ['/app/reports', 'التقارير', 'chart'],
  ['/app/admin', 'الإعدادات', 'shield'],
];

export function flashBlock(flash, error = '') {
  if (error) return `<div class="alert alert-error">${esc(error)}</div>`;
  return flash ? `<div class="alert alert-ok">${esc(flash)}</div>` : '';
}

export function adminShell({ user, title, subtitle = '', active, content = '', body = '', flash = '', error = '' }) {
  const shell = `<div class="shell">
  <div class="drawer-scrim" data-drawer-close hidden></div>
  <aside class="sidebar" id="sidebar">
    <div class="side-head">
      ${brandLockup({ size: 32, tone: 'light' })}
      <button class="drawer-x" type="button" data-drawer-close aria-label="Close menu">${icon('close', 18)}</button>
    </div>
    <nav class="side-nav">
      ${NAV.map(
        ([href, label, ico]) =>
          `<a href="${href}"${href === active ? ' class="active"' : ''}><span class="ico">${icon(ico, 17)}</span><span class="lbl">${label}</span></a>`
      ).join('\n      ')}
    </nav>
    <div class="side-foot">
      <div class="who">${esc(user.name)}</div>
      <div>${esc(user.job_title)}</div>
      <form method="post" action="/logout" style="margin-top:8px">
        <button class="btn btn-sm btn-outline" type="submit" style="width:100%">تسجيل الخروج</button>
      </form>
    </div>
  </aside>
  <div class="main">
    <header class="topbar">
      <button class="icon-btn drawer-btn" type="button" data-drawer-open aria-label="Menu">${icon('menu', 18)}</button>
      <h1>${esc(title)}${subtitle ? `<span class="topbar-sub">${esc(subtitle)}</span>` : ''}</h1>
      <button class="icon-btn bell-btn" type="button" title="التنبيهات">${icon('bell', 18)}<span class="dot">3</span></button>
      ${langSwitch()}
      <span class="user-chip"><span class="avatar">${icon('user', 15)}</span><span class="user-name">${esc(user.job_title)}</span></span>
    </header>
    <div class="content">
      ${flash ? `<div class="alert alert-ok">${esc(flash)}</div>` : ''}
      ${error ? `<div class="alert alert-error">${esc(error)}</div>` : ''}
      ${content || body}
    </div>
  </div>
</div>
<script>
  (function () {
    var side = document.getElementById('sidebar');
    var scrim = document.querySelector('.drawer-scrim');
    function open() { side.classList.add('open'); scrim.hidden = false; document.body.classList.add('drawer-on'); }
    function close() { side.classList.remove('open'); scrim.hidden = true; document.body.classList.remove('drawer-on'); }
    document.querySelectorAll('[data-drawer-open]').forEach(function (b) { b.addEventListener('click', open); });
    document.querySelectorAll('[data-drawer-close]').forEach(function (b) { b.addEventListener('click', close); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });

    // Wide tables become stacked cards on phones: copy each column header into
    // its cells so the card view keeps its labels.
    document.querySelectorAll('table.data').forEach(function (table) {
      var heads = Array.prototype.map.call(table.querySelectorAll('thead th'), function (th) {
        return th.textContent.trim();
      });
      table.querySelectorAll('tbody tr').forEach(function (tr) {
        Array.prototype.forEach.call(tr.children, function (td, i) {
          if (heads[i] && !td.hasAttribute('data-label')) td.setAttribute('data-label', heads[i]);
        });
      });
    });
  })();
</script>
${confirmDialog()}`;
  return doc({ title: `${title} · ${BRAND}`, description: title, body: shell, bodyClass: 'console' });
}

// One confirmation dialog for every destructive action in the console.
export function confirmDialog() {
  return `<dialog class="modal" id="confirm-dialog">
  <form method="post" id="confirm-form">
    <input type="hidden" name="id" id="confirm-id" value="" />
    <div class="modal-head">
      <h3>تأكيد الحذف</h3>
      <button class="modal-x" type="button" data-confirm-close aria-label="Close">${icon('close', 18)}</button>
    </div>
    <p class="modal-body"><span>هل أنت متأكد من حذف</span> <b id="confirm-name">—</b>؟</p>
    <p class="modal-body">هذا الإجراء لا يمكن التراجع عنه.</p>
    <div class="modal-actions">
      <button class="btn btn-outline" type="button" data-confirm-close>إلغاء</button>
      <button class="btn btn-danger" type="submit">تأكيد الحذف</button>
    </div>
  </form>
</dialog>
<script>
  (function () {
    var dlg = document.getElementById('confirm-dialog');
    if (!dlg) return;
    var form = document.getElementById('confirm-form');
    var nameEl = document.getElementById('confirm-name');
    document.querySelectorAll('[data-delete]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        form.setAttribute('action', btn.getAttribute('data-delete'));
        nameEl.textContent = btn.getAttribute('data-name') || '';
        var idEl = document.getElementById('confirm-id');
        if (idEl) idEl.value = btn.getAttribute('data-id') || '';
        if (dlg.showModal) dlg.showModal(); else form.submit();
      });
    });
    document.querySelectorAll('[data-confirm-close]').forEach(function (b) {
      b.addEventListener('click', function () { dlg.close(); });
    });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  })();
</script>`;
}
