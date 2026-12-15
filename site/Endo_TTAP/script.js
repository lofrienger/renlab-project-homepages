const scenarios = [
  {
    short: "Tissue deformation",
    description: "Non-rigid tissue motion tests whether tracked points follow anatomy rather than a rigid image pattern.",
    baseline: "public/assets/videos/mft_0_h264.mp4",
    ours: "public/assets/videos/ttap_0_h264.mp4",
  },
  {
    short: "Instrument occlusion",
    description: "A surgical tool temporarily hides the target, testing whether the tracker can recover the correct tissue point.",
    baseline: "public/assets/videos/mft_1_new.mp4",
    ours: "public/assets/videos/ttap_1_new.mp4",
  },
  {
    short: "Camera jitter",
    description: "Abrupt camera motion shifts the whole scene and challenges the separation of camera movement from tissue motion.",
    baseline: "public/assets/videos/mft_2_h264.mp4",
    ours: "public/assets/videos/ttap_2_h264.mp4",
  },
  {
    short: "Surface reflection",
    description: "Specular highlights alter local appearance, making semantics and motion more reliable than pixels alone.",
    baseline: "public/assets/videos/mft_3_h264.mp4",
    ours: "public/assets/videos/ttap_3_h264.mp4",
  },
  {
    short: "Cauterization smoke",
    description: "Smoke reduces visibility over multiple frames, putting long-term trajectory consistency under pressure.",
    baseline: "public/assets/videos/mft_4_h264.mp4",
    ours: "public/assets/videos/ttap_4_h264.mp4",
  },
];

function swapVideo(video, source) {
  video.src = source;
  video.load();
  video.play().catch(() => {});
}

document.querySelectorAll("[data-scenario]").forEach((button) => {
  button.addEventListener("click", () => {
    const index = Number(button.dataset.scenario);
    const scenario = scenarios[index];
    if (!scenario) return;

    document.querySelectorAll("[data-scenario]").forEach((item) => {
      const active = Number(item.dataset.scenario) === index;
      item.classList.toggle("active", active);
      item.setAttribute("aria-selected", String(active));
    });

    document.getElementById("scenario-description").textContent = scenario.description;
    document.getElementById("scenario-title").textContent = scenario.short;
    document.getElementById("scenario-count").textContent = `${String(index + 1).padStart(2, "0")} / 05`;

    swapVideo(document.getElementById("video-baseline"), scenario.baseline);
    swapVideo(document.getElementById("video-ours"), scenario.ours);
  });
});

const copyButton = document.getElementById("copy-citation");
if (copyButton) {
  copyButton.addEventListener("click", async () => {
    const citation = document.getElementById("citation-code").innerText;
    try {
      await navigator.clipboard.writeText(citation);
      copyButton.textContent = "Copied!";
    } catch {
      copyButton.textContent = "Select BibTeX below";
    }
    setTimeout(() => {
      copyButton.textContent = "Copy BibTeX";
    }, 1800);
  });
}
