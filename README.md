# جيم مانجر (Gym Manager)

نظام إدارة جيم بالعربي (RTL): الأعضاء، الخطط، الاشتراكات، الحضور، الحصص، التمارين، والمدفوعات، مع تطبيقين للموبايل (العضو والمدرب).

## التشغيل

```bash
node server.js          # Node 22.5+ (يستخدم node:sqlite المدمج، بدون أي حزم خارجية)
# http://localhost:3000
```

قاعدة البيانات SQLite تُنشأ وتُزرع تلقائيًا في `data/gym-manager.db` أول مرة (860 عضو، 136 حصة، حضور 60 يوم سابق + النهاردة).

## الحسابات التجريبية

| الدور | البريد | كلمة المرور | الدخول السريع |
| --- | --- | --- | --- |
| مدير الجيم | admin@gymmanager.app | admin1234 | `/login/demo/admin` |
| مدرب | trainer@gymmanager.app | trainer1234 | `/login/demo/staff` |
| عضو | member@gymmanager.app | member1234 | `/login/demo/member` |

## الصفحات

- `/` صفحة الهبوط (حضور حقيقي من قاعدة البيانات، حصص النهاردة بصور فعلية)
- `/app` لوحة التحكم · `/app/members` · `/app/plans` · `/app/subscriptions` · `/app/attendance`
- `/app/classes` · `/app/workouts` · `/app/payments` · `/app/reports` · `/app/admin`
- `/m/member` تطبيق العضو (كود QR للدخول، الاشتراك، حجز الحصة، برنامج التمرين)
- `/m/trainer` تطبيق المدرب (حصص النهاردة، تسجيل الحضور، جدولي)

## الصلاحيات

- `admin`: كل صفحات `/app` والتطبيقين.
- `staff` (مدرب): يُحوَّل من `/app` إلى `/m/trainer` فقط.
- `member` (عضو): يُحوَّل من `/app` إلى `/m/member` فقط.

التحقق من الدور بيحصل على السيرفر قبل أي صفحة، مش في الواجهة.

## النشر

- `git branch -M main` قبل الدفع.
- Node 22.5+ مطلوب (`node:sqlite`)، ومفيش `npm install`.
- قاعدة البيانات ملف SQLite على القرص: محتاج disk دائم (Render disk) مش serverless.
- متغيرات البيئة: `PORT` (اختياري)، `DISABLE_QUICK_LOGIN=1` يقفل روابط الدخول السريع في الإنتاج.

## الصور

صور من Pexels (ترخيص Pexels، استخدام مجاني) داخل `public/img/`: `swim.jpg` (حمام سباحة)، `box.jpg` (ملاكمة)، `yoga.jpg` (يوجا)، `weights.jpg` (حديد)، `gym.jpg` (صالة الجيم).
