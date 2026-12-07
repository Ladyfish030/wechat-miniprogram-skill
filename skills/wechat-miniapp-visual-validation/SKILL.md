---
name: wechat-miniapp-visual-validation
description: 在微信开发者工具中连接现有小程序，截图并验证页面和交互。用于原生微信小程序及 uni-app 等编译型项目的 UI 调试。
---

# 微信小程序可视化验证

先读取项目说明、package.json 和编译配置，确定源码、构建命令、编译目录与现有交互测试。沿用现有项目，不重新初始化，不直接修改编译产物。

## 工作流程

1. 执行项目实际提供的类型检查和微信构建；原生项目没有构建步骤时说明情况。uni-app 常用 `npm run typecheck`、`npm run build:mp-weixin`，编译目录以项目配置为准，不能假定 dev 或 build。
2. 检查开发者工具进程、本地服务端口和目标项目。优先复用已运行实例。从当前机器开发者工具用户数据目录的 `.ide` 文件读取端口，不硬编码安装路径、用户标识或 IDE 端口。无法发现时询问实际路径或端口。
3. 将目标编译目录转换为绝对路径，调用本地 IDE 服务开启自动化（PowerShell 示例）：

```powershell
$compiledProject = (Resolve-Path '<实际小程序目录>').Path
$projectQuery = [uri]::EscapeDataString($compiledProject)
$idePort = <实际 IDE 服务端口>
Invoke-RestMethod -Uri "http://127.0.0.1:${idePort}/auto?project=$projectQuery&port=9420" -TimeoutSec 45
```

使用 `project` 参数；部分版本不接受 `projectpath`。失败时核对当前版本接口与项目，不反复打开窗口。IDE 服务未启用时引导用户启用开发者工具服务端口。

4. 从目标项目根目录运行本 Skill 的截图脚本（脚本路径替换为实际安装路径）：

```powershell
node '<skill目录>/scripts/inspect-miniapp.cjs'
```

脚本从当前项目解析 `miniprogram-automator`。缺失时遵循项目包管理器添加开发依赖；不要重建 package.json。环境变量 `WECHAT_AUTOMATOR_ENDPOINT`、`WECHAT_SCREENSHOT_PATH`、`WECHAT_TIMEOUT_MS` 分别覆盖连接地址、截图位置与每阶段超时。

5. 必须使用可用图片查看工具打开截图，检查布局、裁切、文字、空状态和底部导航。构建或截图命令成功不能替代视觉检查。
6. 涉及交互时，复用或编写针对性自动化脚本，实际操作修改过的控件，断言可见文本或数据，并保存关键状态截图；验证跳转和返回。基础截图脚本不代表交互测试通过。
7. 汇报运行命令、截图路径、实际观察结果与未完成检查。保留截图，不提交包含用户信息的截图到公共仓库。

## 连接故障

- 连接拒绝：检查 IDE 进程、实际 IDE 端口与 9420 监听状态，再对目标项目执行 auto 接口。
- 超时或 barrier 错误：查看当前开发者工具用户数据目录中的 WeappLog；确认项目窗口有效，必要时重启一次并重连。
- 空白或外壳截图：核对项目路径与实际页面，不能报告通过。
- 页面路径读取失败但截图成功：保留截图，明确元数据未验证；重连后补验。

本流程不包含上传或发布小程序；此类操作需要用户另行授权。
