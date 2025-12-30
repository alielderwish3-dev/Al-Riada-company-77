/* =========================================================
   JSproject.js  (مرتب حسب الصفحات)
   1) الصفحة الرئيسية
   2) الخدمات
   3) من نحن (التقييم)
   4) تواصل معنا
   + زر الرجوع للأعلى + نظام الأدمن
   ========================================================= */


/* =========================================================
   (A) دوال عامة (تُستخدم في أكثر من صفحة)
   ========================================================= */

/**
 * contactAlert()
 * تُستخدم في الصفحة الرئيسية غالبًا عند الضغط على زر (طلب/عروض)
 */
function contactAlert() {
  alert("شكراً لتواصلك معنا، سيتم الرد عليك قريباً");
}

/**
 * escapeHtml()
 * لحماية النص الذي يكتبه المستخدم (حتى لا يكسر شكل الصفحة)
 */
function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/**
 * toggleOptions(id)
 * مربوطة بالـ checkbox داخل صفحة الخدمات (onclick)
 * تفتح/تغلق خيارات كل خدمة
 */
function toggleOptions(id) {
  const el = document.getElementById(id);
  if (!el) return;

  if (el.style.display === "none" || el.style.display === "") {
    el.style.display = "block";
  } else {
    el.style.display = "none";
  }
}


/* =========================================================
   (B) عند تحميل الصفحة (DOM Ready) نشغّل أي صفحة حسب العناصر الموجودة
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {
  initMainPage();      // الصفحة الرئيسية
  initServicesPage();  // صفحة الخدمات
  initAboutPage();     // صفحة من نحن (التقييم/الملاحظات)
  initContactPage();   // صفحة تواصل معنا
  initBackToTop();     // زر الرجوع للأعلى (مشترك)
  initAdminSystem();   // نظام الأدمن (لو موجود في الصفحة)
});


/* =========================================================
   1) الصفحة الرئيسية (Mainpage.html)
   - هنا تضع أي حركات ديناميكية تخص الرئيسية (إن وجدت)
   ========================================================= */
function initMainPage() {
  // مثال: لو عندك عناصر خاصة بالرئيسية وتبي تضيف لها تأثيرات مستقبلًا
  // نتحقق من وجود شيء يدل أننا في الرئيسية:
  const hero = document.querySelector(".hero");
  if (!hero) return;

  // حاليًا لا يوجد فورم رئيسي في الكود، لذلك نتركها جاهزة للتوسعة.
  // يمكنك إضافة scroll-to-section أو تحريك cards هنا لاحقًا.
}


/* =========================================================
   2) صفحة الخدمات (services.html)
   - فورم طلب خدمة + عرض "تفاصيل الطلب" تحت الفورم
   ========================================================= */
function initServicesPage() {
  const form = document.getElementById("serviceForm");
  if (!form) return; // إذا الصفحة ليست خدمات، اخرج

  const bookingResult = document.getElementById("bookingResult");
  const bookingDetails = document.getElementById("bookingDetails");

  // خريطة أسماء أقسام الخيارات (مجرد أسماء للعرض لو احتجناها)
  const serviceMap = {
    laborOptions: "👷‍♂️ العمالة",
    equipmentOptions: "🚜 الآليات الثقيلة",
    deliveryOptions: "🚚 سيارات التوصيل",
    fourOptions: "🚙 سيارات الدفع الرباعي"
  };

  /**
   * دالة مساعدة: تجلب textarea التفاصيل/الملاحظات سواء كان لها id أو لا
   * (لأن بعض نسخ HTML عندك فيها textarea بدون id)
   */
  function getDetailsNote() {
    const byId = document.getElementById("details");
    if (byId) return byId.value.trim();
    // إن لم يوجد id=details نأخذ أول textarea داخل الفورم
    const ta = form.querySelector("textarea");
    return ta ? ta.value.trim() : "";
  }

  /**
   * نجمع الأرقام من داخل قسم معين (laborOptions...الخ)
   * ونرجع Array of strings
   */
  function collectQtyLines(sectionId, labels) {
    const box = document.getElementById(sectionId);
    if (!box) return [];

    const nums = box.querySelectorAll("input[type='number']");
    const lines = [];

    // كل label يقابله input بنفس الترتيب
    labels.forEach((label, i) => {
      const v = Number(nums[i]?.value || 0);
      if (v > 0) lines.push(`${label}: ${v}`);
    });

    // لو القسم محدد لكن ما كتب أعداد
    if (lines.length === 0) lines.push(`${serviceMap[sectionId]} (لم يتم تحديد العدد)`);

    return lines;
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    // اخفاء نتيجة الحجز في كل محاولة جديدة
    if (bookingResult) bookingResult.style.display = "none";
    if (bookingDetails) bookingDetails.innerHTML = "";

    const name = document.getElementById("name")?.value.trim();
    const phone = document.getElementById("phone")?.value.trim();
    const note = getDetailsNote(); // ملاحظات اختيارية

    // تحقق أساسي
    if (!name || !phone) {
      alert("رجاءً عبّئ الاسم ورقم الهاتف.");
      return;
    }

    // تحقق: يجب اختيار خدمة واحدة على الأقل
    const checkedServices = document.querySelectorAll(".serviceCheck:checked");
    if (checkedServices.length === 0) {
      alert("يرجى اختيار خدمة واحدة على الأقل");
      return;
    }

    // نجمع تفاصيل الخدمات المطلوبة (تفاصيل الطلب)
    const selectedServices = [];

    // إذا الـ checkbox الخاص بالعمالة تم اختياره
    if (document.querySelector("input[onclick*='laborOptions']")?.checked) {
      selectedServices.push(...collectQtyLines("laborOptions", ["👷‍♂️ عمالة عامة", "👷‍♂️ فنيين"]));
    }

    // إذا الآليات الثقيلة
    if (document.querySelector("input[onclick*='equipmentOptions']")?.checked) {
      selectedServices.push(...collectQtyLines("equipmentOptions", ["🚜 حفارة", "🚜 بلدوزر", "🚜 رافعة", "🚜 شيول"]));
    }

    // إذا سيارات التوصيل
    if (document.querySelector("input[onclick*='deliveryOptions']")?.checked) {
      selectedServices.push(...collectQtyLines("deliveryOptions", ["🚚 فان", "🚚 شاحنة خفيفة", "🚚 دباب"]));
    }

    // إذا الدفع الرباعي
    if (document.querySelector("input[onclick*='fourOptions']")?.checked) {
      selectedServices.push(...collectQtyLines("fourOptions", ["🚙 لاندكروزر", "🚙 باترول", "🚙 هايلوكس"]));
    }

    // بناء HTML لعرضه تحت الفورم
    let html = `
      <p><strong>الاسم:</strong> ${escapeHtml(name)}</p>
      <p><strong>رقم الهاتف:</strong> ${escapeHtml(phone)}</p>
      <p><strong>الخدمات المطلوبة (تفاصيل الطلب):</strong></p>
      <ul>
        ${selectedServices.map(s => `<li>${escapeHtml(s)}</li>`).join("")}
      </ul>
    `;

    // الملاحظات اختيارية
    if (note) {
      html += `<p><strong>ملاحظات:</strong> ${escapeHtml(note)}</p>`;
    }

    // عرض النتيجة
    if (bookingDetails) bookingDetails.innerHTML = html;
    if (bookingResult) bookingResult.style.display = "block";
  });
}


/* =========================================================
   3) صفحة من نحن (about.html)
   - فورم التقييم/الملاحظات feedbackForm
   - عرض نتيجة التقييم تحت الفورم
   ========================================================= */
function initAboutPage() {
  const feedbackForm = document.getElementById("feedbackForm");
  if (!feedbackForm) return;

  const resultBox = document.getElementById("feedbackResult");
  const detailsBox = document.getElementById("feedbackDetails");

  feedbackForm.addEventListener("submit", (e) => {
    e.preventDefault();

    // قراءة بيانات الفورم
    const fbName = document.getElementById("fbName")?.value.trim() || "—";
    const fbType = document.getElementById("fbType")?.value || "غير محدد";

    // النجوم اختيارية
    const rating = document.querySelector("input[name='rating']:checked")?.value || "غير محدد";

    // هذه مطلوبة حسب HTML (required)
    const speed = document.getElementById("fbSpeed")?.value;
    const quality = document.getElementById("fbQuality")?.value;
    const price = document.getElementById("fbPrice")?.value;
    const recommend = document.querySelector("input[name='recommend']:checked")?.value;

    // الملاحظات اختيارية
    const fbNotes = document.getElementById("fbNotes")?.value.trim() || "—";

    // تحقق إضافي (حتى لو required موجودة)
    if (!speed || !quality || !price || !recommend) {
      alert("رجاءً أكمل حقول التقييم المطلوبة قبل الإرسال.");
      return;
    }

    // عرض البيانات تحت الفورم
    if (detailsBox) {
      detailsBox.innerHTML = `
        <p><strong>الاسم:</strong> ${escapeHtml(fbName)}</p>
        <p><strong>نوع العميل:</strong> ${escapeHtml(fbType)}</p>
        <p><strong>التقييم العام:</strong> ${escapeHtml(rating)} / 5</p>
        <hr>
        <p><strong>سرعة الاستجابة:</strong> ${escapeHtml(speed)}</p>
        <p><strong>جودة الخدمة:</strong> ${escapeHtml(quality)}</p>
        <p><strong>الأسعار:</strong> ${escapeHtml(price)}</p>
        <p><strong>هل تنصح بالتعامل معنا؟</strong> ${escapeHtml(recommend)}</p>
        <p><strong>ملاحظات:</strong> ${escapeHtml(fbNotes)}</p>
      `;
    }

    if (resultBox) resultBox.style.display = "block";
  });
}


/* =========================================================
   4) صفحة تواصل معنا (contact.html)
   - فورم التواصل contactForm
   - عرض نتيجة التواصل تحت الفورم
   ========================================================= */
function initContactPage() {
  const form = document.getElementById("contactForm");
  if (!form) return;

  const resultBox = document.getElementById("contactResult");
  const detailsBox = document.getElementById("contactDetails");

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    // قراءة البيانات
    const fullName = document.getElementById("fullName")?.value.trim();
    const phone = document.getElementById("phone")?.value.trim();
    const email = document.getElementById("email")?.value.trim();
    const message = document.getElementById("message")?.value.trim();

    // تحقق من الحقول المطلوبة
    if (!fullName || !phone) {
      alert("يرجى إدخال الاسم الكامل ورقم الهاتف");
      return;
    }

    // بناء عرض البيانات
    let html = `
      <p><strong>الاسم:</strong> ${escapeHtml(fullName)}</p>
      <p><strong>رقم الهاتف:</strong> ${escapeHtml(phone)}</p>
    `;

    if (email) {
      html += `<p><strong>البريد الإلكتروني:</strong> ${escapeHtml(email)}</p>`;
    }

    if (message) {
      html += `<p><strong>الرسالة:</strong> ${escapeHtml(message)}</p>`;
    }

    // عرض النتيجة تحت الفورم
    if (detailsBox) detailsBox.innerHTML = html;
    if (resultBox) resultBox.style.display = "block";
  });
}


/* =========================================================
   زر الرجوع للأعلى (مشترك في كل الصفحات)
   ========================================================= */
function initBackToTop() {
  const btn = document.getElementById("backToTop");
  if (!btn) return;

  // يظهر بعد النزول لأسفل
  window.addEventListener("scroll", () => {
    btn.style.display = window.scrollY > 250 ? "block" : "none";
  });

  // عند الضغط يرجع للأعلى بسلاسة
  btn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}


/* =========================================================
   Admin System + Prices + Add/Edit/Delete Rows
   - يظهر فقط إذا عناصر الأدمن موجودة في الصفحة
   - تخزين الأسعار والخدمات في localStorage
   ========================================================= */

// بيانات الأدمن (غيّرها كما تريد)
const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "12345";

// LocalStorage keys
const STORAGE_ADMIN_KEY = "alreyada_admin_logged_v1";
const STORAGE_PRICES_KEY = "alreyada_prices_v1";
const STORAGE_ROWS_KEY = "alreyada_rows_v1";

function isAdminLogged() {
  return localStorage.getItem(STORAGE_ADMIN_KEY) === "1";
}

function saveAllPrices() {
  const prices = {};
  document.querySelectorAll(".price").forEach(span => {
    const key = span.getAttribute("data-price-key");
    if (!key) return;
    const val = (span.textContent || "").trim();
    if (val !== "" && !isNaN(Number(val))) prices[key] = Math.floor(Number(val));
  });
  localStorage.setItem(STORAGE_PRICES_KEY, JSON.stringify(prices));
}

function loadSavedPrices() {
  const raw = localStorage.getItem(STORAGE_PRICES_KEY);
  if (!raw) return;

  try {
    const prices = JSON.parse(raw);
    document.querySelectorAll(".price").forEach(span => {
      const key = span.getAttribute("data-price-key");
      if (!key) return;
      if (prices[key] !== undefined) span.textContent = prices[key];
    });
  } catch (err) {
    console.warn("فشل قراءة الأسعار من التخزين:", err);
  }
}

function initAdminSystem() {
  // لو الصفحة ما فيها عناصر أدمن، اخرج بدون مشاكل
  const adminLink = document.getElementById("adminLink");
  const adminModal = document.getElementById("adminModal");
  const adminBar = document.getElementById("adminBar");
  const adminPanel = document.getElementById("adminPanel");

  // على الأقل واحد من العناصر لازم يكون موجود
  if (!adminLink && !adminModal && !adminBar && !adminPanel) {
    // لكن ما زال ممكن نحتاج تحميل الأسعار المحفوظة
    loadSavedPrices();
    return;
  }

  // حمل الأسعار المحفوظة عند فتح الصفحة
  loadSavedPrices();

  // عناصر تسجيل الدخول
  const adminUser = document.getElementById("adminUser");
  const adminPass = document.getElementById("adminPass");
  const adminLoginBtn = document.getElementById("adminLoginBtn");
  const adminLogoutBtn = document.getElementById("adminLogoutBtn");
  const adminCloseBtn = document.getElementById("adminCloseBtn");
  const adminMsg = document.getElementById("adminMsg");
  const adminPanelMsg = document.getElementById("adminPanelMsg");

  // عناصر تعديل/إضافة الخدمات
  const adminTableSelect = document.getElementById("adminTableSelect");
  const adminItemName = document.getElementById("adminItemName");
  const adminItemUse = document.getElementById("adminItemUse");
  const adminItemPlan = document.getElementById("adminItemPlan");
  const adminItemPrice = document.getElementById("adminItemPrice");

  const adminAddRowBtn = document.getElementById("adminAddRowBtn");
  const adminUpdateRowBtn = document.getElementById("adminUpdateRowBtn");
  const adminDeleteRowBtn = document.getElementById("adminDeleteRowBtn");
  const adminResetBtn = document.getElementById("adminResetBtn");

  // Toast بسيط
  function toast(msg) {
    alert(msg);
  }

  // فتح/إغلاق نافذة الأدمن
  adminLink?.addEventListener("click", (e) => {
    e.preventDefault();
    if (adminModal) adminModal.style.display = "block";
  });

  adminCloseBtn?.addEventListener("click", () => {
    if (adminModal) adminModal.style.display = "none";
  });

  // إعداد شريط الأدمن إذا مسجل
  function syncAdminUI() {
    const logged = isAdminLogged();
    if (adminBar) adminBar.style.display = logged ? "block" : "none";
    if (adminPanel) adminPanel.style.display = logged ? "block" : "none";

    if (adminPanelMsg) {
      adminPanelMsg.textContent = logged
        ? "✅ أنت الآن في وضع الأدمن: يمكنك تعديل الأسعار والخدمات"
        : "ℹ️ سجّل دخول الأدمن لتعديل الأسعار والخدمات";
    }
  }
  syncAdminUI();

  // تسجيل الدخول
  adminLoginBtn?.addEventListener("click", () => {
    const u = adminUser?.value.trim();
    const p = adminPass?.value.trim();

    if (u === ADMIN_USERNAME && p === ADMIN_PASSWORD) {
      localStorage.setItem(STORAGE_ADMIN_KEY, "1");
      if (adminMsg) adminMsg.textContent = "✅ تم تسجيل الدخول";
      syncAdminUI();
      if (adminModal) adminModal.style.display = "none";
    } else {
      if (adminMsg) adminMsg.textContent = "❌ بيانات الدخول غير صحيحة";
    }
  });

  // تسجيل الخروج
  adminLogoutBtn?.addEventListener("click", () => {
    localStorage.removeItem(STORAGE_ADMIN_KEY);
    toast("تم تسجيل الخروج");
    syncAdminUI();
  });

  // =============================
  // تعديل الأسعار مباشرة (عند النقر على السعر)
  // =============================
  document.querySelectorAll(".price").forEach((span) => {
    span.addEventListener("click", () => {
      if (!isAdminLogged()) return;

      const key = span.getAttribute("data-price-key");
      if (!key) return;

      const current = (span.textContent || "").trim();
      const next = prompt("أدخل السعر الجديد (بالدينار الليبي):", current);

      if (next === null) return; // إلغاء
      if (next.trim() === "" || isNaN(Number(next))) {
        alert("يرجى إدخال رقم صحيح");
        return;
      }

      span.textContent = Math.floor(Number(next));
      saveAllPrices();
      toast("✅ تم تحديث السعر");
    });
  });

  // =============================
  // إدارة الصفوف (إضافة/تعديل/حذف)
  // =============================
  let selectedRow = null;

  function clearSelected() {
    if (selectedRow) selectedRow.classList.remove("row-selected");
    selectedRow = null;
  }

  function fillAdminFieldsFromRow(tr, tableId) {
    clearSelected();
    selectedRow = tr;
    selectedRow.classList.add("row-selected");

    adminTableSelect && (adminTableSelect.value = tableId);

    const tds = tr.querySelectorAll("td");
    if (tds.length >= 4) {
      adminItemName && (adminItemName.value = (tds[0].textContent || "").trim());
      adminItemUse && (adminItemUse.value = (tds[1].textContent || "").trim());
      adminItemPlan && (adminItemPlan.value = (tds[2].textContent || "").trim());
      const priceSpan = tds[3].querySelector(".price");
      adminItemPrice && (adminItemPrice.value = priceSpan ? (priceSpan.textContent || "").trim() : "");
    }
  }

  // عند النقر على صف داخل الجداول نحدد الصف للأدمن
  ["table-labor", "table-heavy", "table-delivery", "table-fourx4"].forEach((tableId) => {
    const table = document.getElementById(tableId);
    if (!table) return;

    table.addEventListener("click", (e) => {
      if (!isAdminLogged()) return;

      const tr = e.target.closest("tr");
      if (!tr) return;

      // لا تختار رأس الجدول
      if (tr.querySelector("th")) return;

      fillAdminFieldsFromRow(tr, tableId);
    });
  });

  function validateAdminInputs() {
    const t = adminTableSelect?.value;
    const n = adminItemName?.value.trim();
    const u = adminItemUse?.value.trim();
    const pl = adminItemPlan?.value.trim();
    const pr = adminItemPrice?.value.trim();

    if (!t || !n || !u || !pl || !pr) {
      alert("يرجى تعبئة كل حقول الأدمن");
      return null;
    }
    if (isNaN(Number(pr))) {
      alert("السعر يجب أن يكون رقم");
      return null;
    }

    return { tableId: t, name: n, use: u, plan: pl, price: Math.floor(Number(pr)) };
  }

  // حفظ الصفوف في التخزين (اختياري حسب تصميمك)
  function saveRows() {
    const data = {};
    ["table-labor", "table-heavy", "table-delivery", "table-fourx4"].forEach((tableId) => {
      const table = document.getElementById(tableId);
      if (!table) return;

      const rows = [];
      table.querySelectorAll("tr").forEach((tr) => {
        const tds = tr.querySelectorAll("td");
        if (tds.length === 0) return;

        const priceSpan = tds[3]?.querySelector(".price");
        rows.push({
          c1: (tds[0].textContent || "").trim(),
          c2: (tds[1].textContent || "").trim(),
          c3: (tds[2].textContent || "").trim(),
          price: priceSpan ? (priceSpan.textContent || "").trim() : ""
        });
      });

      data[tableId] = rows;
    });

    localStorage.setItem(STORAGE_ROWS_KEY, JSON.stringify(data));
  }

  // إضافة صف
  adminAddRowBtn?.addEventListener("click", () => {
    if (!isAdminLogged()) return;

    const v = validateAdminInputs();
    if (!v) return;

    const table = document.getElementById(v.tableId);
    if (!table) return;

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${escapeHtml(v.name)}</td>
      <td>${escapeHtml(v.use)}</td>
      <td>${escapeHtml(v.plan)}</td>
      <td><span class="price" data-price-key="${v.tableId}_${Date.now()}">${v.price}</span> د.ل</td>
    `;
    table.appendChild(tr);

    saveAllPrices();
    saveRows();
    toast("✅ تم إضافة خدمة جديدة");
  });

  // تعديل صف محدد
  adminUpdateRowBtn?.addEventListener("click", () => {
    if (!isAdminLogged()) return;
    if (!selectedRow) {
      alert("اختر صفًا من الجدول أولاً (اضغط على الصف).");
      return;
    }

    const v = validateAdminInputs();
    if (!v) return;

    const tds = selectedRow.querySelectorAll("td");
    if (tds.length < 4) return;

    tds[0].textContent = v.name;
    tds[1].textContent = v.use;
    tds[2].textContent = v.plan;

    const priceSpan = tds[3].querySelector(".price");
    if (priceSpan) priceSpan.textContent = v.price;

    saveAllPrices();
    saveRows();
    toast("✅ تم تحديث الصف");
  });

  // حذف صف محدد
  adminDeleteRowBtn?.addEventListener("click", () => {
    if (!isAdminLogged()) return;
    if (!selectedRow) {
      alert("اختر صفًا من الجدول أولاً (اضغط على الصف).");
      return;
    }
    if (!confirm("هل تريد حذف هذا الصف؟")) return;

    selectedRow.remove();
    clearSelected();

    saveAllPrices();
    saveRows();
    toast("✅ تم حذف الصف");
  });

  // إعادة ضبط
  adminResetBtn?.addEventListener("click", () => {
    if (!isAdminLogged()) return;
    if (!confirm("هل تريد مسح كل الأسعار والخدمات المحفوظة؟")) return;

    localStorage.removeItem(STORAGE_PRICES_KEY);
    localStorage.removeItem(STORAGE_ROWS_KEY);

    alert("تم المسح. حدّث الصفحة لإرجاع القيم الأصلية.");
  });
}
