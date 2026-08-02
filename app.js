(function () {
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");

  navToggle?.addEventListener("click", () => {
    navLinks?.classList.toggle("open");
  });

  // Mobile dropdowns
  navLinks?.querySelectorAll(":scope > li").forEach((li) => {
    const trigger = li.querySelector(":scope > span, :scope > a");
    const menu = li.querySelector(":scope > .dropdown-menu");
    if (!menu || !trigger) return;

    trigger.addEventListener("click", (e) => {
      if (window.matchMedia("(max-width: 860px)").matches) {
        e.preventDefault();
        li.classList.toggle("show-dropdown");
      }
    });
  });

  navLinks?.querySelectorAll(".has-submenu").forEach((li) => {
    const link = li.querySelector(":scope > a");
    if (!link) return;
    link.addEventListener("click", (e) => {
      if (window.matchMedia("(max-width: 860px)").matches) {
        e.preventDefault();
        li.classList.toggle("show-submenu");
      }
    });
  });

  // Scroll reveal for articles
  const reveals = document.querySelectorAll(".gg.reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-inview");
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.15 }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-inview"));
  }
})();
