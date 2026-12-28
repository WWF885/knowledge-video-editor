# assets/library · 合规配图库（2026-12-20 起）

> 配图原则：**看板为主，配图当配菜**。一集 3–5 张，只用在开头 / 案例 / 章节封面 / 收尾。
> 无授权记录（LICENSE_TRACKER 查不到）的图片，`quality_check.py` 硬门禁止进片。

## 目录

```
assets/library/
├── images/               # 实际图片文件（jpg / png / webp，长边 ≥1080）
├── index.json            # 机器索引：query 命中用的 tags、作者、license、hash
├── LICENSE_TRACKER.md    # 授权台账（人工可读）
└── README.md
```

## 两条来源

| 来源 | 入口 | 说明 |
|---|---|---|
| `own` 自有素材 | 主公上传（飞书「03_素材库 / 01_自有素材」→ 同步到 `assets/library/own/`） | 自拍 / 自购 / 官方公开授权；最稳，尤其平潭实景 |
| `pexels` | `scripts/fetch_images.py --query "…"`（需环境变量 `PEXELS_API_KEY`） | Pexels License 可商用；不强制署名，但 **API 要求标注 "Photos provided by Pexels"**；不得用于商标 / 可识别人物商业关联 |

## index.json 条目字段

```json
{
  "id": "pexels-1234567",
  "file": "images/pexels-1234567.jpg",
  "source": "pexels",
  "author": "John Doe",
  "author_url": "https://www.pexels.com/@johndoe",
  "page_url": "https://www.pexels.com/photo/1234567/",
  "license": "Pexels License",
  "downloaded_at": "2026-12-20 14:00",
  "query": "travel planning",
  "tags": ["travel", "planning", "office"],
  "w": 1080, "h": 1920,
  "sha256": "…",
  "verified": true
}
```

## 红线（写死在 fetch_images.py 与 quality_check.py）

- 不用百度 / 谷歌 / 小红书 / 公众号截图等来源不明的图。
- 不含可识别品牌 logo、可识别人脸（误导性使用）、他人作品主体。
- 不把原图单独转卖 / 做商标；不将图库图当作「商品主图」销售。
- Pexels API：不绕过限流，默认 ≤200 次/小时、2 万次/月；结果缓存 24h。
- 上片必须记台账：来源、作者、原始链接、许可、下载时间、用在哪一镜。

---

## 优先调用：主公指定素材总库（2026-12-25 · R-31；2026-12-28 更新 R-33）

- 最高优先级飞书文件夹：`https://my.feishu.cn/drive/folder/Oywtf53i8l7Gg8dxV7WcJyWAncg`
  - `01_自有素材（主公上传）`：`QPrNf1PwClCTyydPsjJcKBNwnCc`
  - `02_图库素材（Pexels等）`：`HrttfP9LGljICZd5nsmc2fZTn2c`
  - `03_个人形象`：`Q7pgfNa4pl3EaadYv3PcNPB0nCc`
- 调用顺序：**主公指定素材总库 → 本地库 `feishu_priority` → 既有飞书 03_素材库 → 外取**；视频与图片都按此执行。
- 语义匹配：必须与该镜头口播/字幕语意对应；横竖版必须匹配：竖屏只用竖版素材、横屏只用横版素材（按实际 w/h，不只看文件名）。
- 2026-12-28 实测盘点：root 119 项（含 3 个子文件夹）／`01_自有素材` 90 项／`02_图库素材` 0 项／`03_个人形象` 2 项；竖屏候选多为王文锋本人商务场景并带「豆包AI生成」水印，与第三方讲者/工具教程不匹配，未选用。每期按当日实际盘点为准，不沿用旧数字。
- **总库审计留痕（R-33）**：盘点 root 与各子文件夹数量、抽检代表性素材（记录到 `library_inventory.json` + `library_sheet.jpg`）；无匹配时在 `06_素材与分镜清单.md` / `00_交付说明` 写明盘点数字、不匹配原因与替代来源，再外取并登记。
- 检索：`python3 scripts/library_search.py --query "海峡号 客船" --kind video --orientation horizontal`（`--orientation vertical|horizontal` 按 w/h 筛选，priority 条目排前）。
