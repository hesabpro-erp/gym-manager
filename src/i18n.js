// Single source of truth for language: one dictionary module, one template set.
// Arabic is the source language used in the templates; DICT.en maps every visible
// string to English. Nothing in the views is duplicated per language.

const LANGS = ['ar', 'en'];
let LANG = 'ar';
let PATH = '/';

export function setLang(value) {
  LANG = LANGS.includes(String(value || '').toLowerCase()) ? String(value).toLowerCase() : 'ar';
  return LANG;
}
export function getLang() {
  return LANG;
}
export function isEn() {
  return LANG === 'en';
}
export function setPath(p) {
  PATH = p || '/';
}
export function path() {
  return PATH;
}

// lang from cookie, then ?lang=, then default ar
export function langFromRequest(req, url) {
  const cookies = parseCookies(req.headers.cookie || '');
  const q = url ? url.searchParams.get('lang') : null;
  if (q && LANGS.includes(q.toLowerCase())) return q.toLowerCase();
  if (cookies.lang && LANGS.includes(cookies.lang.toLowerCase())) return cookies.lang.toLowerCase();
  return 'ar';
}

export function parseCookies(header) {
  const out = {};
  for (const part of String(header || '').split(';')) {
    const i = part.indexOf('=');
    if (i > -1) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}

export function langCookie(lang) {
  return `lang=${lang}; Path=/; Max-Age=${60 * 60 * 24 * 365}; SameSite=Lax`;
}

// Link that flips the language and keeps the visitor on the same page.
export function switchUrl(lang) {
  const base = PATH || '/';
  const sep = base.includes('?') ? '&' : '?';
  return `${base}${sep}lang=${lang}`;
}

export const DICT = {
  ar: {},
  en: {
  "يناير": "January",
  "فبراير": "February",
  "مارس": "March",
  "أبريل": "April",
  "مايو": "May",
  "يونيو": "June",
  "يوليو": "July",
  "أغسطس": "August",
  "سبتمبر": "September",
  "أكتوبر": "October",
  "نوفمبر": "November",
  "ديسمبر": "December",
  "الأحد": "Sunday",
  "الاثنين": "Monday",
  "الثلاثاء": "Tuesday",
  "الأربعاء": "Wednesday",
  "الخميس": "Thursday",
  "الجمعة": "Friday",
  "السبت": "Saturday",
  "ص": "AM",
  "م": "m²",
  "شهر": "month",
  "شهور": "months",
  "شهريًا": "monthly",
  "الرئيسية": "Home",
  "لوحة التحكم": "Dashboard",
  "تسجيل الدخول": "Sign in",
  "تسجيل الخروج": "Sign out",
  "خروج": "Sign out",
  "دخول": "Sign in",
  "الإدارة": "Admin",
  "التقارير": "Reports",
  "البحث": "Search",
  "الإعدادات": "Settings",
  "حسابي": "Account",
  "التنبيهات": "Alerts",
  "الكل": "All",
  "رجوع": "Back",
  "حفظ": "Save",
  "حفظ الإعدادات": "Save settings",
  "إلغاء": "Cancel",
  "حذف": "Delete",
  "إضافة": "Add",
  "تعديل": "Edit",
  "جديد": "New",
  "إضافة جديد": "Add new",
  "الاسم": "Name",
  "البريد": "Email",
  "البريد الإلكتروني": "Email",
  "كلمة المرور": "Password",
  "الهاتف": "Phone",
  "الدور": "Role",
  "الحالة": "Status",
  "التاريخ": "Date",
  "النوع": "Type",
  "السعر": "Price",
  "التكلفة": "Cost",
  "الملاحظات": "Notes",
  "ملاحظات": "Notes",
  "الوصف": "Description",
  "الدعم": "Support",
  "المنصة": "Platform",
  "المكتب": "Office",
  "المدينة": "City",
  "العنوان": "Address",
  "مدفوع": "Paid",
  "ساري": "Active",
  "منجز": "Done",
  "نشط": "Active",
  "متاحة": "Available",
  "تم": "Done",
  "مستحق": "Due",
  "قيد التجديد": "Renewing",
  "مجدول": "Scheduled",
  "محجوزة": "Reserved",
  "جاري": "In progress",
  "تم التواصل": "Contacted",
  "متأخر": "Overdue",
  "ملغي": "Cancelled",
  "مفقود": "Lost",
  "منتهي": "Expired",
  "منتهية": "Ended",
  "عاجل": "Urgent",
  "مستعجل": "Urgent",
  "تحت الصيانة": "Under maintenance",
  "مفتوح": "Open",
  "عادي": "Normal",
  "مهم": "High",
  "مؤجرة": "Rented",
  "معاينة": {
  "plain": "Viewing",
  "one": "viewing",
  "other": "viewings"
  },
  "عقد": "Contract",
  "جاري التنفيذ": "In progress",
  "منجز ": "Done",
  "تطبيق": "Apply",
  "ابحث": "Search",
  "كل الأنواع": "All types",
  "كل الحالات": "All statuses",
  "كل المدن": "All cities",
  "نتيجة": {
  "one": "result",
  "other": "results"
  },
  "صف": {
  "one": "row",
  "other": "rows"
  },
  "وحدة": {
  "plain": "Units",
  "one": "unit",
  "other": "units"
  },
  "موعد": {
  "one": "appointment",
  "other": "appointments"
  },
  "غرف": "rooms",
  "حمام": "bath",
  "م²": "m²",
  "م ·": "m² ·",
  "م في": "m² in",
  "معاينات": "Viewings",
  "عملاء": "Clients",
  "عملاء محتملون": "Leads",
  "مندوب": "Agent",
  "المندوب": "Agent",
  "عميل": "Client",
  "العميل": "Client",
  "مستأجر": "Tenant",
  "المستأجر": "Tenant",
  "ملاك": "Owners",
  "الملاك": "Owners",
  "الوظيفة": "Job",
  "الأولوية": "Priority",
  "الفريق": "Team",
  "الكود": "Code",
  "كود": "Code",
  "الوحدة": "Unit",
  "الوحدات": "Units",
  "العقود": "Contracts",
  "العقد": "Contract",
  "المستأجرون": "Tenants",
  "العقارات": "Listings",
  "المواعيد": "Appointments",
  "الصيانة": "Maintenance",
  "العمولة": "Commission",
  "العملاء المحتملون": "Leads",
  "المرحلة": "Stage",
  "المصدر": "Source",
  "الميزانية": "Budget",
  "الاهتمام": "Interest",
  "الساعة": "Time",
  "اليوم": "Day",
  "الطلب": "Request",
  "الإيجار": "Rent",
  "إيجار": "Rent",
  "بيع": "Sale",
  "للإيجار": "For rent",
  "للبيع": "For sale",
  "الأسعار": "Pricing",
  "الصفحة غير موجودة": "Page not found",
  "حدث خطأ غير متوقع": "Something went wrong",
  "البيانات": "Data",
  "الاسم الكامل": "Full name",
  "الكل ": "All ",
  "عربي": "العربية",
  "حسابات التجربة": "Demo accounts",
  "حسابات الدخول": "Sign-in accounts",
  "اضغط لتعبئة البيانات": "Click to fill the form",
  "رجوع للصفحة الرئيسية": "Back to the home page",
  "تأكيد الحذف": "Confirm delete",
  "هل أنت متأكد من": "Are you sure you want to delete",
  "هل أنت متأكد من حذف": "Are you sure you want to delete",
  "؟": "?",
  "هذا الإجراء لا يمكن التراجع عنه.": "This action cannot be undone.",
  "تأكيد": "Confirm",
  "أنت": "You",
  "حساب": {
  "plain": "Accounts",
  "one": "account",
  "other": "accounts"
  },
  "المسمى الوظيفي": "Job title",
  "يدخل النظام فوراً": "Signs in immediately",
  "إضافة حساب": "Add account",
  "إضافة الحساب": "Add account",
  "حذف الحساب": "Delete account",
  "لا يمكنك حذف حسابك الحالي": "You cannot delete the account you are signed in with",
  "لا يمكن حذف آخر مدير في النظام": "The last remaining administrator cannot be deleted",
  "لا يمكن حذف الحساب المسجل به الآن، ولا آخر مدير في النظام.": "You cannot delete the account you are signed in with, or the last administrator.",
  "البريد مستخدم بالفعل": "That email is already in use",
  "كلمة المرور قصيرة": "Password is too short",
  "الاسم والبريد الإلكتروني مطلوبين": "Name and email are required",
  "كلمة المرور لازم 6 حروف على الأقل": "Password must be at least 6 characters",
  "تمت إضافة الحساب": "Account added",
  "تم حذف الحساب": "Account deleted",
  "الحساب غير موجود": "Account not found",
  "اسم الموظف": "Staff name",
  "اسم الموظف ": "Staff name",
  "مدير": "Admin",
  "أنت ": "You",
  "الحساب": "Account",
  "لا يمكن": "You cannot",
  "رجوع للقائمة": "Back to list",
  "للقائمة": "to the list",
  "صورة": "Image",
  "جدول": "Table",
  "تحدث معنا": "Talk to us",
  "رقم": "number",
  "الشهر": "month",
  "في": "in",
  "من": "from",
  "عرض": "View",
  "حلها": "Resolved",
  "الموظف المسؤول": "Assigned agent",
  "دلوقتي": "now",
  "منذ": "since",
  "ادخل النظام": "Open the system",
  "خطط العضوية": "Membership plans",
  "خطة تنشيف": "Cutting plan",
  "حصة النهاردة": "classes today",
  "حصة": "Class",
  "احجز الحصة": "Book the class",
  "عضوية نشطة": "active memberships",
  "حصص اليوم": "Today's classes",
  "سارية المفعول": "In force",
  "حضور النهاردة": "Today's check-ins",
  "موظف استقبال": "Front desk",
  "مدير فرع": "Branch manager",
  "8 أحرف على الأقل": "8 characters minimum",
  "مستخدم": "User",
  "عضو": "Member",
  "الشرقاوي": "El Sharkawy",
  "اسم العضو": "Member name",
  "في الصفحة": "on the page",
  "كل عضويات الجيم وبياناتها": "Every gym membership and its details",
  "بيانات الجيم والمستخدمين": "Gym details and users",
  "ملخص الجيم — فرع أسيوط": "Gym summary, Assiut branch",
  "/شهر": "/month",
  "/شهور": "/months",
  "/سنة": "/year",
  "عضويات، اشتراكات، حضور، حصص، ومدفوعات، كله في مكان واحد.": "Memberships, subscriptions, attendance, classes and payments, all in one place.",
  "الجيم": "Gym",
  "ينتهي": "ends",
  "الاشتراك ينتهي": "Subscription ends",
  "يبدأ": "Starts",
  "المميزات": "Features",
  "مسجلين في الجيم": "registered in the gym",
  "مسجلين": "registered",
  "جرّب دلوقتي": "Try it now",
  "شاهد الحصص": "See classes",
  "شاهد العرض": "See it working",
  "نظام إدارة الجيم": "Gym management system",
  "عضويات، اشتراكات، حضور، حصص، مدربين ومدفوعات، على الكمبيوتر والموبايل.": "Memberships, subscriptions, attendance, classes, trainers and payments, on desktop and mobile.",
  "أسيوط، مصر": "Assiut, Egypt",
  "دليل الاستخدام": "User guide",
  "الأسئلة الشائعة": "FAQ",
  "سياسة الإلغاء": "Cancellation policy",
  "كل الحقوق محفوظة.": "All rights reserved.",
  "آخر": "Last",
  "بيانات حقيقية في قاعدة البيانات": "Real data from the database",
  "موزعة على القاعات": "across the rooms",
  "الأسبوع": "Week",
  "موظف": "staff member",
  "المستخدم": "user",
  "الخطط": "Plans",
  "الأعضاء": "Members",
  "الاشتراكات": "Subscriptions",
  "الحضور": "Attendance",
  "الحصص": "Classes",
  "التمارين": "Exercises",
  "المدفوعات": "Payments",
  "أحمد": "Ahmed",
  "أحمد سامي": "Ahmed Samy",
  "أشرف": "Ashraf",
  "أمنية": "Omnia",
  "أيمن": "Ayman",
  "إبراهيم": "Ibrahim",
  "إيمان": "Eman",
  "البدري": "El Badry",
  "الحسيني": "El Husseiny",
  "السيد": "El Sayed",
  "الشريف": "El Sherif",
  "النجار": "El Naggar",
  "بسمة": "Basma",
  "جابر": "Gaber",
  "حسن": "Hassan",
  "خالد": "Khaled",
  "دينا": "Dina",
  "رامي": "Ramy",
  "رانيا": "Rania",
  "رشدي": "Roshdy",
  "زكي": "Zaki",
  "سارة": "Sara",
  "سارة محمود": "Sara Mahmoud",
  "سامح": "Sameh",
  "سعيد": "Saeed",
  "سلمى": "Salma",
  "سليمان": "Soliman",
  "شريف": "Sherif",
  "شريف منصور": "Sherif Mansour",
  "شعبان": "Shaaban",
  "شيماء": "Shaimaa",
  "طارق": "Tarek",
  "عادل": "Adel",
  "عبد الله": "Abdullah",
  "علا": "Ola",
  "علاء": "Alaa",
  "علي": "Ali",
  "عمر": "Omar",
  "عمرو زكي": "Amr Zaki",
  "عوض": "Awad",
  "غادة": "Ghada",
  "فؤاد": "Fouad",
  "فاطمة": "Fatma",
  "قنا": "Qena",
  "قنديل": "Kandil",
  "كريم": "Karim",
  "كريم علي": "Karim Ali",
  "محمد": "Mohamed",
  "محمد رجب": "Mohamed Ragab",
  "محمود": "Mahmoud",
  "مراد": "Morad",
  "مريم": "Mariam",
  "مصطفى": "Mostafa",
  "مصطفى جابر": "Mostafa Gaber",
  "منصور": "Mansour",
  "منى": "Mona",
  "متولي": "Metwally",
  "نهى": "Noha",
  "نورهان": "Nourhan",
  "نورهان سعيد": "Nourhan Saeed",
  "هبة": "Heba",
  "هدى فتحي": "Hoda Fathy",
  "هشام": "Hisham",
  "هند": "Hind",
  "وليد": "Walid",
  "ياسمين": "Yasmine",
  "ياسمين مراد": "Yasmine Morad",
  "يوسف": "Yousef",
  "عمر ": "Omar ",
  "القاهرة": "Cairo",
  "الجيزة": "Giza",
  "الإسكندرية": "Alexandria",
  "المنصورة": "Mansoura",
  "أسيوط": "Assiut",
  "الأقصر": "Luxor",
  "الإسماعيلية": "Ismailia",
  "الزقازيق": "Zagazig",
  "الفيوم": "Fayoum",
  "المنيا": "Minya",
  "بني سويف": "Beni Suef",
  "بورسعيد": "Port Said",
  "سوهاج": "Sohag",
  "طنطا": "Tanta",
  "فرع أسيوط": "Assiut branch",
  "شارع الجمهورية": "Gomhoria Street",
  "أمام برج المحافظة": "Facing the governorate tower",
  "باقة الطالب": "Student plan",
  "باقة العائلة": "Family plan",
  "باقات الجيم كاملة": "Full gym packages",
  "باقات العضوية وأسعارها": "Membership packages and prices",
  "الأكثر طلبًا": "Most popular",
  "الأكثر مرونة": "Most flexible",
  "توفير": "Save",
  "توفير 12%": "Save 12%",
  "توفير 22%": "Save 22%",
  "توفير 33%": "Save 33%",
  "حتى 4 أفراد": "Up to 4 people",
  "شهري": "Monthly",
  "ربع سنوي": "Quarterly",
  "نصف سنوي": "Half-year",
  "سنوي": "Yearly",
  "سنة": "year",
  "يوم": "day",
  "أيام": "days",
  "دخول غير محدود قبل 4 عصرًا، حصص جماعية": "Unlimited access before 4 pm, group classes",
  "دخول غير محدود، خزانة، حصة جماعية واحدة أسبوعيًا": "Unlimited access, locker, one group class a week",
  "دخول غير محدود، خزانة، كل الحصص الجماعية": "Unlimited access, locker, all group classes",
  "دخول غير محدود، كل الحصص، متابعة وزن شهرية": "Unlimited access, all classes, monthly weight check",
  "دخول غير محدود، كل الحصص، مدرب شخصي 4 حصص": "Unlimited access, all classes, 4 personal training sessions",
  "أربع عضويات كاملة، حصص جماعية، خزانة لكل فرد": "Four full memberships, group classes, a locker each",
  "الخطة": "Plan",
  "خطة": "Plan",
  "خطط التمرين": "Workout plans",
  "خطط تناسب كل هدف": "Plans for every goal",
  "خطتك الحالية": "Your current plan",
  "توزيع الخطط": "Plan mix",
  "خطط التدريب المخصصة للأعضاء": "Custom training plans for members",
  "خطة بطن وأرداف": "Abs and glutes plan",
  "خطة تأهيل": "Rehab plan",
  "خطة تضخيم": "Bulking plan",
  "خطة قوة": "Strength plan",
  "خطة لياقة عامة": "General fitness plan",
  "المدرب": "Trainer",
  "المدربين": "Trainers",
  "مدرب": "Trainer",
  "مدربين متخصصين لكل هدف": "Specialist trainers for every goal",
  "الحصة": "Class",
  "كل الحصص": "All classes",
  "جدول الحصص": "Class schedule",
  "جدول الحصص الجماعية والقاعات": "Group classes and studios",
  "جدول الحصص لكل قاعة، عدد المتدربين، والمقاعد الفاضية قبل الحصة.": "Each studio's timetable, headcount and free spots before the class.",
  "زومبا": "Zumba",
  "زومبا ورقص": "Zumba and dance",
  "بيلاتس": "Pilates",
  "يوجا": "Yoga",
  "يوجا وبيلاتس": "Yoga and Pilates",
  "كروس فيت": "CrossFit",
  "كمال أجسام": "Bodybuilding",
  "كمال أجسام وقوة": "Bodybuilding and strength",
  "ملاكمة": "Boxing",
  "ملاكمة وكيك بوكسينج": "Boxing and kickboxing",
  "حلقة الملاكمة": "Boxing ring",
  "سباحة": "Swimming",
  "حمام السباحة": "Swimming pool",
  "كارديو وأوزان خفيفة": "Cardio and light weights",
  "كور وأوزان": "Core and weights",
  "لياقة وكارديو": "Fitness and cardio",
  "تغذية ولياقة نسائية": "Nutrition and women's fitness",
  "تقوية وإطالة": "Strength and mobility",
  "تأهيل إصابات": "Injury rehab",
  "رفعات أساسية": "Basic lifts",
  "دوائر كامل الجسم": "Full-body circuits",
  "دفع وسحب وأرجل": "Push, pull and legs",
  "قاعة الحديد": "Weights studio",
  "قاعة الكارديو": "Cardio studio",
  "قاعة الكروس": "Cross studio",
  "قاعة الهدوء": "Quiet studio",
  "غرفة التأهيل": "Rehab room",
  "القاعة": "Studio",
  "المستوى": "Level",
  "مبتدئ": "Beginner",
  "متوسط": "Intermediate",
  "متقدم": "Advanced",
  "كل المستويات": "All levels",
  "الحجز": "Booking",
  "مفيش حصص متاحة للحجز": "No classes open for booking",
  "تم حجز حصة": "Class booked",
  "لا توجد حصة النهاردة": "No class today",
  "لا توجد حصة قادمة": "No upcoming class",
  "حصة قادمة": "Upcoming class",
  "حصة في جدولك": "Class on your schedule",
  "حصص النهاردة": "Today's classes",
  "مفيش حصص النهاردة": "No classes today",
  "متدرب": "Trainee",
  "متدرب في خططك": "trainees on your plans",
  "متدرب محجوز النهاردة": "booked today",
  "من 5": "out of 5",
  "دقيقة": "min",
  "التركيز": "Focus",
  "برنامج التمرين": "Workout programme",
  "لا يوجد برنامج مسجّل": "No programme on record",
  "من أول اشتراك لحد آخر تمرينة": "From the first subscription to the last rep",
  "أعضاء": "Members",
  "عضو في الجيم": "gym members",
  "العضو": "Member",
  "أعضاء جدد": "New members",
  "انضموا الشهر ده": "joined this month",
  "عضويات منظمة": "Memberships, renewals first",
  "عضوية": "Membership",
  "عضوية رقم": "Membership no.",
  "مفيش عضوية مرتبطة بالحساب": "No membership linked to your account",
  "العضو غير موجود": "Member not found",
  "العضو يدخل بالكود من الموبايل، والاستقبال يسجّل يدوي لو النت قطع.": "Members check in with the app code; reception logs it by hand if the connection drops.",
  "حضور": "Attendance",
  "حضور اليوم": "Today's check-ins",
  "سجل الحضور": "Attendance log",
  "سجّل الحضور": "Check in",
  "تأكيد الحضور": "Confirm check-in",
  "تم تسجيل حضور": "Check-in saved",
  "حضور بكود QR": "QR check-in",
  "كود QR للدخول": "Entry QR code",
  "كود الدخول": "Entry code",
  "تسجيل الدخول والخروج اليومي": "Daily check-in and check-out",
  "تسجيل مباشر من الاستقبال والتطبيق": "Logged from reception and the app",
  "طرق التسجيل": "Check-in methods",
  "طريقة التسجيل": "Check-in method",
  "بالكارنيه": "By card",
  "يدوي": "Manual",
  "الطريقة": "Method",
  "لسه جوه": "still inside",
  "الحضور حسب الساعة": "Check-ins by hour",
  "اشتراكات نشطة": "Active subscriptions",
  "كل الاشتراكات": "All subscriptions",
  "اشتراكك:": "Your subscription:",
  "اشترك": "Subscribe",
  "تجديد قريب": "Renewing soon",
  "تجديدات قريبة": "Renewals coming up",
  "تجديد خلال 14 يوم ·": "Renews within 14 days ·",
  "متوسط الاشتراك": "Average subscription",
  "لكل اشتراك نشط": "per active subscription",
  "مدة كل اشتراك وتاريخ تجديده": "Each subscription's term and renewal date",
  "كل عضو له خطة وتاريخ تجديد، وتنبيه قبل ما الاشتراك يخلص بأسبوعين.": "Every member has a plan and a renewal date, with a two-week warning before it ends.",
  "مدفوعات محصّلة": "collected payments",
  "مدفوعات وفواتير": "Payments and invoices",
  "آخر المدفوعات": "Recent payments",
  "الفاتورة": "Invoice",
  "الفواتير وطرق التحصيل": "Invoices and collection methods",
  "حسب طريقة الدفع": "By payment method",
  "كاش": "Cash",
  "فيزا": "Visa",
  "فودافون كاش": "Vodafone Cash",
  "انستاباي": "InstaPay",
  "كاش أو فيزا أو محفظة، وكل دفعة لها رقم فاتورة وطريقة دفع.": "Cash, Visa or wallet, and every payment has an invoice number and a method.",
  "مسترد": "Refunded",
  "مؤكد": "Confirmed",
  "عملية": "Transaction",
  "القيمة": "Amount",
  "الإيراد الشهري": "Monthly revenue",
  "إيراد الشهر": "This month's revenue",
  "إيراد النهاردة": "Today's revenue",
  "إيراد 6 شهور": "Six-month revenue",
  "من الاشتراكات والتمارين": "From subscriptions and training",
  "بيانات الجيم": "Gym details",
  "مستخدمو النظام": "System users",
  "اسم الجيم": "Gym name",
  "مواعيد العمل": "Opening hours",
  "تواصل": "Contact",
  "اتصل بنا": "Call us",
  "من نحن": "About us",
  "الشركة": "Company",
  "الفرع": "Branch",
  "تاريخ الإنشاء": "Created",
  "تاريخ الانضمام": "Joined",
  "الوقت": "Time",
  "الموعد": "Time",
  "النهاردة": "Today",
  "النهاردة ": "Today",
  "باقي": "left",
  "يوم باقي": "days left",
  "خلال 14 يوم": "within 14 days",
  "آخر 14 يوم": "Last 14 days",
  "الأداء خلال 14 يوم": "Last 14 days",
  "ملخص الجيم": "Gym summary",
  "ملخص سريع": "Quick summary",
  "أرقام حقيقية من قاعدة البيانات": "Real numbers from the database",
  "الأداء والإيراد على مدار الشهر": "Performance and revenue across the month",
  "في قاعدة البيانات": "in the database",
  "حدث خطأ": "Something went wrong",
  "غير موجود": "Not found",
  "غير موجود · جيم مانجر": "Not found · Gym Manager",
  "القائمة": "List",
  "التليفون": "Phone",
  "الموبايل": "Mobile",
  "المنتج": "Item",
  "الجنس": "Gender",
  "ذكر": "Male",
  "أنثى": "Female",
  "الجدول": "Schedule",
  "الاشتراك": "Subscription",
  "التطبيق": "App",
  "تطبيق العضو": "Member app",
  "تطبيق المدرب": "Trainer app",
  "الخروج": "Sign out",
  "تم حفظ الإعدادات": "Settings saved",
  "البريد الإلكتروني أو كلمة المرور غير صحيحة": "Wrong email or password",
  "حسابات تجريبية للعرض": "Demo accounts for preview",
  "مدير الجيم": "Gym manager",
  "متوقف": "Paused",
  "موقوف": "Suspended",
  "تسجيل": "Check in",
  "الدخول": "Sign in",
  "العودة للرئيسية": "Back to the home page",
  "دخول إلى نظام جيم مانجر": "Sign in to Gym Manager",
  "ادخل ببيانات حسابك في جيم مانجر": "Sign in with your Gym Manager account",
  "جيم مانجر": "Gym Manager",
  "ابدأ رحلتك واحنا معاك": "Run the whole gym from one place",
  "جيم مانجر · ابدأ رحلتك واحنا معاك": "Gym Manager · Operations console",
  "جيم مانجر · نظام إدارة الجيم": "Gym Manager · Operations console",
  "نظام سهل وسريع على الكمبيوتر والموبايل، بالعربي والإنجليزي.": "A fast, simple system on desktop and mobile, in Arabic and English.",
  "نظام إدارة الجيم بالعربي: عضويات، اشتراكات، حضور، حصص، مدربين ومدفوعات.": "Arabic gym management: memberships, subscriptions, attendance, classes, trainers and payments.",
  "إدارة الجيم والعضويات والحصص والمدفوعات في مكان واحد، من أسيوط لكل المحافظات.": "Run the gym, memberships, classes and payments in one place, from Assiut to every governorate.",
  "العضويات والحضور والحصص والمدفوعات في مكان واحد، وكل حد في الفريق يشوف نفس الصورة.": "Memberships, attendance, classes and payments in one place, and everyone on the team sees the same picture.",
  "اختيار المدة اللي تناسبك، وكل خطة بتشمل دخول غير محدود.": "Pick the term that suits you; every plan includes unlimited access.",
  "اختيار المدة اللي تناسبك، وكل خطة بتشمل دخول غير محدود": "Pick the term that suits you; every plan includes unlimited access",
  "تواصل معنا": "Talk to us",
  "عضويات، اشتراكات، حضور، حصص، ومدفوعات": "memberships, subscriptions, attendance, classes and payments",
  "كله في مكان واحد.": "all in one place.",
  "حصص ومدربين": "Classes and trainers",
  "كل مدرب له حصصه ومتدربيه، وتقييم من الأعضاء.": "Every trainer has their classes and trainees, with member ratings.",
  "المستخدمون": "Users",
  "إضافة عضو": "Add member",
  "عضو جديد": "New member",
  "إضافة مدرب": "Add trainer",
  "حذف العضو": "Delete member",
  "إدارة الجيم كله من مكان واحد": "Run the whole gym from one place",
  "العضويات، الاشتراكات، الحضور بالـ QR، الحصص، والمدفوعات، على الكمبيوتر والموبايل، بالعربي والإنجليزي.": "Memberships, subscriptions, QR check-in, classes and payments, on desktop and mobile, in Arabic and English.",
  "العضويات، الاشتراكات، الحضور بالـ QR، الحصص، والمدفوعات، على الكمبيوتر والموبايل.": "Memberships, subscriptions, QR check-in, classes and payments, on desktop and mobile.",
  "إجمالي الأعضاء": "Total members",
  "حسابات تجريبية للعرض، الدخول يشتغل على طول": "Demo accounts, sign-in works right away",
  "كل الشاشات: الأعضاء، الاشتراكات، المدفوعات، التقارير": "Every screen: members, subscriptions, payments, reports",
  "حصصه وحضور المتدربين معاه": "Their classes and their trainees check in",
  "تطبيق العضو: اشتراكه وحضوره وحجز الحصص": "Member app: plan, check-in and class booking",
  "متدرب واحد": "trainee",
  "متدربين": "trainees"
  },
};

export const MISSING = new Set();

function resolve(value, count) {
  if (typeof value === 'string') return value;
  if (!value) return null;
  if (count === undefined || count === null) return value.plain || value.other || value.one || null;
  if (count === 1) return value.one || value.plain || value.other || null;
  return value.other || value.plain || value.one || null;
}

// t() for server code that builds a string outside a template.
// The English a reader sees for a stored string, whatever the current language:
// search compares against it so a row is findable by what it prints.
export function englishText(value) {
  const text = String(value == null ? '' : value);
  return AR.test(text) ? translateText(text) : text;
}

export function t(key, count) {
  const table = DICT[LANG] || DICT.ar;
  const hit = resolve(table[key], count);
  return hit == null ? key : hit;
}

const AR = /[\u0600-\u06FF]/;
const AR_RUN = /[\u0600-\u06FF](?:[\u0600-\u06FF\u060C\u061B\u061F\u0640]|[ \t](?=[\u0600-\u06FF]))*/g;
const NUM_WORDS = /^([\d\u0660-\u0669][\d,.\u0660-\u0669]*)\s*([\u0600-\u06FF][\u0600-\u06FF\s\u060C]*)$/;

const ATTRS = ['placeholder', 'title', 'aria-label', 'alt', 'content', 'data-name'];

// Per-app phrase patterns for generated text such as "شقة 140م في المعادي".
const PATTERNS = ([] || []).map(([src, out]) => [new RegExp(src), out]);

function translateRunWords(run) {
  return run
    .split(/\s+/)
    .map((w) => resolve(DICT.en[w]) || w)
    .join(' ');
}

function applyPattern(core) {
  for (const [re, out] of PATTERNS) {
    const m = core.match(re);
    if (!m) continue;
    return out.replace(/\{(\d)\}/g, (_, i) => {
      const part = m[Number(i)] || '';
      return AR.test(part) ? (DICT.en[part] || translateRunWords(part)) : part;
    });
  }
  return null;
}

// Greedy longest-phrase matching over the words of a text node, so a whole
// sentence in the dictionary wins over its individual words.
function translateText(text) {
  if (!AR.test(text)) return text;
  // A clock time is a number plus a meridiem, not a word to translate.
  if (/^\s*\d{1,2}:\d{2}(\s*(AM|PM|[\u0645\u0635]))?\s*$/.test(text)) return text;
  const lead = (text.match(/^\s*/) || [''])[0];
  const tail = (text.match(/\s*$/) || [''])[0];
  const core = text.trim();
  if (!core) return text;

  const whole = resolve(DICT.en[core]);
  if (whole != null) return lead + whole + tail;

  const patterned = applyPattern(core);
  if (patterned) return lead + patterned + tail;

  const words = core.split(/\s+/);
  const out = [];
  let i = 0;
  let unmatched = 0;
  while (i < words.length) {
    const word = words[i];
    // "12 وحدة" -> "12 units"
    if (/^[\d,]+$/.test(word) && i + 1 < words.length && DICT.en[words[i + 1]] && typeof DICT.en[words[i + 1]] === 'object') {
      const next = resolve(DICT.en[words[i + 1]], Number(word.replace(/,/g, '')));
      if (next != null) {
        out.push(`${word} ${next}`);
        i += 2;
        continue;
      }
    }
    // "156م" / "156م²" -> "156 m²"
    const area = word.match(/^([\d,.]+)\s*(م²|م)$/);
    if (area) {
      out.push(`${area[1]} m²`);
      i += 1;
      continue;
    }
    let matched = false;
    for (let n = Math.min(16, words.length - i); n >= 1; n--) {
      const phrase = words.slice(i, i + n).join(' ');
      const hit = resolve(DICT.en[phrase]);
      if (hit != null) {
        out.push(hit);
        i += n;
        matched = true;
        break;
      }
      // tolerate a trailing full stop or comma on the last word
      const bare = phrase.replace(/[.،:]$/, '');
      if (bare !== phrase) {
        const hitBare = resolve(DICT.en[bare]);
        if (hitBare != null) {
          out.push(hitBare + phrase.slice(bare.length));
          i += n;
          matched = true;
          break;
        }
      }
    }
    if (!matched) {
      if (AR.test(word)) {
        MISSING.add(word);
        unmatched += 1;
      }
      out.push(word);
      i += 1;
    }
  }
  // A sentence we only partly recognise reads worse than one left alone, and
  // the audit catches it, so keep the source text instead of a half mix.
  if (unmatched > 0 && words.length > 3) return text;
  return lead + out.join(' ') + tail;
}

function fixTag(tag) {
  let out = tag;
  for (const attr of ATTRS) {
    const re = new RegExp(`(${attr}=")([^"]*)(")`, 'i');
    out = out.replace(re, (m, a, val, z) => (AR.test(val) ? a + translateText(val) + z : m));
  }
  return out;
}

// <option> with no value attribute would submit the translated label; pin the
// original text as the value before translating anything.
function pinOptionValues(html) {
  return html.replace(/<option(?![^>]*\bvalue=)([^>]*)>([^<]*)<\/option>/gi, (m, attrs, label) => {
    if (!AR.test(label)) return m;
    return `<option${attrs} value="${label.trim().replace(/"/g, '&quot;')}">${label}</option>`;
  });
}

export function localizeHtml(html) {
  if (LANG === 'ar') return html;
  const src = pinOptionValues(html);
  return src.replace(
    /<!--[\s\S]*?-->|<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>|<\/?[a-zA-Z][^>]*>|[^<]+/g,
    (tok) => {
      if (tok.startsWith('<!--')) return tok;
      if (/^<(script|style)\b/i.test(tok)) return tok;
      if (tok[0] === '<') return fixTag(tok);
      return translateText(tok);
    }
  );
}

export function htmlLangAttrs() {
  return `lang="${LANG}" dir="${LANG === 'en' ? 'ltr' : 'rtl'}"`;
}
