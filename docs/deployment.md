# 部署 · Octo 中文阅读器

## Home Lab 静态托管

| 项 | 值 |
|---|---|
| `app_id` | `octo-docs` |
| 标准 URL | https://apps.renzhen.me/octo-docs/ |
| 部署目标 | `home-web-gateway`（mini Tart 虚机 · Home Web Gateway） |
| 应用名称 | Octo 中文阅读器 |
| 负责人 | `renzhen` |
| 复核日期 | 2027-03-07（到期决定续留或撤回） |
| 来源版本 | `octo-zh@16e529a` |
| 产物 SHA-256 | `79971a88d7215f9510230cf377660cbadb4edf2ebfcf83d89ac6692d5058d04d` |
| 操作 ID | `06feb434-316d-4d07-a7a0-0b2306494771` |
| 登记状态 | `published`（台账 `read_back`） |

**访问范围**：LAN 内 `Ginkgo`、`TPLEO` 免登录；Tailnet 经家庭登录的批准设备（`https://auth.renzhen.me/auth/`）；不公网。

## 构建与发布

```bash
# 构建单个自包含 HTML（内联全部 JS/CSS/中英文内容/图片/Mermaid 库）
node scripts/build-single-html.mjs        # → dist/octo-docs.html

# 首发（已完成的操作）
home-lab-publish static plan  --name "Octo 中文阅读器" --owner renzhen \
  --review-on 2027-03-07 --app-id octo-docs --source "octo-zh@16e529a" dist/octo-docs.html
home-lab-publish static publish ... --approved-plan <plan_sha256> --expected-version <html_sha256> ...

# 台账查询
home-lab-publish static status --app-id octo-docs
```

后续内容更新用 `home-lab-publish static update`（依据已有登记选择目标）。

## 验收记录（2026-12-07）

- 台账 `published`，version 与产物 SHA-256 一致，operation_id 一致。
- 线上 `HTTP 200`，线上 HTML SHA-256 与产物完全一致。
- LAN 验证 `200`（摘要一致）；Tailnet 匿名 `302` 跳 `https://auth.renzhen.me/auth/`。
- 页面功能：中文连续阅读（无逐段标签）、点击段落展开英文、Mermaid 成图、三模式切换、导航 28 项，均正常；运行时 0 外部请求。
- 待补验：Tailnet 登录后的实际可用性（依赖机主设备/账号，首发未覆盖）。
