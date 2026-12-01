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

// infinite-canvas/plugins/canvas/right-click-gestures/src/index.tsx
var DEFAULT_COLOR = "#6ec8ff";
var MOVE_THRESHOLD = 8;
var CUT_TOLERANCE = 14;
var MIN_CUT_LENGTH = 18;
var MAX_POINTS = 900;
var visual = { points: [], visible: false, color: DEFAULT_COLOR };
var visualListeners = /* @__PURE__ */ new Set();
var visualFrame = 0;
var fadeTimer = null;
var gesture = null;
var suppressMenu = false;
var suppressTimer = null;
var suppressAuxClick = false;
var suppressAuxTimer = null;
function emitVisual(next) {
  visual = next;
  for (const listener of visualListeners) listener(next);
}
function scheduleVisual(points, color) {
  if (visualFrame) return;
  visualFrame = requestAnimationFrame(() => {
    visualFrame = 0;
    emitVisual({ points: points.slice(), visible: true, color });
  });
}
function hideTrail() {
  if (visualFrame) {
    cancelAnimationFrame(visualFrame);
    visualFrame = 0;
  }
  emitVisual({ ...visual, visible: false });
  if (fadeTimer) clearTimeout(fadeTimer);
  fadeTimer = setTimeout(() => {
    fadeTimer = null;
    if (!gesture) emitVisual({ ...visual, points: [], visible: false });
  }, 280);
}
function armMenuSuppression() {
  suppressMenu = true;
  if (suppressTimer) clearTimeout(suppressTimer);
  suppressTimer = setTimeout(() => {
    suppressTimer = null;
    suppressMenu = false;
  }, 900);
}
function armAuxClickSuppression() {
  suppressAuxClick = true;
  if (suppressAuxTimer) clearTimeout(suppressAuxTimer);
  suppressAuxTimer = setTimeout(() => {
    suppressAuxTimer = null;
    suppressAuxClick = false;
  }, 900);
}
function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}
function uniqueConsecutive(ids) {
  const result = [];
  for (const id2 of ids) if (id2 && result[result.length - 1] !== id2) result.push(id2);
  return result;
}
function trailPoint(event) {
  return { x: event.screenX, y: event.screenY, wx: event.worldX, wy: event.worldY, cx: event.clientX, cy: event.clientY };
}
function connectChain(chain, host) {
  const existing = new Set(host.getConnections().map((connection) => `${connection.fromNodeId}\0${connection.toNodeId}`));
  const ops = [];
  for (let index = 0; index < chain.length - 1; index += 1) {
    const fromNodeId = chain[index];
    const toNodeId = chain[index + 1];
    if (!fromNodeId || !toNodeId || fromNodeId === toNodeId) continue;
    const key = `${fromNodeId}\0${toNodeId}`;
    if (existing.has(key)) continue;
    existing.add(key);
    ops.push({ type: "connect_nodes", fromNodeId, toNodeId });
  }
  if (ops.length) host.applyOps(ops);
}
function createShapeCard(kind, center, host) {
  const type = kind === "triangle" ? "image" : "video";
  const spec = host.getNodeSpec(type);
  const id2 = `${type}-${crypto.randomUUID()}`;
  host.addNode({
    id: id2,
    type,
    title: spec.title,
    position: { x: center.x - spec.width / 2, y: center.y - spec.height / 2 },
    width: spec.width,
    height: spec.height,
    metadata: { status: "idle" }
  });
  host.applyOps([{ type: "select_nodes", ids: [id2] }]);
}
function pointSegmentDistance(point, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lengthSq = dx * dx + dy * dy;
  if (!lengthSq) return distance(point, a);
  const t = Math.max(0, Math.min(1, ((point.x - a.x) * dx + (point.y - a.y) * dy) / lengthSq));
  return Math.hypot(point.x - (a.x + t * dx), point.y - (a.y + t * dy));
}
function minDistanceToStroke(point, stroke) {
  let best = Infinity;
  for (let index = 1; index < stroke.length; index += 1) {
    best = Math.min(best, pointSegmentDistance(point, stroke[index - 1], stroke[index]));
    if (best < 0.5) break;
  }
  return best;
}
function hitConnectionsAlongStroke(stroke) {
  const ids = /* @__PURE__ */ new Set();
  for (let index = 1; index < stroke.length; index += 1) {
    const from = stroke[index - 1];
    const to = stroke[index];
    const steps = Math.max(1, Math.ceil(distance(from, to) / 4));
    for (let step = 0; step <= steps; step += 1) {
      const ratio = step / steps;
      const x = from.cx + (to.cx - from.cx) * ratio;
      const y = from.cy + (to.cy - from.cy) * ratio;
      for (const element of document.elementsFromPoint(x, y)) {
        const id2 = element.closest("[data-connection-id]")?.getAttribute("data-connection-id");
        if (id2) ids.add(id2);
      }
    }
  }
  return [...ids];
}
function cutConnections(stroke, host, viewport) {
  if (stroke.length < 2 || pathLength(stroke) < MIN_CUT_LENGTH) return;
  const domIds = hitConnectionsAlongStroke(stroke);
  if (domIds.length) {
    host.applyOps([{ type: "delete_connections", ids: domIds }]);
    return;
  }
  const threshold = CUT_TOLERANCE / Math.max(0.05, viewport.k);
  const nodes = new Map(host.getNodes().map((node) => [node.id, node]));
  const cutIds = [];
  for (const connection of host.getConnections()) {
    const from = nodes.get(connection.fromNodeId);
    const to = nodes.get(connection.toNodeId);
    if (!from || !to) continue;
    const start = { x: from.position.x + from.width, y: from.position.y + from.height / 2 };
    const end = { x: to.position.x, y: to.position.y + to.height / 2 };
    const curvature = Math.max(Math.abs(end.x - start.x) * 0.5, 50);
    const c1 = { x: start.x + curvature, y: start.y };
    const c2 = { x: end.x - curvature, y: end.y };
    let crossed = false;
    for (let step = 0; step <= 40; step += 1) {
      const t = step / 40;
      const inv = 1 - t;
      const point = {
        x: inv * inv * inv * start.x + 3 * inv * inv * t * c1.x + 3 * inv * t * t * c2.x + t * t * t * end.x,
        y: inv * inv * inv * start.y + 3 * inv * inv * t * c1.y + 3 * inv * t * t * c2.y + t * t * t * end.y
      };
      if (minDistanceToStroke(point, stroke) <= threshold) {
        crossed = true;
        break;
      }
    }
    if (crossed) cutIds.push(connection.id);
  }
  if (cutIds.length) host.applyOps([{ type: "delete_connections", ids: cutIds }]);
}
function pathLength(points) {
  let total = 0;
  for (let index = 1; index < points.length; index += 1) total += distance(points[index - 1], points[index]);
  return total;
}
function polygonArea(points) {
  let area = 0;
  for (let index = 0; index < points.length; index += 1) {
    const next = points[(index + 1) % points.length];
    area += points[index].x * next.y - next.x * points[index].y;
  }
  return area / 2;
}
function dedupePoints(points, minimum = 1.5) {
  const result = [];
  for (const point of points) {
    const last = result[result.length - 1];
    if (!last || distance(last, point) >= minimum) result.push(point);
  }
  return result;
}
function rdp(points, epsilon) {
  if (points.length <= 2) return points;
  const first = points[0];
  const last = points[points.length - 1];
  let index = -1;
  let maxDistance = 0;
  for (let cursor = 1; cursor < points.length - 1; cursor += 1) {
    const current = pointSegmentDistance(points[cursor], first, last);
    if (current > maxDistance) {
      maxDistance = current;
      index = cursor;
    }
  }
  if (maxDistance <= epsilon || index < 0) return [first, last];
  return [...rdp(points.slice(0, index + 1), epsilon).slice(0, -1), ...rdp(points.slice(index), epsilon)];
}
function cross(o, a, b) {
  return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
}
function convexHull(points) {
  const sorted = [...points].sort((a, b) => a.x - b.x || a.y - b.y);
  if (sorted.length < 3) return sorted;
  const lower = [];
  for (const point of sorted) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], point) <= 0) lower.pop();
    lower.push(point);
  }
  const upper = [];
  for (let index = sorted.length - 1; index >= 0; index -= 1) {
    const point = sorted[index];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], point) <= 0) upper.pop();
    upper.push(point);
  }
  return lower.slice(0, -1).concat(upper.slice(0, -1));
}
function redundantVertex(ring, index, epsilon) {
  const previous = ring[(index - 1 + ring.length) % ring.length];
  const point = ring[index];
  const next = ring[(index + 1) % ring.length];
  return pointSegmentDistance(point, previous, next) <= epsilon;
}
function triangleLike(ring, width, height, circularity) {
  if (circularity > 0.82) return false;
  const diagonal = Math.hypot(width, height);
  const epsilons = [0.04, 0.06, 0.08, 0.1, 0.13].map((ratio) => Math.max(3, diagonal * ratio));
  for (const epsilon of epsilons) {
    const simplified = rdp(ring, epsilon);
    if (simplified.length === 3) return true;
    if (simplified.length === 4 && simplified.some((_, index) => redundantVertex(simplified, index, epsilon * 1.15))) return true;
  }
  const hull = convexHull(ring);
  if (hull.length === 3) return true;
  return hull.length === 4 && hull.some((_, index) => redundantVertex(hull, index, diagonal * 0.09));
}
function detectShape(points) {
  const trail = dedupePoints(points);
  if (trail.length < 8) return null;
  const perimeter = pathLength(trail);
  if (perimeter < 70) return null;
  const first = trail[0];
  const last = trail[trail.length - 1];
  if (distance(first, last) > Math.max(40, perimeter * 0.2)) return null;
  const xs = trail.map((point) => point.x);
  const ys = trail.map((point) => point.y);
  const width = Math.max(...xs) - Math.min(...xs);
  const height = Math.max(...ys) - Math.min(...ys);
  if (Math.min(width, height) < 30) return null;
  const ring = distance(first, last) < 10 ? trail.slice(0, -1) : trail;
  if (ring.length < 8) return null;
  const area = Math.abs(polygonArea(ring));
  if (area < width * height * 0.07) return null;
  const circularity = 4 * Math.PI * area / (perimeter * perimeter);
  const center = ring.reduce((acc, point) => ({ x: acc.x + point.wx, y: acc.y + point.wy }), { x: 0, y: 0 });
  center.x /= ring.length;
  center.y /= ring.length;
  const screenCenter = ring.reduce((acc, point) => ({ x: acc.x + point.x, y: acc.y + point.y }), { x: 0, y: 0 });
  screenCenter.x /= ring.length;
  screenCenter.y /= ring.length;
  const hull = convexHull(ring);
  const meanRadius = ring.reduce((sum, point) => sum + distance(point, screenCenter), 0) / ring.length;
  const radiusDeviation = Math.sqrt(ring.reduce((sum, point) => sum + (distance(point, screenCenter) - meanRadius) ** 2, 0) / ring.length);
  const radiusVariation = meanRadius > 0 ? radiusDeviation / meanRadius : 1;
  if (hull.length >= 5 && circularity >= 0.7 && radiusVariation <= 0.14) return { kind: "circle", center };
  if (hull.length >= 6 && circularity >= 0.78) return { kind: "circle", center };
  if (triangleLike(ring, width, height, circularity)) return { kind: "triangle", center };
  return null;
}
function nodeAtPoint(host, viewport, screenX, screenY) {
  const x = (screenX - viewport.x) / viewport.k;
  const y = (screenY - viewport.y) / viewport.k;
  const nodes = host.getNodes();
  for (let index = nodes.length - 1; index >= 0; index -= 1) {
    const node = nodes[index];
    if (x >= node.position.x && x <= node.position.x + node.width && y >= node.position.y && y <= node.position.y + node.height) return node.id;
  }
  return null;
}
function settleGesture(current, event) {
  if (!current.moved) return;
  const hoverIds = uniqueConsecutive(current.hoverNodeIds);
  const endNodeId = event.targetNodeId || nodeAtPoint(current.host, current.viewport, event.screenX, event.screenY);
  if (current.startNodeId) {
    if (endNodeId && endNodeId !== current.startNodeId) {
      const chain = [current.startNodeId, ...hoverIds.filter((id2) => id2 !== current.startNodeId)];
      if (chain[chain.length - 1] !== endNodeId) chain.push(endNodeId);
      connectChain(chain, current.host);
      return;
    }
    cutConnections(current.points, current.host, current.viewport);
    return;
  }
  const shape = endNodeId ? null : detectShape(current.points);
  if (shape) {
    createShapeCard(shape.kind, shape.center, current.host);
    return;
  }
  cutConnections(current.points, current.host, current.viewport);
}
function onPointer(event) {
  if (event.phase === "down") {
    if (event.button !== 1) return false;
    event.originalEvent.preventDefault();
    if (gesture) gesture = null;
    suppressMenu = false;
    if (suppressTimer) {
      clearTimeout(suppressTimer);
      suppressTimer = null;
    }
    const start = trailPoint(event);
    gesture = {
      pointerId: event.pointerId,
      start,
      points: [start],
      startNodeId: event.targetNodeId || nodeAtPoint(event.host, event.viewport, event.screenX, event.screenY),
      hoverNodeIds: event.targetNodeId ? [event.targetNodeId] : [],
      moved: false,
      viewport: event.viewport,
      host: event.host,
      color: event.host.theme.node.activeStroke || DEFAULT_COLOR
    };
    emitVisual({ points: [start], visible: true, color: gesture.color });
    return true;
  }
  if (!gesture || event.pointerId !== gesture.pointerId) return false;
  if (event.phase === "move") {
    const point = trailPoint(event);
    const last = gesture.points[gesture.points.length - 1];
    if (!last || distance(last, point) >= 1.2) {
      gesture.points.push(point);
      if (gesture.points.length > MAX_POINTS) gesture.points.splice(0, gesture.points.length - MAX_POINTS);
      if (!gesture.moved && distance(gesture.start, point) > MOVE_THRESHOLD) gesture.moved = true;
      if (gesture.moved) {
        event.originalEvent.preventDefault();
        scheduleVisual(gesture.points, gesture.color);
      }
    }
    const hoverNodeId = event.targetNodeId || nodeAtPoint(gesture.host, gesture.viewport, event.screenX, event.screenY);
    if (hoverNodeId && gesture.hoverNodeIds[gesture.hoverNodeIds.length - 1] !== hoverNodeId) {
      gesture.hoverNodeIds.push(hoverNodeId);
    }
    return true;
  }
  if (event.phase === "up") {
    const current = gesture;
    gesture = null;
    if (current.moved) {
      event.originalEvent.preventDefault();
      armMenuSuppression();
      armAuxClickSuppression();
    }
    settleGesture(current, event);
    hideTrail();
    return true;
  }
  if (event.phase === "cancel") {
    if (gesture?.moved) {
      armMenuSuppression();
      armAuxClickSuppression();
    }
    gesture = null;
    hideTrail();
    return true;
  }
  return false;
}
function TrailOverlay({ host }) {
  const [state, setState] = useState(visual);
  useEffect(() => {
    const listener = (next) => setState(next);
    visualListeners.add(listener);
    setState(visual);
    return () => {
      visualListeners.delete(listener);
    };
  }, []);
  if (!state.points.length) return null;
  const path = state.points.map((point, index) => `${index ? "L" : "M"} ${point.x} ${point.y}`).join(" ");
  const color = state.color || host.theme.node.activeStroke || DEFAULT_COLOR;
  return /* @__PURE__ */ jsx("svg", { className: "absolute inset-0 h-full w-full overflow-visible", style: { pointerEvents: "none" }, children: /* @__PURE__ */ jsxs("g", { style: { opacity: state.visible ? 1 : 0, transition: "opacity 260ms ease" }, children: [
    /* @__PURE__ */ jsx("path", { d: path, fill: "none", stroke: color, strokeWidth: 12, strokeOpacity: 0.16, strokeLinecap: "round", strokeLinejoin: "round" }),
    /* @__PURE__ */ jsx("path", { d: path, fill: "none", stroke: color, strokeWidth: 3, strokeLinecap: "round", strokeLinejoin: "round" })
  ] }) });
}
function handleMiddleMouseDown(event) {
  if (event.button === 1 && gesture) event.preventDefault();
}
function handleAuxClick(event) {
  if (event.button !== 1) return;
  if (!suppressAuxClick && !gesture?.moved) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  suppressAuxClick = false;
  if (suppressAuxTimer) {
    clearTimeout(suppressAuxTimer);
    suppressAuxTimer = null;
  }
}
function handleNativeContextMenu(event) {
  const gesturing = Boolean(gesture?.moved);
  if (!suppressMenu && !gesturing) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  suppressMenu = false;
  if (suppressTimer) {
    clearTimeout(suppressTimer);
    suppressTimer = null;
  }
  if (gesturing) {
    gesture = null;
    hideTrail();
  }
}
function handleVisibilityChange() {
  if (document.visibilityState !== "visible" && gesture) {
    gesture = null;
    hideTrail();
  }
}
function handleWindowMouseOut(event) {
  if (!event.relatedTarget && gesture) {
    gesture = null;
    hideTrail();
  }
}
function handleSelectStart(event) {
  if (gesture?.moved) event.preventDefault();
}
function handleDragStart(event) {
  if (gesture?.moved) event.preventDefault();
}
var id = "right-click-gestures";
var name = "\u4E2D\u952E\u624B\u52BF\u64CD\u4F5C";
var version = "1.1.0";
var description = "\u753B\u5E03\u4E2D\u952E\u624B\u52BF\uFF1A\u6ED1\u52A8\u7559\u75D5\u3001\u5212\u65AD\u8FDE\u7EBF\u3001\u6309\u6ED1\u52A8\u987A\u5E8F\u4E32\u8054\u5361\u7247\u3001\u95ED\u5408\u4E09\u89D2/\u5706\u5F62\u5FEB\u901F\u521B\u5EFA\u56FE\u7247\u5361/\u89C6\u9891\u5361\uFF1B\u4E2D\u952E\u5E73\u79FB\u7531\u5E73\u79FB\u5DE5\u5177\u548C Space+\u5DE6\u952E\u66FF\u4EE3\u3002";
var inject = ["canvas"];
function apply(ctx) {
  ctx.effect(() => {
    const disposePointer = ctx.canvas.pointer.register({
      id: "middle-click-gesture",
      buttons: [1],
      priority: 20,
      onPointer
    });
    const disposeOverlay = ctx.canvas.canvasOverlays.register({
      id: "middle-click-gesture-trail",
      layer: "screen",
      Component: TrailOverlay
    });
    window.addEventListener("contextmenu", handleNativeContextMenu, true);
    window.addEventListener("mousedown", handleMiddleMouseDown, true);
    window.addEventListener("auxclick", handleAuxClick, true);
    window.addEventListener("selectstart", handleSelectStart, true);
    window.addEventListener("dragstart", handleDragStart, true);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("mouseout", handleWindowMouseOut, true);
    return () => {
      gesture = null;
      if (visualFrame) cancelAnimationFrame(visualFrame);
      if (fadeTimer) clearTimeout(fadeTimer);
      if (suppressTimer) clearTimeout(suppressTimer);
      if (suppressAuxTimer) clearTimeout(suppressAuxTimer);
      visualFrame = 0;
      fadeTimer = null;
      suppressTimer = null;
      suppressAuxTimer = null;
      suppressMenu = false;
      suppressAuxClick = false;
      emitVisual({ points: [], visible: false, color: DEFAULT_COLOR });
      window.removeEventListener("contextmenu", handleNativeContextMenu, true);
      window.removeEventListener("mousedown", handleMiddleMouseDown, true);
      window.removeEventListener("auxclick", handleAuxClick, true);
      window.removeEventListener("selectstart", handleSelectStart, true);
      window.removeEventListener("dragstart", handleDragStart, true);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("mouseout", handleWindowMouseOut, true);
      disposeOverlay();
      disposePointer();
    };
  });
}
export {
  apply,
  description,
  id,
  inject,
  name,
  version
};
