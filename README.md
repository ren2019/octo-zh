# Octo 中文对照阅读器
非官方阅读工具，供研究 Jeff Steinbok 的 Octo 个人 OpenClaw 实例。仓库及站点托管的文件不包含上游正文、图片或预生成译稿。文档正文由读者浏览器直接向上游已公开的 GitHub Markdown 文件请求，翻译使用桌面 Chrome 自带的 Translator API；不依赖服务端、代理或 API key。上游原文及应用名称归其各自权利人。

- `docs/catalog.js`：上游提交、文档路径与导航标题。
- `docs/`：静态站。GitHub Pages 选择发布分支 `main` 和目录 `/docs`，无需 Jekyll、令牌或私有仓库。
- 本地预览：`python3 -m http.server 8765 -d docs`，打开 `http://localhost:8765/`。浏览器需能访问 raw.githubusercontent.com。
- 更新上游：先审阅新的提交和文档目录，再更新 catalog 中的提交及路径，并检查正文、嵌套链接和三种阅读模式。不要自动发布上游内容。图表、样式、部分 Jekyll 生成内容以原站为准。
- 译文由当前浏览器临时生成，刷新会重置。英文或原站模式不要求翻译语言包，可在不支持 Translator API 的设备上使用。
- 自带两个 JS 库的许可证见 `docs/vendor/`。
