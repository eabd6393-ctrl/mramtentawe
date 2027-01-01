/* حماية محلية بسيطة لصفحتي الإدارة (upload.html و users.html).
   ملحوظة: هذه حماية داخل المتصفح فقط وليست حماية خادمية حقيقية. */
window.AdminGate = (() => {
  const HASH = "2ca5dba9d49cd2e6a3e2ff6f89f2e7b8c4d1a0e5f6b7c8d9e0f1a2b3c4d5e6f7";
  // placeholder replaced below by sha256 of the admin password
  const PASS_HASH = "ce90991d1ef4d062ae0625c93b7d13f7c0f9f1b76b14cd3fa6641e2afed38d45";
  const KEY = "adminUnlocked_v1";
  let unlocked = sessionStorage.getItem(KEY) === "1";
  let onUnlock = null;
  async function sha256(text) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
  }
  function showGate() {
    const gate = document.getElementById("adminGate");
    if (gate) gate.style.display = "flex";
    document.body.style.overflow = "hidden";
    const input = document.getElementById("adminGateInput");
    if (input) setTimeout(() => input.focus(), 50);
  }
  function hideGate() {
    const gate = document.getElementById("adminGate");
    if (gate) gate.style.display = "none";
    document.body.style.overflow = "";
  }
  function init(callback) {
    onUnlock = callback || null;
    const form = document.getElementById("adminGateForm");
    if (form) {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const value = document.getElementById("adminGateInput").value;
        const hash = await sha256(value);
        const err = document.getElementById("adminGateError");
        if (hash === PASS_HASH) {
          unlocked = true;
          sessionStorage.setItem(KEY, "1");
          hideGate();
          if (onUnlock) onUnlock();
        } else {
          if (err) err.textContent = "كلمة السر غير صحيحة، حاول مرة أخرى.";
          document.getElementById("adminGateInput").value = "";
          document.getElementById("adminGateInput").focus();
        }
      });
    }
    if (unlocked) {
      hideGate();
      if (onUnlock) onUnlock();
    } else {
      showGate();
    }
  }
  return {
    init,
    isUnlocked: () => unlocked,
    lock() { unlocked = false; sessionStorage.removeItem(KEY); showGate(); }
  };
})();
