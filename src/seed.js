import { db, one, run } from './db.js';
import { hashPassword } from './auth.js';

function lcg(seed) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

const rnd = lcg(20260518);
const pick = (arr) => arr[Math.floor(rnd() * arr.length) % arr.length];
const between = (a, b) => a + Math.floor(rnd() * (b - a + 1));

const USERS = [
  { name: 'محمد رجب', email: 'admin@gymmanager.app', password: 'admin1234', role: 'admin', job_title: 'مدير الجيم' },
  { name: 'أحمد سامي', email: 'trainer@gymmanager.app', password: 'trainer1234', role: 'staff', job_title: 'مدرب' },
  { name: 'سارة محمود', email: 'member@gymmanager.app', password: 'member1234', role: 'member', job_title: 'عضو' },
];

const FIRST_M = ['محمد', 'أحمد', 'محمود', 'مصطفى', 'كريم', 'عمر', 'حسن', 'إبراهيم', 'يوسف', 'طارق', 'شريف', 'أيمن', 'هشام', 'خالد', 'سامح', 'علاء', 'رامي', 'وليد', 'عادل', 'أشرف'];
const FIRST_F = ['سارة', 'منى', 'هبة', 'نورهان', 'دينا', 'ياسمين', 'مريم', 'أمنية', 'شيماء', 'رانيا', 'هند', 'سلمى', 'نهى', 'إيمان', 'فاطمة', 'علا', 'بسمة', 'غادة'];
const LAST = ['محمود', 'علي', 'حسن', 'طارق', 'سعيد', 'فؤاد', 'مراد', 'شعبان', 'الشريف', 'عبد الله', 'الحسيني', 'متولي', 'رشدي', 'النجار', 'عوض', 'زكي', 'السيد', 'جابر', 'قنديل', 'البدري', 'سليمان', 'منصور'];
const CITIES = ['القاهرة', 'الجيزة', 'أسيوط', 'الإسكندرية', 'المنيا', 'سوهاج', 'المنصورة', 'طنطا', 'الفيوم', 'بني سويف', 'الزقازيق', 'قنا', 'الأقصر', 'بورسعيد', 'الإسماعيلية'];

const PLANS = [
  ['شهري', 450, 1, 'الأكثر مرونة', 'دخول غير محدود، خزانة، حصة جماعية واحدة أسبوعيًا'],
  ['ربع سنوي', 1200, 3, 'الأكثر طلبًا', 'دخول غير محدود، خزانة، كل الحصص الجماعية'],
  ['نصف سنوي', 2100, 6, 'توفير 22%', 'دخول غير محدود، كل الحصص، متابعة وزن شهرية'],
  ['سنوي', 3600, 12, 'توفير 33%', 'دخول غير محدود، كل الحصص، مدرب شخصي 4 حصص'],
  ['باقة الطالب', 900, 3, 'بالكارنيه', 'دخول غير محدود قبل 4 عصرًا، حصص جماعية'],
  ['باقة العائلة', 6500, 12, 'حتى 4 أفراد', 'أربع عضويات كاملة، حصص جماعية، خزانة لكل فرد'],
];

const TRAINERS = [
  ['أحمد سامي', 'كمال أجسام وقوة', '01001122334', 34, 4.8],
  ['هدى فتحي', 'يوجا وبيلاتس', '01112233445', 28, 4.9],
  ['كريم علي', 'ملاكمة وكيك بوكسينج', '01223344556', 22, 4.7],
  ['مصطفى جابر', 'لياقة وكارديو', '01034455667', 41, 4.6],
  ['نورهان سعيد', 'زومبا ورقص', '01145566778', 19, 4.8],
  ['عمرو زكي', 'سباحة', '01256677889', 26, 4.9],
  ['شريف منصور', 'تأهيل إصابات', '01067788990', 12, 4.5],
  ['ياسمين مراد', 'تغذية ولياقة نسائية', '01178899001', 31, 4.7],
];

const CLASSES = [
  ['كمال أجسام', 'أحمد سامي', 'قاعة الحديد', 24, 18, 60, 'متوسط'],
  ['يوجا', 'هدى فتحي', 'قاعة الهدوء', 18, 19, 55, 'مبتدئ'],
  ['ملاكمة', 'كريم علي', 'حلقة الملاكمة', 16, 20, 60, 'متقدم'],
  ['سباحة', 'عمرو زكي', 'حمام السباحة', 20, 21, 45, 'كل المستويات'],
  ['زومبا', 'نورهان سعيد', 'قاعة الكارديو', 22, 17, 50, 'مبتدئ'],
  ['كروس فيت', 'مصطفى جابر', 'قاعة الكروس', 20, 16, 45, 'متقدم'],
  ['بيلاتس', 'هدى فتحي', 'قاعة الهدوء', 16, 15, 50, 'مبتدئ'],
  ['تأهيل إصابات', 'شريف منصور', 'غرفة التأهيل', 8, 14, 40, 'كل المستويات'],
];

const METHODS = ['كاش', 'فيزا', 'فودافون كاش', 'انستاباي'];

function dayStart(offsetDays = 0) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + offsetDays);
  return d;
}

function iso(d) {
  return d.toISOString();
}

export function seed() {
  const users = db.prepare('INSERT INTO users (name, email, password_hash, role, job_title) VALUES (?, ?, ?, ?, ?)');
  for (const u of USERS) users.run(u.name, u.email, hashPassword(u.password), u.role, u.job_title);

  const planStmt = db.prepare('INSERT INTO plans (name, price, months, tag, features) VALUES (?, ?, ?, ?, ?)');
  PLANS.forEach((p) => planStmt.run(p[0], p[1], p[2], p[3], p[4]));

  const trainerStmt = db.prepare('INSERT INTO trainers (name, specialty, phone, clients, rating, joined_at) VALUES (?, ?, ?, ?, ?, ?)');
  TRAINERS.forEach((t, i) => trainerStmt.run(t[0], t[1], t[2], t[3], t[4], iso(dayStart(-700 + i * 61))));

  const memberStmt = db.prepare('INSERT INTO members (name, phone, email, city, gender, plan_id, status, joined_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
  const subStmt = db.prepare('INSERT INTO subscriptions (member_id, plan_id, starts_at, ends_at, status, amount) VALUES (?, ?, ?, ?, ?, ?)');
  const payStmt = db.prepare('INSERT INTO payments (member_id, subscription_id, amount, method, paid_at, invoice_no, status) VALUES (?, ?, ?, ?, ?, ?, ?)');

  const TOTAL = 860;
  const RENEW_SOON = 37;
  const planWeights = [3, 1, 5, 2, 4, 6];
  const planIds = [1, 2, 3, 4, 5, 6];
  const weighted = [];
  planIds.forEach((id, i) => {
    for (let k = 0; k < planWeights[i]; k += 1) weighted.push(id);
  });

  const today = dayStart(0);
  let invoice = 4800;

  for (let i = 1; i <= TOTAL; i += 1) {
    const female = rnd() < 0.42;
    const first = female ? pick(FIRST_F) : pick(FIRST_M);
    const last = pick(LAST);
    const name = i === 1 ? 'سارة محمود' : `${first} ${last}`;
    const planId = weighted[Math.floor(rnd() * weighted.length)];
    const plan = PLANS[planId - 1];
    const city = pick(CITIES);
    const phone = `01${between(0, 2)}${String(between(10000000, 99999999)).slice(0, 8)}`;
    const joinedDaysAgo = between(1, 900);
    const joined = dayStart(-joinedDaysAgo);
    const renews = i > 1 && i <= RENEW_SOON + 1;
    const status = renews ? 'نشط' : rnd() < 0.06 ? 'متوقف' : 'نشط';
    memberStmt.run(name, phone, null, city, female ? 'أنثى' : 'ذكر', planId, status, iso(joined));

    let endsAt;
    if (i === 1) {
      endsAt = dayStart(18);
    } else if (renews) {
      endsAt = dayStart(between(0, 13));
    } else {
      endsAt = dayStart(between(15, 380));
    }
    const startsAt = new Date(endsAt);
    startsAt.setMonth(startsAt.getMonth() - plan[2]);
    const subStatus = status === 'متوقف' ? 'موقوف' : 'نشط';
    const info = subStmt.run(i, planId, iso(startsAt), iso(endsAt), subStatus, plan[1]);
    invoice += 1;
    payStmt.run(
      i,
      Number(info.lastInsertRowid),
      plan[1],
      pick(METHODS),
      iso(startsAt),
      `GM-${invoice}`,
      status === 'متوقف' ? 'مسترد' : 'مدفوع'
    );
  }

  for (let i = 0; i < 180; i += 1) {
    const memberId = between(1, TOTAL);
    invoice += 1;
    payStmt.run(
      memberId,
      null,
      pick([250, 300, 450, 600, 900, 1200]),
      pick(METHODS),
      iso(dayStart(-between(0, 300))),
      `GM-${invoice}`,
      'مدفوع'
    );
  }

  const attStmt = db.prepare('INSERT INTO attendance (member_id, checked_in_at, checked_out_at, method) VALUES (?, ?, ?, ?)');
  const methods = ['QR', 'يدوي', 'التطبيق'];

  for (let i = 0; i < 142; i += 1) {
    const hour = pick([6, 7, 8, 9, 10, 11, 16, 17, 18, 19, 20, 21]);
    const minute = between(0, 59);
    const inAt = new Date(today);
    inAt.setHours(hour, minute, 0, 0);
    const outAt = new Date(inAt);
    outAt.setMinutes(outAt.getMinutes() + between(45, 105));
    attStmt.run(between(1, TOTAL), iso(inAt), iso(outAt), pick(methods));
  }

  for (let d = 1; d <= 60; d += 1) {
    const base = [118, 96, 104, 88, 132, 76, 64][new Date(dayStart(-d)).getDay()];
    const count = Math.max(52, base + between(-14, 26));
    for (let i = 0; i < count; i += 1) {
      const hour = pick([6, 7, 8, 9, 10, 11, 16, 17, 18, 19, 20, 21]);
      const inAt = new Date(dayStart(-d));
      inAt.setHours(hour, between(0, 59), 0, 0);
      const outAt = new Date(inAt);
      outAt.setMinutes(outAt.getMinutes() + between(40, 110));
      attStmt.run(between(1, TOTAL), iso(inAt), iso(outAt), pick(methods));
    }
  }

  const classStmt = db.prepare('INSERT INTO classes (name, coach, room, capacity, starts_at, duration_min, level) VALUES (?, ?, ?, ?, ?, ?, ?)');
  const bookStmt = db.prepare('INSERT INTO class_bookings (class_id, member_id, booked_at, status) VALUES (?, ?, ?, ?)');
  for (let d = -3; d <= 13; d += 1) {
    for (const c of CLASSES) {
      const start = new Date(dayStart(d));
      start.setHours(c[4], 0, 0, 0);
      const info = classStmt.run(c[0], c[1], c[2], c[3], iso(start), c[5], c[6]);
      const booked = Math.min(c[3], between(Math.floor(c[3] * 0.45), c[3]));
      for (let b = 0; b < booked; b += 1) {
        bookStmt.run(Number(info.lastInsertRowid), between(1, TOTAL), iso(dayStart(d - between(1, 6))), 'مؤكد');
      }
    }
  }

  const workoutStmt = db.prepare('INSERT INTO workouts (member_id, trainer_id, title, focus, days_per_week, level, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)');
  const WORKOUTS = [
    ['خطة تضخيم', 'دفع وسحب وأرجل', 4, 'متوسط'],
    ['خطة تنشيف', 'كارديو وأوزان خفيفة', 5, 'مبتدئ'],
    ['خطة قوة', 'رفعات أساسية', 3, 'متقدم'],
    ['خطة لياقة عامة', 'دوائر كامل الجسم', 3, 'مبتدئ'],
    ['خطة تأهيل', 'تقوية وإطالة', 2, 'كل المستويات'],
    ['خطة بطن وأرداف', 'كور وأوزان', 4, 'متوسط'],
  ];
  for (let i = 0; i < 240; i += 1) {
    const w = pick(WORKOUTS);
    workoutStmt.run(between(1, TOTAL), between(1, TRAINERS.length), w[0], w[1], w[2], w[3], iso(dayStart(-between(1, 120))));
  }

  // the demo member account has an active plan and a workout of her own
  workoutStmt.run(1, 1, 'خطة تنشيف', 'كارديو وأوزان خفيفة', 4, 'متوسط', iso(dayStart(-21)));

  const settings = db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value');
  settings.run('company_name', 'جيم مانجر');
  settings.run('branch_name', 'فرع أسيوط — شارع الجمهورية');
  settings.run('phone', '088 234 5678');
  settings.run('address', 'أسيوط — شارع الجمهورية — أمام برج المحافظة');
  settings.run('open_hours', '6 صباحًا — 12 منتصف الليل');
}
