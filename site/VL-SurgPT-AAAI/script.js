const demoButtons = [...document.querySelectorAll("[data-demo]")];
const demoVideo = document.querySelector("[data-demo-video]");
const demoCaption = document.querySelector("[data-demo-caption]");

const demoSources = {
  tissue: {
    src: "public/assets/media/tissue-tracking.mp4?v=2",
    poster: "public/assets/images/hero-frame.jpg",
    caption:
      "Tissue tracking across adverse surgical scenarios. TG-SurgPT (blue) maintains stable trajectories under occlusion, deformation, and smoke.",
  },
  instrument: {
    src: "public/assets/media/instrument-tracking.mp4",
    poster: "public/assets/images/instrument-frame.jpg",
    caption:
      "Instrument keypoint tracking under occlusion and rapid motion. TG-SurgPT (blue) outperforms Track-On (red) and MFT (green).",
  },
};

demoButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const selected = demoSources[button.dataset.demo];
    if (!selected || button.classList.contains("active")) return;

    demoButtons.forEach((item) => {
      const active = item === button;
      item.classList.toggle("active", active);
      item.setAttribute("aria-pressed", String(active));
    });

    demoVideo.pause();
    demoVideo.poster = selected.poster;
    demoVideo.querySelector("source").src = selected.src;
    demoVideo.load();
    demoCaption.textContent = selected.caption;
  });
});

const copyButton = document.querySelector("[data-copy-citation]");
if (copyButton) {
  copyButton.addEventListener("click", async () => {
    const citation = document.querySelector("#citation-code").innerText;
    try {
      await navigator.clipboard.writeText(citation);
      copyButton.textContent = "Copied!";
    } catch {
      copyButton.textContent = "Select BibTeX below";
    }
    window.setTimeout(() => {
      copyButton.textContent = "Copy BibTeX";
    }, 1800);
  });
}
