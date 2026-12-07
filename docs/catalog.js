// 目录结构与上游 octo.steinbok.net（just-the-docs）保持一致：
// 顶层按 nav_order 排序；子页用 parent 归组；exclude=true 的页面对应上游 nav_exclude，
// 不出现在左侧导航，但仍可通过正文链接或搜索访问。
window.OCTO_CATALOG = {
  "sha": "9e77ab30acf68f79a5757221ded66a17533bacde",
  "pages": [
    { "id": "index", "title": "首页", "en": "Home", "nav": 1 },
    { "id": "agents-channels", "title": "智能体与频道", "en": "Agents & Channels", "nav": 2 },
    { "id": "memory", "title": "记忆", "en": "Memory", "nav": 3 },
    { "id": "models", "title": "模型", "en": "Models", "nav": 4 },
    { "id": "decision-models", "title": "决策模型", "en": "Decision Models", "parent": "models", "nav": 1 },
    { "id": "harness", "title": "工程工作流", "en": "Engineering Harness", "nav": 5 },
    { "id": "harness/robots", "title": "机器人", "en": "Robots", "parent": "harness", "nav": 1 },
    { "id": "security-model", "title": "安全模型", "en": "Security Model", "parent": "harness", "nav": 2 },
    { "id": "healthcheck", "title": "健康检查", "en": "Health Check", "parent": "harness", "nav": 3 },
    { "id": "connection-watch", "title": "连接监测", "en": "Connection Watcher", "parent": "harness", "nav": 4 },
    { "id": "external-integrations", "title": "外部集成", "en": "External Integrations", "nav": 6 },
    { "id": "mcp", "title": "Octo MCP", "en": "Octo MCP: Octo for other agents", "parent": "external-integrations", "nav": 1 },
    { "id": "mcp-workos", "title": "WorkOS 设置", "en": "WorkOS Setup", "parent": "mcp", "nav": 1 },
    { "id": "mcp-chatgpt", "title": "ChatGPT 连接器", "en": "ChatGPT Connector", "parent": "mcp", "nav": 2 },
    { "id": "connected-apps", "title": "已连接的应用", "en": "Connected Apps", "parent": "external-integrations", "nav": 2 },
    { "id": "hassonic", "title": "Hassonic", "en": "Hassonic", "parent": "connected-apps", "nav": 1 },
    { "id": "hooks", "title": "钩子", "en": "Hooks", "parent": "external-integrations", "nav": 3 },
    { "id": "plugins", "title": "插件", "en": "Plugins", "nav": 7 },
    { "id": "skills", "title": "技能", "en": "Skills", "nav": 8 },
    { "id": "clis", "title": "命令行工具", "en": "CLI Tools", "nav": 9 },
    { "id": "services", "title": "服务", "en": "Services", "nav": 10 },
    { "id": "services/obsidian-indexer", "title": "Obsidian 库索引器", "en": "Obsidian Vault Indexer", "parent": "services", "nav": 2 },
    { "id": "services/webhook-proxy", "title": "Webhook 代理", "en": "Webhook Proxy", "parent": "services", "nav": 3 },
    { "id": "services/mcp-bridge", "title": "MCP 桥接器", "en": "MCP Bridge", "parent": "services", "nav": 4 },
    { "id": "services/fastmail-sse", "title": "FastMail SSE", "en": "FastMail SSE", "parent": "services", "nav": 5 },
    { "id": "scheduled-tasks", "title": "定时任务", "en": "Scheduled Tasks", "nav": 11 },
    { "id": "about-docs", "title": "关于文档", "en": "About These Docs", "nav": 12 },
    { "id": "release-notes", "title": "发布说明", "en": "Release Notes", "nav": 13 },

    { "id": "plugins/approval-gate", "title": "Approval Gate", "en": "Approval Gate", "exclude": true },
    { "id": "plugins/config-backup", "title": "Config Backup", "en": "Config Backup", "exclude": true },
    { "id": "plugins/family-request-gate", "title": "Family Request Gate", "en": "Family Request Gate", "exclude": true },
    { "id": "plugins/github", "title": "GitHub", "en": "GitHub", "exclude": true },
    { "id": "plugins/hass-alert-gate", "title": "Hass Alert Gate", "en": "Hass Alert Gate", "exclude": true },
    { "id": "plugins/hass-guard", "title": "Hass Guard", "en": "Hass Guard", "exclude": true },
    { "id": "plugins/heartbeat-gate", "title": "Heartbeat Gate", "en": "Heartbeat Gate", "exclude": true },
    { "id": "plugins/mail-notify-gate", "title": "Mail Notify Gate", "en": "Mail Notify Gate", "exclude": true },
    { "id": "plugins/orca-send", "title": "Orca Send", "en": "Orca Send", "exclude": true },
    { "id": "plugins/usps-mail-gate", "title": "USPS Mail Gate", "en": "USPS Mail Gate", "exclude": true },

    { "id": "skills/agent-review", "title": "Agent Review", "en": "Agent Review", "exclude": true },
    { "id": "skills/ha-smb", "title": "HA SMB", "en": "HA SMB", "exclude": true },
    { "id": "skills/usage-report", "title": "Usage Report", "en": "Usage Report", "exclude": true },

    { "id": "releases/2026-03", "title": "2026 年 3 月", "en": "Release Notes: March 2026", "exclude": true },
    { "id": "releases/2026-04", "title": "2026 年 4 月", "en": "Release Notes: April 2026", "exclude": true },
    { "id": "releases/2026-05", "title": "2026 年 5 月", "en": "Release Notes: May 2026", "exclude": true },
    { "id": "releases/2026-06", "title": "2026 年 6 月", "en": "Release Notes: June 2026", "exclude": true },
    { "id": "releases/2026-07", "title": "2026 年 7 月", "en": "Release Notes: July 2026", "exclude": true },
    { "id": "releases/2026-10", "title": "2026 年 10 月", "en": "Release Notes: October 2026", "exclude": true },
    { "id": "releases/2026-11", "title": "2026 年 11 月", "en": "Release Notes: November 2026", "exclude": true },

    { "id": "hooks/hass-hooks", "title": "Home Assistant 事件", "en": "Home Assistant Events", "exclude": true }
  ]
};
