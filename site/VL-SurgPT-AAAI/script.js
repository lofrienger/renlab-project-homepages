const header = document.querySelector("[data-header]");
const menuButton = document.querySelector(".menu-button");
const siteNav = document.querySelector(".site-nav");
const navLinks = [...document.querySelectorAll(".site-nav a")];
const sections = [...document.querySelectorAll("main section[id]")];

const updateHeader = () => {
  header.classList.toggle("scrolled", window.scrollY > 18);
};

updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });

menuButton.addEventListener("click", () => {
  const isOpen = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!isOpen));
  siteNav.classList.toggle("open", !isOpen);
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    menuButton.setAttribute("aria-expanded", "false");
    siteNav.classList.remove("open");
  });
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 },
);

document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
      });
    });
  },
  { rootMargin: "-25% 0px -65% 0px", threshold: 0 },
);

sections.forEach((section) => sectionObserver.observe(section));

const demoButtons = [...document.querySelectorAll("[data-demo]")];
const demoVideo = document.querySelector("[data-demo-video]");
const demoCaption = document.querySelector("[data-demo-caption]");
const demoSources = {
  tissue: {
    src: "public/assets/media/tissue-tracking.mp4",
    poster: "public/assets/images/hero-frame.jpg",
    caption:
      "Tissue tracking across adverse scenarios. TG-SurgPT is blue, Track-On is red, and MFT is green.",
  },
  instrument: {
    src: "public/assets/media/instrument-tracking.mp4",
    poster: "public/assets/images/instrument-frame.jpg",
    caption:
      "Instrument keypoint tracking under occlusion and rapid motion. TG-SurgPT is blue, Track-On is red, and MFT is green.",
  },
};

demoButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const choice = button.dataset.demo;
    const selected = demoSources[choice];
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

const lightbox = document.querySelector(".lightbox");
const lightboxImage = lightbox.querySelector("img");
const lightboxCaption = lightbox.querySelector("p");
const lightboxClose = lightbox.querySelector(".lightbox-close");

document.querySelectorAll("[data-lightbox] button").forEach((button) => {
  button.addEventListener("click", () => {
    const figure = button.closest("figure");
    const image = button.querySelector("img");
    lightboxImage.src = image.src;
    lightboxImage.alt = image.alt;
    lightboxCaption.textContent = figure.querySelector("figcaption").innerText;
    lightbox.showModal();
    document.body.classList.add("no-scroll");
  });
});

const closeLightbox = () => {
  lightbox.close();
  document.body.classList.remove("no-scroll");
};

lightboxClose.addEventListener("click", closeLightbox);
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) closeLightbox();
});
lightbox.addEventListener("close", () => document.body.classList.remove("no-scroll"));

const copyButton = document.querySelector("[data-copy-citation]");
copyButton.addEventListener("click", async () => {
  const citation = document.querySelector("#citation").innerText;
  try {
    await navigator.clipboard.writeText(citation);
    copyButton.textContent = "Copied";
  } catch {
    copyButton.textContent = "Select BibTeX below";
  }
  window.setTimeout(() => {
    copyButton.textContent = "Copy BibTeX";
  }, 1800);
});
