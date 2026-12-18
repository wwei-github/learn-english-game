# Wordling Island（词灵岛）设计规范与三端架构文档

> **文档状态**：已确认设计方案，待评审后进入实施计划阶段  
> **目标平台**：Android 手机/平板（APK / AAB）、iPhone（iOS IPA）、iPad（iPadOS Universal IPA）  
> **技术栈**：Flutter（单一代码库、锁定横屏、100% 离线优先）

---

## 1. 产品定位与全英文沉浸规则

### 1.1 核心定位
**Wordling Island** 是一款面向 **3–12 岁儿童** 的跨年龄分级沉浸式英语学习游戏，融合**绘本岛屿探索**、**迷你闯关玩法**与**树屋宠物养成**，聚焦**核心词汇记忆**与**隐式基础语法习得**。

### 1.2 绝对零中文与儿童友好原则
1. **100% 全英文界面与内容（Zero-Chinese Guard）**
   - 所有界面文案、按钮标签、语音播报、家长门设置、词库数据、错误提示均不得出现任何汉字（包括标点风格与提示图）。
   - 自动化测试中强制包含全量扫描规则，确保任何 UI 常量与课程 JSON 中均不含有 CJK 汉字字符。
2. **零文字说明的无障碍引导（Comprehensible Input）**
   - 玩法不依赖长段英文说明：新关卡前 3 秒由发光动画小手（`AnimatedHandHint`）演示“点击”或“拖拽”手势；儿童停顿超过 4 秒时，目标元素轻微呼吸晃动并复播简短语音提示。
   - 词义与语法通过**画面演变与角色动作**直接传达，绝不翻译：
     - 形容词：`big / small` 通过物体/动物实时缩放对比呈现。
     - 动词：`jump / sleep / eat` 由角色现场演出对应动作。
     - 介词：`in / on / under` 通过宠物钻进、跳上、躲入家具下方演出。
     - 单复数与主谓一致：`1 cat` 对应 `is`，`3 cats` 对应 `are`，配合数量对比与磁吸色块接口建立语感。
3. **零挫败与幽默感容错**
   - 游戏中**不设红叉 `❌`、不设倒计时压迫、不设扣血或失败退关**。
   - 拖错物品或拼错词块时触发趣味动画与温和复读（例如喂食小怪兽时拖入鞋子，怪兽吐出泡泡并语音提示 *"Yuck! That's a shoe! I want an apple!"*），让孩子在笑声中同时强化正确词与干扰词记忆。
4. **免费与儿童隐私合规**
   - **100% 免费**：无内购（No IAP）、无广告（No Ads）、无第三方行为统计或追踪 SDK、无需账号登录。
   - **100% 离线可玩**：所有课程数据、插画资源、核心音频及学习进度全部本地存储。
5. **柔和绘本视觉风格**
   - 采用护眼暖色系马卡龙/粉彩绘本风（Soft Storybook Illustration），大圆角卡片与无锐角交互控件。
   - 主体插画采用高分辨矢量绘制（`CustomPainter` / 矢量 SVG），确保在手机小屏与 iPad Retina 大屏下均保持锐利不失真。
6. **锁定横屏（Landscape）**
   - Android、iOS、iPadOS 三端统一锁定横屏方向，提供宽画幅绘本构图与适合双手/双人共玩的稳定交互空间。
7. **全英文家长门（Parent Gate）**
   - 角落设置低存在感齿轮按钮，需**长按 3 秒**或答对随机基础算术题（如 `3 + 4 = ?`）才可进入。
   - 家长门内仅使用直观图标与极简英文标签：`Parents`、`Level 1 / Level 2 / Level 3`、`Unlock All`、`Sound`、`Voice`、`Reset Progress`。

---

## 2. 跨年龄三级课程体系与隐式复习

### 2.1 三级进阶体系（Tier 1 – Tier 3）
家长可在 Parent Gate 中随时为孩子指定起始分级（`Tier 1 / 2 / 3`），不同分级在同一座岛屿中动态呈现对应难度的词汇任务、字形提示与语法结构：

| 分级 | 名称与适用阶段 | 认字与交互门槛 | 核心词汇维度 | 隐式语法重点 |
| :--- | :--- | :--- | :--- | :--- |
| **Tier 1** | **Seedlings**<br>（3–5 岁 / 零基础） | 纯听音 + 看图互动，无需识字或拼写 | 颜色、数字 1–5、常见水果、家庭宠物、日常动作 | `a / an`、单复数 `-s`（`1 cat` vs `2 cats`）、`形容词 + 名词`（`red apple`）、简单祈使句（`Jump!`） |
| **Tier 2** | **Sprouts**<br>（6–8 岁 / 小学低年级） | 整词认读、自然拼读缺字母补全、3–5 词造句 | 食物扩展、房间家具、衣物、方位状态、常用动词 | `am / is / are`、`This is / These are`、介词（`in / on / under`）、`I want / I like / I have` |
| **Tier 3** | **Explorers**<br>（8–12 岁 / 小学中高年级） | 完整拼写、句型构建、时态与比较级辨析 | 扩展名词与动作短语、形容词比较、时间状态表达 | 现在进行时（`is sleeping / are eating`）、一般过去时（`ate / went / played`）、疑问句（`Where is...?`）、比较级（`bigger / faster`） |

### 2.2 Phase 1 MVP 课程内容规划（数据驱动 JSON）
首版（MVP）包含 **2 座完整主题岛屿**，共覆盖 **60 个高频核心词** 与 **6 组以上核心语法模板**，全部以结构化 JSON 存放在 `assets/curriculum/` 中，后续扩充岛屿或词库无需改动游戏引擎代码：

1. **Island 1 — Fruit Meadow（水果草地）**（约 30 词）
   - 词汇类别：水果（`apple`, `banana`, `orange`, `pear`, `grape`, `peach`, `watermelon`, `strawberry` 等）、颜色（`red`, `yellow`, `green`, `purple`, `orange`）、大小与数字（`big`, `small`, `one`–`five`）、基础动词（`eat`, `wash`, `cut`, `pick`, `want`）。
   - 分级语法映射：
     - Tier 1：`an apple`, `two red apples`, `big banana`
     - Tier 2：`I want a yellow banana.`, `These are three grapes.`
     - Tier 3：`The watermelon is bigger than the apple.`, `She ate two pears.`
2. **Island 2 — Cozy Home（温馨小屋）**（约 30 词）
   - 词汇类别：宠物（`cat`, `dog`, `frog`, `rabbit`, `bird`, `elephant` 等）、家具与物品（`bed`, `chair`, `box`, `table`, `sofa`, `cup`, `hat`, `lamp`）、日常动词（`sleep`, `jump`, `sit`, `run`, `hide`, `play`）、方位介词（`in`, `on`, `under`）。
   - 分级语法映射：
     - Tier 1：`a cat`, `two dogs`, `The cat sleeps.`
     - Tier 2：`The cat is under the bed.`, `The frog is on the box.`
     - Tier 3：`Where is the rabbit?`, `The dog is jumping on the sofa.`, `The bird played in the room.`

### 2.3 隐形艾宾浩斯复习机制（Leitner Box 算法）
- 后台为每个 `wordId` 与 `grammarPatternId` 维护一套 **Leitner 掌握状态**并本地持久化：
  - `box`: `0 (New)` → `1 (Learning)` → `2 (Familiar)` → `3 (Mastered)`
  - `nextReviewAt`: 基于当前箱子等级计算的下次复习时间戳（例如 Box 0 立即复习、Box 1 间隔 12 小时、Box 2 间隔 2 天、Box 3 间隔 7 天）。
  - `correctCount` / `attemptCount`: 用于计算熟练度与贴纸点亮。
- **游戏化复习呈现**：不存在传统“错题本”或“复习打卡列表”。到期需复习的词会自动提高权重，化身为：
  - **Feed the Monster** 中怪兽今天最想点的菜；
  - **Word Train** 中优先出现的主语或介词车厢；
  - **Treehouse** 中宠物气泡提示想要的互动道具。

---

## 3. 核心玩法循环与双线解锁系统

### 3.1 世界枢纽：`HomeMap`（全景岛屿地图）
- 进入应用直接呈现横屏全景绘本海岛地图（支持左右轻滑探索）：
  - **Island 1: Fruit Meadow**（默认已解锁）
  - **Island 2: Cozy Home**（达到星数里程碑或通过家长门解锁）
  - **My Treehouse（我的树屋）**：随时可进出的养成互动空间
  - **Word Sticker Book（单词贴纸册）**：展示已收集与待解锁贴纸的全语音图鉴
- 左上/右上角常驻极简入口：当前等级徽章（仅显示小苗/树芽/罗盘图标 + Tier 数字）、累计 **Stars ⭐** 计数器、以及角落 **Parent Gate** 长按入口。

### 3.2 Phase 1 MVP 三大核心迷你游戏
每座岛屿包含 **3 个小游戏关卡节点**，每次游玩固定 **5 道题（约 1–2 分钟/局）**，选题由 `LeitnerScheduler` 与当前 `DifficultyTier` 自动驱动：

#### 玩法一：Feed the Monster（喂食小怪兽 — 听词辨图、数量与形容词语法）
- **核心机制**：可爱的小怪兽张嘴发出语音点餐，气泡同时展示符合当前 Tier 的视觉线索。
  - **Tier 1**：语音 *"Apple!"* 或 *"Two apples!"*（气泡配水果轮廓/数量点提示），孩子从漂浮盘/传送带拖拽对应数量的苹果进怪兽嘴里。
  - **Tier 2**：语音 *"Give me a red apple!"* 或 *"Two small pears!"*（考察颜色/大小修饰名词）。
  - **Tier 3**：语音 *"Give me the bigger watermelon!"* 或 *"He ate three green grapes!"*（考察比较级与完整短句理解）。
- **反馈机制**：喂对后怪兽开心跳跃并吐出星星 ⭐；喂错时怪兽做出搞笑“吐泡泡/打嗝”动画，笑着说出被喂物品名称并重新强调需求（如 *"Oops! That's a banana! I want a red apple!"*）。

#### 玩法二：Word Train（造句小火车 — 分色磁吸语法积木）
- **核心机制**：小火车需要拼接车厢才能开过木桥，不同语法成分使用固定颜色与磁吸接口形状区分：
  - 🔵 **蓝色车头（Subject / 主语）**：如 `The cat` / `The cats` / `The elephant` / `She`
  - 🟠 **橙色车厢（Verb / Copula / 谓语）**：如 `is` / `are` / `eats` / `is sleeping` / `ate`
  - 🟢 **绿色车尾（Object / Preposition + Place / 宾语或地点）**：如 `a fish` / `on the bed` / `in the cup`
- **即时磁吸校验与所拼即所演**：
  - 当主谓不一致或语法冲突时（如 `The cats` + `is`），两节车厢会像同极磁铁一样轻轻弹开并伴随趣味弹簧音，同时正确车厢（如 `are`）柔和发光引导。
  - 拼合成功后，火车鸣笛驶过舞台中央，**车厢上的角色与道具立即在画布上把这句话演出来**并播放完整英文朗读。
- **彩蛋模式 — Silly Mode（搞怪自由造句）**：
  - 当某座岛的核心语法达到掌握门槛（或在家长门开启全部解锁）后，火车站亮起“小丑帽”开关。开启后允许跨岛自由乱搭合法但荒诞的句子，例如 *"The elephant is sleeping in the cup!"*——屏幕中的大象会努力往小茶杯里挤，孩子在爆笑中巩固句型语序。

#### 玩法三：Phonics Bubble Pop（泡泡捕词与自然拼读 — 听音、拼读与拼写）
- 根据当前 `DifficultyTier` 自动切换同一套题库下的三层挑战：
  - **Tier 1（听音戳泡泡）**：语音播放 *"Cat!"*，空中飘起 3–4 个绘本图片泡泡，戳破小猫泡泡弹出彩色星花。
  - **Tier 2（自然拼读缺字母补全）**：画面展示动物图片与缺字母单词卡（如 `c _ t`），点击泡泡字母 `a` 填入后，依次按音素拼读 `"/k/ - /æ/ - /t/ → cat!"`。
  - **Tier 3（完整拼写组装）**：听音并看图，依次点击或拖入打乱的字母泡泡完成完整拼写（如 `b - a - n - a - n - a`），每个字母点击瞬间播报对应自然拼读音素。

### 3.3 养成与收集闭环：树屋 & 贴纸册
1. **My Treehouse（可互动树屋）**
   - 孩子使用玩游戏赚取的 **Stars ⭐**（全程免费消耗/解锁，不涉及任何货币购买）在树屋宝箱或鸟巢处抽取/解锁**宠物蛋**（如 `Pip the Fox`、`Bobo the Dino`、`Lulu the Owl`）与**树屋家具/装扮**（如 `Blue Bed`、`Rocket Chair`、`Star Lamp`、`Party Hat`）。
   - 支持自由拖拽摆放家具与宠物：
     - 点击任意家具 → 播放完整句子（如 *"It's a blue bed!"*）。
     - 把宠物拖到家具上/旁/下方 → 根据空间位置动态触发完整方位句子（如 *"The cat is on the blue bed!"* / *"The cat is under the chair!"*）。
2. **Word Sticker Book（单词贴纸册）**
   - 按岛屿分类展示全部单词，未掌握时显示为“剪影 + 小锁头”。
   - 在任意小游戏中将对应单词推进到 `Learning / Mastered` 后，贴纸册出现闪烁提示，点开即触发翻转点亮动效；点亮后的贴纸随时可点击播放高清插画弹跳动画与标准读音。

### 3.4 双线解锁机制总表

| 解锁对象 | 孩子正常游玩解锁条件（100% 免费） | 家长门控制（Parent Gate） |
| :--- | :--- | :--- |
| **Word Stickers（单词贴纸）** | 任意玩法中答对并推动单词达到学习阈值即点亮 | 可在 `Reset Progress` 中重置 |
| **Island 2（Cozy Home）** | 在 Island 1 累计获得 **12 Stars ⭐**（约 3 局）自动触发热气球解锁动画 | 开启 `Unlock All` 开关后立即解锁 |
| **Word Train — Silly Mode** | 在当前岛屿完成至少 1 轮 Word Train 且核心句型达标后解锁 | 开启 `Unlock All` 开关后立即解锁 |
| **Treehouse Pets & Furniture** | 每次通关获得 Stars ⭐，在树屋神秘礼盒/宠物窝按里程碑逐个解锁 | 开启 `Unlock All` 开关后全部解锁 |
| **Tier 1 / 2 / 3 难度分级** | 跟随熟练度提示进阶（不强制锁死） | 家长可在门内直接手动切换 `Level 1 / 2 / 3` |

### 3.5 Phase 2 扩展规划（明确排除在 Phase 1 MVP 之外）
以下玩法与内容作为 Phase 2 迭代方向，在架构上预留数据接口，但不纳入首版 MVP 开发范围：
- **Mini-Game 4：Hide & Seek Room**（绘本捉迷藏：听介词指令在房间内寻物或摆物）。
- **Mini-Game 5：Story Sticker Theater**（3 格互动英文小绘本 Boss 关）。
- **后续主题岛屿**：*Animal Park（动物园）*、*Sunny Beach（阳光海滩）*、*Space Camp（太空营地）*。

---

## 4. Flutter 三端架构与打包方案（Android / iOS / iPadOS）

### 4.1 工程目录与模块化边界
采用清晰的分层模块化结构，所有状态使用轻量稳定的 `provider` + `ChangeNotifier` 管理（避免引入复杂代码生成器的构建脆弱性）：

```text
lib/
├── main.dart                         # 应用入口、锁定横屏、依赖注入与零中文主题配置
├── core/
│   ├── theme/storybook_theme.dart    # 绘本色彩板、圆角、大号儿童易读字体规范
│   ├── layout/safe_play_stage.dart   # 三端响应式断点 (compact/medium/expanded) 与 SafeArea 容器
│   ├── audio/voice_engine.dart       # 离线优先双层语音引擎 (预录音频 + 词块拼接 + TTS 兜底)
│   ├── audio/sfx_engine.dart         # 轻快音效引擎 (气泡破裂、磁吸弹开、星星收集)
│   └── storage/progress_store.dart   # 版本化 JSON 本地持久化 (shared_preferences)
├── curriculum/
│   ├── models/                       # WordItem, GrammarPattern, SentenceTemplate, IslandConfig, DifficultyTier
│   ├── curriculum_repository.dart    # 从 assets/curriculum/*.json 加载与校验课程数据
│   ├── leitner_scheduler.dart        # 隐形艾宾浩斯复习调度与选题权重计算
│   └── word_train_validator.dart     # 主谓一致/单复数/介词搭配及 Silly Mode 校验器
├── state/
│   ├── game_session_controller.dart  # 单局 5 题状态、星数结算、引导计时
│   ├── progress_controller.dart      # 全局 Stars、Leitner 掌握度、解锁状态、Tier 设置
│   └── treehouse_controller.dart     # 树屋物品坐标、孵化进度与宠物互动状态
├── features/
│   ├── home_map/                     # 全景岛屿地图与岛屿解锁动画
│   ├── games/
│   │   ├── feed_monster/             # 喂食小怪兽
│   │   ├── word_train/               # 造句小火车与 Silly Mode 演练舞台
│   │   └── bubble_pop/               # 泡泡捕词 / 自然拼读 / 拼写
│   ├── treehouse/                    # 可交互树屋养成空间
│   ├── sticker_book/                 # 全语音单词贴纸收集册
│   └── parent_gate/                  # 长按/算术验证门及分级、全解锁控制面板
└── shared/
    └── widgets/                      # AnimatedHandHint, StorybookButton, StarBurstOverlay, 矢量绘本图形组件
```

### 4.2 三端横屏响应式适配（“延展背景 + 安全交互区”架构）
手机（如 `19.5:9` 的 iPhone / Android）与 iPad（`4:3`）横屏纵横比差异极大，本项目采用双层视口架构消除黑边与元素裁切：

1. **系统级横屏锁定**
   - `main.dart`：`SystemChrome.setPreferredOrientations([DeviceOrientation.landscapeLeft, DeviceOrientation.landscapeRight])` + 沉浸式全屏状态栏策略。
   - Android (`android/app/src/main/AndroidManifest.xml`)：`android:screenOrientation="sensorLandscape"`。
   - iOS & iPadOS (`ios/Runner/Info.plist`)：`UISupportedInterfaceOrientations` 与 `UISupportedInterfaceOrientations~ipad` 均仅保留 `UIInterfaceOrientationLandscapeLeft` 和 `UIInterfaceOrientationLandscapeRight`，并设置 `UIRequiresFullScreen = true`（确保 iPad 保持全屏横屏游戏体验，不被分屏压缩）。
2. **延展背景层（Bleeding Scenic Backdrop）**
   - 天空、云朵、草地、海浪、远山等绘本背景采用 `BoxFit.cover` 全屏铺满：手机横向视野更宽广，iPad 上下天空与草地层次更舒展，**绝不出现黑边或拉伸变形**。
3. **安全交互区（`SafePlayStage` + 3 档断点）**
   - 使用 `SafeArea` 自动避开 iPhone 灵动岛/刘海及底部 Home Indicator 区域，再通过 `LayoutBuilder` 划分三档设备类型（基于 `shortestSide` 与可用宽度）：
     - **`DeviceClass.compact`（手机，`shortestSide < 600dp`）**：交互按钮与拖拽热区不小于 `56x56dp`，同时展示选项控制在 3–4 张以防拥挤。
     - **`DeviceClass.medium`（折叠屏 / 小尺寸平板，`600dp <= shortestSide < 840dp`）**：画布表演区与词卡区按黄金比例舒展排列。
     - **`DeviceClass.expanded`（iPad / 大屏平板，`shortestSide >= 840dp`）**：拖拽卡片热区放大至 `72x72dp` 以上，居中收束最大交互跨度避免儿童手臂过度伸展；支持**多点触控**（家长可在 iPad 上陪孩子一起拖拽）并原生兼容手指与 Apple Pencil 拖拽。

### 4.3 离线优先双层英语语音管线
1. **第一层：内置高清语音包（`assets/audio/en/*.m4a`）**
   - 所有核心单词、自然拼读音素（`/æ/`, `/k/` 等）与常用句子块（如 `the_cat.m4a`、`is_sleeping.m4a`、`in_the_cup.m4a`）以压缩 `.m4a` 格式随包打包，确保飞行模式或无网络时零延迟、高质量发声。
   - `VoiceEngine.speakSequence(List<String> keys)` 支持平滑串联播放句子词块。
   - 工程内附带可复现音频生成脚本 `tool/generate_audio.sh`（macOS 下基于系统高质量英语语音 `say` + `afconvert` 批量生成占位母语音频，后续可无缝替换为真人儿童配音录音文件而无需改任何代码）。
2. **第二层：本地 TTS 无缝兜底（`flutter_tts`）**
   - 当遇到 **Silly Mode** 极长动态组合句或尚未预录的扩展词句时，自动无缝回退至系统本地 `en-US` 语音引擎（`flutter_tts`），保证永远不“哑巴”。
3. **播放队列互斥保护**
   - 同一时间仅允许一条主语音播报（新语音自动打断旧语音），避免儿童快速连点导致多个单词叠音混乱。

### 4.4 本地数据模型与版本化持久化
`ProgressStore` 将玩家状态以版本化 JSON（`schemaVersion: 1`）写入 `shared_preferences`：
- `selectedTier`: `1 | 2 | 3`
- `totalStars`: 整数
- `parentUnlockAll`: 布尔值（家长门总解锁开关）
- `sillyModeEnabled`: 布尔值
- `soundEnabled` / `voiceEnabled`: 音频开关
- `wordMastery`: `Map<String, MasteryRecord>`（`box`, `correctCount`, `attemptCount`, `nextReviewAt`）
- `unlockedStickers` / `unlockedPets` / `unlockedFurniture`: 已解锁 ID 集合
- `treehouseLayout`: 已摆放宠物与家具的归一化坐标（`0.0–1.0`，保证同一份树屋布局在手机与 iPad 间切换时不漂移出屏幕）。

### 4.5 三端构建产物与自动化 CI 方案
- **Android 安装包**：
  - 最小支持系统：`minSdkVersion 23`（Android 6.0+），目标版本 `targetSdkVersion 35`。
  - 测试直装包：`flutter build apk --release`（支持 `--split-per-abi` 或通用 APK）。
  - 商店发布包：`flutter build appbundle --release`（`.aab`）。
- **iOS & iPadOS 通用安装包（Universal IPA）**：
  - Xcode 构建配置 `TARGETED_DEVICE_FAMILY = "1,2"`，一次编译产出同时原生适配 iPhone 与 iPad 的安装包。
  - 构建命令：`flutter build ipa --release`（可配合 TestFlight / Ad-Hoc 签名安装至真实 iPhone 与 iPad 测试）。
- **自动化云端打包（GitHub Actions）**：
  - 配置 `.github/workflows/build.yml`：Ubuntu Runner 构建 Android APK/AAB；macOS Runner 构建 iOS/iPadOS 无签名测试包或配合证书导出签名的 IPA，确保无本地 Xcode 环境时也能稳定产出三端产物。

---

## 5. 错误处理与自动化验证策略

### 5.1 容错与边界处理
- **音频缺失或 TTS 不可用**：`VoiceEngine` 捕获资源缺失与平台异常，降级为安静态并维持屏幕气泡/动作动画正常推进，绝不阻塞游戏流程或导致闪退。
- **本地存档损坏或版本迁移**：`ProgressStore` 反序列化失败时记录日志并安全重置为 `schemaVersion: 1` 的初始存档，防止启动卡死。
- **拖拽边界越界**：所有可拖拽词块、食物与树屋家具坐标均钳位在 `SafePlayStage` 归一化安全矩形内，防止拖出屏幕外无法找回。

### 5.2 自动化验证清单
1. **单元测试（Unit Tests）**：
   - `LeitnerScheduler`：验证答对升级箱子、答错退回 Box 1、到期词条优先级排序。
   - `WordTrainValidator`：验证 `is/are` 主谓一致、`a/an` 冠词搭配、介词逻辑及 `Silly Mode` 开关行为。
   - 解锁逻辑：验证 Stars 里程碑解锁 Island 2、贴纸点亮阈值、家长门 `Unlock All` 覆盖与进度重置。
   - **Zero-Chinese Guard Test（零中文守卫测试）**：扫描 `assets/curriculum/*.json` 与 `lib/` 下所有暴露给 UI 的字符串常量，断言完全匹配不到任何汉字字符（`[\u4e00-\u9fff]`）。
2. **三端视口 Widget 测试（Multi-Device Viewport Tests）**：
   - 在测试中显式模拟三种横屏尺寸并断言**零 `RenderFlex overflow` 报错**且关键交互组件处于安全区以内：
     - **Android 手机横屏**：`844 x 390`
     - **iPhone 刘海/灵动岛横屏**：`852 x 393`（附加左右及底部 `MediaQuery` 安全区边距）
     - **iPad 4:3 横屏**：`1024 x 768`
3. **三端工程构建校验**：
   - 运行 `flutter test`、`flutter analyze`（零警告/零错误）以及对应的 Android / iOS 工程编译检查。
