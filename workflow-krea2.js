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

// infinite-canvas/plugins/canvas/workflow-krea2/src/sections.tsx
var TIERS = [
  ["fast", "\u5FEB\u901F"],
  ["quality", "\u8D28\u91CF"],
  ["ultra", "\u6781\u81F4"]
];
function Krea2TierSection({ ctx }) {
  const { OptionPill, SettingTitle } = getRuntime().ui;
  const rawTier = String(ctx.config.params?.krea2Mode || "fast");
  const tier = TIERS.some(([value]) => value === rawTier) ? rawTier : "fast";
  return /* @__PURE__ */ jsxs("div", { className: "space-y-2.5", children: [
    /* @__PURE__ */ jsx(SettingTitle, { color: ctx.theme.node.muted, children: "\u751F\u6210\u6863\u4F4D" }),
    /* @__PURE__ */ jsx("div", { className: "grid grid-cols-3 gap-2.5", children: TIERS.map(([value, label]) => /* @__PURE__ */ jsx(OptionPill, { selected: tier === value, theme: ctx.theme, onClick: () => ctx.updateParams({ krea2Mode: value }), children: label }, value)) })
  ] });
}
function Krea2AccelSection({ ctx }) {
  const { Slider } = getAntd();
  const rawAccel = Number(ctx.config.params?.krea2AccelT);
  const accelIndex = rawAccel === 5 ? 1 : rawAccel === 6 ? 2 : rawAccel === 7 ? 3 : 0;
  return /* @__PURE__ */ jsxs("div", { className: "space-y-2.5 rounded-xl border p-3", style: { borderColor: ctx.theme.node.stroke }, children: [
    /* @__PURE__ */ jsx("div", { className: "text-xs font-medium", style: { color: ctx.theme.node.muted }, children: "\u751F\u6210\u52A0\u901F" }),
    /* @__PURE__ */ jsx(
      Slider,
      {
        min: 0,
        max: 3,
        step: 1,
        value: accelIndex,
        onChange: (next) => ctx.updateParams({ krea2AccelT: [0, 5, 6, 7][next] ?? 0 }),
        marks: { 0: "\u5173\u95ED", 1: "\u4F4E", 2: "\u4E2D", 3: "\u9AD8" },
        tooltip: { formatter: (next) => ["\u5173\u95ED", "\u4F4E", "\u4E2D", "\u9AD8"][next ?? 0] }
      }
    )
  ] });
}

// infinite-canvas/plugins/canvas/workflow-krea2/src/index.tsx
var id = "workflow-krea2";
var name = "Krea2\uFF08\u5DE5\u4F5C\u6D41\uFF09";
var version = "1.0.0";
var description = "Krea2 Turbo / \u56DB\u89C6\u56FE\u5DE5\u4F5C\u6D41\uFF1B\u5B98\u65B9 FP8/INT8 \u5E95\u6A21\uFF0C\u542B\u751F\u6210\u6863\u4F4D\u4E0E SelfLift \u751F\u6210\u52A0\u901F\u3002";
var inject = ["canvas"];
var tierSection = {
  id: "workflow-krea2:tier",
  target: "image",
  after: "image-pre-settings",
  order: 10,
  when: (ctx) => !ctx.customWorkflow && ctx.model?.workflowId === "image-krea2-turbo",
  Component: Krea2TierSection
};
var accelSection = {
  id: "workflow-krea2:accel",
  target: "image",
  order: 80,
  when: (ctx) => !ctx.customWorkflow && ctx.model?.workflowId === "image-krea2-turbo",
  Component: Krea2AccelSection
};
function apply(ctx) {
  ctx.effect(() => ctx.canvas.generationSections.register(tierSection));
  ctx.effect(() => ctx.canvas.generationSections.register(accelSection));
}
export {
  apply,
  description,
  id,
  inject,
  name,
  version
};
