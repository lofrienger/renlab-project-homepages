const scenarioTabs = document.querySelectorAll(".scenario-tab");
const scenarioVideo = document.querySelector("#scenario-video");
const scenarioTitle = document.querySelector("#scenario-title");
const scenarioCopy = document.querySelector("#scenario-copy");
const scenarioNumber = document.querySelector("#scenario-number");

scenarioTabs.forEach((tab, index) => {
  tab.addEventListener("click", () => {
    scenarioTabs.forEach((item) => {
      item.classList.remove("active");
      item.setAttribute("aria-selected", "false");
    });

    tab.classList.add("active");
    tab.setAttribute("aria-selected", "true");

    scenarioTitle.textContent = tab.dataset.title;
    scenarioCopy.textContent = tab.dataset.copy;
    scenarioNumber.textContent = `Scenario ${String(index + 1).padStart(2, "0")}`;

    const source = scenarioVideo.querySelector("source");
    source.src = tab.dataset.video;
    scenarioVideo.load();
    scenarioVideo.play().catch(() => {});
  });
});

const copyButton = document.querySelector("#copy-bibtex");
const bibtex = document.querySelector("#bibtex");

copyButton?.addEventListener("click", async () => {
  const text = bibtex.textContent.trim();

  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    textarea.remove();
  }

  copyButton.textContent = "Copied";
  window.setTimeout(() => {
    copyButton.textContent = "Copy citation";
  }, 1800);
});
