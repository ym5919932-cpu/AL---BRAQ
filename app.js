const form = document.getElementById("applicationForm");
const message = document.getElementById("formMessage");
const count = document.getElementById("count");
const button = form.querySelector("button[type=submit], button");
const loginBox = document.getElementById("loginBox");
const loginText = document.getElementById("loginText");
const loginBtn = document.getElementById("loginBtn");
let loggedIn = false;

function show(text, isError) {
  message.className = isError ? "message error" : "message";
  message.textContent = text;
}

form.reason.addEventListener("input", () => { count.textContent = `${form.reason.value.length} / 1200`; });

fetch("/api/me").then(r => r.json()).then(me => {
  loggedIn = me.loggedIn;
  if (me.loggedIn) {
    loginBox.classList.add("ok");
    loginText.textContent = `مسجّل الدخول كـ ${me.name}`;
    loginBtn.textContent = "تبديل الحساب";
    loginBtn.href = "/auth/logout";
  }
});
if (new URLSearchParams(location.search).get("error") === "login") show("فشل تسجيل الدخول بديسكورد. حاول مرة أخرى.", true);

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!loggedIn) { show("سجّل دخولك بديسكورد أولاً.", true); return; }
  if (!form.checkValidity()) { form.reportValidity(); return; }
  button.disabled = true;
  show("جارٍ إرسال طلبك...", false);
  const data = Object.fromEntries(new FormData(form).entries());
  try {
    const response = await fetch("/api/applications", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "تعذر إرسال الطلب.");
    show(`تم إرسال طلبك. رقم الطلب: ${result.id}`, false);
    form.reset(); count.textContent = "0 / 1200";
  } catch (error) {
    show(error.message || "تعذر الاتصال بالسيرفر.", true);
  } finally { button.disabled = false; }
});
