# PROVENANCE — 产物来源与校验

- 生成日期：2026-12-01
- 插件维护源：`1314521gjy/wujie-canvas-plugins` @ `5870082e3dcd111e7d0046b514504a4466833907`
- 构建输入归档：私有维护树（不在发行面公开）
- 生成方式：client js 取自归档 `tree/infinite-canvas/web/public/plugins/<id>.js`（逐文件 sha256 核对）；package zip 以归档内两侧插件清单（canvas plugin.json + gateway plugin.json）合并为根 plugin.json，装入 client 产物 `index.js` 与网关半边自身文件后打包。
- 已下架（不在本仓）：video-pilot、model-pilot（源移入归档 `_deleted/`，维护仓对应提交删除）。
- 不包含：任何核心源码（`comfyui-gateway/src`、`dist-core`、`tools`、`web/src`）、SDK/registry/template、基础模型家族声明（已并入核心）、`plugins/<id>` 源码目录。

## Mac 适配修订（2026-12-11）

为适配 macOS/Linux，重新打包以下 3 个插件（Windows 行为不变），产物 sha256 已同步至 official-plugins.json。下方表格仍为 2026-12-01 的原始快照，未随之更新。

| id | 版本 | 产物 | sha256 | 改动 |
|---|---|---|---|---|
| video-toolkit | 1.2.6 | packages/video-toolkit-1.2.6.zip | 88e8f77aaa64be74cd01bd79b1c1da892c0e9a329898979e65a29dff4a52dd14 | 插帧 ffprobe 探测候选平台感知 + 裸名 PATH 兜底 |
| workflow-h3 | 1.0.4 | packages/workflow-h3-1.0.4.zip | 5a4b344a1f15e1f5bb174e948b3e9d35f3ad34763daff013eb6a2ab9028d6da7 | prepare/videos ffprobe 探测候选平台感知 + 裸名 PATH 兜底 |
| model3d | 1.1.5 | packages/model3d-1.1.5.zip | 2bca7770c82854c7a0bbeef16998117a0a4a3c5002bde2311e01f690c9a7d5c0 | resolveScene3dPython 支持 venv/python3；报错文案跨平台 |

| id | 名称 | 版本 | 形态 | 产物 | sha256 | 来源（维护仓路径） |
|---|---|---|---|---|---|---|
| workflow-zimage | Z-Image Turbo（工作流） | 1.0.0 | package | packages/workflow-zimage-1.0.0.zip | 2819b4d03135b24a6d58fe50cf8e86b6935bddbd9b931f38c50b2e3d7f6eb6c7 | `plugins/canvas/workflow-zimage/` + `comfyui-gateway/plugins/workflow-zimage/` |
| workflow-moss | MOSS-Image（工作流） | 1.0.0 | package | packages/workflow-moss-1.0.0.zip | 8dad2bf95ac789084aa2585e9dd3a22b092a03cd9bf21f3c26e1f3df305c7d0a | `plugins/canvas/workflow-moss/` + `comfyui-gateway/plugins/workflow-moss/` |
| workflow-krea2 | Krea2（工作流） | 1.0.0 | package | packages/workflow-krea2-1.0.0.zip | 839bb6ab8e39caade2ba395683af1efc4feb28f4e86cbee52f926873edfb4cf6 | `plugins/canvas/workflow-krea2/` + `comfyui-gateway/plugins/workflow-krea2/` |
| workflow-qwen21 | Qwen Image 2.1（工作流） | 1.0.0 | package | packages/workflow-qwen21-1.0.0.zip | 54aa4e4166155a0e537549b8effc4ab4418630344a102ea6b1d25d11f5510e3d | `plugins/canvas/workflow-qwen21/` + `comfyui-gateway/plugins/workflow-qwen21/` |
| workflow-h3 | H3 视频（工作流） | 1.0.0 | package | packages/workflow-h3-1.0.0.zip | 278eed3c6b93ba9531b7540a51823bbaedd8e39b96198168563cddf0aa70045d | `plugins/canvas/workflow-h3/` + `comfyui-gateway/plugins/workflow-h3/` |
| workflow-h3image | H3-Image（工作流） | 1.0.0 | package | packages/workflow-h3image-1.0.0.zip | c813e1f51fc03e6e99b2a872659388f2c30f03c6783290156092d3028b985eb4 | `plugins/canvas/workflow-h3image/` + `comfyui-gateway/plugins/workflow-h3image/` |
| workflow-upscale | 超分（工作流） | 1.0.0 | package | packages/workflow-upscale-1.0.0.zip | f8a9c56592bc092e55b031c9a649b3f417877efd6678b8a9644c47200866cfc1 | `plugins/canvas/workflow-upscale/` + `comfyui-gateway/plugins/workflow-upscale/` |
| image-toolkit | 图片便捷工具包 | 1.0.2 | module | image-toolkit.js | e05ef2931e776a69b3a5cc061923513486b6677021d5cf20478baaab1ffe85a3 | `plugins/canvas/image-toolkit/` |
| video-toolkit | 视频便捷工具包 | 1.2.0 | package | packages/video-toolkit-1.2.0.zip | 0380a07595cf7b5dbfa7dd0c413ed1207fb5aefa548bd87f4296293e25764f44 | `plugins/canvas/video-toolkit/` + `comfyui-gateway/plugins/video-toolkit/` |
| video-toolkit-draft | 极速草稿 | 1.2.2 | package | packages/video-toolkit-draft-1.2.2.zip | f8ff38dd98f66735218b71644e481fa74b0226c2179ea7e9efc87fbea218a329 | `plugins/canvas/video-toolkit-draft/` + `comfyui-gateway/plugins/video-toolkit-draft/` |
| prompt-toolkit | 提示词优化与反推 | 1.0.1 | package | packages/prompt-toolkit-1.0.1.zip | 53a7cb255110442cda27de3c7d6c1a3bcc08010f2471b69574069546aca021bc | `plugins/canvas/prompt-toolkit/` + `comfyui-gateway/plugins/prompt-toolkit/` |
| selection-toolkit | 多选工具包 | 1.1.1 | module | selection-toolkit.js | f1b238c569a0cc0c25e729d28eee0a8299f1e4a0f2ee1951051831630b1ecc04 | `plugins/canvas/selection-toolkit/` |
| free-card | 自由卡片 | 1.0.0 | package | packages/free-card-1.0.0.zip | 9f8a7f1aee32d89aa8c71b45043180bc24d318bca1ce6eb8e2c589b70df8eb3b | `plugins/canvas/free-card/` + `comfyui-gateway/plugins/free-card/` |
| generation-preview | 生成预览 | 1.1.0 | package | packages/generation-preview-1.1.0.zip | 61f0b4df4b11246f14de8b844b20a1ad3b93fa2313aaf11979f5007e08da537a | `plugins/canvas/generation-preview/` + `comfyui-gateway/plugins/generation-preview/` |
| model3d | 3D 模型与场景 | 1.0.0 | package | packages/model3d-1.0.0.zip | 091d18f1a133d569438001304e7f5fcc9036f683d1d3c67a63d478b907d4c12b | `plugins/canvas/model3d/` + `comfyui-gateway/plugins/model3d/` |
| right-click-gestures | 中键手势操作 | 1.1.0 | module | right-click-gestures.js | 96b73d3d94addd0cc46ded96f4de8e468ba7a094b5ad2772a8dbe92601418caf | `plugins/canvas/right-click-gestures/` |
| comfyui-lora | LoRA 叠层 | 1.1.0 | module | comfyui-lora.js | 4cc1dded0ef1fe3ee904b03ca3ea95a40bbabfd09499846be573e8d00f49aaea | `plugins/canvas/comfyui-lora/` |
| dressup | 换装台 | 1.0.0 | package | packages/dressup-1.0.0.zip | bf47fa0003cee6cda69a774d0478b3354b9a58f5973ac7b67c3e325bb9fee5e0 | `plugins/canvas/dressup/` + `comfyui-gateway/plugins/dressup/` |
