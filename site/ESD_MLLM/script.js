const taskContent = {
  frame: {
    number: "01",
    type: "Single-frame recognition",
    title: "Read the current surgical scene.",
    description: "Classify bleeding risk, six coarse procedural phases, four hemostasis-management categories, and three target instruments.",
    prompt: "“Which surgical instruments are visible in this frame?”",
    output: "Output: one or more canonical instrument labels, or None",
    input: "1 frame",
    time: "sampled at 1 FPS"
  },
  point: {
    number: "02",
    type: "Spatial localization",
    title: "Point to the bleeding source.",
    description: "Return the normalized image coordinate of the annotated bleeding origin. The official metric is patient-macro PCK@50.",
    prompt: "“Where is the bleeding source in this frame?”",
    output: "Output: a normalized coordinate [x, y]",
    input: "1 frame",
    time: "629 exact-overlap point samples"
  },
  clip: {
    number: "03",
    type: "Current clip understanding",
    title: "Summarize what a short clip shows.",
    description: "Use ordered visual context to recognize current bleeding risk, procedural phase, and hemostasis management.",
    prompt: "“What is the bleeding risk level in this 5-second clip?”",
    output: "Output: one closed-set clinical state",
    input: "5 frames",
    time: "one frame per second"
  },
  ground: {
    number: "04",
    type: "Temporal grounding",
    title: "Locate the onset second.",
    description: "Identify when a target event, phase, or instrument first appears inside a five-second sequence.",
    prompt: "“At which second does the electrothermal forceps first appear?”",
    output: "Output: second 1, 2, 3, 4, or 5",
    input: "5 frames",
    time: "exact-second evaluation"
  },
  anticipate: {
    number: "05",
    type: "Short-horizon anticipation",
    title: "Reason about what may happen next.",
    description: "Predict upcoming high bleeding risk, phase transitions, and target-instrument appearance from recent visual context.",
    prompt: "“Will the bleeding risk become high within the next 5 seconds?”",
    output: "Output: Yes or No",
    input: "5 frames",
    time: "five-second future horizon"
  }
};

const modelContent = {
  qwen3: {
    zs: "0.329",
    zsInterval: "95% descriptive interval 0.292–0.347",
    lora: "0.577",
    loraInterval: "95% descriptive interval 0.486–0.646",
    delta: "+0.248",
    deltaInterval: "descriptive interval +0.168 to +0.321",
    metrics: {
      phase: [0.152, 0.558],
      instrument: [0.300, 0.751],
      grounding: [0.544, 0.691],
      point: [0.091, 0.223]
    }
  },
  qwen25: {
    zs: "0.283",
    zsInterval: "95% descriptive interval 0.239–0.308",
    lora: "0.583",
    loraInterval: "95% descriptive interval 0.506–0.633",
    delta: "+0.299",
    deltaInterval: "descriptive interval +0.227 to +0.351",
    metrics: {
      phase: [0.100, 0.505],
      instrument: [0.362, 0.767],
      grounding: [0.331, 0.662],
      point: [0.000, 0.169]
    }
  }
};

const taskTabs = document.querySelectorAll(".task-tab");

taskTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const task = taskContent[tab.dataset.task];
    taskTabs.forEach((item) => {
      item.classList.toggle("is-active", item === tab);
      item.setAttribute("aria-selected", String(item === tab));
    });

    document.querySelector("#task-number").textContent = task.number;
    document.querySelector("#task-type").textContent = task.type;
    document.querySelector("#task-title").textContent = task.title;
    document.querySelector("#task-description").textContent = task.description;
    document.querySelector("#task-prompt").textContent = task.prompt;
    document.querySelector("#task-output").textContent = task.output;
    document.querySelector("#task-input").textContent = task.input;
    document.querySelector("#task-time").textContent = task.time;
  });
});

const modelButtons = document.querySelectorAll(".model-choice");

function updateMetric(name, values) {
  ["zs", "lora"].forEach((condition, index) => {
    const bar = document.querySelector(`[data-metric="${name}-${condition}"]`);
    const value = values[index];
    bar.style.setProperty("--value", `${Math.max(value * 100, 3)}%`);
    bar.querySelector("b").textContent = value.toFixed(3);
  });
}

modelButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const model = modelContent[button.dataset.model];
    modelButtons.forEach((item) => item.classList.toggle("is-active", item === button));
    document.querySelector("#zs-score").textContent = model.zs;
    document.querySelector("#zs-interval").textContent = model.zsInterval;
    document.querySelector("#lora-score").textContent = model.lora;
    document.querySelector("#lora-interval").textContent = model.loraInterval;
    document.querySelector("#delta-score").textContent = model.delta;
    document.querySelector("#delta-interval").textContent = model.deltaInterval;
    Object.entries(model.metrics).forEach(([name, values]) => updateMetric(name, values));
  });
});

const navToggle = document.querySelector(".nav-toggle");
const siteNav = document.querySelector(".site-nav");

navToggle.addEventListener("click", () => {
  const isOpen = navToggle.getAttribute("aria-expanded") === "true";
  navToggle.setAttribute("aria-expanded", String(!isOpen));
  navToggle.querySelector(".sr-only").textContent = isOpen ? "Open navigation" : "Close navigation";
  siteNav.classList.toggle("is-open", !isOpen);
  document.body.classList.toggle("nav-open", !isOpen);
});

siteNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.querySelector(".sr-only").textContent = "Open navigation";
    siteNav.classList.remove("is-open");
    document.body.classList.remove("nav-open");
  });
});

const lightbox = document.querySelector(".lightbox");
const lightboxImage = lightbox.querySelector("img");
const lightboxCaption = lightbox.querySelector("p");
const lightboxClose = lightbox.querySelector(".lightbox-close");

document.querySelectorAll("[data-lightbox]").forEach((button) => {
  button.addEventListener("click", () => {
    lightboxImage.src = button.dataset.lightbox;
    lightboxImage.alt = button.querySelector("img")?.alt || "Expanded project image";
    lightboxCaption.textContent = button.dataset.caption || "";
    lightbox.showModal();
  });
});

lightboxClose.addEventListener("click", () => lightbox.close());

lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) {
    lightbox.close();
  }
});
