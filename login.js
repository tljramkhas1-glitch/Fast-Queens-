// login.js  (إصدار مبسط مع تفعيل الدخول السريع)

// استيراد Firebase (موديول)
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getDatabase,
  ref,
  get
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js";

// إعدادات مشروعك (نفس اللي في signup.js بالضبط)
const firebaseConfig = {
  apiKey: "AIzaSyChQZ5_9wKz73-fONcTmipi54HUajwczkY",
  authDomain: "fast-queens.firebaseapp.com",
  projectId: "fast-queens",
  storageBucket: "fast-queens.firebasestorage.app",
  messagingSenderId: "651828148450",
  appId: "1:651828148450:web:333947765bdd2d1e10c6bb",
  measurementId: "G-L8X6CDY98L",
  databaseURL: "https://fast-queens-default-rtdb.firebaseio.com"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// مفاتيح الجلسة
const SESSION_KEY = "fast_session";
const PHONE_CACHE_KEY = "fast_saved_phone";
const BIOMETRIC_KEY = "fast_biometric_allowed"; // ✅ هل مسموح بالدخول السريع من هذا الجهاز؟
const SESSION_DURATION = 5 * 60 * 60 * 1000; // خمس ساعات

// عناصر الصفحة
const phoneInput = document.getElementById("phoneInput");
const passwordInput = document.getElementById("passwordInput");
const loginBtn = document.getElementById("loginBtn");
const fingerLogin = document.getElementById("fingerLogin");

// نافذة الرسائل
const modalBackdrop = document.getElementById("msgModal");
const modalTitle = document.getElementById("modalTitle");
const modalText = document.getElementById("modalText");
const modalBtn = document.getElementById("modalBtn");

function showModal(title, text, cb) {
  modalTitle.textContent = title || "رسالة";
  modalText.textContent = text || "";
  modalBackdrop.classList.add("show");
  
  const handler = () => {
    modalBackdrop.classList.remove("show");
    modalBtn.removeEventListener("click", handler);
    if (typeof cb === "function") cb();
  };
  modalBtn.addEventListener("click", handler);
}

// تحضير رقم الجوال بنفس طريقة التسجيل
function buildFullPhone(rawPhone) {
  let p = (rawPhone || "").trim().replace(/\s+/g, "");
  if (p.startsWith("0")) p = p.slice(1);
  return "+967" + p;
}

// تحميل رقم الجوال المخزَّن مسبقاً
(function prefillPhone() {
  const saved = localStorage.getItem(PHONE_CACHE_KEY);
  if (saved) {
    const pure = saved.replace("+967", "");
    phoneInput.value = pure;
  }
})();

// التحقق من صلاحية الجلسة
function getSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    if (!s || !s.createdAt) return null;
    const now = Date.now();
    if (now - s.createdAt > SESSION_DURATION) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return s;
  } catch {
    return null;
  }
}

// حفظ الجلسة
function saveSession(data) {
  const session = {
    fastId: data.fastId,
    phone: data.phone,
    createdAt: Date.now()
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

// ✅ سؤال المستخدم: هل تريد تفعيل الدخول السريع من هذا الجهاز؟
function maybeAskEnableBiometric() {
  const already = localStorage.getItem(BIOMETRIC_KEY);
  if (already === "yes") return; // مفعّل من قبل
  if (already === "no") return; // رفض من قبل
  
  showModal(
    "تفعيل الدخول السريع",
    "تم تسجيل دخولك بنجاح.\nهل تريد تفعيل زر الدخول السريع من هذا الجهاز (بجوار رمز البصمة)؟",
    () => {
      // نفتح مودال ثاني بسيط باستخدام window.confirm
      const ok = window.confirm("هل تسمح لهذا الجهاز بتخزين جلسة دخول سريعة لك؟");
      localStorage.setItem(BIOMETRIC_KEY, ok ? "yes" : "no");
    }
  );
}

// 🔐 زر تسجيل الدخول العادي
loginBtn.addEventListener("click", async () => {
  try {
    const rawPhone = phoneInput.value;
    const password = passwordInput.value;
    
    if (!rawPhone || !password) {
      showModal("تنبيه", "رجاءً أدخل رقم الموبايل وكلمة المرور.");
      return;
    }
    
    const fullPhone = buildFullPhone(rawPhone);
    
    // قراءة كل الحسابات من المسار الصحيح: accounts
    const snap = await get(ref(db, "accounts"));
    
    if (!snap.exists()) {
      showModal("خطأ", "لا توجد أي حسابات في القاعدة بعد.\nجرّب إنشاء حساب جديد أولاً.");
      return;
    }
    
    const accounts = snap.val();
    let foundAcc = null;
    
    // البحث عن الحساب بهذا الرقم
    for (const key in accounts) {
      const acc = accounts[key];
      if (acc && acc.phone === fullPhone) {
        foundAcc = acc;
        break;
      }
    }
    
    if (!foundAcc) {
      showModal("خطأ", "لا يوجد حساب مسجّل بهذا الرقم.\nتأكد من الرقم أو قم بإنشاء حساب جديد.");
      return;
    }
    
    if (!foundAcc.password || foundAcc.password !== password) {
      showModal("خطأ", "كلمة المرور غير صحيحة.\nحاول مرة أخرى.");
      return;
    }
    
    // تخزين الجلسة ٥ ساعات + حفظ رقم الجوال للمرات القادمة
    saveSession({
      fastId: foundAcc.fastId,
      phone: foundAcc.phone
    });
    localStorage.setItem(PHONE_CACHE_KEY, foundAcc.phone);
    
    // نسأله عن تفعيل الدخول السريع
    maybeAskEnableBiometric();
    
    showModal("تم تسجيل الدخول", "تم تسجيل الدخول بنجاح.\nسيتم نقلك إلى الصفحة الرئيسية.", () => {
      location.href = "index2.html";
    });
    
  } catch (err) {
    console.error("Firebase login error:", err);
    showModal(
      "خطأ",
      "حدث خطأ أثناء الاتصال بالخادم.\n" +
      "الكود: " + (err.code || "غير معروف") + "\n" +
      "الرسالة: " + (err.message || "")
    );
  }
});

// زر البصمة (يعتمد على الجلسة المخزّنة في المتصفح)
fingerLogin.addEventListener("click", () => {
  const allow = localStorage.getItem(BIOMETRIC_KEY);
  const session = getSession();
  
  if (allow !== "yes") {
    showModal(
      "تنبيه",
      "لم يتم تفعيل الدخول السريع من هذا الجهاز بعد.\n" +
      "سجّل الدخول مرّة واحدة برقم الموبايل وكلمة المرور، ثم وافق على تفعيل الدخول السريع."
    );
    return;
  }
  
  if (!session) {
    showModal(
      "تنبيه",
      "انتهت مدة الجلسة أو لا توجد جلسة فعّالة.\nرجاءً سجّل الدخول بكلمة المرور أولاً."
    );
    return;
  }
  
  // هنا نفترض أن جهازه نفسه مقفول بالبصمة / رمز الشاشة
  // إحنا نعتمد على أنه هو الوحيد اللي يفتح المتصفح على هذا الجهاز.
  showModal(
    "دخول سريع",
    "تم التحقق من جلستك الحالية.\nسيتم فتح حسابك الآن.",
    () => {
      location.href = "index2.html";
    }
  );
});