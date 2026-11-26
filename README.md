# dsh-mcp-tools-panel

**简体中文** · [English](./README.en.md)

一个 DeepSeek Harness（DSH）插件：在左侧栏提供一个面板，列出当前 profile 里挂载的所有 MCP 连接，并给每一个配上独立的开关。

DSH 会把每个 MCP 服务器挂成普通的 Loader 条目，所以官方唯一的开关位置是插件列表——那里有几百行，每加一个 MCP 服务器就多一条要找。这个面板把它们收在一处。

## 为什么需要它

一个 MCP 服务器会把它全部的工具列表带进每个会话的提示词。体积大的服务器代价很直观：REA MCP 服务器提供 229 个工具，约 340 KB 工具定义，折合 8.7 万 token 左右——新会话的第一轮必须为它做一次完整的 prefill。

不需要它的时候能关掉，就是「3 秒出第一个字」和「15 秒才出第一个字」的差别。

## 安装

在 DSH 左侧栏打开 **插件 → 添加插件**，粘贴：

```
github:sleepray/dsh-mcp-tools-panel
```

装的是默认分支的最新提交。桌面版没有 `dsh` 命令行，走这个界面即可；想升级时卸下重装。

**固定版本**：在末尾加上 `#` 和完整 commit，DSH 会把它标记为可更新，之后能从插件页升级：

```
github:sleepray/dsh-mcp-tools-panel#f604cb5bdf913e15ca4564012abd26b8e5fe2406
```

带 CLI 的部署也可以直接执行：

```bash
dsh plugin add github:sleepray/dsh-mcp-tools-panel --profile desktop
```

要求 DSH `>=0.2.1-rc.5 <0.3.0`。

## 面板做了什么

- 列出所有模块为 `@deepseek-ai/dsh-mcp-client` 的 Loader 条目；
- 显示条目名（`mcp-rea`、`mcp-github`……）、所属模块，以及从 profile 实时读取的保存状态；
- 通过 profile 自己的 `pluginManager.setPluginEnabled(entryId, next)` Remote 切换条目——和插件管理器执行的是同一个操作；
- 每次切换后重新读取 profile，所以徽标显示的是已保存的状态，而不是刚刚请求的状态；
- 如实转述插件管理器的结果：已应用、需要重启、被更高优先级配置覆盖、或已取消。

开关改变的是**后续**会话组装的内容。已经开始的会话保持它当初加载的工具列表。

面板不新增工具、不提供服务、也不自己存状态，profile 配置始终是唯一事实来源。

## 已知限制

- **不显示工具数量。** plugin-manager Remote 只暴露条目身份和启用状态，不提供某个连接对外公布的工具有多少个。要显示这个数字需要 Host 侧补接口。
- **只覆盖 plugin-manager 的行。** 由已安装插件在运行时注册、而非由 profile 配置行挂载的服务器，在这里可能无法定位；那一行会提示无法切换。
- **DSH 自己管理的条目是只读的**，在面板里保持禁用。

## 卸载

在插件页移除，或执行：

```bash
dsh plugin remove dsh-mcp-tools-panel --profile desktop
```

移除面板不会改变任何 MCP 连接的启用状态。

## 许可证

MIT
