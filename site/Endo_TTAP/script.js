const scenarios = [
  {
    short: "Tissue deformation",
    description: "Non-rigid tissue motion tests whether tracked points follow anatomy rather than a rigid image pattern.",
    baseline: "public/assets/videos/mft_0_h264.mp4",
    ours: "public/assets/videos/ttap_0_h264.mp4",
    image: "public/assets/thumbs/scenario-0.jpg",
    alt: "Tissue deformation tracking example"
  },
  {
    short: "Instrument occlusion",
    description: "A surgical tool temporarily hides the target, testing whether the tracker can recover the correct tissue point.",
    baseline: "public/assets/videos/mft_1_new.mp4",
    ours: "public/assets/videos/ttap_1_new.mp4",
    image: "public/assets/thumbs/scenario-1.jpg",
    alt: "Instrument occlusion tracking example"
  },
  {
    short: "Camera jitter",
    description: "Abrupt camera motion shifts the whole scene and challenges the separation of camera movement from tissue motion.",
    baseline: "public/assets/videos/mft_2_h264.mp4",
    ours: "public/assets/videos/ttap_2_h264.mp4",
    image: "public/assets/thumbs/scenario-2.jpg",
    alt: "Camera jitter tracking example"
  },
  {
    short: "Surface reflection",
    description: "Specular highlights alter local appearance, making semantics and motion more reliable than pixels alone.",
    baseline: "public/assets/videos/mft_3_h264.mp4",
    ours: "public/assets/videos/ttap_3_h264.mp4",
    image: "public/assets/thumbs/scenario-3.jpg",
    alt: "Surface reflection tracking example"
  },
  {
    short: "Cauterization smoke",
    description: "Smoke reduces visibility over multiple frames, putting long-term trajectory consistency under pressure.",
    baseline: "public/assets/videos/mft_4_h264.mp4",
    ours: "public/assets/videos/ttap_4_h264.mp4",
    image: "public/assets/thumbs/scenario-4.jpg",
    alt: "Cauterization smoke tracking example"
  }
];

const menuButton = document.querySelector(".menu-toggle");
const siteNav = document.querySelector(".site-nav");

function closeMenu() {
  menuButton.setAttribute("aria-expanded", "false");
  siteNav.classList.remove("open");
  document.body.classList.remove("menu-open");
}

menuButton.addEventListener("click", () => {
  const open = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!open));
  siteNav.classList.toggle("open", !open);
  document.body.classList.toggle("menu-open", !open);
});

siteNav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));

function swapVideo(video, source) {
  const wasPlaying = !video.paused;
  video.src = source;
  video.load();
  if (wasPlaying || video.autoplay) {
    video.play().catch(() => {});
  }
}

function setScenario(index) {
  const scenario = scenarios[index];
  if (!scenario) return;

  document.querySelectorAll("[data-scenario]").forEach((button) => {
    const active = Number(button.dataset.scenario) === index;
    button.classList.toggle("active", active);
    if (button.getAttribute("role") === "tab") {
      button.setAttribute("aria-selected", String(active));
    }
  });

  document.getElementById("scenario-description").textContent = scenario.description;
  document.getElementById("scenario-title").textContent = scenario.short;
  document.getElementById("scenario-count").textContent = `${String(index + 1).padStart(2, "0")} / 05`;

  swapVideo(document.getElementById("video-baseline"), scenario.baseline);
  swapVideo(document.getElementById("video-ours"), scenario.ours);

  const datasetImage = document.getElementById("dataset-image");
  datasetImage.style.opacity = "0.35";
  const preload = new Image();
  preload.onload = () => {
    datasetImage.src = scenario.image;
    datasetImage.alt = scenario.alt;
    datasetImage.style.opacity = "1";
  };
  preload.src = scenario.image;
  document.getElementById("dataset-number").textContent = String(index + 1).padStart(2, "0");
  document.getElementById("dataset-title").textContent = scenario.short;
}

document.querySelectorAll("[data-scenario]").forEach((button) => {
  button.addEventListener("click", () => {
    const index = Number(button.dataset.scenario);
    setScenario(index);
    if (button.classList.contains("dataset-item")) {
      document.getElementById("demo").scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
});

const copyButton = document.getElementById("copy-citation");
copyButton.addEventListener("click", async () => {
  const citation = document.getElementById("citation").innerText;
  try {
    await navigator.clipboard.writeText(citation);
    copyButton.textContent = "Copied";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(document.getElementById("citation"));
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    copyButton.textContent = "Selected";
  }
  setTimeout(() => {
    copyButton.textContent = "Copy";
  }, 1800);
});

const lightbox = document.getElementById("lightbox");
const lightboxImage = lightbox.querySelector("img");

document.querySelector(".figure-open").addEventListener("click", (event) => {
  lightboxImage.src = event.currentTarget.dataset.lightbox;
  lightbox.showModal();
});

document.querySelector(".lightbox-close").addEventListener("click", () => lightbox.close());
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) lightbox.close();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && siteNav.classList.contains("open")) closeMenu();
});
