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
      title: "预测每个像素的唯一外观。",
      body:
        "像素重建必须解释颜色、纹理、阴影和噪声。若未来本来就有多种可能，模型需要花费大量容量描述高熵细节。",
      target: "RGB / raw observations",
      strength: "可视、细节完整",
      cost: "昂贵；易被无关细节牵制",
    },
    token: {
      kicker: "AUTOREGRESSIVE GENERATION",
      title: "把世界变成符号序列，再预测下一个 token。",
      body:
        "图像、视频或文本先被离散化，模型学习 token 的条件分布。它非常适合生成，但序列顺序和 tokenization 会决定模型看见什么。",
      target: "离散 tokens",
      strength: "统一序列建模与采样",
      cost: "长序列、误差累积",
    },
    embedding: {
      kicker: "JEPA'S CHOICE",
      title: "预测 meaning，而不是唯一画面。",
      body:
        "JEPA 让 predictor 对齐目标区域的 embedding。它可以忽略不可预测的像素细节，把容量留给物体、姿态、运动和语义关系。",
      target: "连续潜在表征",
      strength: "抽象、语义、效率",
      cost: "预测不易直接看见",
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
      title: "模型真正能够看到的部分。",
      body:
        "Context 可以是未遮挡的图像区域、视频片段、历史状态或另一种模态。好的 masking 要让 context 足够有信息，同时又不能让任务退化成局部纹理复制。",
      update: "输入本身不更新；采样策略决定难度",
      myth: "context 越少，学到的语义一定越强",
    },
    contextEncoder: {
      label: "CONTEXT ENCODER",
      title: "把观察压缩成可预测的状态。",
      body:
        "Online encoder 输出 context embedding。它通过 predictor 的对齐损失更新，并最终成为可迁移到分类、检索、理解或控制任务的 backbone。",
      update: "梯度下降直接更新参数 θ",
      myth: "它只是一个普通 autoencoder 的前半部分",
    },
    predictor: {
      label: "PREDICTOR",
      title: "真正执行“从已知推向未知”的模块。",
      body:
        "Predictor 接收 context embedding，并利用 target 的位置、mask 或动作条件，输出预测的 target embedding。它不是 pixel decoder。",
      update: "通过预测损失反向传播",
      myth: "“把遮挡像素补回来”",
    },
    target: {
      label: "TARGET y",
      title: "训练时的答案，不是模型输入的一部分。",
      body:
        "Target 可以是被遮挡的图像块、未来视频 tubelet、音频时频区域，甚至是文本 embedding。部署时通常不需要 target branch。",
      update: "由采样器选择目标位置或时刻",
      myth: "模型在预测时偷看了 target",
    },
    targetEncoder: {
      label: "TARGET ENCODER",
      title: "提供一个缓慢变化的学习目标。",
      body:
        "I/V-JEPA 的 target encoder 通常由 online encoder 的指数滑动平均更新，并对 target branch 停止梯度。这能稳定训练并降低直接坍塌风险。",
      update: "EMA：f̄ ← τf̄ + (1−τ)fθ",
      myth: "它与 context encoder 永远共享梯度",
    },
    loss: {
      label: "ALIGNMENT + ANTI-COLLAPSE",
      title: "预测接近 target，但不能让所有 target 都相同。",
      body:
        "单纯最小化距离存在常量解。不同 JEPA 使用 EMA teacher、stop-gradient、variance/covariance constraints 或 SIGReg 等机制维持信息量。",
      update: "损失更新 online encoder 与 predictor",
      myth: "预测误差越低，表征一定越有用",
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
        "第一个被系统验证的 JEPA 图像模型：从一个分布式 context block，预测同一图像中多个大尺度 target blocks 的表征。",
      target: "图像 target blocks 的 patch embeddings",
      signal: "无标签图像 · EMA teacher · L2 alignment",
      world: "静态空间中的 primitive state model",
      limit: "没有时间转移、动作条件或规划闭环",
      link: "https://arxiv.org/abs/2301.08243",
    },
    mcjepa: {
      meta: "2023 · IMAGE + MOTION · RESEARCH EXTENSION",
      title: "MC-JEPA",
      summary:
        "把内容表征学习和无监督光流放进统一目标，同时捕捉图像语义与连续帧之间的运动结构；它并不是 I-JEPA 的简单视频版本。",
      target: "content representation + optical flow consistency",
      signal: "VICReg + flow regression / warping / cycle constraints",
      world: "motion-aware representation learner",
      limit: "不能基于动作 rollout，也没有 planning objective",
      link: "https://arxiv.org/abs/2307.12698",
    },
    ajepa: {
      meta: "2023 · AUDIO · INDEPENDENT EXTENSION",
      title: "A-JEPA",
      summary:
        "把 JEPA 的 masked latent prediction 迁移到 Mel-spectrogram；时频区域的几何与图像不同，因此 masking curriculum 也需要重新设计。",
      target: "被遮挡时频区域的 embeddings",
      signal: "无标签音频 · EMA teacher · L2",
      world: "听觉 state representation",
      limit: "主要是表征学习，没有 action 或显式动力学",
      link: "https://arxiv.org/abs/2311.15830",
    },
    vjepa: {
      meta: "2024 · VIDEO · FAIR CORE LINE",
      title: "V-JEPA",
      summary:
        "用约 90% 的大面积时空 mask 训练视频 encoder，完全依靠 feature prediction，不使用文本、负样本、pixel reconstruction 或预训练图像 encoder。",
      target: "masked spatiotemporal tubelet embeddings",
      signal: "2M unlabeled videos · EMA teacher · L1",
      world: "action-free observational video model",
      limit: "原始工作主要保留 encoder 做下游任务，不含控制闭环",
      link: "https://arxiv.org/abs/2404.08471",
    },
    pointjepa: {
      meta: "2024–25 · POINT CLOUD / 3D · MULTIPLE LINES",
      title: "Point-JEPA / 3D-JEPA",
      summary:
        "把 context–target 预测扩展到不规则三维点集。独立 Point-JEPA 处理 point-cloud patches；Meta Locate 3D 则以 3D-JEPA encoder 支持开放词汇定位。",
      target: "masked point-cloud latent features",
      signal: "无标签点云 · masked latent prediction",
      world: "空间几何与场景状态",
      limit: "通常没有 temporal transition 或 action dynamics",
      link: "https://arxiv.org/abs/2404.16432",
    },
    vjepa2: {
      meta: "2025 · IMAGE + VIDEO · FAIR CORE LINE",
      title: "V-JEPA 2",
      summary:
        "将 action-free JEPA 预训练扩展到超过 100 万小时视频与 100 万张图像，形成通用的视频理解、预测和视觉推理 backbone。",
      target: "masked image / video embeddings",
      signal: "web-scale action-free self-supervision · L1",
      world: "大规模 observational world representation",
      limit: "控制能力来自后续 2-AC 阶段，不能与本体混为一谈",
      link: "https://arxiv.org/abs/2506.09985",
    },
    vjepa2ac: {
      meta: "2025 · VIDEO + ROBOT ACTION · FAIR ACTION LINE",
      title: "V-JEPA 2-AC",
      summary:
        "冻结 V-JEPA 2 encoder，以少于 62 小时 DROID 机器人轨迹训练 action-conditioned predictor，再用 CEM/MPC 比较候选动作的 latent future。",
      target: "future frame latent conditioned on action + end-effector state",
      signal: "unlabeled robot trajectories · teacher forcing + rollout",
      world: "明确的 action-conditioned latent world model",
      limit: "动作数据依赖 embodiment；目标以图像 embedding 距离表达",
      link: "https://arxiv.org/abs/2506.09985",
    },
    vljepa: {
      meta: "2025 / ICLR 2026 · VISION + LANGUAGE · FAIR",
      title: "VL-JEPA",
      summary:
        "不按顺序生成目标文本 token，而是预测整段目标文本的连续语义 embedding；只有需要人类可读答案时才调用轻量 decoder。",
      target: "target text embedding",
      signal: "caption pretraining + SFT · bidirectional InfoNCE",
      world: "为视觉状态增加语言查询与选择性读出",
      limit: "不是 action dynamics；使用语言监督而非纯 self-supervision",
      link: "https://arxiv.org/abs/2512.10942",
    },
    lejepa: {
      meta: "2025 · THEORY + STABILITY · RESEARCH EXTENSION",
      title: "LeJEPA",
      summary:
        "提出 Sketched Isotropic Gaussian Regularization，让 embedding 接近理想的各向同性高斯分布，以更少启发式稳定 JEPA 训练。",
      target: "predictive embedding under Gaussian distribution constraint",
      signal: "predictive loss + SIGReg",
      world: "JEPA 的理论与防坍塌基础",
      limit: "本身不是 temporal world model 或控制器",
      link: "https://arxiv.org/abs/2511.08544",
    },
    vjepa21: {
      meta: "2026 PREPRINT · IMAGE + VIDEO · FAIR CORE LINE",
      title: "V-JEPA 2.1",
      summary:
        "加入 dense predictive loss、deep self-supervision 和统一图像/视频 tokenizer，使高层语义表征保留更多稠密空间与时间结构。",
      target: "masked targets + visible-token dense features",
      signal: "multi-layer dense self-supervision at scale",
      world: "更细粒度的 visual world representation",
      limit: "基础预训练仍主要 action-free；preprint 状态",
      link: "https://arxiv.org/abs/2603.14482",
    },
    lewm: {
      meta: "2026 PREPRINT · PIXELS + ACTION · WORLD MODEL",
      title: "LeWorldModel",
      summary:
        "使用 next-embedding prediction 与 SIGReg 两项损失，从原始像素稳定端到端训练紧凑的 action-conditioned JEPA world model。",
      target: "next-state embedding conditioned on current latent + action",
      signal: "offline interaction trajectories · prediction + SIGReg",
      world: "可直接用 CEM 在 latent space 规划",
      limit: "规模较小；视觉复杂环境仍受表征容量限制",
      link: "https://arxiv.org/abs/2603.19312",
    },
    causaljepa: {
      meta: "2026 · PREPRINT · OBJECT-CENTRIC FRONTIER",
      title: "Causal-JEPA",
      summary:
        "把 masking 从 patch 提升到 object-level latent，迫使模型利用对象间关系推断被隐藏状态；论文将其描述为具有 counterfactual-like effects 的训练结构。",
      target: "masked object states and relational effects",
      signal: "object-level latent masking",
      world: "面向关系理解与高效规划的 object-centric world model",
      limit: "“causal”来自归纳偏置与任务评估，不等同于完整因果识别",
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
      title: "先获得一个紧凑、有意义的“世界状态”。",
      body:
        "I-JEPA、A-JEPA 和 3D-JEPA 从局部预测中学习稳定表征。它们可以成为下游系统的感知基础，但还不能 rollout 时间，也不能回答动作后果。",
      checks: ["state"],
      examples: "I-JEPA · A-JEPA · 3D-JEPA",
    },
    observe: {
      kicker: "LEVEL 02 · LEARN HOW OBSERVATIONS CHANGE",
      title: "从静态状态走向“接下来通常发生什么”。",
      body:
        "V-JEPA 和 V-JEPA 2 在视频中学习时间结构、动作先兆与对象交互，但 action-free 预训练只能观察相关性，不能直接比较自己不同动作的后果。",
      checks: ["state", "time"],
      examples: "V-JEPA · V-JEPA 2 · V-JEPA 2.1",
    },
    action: {
      kicker: "LEVEL 03 · CONDITION ON ACTION",
      title: "显式比较同一状态下不同候选动作的后续。",
      body:
        "Action-conditioned predictor 学习 p(next state | history, action)。V-JEPA 2-AC 和 LeWorldModel 因而可以比较候选动作的 rollout；但若状态不充分或动作覆盖不足，这仍可能只是条件相关，而非已识别的因果效应。",
      checks: ["state", "time", "action"],
      examples: "V-JEPA 2-AC · LeWorldModel",
    },
    plan: {
      kicker: "LEVEL 04 · CLOSE THE LOOP",
      title: "预测器之外，还需要目标、代价、搜索与安全约束。",
      body:
        "完整系统要比较多个 action rollouts，用 goal / reward / cost / value 评估它们，再以 MPC、tree search 或 actor 执行，并在新观察到来后重新规划。",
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
