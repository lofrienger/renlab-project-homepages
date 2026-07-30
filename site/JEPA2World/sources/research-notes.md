# JEPA → World Model 调研笔记

更新截止：**2026-07-30（Asia/Shanghai）**

本文档服务于网页撰写与事实核查，不是独立综述论文。页面若出现新的数字、发布日期、会议状态或“当前最优”等表述，应回到 `references.json` 中的原始来源重新核实。

## 1. 一句话主线

JEPA 的核心不是“预测未来像素”，而是：从上下文的表征预测目标的表征，从而把学习压力放在更抽象、较可预测、与任务有关的信息上。

推荐首页主句：

> **Predict what matters, not every pixel.**<br>
> JEPA 试图预测世界中值得保留的结构，而不是复刻每一个不可预测的细节。

这是一句教学性概括，不是任何论文的原文引语。

最重要的边界：

> **JEPA 是一种预测式表征学习架构；JEPA 本身不自动等于 World Model。**

一个系统要从“会表征”走向“可行动的世界模型”，通常还需要显式的时间演化、动作条件、可多步滚动的状态、目标/代价或价值，以及规划器或策略。网页可用四级阶梯说明：

1. `state abstraction`：学习有用状态；
2. `observational dynamics`：预测观察序列如何变化；
3. `action-conditioned dynamics`：显式比较“采取不同候选动作时，后续可能怎样”；这是 what-if planning 的接口，但不自动等于严格因果反事实；
4. `planning system`：把预测器与目标、代价/价值、不确定性、记忆、MPC 或 actor 连接成闭环。

这里必须区分三个层级：

- `conditioning`：\(p(s' \mid s,a)\)，描述数据中执行某动作后通常观察到什么；
- `intervention`：\(p(s' \mid s,\mathrm{do}(a))\)，描述主动施加动作造成的结果，需要状态充分、动作覆盖与混杂控制等假设；
- `counterfactual`：已知某个具体案例实际发生的结果，追问同一案例若改做另一动作本会怎样，要求比 action conditioning 更强的因果模型与个体层面假设。

在充分观测、动作由智能体主动施加的 MDP 中，动作条件转移通常可作为规划用的环境模型；在离线观察视频、部分可观测环境或存在未测混杂时，不能把 conditioning 直接写成 intervention 或“真正的反事实”。

## 2. JEPA 的组成与准确措辞

典型实现包含：

- context encoder：只看可见上下文；
- target encoder：产生学习目标，常由 context encoder 的指数滑动平均（EMA）更新；
- predictor：从上下文表征与位置/掩码条件预测目标表征；
- masking / target sampling：决定模型被迫利用何种上下文；
- latent prediction loss：比较预测表征与目标表征。

I-JEPA 的关键经验不是“随便遮住一些 patch”，而是目标块要足够大、上下文要足够信息丰富，才能把预测推向语义层面。

对 `z` 的措辞要克制。JEPA 构想中的 `z` 可以表达预测所需的辅助条件或未观测变化因素；在具体 I-JEPA 图中，位置 token/掩码位置属于已知条件。不要笼统写成“z 就是因果变量”或“z 自动表示所有不确定未来”。

`non-generative` 的准确解释：I-JEPA/V-JEPA 的训练目标不是在输入空间重建像素或生成 token。它不等于“系统永远不能解码/生成”；例如 VL-JEPA 可在需要文字输出时接轻量 decoder。

表示坍塌不能被描述成“EMA 已从理论上彻底解决”。EMA teacher、非对称路径、masking 与其他正则共同影响稳定性；2026 年 LeWorldModel 仍将端到端稳定训练作为核心问题。

## 3. JEPA 谱系：页面如何组织

### 主线

- **2022：JEPA / H-JEPA 构想。** LeCun 的立场论文给出配置器、世界模型、代价模块、actor 等更大的自主智能体蓝图。它是研究议程，不是已经实现的单一模型。
- **2023：I-JEPA。** 从单张图像的 context block 预测多个 target block 的表征，主要贡献是无生成式像素重建的图像自监督表征学习。它没有动作输入或环境滚动，因此不宜称为完整世界模型。
- **2024：V-JEPA。** 仅用视频的 feature prediction 学图像/视频表征；论文强调不用预训练图像编码器、文字、负样本或像素重建。它是 action-free 的观察学习。
- **2025：V-JEPA 2。** 先在大规模图像与视频上训练 action-free 模型，用于理解和预测；另一个 **V-JEPA 2-AC** 在少量机器人交互视频上后训练动作条件 predictor，并结合图像目标和规划实现机器人任务。页面必须把 2 与 2-AC 分清。
- **2026：V-JEPA 2.1。** 加入 dense predictive loss、deep self-supervision 与图像/视频联合训练等设计，目标是同时保留全局理解和稠密时空表征。截止日期时属于预印本。
- **2026：VL-JEPA。** 预测目标文本的连续 embedding，而不是默认逐 token 生成；必要时才调用 decoder。它更接近视觉—语言表征接口，不应因名称中有 JEPA 就自动归为 action world model。

### 代表性跨模态扩展

- A-JEPA / Audio-JEPA：在音频频谱上预测被遮挡区域的 latent representation；
- TS-JEPA：时间序列；
- Graph-JEPA：图级表示；
- 3D-JEPA：点云/3D 表示；
- JHU-VPT(JEPA)：白内障手术视频预训练。

注意：**“3D-JEPA”存在同名/近同名工作的混淆风险。** `2409.15803` 是 Hu 等人的独立 3D 自监督论文；Meta 后续 Locate 3D 项目也把其点云自监督编码器称为 3D-JEPA。页面卡片必须给作者、年份和链接，而不是只写模型名。

### JEPA 走向 world model 的近期工作

- **Causal-JEPA / C-JEPA（2026 preprint）**：把掩码从图像 patch 提升到对象级表示，迫使模型通过对象间关系推断被遮挡对象；论文称其带来 latent intervention 的归纳偏置。页面应写“object-level relational / causal inductive bias”，不要升级成“已经学会真实因果规律”。
- **LeWorldModel（2026 preprint）**：用下一 embedding 预测与潜变量分布正则，尝试从像素端到端稳定训练紧凑、动作条件的 JEPA world model，并用于控制规划。定量速度和性能结论必须紧邻引用，且标记 preprint。

## 4. World Model：Past

时间线建议只放真正改变“学习模型后如何用于行动”的节点：

- **1990 Dyna**：将真实经验学习、环境模型和由模型生成的规划更新统一起来。“learn → imagine/simulate → update action” 的闭环远早于生成视频模型。
- **2018 World Models**：VAE 压缩视觉、RNN 建模时间、controller 选择动作；展示可以在模型“梦境”中训练策略再迁回真实环境。
- **2019 PlaNet**：从像素学习确定性 + 随机性 latent dynamics，并在 latent space 在线规划。
- **2020 MuZero**：不要求重建完整观察或知道游戏规则，只学习对规划有用的 representation、dynamics、reward/value/policy。这一节点非常适合连接到 JEPA 的“预测任务相关信息”思想，但两者训练结构并不相同，不能写成直接谱系。
- **2020–2025 Dreamer 系列**：在 learned world model 的 imagined trajectories 中训练 actor–critic。DreamerV3 用一套固定配置覆盖 150+ 任务，论文预印本始于 2023，Nature 正式版本发表于 2025；时间线若按正式发表应写 2025。

## 5. World Model：Now

不建议把“现在”写成单一排行榜。可以并排展示四条路线，它们对“什么才值得预测”有不同答案：

1. **控制导向 latent dynamics**<br>
   PlaNet、Dreamer、MuZero。输出未必可直接观看，但状态压缩、奖励/价值与可规划性是中心。

2. **predictive representation / JEPA**<br>
   I-JEPA、V-JEPA、V-JEPA 2、V-JEPA 2-AC、LeWorldModel。强调在 embedding space 预测，减少对不可控细节的建模负担。

3. **generative world simulator**<br>
   GAIA、Genie、Sora、Cosmos。强调可观看、可交互或可条件生成的未来；生成逼真度是能力的一部分，但不等价于正确物理或可靠控制。

4. **world-action / omnimodal model**<br>
   V-JEPA 2-AC、Cosmos Policy / Cosmos 3 等尝试把感知、语言、视频、动作、forward/inverse dynamics 和 policy 进一步连接。2026 年仍是快速演进、定义不完全统一的领域。

近期项目的准确限定：

- **GAIA-1（2023）**：用视频、文字与动作输入生成可控驾驶场景；
- **Genie（2024）**：从无动作标签视频中学习 latent action，使生成环境可逐帧控制；
- **Sora 技术报告（2024）**：提出规模化视频生成可能通向通用物理世界模拟器，同时明确记录错误物理、状态变化失败和长视频不一致；不应只展示能力而省略限制；
- **Cosmos（2025）**：NVIDIA 将 world foundation model 定位为可面向 Physical AI 下游定制的平台；
- **Genie 3（2025 research announcement）**：官方称可 720p、20–24 FPS 实时交互，并维持数分钟一致性；官方同时列出有限动作空间、多智能体交互、真实地点准确性、文字和交互时长等限制。它不是传统同行评审论文，页面标签不能写成 conference paper；
- **Cosmos 3（2026 technical report）**：统一语言、图像、视频、音频与动作，可覆盖 reasoning、generation、forward dynamics、inverse dynamics 和 robot policy。截止日期时应标记 technical report/model release。

## 6. World Model：Future（必须标记为研究方向）

以下不是已完成能力，而是从现有缺口推导出的研究议程：

- **多时间尺度层级预测**：短时接触、长时任务阶段和终身知识不应由同一时间分辨率独自承担；
- **多模态具身状态**：视觉之外联合音频、触觉、力、机器人本体感觉、语言与动作；
- **从相关到干预**：仅观察视频容易学习“通常接下来发生什么”，动作条件和实验性数据才更接近“如果我这样做会怎样”；
- **多种可能未来与校准不确定性**：不能把单一预测当作唯一未来；
- **对象持续性、关系和长期记忆**：遮挡、离开视野、场景回访和多智能体互动仍困难；
- **模型—policy—value 融合但职责清晰**：共享表征可提高效率，但 planner 必须知道模型不知道什么；
- **闭环安全评估**：视觉质量指标不能替代 rollout fidelity、counterfactual consistency、uncertainty calibration、policy regret 和真实系统安全。

推荐用语：

> 未来的竞争不只是“谁能生成更漂亮的视频”，而是谁能在行动介入后，稳定地预测多个可能后果，并知道自己的预测何时不可靠。

这是本站的综合判断，需标为 perspective，不要写成某篇论文结论。

## 7. Reality Check：六个必须保留的反神化结论

1. **Realistic ≠ physically correct**：画面逼真不保证碰撞、守恒、物体状态变化正确。
2. **One rollout ≠ the future**：现实含有不可观测因素与多模态未来。
3. **Long rollouts compound errors**：单步误差会在闭环滚动中累积并改变策略选择。
4. **Agents can exploit model errors**：规划器可能专门找到模型“想象”中的漏洞。
5. **Embodiment matters**：被动互联网视频不能完全替代动作、触觉、力和真实反馈。
6. **Planning needs objectives and uncertainty**：一个 predictor 没有目标/代价、搜索或策略和不确定性管理，仍不是完整 planner。

## 8. Medical / Surgical AI Lens

可明确写的事实：

- 手术视频有大量未标注数据，且逐帧标注代价高，适合自监督表征学习；
- JHU-VPT(JEPA) 在 2,591 段多中心白内障视频上预训练，并评估了步骤识别、反馈与技能评估；
- embedding prediction 可能减少模型重建烟雾、反光、压缩噪声等每个像素细节的负担。

必须作为假设或风险写的内容：

- “可忽略的不可预测细节”在临床中未必真的可忽略；瞬时出血、细小器械—组织接触、热损伤迹象可能既稀有又关键；
- observation-only 视频容易把术者风格、设备、术式和结局相关性混入表征；
- 真正的 surgical world model 需要动作/器械状态、组织状态、解剖约束、多时间尺度记忆、不确定性与患者安全边界；
- 下一个值得问的问题不是“能否生成看起来像手术的视频”，而是“改变器械动作时，模型能否校准地预测组织反应，并在失败前报警”。

页面不要做未经来源支持的临床效果承诺，也不要把 frozen-encoder 下游指标外推为临床部署安全。

## 9. 数字与状态核对表

- I-JEPA：ViT-H/14 在 16 张 A100 上 72 小时内训练是论文报告，不应写成普遍训练成本。
- V-JEPA：论文训练使用约 200 万公开数据集视频；“action-free”是理解其边界的关键词。
- V-JEPA 2：预训练数据超过 100 万小时；V-JEPA 2-AC 的机器人交互数据少于 62 小时；均需紧邻论文引用。
- V-JEPA 2.1：2026-03 预印本；网页避免把论文中的 benchmark 领先永久写成“SOTA”。
- LeWorldModel、Causal-JEPA：2026 预印本；所有强比较结论都需标注论文自报。
- DreamerV3：预印本 2023，Nature version of record 2025；时间线应说明采用哪一日期。
- Genie 3：2025-08-05 官方研究公告；720p、20–24 FPS、数分钟均是官方页面所报能力。
- Cosmos 3：2026-06 技术报告；属于截止日期内的近期信息。

## 10. 页面措辞红线

不要写：

- “JEPA 像人脑一样理解世界。”
- “latent space 自动去除了所有无关信息。”
- “V-JEPA 2 已经解决了通用机器人规划。”
- “对象级 masking 证明模型学到了真实因果。”
- “逼真视频生成器就是完整世界模型。”
- “world model 可以替代真实世界测试。”

可改写为：

- “JEPA 以表征预测作为自监督信号，目标是偏向较抽象、可预测的结构。”
- “V-JEPA 2-AC 展示了动作条件 latent prediction 与目标驱动规划的可行路径。”
- “Causal-JEPA 引入对象级 latent intervention 的归纳偏置，并在论文评估中改善关系/反事实任务。”
- “生成式模拟器提供可视化 rollout；其物理正确性和控制可靠性仍需独立验证。”

## 11. 事实层级标签建议

网页内容可在后台数据或 UI 中使用以下标签：

- `peer-reviewed`：已有正式同行评审出版记录；
- `preprint`：arXiv / 未确认正式出版；
- `technical-report`：机构技术报告；
- `research-announcement`：机构项目公告；
- `paper-claim`：论文作者报告的结果；
- `site-synthesis`：本站跨来源综合；
- `future-direction`：研究方向或推断。

这样能让“深入浅出”不以牺牲学术严谨性为代价。
