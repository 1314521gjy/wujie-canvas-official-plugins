// infinite-canvas/plugins/canvas/sdk/src/define-plugin.ts
function definePlugin(input) {
  return input;
}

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
var useState = ((...args) => getReact().useState(...args));
var useEffect = ((...args) => getReact().useEffect(...args));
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

// infinite-canvas/plugins/canvas/comfyui-lora/src/index.tsx
var NODE_TYPE = "comfyui-lora:lora";
var INTERNAL_LORAS = /* @__PURE__ */ new Set(["MOSS-Image-SFT-8-steps.safetensors"]);
var MAX_LORAS = 10;
var STRENGTH_MIN = -6;
var STRENGTH_MAX = 6;
function shortName(name) {
  return String(name || "").split(/[\\/]/).pop() || "";
}
function folderName(name) {
  const normalized = String(name || "");
  const index = Math.max(normalized.lastIndexOf("\\"), normalized.lastIndexOf("/"));
  return index >= 0 ? normalized.slice(0, index) : "";
}
function snapStrength(value) {
  const snapped = Math.round((Number(value) || 0) * 20) / 20;
  return Object.is(snapped, -0) ? 0 : snapped;
}
function readLoras(node) {
  const params = node.metadata?.params;
  const loras = params?.loras;
  if (!Array.isArray(loras)) return [];
  return loras.filter((item) => item && String(item.name || "").trim()).slice(0, MAX_LORAS).map((item) => ({ name: String(item.name).trim(), strength: snapStrength(item.strength) }));
}
function initialRows(node) {
  const loras = readLoras(node);
  return loras.length ? loras : [{ name: "", strength: 0.8 }];
}
function Content({ ctx }) {
  const theme = ctx.theme;
  const loras = readLoras(ctx.node);
  const first = loras[0];
  const count = loras.length;
  return /* @__PURE__ */ jsxs("div", { style: { height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", gap: 5, padding: "10px 12px", color: theme.node.text, overflow: "hidden" }, children: [
    /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, color: theme.node.muted, fontSize: 10, lineHeight: 1.2 }, children: [
      /* @__PURE__ */ jsx("span", { style: { letterSpacing: ".04em" }, children: count > 1 ? `LORA \xD7${count}` : "LORA" }),
      /* @__PURE__ */ jsx("span", { style: { fontVariantNumeric: "tabular-nums" }, children: count ? count > 1 ? `${count} \u9879` : Number(first?.strength ?? 0).toFixed(2) : "\u2014" })
    ] }),
    /* @__PURE__ */ jsx("div", { style: { fontSize: 13, fontWeight: 600, lineHeight: 1.3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: count ? count > 1 ? `${shortName(first?.name || "")} +${count - 1}` : shortName(first?.name || "") : "\u672A\u9009\u62E9" }),
    /* @__PURE__ */ jsx("div", { style: { color: theme.node.faint, fontSize: 10, lineHeight: 1.2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: count ? count > 1 ? loras.slice(0, 3).map((lora) => shortName(lora.name)).join(" \xB7 ") : folderName(first?.name || "") || "\u6839\u76EE\u5F55" : "\u70B9\u51FB\u8BBE\u7F6E" })
  ] });
}
function Panel({ ctx }) {
  const { Button, InputNumber, Select } = getAntd();
  const theme = ctx.theme;
  const [rows, setRows] = useState(() => initialRows(ctx.node));
  const [options, setOptions] = useState([]);
  useEffect(() => {
    setRows(initialRows(ctx.node));
  }, [ctx.node.id]);
  useEffect(() => {
    let alive = true;
    ctx.ai.listLoras().then((items) => {
      if (alive) setOptions((Array.isArray(items) ? items : []).filter((item) => !INTERNAL_LORAS.has(shortName(item))));
    }).catch(() => void 0);
    return () => {
      alive = false;
    };
  }, [ctx.ai]);
  const commit = (nextRows) => {
    setRows(nextRows);
    const loras = nextRows.filter((row) => String(row.name || "").trim()).map((row) => ({ name: String(row.name).trim(), strength: snapStrength(row.strength) }));
    const params = ctx.node.metadata?.params && typeof ctx.node.metadata.params === "object" ? ctx.node.metadata.params : {};
    ctx.updateMetadata({ params: { ...params, loras } });
  };
  const groups = [];
  for (const option of options) {
    const folder = folderName(option) || "\u6839\u76EE\u5F55";
    let group = groups.find((item) => item.folder === folder);
    if (!group) {
      group = { folder, items: [] };
      groups.push(group);
    }
    group.items.push(option);
  }
  const groupedOptions = groups.map((group) => ({ label: group.folder, options: group.items.map((option) => ({ value: option, label: shortName(option) })) }));
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: "rounded-2xl border p-3 shadow-2xl backdrop-blur",
      "data-canvas-no-zoom": true,
      style: { display: "flex", flexDirection: "column", gap: 8, width: "min(560px, calc(100vw - 32px))", background: theme.toolbar.panel, borderColor: theme.toolbar.border, color: theme.node.text, fontSize: 12 },
      onMouseDown: (event) => event.stopPropagation(),
      onPointerDown: (event) => event.stopPropagation(),
      onWheel: (event) => event.stopPropagation(),
      children: [
        /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }, children: [
          /* @__PURE__ */ jsx("span", { style: { fontWeight: 600 }, children: "LoRA" }),
          /* @__PURE__ */ jsx("span", { style: { color: theme.node.muted, fontSize: 11 }, children: options.length ? `${options.length} \u4E2A\u53EF\u7528 \xB7 \u6700\u591A ${MAX_LORAS} \u4E2A` : "\u8BFB\u53D6\u4E2D\u2026" })
        ] }),
        /* @__PURE__ */ jsx("div", { style: { display: "flex", flexDirection: "column", gap: 6, maxHeight: 380, overflowY: "auto" }, children: rows.map((row, index) => /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 6 }, children: [
          /* @__PURE__ */ jsx(
            Select,
            {
              size: "small",
              showSearch: true,
              value: row.name || void 0,
              placeholder: "\u9009\u62E9 LoRA",
              options: groupedOptions,
              optionFilterProp: "label",
              popupMatchSelectWidth: 320,
              style: { flex: 1, minWidth: 0 },
              onChange: (value) => commit(rows.map((item, itemIndex) => itemIndex === index ? { ...item, name: value } : item))
            }
          ),
          /* @__PURE__ */ jsx(
            InputNumber,
            {
              size: "small",
              min: STRENGTH_MIN,
              max: STRENGTH_MAX,
              step: 0.05,
              precision: 2,
              value: row.strength,
              style: { width: 78, flex: "none" },
              onChange: (value) => commit(rows.map((item, itemIndex) => itemIndex === index ? { ...item, strength: snapStrength(value ?? 0) } : item))
            }
          ),
          /* @__PURE__ */ jsx(
            Button,
            {
              size: "small",
              type: "text",
              title: "\u79FB\u9664\u8FD9\u6761 LoRA",
              disabled: rows.length <= 1 && !row.name,
              onClick: () => {
                const next = rows.filter((_, itemIndex) => itemIndex !== index);
                commit(next.length ? next : [{ name: "", strength: 0.8 }]);
              },
              children: "\xD7"
            }
          )
        ] }, index)) }),
        /* @__PURE__ */ jsx(
          Button,
          {
            size: "small",
            type: "dashed",
            block: true,
            disabled: rows.length >= MAX_LORAS,
            onClick: () => {
              if (rows.length >= MAX_LORAS) return;
              commit([...rows, { name: "", strength: 0.8 }]);
            },
            children: rows.length >= MAX_LORAS ? `\u5DF2\u8FBE\u4E0A\u9650 ${MAX_LORAS} \u4E2A` : "+ \u6DFB\u52A0 LoRA"
          }
        )
      ]
    }
  );
}
var index_default = definePlugin({
  id: "comfyui-lora",
  name: "LoRA \u53E0\u5C42",
  version: "1.1.0",
  description: "\u72EC\u7ACB\u7684 LoRA \u6CE8\u5165\u5361\uFF1A\u6700\u591A\u53E0\u52A0 10 \u4E2A LoRA \u5E76\u5206\u522B\u8C03\u8282\u5F3A\u5EA6\uFF0C\u63A5\u5230\u56FE\u7247\u6216\u89C6\u9891\u8282\u70B9\u524D\u3002",
  defaultEnabled: true,
  nodes: [
    {
      type: NODE_TYPE,
      title: "LoRA",
      icon: /* @__PURE__ */ jsx("span", { style: { fontSize: 11, fontWeight: 700 }, children: "LoRA" }),
      defaultSize: { width: 260, height: 120 },
      defaultMetadata: { params: { loras: [] } },
      showInCreateMenu: true,
      insertBefore: true,
      autoOpenPanel: true,
      hasSourceHandle: true,
      Content,
      Panel,
      resource: (node) => {
        const loras = readLoras(node);
        return loras.length ? { kind: "lora", loras } : null;
      }
    }
  ],
  agentCapabilities: [
    {
      id: "comfyui-lora:lora",
      name: "LoRA \u53E0\u5C42",
      entry: "\u753B\u5E03\u4E0A\u7684 LoRA \u5361\uFF0C\u8FDE\u63A5\u5230\u56FE\u7247\u6216\u89C6\u9891\u5361",
      how: "\u5355\u5361\u6700\u591A 10 \u6761 LoRA\uFF0C\u6BCF\u6761\u72EC\u7ACB\u5F3A\u5EA6\uFF1B\u751F\u6210\u65F6\u4E00\u8D77\u6CE8\u5165",
      order: 78,
      uiOnly: false
    }
  ]
});
export {
  index_default as default
};
