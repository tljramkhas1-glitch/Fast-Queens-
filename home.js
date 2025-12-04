// home.js

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getDatabase,
  ref,
  get
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js";

// إعدادات Firebase (نفس كل الصفحات)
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
const db  = getDatabase(app);

// نفس مفاتيح الجلسة
const SESSION_KEY      = "fast_session";
const SESSION_DURATION = 5 * 60 * 60 * 1000; // 5 ساعات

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
  } catch (e) {
    console.error("session parse error", e);
    return null;
  }
}

async function loadAccountInfo() {
  const session = getSession();
  if (!session) {
    console.warn("لا توجد جلسة فعّالة، لن يتم تحميل بيانات الحساب.");
    return;
  }

  const snap = await get(ref(db, "accounts"));
  if (!snap.exists()) {
    console.warn("لا توجد حسابات في القاعدة.");
    return;
  }

  const accounts = snap.val();
  let account = null;

  for (const key in accounts) {
    const acc = accounts[key];
    if (!acc) continue;
    if (session.fastId && acc.fastId === session.fastId) {
      account = acc;
      break;
    }
    if (!account && session.phone && acc.phone === session.phone) {
      account = acc;
    }
  }

  if (!account) {
    console.warn("لم يتم العثور على الحساب المرتبط بالجلسة.");
    return;
  }

  const firstName = (account.firstName || "").trim();
  const fullName = [
    account.firstName,
    account.secondName,
    account.thirdName,
    account.lastName
  ].filter(Boolean).join(" ");

  // 🔹 اسم تحت التحية – الاسم الأول فقط
  const topNameEl = document.getElementById("topAccountName");
  if (topNameEl) {
    topNameEl.textContent = firstName || "حسابي";
  }

  // 🔹 حرف الأفاتار
  const avatarEl = document.getElementById("accountAvatarLetter");
  if (avatarEl) {
    const letter = firstName ? firstName[0] : "ف";
    avatarEl.textContent = letter;
  }

  // 🔹 اسم صاحب الحساب في صفحة الحساب (الرباعي)
  const nameMainEl = document.getElementById("accountNameMain");
  if (nameMainEl) {
    nameMainEl.textContent = fullName || firstName || "اسم صاحب الحساب";
  }

  // 🔹 النص الصغير تحت الاسم (معرّف الحساب)
  const idMainEl = document.getElementById("accountIdMain");
  if (idMainEl && account.fastId) {
    idMainEl.textContent = "معرّف الحساب: " + account.fastId;
  }

  // 🔹 حقل المعرّف
  const idValueEl = document.getElementById("accountIdentifier");
  if (idValueEl && account.fastId) {
    idValueEl.textContent = account.fastId;
  }

  // 🔹 رقم الموبايل
  const phoneEl = document.getElementById("accountPhone");
  if (phoneEl && account.phone) {
    phoneEl.textContent = account.phone;
  }

  // ممكن لاحقاً تتحكم في حالة الحساب من نفس البيانات
  // مثال: لو عندك account.status == "pending" إلخ.
  // هنا خليتها "نشط" مثل ما هي.
}

loadAccountInfo().catch(err => {
  console.error("loadAccountInfo error:", err);
});