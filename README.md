# wechat-miniprogram-skill

可复用的微信小程序连接、截图与交互验证 Skill，支持原生小程序和 uni-app 等编译型项目。

## 安装

将本仓库 `skills/wechat-miniapp-visual-validation` 文件夹复制到目标项目的 `.codex/skills/`，或用户目录的 `.codex/skills/`。重启或新建 Codex 会话以加载 Skill。

也可以将仓库克隆后保留在固定位置，按 SKILL.md 手动执行。

## 使用

告诉 Codex：使用 $wechat-miniapp-visual-validation 验证当前小程序页面和交互，并保存、查看截图。

前提：已安装并登录微信开发者工具、启用服务端口、项目可正常编译，目标项目可解析 miniprogram-automator 开发依赖。

从目标项目根目录运行：

```powershell
node '<Skill安装目录>/scripts/inspect-miniapp.cjs'
```

默认连接 ws://127.0.0.1:9420，默认保存 artifacts/latest.png。脚本只连接现有自动化服务；构建、开启自动化与实际查看截图由 Skill 工作流完成。

| 环境变量 | 默认值 |
| --- | --- |
| WECHAT_AUTOMATOR_ENDPOINT | ws://127.0.0.1:9420 |
| WECHAT_SCREENSHOT_PATH | artifacts/latest.png（相对当前工作目录） |
| WECHAT_TIMEOUT_MS | 15000（每阶段） |

完整流程和故障排查见 [SKILL.md](skills/wechat-miniapp-visual-validation/SKILL.md)。不包含任何原项目源码、固定本机路径或登录凭据。截图和交互仍需在实际开发者工具环境验证。
