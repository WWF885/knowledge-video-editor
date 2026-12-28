---
name: knowledge-video-editor
description: 知识型口播智能剪辑（Knowledge Video Editor）V2.12。当用户上传或指定一段未剪辑的真人/数字人口播视频，要求做自动精剪、知识可视化包装、加中英双语字幕、生成封面帧、输出横屏 16:9 或竖屏 9:16 成片时使用。适用于知识科普、工具实操、商业分析、观点表达、故事分享、行业解读六类内容。V2.0 默认「思源宋体正文」、竖屏「看板优先」模式（4:3 真人小框、8–10s 看板块、看板与 b-roll 交替、b-roll 四种文字排版、片尾全屏真人、Pixabay 授权台账与画面零署名）；内置 22+ 视觉组件、两套高级配色、动态导航与常驻爆款标题、三式转场、布局驱动头像、字幕高亮、音效库与自动质检。V2.8 增补横屏 16:9 v3 默认规范（红印三联首帧 0.5s 快切 + 音轨整体 +0.5s + 小框资历文字 26/22px 左对齐 + 尾帧图 1s 收尾）；V2.9 增补竖屏 9:16 固定尾帧图规范（最后一句口播结束后整屏静止展示，时长≥1.0s，无导航 / 字幕 / 淡出）；V2.10 增补 R-31 主公指定素材总库最高优先调用规范（视频+图片、语义匹配、横竖版必须匹配）；V2.11 增补 R-32~R-36 最新规则：竖屏固定尾帧唯一主图且最后一句说完后展示 1.0s、素材总库盘点留痕与无匹配说明、竖屏长片看板降频 18–24 个（8.4–10s）、竖屏字幕中文 50px/英文 31px、两行金句 keyword≤2、片尾看板+全屏真人+尾帧不得产生 >10s 无配图空档（必要时插 3s 语义匹配 CTA b-roll）、自动质检 100/100·20/20；V2.12 增补横屏 16:9 v4 规范（R-37~R-40）：横屏长片看板降频至每章约 5 块、看板间全部用横屏 B-roll 承接不用全屏真人、顶部导航单行 36px/条高 86px/左右边距 56px、音轨整体 +0.5s 时真人小窗 mediaStart 同步 −0.5s 并做口型对齐抽检、两行金句 keyword≤2 且横屏同样适用。也适用于“帮我剪口播视频”“把口播做成知识视频”“视频剪辑自动化”“批量剪辑”“生成封面首帧”等场景。
version: 2.12.0
license: MIT
---

# Knowledge Video Editor · 知识型口播智能剪辑 V2.12

> 让知识看得见，让逻辑更清晰，让观看不枯燥。

本 Skill 把“一段未经剪辑的口播视频”变成“可直接发布的知识型成片”：读懂内容 → 判断类型 → 精剪原声 → 导演策划 → 逻辑可视化 → 素材匹配 → 双语字幕 → 首帧封面 → 质量验收 → 出片交付。

**核心主张：默认全自动，不需要用户逐步确认；但绝不伪造成片。**

---

## 一、先判断：这件事该不该用本 Skill

| 该用 | 不该用 |
|---|---|
| 真人/数字人口播视频（对着镜头讲知识、讲方法、讲观点） | 纯 Vlog、旅行随手拍（无讲解主线） |
| 已有口播 + 需要重新包装成知识视频 | 纯影视剪辑、剧情片、短剧 |
| 需要横屏/竖屏成片、双语字幕、封面首帧 | 只需要转码、裁剪、改分辨率 |
| 批量标准化出片（同一套视觉规范） | 需要保留原样只做字幕压制（用基础字幕流程即可） |

判断依据：**视频里有没有“能被结构化讲解的信息”**。有，就进本 Skill。

---

## 二、开工前的铁律

1. **先看环境，再动手。** 执行 `python3 scripts/check_environment.py --json`，确认 ffmpeg / 转写引擎 / 渲染引擎 / 中文字体是否齐备（V2.0 默认需要思源宋体系：`Noto Serif CJK SC` 或 `Source Han Serif SC`）。缺关键能力就报告实际缺口。
2. **先出计划，再渲染。** 必须先生成导演计划与逐秒分镜，通过 `validate_storyboard.py` 校验后才能进入渲染。
3. **原片不动。** 中间产物落在 `<project>/work/`，成片落在 `<project>/output/`。
4. **先核内容，再做画面。** 转写后必须人工校对同音错字与断句；看板块的时间窗必须跟着字幕语义走，不能先排时间再硬塞文案。
5. **素材必须可授权，且「先库内、后外取」。** 每期选材第一步先跑 `python3 scripts/library_search.py --query "关键词" --kind video --unused-only` 检索本机素材库 `assets/library`（优先用已授权且未在往期成片用过的素材）；库内不够匹配再调用 `fetch_videos.py` / `fetch_images.py` 外取新素材，下载登记后即入库。图库素材必须登记 `assets/library/index.json` 且 `verified=true`；不明来源素材一律不用。

---

## 三、V2.0 默认视觉标准（先记住这 8 条）

| # | 标准 | 适用 |
|---|---|---|
| 1 | **全片统一「思源宋体正文」**：`Noto Serif CJK SC, Source Han Serif SC, Noto Serif SC, Songti SC, serif`；封面/爆款标题同体（900 字重） | 双主题、全片全部文字层 |
| 2 | **竖屏默认 `board_first_2026-12-20`**：封面 → 开场全屏真人 1 次（S002）→ 看板块与 b-roll 交替 → 片尾全屏真人（到最后一句话结束）→ 固定尾帧图（最后一句说完后展示，≥1.0s） | 9:16 主模式 |
| 3 | **看板段 8–10s，全员 4:3（221×295）真人小框 above_sub**；每段至少覆盖 1 条完整字幕；看板内容按语义用 5 类以上组件（keyword / cards / compare / flow_steps / citation 等） | 看板块 |
| 4 | **素材镜头一律 `badge_off=true`，绝不与小框同屏**；b-roll 文字 4 种版式按段轮换：左下 / 左上 / 右下 / 居中玻璃卡片，同一素材内固定 | b-roll / photo |
| 5 | **顶部导航 2–4 个简短段落描述**（每段 2–6 字）+ 每章爆款标题；封面期间隐藏；竖屏显示导航条 | 导航 |
| 6 | **每期按内容匹配拉取全新 Pixabay 竖屏素材，与往期 0 重叠**；画面默认 0 署名（`show_credit=true` 才显示），作者 / 原链接 / license / sha256 全部入台账 | 素材 |
| 7 | **片尾全屏真人 + 固定尾帧图（R-30）**：最后一句口播结束前保留片尾全屏真人整幅露出（`ending.content.full_presenter=true`）+ 关注胶囊 + 0.7s 淡出；**最后一句说完后**切竖屏固定尾帧图 `assets/vertical_ending_master_1536x2730.png`，整屏静止 ≥1.0s 至片尾，无导航/字幕/淡出 | 片尾 |
| 8 | **成片规格**：1080×1920 / 30fps / 视频码率 ≥ 4 Mbps（默认 `--video-bitrate 6M`）；中英字幕 0 溢出 | 输出 |

### 3.1 时长模板（R-19 / R-20 / R-21 沉淀）

| 时长 | 导航 | 看板 | b-roll | 备注 |
|---|---|---|---|---|
| **20–30s 短视频** | 3 段 | 1 个 8–10s 看板块（内拆 2 个看板形态，如 cards + flow_steps） | 3 段（1.9–3.9s；3 种文字版式） | 片尾全屏真人 2.6s+；开场全屏真人 2s |
| **180–200s 长口播** | 4 段 | 12 个（10 个 9.0s + 4:3 小框；如 8.4s / 8.0s 收尾） | 13 段（3.0–6.2s，24 素材 / 47 镜，4 版式） | 最长无 b-roll 空档 9.0s；可删除第二轮重复 CTA 与气口 |
| **标准长片 240–280s** | 4 段 | 12–18 个（8–10s/块） | 与看板交替，单段 ≤12.5s | 全片 3 秒 ≥0.78 镜；QC 100/100·20/20 |
| **长口播 280–340s** | 4 段 | **18–24 个（8.4–10.0s/块，均值 ≥8.5s）** | 与看板交替，单段 ≤12.5s；片尾可加 3s CTA b-roll | 禁止 40–50 个 4–5s 快切看板；QC 100/100·20/20 |

**两种硬节奏**：① 首段 b-roll 不晚于第 6 秒出现；② **任意连续 5–10 秒至少 1 个配图/b-roll 镜头（最长无配图空档 ≤10s）**。最后一块看板 + 片尾全屏真人 + 固定尾帧合并计算也不得超过 10s；若超出，必须在最后看板与片尾全屏真人之间补 **2.8–3.2s 语义匹配 b-roll**（如 CTA / 评论区互动），固定尾帧仍严格从最后一句字幕结束点开始，否则 QC 的“配图节奏”硬门会判失败。

### 3.2 横屏 16:9 v3 默认规格（2026-12-24 · R-28 / R-29）

横屏知识口播默认按 T-13 v3 / T-15 v3 已验收版式执行；竖屏规则不受影响。

| 项目 | v3 默认值 |
|---|---|
| 首帧底图 | `assets/horizontal_first_frame_master_2730x1536.png`（2730×1536 红印版三联图：左「海峡旅者」红印 + 海峡号、中紫蓝海天 + 金色「王文锋」、右 AI 光脑）；复制到项目 `work/media_h15_v3/cover_master_2730x1536.png`，storyboard `cover.image_src` 指向它 |
| 首帧标题 | 两行（每行 ≤4 字，如 `["AI时代","个人价值"]`）；`image_layout={"center_x":0.5,"top":332,"width":720,"font_size":154,"line_height":1.12,"line_gap":0.08,"letter_spacing":0.015}`；落在中栏「王文锋」上方，第一行纯白、第二行香槟金；无整屏暗蒙层 |
| 首帧快切 | 封面 `cover.duration=0.5`，S001 = 0.00–0.50s；S002 于 0.50s 切入；音频 `adelay=500|500,apad=pad_dur=0.1`，S002–S060 与字幕统一 +0.5s；封面期间无导航/字幕 |
| 横屏真人 | `layout_policy.mode="float_presenter_16x9"`；`presenter.box={"width_px":312,"height_px":555,"top_px":156,"margin_px":68}`、圆角 28、金边 2px；所有看板镜 `content.side_presenter=true` + `content.presenter_side="left|right"` 左右交替，b-roll 全屏不叠小框 |
| 横屏看板节奏（V2.12 · R-37） | 240–300s 长片 **25–30 块知识看板、每章约 5 块（4–7 块）**；单块 5.0–13.5s、均值≈6.8s；相邻看板之间用语义匹配的**横屏 B-roll 承接**，不用全屏真人承接；B-roll 全片唯一、单次播放、不循环；H-009 实测 27 块（6/4/7/6/4）+ 27 条 B-roll，56 镜 |
| 顶部导航（V2.12 · R-38） | 单行大字 **36px**（去二级小字/notes）、条高 **86px**、距顶 **18px**、左右边距 **56px**；3–6 章、每章 2–6 字；封面与尾帧图期间隐藏 |
| 音画同步（V2.12 · R-39） | 音频 `adelay=500` 整体 +0.5s 时，所有真人镜（`side_presenter` 小窗 / 全屏真人 / 片尾真人）必须 **`mediaStart = scene.start − 0.5`**；交付前做口型对齐抽检（抽小窗帧比对，v5 实测 v5@7.0s vs v4@6.5s 差 1.53，旧错位 5.65） |
| 看板形态（V2.12 · R-40） | 两行金句 `keyword` 看板 **≤2 个（建议 1 个）**，其余改用 `cards / summary / flow_steps / compare / timeline`；封面官方红印「王文锋」与小框 5 行身份文案不得删改 |
| 小框身份文字 | `presenter.credentials` 5 行（2026-12-26 主公更新：`@海峡旅者王文锋AI` / `•福建海峡高速旅游公司总经理` / `•16年两岸文旅运营服务经验` / `•飞书认证FDE-AI交付工程师` / `•AI智能体应用工程师（高级）`；模板最多显示 6 行）：首行 26px 金色加粗、其余 22px 白，`paddingLeft=0` 贴小框左边缘、行高 1.45、行间 5px；底端约 y≈860 不碰字幕 |
| 尾帧图收尾 | 新增 S061 `ending`（如 217.66–218.66s），`ending={"enabled":true,"image_src":"media_h15_v3/end_card_2730x1536.png","image_hold_seconds":1.0,"no_fade":true}`；整屏 cover、隐藏导航/字幕、无淡出；音频先结束，尾帧静止停留 1.0s |
| 渲染与质检 | 1920×1080 / 30fps / H.264 / `--video-bitrate 6M`；横屏 `float_presenter_16x9` 质检为 **16 项硬指标**：标准版目标 100/100·16/16；v4 降频版（27 块/0.6 镜每 3 秒）基准 **94/100·15/16**（3 个 >9.5s 看板各 −2 与降频节奏属预期，交付底线 ≥90 且无字幕/导航/素材复用硬伤）；抽帧核对 0.0/0.4/0.55/0.8s 与尾帧段，并抽看板小窗核对口型对齐 |

实现文件已内置：`templates/remotion/src/components/{Cover,FloatPresenter,EndingImage,SidePresenter,Navigation,Subtitles,VisualScene}.tsx`、`theme.ts` 与 `templates/remotion/src/Video.tsx`。

### 3.3 竖屏 9:16 固定尾帧图（2026-12-25 · R-30）

主公已指定竖版「感谢关注 点赞收藏」图作为**竖屏成片尾帧的固定画面**；所有 9:16 知识口播成片默认执行：

| 项目 | 默认规范 |
|---|---|
| 固定底图 | `assets/vertical_ending_master_1536x2730.png`（1536×2730 PNG，红印「海峡旅者」+「王文锋AI」+ 海峡号/AI 光脑 +「感谢关注 点赞收藏」）；项目里复制为 `work/media_v_tail/vertical_ending_master_1536x2730.png`，storyboard 尾帧 `content.image_src` / `ending.image_src` 指向它；**不得改字、重排或加蒙层** |
| 展示时机 | **最后一句口播说完（最后一条字幕结束）之后**才切入尾帧图；`last_subtitle.end` 之前不得出现尾帧（哪怕 1 帧），禁止提前遮挡或截断最后一句 |
| 切分与时长 | 在最后一句结束点拆成两段：① 原 `ending` 全屏真人 `full_presenter:true` 覆盖到 `last_subtitle.end`；② 紧接固定尾帧图 `ending` 镜头从 `last_subtitle.end` 到片尾。尾帧图整屏静止**至少 1.0s**；若最后一句结束距片尾不足 1s，用静音补尾延长到 ≥1.0s |
| 片尾前 b-roll | 若“最后看板（8–10s）+ 片尾全屏真人 + 固定尾帧（≥1s）”合并超过 10s 无配图空档，**在最后看板与片尾全屏真人之间补 2.8–3.2s 语义匹配 b-roll**（如评论区互动/CTA）；b-roll 内不带小框、不出现尾帧，最后一句字幕仍须在尾帧开始前说完（H-008V 实测：B24 后置 3.0s CTA b-roll，全屏真人 2.18s，最长无配图空档由 14.6s 降至 9.0s） |
| 画面覆盖 | 尾帧图整屏 9:16 铺满（1080×1920，objectFit cover），**无导航、无英中字幕、无爆款标题、无关注胶囊、无暗蒙层、无淡出**；音频在最后一句后静音 |
| 分镜写法 | 尾帧镜头 `visual_type="ending"`，`content.image_src="media_v_tail/vertical_ending_master_1536x2730.png"`（`full_presenter` 不设 true），同时写 `storyboard.ending={"enabled":true,"image_src":"media_v_tail/vertical_ending_master_1536x2730.png","image_start":<最后字幕结束秒>,"image_hold_seconds":1.0,"no_fade":true}`；尾帧镜头 `sfx=[]`、无字幕、无动画；`duration` 与片尾对齐 |
| 验收 | 抽帧核对最后一句字幕结束前 0.2s 仍为全屏真人/原内容，结束后 0.1–0.2s 已切到尾帧图且无任何覆盖层；尾帧段抽 1 帧确认整屏图完整；QC 100/100 硬指标 20/20 全过 |

> 说明：此规则只规定尾帧固定画面与展示时机；片尾前半段按既有规则保留全屏真人（可在最后看板与全屏真人之间加 2.8–3.2s CTA b-roll，见上表）。横屏 16:9 尾帧图继续按 R-29 使用 `2730×1536` 横版尾帧，不得与竖版混用。**R-32（2026-12-28 主公再次确认）**：主公上传的「海峡旅者 / 王文锋AI / 海峡号+AI光脑 / 感谢关注 点赞收藏」竖版图是竖屏唯一固定尾帧主图，不得替换为其他尾帧图或改字重排；最后一句说完后才展示，1.0s 起。

### 3.4 主公指定素材总库（最高优先级 · 2026-12-25 · R-31）

主公指定素材总库（飞书文件夹，最高优先级）：
`https://my.feishu.cn/drive/folder/Oywtf53i8l7Gg8dxV7WcJyWAncg`（folder token `Oywtf53i8l7Gg8dxV7WcJyWAncg`）

- 子文件夹：`01_自有素材（主公上传）`（`QPrNf1PwClCTyydPsjJcKBNwnCc`）、`02_图库素材（Pexels等）`（`HrttfP9LGljICZd5nsmc2fZTn2c`）、`03_个人形象`（`Q7pgfNa4pl3EaadYv3PcNPB0nCc`）；素材类型包含**视频和图片**，命名带日期、内容描述、`横屏/竖屏`、分辨率与时长（如 `20261225_海峡号侧舷跟拍_横屏1280x720_3s.mp4`）。
- **调用顺序（最高 → 最低）**：① 主公指定素材总库（先遍历 root 及子文件夹）→ ② 本地素材库 `assets/library`（已优先镜像 priority 条目）→ ③ 既有飞书 03_素材库 → ④ 库内确实没有匹配素材时才外取（Pixabay / Pexels 等）并登记入库。
- **语义匹配**：每条素材必须对应所在镜头的口播/字幕语义，优先找动作、主体、场景一致的镜头；不能只因为库里有素材就硬塞。视频用于动态场景，图片用于静帧/封面/照片镜头；选材前先读素材文件名、标签与实际画面（必要时抽帧确认）。
- **横竖版必须匹配**：竖屏 9:16 成片只用竖版素材（height > width / 文件名标「竖屏」）；横屏 16:9 成片只用横版素材（width > height / 文件名标「横屏」）；**禁止用横屏素材裁成竖屏、或用竖屏素材裁成横屏凑数**（除非主公明确同意）。以实际像素宽高为准，不只看文件名。
- **本地检索命令**：`python3 scripts/library_search.py --query "关键词" --kind video|image|any --orientation vertical|horizontal`，脚本已支持 `--orientation` 横竖筛选且 `source=feishu_priority` 排最高优先；新素材入库后 id 以 `feishu-prio-` 开头。
- **同步与登记**：每期选材前先列出主公素材总库（含子文件夹）看是否有新增；选中素材写入 `10_素材授权台账.csv`/分镜 `content.license_id`，保留 `source=feishu_priority`、`original_name`、`feishu_file_token`、像素宽高/横竖版与语义匹配说明。**2026-12-28 实测盘点**：root 119 项（含 3 个子文件夹）／`01_自有素材` 90 项／`02_图库素材` 0 项／`03_个人形象` 2 项；竖屏候选主体为「王文锋本人商务场景 + 豆包AI生成水印」，与当期为第三方讲者/工具教程语义不匹配，未选用；每期须按当日实际盘点为准，不再沿用旧数字。
- **总库审计留痕（R-33）**：总库优先级最高，但“查过没有合适素材”也必须留证——盘点 root 与各子文件夹数量、抽检代表性素材（拼图/记录），并在 `06_素材与分镜清单.md` 与 `00_交付说明` 写明“盘点数量 + 候选为何不匹配 + 改用什么来源”；无审计记录就改用 Pixabay 视为违规。
- **不破坏既有规则**：R-26 同一期成片同一素材（license_id / 源文件）仍只允许出现一次，全片零重复；已用素材按 `used_ids.json` 记录。

### 3.5 V2.11 最新规则速查（2026-12-28 · R-32 ~ R-36）

| 编号 | 规则 | 硬要求 |
|---|---|---|
| **R-32** | 竖屏固定尾帧唯一主图 | 主公上传的「海峡旅者 / 王文锋AI / 感谢关注 点赞收藏」竖图是唯一固定尾帧；只在最后一句字幕 `end` 后展示，静止 ≥1.0s，无字幕/无导航/无淡出/不叠加 |
| **R-33** | 素材总库优先 + 审计留痕 | 第一步盘点 `Oywtf53i8l7Gg8dxV7WcJyWAncg` root + 子文件夹（视频+图片）；按文案语义匹配、横竖版严格匹配；无匹配须写明盘点数量、抽检结论与替代来源；新素材登记授权与唯一性 |
| **R-34** | 竖屏看板降频 / 字幕放大 / keyword≤2 | 280–340s 长片用 18–24 个看板（8.4–10.0s，均值≥8.5s），避免 4–5s 快切；中文 50px / 英文 31px；两行金句 keyword 至多 2 个（本类成片建议 1 个） |
| **R-35** | 片尾配图空档 ≤10s | 最后看板 + 片尾全屏真人 + 固定尾帧合并不得超 10s；超出时在最后看板与全屏真人之间补 2.8–3.2s 语义匹配 CTA b-roll（不改尾帧起点） |
| **R-36** | 尾段局部重渲与按帧拼接 | 只改尾段时 `--frames=s-e` 局部渲染 + `trim=end_frame=s` 截旧片 + concat 挂原音轨；复核 `nb_frames`、三处尾段抽帧与 QC 20/20 |

### 3.6 V2.12 最新规则速查（2026-12-28 · R-37 ~ R-40）

| 编号 | 规则 | 硬要求 |
|---|---|---|
| **R-37** | 横屏长片看板降频 + B-roll 承接 | 横屏 240–300s：**25–30 块看板、每章约 5 块（4–7 块）**、单块 5.0–13.5s（均值≈6.8s，禁止 40–50 块 4–5s 快切）；**相邻看板之间必须用语义匹配的横屏 B-roll 承接**，不用全屏真人承接；B-roll 唯一、单次播放、不循环 |
| **R-38** | 横屏导航单行大字 | 顶部导航**单行 36px**、条高 **86px**、距顶 **18px**、左右边距 **56px**；去掉二级小字；3–6 章、封面/尾帧隐藏；禁止 20–28px 小字或多行堆叠 |
| **R-39** | 音画同步 / 口型对齐 | 音轨与字幕整体 +0.5s 时，所有真人镜（小窗/全屏/片尾）必须 `mediaStart = scene.start − 0.5`；交付前抽小窗帧做对齐比对，确认口型不早于声音；错误必须重渲，不能只改音轨 |
| **R-40** | 两行金句 keyword ≤2 + 品牌锁定（横竖通用） | 单条视频两行金句 `keyword` 看板 **≤2 个（建议 1 个）**，其余用信息型看板；横屏官方红印三联封面中栏「王文锋」不可替换；小框下固定 5 行身份文案（@海峡旅者王文锋AI 起）不得删改 |

---



## 四、13 步执行流水线

| 步骤 | 动作 | 产出 | 脚本 |
|---|---|---|---|
| 1 | 环境自检（含思源宋体检测） | `env_report.json` | `check_environment.py` |
| 2 | 视频属性 / 人像位置 | `video_meta.json` | `analyze_video.py` |
| 3 | 内容理解与分段 | `analysis.json` | 宿主模型 / `analyze_video.py --content` |
| 4 | 语音转写 + 人工校对 + 精剪决策 | `transcript.json` + `edl.json` | `transcribe.py`（推荐 `--engine faster --model medium --lang zh`） |
| 5 | 精剪执行（裁切 / 气口 / 重复 CTA / 响度） | `edited.mp4` + `timemap.json` | `edit_video.py --edl` |
| 6 | 全片导演计划（类型 / 主题 / 封面 / 章节） | `director_plan.json` | 宿主模型 + 模板 |
| 7 | 逻辑可视化与素材匹配（看板形态 + b-roll 检索） | `visual_map.json` | `fetch_videos.py --search/--id` |
| 8 | 逐秒分镜（3 秒构图、字幕对齐、4 版式轮换） | `storyboard.json` | 宿主模型 + `storyboard.schema.json` |
| 9 | 字幕（中英逐句、宽度实测、0 溢出） | `subtitle_final.json` + `.srt` | 宿主模型 + `validate_storyboard.py` |
| 10 | 分镜校验（不通过不许渲染） | 校验输出 | `validate_storyboard.py` |
| 11 | 首帧封面 | `02_首帧封面.png` | `render_video.py` 自动导出 |
| 12 | 正式渲染（Remotion + 混音 + 响度） | `01_最终成片.mp4` | `render_video.py --video-bitrate 6M` |
| 13 | 质检与修复（20 项硬指标 / 100 分） | `08_自动质检报告.md` | `quality_check.py` |

任何一步失败，先修再走；修不了就停在这里报告，**不准带着已知缺陷往下跑**。

---

## 五、不可违反的硬规则（违反即返工）

1. **封面（V1.4.4 固定版式延续）**：第一帧就是完整封面。原片铺满 + 暗调压片 `rgba(6,10,18)` 30%→44%→58%；两行居中大字压在视觉中心（允许压脸），第一行纯白 `#FFFFFF`、第二行香槟金 `#E8C98D`，同字号 900 字重、思源宋体；每行最多 4 字；第二行下方细金线（0.95 字宽），封面期间不得出现字幕 / 导航 / 关键词。
2. **第二镜头起封面标题完全消失**；封面时长 1.5–2s。
3. **导航**：竖屏 2–4 段短描述，横屏 3–6 段；每章 2–6 字，封面后出现并随口播进度切换；顶部爆款标题与章节同步。
4. **全片只用一个主色体系**：`dark_gold` 或 `pearl_green`，不许混搭。
5. **全片统一思源宋体正文**：主题 `font_family` 与 `hot_title_font` 均指向思源宋体栈；封面 `Cover.tsx` 同栈；不要在不同组件私自换黑体。
6. **双语字幕中文在上、英文在下**，逐句同步，宽度实测 0 溢出；字幕上沿 1580（竖屏），放在 4:3 小框下方。
7. **声音优先级：原人声 > 重点音效 > BGM**；音效密度 1–3 个/10s（常用 27–28 个/180s 或 6 个/23s）。
8. **不许删关键论据 / 改观点 / 改事实**；可删重复 CTA、口误与气口；删改要在文稿/说明里写清。
9. **质检 < 90 必须自动定位并修复**；QC 必须先达到 **100/100、硬指标 20/20** 再交付。
10. **素材必须授权可查**：`license_id` 必须存在于 `assets/library/index.json` 且 `verified=true`。
11. **看板优先模式（`layout_policy.mode = board_first_2026-12-20`）**：
    - 开场全屏真人只允许 1 次且在 S002；片尾 `ending.content.full_presenter=true`。
    - 所有知识看板必须 `content.badge_slot="above_sub"`；连续小框段必须 **8–10s** 且至少覆盖一条完整字幕。
    - 所有 `broll/photo` 必须 `content.badge_off=true` 且不得设 `above_sub`；**素材与小框同屏 0 处**。
    - 看板/素材交替，**最长无 b-roll / 无配图空档 ≤10s**（含“最后看板 + 片尾全屏真人 + 固定尾帧”合并计算），**最长连续 b-roll ≤12.5s**；首段 b-roll ≤6s 开始，末段 b-roll 距片尾 ≤10s。若片尾会超 10s，按 R-35 在最后看板与片尾全屏真人之间补 2.8–3.2s 语义匹配 b-roll（如 CTA/评论区互动）。
12. **4:3 小框取景**：竖屏 221×295（D=260，宽=0.85D，高=宽×4/3），位于字幕上方居中（底边 y≈1560）；框内必须同时露出**发顶 + 完整五官与下巴 + 双肩衣领**；肩线被切就降 `zoom`。上线前渲一帧静帧验收。
13. **b-roll 文字排版**：4 种版式（`bottom_left / top_left / bottom_right / center_card`），同一段素材内固定，换素材才换位置；画面默认不显示 Pixabay 署名（`show_credit=true` 才显示），署名/授权保留在台账与 `10_素材授权台账.csv`。
14. **看板组件不偷懒**：按内容语义选形态（两件事用 cards、产业链用 flow_steps 3 步带说明、对比用 compare、结论用 keyword/citation），一套片至少 5 种视觉形式；看板字号按全局 `T=×1.20` 放大，宁可减字不缩字号。
15. **视频码率 ≥4 Mbps**（竖屏 1080×1920 / 30fps / H.264，默认 `--video-bitrate 6M`）；原片低于 1080p 时上采样并如实提示清晰度受源片限制。
16. **素材每期全新、全片不重复且语义匹配（R-31 更新）**：**第一步先遍历主公指定素材总库 `https://my.feishu.cn/drive/folder/Oywtf53i8l7Gg8dxV7WcJyWAncg`（含 01_自有素材 / 02_图库素材 / 03_个人形象，视频+图片）**，再查本地 `assets/library`（`source=feishu_priority` 优先）→ 既有飞书 03_素材库 → 不够才外取；**横竖版必须匹配（竖屏只用竖版素材、横屏只用横版素材，以实际像素宽高为准，禁止硬裁凑数）**；每个素材必须与所处口播语意匹配；同一期成片内同一素材（license_id / 源文件）只允许出现一次，禁止同一个素材多次复用；往期用过的 Pixabay ID 不复用，检索用 `fetch_videos.py --unused --orientation vertical|landscape`；每期交付 `10_素材授权台账.csv`。
17. **精剪与字幕**：优先用 `faster-whisper medium` 转写并人工校正同音错字；**粗剪后必须逐句重核整篇逐字稿，检查漏剪/多剪/重复起句/断口，剪辑边界对齐到词级时间戳，删除长静音并保证句意完整、语句通顺无语病；禁止在半个词/半句话处切断**；长口播可删除重复 CTA 整段（如“如果你也想做…”第二轮）与气口，保留核心表达；字幕每条中文 ≤18 字、英文宽度实测不溢出。
18. **片尾全屏真人**：`EndingCard` 全屏 `objectFit: cover` + 上下柔光压暗 + 关注胶囊（位于字幕上方，不挡脸）；无固定尾帧时末 0.7s 淡出；有固定尾帧时片尾全屏真人保留到 `last_subtitle.end` 后直接切固定尾帧（不淡出），片尾不再显示圆头像 / 预告大字卡。
19. **横屏 v3 收尾（R-29）**：首帧底图必须存在且首帧 0–0.5s 完整显示两行标题；封面 0.5s 快切后才起播音频；小框 5 行身份文字（2026-12-26 更新）26/22px 左对齐；有尾帧图时须整屏停留 1.0s、隐藏导航/字幕、`no_fade=true`。
20. **竖屏固定尾帧图（R-30 / R-32）**：最后一句口播说完（`last_subtitle.end`）后才切 `assets/vertical_ending_master_1536x2730.png` 尾帧固定画面；该图是主公上传的唯一固定尾帧主图，不得替换/改字/重排/加蒙层；尾帧整屏静止 ≥1.0s 至片尾，无导航/字幕/爆款标题/关注胶囊/淡出；最后一句结束前保留片尾全屏真人或原内容，不得提前盖住最后一句；最后看板与片尾全屏真人之间可按 R-35 插 CTA b-roll。
21. **主公指定素材总库优先 + 语义匹配 + 横竖版匹配（R-31 / R-33）**：所有素材调用必须先查 `https://my.feishu.cn/drive/folder/Oywtf53i8l7Gg8dxV7WcJyWAncg`（含 `01_自有素材（主公上传）`、`02_图库素材（Pexels等）`、`03_个人形象`，视频与图片），其次本地库/既有素材库，不足才外取；所调用素材必须与文案/镜头语意对应，横屏成片只用横版素材、竖屏成片只用竖版素材；优先用 `library_search.py --orientation vertical|horizontal` 检索，`source=feishu_priority` 最先返回；若总库无匹配，必须记录盘点数量、抽检结论与不选用原因（R-33）。
22. **竖屏看板降频 / 字幕放大 / 关键词封顶（R-34 · 2026-12-28）**：① 280–340s 竖版长片建议 **18–24 个知识看板，每个 8.4–10.0s（均值 ≥8.5s）**，禁止横版 40–50 个 4–5s 看板直接搬竖版（主公反馈“切换频率太快”）；② 竖屏 1080×1920 双语字幕默认 **中文 50px / 英文 31px**，中文最长 ≤18 字、英文实测不溢出、不压小框；③ 单条视频两行金句 `keyword` 看板 **至多 2 个（建议 1 个）**，其余改为信息型 `cards / summary / flow_steps / compare`。
23. **片尾配图空档硬门（R-35 · 2026-12-28）**：任意连续 5–10 秒至少 1 个配图/b-roll；当“最后看板（8–10s）+ 片尾全屏真人（覆盖最后一句）+ 固定尾帧（≥1.0s）”合并超过 10s 时，必须在最后看板与片尾全屏真人之间加入 **2.8–3.2s 语义匹配 b-roll**（如评论区互动/领取资料 CTA），再切片尾全屏真人；尾帧仍从 `last_subtitle.end` 开始。必须实际重渲该尾段并重跑 `quality_check.py` 到 20/20，不能只改分镜凑数。
24. **改尾段必须按帧拼接并复核（R-36 · 工程经验）**：仅修片尾 3–7s 时，用 `--frames=s-e` 局部渲染 1080×1920 段落（`s=round(start×30)`、`e=总帧数-1`），旧片按 `trim=end_frame=s` 截断，再 `concat` + 挂回原音轨；拼接后核对 `nb_frames`、末段抽帧（CTA b-roll / 全屏真人 / 固定尾帧）与 `quality_check.py` 20/20，防止尾段丢帧或尾帧提前。
25. **横屏看板降频 + B-roll 承接（R-37 · 2026-12-28）**：横屏 16:9 长片（240–300s）全片 **25–30 块知识看板、每章约 5 块（4–7 块）**，单块 5.0–13.5s、均值≈6.8s；禁止 40–50 块 4–5s 快切；**相邻看板之间必须用语义匹配的横屏 B-roll 承接，不用全屏真人承接**；B-roll 全屏不叠小框、全片唯一、单次播放、不循环。
26. **横屏顶部导航可读性（R-38 · 2026-12-28）**：顶部导航**单行大字 36px**（去掉二级小字/notes）、条高 **86px**、距顶 **18px**、左右边距 **56px**；3–6 章、每章 2–6 字；封面与尾帧期间隐藏；禁止 20–28px 小字或多行堆叠。
27. **音画同步 / 口型对齐（R-39 · 2026-12-28 硬门）**：凡音轨与字幕整体后移 +0.5s 的成片，所有真人镜头（`side_presenter` 悬浮小窗、全屏真人、片尾真人）必须 **`mediaStart = scene.start − 0.5`**（或 `scene.start − 音频偏移量`）；交付前必须抽看板小窗帧做口型对齐比对（如 v5@7.0s vs 源/旧版@6.5s），发现画面比声音早/晚必须重渲，禁止只改音频/字幕时间或跳过抽检。
28. **两行金句 keyword ≤2 + 横屏品牌锁定（R-40 · 横竖通用）**：单条视频两行金句 `keyword` 看板 ≤2 个（建议 1 个），其余用信息型 `cards / summary / flow_steps / compare / timeline`；横屏官方红印三联封面中栏「王文锋」保留不可替换；小框下固定 5 行身份文案 `@海峡旅者王文锋AI` / `•福建海峡高速旅游公司总经理` / `•16年两岸文旅运营服务经验` / `•飞书认证FDE-AI交付工程师` / `•AI智能体应用工程师（高级）` 不得删改。

---

## 六、视频类型判断（不是用户选，是你判断）

| 类型 | 优先剪辑方式 | 真人占比参考 |
|---|---|---|
| `knowledge` 知识科普 | 流程图、结构图、动态白板 | 20–35% |
| `practice` 工具实操 | 录屏、局部放大、操作演示 | 15–30% |
| `analysis` 商业分析 | 数据图、对比图、因果链 | 25–40% |
| `opinion` 观点表达 | 真人 + 关键词 + 案例 | 40–60% |
| `story` 故事分享 | 真人叙事 + 场景 + 时间轴 | 45–65% |
| `industry` 行业解读 | 地图、资料引用、实景、图表 | 25–45% |

---

## 七、目录结构

```
knowledge-video-editor/
├── SKILL.md                 # 唯一入口，规则总纲（V2.0）
├── AGENTS.md                # 执行协议
├── README.md                # 人读说明
├── VERSION                  # 2.12.0
├── V2.8变更说明.md           # 横屏 v3 默认规范与模板同步记录
├── V2.9变更说明.md           # 竖屏固定尾帧图（R-30）与模板同步记录
├── V2.10变更说明.md          # 主公指定素材总库优先 + 横竖版匹配（R-31）
├── V2.11变更说明.md          # 固定尾帧唯一主图 + 总库审计留痕 + 竖屏降频/字幕/关键词 + 尾段 CTA b-roll（R-32~R-36）
├── V2.12变更说明.md          # 横屏看板降频/B-roll 承接 + 导航 36px 单行 + 音画同步 mediaStart −0.5s + keyword≤2（R-37~R-40）
├── references/              # 10 份细则
├── config/                  # 主题 / 比例 / 安全区 / Schema
├── scripts/                 # 14 个可执行脚本（含 fetch_videos.py）
├── templates/remotion/      # 可视化渲染引擎（React 组件）
├── assets/                  # 横屏红印三联首帧底图 / 音效 / 封面参考 / library 台账
└── examples/                # 4 类真实导演计划示例
```

---

## 八、命令行速查

```bash
# 1. 环境自检（应看到 serif_ok: true）
python3 scripts/check_environment.py --json

# 2. 读取视频属性 / 量化人像取景
python3 scripts/analyze_video.py --video input.mp4 --out work/video_meta.json
python3 scripts/measure_presenter.py input.mp4 --shape rect

# 3. 转写（推荐 medium）
python3 scripts/transcribe.py --video input.mp4 --out work/ --engine faster --model medium --lang zh

# 4. 按 EDL 精剪
python3 scripts/edit_video.py --video input.mp4 --edl work/edl.json --out work/edited.mp4

# 5a. 先搜素材库（优先未用）
python3 scripts/library_search.py --query "coastal lighthouse" --kind video --unused-only

# 5b. 库内不够再搜索 / 下载 Pixabay 竖屏新素材（不登记已用）
python3 scripts/fetch_videos.py --query "coastal lighthouse" --search --orientation vertical --unused --limit 12
python3 scripts/fetch_videos.py --query "coastal lighthouse" --id 380558 --episode T-05 --normalize-dir work/media_broll_v5

# 6. 校验分镜
python3 scripts/validate_storyboard.py --storyboard work/storyboard.json --fix-suggest

# 7. 渲染（含首帧封面导出；默认 6 Mbps）
python3 scripts/render_video.py --storyboard work/storyboard.json \
  --audio work/edited.mp4 --out output/01_最终成片.mp4 --cover output/02_首帧封面.png --video-bitrate 6M

# 8. 质检（board_first 模式 20 项硬指标）
python3 scripts/quality_check.py --video output/01_最终成片.mp4 \
  --storyboard work/storyboard.json --report output/08_自动质检报告.md
```

任何脚本都支持 `--help` / `--dry-run`（视脚本实现），先看它打算干什么。

---

## 九、数据结构（board_first 契约）

```json
{
  "video_type": "opinion",
  "aspect_ratio": "9:16",
  "resolution": [1080, 1920],
  "theme": "dark_gold",
  "fps": 30,
  "duration": 182.02,
  "cover": {"lines": ["值钱IP", "不做网红"], "visible_from_first_frame": true, "duration": 2.0},
  "navigation": {
    "enabled": true,
    "chapters": ["别追网红", "价值放大", "流量投资", "长期值钱"],
    "hot_titles": {
      "别追网红": {"line": "做IP不是当网红", "sub": "VALUE IP · NOT FAME"},
      "价值放大": {"line": "IP是价值放大器", "sub": "YOUR VALUE AMPLIFIER"}
    }
  },
  "subtitles": {"languages": ["zh", "en"], "layout": "chinese_above_english", "source": "/abs/work/subtitle_final.json"},
  "presenter": {"badge": {"enabled": true, "diameter_px": 260, "focus_x": 0.654, "focus_y": 0.410, "head_ratio": 0.486, "zoom": 1.0}},
  "layout_policy": {
    "mode": "board_first_2026-12-20",
    "full_presenter": "opening_once",
    "small_box_slot": "above_sub",
    "subtitle_top_vertical": 1580,
    "small_box_ratio": "4:3",
    "small_box_size": "221x295",
    "boards_with_badge": true,
    "ending_full_presenter": true,
    "board_text_scale": 1.20,
    "show_credit": false
  },
  "storyboard": [
    {"scene_id": "S001", "start": 0, "end": 2, "visual_type": "cover", "content": {"title_lines": ["值钱IP", "不做网红"]}},
    {"scene_id": "S002", "start": 2, "end": 6, "visual_type": "presenter", "content": {}},
    {"scene_id": "S003", "start": 6, "end": 11.2, "visual_type": "broll",
     "content": {"src": "media_broll_v4/pixabay-154384.mp4", "license_id": "pixabay-154384",
       "kicker": "朋友问我", "title_lines": ["经常出镜", "是不是想当网红？"], "trim_start": 1.0,
       "badge_off": true, "text_layout": "bottom_left", "credit": "Video by IamFOSNA on Pixabay"}},
    {"scene_id": "S004", "start": 11.2, "end": 20.2, "visual_type": "keyword",
     "content": {"keywords": ["我是想做IP", "不是为了当网红"], "emphasis_index": 0, "badge_slot": "above_sub"}},
    {"scene_id": "S999", "start": 175.56, "end": 182.02, "visual_type": "ending",
     "content": {"full_presenter": true, "follow": "关注海峡旅者王文锋 · 做值钱的IP", "name": "海峡旅者王文锋", "tagline": "平潭 · 两岸文旅与 AI 实战", "progress": "04 / 04"}}
  ]
}
```

正式执行时还必须带：真实字幕时间戳、素材授权信息、横竖屏安全区；每个镜头 `sfx` 数组元素 `{time,name,gain_db}`；`subtitle_final.json` 用绝对路径填入 `subtitles.source`。

---

## 十、跨 Agent 适配

| Agent | 读取方式 | 能否渲染 |
|---|---|---|
| Codex / Claude Code / Gemini CLI | `AGENTS.md` → `SKILL.md` | 是（需 ffmpeg + node） |
| 豆包工作 / WorkBuddy | 本 `SKILL.md` | 视环境 |
| 仅文本 LLM | 只输出 `director_plan.json` + `storyboard.json` | 否，交给渲染环境 |

**分工原则：推理归模型，渲染归程序。**

---

## 十一、交付清单

```
<选题名>/
├── 00_试跑说明.md
├── 01_最终成片.mp4
├── 02_首帧封面.png
├── 03_精剪原声视频.mp4
├── 04_中英双语字幕.srt
├── 05_完整口播文稿.md
├── 06_全片导演计划.json
├── 07_逐秒分镜计划.json
├── 08_自动质检报告.md
├── 09_可编辑视频工程.zip
├── 10_素材授权台账.csv
├── 11–14_broll_四种文字版式.png
├── 15+_看板形态与片尾全屏真人.png
```

---

## 十二、什么时候必须停下来报告

- 转写引擎不可用，且无替代方案 → 报告，不要瞎编台词。
- 原片严重模糊 / 无声 / 无有效讲解内容 → 报告，不要硬剪。
- 素材版权不明 → 不用，并说明原因。
- 渲染多次失败 → 报告错误原文，不要交出半成品冒充成片。

**诚实优于完成度。**

---

## 分段渲染与拼接（长片 / 资源不足时必读）

单次 `remotion render` 超过 30 分钟时，改「小片 + 断点续渲」：`--frames=s-e` 每片 ≤360 帧，已存在即跳过。

**拼接必须先去静音轨**：Remotion 输出每片默认带静音音轨，直接 concat 会按“片长”顺延时间轴造成音画不同步。正确做法：

```bash
# 1) 每片剥静音音轨（不重编码）
ffmpeg -i c_00360.mp4 -an -c copy v/c_00360.mp4
# 2) 干净视频拼接
ffmpeg -f concat -safe 0 -i list.txt -c copy full_video.mp4
# 3) 只挂真实音轨，视频 -c:v copy
ffmpeg -i full_video.mp4 -i mixed.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart final.mp4
```

验收：`nb_frames = 时长×fps`，抽查片头 / 中段 / 片尾与源片同帧偏差 ≤1–3 帧。
