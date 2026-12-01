// infinite-canvas/plugins/canvas/sdk/src/runtime.ts
function getRuntime() {
  const runtime = globalThis.InfiniteCanvasRuntime;
  if (!runtime) {
    throw new Error("[plugin-sdk] Infinite Canvas \u8FD0\u884C\u65F6\u672A\u5C31\u7EEA:\u8BF7\u5728\u753B\u5E03\u5BBF\u4E3B\u4E2D\u52A0\u8F7D\u672C\u63D2\u4EF6");
  }
  return runtime;
}
function getReact() {
  return getRuntime().React;
}
function getAntd() {
  return getRuntime().antd;
}
var lucide = getRuntime().lucide;

// infinite-canvas/plugins/canvas/sdk/src/jsx-runtime.ts
var Fragment = /* @__PURE__ */ Symbol.for("infinite-canvas.jsx.fragment");
function createElement(type, props, key) {
  const react = getReact();
  const resolvedType = type === Fragment ? react.Fragment : type;
  const config = key === void 0 ? props : { ...props ?? {}, key };
  return react.createElement(resolvedType, config);
}
function jsx(type, props, key) {
  return createElement(type, props, key);
}
var jsxs = jsx;

// infinite-canvas/plugins/canvas/workflow-zimage/src/sections.tsx
function ZImageSection({ ctx }) {
  const { Slider } = getAntd();
  const raw = Number(ctx.config.params?.zimageAccelT);
  const on = raw === 5 || raw === 6 || raw === 7;
  const available = ctx.scale === "2k" || ctx.scale === "4k";
  return /* @__PURE__ */ jsxs("div", { className: "space-y-2.5 rounded-xl border p-3", style: { borderColor: ctx.theme.node.stroke }, children: [
    /* @__PURE__ */ jsx("div", { className: "text-xs font-medium", style: { color: ctx.theme.node.muted }, children: "\u751F\u56FE\u52A0\u901F" }),
    /* @__PURE__ */ jsx(
      Slider,
      {
        min: 0,
        max: 1,
        step: 1,
        value: on ? 1 : 0,
        disabled: !available,
        onChange: (next) => ctx.updateParams({ zimageAccelT: next === 1 ? 5 : 0 }),
        marks: { 0: "\u5173\u95ED", 1: "\u5F00\u542F" },
        tooltip: { formatter: (next) => next === 1 ? "\u5F00\u542F" : "\u5173\u95ED" }
      }
    )
  ] });
}

// infinite-canvas/plugins/canvas/workflow-zimage/src/index.tsx
var id = "workflow-zimage";
var name = "Z-Image Turbo\uFF08\u5DE5\u4F5C\u6D41\uFF09";
var version = "1.0.0";
var description = "Z-Image Turbo \u6587\u751F\u56FE\u5DE5\u4F5C\u6D41\uFF1B\u542B SelfLift \u751F\u56FE\u52A0\u901F\u914D\u65B9\uFF0C\u7981\u7528\u540E\u6A21\u578B\u5165\u53E3\u4E00\u5E76\u79FB\u9664\u3002";
var inject = ["canvas"];
var section = {
  id: "workflow-zimage:image",
  target: "image",
  order: 10,
  when: (ctx) => !ctx.customWorkflow && ctx.model?.workflowId === "image-z-image-turbo",
  Component: ZImageSection
};
function apply(ctx) {
  ctx.effect(() => ctx.canvas.generationSections.register(section));
}
export {
  apply,
  description,
  id,
  inject,
  name,
  version
};
