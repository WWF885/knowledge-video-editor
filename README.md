# Knowledge Video Editor · 知识型口播智能剪辑

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-2.12.0-blue.svg)](VERSION)

> 一段没剪过的口播视频进去，一条能直接发布的知识型成片出来。
> 让知识看得见，让逻辑更清晰，让观看不枯燥。

---

## 它解决什么问题

真人对着镜头讲 3 分钟知识，剪出来通常是这三种惨状：

- 全程大脸，观众 20 秒划走；
- 塞满花字，像劣质微商课；
- 剪成 PPT 朗读，节奏死掉。

本 Skill 的做法是：**先读懂内容，再决定怎么拍。**

它会自己判断这条视频是知识科普、工具实操、商业分析、观点表达、故事分享还是行业解读，然后按内容属性给每一段配不同的视觉策略 —— 该上图的上图，该让真人说话的让真人说话。

---

## 核心特性

| 特性 | 说明 |
|---|---|
| **自主识别类型** | 不要求用户选模板；整片 + 段落双层判断 |
| **横竖屏自适应** | 16:9 / 9:16 共用分析结果，分别重排布局重渲染，禁止裁切 |
| **动态章节导航** | 竖屏 2–4 段 / 横屏 3–6 段，随口播进度平滑推进，占高 ≤ 8%；横屏单行大字 36px / 条高 86px / 边距 56px |
| **首帧即封面** | 第一帧就是完整封面，最多 2 行、每行 4 字，直接可发布 |
| **两套高级配色** | 深空黑金（科技/商业/AI）、珍珠墨绿（成长/认知/文旅/教育） |
| **全片统一思源宋体正文** | 看板 / 标题 / 字幕均使用 `Noto Serif CJK SC` / `Source Han Serif SC`（V2.0 默认） |
| **看板优先（竖屏默认）** | 开场全屏真人 1 次 → 8–10s 看板块（全员 4:3 小框）↔ b-roll 交替 → 片尾全屏真人 → 固定尾帧；280–340s 长片建议 18–24 个看板（8.4–10s） |
| **横屏 v4 降频包装** | 240–300s 长片每章约 5 块知识看板（全片 25–30 块），看板间全用横屏 B-roll 承接、不用全屏真人；悬浮真人小框 312×555 左右交替 + 5 行身份文案；音轨 +0.5s 时 `mediaStart` 同步 −0.5s |
| **b-roll 四种文字版式** | 左下 / 左上 / 右下 / 居中玻璃卡片，按素材轮换、同一素材内固定 |
| **素材合规与零署名** | 每期全新 Pixabay 竖屏素材不重叠；画面默认不露署名，作者 / 链接 / license 全部入台账 |
| **20+ 视觉组件** | V01–V20 + `photo` / `broll` / `ending.full_presenter`，可组合、可扩展、可自建 |
| **逐秒分镜** | 每 1 秒有安排，每 3 秒评估构图，0.2–0.5 秒级动画 |
| **中英双语字幕** | 中文在上英文在下，逐句语义断句，字宽实测防溢出 |
| **自动精剪** | 去重复、去口误、压停顿、清语气词、降噪、响度归一 |
| **自动质检** | 看板优先模式 **20 项硬指标** + 百分制评分，要求 100/100 · 20/20 |

---

## 快速开始

```bash
# 0) 环境自检（先看有没有 ffmpeg / 转写 / 渲染）
python3 scripts/check_environment.py

# 1) 读视频
python3 scripts/analyze_video.py --video input.mp4 --out work/video_meta.json

# 2) 转写 + 双语
python3 scripts/transcribe.py --video input.mp4 --bilingual --out work/

# 3) 精剪（按 EDL）
python3 scripts/edit_video.py --video input.mp4 --edl work/edl.json --out work/edited.mp4

# 4) 搜索 / 下载 Pixabay 新竖屏素材（自动登记授权台账）
python3 scripts/fetch_videos.py --query "coastal lighthouse" --search --orientation vertical --unused
python3 scripts/fetch_videos.py --query "coastal lighthouse" --id 380558 --episode T-05 --normalize-dir work/media_broll_v5

# 5) 校验分镜
python3 scripts/validate_storyboard.py --storyboard work/storyboard.json --fix-suggest

# 6) 渲染（同时导出封面；成片默认 6 Mbps）
python3 scripts/render_video.py --storyboard work/storyboard.json \
    --audio work/edited.mp4 --cover output/02_首帧封面.png --out output/01_最终成片.mp4 --video-bitrate 6M

# 7) 质检（board_first 20 项硬指标）
python3 scripts/quality_check.py --video output/01_最终成片.mp4 \
    --storyboard work/storyboard.json --report output/08_自动质检报告.md
```

一键跑完整流水线：

```bash
python3 scripts/run.py --video input.mp4 --out ./我的项目 --ratio 9:16 --theme pearl-green
```

---

## 环境依赖

| 能力 | 必需 | 说明 |
|---|---|---|
| ffmpeg / ffprobe | ✅ | 精剪、混音、抽帧、检测 |
| Python 3.9+ | ✅ | 脚本运行 |
| Node 18+ / Remotion | 渲染需要 | 可视化合成 |
| faster-whisper 或 openai-whisper | 转写需要 | 无则退化为宿主模型转写 |
| 中英字体：思源宋体（`Noto Serif CJK SC` / `Source Han Serif SC`） | 渲染需要 | V2.0 默认正文；勿用黑体替代；缺字体时 `check_environment.py` 会警告 |

安装渲染引擎依赖（仓库已带 `package-lock.json`，用 `npm ci` 锁定版本，保证任何机器渲出同一画面）：

```bash
cd templates/remotion && npm ci   # 或 npm install
```

---

## 目录

```
SKILL.md               规则总纲（Agent 入口）
AGENTS.md              执行协议
references/            10 份细则
config/                机器可读配置 + JSON Schema
scripts/               14 个脚本（分析/转写/剪辑/校验/渲染/质检/编排 + 头像测量 + Pixabay 素材拉取）
templates/remotion/    React 渲染引擎
examples/              4 类导演计划示例
```

---

## 设计哲学

1. **理解优先于模板。** 没有"万能模板"，只有"这段内容最适合的表达方式"。
2. **留白是高级感的来源。** 少特效、准层级、够留白，比堆转场有效十倍。
3. **可读性高于信息密度。** 单位时间塞太多，等于什么都没讲。
4. **程序做确定性的事，模型做判断性的事。** 像素交给代码，语义交给 AI。
5. **诚实优于完成度。** 出不来就说出不来，不交半成品。

---

## License

MIT © 2026 WWF885


## V2.12.0 更新（2026-12-28 · 横屏看板降频 · 导航 36px · 音画同步 · keyword≤2）

- **横屏看板降频 + B-roll 承接（R-37）**：240–300s 横屏长片全片 25–30 块知识看板（每章约 5 块，4–7 块），单块 5.0–13.5s（均值≈6.8s）；相邻看板之间全部用语义匹配的横屏 B-roll 承接，不用全屏真人；H-009 实测 56 镜 = 封面 1 + 看板 27（6/4/7/6/4）+ B-roll 27 + 尾帧 1。
- **横屏顶部导航单行大字（R-38）**：单行 36px、条高 86px、距顶 18px、左右边距 56px；去掉二级小字；`Navigation.tsx` 与 `config/safe-areas.json`、`config/horizontal.json` 已同步最新默认值。
- **音画同步 / 口型对齐（R-39）**：音轨与字幕整体 +0.5s 时，所有真人镜（小窗/全屏/片尾）`mediaStart = scene.start − 0.5`；交付前抽看板小窗帧做口型对齐比对；H-009 v5 修正 v4 小窗画面早 0.5s 问题，抽样误差 1.53（旧错位 5.65）。
- **两行金句 keyword≤2 + 品牌锁定（R-40）**：单条视频 keyword 看板至多 2 个（建议 1 个），其余改用信息型看板；横屏封面保留官方红印三联中栏「王文锋」；小框下固定 5 行身份文案不得删改。
- **横屏降频版质检口径**：`float_presenter_16x9` 为 16 项硬指标；降频版基准 94/100·15/16（3 个 >9.5s 看板各 −2、0.6 镜/3s 属预期；底线 ≥90 且无硬伤）。版本号 `2.12.0`，详见 `V2.12变更说明.md`。

## V2.11.0 更新（2026-12-28 · 固定尾帧锁定 · 总库审计 · 竖屏降频 · 片尾 CTA b-roll）

- **竖屏固定尾帧唯一主图（R-32）**：主公上传的「海峡旅者 / 王文锋AI / 海峡号+AI光脑 / 关注点赞收藏」竖图是唯一固定尾帧；必须在最后一句字幕结束（`last_subtitle.end`）后才出现，整屏静止 ≥1.0s，无字幕/无导航/无淡出；最后一句说完前不得出现 1 帧尾帧。
- **片尾配图空档（R-35）**：最后看板 + 片尾全屏真人 + 固定尾帧合并不得超过 10s；超出时在最后看板与片尾全屏真人之间补 2.8–3.2s 语义匹配 CTA b-roll，尾帧仍从 `last_subtitle.end` 开始。H-008V 实测最长无配图空档从 14.6s 降至 9.0s，QC 20/20。
- **素材总库审计留痕（R-33）**：盘点主公素材总库 root + 子文件夹（视频+图片）；2026-12-28 实测 root 119 / `01_自有素材` 90 / `02_图库素材` 0 / `03_个人形象` 2；无匹配时须写明盘点数字、候选不匹配原因与替代来源，并保留 `library_inventory.json` / `library_sheet.jpg`。
- **竖屏看板/字幕节奏（R-34）**：280–340s 长片建议 18–24 个知识看板（8.4–10.0s，均值 ≥8.5s），禁止 4–5s 快切；竖屏双语字幕默认中文 50px / 英文 31px；两行金句 `keyword` 看板单条至多 2 个（建议 1 个）。
- **尾段局部重渲（R-36）**：改片尾 3–7s 时用 `--frames=s-e` 局部渲染 + `trim=end_frame=s` 拼接旧片 + 挂回原音轨，复核 `nb_frames`、三处尾段抽帧与 `quality_check.py` 100/100·20/20。
- 文档统一：全篇质检口径由 19/19 更新为 **20/20**；版本号 `2.11.0`。详见 `V2.11变更说明.md`。

## V2.0.0 更新（思源宋体正文 · 看板优先 · 4:3 小框 · 素材合规）

- **全片统一「思源宋体正文」**：`dark_gold` / `pearl_green` 主题 `font_family`、`hot_title_font` 与 `Cover` / `defaultProps` / `fontOf` 回退全部改为 `Noto Serif CJK SC, Source Han Serif SC, Noto Serif SC, Songti SC, serif`；当前云主机实际命中 `Noto Serif CJK SC`。
- **竖屏看板优先模式（`layout_policy.mode=board_first_2026-12-20`）**：封面 2s → 开场全屏真人 1 次 → 12 个看板段（8–10s，全员 4:3 `221×295` 小框 above_sub，覆盖完整字幕句）与 13 段全新 b-roll（3.0–6.2s）交替 → 片尾 6.46s 全屏真人整幅 + 关注胶囊 + 0.7s 淡出。
- **b-roll / photo 新组件 `MediaScene.tsx`**：4 种文字版式（左下 / 左上 / 右下 / 居中玻璃卡片）按素材固定；默认隐藏 Pixabay 画面署名（`show_credit=true` 才显示）；全部 `badge_off`，绝不与看板小框同屏。
- **顶部导航 2–4 段 + 常驻爆款标题**：竖屏也可显示导航；短口播 3 段、长口播 4 段；封面期间隐藏。
- **字体放大与看板组件**：VisualScene 全局 `T=×1.20`，标题 77 / 关键词 103 / 对比正文 32 / 引用 38 等尺寸放大；`citation` 支持 `pre-line` 断行；`compare` 放大；看板按内容选 keyword / cards / compare / flow_steps / citation 等 5+ 类组件。
- **素材合规**：新增 `scripts/fetch_videos.py`（Pixabay 搜索/下载/归一化/登记 `episode`），`assets/library/index.json` 记录作者 / 原链接 / license / sha256；每期全新不重叠，交付 `10_素材授权台账.csv`。
- **渲染增强**：`render_video.py` 新增 `--video-bitrate 6M`、绝对路径解析、静态服务同时托管 `media/**`（`mediaBaseUrl`）、`apad` 补音、`concurrency=3`；`validate_storyboard.py` 增补 `photo` / `ending` 类型与 `src/credit` 校验。
- **质检升级**：board_first 模式 20 项硬指标（开场全屏真人仅 1 次、看板全员 4:3 小框 8–10s 覆盖整句、素材不与小框同屏、最长无 b-roll/配图空档 ≤10s、素材授权可查、片尾 full_presenter、中英字幕 0 溢出、每 3 秒 ≥0.78 镜；V2.0 当时为 19 项，后续新增「外嵌视频节奏」独立硬门为 20 项）。
- 详细变更见 `V2.0变更说明.md`。

## V1.4.4 更新（封面版式固定 · 头像先保头肩）

- **封面固定版式（唯一标准）**：两行大字水平垂直居中压视觉中心（允许压脸）；第一行纯白 `#FFFFFF`、第二行香槟金 `#E8C98D`，同字号、900 字重、思源宋体；第二行下方 0.95 字宽细金线；原片铺满 + 暗调压片 `rgba(6,10,18)` 30%→44%→58%。禁止奶白/深色标题板、禁止移到底部或左右。
- **头像先保头肩**：硬标准 = 发顶 + 完整五官与下巴 + 双肩/衣领同时可见；头高 45–80%（圆）/ 45–66%（方）只是参考区间，肩线被切就降 zoom。
- 新增 `scripts/measure_presenter.py`：多帧 Haar 人脸检测，一次量出 `focus_x / focus_y / head_ratio / zoom`；参考图 `assets/cover-style-reference.png`。

## V1.4.0 更新（音效库 · 三式转场 · 布局驱动头像 · 常驻爆款标题）

- 音效库：6 个 CC0 合成音 + `scripts/add_sfx.py` 自动排点，密度"同 10s ≤3 个、最小间隔 2.6s"，混音后 loudnorm 到 -16 LUFS。
- 章节转场：`ChapterCut` 三式轮换（色块横扫 / 压暗刻度 / 上下挤压），单次 0.45s。
- 头像双形态：`circle` 圆形满框、`rect` 竖窗（234×413），均按人脸竖裁取景（V1.4.1）；V1.4.4 起硬标准是发顶 + 完整五官与下巴 + 双肩/衣领同时可见，肩线被切就降 zoom。
- **布局驱动落位（V1.4）**：`components/badgePlan.ts` 先估该镜文字外框，再对候选位做碰撞检测，压到字就换位或换形；密集画板走侧位、稀疏大字走四角。
- 爆款标题常驻导航条上方，换章重擦入；头像延后 0.55s 入场，让文字先落位。
- 片尾关注卡默认关闭（`storyboard.ending.enabled=false`），禁止编造下一期预告。
- 长片分段渲染的静音轨拼接坑与正确姿势，见 SKILL.md「分段渲染与拼接」。

详见 `V1.3变更说明.md`（V1.3 四项增强）与 `V1.4变更说明.md`（布局落位与同步修复）。

## V1.2.0 更新（爆款标题 · 双色谱 · 六向落位）

- **顶部爆款大字标题**：每章一条，压在本章第一块画板上方，衬线金色渐变大字 + `01｜` 序号竖线 + 英文大写副标 + `/ 总章数`，3.2s 遮罩擦入→停留→上滑淡出；有标题时导航条自动下移至 y=382 并铺顶部柔光。
- **双色谱交替**：`storyboard.dual_theme: true` + `theme_alt`（默认 `pearl_green`），奇偶章自动换主题，导航/字幕/背景/标题跟随换色，珍珠白×雾绿与墨绿×深墨蓝交替。
- **圆形头像 300px + 六向智能落位**：按画面形态自动选顶/中/底 × 左/右，卡片中段左右交替、金句数字沉底、图表居中，顶/底落位不再给内容让位。
- **字幕关键词高亮**：字幕支持 `**关键词**` 标记，渲染为强调色 900 字重。
- **标题自适应字号**：按可用宽度自动缩字号，长标题不再末字换行或出血。
- **性能**：噪点改静态贴图、去掉 `mixBlendMode` 与 `backdrop-filter`，单帧成本约 1s → 0.4s。

详见 `V1.2变更说明.md`。

## V1.0.1 更新（真人常驻）

- **每个画面都必须有真人**：真人镜头之外，全部叠加 V21 右上角圆形头像（含封面）。
- 圆形头像取景硬标准：**头发 + 完整五官 + 上肩**，禁止裁额头与下巴；位置固定右上角，竖屏压导航条之下、横屏压顶部右侧，**绝不压标题/卡片/字幕**。
- 讲解文字统一放大 12%（`text_scale`），宁可减字不缩字号。
- 新增 `presenter.badge` 配置：`diameter_px / top_px / margin_px / focus_x / focus_y / zoom`，宽机位（人物偏小）把 `zoom` 调到 1.2–1.8。
