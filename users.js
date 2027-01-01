(() => {
  const $ = s => document.querySelector(s);
  const toastEl = $("#adminToast");
  const toast = m => { toastEl.textContent = m; toastEl.classList.add("show"); setTimeout(() => toastEl.classList.remove("show"), 2600); };
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const fmtDate = iso => {
    if (!iso) return "—";
    const d = new Date(iso);
    return isNaN(d) ? esc(iso) : d.toLocaleString("ar-EG", { dateStyle: "medium", timeStyle: "short" });
  };
  function render() {
    if (window.AdminGate && !AdminGate.isUnlocked()) return;
    const d = PlatformStore.get();
    const users = d.users || [];
    const q = ($("#usersSearch")?.value || "").trim().toLowerCase();
    const filtered = q ? users.filter(u => [u.name, u.email, u.stage, u.studentPhone, u.guardianPhone].join(" ").toLowerCase().includes(q)) : users;
    $("#totalUsers").textContent = users.length;
    $("#withStudentPhone").textContent = users.filter(u => u.studentPhone).length;
    $("#withGuardianPhone").textContent = users.filter(u => u.guardianPhone).length;
    $("#usersEmpty").style.display = filtered.length ? "none" : "block";
    $("#usersBody").innerHTML = filtered.map((u, i) => `
      <tr>
        <td>${i + 1}</td>
        <td><b>${esc(u.name || "—")}</b></td>
        <td dir="ltr" style="text-align:right">${esc(u.email || "—")}</td>
        <td>${esc(u.stage || "—")}</td>
        <td>${u.studentPhone ? `<a href="tel:${esc(u.studentPhone)}">${esc(u.studentPhone)}</a>` : "—"}</td>
        <td>${u.guardianPhone ? `<a href="tel:${esc(u.guardianPhone)}">${esc(u.guardianPhone)}</a>` : "—"}</td>
        <td>${fmtDate(u.createdAt)}</td>
        <td><div class="row-actions"><button class="delete" data-remove-user="${esc(u.email || "")}">حذف</button></div></td>
      </tr>`).join("");
  }
  $("#usersSearch")?.addEventListener("input", render);
  $("#usersBody")?.addEventListener("click", e => {
    const b = e.target.closest("[data-remove-user]");
    if (!b) return;
    if (!confirm("هل تريد حذف هذا المستخدم من هذا الجهاز؟")) return;
    const d = PlatformStore.get();
    const target = d.users.find(u => u.email === b.dataset.removeUser);
    if (target) PlatformStore.remove("users", target.id);
    toast("تم حذف المستخدم");
    render();
  });
  $("#exportBtn")?.addEventListener("click", () => {
    const users = PlatformStore.get().users || [];
    const rows = [["الاسم", "البريد الإلكتروني", "المرحلة الدراسية", "تليفون الطالب", "تليفون ولي الأمر", "تاريخ التسجيل"],
      ...users.map(u => [u.name || "", u.email || "", u.stage || "", u.studentPhone || "", u.guardianPhone || "", u.createdAt || ""])];
    const csv = "﻿" + rows.map(r => r.map(v => '"' + String(v).replace(/"/g, '""') + '"').join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = "users.csv";
    a.click();
    URL.revokeObjectURL(a.href);
    toast("تم تصدير المستخدمين");
  });
  window.addEventListener("platform:updated", render);
  if (window.AdminGate) AdminGate.init(render); else render();
})();
