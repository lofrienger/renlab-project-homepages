const menuButton = document.querySelector(".menu-button");
const mainNav = document.querySelector(".main-nav");

function closeMenu() {
  menuButton.setAttribute("aria-expanded", "false");
  mainNav.classList.remove("open");
  document.body.classList.remove("menu-open");
}

menuButton.addEventListener("click", () => {
  const open = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!open));
  mainNav.classList.toggle("open", !open);
  document.body.classList.toggle("menu-open", !open);
});

mainNav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));

const chapters = [...document.querySelectorAll("[data-project]")];
const progressLinks = [...document.querySelectorAll("[data-progress]")];
const progressFill = document.getElementById("progress-fill");

function setActiveProject(projectId) {
  const index = chapters.findIndex((chapter) => chapter.id === projectId);
  progressLinks.forEach((link) => {
    const active = link.dataset.progress === projectId;
    link.classList.toggle("active", active);
    if (active) link.setAttribute("aria-current", "step");
    else link.removeAttribute("aria-current");
  });

  if (index >= 0) {
    progressFill.style.height = `${(index / (chapters.length - 1)) * 100}%`;
  }
}

const chapterObserver = new IntersectionObserver(
  (entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
    if (visible[0]) setActiveProject(visible[0].target.id);
  },
  { rootMargin: "-24% 0px -52% 0px", threshold: [0, 0.15, 0.35] }
);

chapters.forEach((chapter) => chapterObserver.observe(chapter));

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && mainNav.classList.contains("open")) closeMenu();
});
