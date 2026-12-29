import { doc, esc, publicNav, publicFooter, I } from './layout.js';
import { money, num, arShortDate, tickDate, clockOf } from '../format.js';
import { t as tr } from '../i18n.js';

const PHOTO_BY_CLASS = {
  'كمال أجسام': 'weights',
  'يوجا': 'yoga',
  'ملاكمة': 'box',
  'سباحة': 'swim',
  'زومبا': 'gym',
  'كروس فيت': 'gym',
  'بيلاتس': 'yoga',
  'تأهيل إصابات': 'gym',
};

function clock(d) {
  return clockOf(d);
}

function heroBars(series) {
  const max = Math.max(...series.map((s) => s.count), 1);
  return `<div class="mini-bars">
      ${series
        .map((s) => {
          const h = Math.max(8, Math.round((s.count / max) * 100));
          return `<span style="height:${h}%" title="${esc(arShortDate(s.date))} · ${num(s.count)} حضور"></span>`;
        })
        .join('\n      ')}
    </div>
    <div class="mini-axis"><span>${esc(tickDate(series[0].date))}</span><span>${esc(tickDate(series[Math.floor(series.length / 2)].date))}</span><span>${esc(tickDate(series[series.length - 1].date))}</span></div>`;
}

export function landingPage({ kpis, series, classes, plans, trainers }) {
  const wanted = ['كمال أجسام', 'يوجا', 'ملاكمة', 'سباحة'];
  const picked = wanted.map((n) => classes.find((c) => c.name === n)).filter(Boolean);
  const heroClasses = picked.length === 4 ? picked : classes.slice(0, 4);
  const body = `${publicNav({ active: 'الرئيسية' })}
<main>
  <section class="hero">
    <div class="hero-inner">
      <div class="hero-copy">
        <h1>إدارة الجيم كله من مكان واحد</h1>
        <p>العضويات، الاشتراكات، الحضور بالـ QR، الحصص، والمدفوعات، على الكمبيوتر والموبايل، بالعربي والإنجليزي.</p>
        <div class="hero-actions">
          <a class="btn" href="/login">ادخل النظام</a>
          <a class="btn btn-ghost" href="#classes">شاهد الحصص</a>
        </div>
      </div>
      <div class="hero-card">
        <div class="mini-grid">
          <div class="mini-kpi"><div class="v">${num(kpis.members)}</div><div class="l">إجمالي الأعضاء</div></div>
          <div class="mini-kpi"><div class="v">${num(kpis.todayAttendance)}</div><div class="l">حضور اليوم</div></div>
          <div class="mini-kpi"><div class="v">${num(kpis.renewals)}</div><div class="l">تجديد قريب</div></div>
        </div>
        ${heroBars(series.slice(-12))}
      </div>
    </div>
    <div class="hero-phone">
      <div class="phone-mock">
        <div class="phone-screen">
          <div class="phone-head">حصص اليوم</div>
          <div class="phone-rows">
            ${heroClasses
              .map((c) => `<div class="phone-row"><span>${esc(c.name)}</span><span class="q">${esc(clock(c.starts_at))}</span></div>`)
              .join('\n            ')}
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="products-strip" id="classes">
    <div class="strip-inner">
      <div class="strip-cards">
        ${heroClasses
          .map((c) => {
            const photo = PHOTO_BY_CLASS[c.name] || 'gym';
            return `<div class="product-card">
          <div class="product-thumb"><img src="/img/${photo}.jpg" alt="حصة ${esc(c.name)}" width="800" height="600" loading="lazy" /></div>
          <h4>${esc(c.name)}</h4>
          <span>${esc(clock(c.starts_at))} · ${esc(c.coach)}</span>
        </div>`;
          })
          .join('\n        ')}
      </div>
    </div>
  </section>

  <section class="section" id="features">
    <div class="section-head">
      <h2>من أول اشتراك لحد آخر تمرينة</h2>
      <p>العضويات والحضور والحصص والمدفوعات في مكان واحد، وكل حد في الفريق يشوف نفس الصورة.</p>
    </div>
    <div class="feature-grid">
      <div class="feature"><div class="ico">${I.users}</div><h3>عضويات منظمة</h3><p>كل عضو له خطة وتاريخ تجديد، وتنبيه قبل ما الاشتراك يخلص بأسبوعين.</p></div>
      <div class="feature"><div class="ico">${I.qr}</div><h3>حضور بكود QR</h3><p>العضو يدخل بالكود من الموبايل، والاستقبال يسجّل يدوي لو النت قطع.</p></div>
      <div class="feature"><div class="ico">${I.list}</div><h3>حصص ومدربين</h3><p>جدول الحصص لكل قاعة، عدد المتدربين، والمقاعد الفاضية قبل الحصة.</p></div>
      <div class="feature"><div class="ico">${I.card}</div><h3>مدفوعات وفواتير</h3><p>كاش أو فيزا أو محفظة، وكل دفعة لها رقم فاتورة وطريقة دفع.</p></div>
    </div>
  </section>

  <section class="section" id="trainers" style="background:#fff">
    <div class="section-head">
      <h2>مدربين متخصصين لكل هدف</h2>
      <p>كل مدرب له حصصه ومتدربيه، وتقييم من الأعضاء.</p>
    </div>
    <div class="trainer-grid">
      ${trainers
        .slice(0, 4)
        .map(
          (t) => `<div class="trainer-card">
        <div class="trainer-ava">${esc(tr(t.name).slice(0, 1))}</div>
        <div>
          <div class="cell-strong">${esc(t.name)}</div>
          <div class="cell-muted">${esc(t.specialty)}</div>
          <div class="trainer-meta"><span>${esc(String(t.rating))} من 5</span><span>${num(t.clients)} ${esc(tr(t.clients === 1 ? 'متدرب واحد' : 'متدربين'))}</span></div>
        </div>
      </div>`
        )
        .join('\n      ')}
    </div>
  </section>

</main>
${publicFooter()}`;

  return doc({
    title: 'جيم مانجر · ابدأ رحلتك واحنا معاك',
    description: 'نظام إدارة الجيم بالعربي: عضويات، اشتراكات، حضور، حصص، مدربين ومدفوعات.',
    body,
  });
}
