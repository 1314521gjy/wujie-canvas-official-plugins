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

// infinite-canvas/plugins/canvas/workflow-qwen21/src/sections.tsx
var TIERS = [
  ["fast", "\u5FEB\u901F"],
  ["quality", "\u8D28\u91CF"],
  ["ultra", "\u6781\u81F4"]
];
function QwenHybridSection({ ctx }) {
  if (!["t2i", "edit"].includes(String(ctx.config.imageMode || "t2i"))) return null;
  const { OptionPill, SettingTitle } = getRuntime().ui;
  const raw = String(ctx.config.params?.qwenT2iMode || "fast");
  const mode = TIERS.some(([value]) => value === raw) ? raw : "fast";
  return /* @__PURE__ */ jsxs("div", { className: "space-y-2.5 rounded-xl border p-3", style: { borderColor: ctx.theme.node.stroke }, children: [
    /* @__PURE__ */ jsx(SettingTitle, { color: ctx.theme.node.muted, children: "\u751F\u6210\u6863\u4F4D" }),
    /* @__PURE__ */ jsx("div", { className: "grid grid-cols-3 gap-2.5", children: TIERS.map(([value, label]) => /* @__PURE__ */ jsx(OptionPill, { selected: mode === value, theme: ctx.theme, onClick: () => ctx.updateParams({ qwenT2iMode: value }), children: label }, value)) })
  ] });
}

// infinite-canvas/plugins/canvas/workflow-qwen21/src/index.tsx
var id = "workflow-qwen21";
var name = "Qwen Image 2.1\uFF08\u5DE5\u4F5C\u6D41\uFF09";
var version = "1.0.0";
var description = "Qwen Image 2.1 \u6587\u751F\u56FE\u3001\u7F16\u8F91\u3001\u5C40\u90E8\u91CD\u7ED8\u3001\u6269\u56FE\u3001\u5143\u7D20\u79FB\u9664\u4E0E\u591A\u89D2\u5EA6\u5DE5\u4F5C\u6D41\u3002";
var inject = ["canvas"];
var section = {
  id: "workflow-qwen21:hybrid",
  target: "image",
  after: "image-variant-settings",
  order: 10,
  when: (ctx) => !ctx.customWorkflow && ctx.model?.workflowId === "image-qwen21",
  Component: QwenHybridSection
};
function apply(ctx) {
  ctx.effect(() => ctx.canvas.generationSections.register(section));
  ctx.effect(
    () => ctx.canvas.agentCapabilities.register({
      id: "workflow-qwen21:local-edit",
      name: "\u5C40\u90E8\u7F16\u8F91\uFF08\u8499\u7248\uFF09",
      order: 20,
      entry: "\u56FE\u7247\u5361\u60AC\u6D6E\u5DE5\u5177 \u2192 \u5C40\u90E8\u7F16\u8F91",
      when: "\u53EA\u4FEE\u6539\u56FE\u7247\u4E2D\u7684\u4E00\u5757\u533A\u57DF\uFF0C\u5176\u4ED6\u533A\u57DF\u4FDD\u6301\u539F\u6837",
      how: "\u5728\u56FE\u4E0A\u6D82\u84DD\u8272\u8499\u7248\u5E76\u586B\u5199\u4FEE\u6539\u8981\u6C42\uFF0C\u786E\u8BA4\u540E\u751F\u6210\u7F16\u8F91\u7ED3\u679C\uFF1B\u9ED8\u8BA4\u8D70 Qwen Image 2.1 \u7F16\u8F91",
      limits: "\u5165\u53E3\u5728\u56FE\u7247\u5361\u60AC\u6D6E\u5DE5\u5177\uFF1B\u4E0D\u662F MOSS \u533A\u57DF\u5E03\u5C40\uFF1B\u4E0D\u662F\u6574\u56FE\u91CD\u7ED8",
      uiOnly: true,
      distinction: "\u5C40\u90E8\u7F16\u8F91\u662F\u7528\u8499\u7248\u53EA\u6539\u56FE\u7247\u7684\u4E00\u5757\u533A\u57DF\u3002"
    })
  );
}
export {
  apply,
  description,
  id,
  inject,
  name,
  version
};
