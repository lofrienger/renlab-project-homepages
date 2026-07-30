const procedureTabs = [...document.querySelectorAll(".procedure-tab")];
const procedureName = document.querySelector("#procedure-name");
const procedureShort = document.querySelector("#procedure-short");
const procedureOriginal = document.querySelector("#procedure-original");
const procedureResult = document.querySelector("#procedure-result");

function replaceVideo(video, source) {
  const sourceElement = video?.querySelector("source");
  if (!video || !sourceElement) return;

  sourceElement.src = source;
  video.load();
  video.play().catch(() => {
    // Autoplay may be paused by browser preferences; native controls are not required.
  });
}

procedureTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    procedureTabs.forEach((item) => {
      const active = item === tab;
      item.classList.toggle("active", active);
      item.setAttribute("aria-selected", String(active));
    });

    procedureName.textContent = tab.dataset.name;
    procedureShort.textContent = tab.dataset.short;
    replaceVideo(procedureOriginal, tab.dataset.original);
    replaceVideo(procedureResult, tab.dataset.result);
  });
});

document.querySelectorAll("[data-sync-pair]").forEach((pair) => {
  const videos = [...pair.querySelectorAll("video")];
  if (videos.length !== 2) return;

  const [first, second] = videos;
  let syncing = false;

  const synchronizeTime = (leader, follower) => {
    if (syncing || !Number.isFinite(leader.currentTime)) return;
    syncing = true;
    if (Math.abs(leader.currentTime - follower.currentTime) > 0.14) {
      follower.currentTime = leader.currentTime;
    }
    syncing = false;
  };

  videos.forEach((leader) => {
    const follower = leader === first ? second : first;

    leader.addEventListener("play", () => {
      synchronizeTime(leader, follower);
      follower.play().catch(() => {});
    });

    leader.addEventListener("pause", () => {
      if (!follower.paused) follower.pause();
    });

    leader.addEventListener("seeking", () => {
      synchronizeTime(leader, follower);
    });
  });

  first.addEventListener("timeupdate", () => {
    synchronizeTime(first, second);
  });
});

const copyButton = document.querySelector("#copy-bibtex");
const bibtex = document.querySelector("#bibtex");

copyButton?.addEventListener("click", async () => {
  const citation = bibtex?.innerText ?? "";
  const originalLabel = copyButton.textContent;

  try {
    await navigator.clipboard.writeText(citation);
    copyButton.textContent = "Copied";
  } catch {
    const textarea = document.createElement("textarea");
    textarea.value = citation;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    textarea.remove();
    copyButton.textContent = "Copied";
  }

  window.setTimeout(() => {
    copyButton.textContent = originalLabel;
  }, 1800);
});
