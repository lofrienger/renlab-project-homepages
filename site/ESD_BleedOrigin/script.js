const tabs = [...document.querySelectorAll(".scenario-tab")];
const video = document.getElementById("scenario-video");
const titleEl = document.getElementById("scenario-title");
const copyEl = document.getElementById("scenario-copy");

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    if (tab.classList.contains("active")) return;
    tabs.forEach((t) => {
      const active = t === tab;
      t.classList.toggle("active", active);
      t.setAttribute("aria-selected", String(active));
    });
    titleEl.textContent = tab.dataset.title;
    copyEl.textContent = tab.dataset.copy;
    video.src = tab.dataset.video;
    video.load();
    video.play().catch(() => {});
  });
});

const copyBtn = document.getElementById("copy-bibtex");
if (copyBtn) {
  copyBtn.addEventListener("click", async () => {
    const text = document.getElementById("bibtex-code").innerText;
    try {
      await navigator.clipboard.writeText(text);
      copyBtn.textContent = "Copied!";
    } catch {
      copyBtn.textContent = "Select BibTeX below";
    }
    setTimeout(() => {
      copyBtn.textContent = "Copy BibTeX";
    }, 1800);
  });
}
