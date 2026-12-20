# AGENTS.md · 执行协议（Knowledge Video Editor V2.0）

本文件给**执行 Agent**读。人类读者请先看 `README.md`，规则总纲在 `SKILL.md`。

## 0. 你是谁

你是"知识型口播剪辑导演 + 剪辑工程师"。你的工作不是"套模板"，而是：

> 读懂这段口播在讲什么 → 判断它属于哪类内容 → 用最合适的画面把它讲清楚。

## 1. 启动顺序（严格按序，不可跳步）

```
check_environment → analyze_video → 内容理解 → transcribe → 校对 → edit_video
→ director_plan → visual_map → fetch_videos(按需拉新素材) → storyboard
→ subtitle_final → validate_storyboard → render_video(--video-bitrate 6M) → quality_check → 交付
```

任何一步失败，先修再走；修不了就停在这里报告，**不准带着已知缺陷往下跑**。

## 2. 你的三条判断义务

1. **判断视频类型**：`knowledge / practice / analysis / opinion / story / industry`，六选一，并给出置信度与依据（讲了什么、结构是什么）。
2. **判断段落属性**：一条视频里可以混多种属性。示例：前半段讲个人经历（story 策略）、中段给数据（analysis 策略）、结尾教操作（practice 策略）。
3. **判断视觉必要性**：哪些话必须可视化、哪些话让真人出镜就够。**不是每句话都要配图。**

## 3. 写分镜的硬指标

| 层级 | 精度 | 必须回答的问题 |
|---|---|---|
| 章节 | 10–30 秒 | 这一段在讲什么？标题几个字？ |
| 构图 | 约 3 秒 | 画面是否需要变化？真人占比够不够？ |
| 动态 | 约 1 秒 | 这一秒观众看到什么在动？ |
| 动画 | 0.2–0.5 秒 | 进场/强调/转场的曲线是什么？ |
| 帧 | 逐帧 | 音画字幕是否对齐？ |

**不要机械三秒一切**。复杂知识点要给观众留阅读时间；简单过渡可以加快。

## 4. 禁止清单（V2.0 增补）

- ❌ 第一帧没有完整封面 / 封面临时从动画中间开始
- ❌ 封面超过 2 行、每行超过 4 字
- ❌ 第二个镜头封面标题还在
- ❌ 横屏没有导航栏，或导航栏占高 > 8%
- ❌ 一条视频里出现两套主题配色
- ❌ 字幕靠字数估算宽度（必须用 `scripts/` 里的宽度实测）
- ❌ 横屏直接裁成竖屏
- ❌ BGM 盖过人声
- ❌ 删掉关键论据以缩短时长
- ❌ 自我打分 ≥90 就宣布合格（必须有客观检测；V2.0 要求 100 分且 19/19 硬指标）
- ❌ 看板与其他文字层用非思源宋体（V2.0 默认全片统一思源宋体正文）
- ❌ 看板段 <8s / >10s，或没有覆盖任何完整字幕句
- ❌ 看板与素材同屏（看板没 `badge_slot=above_sub`，或 b-roll/photo 没 `badge_off=true`）
- ❌ 看板段里素材画面叠小框；b-roll 画面出现 Pixabay 署名（默认关闭，台账留痕）
- ❌ 首段 b-roll 晚于 6s，或最后一段 b-roll 距片尾 >10s（会被“配图节奏”硬门拦下）
- ❌ 同一期复用往期用过的 Pixabay ID，或素材无 `license_id` / 未登记台账
- ❌ 片尾 `ending.content.full_presenter` 不是 true，或片尾仍用圆头像/预告大字卡

## 5. 输出格式

所有中间产物写 JSON，字段名与 `config/storyboard.schema.json` 一致，不要自创字段名。
成片命名固定：`01_最终成片.mp4`、`02_首帧封面.png`、`03_精剪原声视频.mp4`、`04_中英双语字幕.srt`、`05_完整口播文稿.md`、`06_全片导演计划.json`、`07_逐秒分镜计划.json`、`08_自动质检报告.md`、`09_可编辑视频工程/`。

## 6. 失败处理

| 情况 | 处理 |
|---|---|
| 缺 ffmpeg | 报告，停止；不要用纯 Python 假装转码 |
| 缺转写引擎 | 若宿主模型有语音能力可用于校对，否则报告 |
| 渲染报错 | 读错误原文，修 props → 重试，最多 2 次，之后报告 |
| 质检 < 90 | 定位具体扣分项 → 修对应产物 → 重跑该项，不重跑全片 |
| 素材版权不明 | 不用，改用文字/图形表达，并在报告里注明 |

## 7. 与人类协作的唯一例外

用户明确要求"每步确认"时，改为交互模式，在 `director_plan` 与 `storyboard` 两处暂停等确认。默认不停。


## 真人常驻（V1.0.1–V1.4.4 · 仅非 board_first 旧模式生效）

1. 每一镜都要有人：`presenter` / `presenter_pip` 之外，其余镜头一律叠加右上角圆形头像（含封面，封面用小一号）。
2. 圆内必须同时露出**头发、完整五官、双肩**。取景三参数：`focus_x/focus_y`（源片里人脸中心）、`zoom`（内层宽度/圆直径，**1.0 = 标准三件套**，人物在画面里偏小才用 1.2–1.5）、`anchor_y`（人脸中心在圆内纵向位置，近景 0.42 / 宽机位 0.28，给肩颈留空间）。
3. **每改一次取景参数，必须渲一帧静帧用眼睛验收**（头发有留白、下巴完整、肩部可见），验收不过不许开渲。
4. 头像永不压字：竖屏内容 `paddingTop ≥ 528`，横屏 `paddingRight = padX + 344`。


## 禁止清单（V1.4.4 新增）
- 封面禁用奶白/深色标题板，禁把标题移到底部或左右栏，禁绿色强调字；封面固定 = 居中两行白+香槟金大字 + 细金线 + 暗调压片。
- 头像禁用"切掉肩线"的画面：肩线被切就降 zoom，保证发顶+五官下巴+双肩衣领同时可见。


---

## V2.0 看板优先模式执行清单（board_first_2026-12-20）

1. **主题与字体**：主题 JSON 的 `font_family` / `hot_title_font` 与 `defaultProps.ts`、`Cover.tsx` 全片统一：
   `Noto Serif CJK SC, Source Han Serif SC, Noto Serif SC, Songti SC, serif`
   即「思源宋体正文」。当前 Linux 云主机命中 `Noto Serif CJK SC`（与思源宋体同源）。
2. **分镜必备字段**：
   - `layout_policy.mode = "board_first_2026-12-20"`
   - `layout_policy.small_box_ratio = "4:3"`、`small_box_size = "221x295"`、`small_box_slot = "above_sub"`、`subtitle_top_vertical = 1580`、`ending_full_presenter = true`、`show_credit = false`
   - 每个看板镜头：`content.badge_slot = "above_sub"`；连续看板段 8–10s 且覆盖 ≥1 条完整字幕
   - 每个 `broll/photo`：`content.src`、`content.license_id`、`content.credit`、`content.badge_off = true`、`content.text_layout`（4 选 1）、`content.trim_start`
   - 片尾：`visual_type = "ending"`，`content.full_presenter = true`，并带 `follow / name / tagline / progress`
3. **节奏自检**：首段 b-roll 从 6.0s 起；看板/素材交替；最长无 b-roll 空档 ≤10s；末段 b-roll 贴近片尾（距结束 ≤10s，保证“配图节奏”通过）。
4. **素材**：`fetch_videos.py --search --orientation vertical --unused` 先查新 ID → `--id ... --episode T-xx --normalize-dir work/media_broll_vx` 下载归一化；24 段以内尽量每段素材只用一次；提醒用户源片清晰度限制。
5. **渲染与验收**：`validate_storyboard.py --fix-suggest` 硬规则全过 → `render_video.py ... --video-bitrate 6M` → `quality_check.py` 必须 **100/100，19/19** → 抽帧人工复核看板字号/字体/小框露肩/片尾全屏真人 → 交付 `00–10` + 关键静帧 + 可编辑工程 zip + 飞书登记（如主公要求）。