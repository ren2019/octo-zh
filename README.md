# Octo 中文阅读器

非官方阅读工具，供研究 Jeff Steinbok 的 Octo 个人 OpenClaw 实例。仓库及站点托管的文件不包含上游正文、图片或预生成译稿。文档正文由读者浏览器直接向上游已公开的 GitHub Markdown 文件请求；中文译文为预置静态译文（`docs/zh/*.json`），**不依赖浏览器 Translator API、不依赖服务端、代理或 API key**。上游原文及应用名称归其各自权利人。

- `docs/catalog.js`：上游提交、文档路径与导航标题。
- `docs/zh/<id>.json`：各文档的预置中文译文（标题与正文段落），与英文段落一一对应。
- `docs/`：静态站。GitHub Pages 选择发布分支 `main` 和目录 `/docs`，无需 Jekyll、令牌或私有仓库。
- 本地预览：`python3 -m http.server 8765 -d docs`，打开 `http://localhost:8765/`。浏览器需联网：英文原文取自 raw.githubusercontent.com，Mermaid 渲染库取自 cdn.jsdelivr.net；中文译文为本地静态 JSON，离线也可阅读中文。
- 阅读规则：默认只显示中文译文，英文原文隐藏。**点击任意段落可展开/收起该段英文原文**；顶部可切换“仅中文 / 中英对照 / 仅英文”。
- 更新上游：先审阅新的提交和文档目录，再更新 catalog 中的提交及路径，并检查正文、嵌套链接和三种阅读模式。不要自动发布上游内容。图表、样式、部分 Jekyll 生成内容以原站为准。
- 自带两个 JS 库的许可证见 `docs/vendor/`。
