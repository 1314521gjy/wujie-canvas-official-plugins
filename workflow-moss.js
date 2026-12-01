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
var useRef = ((...args) => getReact().useRef(...args));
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

// infinite-canvas/plugins/canvas/workflow-moss/src/sections.tsx
var TIERS = [
  ["fast", "\u5FEB\u901F"],
  ["quality", "\u8D28\u91CF"],
  ["ultra", "\u6781\u81F4"]
];
function MossTierSection({ ctx }) {
  const { OptionPill, SettingTitle } = getRuntime().ui;
  const moss = ctx.model?.meta?.["workflow-moss"] || null;
  const rawTier = String(ctx.config.params?.mossTier || "fast");
  const tier = TIERS.some(([value]) => value === rawTier) ? rawTier : "fast";
  const quality = moss?.tiers?.quality;
  return /* @__PURE__ */ jsxs("div", { className: "space-y-2.5 rounded-xl border p-3", style: { borderColor: ctx.theme.node.stroke }, children: [
    /* @__PURE__ */ jsx(SettingTitle, { color: ctx.theme.node.muted, children: "\u751F\u6210\u6863\u4F4D" }),
    /* @__PURE__ */ jsx("div", { className: "grid grid-cols-3 gap-2.5", children: TIERS.map(([value, label]) => {
      const status = moss?.tiers?.[value];
      return /* @__PURE__ */ jsx(OptionPill, { selected: tier === value, disabled: status?.available === false, theme: ctx.theme, onClick: () => ctx.updateParams({ mossTier: value }), children: label }, value);
    }) }),
    quality?.available === false ? /* @__PURE__ */ jsx("div", { className: "text-xs leading-4", style: { color: ctx.theme.node.muted }, children: quality.reason || "12\u6B65\u52A0\u901F LoRA \u672A\u5B89\u88C5" }) : null,
    quality?.available === true ? /* @__PURE__ */ jsx("div", { className: "text-xs leading-4", style: { color: ctx.theme.node.muted }, children: "\u8D28\u91CF\u6863 12 \u6B65\uFF1A\u8D44\u6E90\u5C31\u7EEA\uFF0C\u753B\u8D28\u4E0E\u663E\u5B58\u5F85\u771F\u8DD1\u9A8C\u8BC1" }) : null
  ] });
}
function MossPrecisionSection({ ctx }) {
  const { Slider } = getAntd();
  const moss = ctx.model?.meta?.["workflow-moss"] || null;
  const rawPrecision = String(ctx.config.params?.mossPrecision || "").trim().toLowerCase();
  const precision = rawPrecision === "on" || rawPrecision === "int8" ? "on" : "off";
  const canBf16 = moss?.precision?.bf16 !== false;
  const canInt8 = moss?.precision?.int8 !== false;
  const none = Boolean(moss) && !canBf16 && !canInt8;
  const both = canBf16 && canInt8;
  const forced = both || none ? null : canInt8 ? "on" : "off";
  const value = forced || precision;
  useEffect(() => {
    if (!moss || none) return;
    const desired = forced || precision;
    if (rawPrecision !== desired) ctx.updateParams({ mossPrecision: desired });
  }, [ctx, forced, moss, none, precision, rawPrecision]);
  if (none) {
    return /* @__PURE__ */ jsx("div", { className: "rounded-xl border p-3 text-xs leading-4", style: { borderColor: ctx.theme.node.stroke, color: ctx.theme.node.muted }, children: "MOSS \u7CBE\u5EA6\u6A21\u578B\u672A\u5B89\u88C5\uFF08bf16/int8 \u5747\u7F3A\uFF09\uFF0C\u65E0\u6CD5\u9009\u62E9\u5173\u95ED/\u5F00\u542F" });
  }
  return /* @__PURE__ */ jsxs("div", { className: "space-y-2.5 rounded-xl border p-3", style: { borderColor: ctx.theme.node.stroke }, children: [
    /* @__PURE__ */ jsx("div", { className: "text-xs font-medium", style: { color: ctx.theme.node.muted }, children: "\u52A0\u901F" }),
    /* @__PURE__ */ jsx(
      Slider,
      {
        min: 0,
        max: 1,
        step: 1,
        value: value === "on" ? 1 : 0,
        disabled: !both,
        onChange: (next) => ctx.updateParams({ mossPrecision: next === 1 ? "on" : "off" }),
        marks: { 0: "\u5173\u95ED", 1: "\u5F00\u542F" },
        tooltip: { formatter: (next) => next === 1 ? "\u5F00\u542F\uFF1A\u4F7F\u7528 int8 \u7CBE\u5EA6" : "\u5173\u95ED\uFF1A\u4F7F\u7528 bf16 \u7CBE\u5EA6" }
      }
    ),
    forced === "off" ? /* @__PURE__ */ jsx("div", { className: "text-xs leading-4", style: { color: ctx.theme.node.muted }, children: "int8 \u7CBE\u5EA6\u6A21\u578B\u672A\u5B89\u88C5\uFF0C\u65E0\u6CD5\u5F00\u542F\uFF08\u5F53\u524D\u4F7F\u7528 bf16\uFF09" }) : null,
    forced === "on" ? /* @__PURE__ */ jsx("div", { className: "text-xs leading-4", style: { color: ctx.theme.node.muted }, children: "bf16 \u7CBE\u5EA6\u6A21\u578B\u672A\u5B89\u88C5\uFF0C\u65E0\u6CD5\u5173\u95ED\uFF08\u5F53\u524D\u4F7F\u7528 int8\uFF09" }) : null
  ] });
}

// infinite-canvas/plugins/canvas/workflow-moss/src/moss-layout-dialog.tsx
var randomId = () => crypto.randomUUID();
var LABELS = [
  { value: "object", label: "\u7269\u4F53", color: "#3b82f6" },
  { value: "character", label: "\u4EBA\u7269", color: "#22c55e" },
  { value: "text", label: "\u6587\u5B57", color: "#f59e0b" }
];
var MIN_REGION_SIZE = 0.02;
function parseSize(value) {
  const match = String(value || "").match(/^(\d+)x(\d+)$/);
  if (!match) return { width: 1024, height: 1024 };
  return { width: Math.max(64, Number(match[1])), height: Math.max(64, Number(match[2])) };
}
function displayCaption(caption) {
  return caption.replace(/^(物体|人物|文字)\s*[：:]\s*/, "").trim();
}
function buildDisplayPrompt(summary, regions) {
  const display = regions.filter((region) => region.label !== "text").map((region) => {
    const caption = displayCaption(region.caption.trim());
    if (!caption) return "";
    return `${region.label === "character" ? "\u4EBA\u7269" : "\u7269\u4F53"}\uFF1A${caption}`;
  }).filter(Boolean).join("\uFF1B");
  if (!display || summary.includes(display)) return summary.trim();
  const base = summary.replace(/[。；;，,\s]+$/, "");
  return base ? `${base}\u3002${display}\u3002` : `${display}\u3002`;
}
function MossLayoutDialog({ open, dataUrl, promptDefault = "", size, modelLabel, layout, theme, onClose, onConfirm }) {
  const { Button, Input, Modal } = getAntd();
  const { ArrowDown, ArrowUp, Trash2 } = getRuntime().lucide;
  const boardRef = useRef(null);
  const drawRef = useRef(null);
  const moveRef = useRef(null);
  const resizeRef = useRef(null);
  const resizePreviewRef = useRef(null);
  const resizeFrameRef = useRef(null);
  const initRef = useRef(null);
  const [summary, setSummary] = useState("");
  const [regions, setRegions] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [draft, setDraft] = useState(null);
  const [resizePreview, setResizePreview] = useState(null);
  const [error, setError] = useState("");
  const output = parseSize(size);
  const boardWidth = output.width >= output.height ? 560 : Math.round(560 * (output.width / output.height));
  const boardHeight = output.width >= output.height ? Math.round(560 * (output.height / output.width)) : 560;
  const selected = regions.find((region) => region.id === selectedId) || null;
  const effectiveSummary = buildDisplayPrompt(summary, regions);
  useEffect(() => {
    if (!open) {
      initRef.current = null;
      return;
    }
    const signature = JSON.stringify({ layout: layout ?? null, promptDefault });
    if (initRef.current === signature) return;
    initRef.current = signature;
    setSummary(layout?.summary || promptDefault);
    setRegions(layout?.regions ? layout.regions.map((region) => ({ ...region })) : []);
    setSelectedId(null);
    setDraft(null);
    setResizePreview(null);
    moveRef.current = null;
    drawRef.current = null;
    resizeRef.current = null;
    resizePreviewRef.current = null;
    if (resizeFrameRef.current !== null) {
      cancelAnimationFrame(resizeFrameRef.current);
      resizeFrameRef.current = null;
    }
    setError("");
  }, [layout, open, promptDefault]);
  const cancelResize = () => {
    resizeRef.current = null;
    resizePreviewRef.current = null;
    if (resizeFrameRef.current !== null) {
      cancelAnimationFrame(resizeFrameRef.current);
      resizeFrameRef.current = null;
    }
    setResizePreview(null);
  };
  useEffect(() => {
    window.addEventListener("blur", cancelResize);
    return () => {
      window.removeEventListener("blur", cancelResize);
      if (resizeFrameRef.current !== null) cancelAnimationFrame(resizeFrameRef.current);
    };
  }, []);
  const pointFromClient = (clientX, clientY) => {
    const rect = boardRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return {
      x: Math.min(1, Math.max(0, (clientX - rect.left) / rect.width)),
      y: Math.min(1, Math.max(0, (clientY - rect.top) / rect.height))
    };
  };
  const point = (event) => pointFromClient(event.clientX, event.clientY);
  const resizeFrom = (resizing, clientX, clientY) => {
    const current = pointFromClient(clientX, clientY);
    const width = Math.min(Math.max(0, 1 - resizing.x), Math.max(MIN_REGION_SIZE, resizing.originWidth + current.x - resizing.startX));
    const height = Math.min(Math.max(0, 1 - resizing.y), Math.max(MIN_REGION_SIZE, resizing.originHeight + current.y - resizing.startY));
    return { id: resizing.id, width, height };
  };
  const queueResizePreview = (next) => {
    resizePreviewRef.current = next;
    if (resizeFrameRef.current !== null) return;
    resizeFrameRef.current = requestAnimationFrame(() => {
      resizeFrameRef.current = null;
      const pending = resizePreviewRef.current;
      if (pending) setResizePreview(pending);
    });
  };
  const commitResizeAt = (clientX, clientY) => {
    const resizing = resizeRef.current;
    if (!resizing) return;
    const final = resizeFrom(resizing, clientX, clientY);
    resizeRef.current = null;
    resizePreviewRef.current = null;
    if (resizeFrameRef.current !== null) {
      cancelAnimationFrame(resizeFrameRef.current);
      resizeFrameRef.current = null;
    }
    setResizePreview(null);
    setRegions((previous) => previous.map((region) => region.id === final.id ? { ...region, width: final.width, height: final.height } : region));
  };
  const startResize = (event, region) => {
    if (event.button !== 0) return;
    event.stopPropagation();
    event.preventDefault();
    setSelectedId(region.id);
    setDraft(null);
    const start = pointFromClient(event.clientX, event.clientY);
    resizeRef.current = { id: region.id, startX: start.x, startY: start.y, originWidth: region.width, originHeight: region.height, x: region.x, y: region.y };
    const initial = { id: region.id, width: region.width, height: region.height };
    resizePreviewRef.current = initial;
    setResizePreview(initial);
    boardRef.current?.setPointerCapture(event.pointerId);
  };
  const endResize = (event, commit) => {
    if (!resizeRef.current) return;
    event.stopPropagation();
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    if (commit) commitResizeAt(event.clientX, event.clientY);
    else cancelResize();
  };
  useEffect(() => {
    const onMove = (event) => {
      const resizing = resizeRef.current;
      if (!resizing) return;
      if ((event.buttons & 1) === 0) {
        cancelResize();
        return;
      }
      queueResizePreview(resizeFrom(resizing, event.clientX, event.clientY));
    };
    const onUp = (event) => {
      if (resizeRef.current) commitResizeAt(event.clientX, event.clientY);
    };
    const onCancel = () => {
      if (resizeRef.current) cancelResize();
    };
    window.addEventListener("pointermove", onMove, true);
    window.addEventListener("pointerup", onUp, true);
    window.addEventListener("pointercancel", onCancel, true);
    return () => {
      window.removeEventListener("pointermove", onMove, true);
      window.removeEventListener("pointerup", onUp, true);
      window.removeEventListener("pointercancel", onCancel, true);
    };
  }, []);
  const startDraw = (event) => {
    if (event.button !== 0) return;
    moveRef.current = null;
    const start = point(event);
    event.currentTarget.setPointerCapture(event.pointerId);
    drawRef.current = start;
    setDraft({ ...start, width: 0, height: 0 });
    setSelectedId(null);
  };
  const moveDraw = (event) => {
    const resizing = resizeRef.current;
    if (resizing) {
      event.stopPropagation();
      queueResizePreview(resizeFrom(resizing, event.clientX, event.clientY));
      return;
    }
    const moving = moveRef.current;
    if (moving) {
      const current2 = point(event);
      const x = Math.min(1 - moving.width, Math.max(0, moving.originX + current2.x - moving.startX));
      const y = Math.min(1 - moving.height, Math.max(0, moving.originY + current2.y - moving.startY));
      setRegions((previous) => previous.map((region) => region.id === moving.id ? { ...region, x, y } : region));
      return;
    }
    const start = drawRef.current;
    if (!start) return;
    const current = point(event);
    setDraft({
      x: Math.min(start.x, current.x),
      y: Math.min(start.y, current.y),
      width: Math.abs(current.x - start.x),
      height: Math.abs(current.y - start.y)
    });
  };
  const endDraw = (event, resizeCommit = true) => {
    if (resizeRef.current) {
      endResize(event, resizeCommit);
      return;
    }
    const moving = moveRef.current;
    moveRef.current = null;
    if (moving) {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
      return;
    }
    const start = drawRef.current;
    drawRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    if (!start || !draft || draft.width < 0.02 || draft.height < 0.02) {
      setDraft(null);
      return;
    }
    const region = {
      id: randomId(),
      label: "object",
      caption: "",
      x: draft.x,
      y: draft.y,
      width: draft.width,
      height: draft.height
    };
    setRegions((previous) => [...previous, region]);
    setSelectedId(region.id);
    setDraft(null);
  };
  const updateSelected = (patch) => {
    if (!selectedId) return;
    setRegions((previous) => previous.map((region) => region.id === selectedId ? { ...region, ...patch } : region));
  };
  const removeSelected = () => {
    if (!selectedId) return;
    setRegions((previous) => previous.filter((region) => region.id !== selectedId));
    setSelectedId(null);
  };
  const move = (direction) => {
    if (!selectedId) return;
    setRegions((previous) => {
      const index = previous.findIndex((region) => region.id === selectedId);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= previous.length) return previous;
      const next = [...previous];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };
  const submit = () => {
    const text = summary.trim();
    if (!text) return setError("\u8BF7\u586B\u5199\u6574\u56FE\u63CF\u8FF0");
    if (!regions.length) return setError("\u8BF7\u81F3\u5C11\u753B\u4E00\u4E2A\u533A\u57DF");
    if (regions.some((region) => !region.caption.trim() && !(region.label === "text" && region.text?.trim()))) {
      return setError("\u6BCF\u4E2A\u533A\u57DF\u90FD\u8981\u586B\u5199\u533A\u57DF\u63D0\u793A\u8BCD\uFF08\u6587\u5B57\u6846\u53EF\u53EA\u586B\u6587\u5B57\u5185\u5BB9\uFF09");
    }
    onConfirm({ summary: text, regions: regions.map((region) => ({ ...region })), width: output.width, height: output.height });
  };
  return /* @__PURE__ */ jsx(Modal, { open, onCancel: onClose, footer: null, width: 1040, centered: true, destroyOnHidden: true, transitionName: "", maskTransitionName: "", children: /* @__PURE__ */ jsxs("div", { className: "grid gap-5 lg:grid-cols-[minmax(460px,1fr)_360px]", "data-canvas-no-zoom": true, children: [
    /* @__PURE__ */ jsxs("div", { className: "space-y-2", children: [
      /* @__PURE__ */ jsxs(
        "div",
        {
          ref: boardRef,
          className: "relative select-none overflow-hidden rounded-2xl border",
          style: { width: boardWidth, height: boardHeight, margin: "0 auto", borderColor: theme.node.stroke, backgroundColor: theme.node.fill, touchAction: "none" },
          onPointerDown: startDraw,
          onPointerMove: moveDraw,
          onPointerUp: (event) => endDraw(event, true),
          onPointerCancel: (event) => endDraw(event, false),
          children: [
            dataUrl ? /* @__PURE__ */ jsx("img", { src: dataUrl, alt: "", className: "pointer-events-none absolute inset-0 h-full w-full object-fill opacity-25", draggable: false }) : null,
            regions.map((region, index) => {
              const color = LABELS.find((item) => item.value === region.label)?.color || "#3b82f6";
              const view = resizePreview && resizePreview.id === region.id ? resizePreview : region;
              return /* @__PURE__ */ jsxs(
                "div",
                {
                  "data-moss-region": region.id,
                  className: "absolute cursor-move border-2",
                  style: { left: `${region.x * 100}%`, top: `${region.y * 100}%`, width: `${view.width * 100}%`, height: `${view.height * 100}%`, borderColor: color, background: `${color}22` },
                  onPointerDown: (event) => {
                    event.stopPropagation();
                    event.preventDefault();
                    setSelectedId(region.id);
                    setDraft(null);
                    const start = pointFromClient(event.clientX, event.clientY);
                    moveRef.current = { id: region.id, startX: start.x, startY: start.y, originX: region.x, originY: region.y, width: region.width, height: region.height };
                    boardRef.current?.setPointerCapture(event.pointerId);
                  },
                  children: [
                    /* @__PURE__ */ jsxs("span", { className: "absolute left-1 top-1 rounded px-1 text-[10px] font-semibold text-white", style: { background: color }, children: [
                      index + 1,
                      " \xB7 ",
                      LABELS.find((item) => item.value === region.label)?.label
                    ] }),
                    region.caption ? /* @__PURE__ */ jsx("span", { className: "absolute bottom-1 left-1 right-1 truncate rounded bg-black/45 px-1 text-[10px] text-white", children: region.caption }) : null,
                    selectedId === region.id ? /* @__PURE__ */ jsx(
                      "div",
                      {
                        "data-moss-resize-handle": region.id,
                        className: "absolute bottom-0 right-0 z-10 h-9 w-9 cursor-nwse-resize",
                        style: { touchAction: "none" },
                        title: "\u62D6\u52A8\u53F3\u4E0B\u89D2\u7F29\u653E",
                        onPointerDown: (event) => startResize(event, region),
                        children: /* @__PURE__ */ jsx(
                          "span",
                          {
                            className: "pointer-events-none absolute h-2.5 w-2.5 rounded-[2px] border border-white/90 bg-black/60",
                            style: { right: 3, bottom: 3 }
                          }
                        )
                      }
                    ) : null
                  ]
                },
                region.id
              );
            }),
            draft ? /* @__PURE__ */ jsx("div", { className: "absolute border-2 border-dashed border-white/80", style: { left: `${draft.x * 100}%`, top: `${draft.y * 100}%`, width: `${draft.width * 100}%`, height: `${draft.height * 100}%` } }) : null
          ]
        }
      ),
      /* @__PURE__ */ jsxs("div", { className: "text-center text-xs", style: { color: theme.node.muted }, children: [
        "\u62D6\u62FD\u7A7A\u767D\u753B\u65B0\u6846 \xB7 \u62D6\u62FD\u5DF2\u6709\u6846\u79FB\u52A8 \xB7 \u62D6\u53F3\u4E0B\u89D2\u7F29\u653E \xB7 \u70B9\u51FB\u6846\u9009\u4E2D\u7F16\u8F91 \xB7 ",
        dataUrl ? "\u5E95\u56FE\u4EC5\u4F5C\u53C2\u8003\uFF0C\u4E0D\u53C2\u4E0E\u751F\u6210 \xB7 " : "",
        "\u8F93\u51FA ",
        output.width,
        " \xD7 ",
        output.height
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "space-y-4", style: { color: theme.node.text }, children: [
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("div", { className: "text-lg font-semibold", children: "MOSS \u533A\u57DF\u5E03\u5C40" }),
        /* @__PURE__ */ jsxs("div", { className: "mt-1 text-xs", style: { color: theme.node.muted }, children: [
          modelLabel || "MOSS-Image",
          " \xB7 \u80CC\u666F\u6846\u5148\u753B\uFF0C\u4E3B\u4F53/\u6587\u5B57\u540E\u753B"
        ] }),
        /* @__PURE__ */ jsx("div", { className: "mt-1 text-xs", style: { color: "#f59e0b" }, children: "\u6574\u56FE\u63CF\u8FF0\u4F1A\u81EA\u52A8\u9644\u52A0\u533A\u57DF\u5217\u8868\uFF08\u7269\u4F53\uFF1A\u2026\uFF1B\u4EBA\u7269\uFF1A\u2026\uFF09\uFF0C\u907F\u514D\u4E2D\u6587\u533A\u57DF\u63CF\u8FF0\u88AB\u5F53\u6210\u753B\u9762\u6587\u5B57\uFF1B\u6587\u5B57\u6846\u4E0D\u53C2\u4E0E\u3002" })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "space-y-2", children: [
        /* @__PURE__ */ jsx("div", { className: "text-xs font-medium", style: { color: theme.node.muted }, children: "\u6574\u56FE\u63CF\u8FF0" }),
        /* @__PURE__ */ jsx(Input.TextArea, { value: summary, onChange: (event) => setSummary(event.target.value), autoSize: { minRows: 2, maxRows: 4 }, placeholder: "\u6574\u5F20\u56FE\u7684\u98CE\u683C\u3001\u573A\u666F\u3001\u5149\u7EBF\u548C\u6784\u56FE" }),
        /* @__PURE__ */ jsxs("div", { className: "rounded-lg border px-2 py-1.5 text-xs leading-relaxed", style: { borderColor: theme.node.stroke, color: theme.node.muted }, children: [
          "\u663E\u793A\u63D0\u793A\u8BCD\uFF1A",
          effectiveSummary || "\u586B\u5199\u6574\u56FE\u63CF\u8FF0\u548C\u533A\u57DF\u540E\u81EA\u52A8\u751F\u6210"
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "space-y-2", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between text-xs font-medium", style: { color: theme.node.muted }, children: [
          /* @__PURE__ */ jsxs("span", { children: [
            "\u533A\u57DF\uFF08",
            regions.length,
            "\uFF09"
          ] }),
          /* @__PURE__ */ jsx("span", { children: "\u4E0A\u2192\u4E0B = \u80CC\u666F\u2192\u524D\u666F" })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "max-h-40 space-y-1 overflow-y-auto", children: [
          regions.map((region, index) => /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              className: "flex w-full items-center gap-2 rounded-lg border px-2 py-1.5 text-left text-xs",
              style: { borderColor: selectedId === region.id ? theme.node.text : theme.node.stroke, background: "transparent", color: theme.node.text },
              onClick: () => setSelectedId(region.id),
              children: [
                /* @__PURE__ */ jsx("span", { className: "w-4 text-center opacity-60", children: index + 1 }),
                /* @__PURE__ */ jsx("span", { className: "truncate", children: region.caption || region.text || "\u672A\u586B\u5199" })
              ]
            },
            region.id
          )),
          !regions.length ? /* @__PURE__ */ jsx("div", { className: "rounded-lg border border-dashed p-3 text-center text-xs", style: { borderColor: theme.node.stroke, color: theme.node.muted }, children: "\u5728\u5DE6\u4FA7\u62D6\u62FD\u753B\u6846" }) : null
        ] })
      ] }),
      selected ? /* @__PURE__ */ jsxs("div", { className: "space-y-2 rounded-xl border p-3", style: { borderColor: theme.node.stroke }, children: [
        /* @__PURE__ */ jsx("div", { className: "grid grid-cols-3 gap-1.5", children: LABELS.map((item) => /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            className: "h-8 rounded-full border text-xs",
            style: { borderColor: selected.label === item.value ? item.color : theme.node.stroke, color: theme.node.text, background: "transparent" },
            onClick: () => updateSelected({ label: item.value }),
            children: item.label
          },
          item.value
        )) }),
        /* @__PURE__ */ jsx(Input.TextArea, { value: selected.caption, onChange: (event) => updateSelected({ caption: event.target.value }), autoSize: { minRows: 2, maxRows: 4 }, placeholder: "\u8FD9\u4E2A\u533A\u57DF\u7684\u63D0\u793A\u8BCD\uFF08\u4F1A\u81EA\u52A8\u52A0\u5165\u663E\u793A\u63D0\u793A\u5217\u8868\uFF09" }),
        selected.label === "text" ? /* @__PURE__ */ jsx(Input, { value: selected.text || "", onChange: (event) => updateSelected({ text: event.target.value }), placeholder: "\u8981\u6E32\u67D3\u8FDB\u753B\u9762\u7684\u6587\u5B57" }) : null,
        /* @__PURE__ */ jsxs("div", { className: "flex justify-end gap-1", children: [
          /* @__PURE__ */ jsx(Button, { size: "small", icon: /* @__PURE__ */ jsx(ArrowUp, { className: "size-3.5" }), onClick: () => move(-1) }),
          /* @__PURE__ */ jsx(Button, { size: "small", icon: /* @__PURE__ */ jsx(ArrowDown, { className: "size-3.5" }), onClick: () => move(1) }),
          /* @__PURE__ */ jsx(Button, { size: "small", danger: true, icon: /* @__PURE__ */ jsx(Trash2, { className: "size-3.5" }), onClick: removeSelected })
        ] })
      ] }) : null,
      error ? /* @__PURE__ */ jsx("div", { className: "text-xs text-red-500", children: error }) : null,
      /* @__PURE__ */ jsxs("div", { className: "flex justify-end gap-2", children: [
        /* @__PURE__ */ jsx(Button, { onClick: onClose, children: "\u53D6\u6D88" }),
        /* @__PURE__ */ jsx(Button, { type: "primary", onClick: submit, children: "\u751F\u6210" })
      ] })
    ] })
  ] }) });
}

// infinite-canvas/plugins/canvas/workflow-moss/src/layout-entry.tsx
function MossLayoutEntry({ ctx }) {
  const [open, setOpen] = useState(false);
  const { node, config, theme, host } = ctx;
  const layout = config.params?.layout ?? node.metadata?.layout;
  const isLayoutMode = config.imageMode === "layout" && Boolean(layout);
  const dataUrl = typeof node.metadata?.content === "string" ? node.metadata.content : void 0;
  const promptDefault = String(node.metadata?.composerContent ?? node.metadata?.prompt ?? "");
  const confirm = async (payload) => {
    setOpen(false);
    const spec = host.getNodeSpec("image");
    const childId = `workflow-moss-layout-${crypto.randomUUID()}`;
    const size = `${payload.width || 1024}x${payload.height || 1024}`;
    host.updateMetadata(node.id, { imageMode: "layout", layout: payload });
    host.addNode({
      id: childId,
      type: "image",
      title: payload.summary.slice(0, 32) || "MOSS \u5E03\u5C40\u7ED3\u679C",
      position: { x: node.position.x + node.width + 96, y: node.position.y },
      width: spec.width,
      height: spec.height,
      metadata: { prompt: payload.summary, status: "loading", imageMode: "layout", layout: payload, size }
    });
    host.applyOps([
      { type: "connect_nodes", fromNodeId: node.id, toNodeId: childId },
      { type: "select_nodes", ids: [childId] }
    ]);
    host.openPanel(childId);
    await host.generateNode(childId, "image", payload.summary);
  };
  return /* @__PURE__ */ jsxs("div", { className: "space-y-2.5 rounded-xl border p-3", style: { borderColor: theme.node.stroke }, children: [
    /* @__PURE__ */ jsx("div", { className: "text-xs font-medium", style: { color: theme.node.muted }, children: "\u533A\u57DF\u5E03\u5C40" }),
    isLayoutMode ? /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsxs(
        "button",
        {
          type: "button",
          className: "h-9 w-full cursor-pointer rounded-full border text-sm transition hover:opacity-80",
          style: { background: "transparent", borderColor: theme.node.text, color: theme.node.text },
          onClick: () => setOpen(true),
          children: [
            "\u7F16\u8F91\u533A\u57DF\u5E03\u5C40\uFF08",
            layout?.regions.length ?? 0,
            " \u4E2A\u533A\u57DF\uFF09"
          ]
        }
      ),
      /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          className: "h-8 w-full cursor-pointer rounded-full border text-xs transition hover:opacity-80",
          style: { background: "transparent", borderColor: theme.node.stroke, color: theme.node.muted },
          onClick: () => ctx.updateMetadata({ imageMode: "edit" }),
          children: "\u5207\u6362\u666E\u901A\u6587\u751F\u56FE"
        }
      )
    ] }) : /* @__PURE__ */ jsx(
      "button",
      {
        type: "button",
        className: "h-9 w-full cursor-pointer rounded-full border text-sm transition hover:opacity-80",
        style: { background: "transparent", borderColor: theme.node.text, color: theme.node.text },
        onClick: () => {
          ctx.updateMetadata({ imageMode: "layout" });
          setOpen(true);
        },
        children: "\u6253\u5F00\u533A\u57DF\u5E03\u5C40\u7F16\u8F91\u5668"
      }
    ),
    /* @__PURE__ */ jsx("div", { className: "text-xs leading-4", style: { color: theme.node.muted }, children: "MOSS-Image \xB7 \u753B\u6846\u5E76\u4E3A\u6BCF\u4E2A\u533A\u57DF\u5355\u72EC\u586B\u5199\u63D0\u793A\u8BCD\uFF1B\u80CC\u666F\u6846\u5148\u753B\uFF0C\u4E3B\u4F53/\u6587\u5B57\u540E\u753B\u3002\u666E\u901A\u6587\u751F\u56FE\u4E0D\u4F1A\u4F7F\u7528\u65E7\u5E03\u5C40\u3002" }),
    /* @__PURE__ */ jsx(
      MossLayoutDialog,
      {
        open,
        dataUrl,
        promptDefault,
        size: typeof node.metadata?.size === "string" ? node.metadata.size : void 0,
        modelLabel: "MOSS-Image",
        layout,
        theme,
        onClose: () => setOpen(false),
        onConfirm: (payload) => void confirm(payload)
      }
    )
  ] });
}

// infinite-canvas/plugins/canvas/workflow-moss/src/layout-strategy.ts
var layoutStrategy = {
  id: "workflow-moss:layout",
  when: (ctx) => String(ctx.config.imageMode || "") === "layout" && Boolean(resolveLayout(ctx)),
  plan: (ctx) => ({
    requests: [{ prompt: ctx.prompt, references: ctx.references, params: { layout: resolveLayout(ctx), layoutEnabled: true } }],
    expectedOutputs: 1,
    finalize: async (results) => results.flat()
  })
};
function resolveLayout(ctx) {
  const nodeLayout = ctx.node?.metadata?.layout;
  if (nodeLayout) return nodeLayout;
  const store = globalThis.InfiniteCanvasRuntime;
  return store?.services?.useConfigStore?.getState?.().config?.layout || null;
}

// infinite-canvas/plugins/canvas/workflow-moss/src/index.tsx
var id = "workflow-moss";
var name = "MOSS-Image\uFF08\u5DE5\u4F5C\u6D41\uFF09";
var version = "1.0.0";
var description = "MOSS-Image 8/12/50 \u6B65\u4E0E int8/bf16 \u7CBE\u5EA6\u53D8\u4F53\uFF1B\u542B\u6863\u4F4D\u3001\u7CBE\u5EA6\u4E0E\u65E7\u6A21\u578B id \u517C\u5BB9\u3002";
var inject = ["canvas"];
var tierSection = {
  id: "workflow-moss:tier",
  target: "image",
  after: "image-top",
  order: 10,
  when: (ctx) => !ctx.customWorkflow && ctx.model?.workflowId === "image-moss-image",
  Component: MossTierSection
};
var layoutSection = {
  id: "workflow-moss:layout",
  target: "image",
  after: "image-top",
  order: 20,
  when: (ctx) => !ctx.customWorkflow && ctx.model?.workflowId === "image-moss-image",
  Component: MossLayoutEntry
};
var precisionSection = {
  id: "workflow-moss:precision",
  target: "image",
  order: 80,
  when: (ctx) => !ctx.customWorkflow && ctx.model?.workflowId === "image-moss-image",
  Component: MossPrecisionSection
};
function apply(ctx) {
  ctx.effect(() => ctx.canvas.generationSections.register(tierSection));
  ctx.effect(() => ctx.canvas.generationSections.register(layoutSection));
  ctx.effect(() => ctx.canvas.generationSections.register(precisionSection));
  ctx.effect(() => ctx.canvas.imageGeneration.registerStrategy(layoutStrategy));
  ctx.effect(
    () => ctx.canvas.agentCapabilities.register({
      id: "workflow-moss:moss-layout",
      name: "MOSS \u533A\u57DF\u5E03\u5C40",
      order: 10,
      entry: "MOSS \u6A21\u578B\uFF088\u6B65/50\u6B65\uFF09\u7684\u56FE\u7247\u5361 \u2192 \u56FE\u50CF\u8BBE\u7F6E \u2192 \u533A\u57DF\u5E03\u5C40 \u2192 \u6253\u5F00\u533A\u57DF\u5E03\u5C40\u7F16\u8F91\u5668",
      when: "\u4E00\u5F20\u56FE\u91CC\u9700\u8981\u591A\u4E2A\u533A\u57DF\uFF0C\u6BCF\u4E2A\u533A\u57DF\u5355\u72EC\u586B\u5199\u63D0\u793A\u8BCD\u6216\u6587\u5B57",
      how: "\u5728\u7F16\u8F91\u5668\u91CC\u753B\u6846\uFF0C\u4E3A\u6BCF\u4E2A\u533A\u57DF\u586B\u5199\u63D0\u793A\u8BCD/\u6587\u5B57\uFF1B\u80CC\u666F\u6846\u5148\u753B\uFF0C\u4EBA\u7269\u3001\u7269\u4F53\u3001\u6587\u5B57\u6846\u540E\u753B\uFF1B\u786E\u8BA4\u540E\u751F\u6210\u3002\u533A\u57DF\u7C7B\u578B\uFF1A\u80CC\u666F/\u4EBA\u7269/\u7269\u4F53/\u6587\u5B57",
      limits: "\u4EC5 MOSS \u6A21\u578B\u53EF\u7528\uFF1B\u666E\u901A\u6587\u751F\u56FE\u4E0D\u4F1A\u4F7F\u7528\u65E7\u5E03\u5C40\uFF1B\u8FD9\u4E0D\u662F\u5C40\u90E8\u7F16\u8F91",
      uiOnly: true,
      distinction: "MOSS \u533A\u57DF\u5E03\u5C40\u662F\u5728 MOSS \u56FE\u4E0A\u753B\u591A\u4E2A\u533A\u57DF\u5E76\u5206\u522B\u5199\u63D0\u793A\u8BCD\uFF0C\u80CC\u666F\u5148\u753B\u3001\u4E3B\u4F53/\u6587\u5B57\u540E\u753B\uFF0C\u4EC5 MOSS \u6A21\u578B\u3002"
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
