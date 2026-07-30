(() => {
  "use strict";

  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));

  const header = $("[data-header]");
  const progress = $("[data-progress]");
  const menuButton = $(".menu-button");
  const nav = $("#site-nav");

  const updatePageChrome = () => {
    if (header) {
      header.classList.toggle("scrolled", window.scrollY > 18);
    }

    if (progress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      progress.style.width = `${ratio * 100}%`;
    }
  };

  updatePageChrome();
  window.addEventListener("scroll", updatePageChrome, { passive: true });
  window.addEventListener("resize", updatePageChrome);

  const setMenu = (open) => {
    if (!menuButton || !nav) return;
    menuButton.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("open", open);
    document.body.classList.toggle("menu-open", open);
  };

  menuButton?.addEventListener("click", () => {
    setMenu(menuButton.getAttribute("aria-expanded") !== "true");
  });

  $$("#site-nav a").forEach((link) => {
    link.addEventListener("click", () => setMenu(false));
  });

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setMenu(false);
  });

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealItems = $$(".reveal");

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );

    revealItems.forEach((item) => revealObserver.observe(item));
  }

  const sectionLinks = $$('#site-nav a[href^="#"]');
  const observedSections = sectionLinks
    .map((link) => $(link.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visible) return;

        sectionLinks.forEach((link) => {
          link.classList.toggle("active", link.getAttribute("href") === `#${visible.target.id}`);
        });
      },
      { rootMargin: "-20% 0px -62% 0px", threshold: [0.02, 0.15, 0.3] },
    );

    observedSections.forEach((section) => sectionObserver.observe(section));
  }

  const predictionData = {
    pixel: {
      kicker: "RECONSTRUCTION",
      title: "Predict one exact value for every pixel.",
      body:
        "Pixel reconstruction must explain color, texture, illumination, and sensor noise. When several futures are plausible, substantial capacity is spent on high-entropy appearance.",
      target: "RGB / raw observations",
      strength: "Visible and detail complete",
      cost: "Expensive; sensitive to irrelevant detail",
    },
    token: {
      kicker: "AUTOREGRESSIVE GENERATION",
      title: "Tokenize the world, then predict the next symbol.",
      body:
        "Images, video, or text become discrete symbols whose conditional distribution can be modeled. This supports generation, but tokenization and sequence order shape the task.",
      target: "Discrete tokens",
      strength: "Unified sequence modeling and sampling",
      cost: "Long sequences and compounding error",
    },
    embedding: {
      kicker: "JEPA'S CHOICE",
      title: "Predict the state that matters, not one exact image.",
      body:
        "A JEPA predictor estimates a target embedding from context. The objective can discount unpredictable appearance while preserving objects, motion, pose, and relations.",
      target: "Continuous latent representation",
      strength: "Abstraction, semantics, efficiency",
      cost: "Predictions are not directly observable",
    },
  };

  const predictionStage = $("[data-prediction-stage]");
  const predictionButtons = $$("[data-prediction]");

  const setPrediction = (key) => {
    const data = predictionData[key];
    if (!data || !predictionStage) return;

    predictionStage.dataset.predictionStage = key;
    predictionButtons.forEach((button) => {
      const active = button.dataset.prediction === key;
      button.classList.toggle("active", active);
      button.setAttribute("aria-selected", String(active));
    });

    $("[data-prediction-kicker]").textContent = data.kicker;
    $("[data-prediction-title]").textContent = data.title;
    $("[data-prediction-body]").textContent = data.body;
    $("[data-prediction-target]").textContent = data.target;
    $("[data-prediction-strength]").textContent = data.strength;
    $("[data-prediction-cost]").textContent = data.cost;
  };

  predictionButtons.forEach((button) => {
    button.addEventListener("click", () => setPrediction(button.dataset.prediction));
  });

  const architectureData = {
    context: {
      label: "CONTEXT x",
      title: "The information available to the online path.",
      body:
        "Context may be a visible image region, a video segment, a state history, or another modality. Masking must preserve enough evidence without reducing prediction to local texture copying.",
      update: "The sampler controls task difficulty",
      myth: "Less context always produces stronger semantics",
    },
    contextEncoder: {
      label: "CONTEXT ENCODER",
      title: "Encode observations into a predictive representation.",
      body:
        "The online encoder produces the context embedding. It is optimized through the predictive objective and becomes the backbone transferred to recognition, retrieval, reasoning, or control.",
      update: "Gradient descent updates parameters θ",
      myth: "It is merely the first half of an autoencoder",
    },
    predictor: {
      label: "PREDICTOR",
      title: "The module that predicts beyond what is observed.",
      body:
        "The predictor maps a context embedding to a target embedding, conditioned on target position, masking information, or an action. It is not a pixel decoder.",
      update: "Backpropagation through the predictive objective",
      myth: "It reconstructs the hidden pixels",
    },
    target: {
      label: "TARGET y",
      title: "A training target, not information exposed to the predictor.",
      body:
        "A target may be a masked image block, future video tubelet, time-frequency region, or text embedding. The target branch is usually unnecessary after pretraining.",
      update: "A sampler selects the target location or time",
      myth: "The predictor can inspect the target during inference",
    },
    targetEncoder: {
      label: "TARGET ENCODER",
      title: "Provide a slowly evolving learning target.",
      body:
        "In I-JEPA and V-JEPA, the target encoder follows an exponential moving average of the online encoder while gradients stop at the target branch.",
      update: "EMA: f̄ ← τf̄ + (1−τ)fθ",
      myth: "It always shares gradients with the online encoder",
    },
    loss: {
      label: "ALIGNMENT + ANTI-COLLAPSE",
      title: "Align predictions without making every representation identical.",
      body:
        "Distance minimization alone admits a constant solution. JEPA variants preserve information through an EMA target encoder, stop-gradient, variance-covariance constraints, or SIGReg.",
      update: "The objective updates the online encoder and predictor",
      myth: "Lower predictive error always means a better representation",
    },
  };

  const architectureButtons = $$("[data-arch]");

  architectureButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const data = architectureData[button.dataset.arch];
      if (!data) return;

      architectureButtons.forEach((item) => item.classList.toggle("active", item === button));
      $("[data-arch-label]").textContent = data.label;
      $("[data-arch-title]").textContent = data.title;
      $("[data-arch-body]").textContent = data.body;
      $("[data-arch-update]").textContent = data.update;
      $("[data-arch-myth]").textContent = data.myth;
    });
  });

  const familyData = {
    ijepa: {
      meta: "2023 · IMAGE · FAIR CORE LINE",
      title: "I-JEPA",
      summary:
        "The first extensively validated image JEPA predicts representations of several large target blocks from one distributed context block in the same image.",
      target: "Patch embeddings from target image blocks",
      signal: "Unlabeled images · EMA target encoder · L2 alignment",
      world: "Primitive spatial state representation",
      limit: "No temporal transition, action conditioning, or planning loop",
      link: "https://arxiv.org/abs/2301.08243",
    },
    mcjepa: {
      meta: "2023 · IMAGE + MOTION · RESEARCH EXTENSION",
      title: "MC-JEPA",
      summary:
        "MC-JEPA combines content representation learning with unsupervised optical flow, capturing image semantics and inter-frame motion within one objective.",
      target: "content representation + optical flow consistency",
      signal: "VICReg + flow regression / warping / cycle constraints",
      world: "motion-aware representation learner",
      limit: "No action-conditioned rollouts or planning objective",
      link: "https://arxiv.org/abs/2307.12698",
    },
    ajepa: {
      meta: "2023 · AUDIO · INDEPENDENT EXTENSION",
      title: "A-JEPA",
      summary:
        "A-JEPA adapts masked latent prediction to Mel spectrograms, where time-frequency geometry requires a masking curriculum different from image patches.",
      target: "Embeddings of masked time-frequency regions",
      signal: "Unlabeled audio · EMA target encoder · L2",
      world: "Auditory state representation",
      limit: "Representation learning without actions or explicit dynamics",
      link: "https://arxiv.org/abs/2311.15830",
    },
    vjepa: {
      meta: "2024 · VIDEO · FAIR CORE LINE",
      title: "V-JEPA",
      summary:
        "V-JEPA masks roughly 90% of a video and learns entirely through feature prediction, without text, negative pairs, pixel reconstruction, or a pretrained image encoder.",
      target: "masked spatiotemporal tubelet embeddings",
      signal: "2M unlabeled videos · EMA teacher · L1",
      world: "action-free observational video model",
      limit: "The original model transfers the encoder to downstream tasks but does not close a control loop",
      link: "https://arxiv.org/abs/2404.08471",
    },
    pointjepa: {
      meta: "2024–25 · POINT CLOUD / 3D · MULTIPLE LINES",
      title: "Point-JEPA / 3D-JEPA",
      summary:
        "These lines extend contextual prediction to irregular 3D point sets. Point-JEPA models point-cloud patches, while Locate 3D uses a 3D-JEPA encoder for open-vocabulary localization.",
      target: "masked point-cloud latent features",
      signal: "Unlabeled point clouds · masked latent prediction",
      world: "Spatial geometry and scene state",
      limit: "Typically lacks temporal transitions and action-conditioned dynamics",
      link: "https://arxiv.org/abs/2404.16432",
    },
    vjepa2: {
      meta: "2025 · IMAGE + VIDEO · FAIR CORE LINE",
      title: "V-JEPA 2",
      summary:
        "V-JEPA 2 scales action-free pretraining beyond one million hours of video and one million images, producing a backbone for understanding, prediction, and visual reasoning.",
      target: "masked image / video embeddings",
      signal: "web-scale action-free self-supervision · L1",
      world: "Large-scale observational world representation",
      limit: "Control is introduced in the separate 2-AC stage, not in the base model",
      link: "https://arxiv.org/abs/2506.09985",
    },
    vjepa2ac: {
      meta: "2025 · VIDEO + ROBOT ACTION · FAIR ACTION LINE",
      title: "V-JEPA 2-AC",
      summary:
        "V-JEPA 2-AC freezes the V-JEPA 2 encoder, trains an action-conditioned predictor on fewer than 62 hours of DROID trajectories, and compares candidate latent futures with CEM-based MPC.",
      target: "future frame latent conditioned on action + end-effector state",
      signal: "unlabeled robot trajectories · teacher forcing + rollout",
      world: "Explicit action-conditioned latent world model",
      limit: "Action data are embodiment-specific; the goal is expressed through visual embedding distance",
      link: "https://arxiv.org/abs/2506.09985",
    },
    vljepa: {
      meta: "2025 / ICLR 2026 · VISION + LANGUAGE · FAIR",
      title: "VL-JEPA",
      summary:
        "VL-JEPA predicts a continuous semantic embedding for target text rather than generating tokens sequentially, using a lightweight decoder only for readable output.",
      target: "target text embedding",
      signal: "caption pretraining + SFT · bidirectional InfoNCE",
      world: "Language-conditioned access to visual state",
      limit: "Not an action-dynamics model; it uses language supervision",
      link: "https://arxiv.org/abs/2512.10942",
    },
    lejepa: {
      meta: "2025 · THEORY + STABILITY · RESEARCH EXTENSION",
      title: "LeJEPA",
      summary:
        "LeJEPA introduces Sketched Isotropic Gaussian Regularization, encouraging embeddings to approach an isotropic Gaussian distribution with fewer anti-collapse heuristics.",
      target: "predictive embedding under Gaussian distribution constraint",
      signal: "predictive loss + SIGReg",
      world: "A stability mechanism for predictive representations",
      limit: "Not itself a temporal world model or controller",
      link: "https://arxiv.org/abs/2511.08544",
    },
    vjepa21: {
      meta: "2026 PREPRINT · IMAGE + VIDEO · FAIR CORE LINE",
      title: "V-JEPA 2.1",
      summary:
        "V-JEPA 2.1 adds dense predictive loss, deep self-supervision, and a unified image-video tokenizer to retain finer spatial and temporal structure.",
      target: "masked targets + visible-token dense features",
      signal: "multi-layer dense self-supervision at scale",
      world: "Finer-grained visual world representation",
      limit: "Base pretraining remains primarily action-free; preprint status",
      link: "https://arxiv.org/abs/2603.14482",
    },
    lewm: {
      meta: "2026 PREPRINT · PIXELS + ACTION · WORLD MODEL",
      title: "LeWorldModel",
      summary:
        "LeWorldModel combines next-embedding prediction with SIGReg to train a compact action-conditioned JEPA world model end to end from pixels.",
      target: "next-state embedding conditioned on current latent + action",
      signal: "offline interaction trajectories · prediction + SIGReg",
      world: "Supports CEM planning directly in latent space",
      limit: "Demonstrated at modest scale; visually complex settings remain representation-limited",
      link: "https://arxiv.org/abs/2603.19312",
    },
    causaljepa: {
      meta: "2026 · PREPRINT · OBJECT-CENTRIC FRONTIER",
      title: "Causal-JEPA",
      summary:
        "Causal-JEPA masks object-level latents rather than patches, forcing relational inference over hidden states and producing what the paper describes as counterfactual-like effects.",
      target: "masked object states and relational effects",
      signal: "object-level latent masking",
      world: "Object-centric representation for relational reasoning and planning",
      limit: "Its causal claim reflects inductive bias and task evaluation, not complete causal identification",
      link: "https://arxiv.org/abs/2602.11389",
    },
  };

  const familyCards = $$("[data-family]");
  const familyFilters = $$("[data-family-filter]");

  const setFamily = (key) => {
    const data = familyData[key];
    if (!data) return;

    familyCards.forEach((card) => card.classList.toggle("active", card.dataset.family === key));
    $("[data-family-meta]").textContent = data.meta;
    $("[data-family-title]").textContent = data.title;
    $("[data-family-summary]").textContent = data.summary;
    $("[data-family-target]").textContent = data.target;
    $("[data-family-signal]").textContent = data.signal;
    $("[data-family-world]").textContent = data.world;
    $("[data-family-limit]").textContent = data.limit;
    $("[data-family-link]").href = data.link;
  };

  familyCards.forEach((card) => {
    card.addEventListener("click", () => setFamily(card.dataset.family));
  });

  familyFilters.forEach((filter) => {
    filter.addEventListener("click", () => {
      const category = filter.dataset.familyFilter;
      familyFilters.forEach((item) => item.classList.toggle("active", item === filter));

      familyCards.forEach((card) => {
        const categories = card.dataset.category.split(/\s+/);
        card.hidden = category !== "all" && !categories.includes(category);
      });

      const visibleCards = familyCards.filter((card) => !card.hidden);
      const activeCard = familyCards.find((card) => card.classList.contains("active"));
      if (!activeCard || activeCard.hidden) {
        setFamily(visibleCards[0]?.dataset.family);
      }
    });
  });

  const ladderData = {
    state: {
      kicker: "LEVEL 01 · REPRESENT THE WORLD",
      title: "Begin with a compact and useful representation of state.",
      body:
        "I-JEPA, A-JEPA, and 3D-JEPA learn stable representations through contextual prediction. They can support perception, but they do not model temporal or action-conditioned transitions.",
      checks: ["state"],
      examples: "I-JEPA · A-JEPA · 3D-JEPA",
    },
    observe: {
      kicker: "LEVEL 02 · LEARN HOW OBSERVATIONS CHANGE",
      title: "Move from static state to what usually happens next.",
      body:
        "V-JEPA and V-JEPA 2 learn temporal structure, action precursors, and object interactions from video. Action-free pretraining captures regularities but cannot compare the consequences of candidate actions.",
      checks: ["state", "time"],
      examples: "V-JEPA · V-JEPA 2 · V-JEPA 2.1",
    },
    action: {
      kicker: "LEVEL 03 · CONDITION ON ACTION",
      title: "Compare candidate actions from the same state.",
      body:
        "An action-conditioned predictor models p(next state | history, action). V-JEPA 2-AC and LeWorldModel can compare candidate rollouts, although causal validity still depends on state sufficiency and action coverage.",
      checks: ["state", "time", "action"],
      examples: "V-JEPA 2-AC · LeWorldModel",
    },
    plan: {
      kicker: "LEVEL 04 · CLOSE THE LOOP",
      title: "Add objectives, search, execution, and safety constraints.",
      body:
        "A complete system evaluates action rollouts with a goal, reward, cost, or value. It then acts through MPC, tree search, or a learned policy and replans after new observations.",
      checks: ["state", "time", "action", "planning"],
      examples: "V-JEPA 2-AC + CEM/MPC · Dreamer · MuZero · Cosmos Policy",
    },
  };

  const ladderButtons = $$("[data-ladder]");
  const ladderVisual = $("[data-ladder-visual]");
  const ladderCheckNames = ["state", "time", "action", "planning"];

  const setLadder = (key) => {
    const data = ladderData[key];
    if (!data || !ladderVisual) return;

    ladderButtons.forEach((button) => {
      const active = button.dataset.ladder === key;
      button.classList.toggle("active", active);
      button.setAttribute("aria-selected", String(active));
    });

    ladderVisual.dataset.ladderVisual = key;
    $("[data-ladder-kicker]").textContent = data.kicker;
    $("[data-ladder-title]").textContent = data.title;
    $("[data-ladder-body]").textContent = data.body;
    $("[data-ladder-examples]").textContent = data.examples;

    ladderCheckNames.forEach((name) => {
      const element = $(`[data-check="${name}"]`);
      if (!element) return;
      const yes = data.checks.includes(name);
      element.classList.toggle("yes", yes);
      const labels = {
        state: "latent state",
        time: "time dynamics",
        action: "action condition",
        planning: "planning loop",
      };
      element.textContent = `${yes ? "✓" : "–"} ${labels[name]}`;
    });
  };

  ladderButtons.forEach((button) => {
    button.addEventListener("click", () => setLadder(button.dataset.ladder));
  });

  const eraButtons = $$("[data-era]");
  const eraPanels = $$("[data-era-panel]");

  eraButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const era = button.dataset.era;
      eraButtons.forEach((item) => {
        const active = item === button;
        item.classList.toggle("active", active);
        item.setAttribute("aria-selected", String(active));
      });
      eraPanels.forEach((panel) => {
        const active = panel.dataset.eraPanel === era;
        panel.classList.toggle("active", active);
        panel.hidden = !active;
      });
    });
  });
})();
