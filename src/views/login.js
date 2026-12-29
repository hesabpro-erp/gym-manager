import { doc, esc, I, brandLockup, langSwitch } from './layout.js';
import { num, money } from '../format.js';

export function loginPage({ kpis, error = '', next = '' }) {
  const body = `<div class="auth-wrap">
  <div class="auth-side">
    <div>
      <div style="margin-bottom:26px">${brandLockup({ size: 38, tone: 'light' })}</div>
      <h2 style="font-size:30px;line-height:1.5;margin:0 0 12px">إدارة الجيم كله من مكان واحد</h2>
      <p style="color:#d9e8bd;line-height:2;margin:0 0 26px">العضويات، الاشتراكات، الحضور بالـ QR، الحصص، والمدفوعات، على الكمبيوتر والموبايل.</p>
      <div class="stat-line" style="border-color:#5b8c1a;color:#fff"><b>${num(kpis.members)}</b><span style="color:#e4efd1">الأعضاء</span></div>
      <div class="stat-line" style="border-color:#5b8c1a;color:#fff"><b>${num(kpis.todayAttendance)}</b><span style="color:#e4efd1">حضور اليوم</span></div>
      <div class="stat-line" style="border-color:#5b8c1a;color:#fff"><b>${money(kpis.revenueMonth)}</b><span style="color:#e4efd1">إيراد الشهر</span></div>
    </div>
  </div>
  <div class="auth-main">
    <div class="auth-top">${langSwitch()}</div>
    <div class="auth-card">
      <h1 style="font-size:26px;margin:0 0 6px">تسجيل الدخول</h1>
      <p class="cell-muted" style="margin:0 0 22px">ادخل ببيانات حسابك في جيم مانجر</p>
      ${error ? `<div class="alert alert-error">${esc(error)}</div>` : ''}
      <form method="post" action="/login">
        <input type="hidden" name="next" value="${esc(next)}" />
        <div class="field"><label>البريد الإلكتروني</label><input name="email" type="email" dir="ltr" required placeholder="admin@gymmanager.app" /></div>
        <div class="field"><label>كلمة المرور</label><input name="password" type="password" required placeholder="••••••••" /></div>
        <button class="btn btn-block" type="submit">دخول</button>
      </form>
      <div class="demo-accounts">
        <div class="cell-muted" style="font-size:13px;margin-bottom:8px">حسابات تجريبية للعرض، الدخول يشتغل على طول</div>
        <a class="demo-card" href="/login/demo/admin">
          <span class="r">${I.user}<span>مدير الجيم</span></span>
          <span class="c" dir="ltr">admin@gymmanager.app · admin1234</span>
          <span class="w">كل الشاشات: الأعضاء، الاشتراكات، المدفوعات، التقارير</span>
        </a>
        <a class="demo-card" href="/login/demo/staff">
          <span class="r">${I.dumbbell}<span>مدرب</span></span>
          <span class="c" dir="ltr">trainer@gymmanager.app · trainer1234</span>
          <span class="w">حصصه وحضور المتدربين معاه</span>
        </a>
        <a class="demo-card" href="/login/demo/member">
          <span class="r">${I.qr}<span>عضو</span></span>
          <span class="c" dir="ltr">member@gymmanager.app · member1234</span>
          <span class="w">تطبيق العضو: اشتراكه وحضوره وحجز الحصص</span>
        </a>
      </div>
      <p style="margin:18px 0 0;font-size:13px;color:var(--muted)"><a href="/" style="color:#4d7c0f">العودة للرئيسية</a></p>
    </div>
  </div>
</div>`;
  return doc({ title: 'تسجيل الدخول · جيم مانجر', description: 'دخول إلى نظام جيم مانجر', body });
}
