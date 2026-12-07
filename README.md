# Octo 中文阅读器

非官方阅读工具，供研究 Jeff Steinbok 的 Octo 个人 OpenClaw 实例。上游原文及应用名称归其各自权利人。

**完全离线、自包含的静态站**：英文原文、图片、Mermaid 渲染库与中/英文内容全部本地化。无需外网、无需浏览器翻译、无需服务端、代理或 API key。

- `docs/catalog.js`：上游提交、文档路径与导航（与上游 just-the-docs 层级一致：顶层按 nav_order，子页按 parent，nav_exclude 不进导航）。
- `docs/zh/<id>.json`：预置中文译文，按“节”（标题分节）与英文原文一一对应。
- `docs/en/<id>.md`：英文原文（下载自上游，图片引用已改写为本地路径）。
- `docs/assets/`：原文引用的图片。
- `docs/vendor/`：第三方库（markdown-it、DOMPurify、Mermaid），许可证见各文件。
- `docs/`：静态站。GitHub Pages 选择发布分支 `main` 和目录 `/docs`，无需 Jekyll、令牌或私有仓库。
- 本地预览：`python3 -m http.server 8765 -d docs`，打开 `http://localhost:8765/`。**完全离线可用**——所有资源（含英文原文、图片、Mermaid 库）均为本地文件，运行时无任何外部请求。
- 阅读规则：默认只显示中文译文，英文原文隐藏。**点击任意段落可展开/收起该段英文原文**；顶部可切换“仅中文 / 中英对照 / 仅英文”。Mermaid 图表在中英文栏均渲染为图。
- 更新上游：审阅新提交与文档目录后，重新下载英文 md 与图片到 `docs/en/`、`docs/assets/`，更新 catalog 的提交与路径，并同步更新 `docs/zh/` 中文译文，保持逐节对应；检查正文、嵌套链接与三种阅读模式。不要自动发布上游内容。图表、样式、部分 Jekyll 生成内容以原站为准。
