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
| `pixabay` | `scripts/fetch_images.py --query "…"`（需环境变量 `PIXABAY_API_KEY`）或 `scripts/fetch_videos.py --query "…"` | Pixabay Content License 可商用；画面默认可不署名，台账必须留作者 / 原链接 / license |

## index.json 条目字段

```json
{
  "id": "pixabay-1234567",
  "file": "images/pixabay-1234567.jpg",
  "source": "pixabay",
  "author": "John Doe",
  "author_url": "https://pixabay.com/users/johndoe-123/",
  "page_url": "https://pixabay.com/photos/…-1234567/",
  "license": "Pixabay Content License",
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
