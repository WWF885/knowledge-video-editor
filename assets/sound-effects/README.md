# assets/sound-effects · 音效库（V1.4）

6 个转场/强调音效，**全部由 `scripts/gen_sfx.py` 用 numpy 现场合成**（48kHz 单声道 16-bit），
无外部素材、无版权风险，按 CC0 使用。

| 文件 | 时长 | 用途（add_sfx.py 的规则映射） |
| --- | --- | --- |
| `whoosh.wav` | 0.55s | 章节转场（chapter） |
| `pop.wav` | 0.18s | 卡片/图表入场（card / chart） |
| `soft_impact.wav` | 0.42s | 关键词落位（keyword / icon_story） |
| `tick.wav` | 0.05s | 数字滚动（number_roll，连响 3 下） |
| `click.wav` | 0.06s | UI 轻点（备选） |
| `soft_emphasis.wav` | 0.65s | 收尾强调（ending） |

![预览](.preview.png)  <!-- 无预览图时忽略此行 -->

## 为什么不入库 wav

`.gitignore` 里 `assets/sound-effects/*.wav` 是忽略的：二进制不入库，仓库保持轻（6 个 wav 约 217KB）。
需要时按下面任一方式现生成，**`add_sfx.py` 检测缺文件时也会自动调用生成**。

```bash
python3 scripts/gen_sfx.py            # 缺哪个补哪个（幂等）
python3 scripts/gen_sfx.py --force    # 全部重合成
```

## 混音规则（默认）

- 密度：同 10s ≤ 3 个，最小间隔 2.6s
- 混音后统一 `amix → alimiter(0.98) → loudnorm(I=-16, TP=-1.5)`
- 音效只叠在音轨上，画面始终 `-c:v copy`，不重编码
