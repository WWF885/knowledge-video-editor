# AGENTS.md · 执行协议（Knowledge Video Editor V2.12）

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
- ❌ 自我打分 ≥90 就宣布合格（必须有客观检测；V2.0 起要求 100 分且 **20/20** 硬指标）
- ❌ 看板与其他文字层用非思源宋体（V2.0 默认全片统一思源宋体正文）
- ❌ 看板段 <8s / >10s，或没有覆盖任何完整字幕句
- ❌ 看板与素材同屏（看板没 `badge_slot=above_sub`，或 b-roll/photo 没 `badge_off=true`）
- ❌ 看板段里素材画面叠小框；b-roll 画面出现 Pixabay 署名（默认关闭，台账留痕）
- ❌ 首段 b-roll 晚于 6s，或最后一段 b-roll 距片尾 >10s（会被“配图节奏”硬门拦下）
- ❌ 同一期复用往期用过的 Pixabay ID，或素材无 `license_id` / 未登记台账
- ❌ 同一期成片内同一个素材重复出现（同一 license_id / 源文件全片只可出现一次；validate_storyboard 会报 DUP_MEDIA）
- ❌ 粗剪句中断词、重复起句、保留半句或长静音；粗剪后必须逐句重核逐字稿（R-25）
- ❌ 片尾 `ending.content.full_presenter` 不是 true，或片尾仍用圆头像/预告大字卡
- ❌ 竖屏固定尾帧提前出现、被字幕/导航/淡出遮住，或换用非 `vertical_ending_master_1536x2730.png` 的尾帧主图
- ❌ 最后看板 + 片尾全屏真人 + 固定尾帧合并超过 10s 无配图却不在最后看板与片尾全屏真人之间补 2.8–3.2s 语义匹配 b-roll（R-35）
- ❌ 竖版 280–340s 长片看板 <18 或 >24 个、或出现 4–5s 快切看板；竖屏双语字幕小于中文 50px / 英文 31px；两行金句 `keyword` 看板 >2 个
- ❌ 素材总库未实际盘点、或盘点无匹配却不写明数量/原因/替代来源就外取（R-33）
- ❌ 只改分镜不重渲尾段/不重跑 QC；或把“最后看板→全屏真人→尾帧”三处抽帧验收省掉（R-36）
- ❌ 横屏 240–300s 长片仍用 40–50 块 4–5s 快切看板；或每章看板偏离约 5 块（4–7 块）太远（R-37）
- ❌ 横屏相邻知识看板之间用全屏真人承接（必须用语义匹配的横屏 B-roll；R-37）
- ❌ 横屏顶部导航用 20–28px 小字或多行二级小字堆叠；未按单行 36px / 条高 86px / 左右边距 56px 设置（R-38）
- ❌ 音轨/字幕整体 +0.5s 但真人小窗或全屏真人 `mediaStart` 未同步 −0.5s，导致口型早半拍；交付前未做小窗口型对齐抽检（R-39）
- ❌ 横屏单条视频两行金句 `keyword` 看板 >2；或替换横屏封面中栏「王文锋」、删改小框下 5 行身份文案（R-40）

---

## V2.11 最新执行清单（2026-12-28 · R-32 ~ R-36）

1. **固定尾帧锁定（R-32）**：尾帧主图固定 `assets/vertical_ending_master_1536x2730.png`，不得改图/改字/加蒙层；尾帧开始 = `last_subtitle.end`，整屏静止 ≥1.0s，无字幕/无导航/无爆款标题/无关注胶囊/无淡出；最后一句说完前不得出现 1 帧尾帧。
2. **片尾前 CTA b-roll（R-35）**：最后看板 + 片尾全屏真人 + 固定尾帧合计不得产生 >10s 无配图空档；超出时在最后看板与 `ending` 之间加 2.8–3.2s 语义匹配 b-roll（如「评论区打『蚁小二』」CTA/互动场景，`pixabay-265913` 为 H-008V 实选）；全屏真人只保留覆盖最后一句的时长（H-008V 为 2.18s），尾帧仍从最后字幕结束点起。
3. **总库优先与留痕（R-33 / R-31）**：先盘点 `https://my.feishu.cn/drive/folder/Oywtf53i8l7Gg8dxV7WcJyWAncg` root + `01_自有素材（主公上传）` + `02_图库素材（Pexels等）` + `03_个人形象`；视频/图片、语义和横竖版都要匹配；2026-12-28 实测 root 119 / 01 90 / 02 0 / 03 2，若候选均为王文锋本人商务场景带「豆包AI生成」水印且与当期为第三方讲者/工具教程不匹配，须在交付说明与素材清单写明盘点数字、抽检结论并保留 `library_inventory.json` + `library_sheet.jpg`，再外取 Pixabay 并登记。
4. **竖屏节奏（R-34）**：280–340s 长片用 18–24 个知识看板，单块 8.4–10.0s（均值 ≥8.5s），与 b-roll 交替；竖屏双语字幕中文 50px / 英文 31px；全片两行金句 keyword 看板至多 2 个（建议 1 个），其余用信息型 cards / summary / flow_steps / compare。
5. **尾段局部重渲与拼接（R-36）**：改尾段时 `--frames=s-e` 局部渲染，旧片 `trim=end_frame=s`，concat 后挂回原音轨；复核成片 `nb_frames`、314.6s CTA b-roll / 318.6s 片尾真人 / 319.4s 固定尾帧抽帧，`quality_check.py` 必须 **100/100、硬指标 20/20**。

## V2.12 最新执行清单（2026-12-28 · R-37 ~ R-40）

1. **横屏看板降频 + B-roll 承接（R-37）**：横屏 240–300s 全片 25–30 块看板、每章约 5 块（4–7 块），单块 5.0–13.5s（均值≈6.8s）；相邻看板之间全部用语义匹配的横屏 B-roll 承接，不用全屏真人；B-roll 唯一、单次播放、不循环；H-009 实测 27 块（6/4/7/6/4）+ 27 条 B-roll、56 镜。
2. **横屏导航单行大字（R-38）**：单行 36px（去掉二级小字）、条高 86px、距顶 18px、左右边距 56px；3–6 章、每章 2–6 字；封面/尾帧隐藏。`templates/remotion/src/components/Navigation.tsx` 已改默认。
3. **音画同步 / 口型对齐（R-39）**：音轨与字幕整体 +0.5s 时，所有真人镜头（`side_presenter` 小窗/全屏/片尾）`mediaStart = scene.start − 0.5`；交付前抽小窗帧比对确认口型与声音同步（H-009 v5：v5@7.0s vs v4@6.5s 误差 1.53；旧错位 5.65），不同步必须重渲。
4. **keyword≤2 + 品牌锁定（R-40）**：单条视频两行金句 keyword ≤2（建议 1 个），其余信息型看板；横屏封面中栏「王文锋」保留；小框下固定 5 行身份文案。
5. **横屏降频版验收（R-37）**：`float_presenter_16x9` 质检 16 项硬指标；降频版基准 **94/100·15/16**（3 个 >9.5s 看板各 −2、0.6 镜/3s 属预期；底线 ≥90 且无硬伤）；标准版仍以 100/100·16/16 为目标；抽帧验收含看板小窗口型对齐。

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
3. **节奏自检**：首段 b-roll 从 6.0s 起；看板/素材交替；最长无 b-roll / 无配图空档 ≤10s（含最后看板+片尾全屏真人+固定尾帧合并计算）；末段 b-roll 贴近片尾但不得早于最后看板；若合并超 10s，按 R-35 在最后看板与片尾全屏真人之间插入 2.8–3.2s 语义匹配 CTA b-roll。
4. **素材（总库最高优先）**：第一步列 `https://my.feishu.cn/drive/folder/Oywtf53i8l7Gg8dxV7WcJyWAncg`（含子文件夹，视频+图片），记录盘点数量与不匹配原因；再本地 `assets/library`（`source=feishu_priority` 优先）→ 既有素材库 → 不足才外取。`python3 scripts/library_search.py --query "关键词" --kind video|image|any --orientation vertical|horizontal --unused-only` 检索，语义匹配 + 横竖严格匹配（竖屏只用竖版 height>width，横屏只用横版 width>height，禁止硬裁）；外取用 `fetch_videos.py --search --orientation ... --unused` → `--id ... --episode T-xx --normalize-dir work/media_broll_vx` 下载归一化并入库；全片同一素材只允许出现一次，每个素材必须与镜头语意匹配；提醒用户源片清晰度限制。
5. **渲染与验收**：`validate_storyboard.py --fix-suggest` 硬规则全过 → `render_video.py ... --video-bitrate 6M` → `quality_check.py` 必须 **100/100，20/20** → 抽帧人工复核看板字号/字体/小框露肩/片尾全屏真人/CTA b-roll/固定尾帧 → 交付 `00–10` + 关键静帧 + 可编辑工程 zip + 飞书登记（如主公要求）。


---

## V2.8 横屏 16:9 v3 执行清单（2026-12-24 · R-28 / R-29）

1. **首帧底图**：默认使用 `assets/horizontal_first_frame_master_2730x1536.png`（2730×1536 红印版三联图）；复制到项目 `work/media_h15_v3/cover_master_2730x1536.png`，storyboard 的 `cover.image_src` 写入相对路径 `media_h15_v3/cover_master_2730x1536.png`。
2. **标题布局**：`cover.lines` 两行（每行 ≤4 字），`cover.image_layout = {center_x:0.5, top:332, width:720, font_size:154, line_height:1.12, line_gap:0.08, letter_spacing:0.015}`；两行落在中栏「王文锋」正上方，第一行白、第二行香槟金，无暗蒙层。
3. **0.5s 快切 + 音频后移**：`cover.duration=0.5`，S001=0.00–0.50s；音轨 `adelay=500|500,apad=pad_dur=0.1`，S002 起所有镜头、字幕、动画、音效时间 +0.5s；**所有真人镜（含 `side_presenter` 小窗 / 全屏 / 片尾）的 `mediaStart = scene.start − 0.5`**，保证口型与声音同步（R-39）。
4. **悬浮小框**：`layout_policy.mode="float_presenter_16x9"`，`presenter.box={width_px:312,height_px:555,top_px:156,margin_px:68}`；看板镜设 `content.side_presenter=true` 与 `presenter_side="left|right"` 左右交替；b-roll 不叠小框。
5. **身份文字**：`presenter.credentials` 固定 5 行（`@海峡旅者王文锋AI` / `•福建海峡高速旅游公司总经理` / `•16年两岸文旅运营服务经验` / `•飞书认证FDE-AI交付工程师` / `•AI智能体应用工程师（高级）`）；首行 26px 金色加粗，其余 22px 白；`paddingLeft=0` 贴小框左边缘；渲染后放大核对不溢出、不压字幕。
6. **尾帧图**：新增 S061 `ending`，`ending={enabled:true, image_src:"media_h15_v3/end_card_2730x1536.png", image_hold_seconds:1.0, no_fade:true}`；整屏覆盖、隐藏导航/字幕、无淡出。
7. **验收**：`validate_storyboard.py` 通过 → `render_video.py --video-bitrate 6M` → `quality_check.py` 100/100 硬指标全过 → 抽帧核对 0.0/0.4/0.55/0.8s 以及尾帧段 217.75/218.5s；`Cover.tsx` 已含 0.08–0.30s 第二行快速亮起，`Video.tsx` 仅在对应 mode / image_src 下启用这些能力，竖屏路径保持原样。

---

## V2.9 竖屏固定尾帧图执行清单（2026-12-25 · R-30）

1. **固定底图**：使用 `assets/vertical_ending_master_1536x2730.png`（1536×2730）；复制到项目 `work/media_v_tail/vertical_ending_master_1536x2730.png`，storyboard 的尾帧镜头 `content.image_src` 与 `ending.image_src` 都写这个相对路径。不得改图中文字、重排或加蒙层。
2. **时机**：尾帧起点 = **最后一句口播结束点**（最后一条字幕 `end`）。此前片尾全屏真人保持到该时刻，不得提前盖住最后一句。
3. **分镜拆两段**：原 `ending`（`content.full_presenter=true`）end 改为最后字幕结束点；紧接新增 `ending` 尾帧镜头：`visual_type="ending"`、`content.image_src="media_v_tail/vertical_ending_master_1536x2730.png"`（不设 full_presenter）、`sfx=[]`、无字幕、无动画，start=最后字幕结束，end=成片结束；同时写 `ending={"enabled":true,"image_src":"media_v_tail/vertical_ending_master_1536x2730.png","image_start":last_sub_end,"image_hold_seconds":1.0,"no_fade":true}`。
4. **停留时长**：尾帧整屏静止 ≥1.0s；若最后一句结束距片尾不足 1.0s，静音补尾/延长片尾到 ≥1.0s。
5. **画面覆盖**：尾帧图整屏 cover 1080×1920；导航、字幕、爆款标题、关注胶囊、淡出全部关闭；音频最后一句后静音。
6. **验收**：抽帧最后一句结束前 0.2s（全屏真人/原内容仍在）与结束后 0.1–0.2s（固定尾帧图整屏、无覆盖层）；尾帧段中段抽 1 帧；`quality_check.py` 100/100 硬指标全过。横屏仍按 R-29 用 2730×1536 横版尾帧，不可混用。

---

## V2.10 主公指定素材总库优先执行清单（2026-12-25 · R-31）

1. **最高优先级库**：任何人要素材（视频/图片），第一步先列 `https://my.feishu.cn/drive/folder/Oywtf53i8l7Gg8dxV7WcJyWAncg`（folder token `Oywtf53i8l7Gg8dxV7WcJyWAncg`）及其子文件夹 `01_自有素材（主公上传）`（`QPrNf1PwClCTyydPsjJcKBNwnCc`）、`02_图库素材（Pexels等）`（`HrttfP9LGljICZd5nsmc2fZTn2c`）、`03_个人形象`（`Q7pgfNa4pl3EaadYv3PcNPB0nCc`）；看是否有新增视频/图片；用 `lark-cli drive files list` 逐层遍历，必要时 `drive +download` 拉取候选。
2. **调用顺序**：① 主公指定素材总库 → ② 本地 `assets/library`（`source=feishu_priority` 条目前置；镜像条数以 `index.json` 为准，2026-12-28 在线盘点总库 root 119 / 01 90 / 02 0 / 03 2）→ ③ 既有飞书 03_素材库 → ④ 以上确无匹配才外取并登记入库；无匹配须按 R-33 留痕。
3. **先语义匹配**：选材必须与所在镜头的口播/字幕语义对应（主体、动作、场景一致）；不要因为库里有素材就硬塞。图片/视频类型也按镜头需要匹配（动态镜头用视频、静帧/照片镜头用图片）。
4. **横竖版严格匹配**：竖屏 9:16 成片只用竖版素材（height > width）；横屏 16:9 成片只用横版素材（width > height）；以实际像素宽高为准，不看文件名猜；禁止横裁竖/竖裁横（除主公明确同意）。
5. **检索命令**：`python3 scripts/library_search.py --query "关键词" --kind video|image|any --orientation vertical|horizontal`。脚本已加入 `--orientation` 筛选；`source=feishu_priority` 在未使用前提下排最前；输出含 `orientation/w/h/original_name/source`。
6. **登记**：分镜 `content.license_id` 与 `10_素材授权台账.csv` 写清 id、source、original_name、feishu_file_token、w/h、orientation、语义匹配说明；每期仍遵守 R-26 同一素材片内唯一不重复。若总库无匹配，另存 `library_inventory.json`（盘点数量与结论）与抽检拼图 `library_sheet.jpg`。
