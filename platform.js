/* Shared platform UI helpers */
(function () {
  const toastEl = document.createElement("div");
  toastEl.className = "toast";
  document.addEventListener("DOMContentLoaded", () => {
    document.body.appendChild(toastEl);

    const nameInput = document.getElementById("userName");
    const saveUserBtn = document.getElementById("saveUser");
    if (nameInput && window.RoytStore) {
      nameInput.value = RoytStore.getUser().name;
      saveUserBtn?.addEventListener("click", () => {
        const user = RoytStore.setUser(nameInput.value);
        toast(`Профиль: ${user.name}`);
        nameInput.value = user.name;
      });
    }

    const toggle = document.getElementById("mobileNavToggle");
    const nav = document.getElementById("platNav");
    toggle?.addEventListener("click", () => nav?.classList.toggle("open"));
  });

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastEl._t);
    toastEl._t = setTimeout(() => toastEl.classList.remove("show"), 2200);
  }

  function fileToObjectUrl(file) {
    if (!file) return null;
    return URL.createObjectURL(file);
  }

  window.RoytUI = { toast, fileToObjectUrl };
})();
