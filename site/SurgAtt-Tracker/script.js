const header = document.querySelector("[data-header]");
const menuButton = document.querySelector("[data-menu-button]");
const menu = document.querySelector("[data-menu]");

const setHeader = () => header?.classList.toggle("scrolled", window.scrollY > 12);
setHeader();
window.addEventListener("scroll", setHeader, { passive: true });

const closeMenu = () => {
  menu?.classList.remove("is-open");
  menuButton?.setAttribute("aria-expanded", "false");
  menuButton?.setAttribute("aria-label", "Open navigation");
  document.body.classList.remove("menu-open");
};

menuButton?.addEventListener("click", () => {
  const opening = !menu?.classList.contains("is-open");
  menu?.classList.toggle("is-open", opening);
  menuButton.setAttribute("aria-expanded", String(opening));
  menuButton.setAttribute("aria-label", opening ? "Close navigation" : "Open navigation");
  document.body.classList.toggle("menu-open", opening);
});

menu?.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
window.addEventListener("resize", () => {
  if (window.innerWidth > 760) closeMenu();
});

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.08, rootMargin: "0px 0px -30px" });

document.querySelectorAll(".reveal").forEach((item) => revealObserver.observe(item));

const tabs = [...document.querySelectorAll("[data-demo-tab]")];
const panels = [...document.querySelectorAll("[data-demo-panel]")];

const activateDemo = (key) => {
  tabs.forEach((tab) => {
    const active = tab.dataset.demoTab === key;
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
  });
  panels.forEach((panel) => {
    const active = panel.dataset.demoPanel === key;
    panel.hidden = !active;
    const video = panel.querySelector("video");
    if (!active) video?.pause();
    if (active) video?.setAttribute("preload", "metadata");
  });
};

tabs.forEach((tab, index) => {
  tab.addEventListener("click", () => activateDemo(tab.dataset.demoTab));
  tab.addEventListener("keydown", (event) => {
    if (!["ArrowRight", "ArrowLeft"].includes(event.key)) return;
    event.preventDefault();
    const delta = event.key === "ArrowRight" ? 1 : -1;
    const next = tabs[(index + delta + tabs.length) % tabs.length];
    activateDemo(next.dataset.demoTab);
    next.focus();
  });
});

const dialog = document.querySelector("[data-lightbox-dialog]");
const dialogImage = dialog?.querySelector("img");
document.querySelectorAll("[data-lightbox]").forEach((button) => {
  button.addEventListener("click", () => {
    if (!dialog || !dialogImage) return;
    dialogImage.src = button.dataset.lightbox;
    dialogImage.alt = button.querySelector("img")?.alt || "Expanded research figure";
    dialog.showModal();
  });
});
document.querySelector("[data-lightbox-close]")?.addEventListener("click", () => dialog?.close());
dialog?.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

const copyButton = document.querySelector("[data-copy-citation]");
copyButton?.addEventListener("click", async () => {
  const citation = document.querySelector("#citation")?.textContent || "";
  try {
    await navigator.clipboard.writeText(citation);
    copyButton.textContent = "Copied";
    window.setTimeout(() => { copyButton.textContent = "Copy citation"; }, 1800);
  } catch {
    copyButton.textContent = "Select & copy";
  }
});
