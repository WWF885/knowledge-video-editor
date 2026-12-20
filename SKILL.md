---
name: knowledge-video-editor
description: 知识型口播智能剪辑（Knowledge Video Editor）V2.0。当用户上传或指定一段未剪辑的真人/数字人口播视频，要求做自动精剪、知识可视化包装、加中英双语字幕、生成封面帧、输出横屏 16:9 或竖屏 9:16 成片时使用。适用于知识科普、工具实操、商业分析、观点表达、故事分享、行业解读六类内容。V2.0 默认「思源宋体正文」、竖屏「看板优先」模式（4:3 真人小框、8–10s 看板块、看板与 b-roll 交替、b-roll 四种文字排版、片尾全屏真人、Pixabay 授权台账与画面零署名）；内置 22+ 视觉组件、两套高级配色、动态导航与常驻爆款标题、三式转场、布局驱动头像、字幕高亮、音效库与自动质检。也适用于“帮我剪口播视频”“把口播做成知识视频”“视频剪辑自动化”“批量剪辑”“生成封面首帧”等场景。
version: 2.0.0
license: MIT
---

# Knowledge Video Editor · 知识型口播智能剪辑 V2.0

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
5. **素材必须可授权。** 图库素材必须登记 `assets/library/index.json` 且 `verified=true`；不明来源素材一律不用。

---

## 三、V2.0 默认视觉标准（先记住这 8 条）

| # | 标准 | 适用 |
|---|---|---|
| 1 | **全片统一「思源宋体正文」**：`Noto Serif CJK SC, Source Han Serif SC, Noto Serif SC, Songti SC, serif`；封面/爆款标题同体（900 字重） | 双主题、全片全部文字层 |
| 2 | **竖屏默认 `board_first_2026-12-20`**：封面 → 开场全屏真人 1 次（S002）→ 看板块与 b-roll 交替 → 片尾全屏真人 | 9:16 主模式 |
| 3 | **看板段 8–10s，全员 4:3（221×295）真人小框 above_sub**；每段至少覆盖 1 条完整字幕；看板内容按语义用 5 类以上组件（keyword / cards / compare / flow_steps / citation 等） | 看板块 |
| 4 | **素材镜头一律 `badge_off=true`，绝不与小框同屏**；b-roll 文字 4 种版式按段轮换：左下 / 左上 / 右下 / 居中玻璃卡片，同一素材内固定 | b-roll / photo |
| 5 | **顶部导航 2–4 个简短段落描述**（每段 2–6 字）+ 每章爆款标题；封面期间隐藏；竖屏显示导航条 | 导航 |
| 6 | **每期按内容匹配拉取全新 Pixabay 竖屏素材，与往期 0 重叠**；画面默认 0 署名（`show_credit=true` 才显示），作者 / 原链接 / license / sha256 全部入台账 | 素材 |
| 7 | **片尾全屏真人整幅露出**（`ending.content.full_presenter=true`）+ 关注胶囊 + 0.7s 淡出；不再用圆头像收尾 | 片尾 |
| 8 | **成片规格**：1080×1920 / 30fps / 视频码率 ≥ 4 Mbps（默认 `--video-bitrate 6M`）；中英字幕 0 溢出 | 输出 |

### 3.1 时长模板（R-19 / R-20 / R-21 沉淀）

| 时长 | 导航 | 看板 | b-roll | 备注 |
|---|---|---|---|---|
| **20–30s 短视频** | 3 段 | 1 个 8–10s 看板块（内拆 2 个看板形态，如 cards + flow_steps） | 3 段（1.9–3.9s；3 种文字版式） | 片尾全屏真人 2.6s+；开场全屏真人 2s |
| **180–200s 长口播** | 4 段 | 12 个（10 个 9.0s + 4:3 小框；如 8.4s / 8.0s 收尾） | 13 段（3.0–6.2s，24 素材 / 47 镜，4 版式） | 最长无 b-roll 空档 9.0s；可删除第二轮重复 CTA 与气口 |
| **标准长片 240s+** | 4 段 | 12–18 个（8–10s/块） | 与看板交替，单段 ≤12.5s | 全片 3 秒 ≥0.78 镜；QC 100/100·19/19 |

**两种硬节奏**：首段 b-roll 不晚于第 6 秒出现；最后一段 b-roll 贴近片尾（距成片结束 ≤10s），否则 QC 的“配图节奏”会判失败。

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
| 13 | 质检与修复（19 项硬指标 / 100 分） | `08_自动质检报告.md` | `quality_check.py` |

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
9. **质检 < 90 必须自动定位并修复**；QC 必须先达到 **100/100、硬指标 19/19** 再交付。
10. **素材必须授权可查**：`license_id` 必须存在于 `assets/library/index.json` 且 `verified=true`。
11. **看板优先模式（`layout_policy.mode = board_first_2026-12-20`）**：
    - 开场全屏真人只允许 1 次且在 S002；片尾 `ending.content.full_presenter=true`。
    - 所有知识看板必须 `content.badge_slot="above_sub"`；连续小框段必须 **8–10s** 且至少覆盖一条完整字幕。
    - 所有 `broll/photo` 必须 `content.badge_off=true` 且不得设 `above_sub`；**素材与小框同屏 0 处**。
    - 看板/素材交替，**最长无 b-roll 空档 ≤10s**，**最长连续 b-roll ≤12.5s**；首段 b-roll ≤6s 开始，末段 b-roll 距片尾 ≤10s。
12. **4:3 小框取景**：竖屏 221×295（D=260，宽=0.85D，高=宽×4/3），位于字幕上方居中（底边 y≈1560）；框内必须同时露出**发顶 + 完整五官与下巴 + 双肩衣领**；肩线被切就降 `zoom`。上线前渲一帧静帧验收。
13. **b-roll 文字排版**：4 种版式（`bottom_left / top_left / bottom_right / center_card`），同一段素材内固定，换素材才换位置；画面默认不显示 Pixabay 署名（`show_credit=true` 才显示），署名/授权保留在台账与 `10_素材授权台账.csv`。
14. **看板组件不偷懒**：按内容语义选形态（两件事用 cards、产业链用 flow_steps 3 步带说明、对比用 compare、结论用 keyword/citation），一套片至少 5 种视觉形式；看板字号按全局 `T=×1.20` 放大，宁可减字不缩字号。
15. **视频码率 ≥4 Mbps**（竖屏 1080×1920 / 30fps / H.264，默认 `--video-bitrate 6M`）；原片低于 1080p 时上采样并如实提示清晰度受源片限制。
16. **素材每期全新且不重叠**：往期用过的 Pixabay ID 不复用；检索时用 `fetch_videos.py --unused`，下载加 `--episode T-xx`；每期交付 `10_素材授权台账.csv`。
17. **精剪与字幕**：优先用 `faster-whisper medium` 转写并人工校正同音错字；长口播可删除重复 CTA 整段（如“如果你也想做…”第二轮）与气口，保留核心表达；字幕每条中文 ≤18 字、英文宽度实测不溢出。
18. **片尾全屏真人**：`EndingCard` 全屏 `objectFit: cover` + 上下柔光压暗 + 关注胶囊（位于字幕上方，不挡脸）+ 末 0.7s 淡出；片尾不再显示圆头像 / 预告大字卡。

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
├── VERSION                  # 2.0.0
├── V2.0变更说明.md           # 本次迭代说明
├── references/              # 10 份细则
├── config/                  # 主题 / 比例 / 安全区 / Schema
├── scripts/                 # 14 个可执行脚本（含 fetch_videos.py）
├── templates/remotion/      # 可视化渲染引擎（React 组件）
├── assets/                  # 音效 / 封面参考 / library 台账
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

# 5. 搜索 / 下载 Pixabay 竖屏新素材（不登记已用）
python3 scripts/fetch_videos.py --query "coastal lighthouse" --search --orientation vertical --unused --limit 12
python3 scripts/fetch_videos.py --query "coastal lighthouse" --id 380558 --episode T-05 --normalize-dir work/media_broll_v5

# 6. 校验分镜
python3 scripts/validate_storyboard.py --storyboard work/storyboard.json --fix-suggest

# 7. 渲染（含首帧封面导出；默认 6 Mbps）
python3 scripts/render_video.py --storyboard work/storyboard.json \
  --audio work/edited.mp4 --out output/01_最终成片.mp4 --cover output/02_首帧封面.png --video-bitrate 6M

# 8. 质检（board_first 模式 19 项硬指标）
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