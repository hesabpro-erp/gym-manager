import { zoneParts } from './format.js';
import { one, all, run, getSetting } from './db.js';

export function localDay(offset = 0) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + offset);
  return d;
}

const isoOf = (d) => d.toISOString();
const DAY = 86400000;

export function kpis() {
  const today = localDay(0);
  const tomorrow = localDay(1);
  return {
    members: one('SELECT count(*) AS n FROM members').n,
    activeMembers: one("SELECT count(*) AS n FROM members WHERE status = 'نشط'").n,
    todayAttendance: one('SELECT count(*) AS n FROM attendance WHERE checked_in_at >= ? AND checked_in_at < ?', isoOf(today), isoOf(tomorrow)).n,
    renewals: one(
      "SELECT count(*) AS n FROM subscriptions WHERE ends_at >= ? AND ends_at < ?",
      isoOf(today),
      isoOf(new Date(today.getTime() + 14 * DAY))
    ).n,
    activeSubs: one("SELECT count(*) AS n FROM subscriptions WHERE status = 'نشط'").n,
    classesToday: one('SELECT count(*) AS n FROM classes WHERE starts_at >= ? AND starts_at < ?', isoOf(today), isoOf(tomorrow)).n,
    revenueMonth: one('SELECT coalesce(sum(amount),0) AS s FROM payments WHERE paid_at >= ? AND status = ?', isoOf(new Date(today.getFullYear(), today.getMonth(), 1)), 'مدفوع').s,
    revenueToday: one('SELECT coalesce(sum(amount),0) AS s FROM payments WHERE paid_at >= ? AND paid_at < ? AND status = ?', isoOf(today), isoOf(tomorrow), 'مدفوع').s,
  };
}

export function attendanceSeries(days = 14) {
  const rows = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const from = localDay(-i);
    const to = localDay(-i + 1);
    const n = one('SELECT count(*) AS n FROM attendance WHERE checked_in_at >= ? AND checked_in_at < ?', isoOf(from), isoOf(to)).n;
    rows.push({ date: from, count: n });
  }
  return rows;
}

export function classesToday(limit = 8) {
  const today = localDay(0);
  const tomorrow = localDay(1);
  return all(
    `SELECT c.*, (SELECT count(*) FROM class_bookings b WHERE b.class_id = c.id AND b.status = 'مؤكد') AS booked
     FROM classes c WHERE c.starts_at >= ? AND c.starts_at < ? ORDER BY c.starts_at LIMIT ?`,
    isoOf(today),
    isoOf(tomorrow),
    limit
  );
}

export function recentCheckins(limit = 6) {
  return all(
    `SELECT a.*, m.name AS member_name, m.plan_id, p.name AS plan_name
     FROM attendance a JOIN members m ON m.id = a.member_id JOIN plans p ON p.id = m.plan_id
     ORDER BY a.checked_in_at DESC LIMIT ?`,
    limit
  );
}

export function membersList(limit = 40, status = '', offset = 0) {
  const where = status ? 'WHERE m.status = ?' : '';
  const params = status ? [status] : [];
  const rows = all(
    `SELECT m.*, p.name AS plan_name, p.price AS plan_price,
      (SELECT max(ends_at) FROM subscriptions s WHERE s.member_id = m.id) AS ends_at
     FROM members m JOIN plans p ON p.id = m.plan_id ${where} ORDER BY m.joined_at DESC LIMIT ? OFFSET ?`,
    ...params,
    limit,
    offset
  );
  // The page says how many members match the filter, not just how many it printed.
  rows.total = one(`SELECT count(*) AS n FROM members m JOIN plans p ON p.id = m.plan_id ${where}`, ...params).n;
  return rows;
}

export function memberStatuses() {
  return all('SELECT status, count(*) AS n FROM members GROUP BY status ORDER BY n DESC');
}

export function plans() {
  return all(
    `SELECT p.*, (SELECT count(*) FROM members m WHERE m.plan_id = p.id) AS members
     FROM plans p ORDER BY p.price`
  );
}

export function planBreakdown() {
  return all(
    `SELECT p.name, count(m.id) AS n, coalesce(sum(p.price),0) AS value
     FROM plans p LEFT JOIN members m ON m.plan_id = p.id GROUP BY p.id ORDER BY n DESC`
  );
}

export function subscriptionsList(limit = 40, filter = '', offset = 0) {
  const where = filter === 'soon'
    ? "WHERE s.status = 'نشط' AND s.ends_at >= ? AND s.ends_at < ?"
    : '';
  const params = filter === 'soon'
    ? [isoOf(localDay(0)), isoOf(new Date(localDay(0).getTime() + 14 * DAY)), limit]
    : [limit];
  const rows = all(
    `SELECT s.*, m.name AS member_name, m.phone, p.name AS plan_name
     FROM subscriptions s JOIN members m ON m.id = s.member_id JOIN plans p ON p.id = s.plan_id
     ${where} ORDER BY s.ends_at ASC LIMIT ? OFFSET ?`,
    ...params,
    offset
  );
  rows.total = one(`SELECT count(*) AS n FROM subscriptions s JOIN members m ON m.id = s.member_id JOIN plans p ON p.id = s.plan_id ${where}`, ...params.slice(0, -1)).n;
  return rows;
}

export function attendanceList(limit = 50, dayOffset = 0, offset = 0) {
  const from = localDay(dayOffset);
  const to = localDay(dayOffset + 1);
  const rows = all(
    `SELECT a.*, m.name AS member_name, m.phone, p.name AS plan_name
     FROM attendance a JOIN members m ON m.id = a.member_id JOIN plans p ON p.id = m.plan_id
     WHERE a.checked_in_at >= ? AND a.checked_in_at < ? ORDER BY a.checked_in_at DESC LIMIT ? OFFSET ?`,
    isoOf(from),
    isoOf(to),
    limit,
    offset
  );
  rows.total = one('SELECT count(*) AS n FROM attendance a WHERE a.checked_in_at >= ? AND a.checked_in_at < ?', isoOf(from), isoOf(to)).n;
  return rows;
}

export function attendanceByHour(dayOffset = 0) {
  const from = localDay(dayOffset);
  const to = localDay(dayOffset + 1);
  const rows = all(
    `SELECT checked_in_at FROM attendance WHERE checked_in_at >= ? AND checked_in_at < ?`,
    isoOf(from),
    isoOf(to)
  );
  const buckets = new Array(18).fill(0);
  for (const r of rows) {
    const zp = zoneParts(r.checked_in_at);
    const h = zp ? zp.h : 0;
    if (h >= 6 && h <= 23) buckets[h - 6] += 1;
  }
  return buckets.map((n, i) => ({ hour: i + 6, n }));
}

export function methodBreakdown() {
  return all("SELECT method, count(*) AS n FROM attendance WHERE checked_in_at >= ? GROUP BY method ORDER BY n DESC", isoOf(new Date(Date.now() - 30 * DAY)));
}

export function classesList(limit = 40, fromOffset = 0, offset = 0) {
  const rows = all(
    `SELECT c.*, (SELECT count(*) FROM class_bookings b WHERE b.class_id = c.id AND b.status = 'مؤكد') AS booked
     FROM classes c WHERE c.starts_at >= ? ORDER BY c.starts_at LIMIT ? OFFSET ?`,
    isoOf(localDay(fromOffset)),
    limit,
    offset
  );
  rows.total = one('SELECT count(*) AS n FROM classes c WHERE c.starts_at >= ?', isoOf(localDay(fromOffset))).n;
  return rows;
}

export function trainersList() {
  return all(
    `SELECT t.*, (SELECT count(*) FROM classes c WHERE c.coach = t.name) AS sessions
     FROM trainers t ORDER BY t.clients DESC`
  );
}

export function workoutsList(limit = 30) {
  return all(
    `SELECT w.*, m.name AS member_name, t.name AS trainer_name
     FROM workouts w JOIN members m ON m.id = w.member_id JOIN trainers t ON t.id = w.trainer_id
     ORDER BY w.created_at DESC LIMIT ?`,
    limit
  );
}

export function paymentsList(limit = 40, method = '', offset = 0) {
  const where = method ? 'WHERE p.method = ?' : '';
  const params = method ? [method] : [];
  const rows = all(
    `SELECT p.*, m.name AS member_name FROM payments p JOIN members m ON m.id = p.member_id
     ${where} ORDER BY p.paid_at DESC LIMIT ? OFFSET ?`,
    ...params,
    limit,
    offset
  );
  rows.total = one(`SELECT count(*) AS n FROM payments p ${where}`, ...params).n;
  return rows;
}

export function paymentMethods() {
  return all('SELECT method, count(*) AS n, coalesce(sum(amount),0) AS total FROM payments GROUP BY method ORDER BY total DESC');
}

export function revenueByMonth(months = 6) {
  const out = [];
  const now = new Date();
  for (let i = months - 1; i >= 0; i -= 1) {
    const from = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const to = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
    const row = one('SELECT coalesce(sum(amount),0) AS s, count(*) AS n FROM payments WHERE paid_at >= ? AND paid_at < ? AND status = ?', isoOf(from), isoOf(to), 'مدفوع');
    out.push({ from, total: row.s, count: row.n });
  }
  return out;
}

export function signupsByMonth(months = 6) {
  const out = [];
  const now = new Date();
  for (let i = months - 1; i >= 0; i -= 1) {
    const from = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const to = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
    out.push({ from, n: one('SELECT count(*) AS n FROM members WHERE joined_at >= ? AND joined_at < ?', isoOf(from), isoOf(to)).n });
  }
  return out;
}

export function memberFor(user) {
  if (!user) return null;
  return one(
    `SELECT m.*, p.name AS plan_name, p.price AS plan_price, p.features,
       (SELECT ends_at FROM subscriptions s WHERE s.member_id = m.id ORDER BY ends_at DESC LIMIT 1) AS ends_at,
       (SELECT starts_at FROM subscriptions s WHERE s.member_id = m.id ORDER BY ends_at DESC LIMIT 1) AS starts_at
     FROM members m JOIN plans p ON p.id = m.plan_id WHERE m.name = ? ORDER BY m.id LIMIT 1`,
    user.name
  );
}

export function memberAttendanceCount(memberId) {
  return one('SELECT count(*) AS n FROM attendance WHERE member_id = ?', memberId).n;
}

export function memberNextClass(memberId) {
  return one(
    `SELECT c.* FROM classes c WHERE c.starts_at >= ? ORDER BY c.starts_at LIMIT 1`,
    isoOf(new Date())
  );
}

export function memberWorkout(memberId) {
  return one(
    `SELECT w.*, t.name AS trainer_name FROM workouts w JOIN trainers t ON t.id = w.trainer_id WHERE w.member_id = ? ORDER BY w.created_at DESC LIMIT 1`,
    memberId
  );
}

export function trainerToday(name) {
  const from = localDay(0);
  const to = localDay(1);
  return all(
    `SELECT c.*, (SELECT count(*) FROM class_bookings b WHERE b.class_id = c.id AND b.status = 'مؤكد') AS booked
     FROM classes c WHERE c.coach = ? AND c.starts_at >= ? AND c.starts_at < ? ORDER BY c.starts_at`,
    name,
    isoOf(from),
    isoOf(to)
  );
}

export function trainerWeek(name) {
  return all(
    `SELECT c.*, (SELECT count(*) FROM class_bookings b WHERE b.class_id = c.id AND b.status = 'مؤكد') AS booked
     FROM classes c WHERE c.coach = ? AND c.starts_at >= ? ORDER BY c.starts_at LIMIT 12`,
    name,
    isoOf(localDay(0))
  );
}

export function trainerClients(name) {
  return one(
    `SELECT count(DISTINCT w.member_id) AS n FROM workouts w JOIN trainers t ON t.id = w.trainer_id WHERE t.name = ?`,
    name
  ).n;
}

export function settingsAll() {
  return all('SELECT key, value FROM settings ORDER BY key');
}

export function logAttendance(memberId, method = 'يدوي') {
  const now = new Date();
  const out = run('INSERT INTO attendance (member_id, checked_in_at, checked_out_at, method) VALUES (?, ?, NULL, ?)', memberId, now.toISOString(), method);
  return Number(out.lastInsertRowid);
}

export { getSetting };
