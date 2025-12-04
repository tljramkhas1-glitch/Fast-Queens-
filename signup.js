// signup.js  (إصدار v3)

// استيراد Firebase (موديول)
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getDatabase,
  ref,
  set,
  get
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js";

// إعدادات مشروعك في Firebase
const firebaseConfig = {
  apiKey: "AIzaSyChQZ5_9wKz73-fONcTmipi54HUajwczkY",
  authDomain: "fast-queens.firebaseapp.com",
  projectId: "fast-queens",
  storageBucket: "fast-queens.firebasestorage.app",
  messagingSenderId: "651828148450",
  appId: "1:651828148450:web:333947765bdd2d1e10c6bb",
  measurementId: "G-L8X6CDY98L",
  // ⭕ غيّر هذا للرابط اللي يظهر لك في Realtime Database
  // مثال: https://fast-queens-default-rtdb.firebaseio.com
  databaseURL: "https://fast-queens-default-rtdb.firebaseio.com"
};

// تهيئة التطبيق والقاعدة
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// عناصر الصفحة
const inputs = document.querySelectorAll(".input-box"); // بالترتيب كما في الصفحة
// 0: الاسم الأول  | 1: الاسم الثاني | 2: الاسم الثالث | 3: اللقب | 4: الجوال | 5: كلمة المرور
const genderBoxes = document.querySelectorAll(".gender-box");
const termsCheck = document.querySelector(".terms input[type='checkbox']");
const signupBtn = document.querySelector(".login-btn");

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

// 🟢 اختيار الجنس (ذكر / أنثى)
let selectedGender = "";
genderBoxes.forEach((box) => {
  box.addEventListener("click", () => {
    genderBoxes.forEach(b => b.classList.remove("selected"));
    box.classList.add("selected");
    selectedGender = box.textContent.trim(); // "ذكر" أو "أنثى"
  });
});

// مولّد ID من 9 أرقام
function generateFastId() {
  let id = "";
  for (let i = 0; i < 9; i++) {
    id += Math.floor(Math.random() * 10);
  }
  return id;
}

// إنشاء Fast ID فريد (يتأكد أنه غير مستخدم)
async function getUniqueFastId() {
  for (let i = 0; i < 5; i++) {
    const id = generateFastId();
    const snap = await get(ref(db, "accounts/" + id));
    if (!snap.exists()) return id;
  }
  throw new Error("تعذر إنشاء معرّف فريد، حاول مرة أخرى");
}

// فورم الإنشاء
signupBtn.addEventListener("click", async () => {
  try {
    // قراءة الحقول
    const firstName = inputs[0].value.trim();
    const secondName = inputs[1].value.trim();
    const thirdName = inputs[2].value.trim();
    const lastName = inputs[3].value.trim();
    let phone = inputs[4].value.trim();
    const password = inputs[5].value.trim();
    
    // ✅ نفس صيغة الجوال في التسجيل والدخول
    // نزيل صفر البداية إن وجد، ثم نضيف +967
    phone = phone.replace(/\s+/g, "");
    if (phone.startsWith("0")) phone = phone.slice(1);
    const fullPhone = "+967" + phone;
    
    // التحقق من الحقول
    if (!firstName || !secondName || !thirdName || !lastName ||
      !phone || !password || !selectedGender) {
      showModal("تنبيه", "رجاءً عبّي كل الحقول واختر الجنس.");
      return;
    }
    
    if (password.length < 4) {
      showModal("تنبيه", "كلمة المرور يجب أن تكون على الأقل 4 أحرف أو أرقام.");
      return;
    }
    
    if (!termsCheck.checked) {
      showModal("تنبيه", "يجب الموافقة على الشروط والأحكام قبل إنشاء الحساب.");
      return;
    }
    
    // التحقق إن الرقم غير مسجّل مسبقاً (اختياري لكن مهم)
    const allSnap = await get(ref(db, "accounts"));
    if (allSnap.exists()) {
      const data = allSnap.val();
      const exists = Object.values(data).some(acc => acc.phone === fullPhone);
      if (exists) {
        showModal("تنبيه", "هذا الرقم مسجّل مسبقاً. جرّب تسجيل الدخول بدلاً من إنشاء حساب جديد.");
        return;
      }
    }
    
    // إنشاء ID
    const fastId = await getUniqueFastId();
    
    // تجميع الاسم الكامل
    const fullName = `${firstName} ${secondName} ${thirdName} ${lastName}`.trim();
    
    // حفظ في القاعدة
    const accountRef = ref(db, "accounts/" + fastId);
    
    await set(accountRef, {
      fastId: fastId,
      phone: fullPhone,
      firstName,
      secondName,
      thirdName,
      lastName,
      fullName,
      gender: selectedGender, // "ذكر" أو "أنثى"
      password: password, // ⚠️ الآن نص عادي، لاحقاً نعمل تشفير / هاش
      createdAt: Date.now()
    });
    
    // نجاح
    showModal(
      "تم إنشاء الحساب",
      `تم إنشاء حسابك بنجاح.\nمعرّفك في فاست كوينز هو: ${fastId}\n\nسيتم نقلك لصفحة تسجيل الدخول.`,
      () => {
        // حفظ رقم الهاتف للملء التلقائي في صفحة الدخول
        localStorage.setItem("fast_saved_phone", fullPhone);
        location.href = "index.html"; // صفحة تسجيل الدخول
      }
    );
    
  } catch (err) {
    console.error("Signup error:", err);
    showModal("خطأ", "حدث خطأ أثناء إنشاء الحساب.\nحاول مرة أخرى.");
  }
});