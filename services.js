// ملف إعدادات الخدمات لفاست كوينز

const FAST_SERVICES = [
  {
    id: "sell",
    title: "بيع عملات",
    href: "index6.html",
    icon: "sell",
    enabled: true
  },
  {
    id: "buy",
    title: "شراء عملات",
    href: "index5.html",
    icon: "buy",
    enabled: true
  },
  {
    id: "rates",
    title: "أسعار العملات",
    href: "index9.html",
    icon: "rates",
    enabled: true
  },
  {
    id: "platforms",
    title: "المنصات",
    href: "index7.html",
    icon: "platforms",
    enabled: true
  },
  {
    id: "games",
    title: "الألعاب",
    href: "index8.html",
    icon: "games",
    enabled: true
  },
  {
    id: "card",
    title: "إنشاء بطاقة",
    href: "index10.html",
    icon: "card",
    enabled: true
  },
  {
    id: "add-service",
    title: "إضافة خدمة",
    href: "index11.html",
    icon: "add",
    enabled: true
  },
  {
    id: "fastcoins",
    title: "فاست كوينز",
    href: "index12.html",
    icon: "fastcoins",
    enabled: true
  }, 
  
  {
    id: "add-service",
    title: "إضافة خدمة",
    href: "index11.html",
    icon: "add",
    enabled: true
  },
  
  {
    id: "add-service",
    title: "إضافة خدمة",
    href: "index11.html",
    icon: "add",
    enabled: true
  },
  
  {
    id: "add-service",
    title: "إضافة خدمة",
    href: "index11.html",
    icon: "add",
    enabled: true
  },
  
  {
    id: "add-service",
    title: "إضافة خدمة",
    href: "index11.html",
    icon: "add",
    enabled: true
  },
  
  
];

const FAST_SERVICES_STATE_KEY = "fast_services_enabled";

function loadServicesState() {
  try {
    const raw = localStorage.getItem(FAST_SERVICES_STATE_KEY);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch (e) {
    return {};
  }
}

function saveServicesState(state) {
  try {
    localStorage.setItem(FAST_SERVICES_STATE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn("لم يتم حفظ الحالة:", e);
  }
}

// هنا نخلي "إضافة خدمة" ثابتة ما تختفي حتى لو شلت الصح
function getEffectiveServices() {
  const state = loadServicesState();
  return FAST_SERVICES.map(s => {
    const stored = state[s.id];

    let enabled = typeof stored === "boolean" ? stored : !!s.enabled;

    // إجبار ظهور زر إضافة خدمة دائماً
    if (s.id === "add-service") {
      enabled = true;
    }

    return {
      ...s,
      enabled
    };
  });
}