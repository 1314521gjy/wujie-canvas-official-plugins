export const id = "workflow-h3";
export const name = "H3 视频（工作流）";
export const version = "1.0.0";
export const inject = ["canvas"];
export const permissions = {"network":["gateway"],"secrets":"none","storage":"plugin","fs":"none"};

export function apply(ctx) {
    ctx.effect(() =>
        ctx.canvas.agentCapabilities.register({
            id: "workflow-h3:fast-draft",
            name: "极速草稿",
            order: 64,
            limits: "极速草稿用首尾帧快速预览，最终成片仍用 VDN 或多参工作流",
            uiOnly: true,
        }),
    );
}
