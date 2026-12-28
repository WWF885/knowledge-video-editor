# assets · 素材说明

仓库里**不打包**字体、图标、音乐、音效的二进制文件（体积大、授权各异）。这里只说明放什么、怎么放、怎么登记。

## fonts/

必需的中文字体（任选其一，放进去即可）：

| 字体 | 用途 | 授权 |
|---|---|---|
| 思源黑体 Source Han Sans SC（Heavy / Bold） | 封面、标题、字幕 | SIL OFL 1.1，可商用 |
| 阿里巴巴普惠体 Bold | 标题替代 | 免费商用 |
| 思源宋体 Source Han Serif SC | 珍珠墨绿主题标题 | SIL OFL 1.1 |

放好之后，`config/*.json` 里的 `font_family` 与之一致，Remotion 才能正确回退。

## icons/

线性图标建议统一风格（stroke 2px、24×24 视框），放 SVG 原名即可。示例命名：`flow.svg`、`chart.svg`、`quote.svg`。

## music/

BGM 放在这里，并在 `CREDITS.md` 登记。**禁止**：来源不明、平台爆款、有明显旋律记忆点的流行曲。

## sound-effects/

本 Skill 需要的音效清单：

| 文件 | 对应 sfx name | 说明 |
|---|---|---|
| `soft_impact.wav` | `soft_impact` | 封面轻击 |
| `click.wav` | `click` | 关键词出现 |
| `pop.wav` | `pop` | 卡片落位 |
| `whoosh.wav` | `whoosh` | 节点连线、过渡 |
| `tick.wav` | `tick` | 数字滚动 |
| `soft_emphasis.wav` | `soft_emphasis` | 结论强调 |

全部要求：44.1/48kHz、单声道、时长 0.1–1.0s、无版权争议。

## CREDITS.md 模板

```markdown
| 文件 | 类型 | 来源 | 授权 | 获取日期 |
|---|---|---|---|---|
| bgm_minimal_01.mp3 | BGM | 自购 · Artlist | 商用授权 | 2026-11-01 |
| whoosh.wav | 音效 | CC0 · freesound #xxxxx | CC0 | 2026-11-01 |
```


## 横屏首帧底图（2026-12-24 起）

- `horizontal_first_frame_master_2730x1536.png`：横屏 16:9 v3 默认三联高清底图（2730×1536，红印版：左「海峡旅者」红印 + 海峡号、中紫蓝海天 + 金色「王文锋」、右 AI 光脑）。项目里复制为 `work/media_h15_v3/cover_master_2730x1536.png` 并在 storyboard 的 `cover.image_src` 引用；标题位置用 `cover.image_layout`，不要改底图。
- 主公后续若再换首帧底图，先更新该文件与 `references/03_首帧封面规范.md`，再重出 0–0.5s 封面段（`--frames=0-14`）与 `02_首帧封面.png`，无需重渲全片。

## 竖屏固定尾帧图（2026-12-25 起 · R-30；2026-12-28 锁定 · R-32）

- `vertical_ending_master_1536x2730.png`：竖屏 9:16 成片固定尾帧唯一主图（1536×2730，主公 2026-12-25 上传、2026-12-28 再次确认）。红印「海峡旅者」+「王文锋AI」+ 海峡号/AI 光脑 +「感谢关注 点赞收藏」。
- 用法：最后一句口播说完（最后一条字幕结束）后，项目内复制为 `work/media_v_tail/vertical_ending_master_1536x2730.png` 并在尾帧 `ending` 镜头 `content.image_src` / `storyboard.ending.image_src` 引用；整屏静止至片尾、至少 1.0s，无导航/字幕/爆款标题/关注胶囊/蒙层/淡出。
- 最后一句字幕结束前不得出现 1 帧尾帧；若“最后看板 + 片尾全屏真人 + 尾帧”合并超 10s 无配图，按 R-35 在最后看板与片尾全屏真人之间补 2.8–3.2s CTA b-roll，尾帧起点仍为 `last_subtitle.end`。
- 不得替换、改写图中文字或重排；横屏尾帧仍用横版 2730×1536，不与本图混用。
