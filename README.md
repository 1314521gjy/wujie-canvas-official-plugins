# 无界画布 · 官方插件发行仓库

本仓是**发行面**（release artifacts），不是维护源。插件源码与开发在私有仓维护，本仓只承载画布「插件市场」可直接消费的产物。

## 维护源

- 插件维护仓（私有）：`1314521gjy/wujie-canvas-plugins` @ `5870082e3dcd111e7d0046b514504a4466833907`
- 构建输入归档（本机）：`C:/Users/Administrator/Documents/Qoder/2026-10-24/07842353-plugin-archive-20261201`（`tree/infinite-canvas/plugins/canvas/`、`tree/comfyui-gateway/plugins/`、`tree/infinite-canvas/web/public/plugins/`）
- 核心与运行框架（私有）：`1314521gjy/wujie-canvas-core`

逐插件的版本、产物与 sha256 见 [PROVENANCE.md](./PROVENANCE.md)。

## 目录

| 路径 | 内容 |
|---|---|
| `official-plugins.json` | 官方插件目录（schema 1）；`format=module` 指纯客户端插件（`<id>.js`），`format=package` 指插件包（`packages/<id>-<version>.zip`，必带 sha256） |
| `<id>.js` | 纯客户端插件的构建产物 |
| `packages/` | 混合型/工作流插件的安装包（zip 根含 plugin.json + client.entry + gateway.entry） |
| `icons/` | 官方目录图标 |

## 安装

画布「插件市场」读取本仓 `official-plugins.json`（raw 地址），按条目安装/更新。插件包由网关校验 sha256 后解压安装。

> 画布代码与运行框架不在本仓；本仓不包含任何核心源码。
