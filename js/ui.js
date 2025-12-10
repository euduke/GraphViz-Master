/*******************************************************
 * 2. UI + VẼ CANVAS + ZOOM/PAN
 *******************************************************/
const canvas = document.getElementById("graphCanvas");
const ctx = canvas.getContext("2d");

let historyStack = [];
const NODE_RADIUS = 25;

let selectedNode = null;
let draggingNode = null;
let isDraggingNode = false;
let dragOffsetX = 0;
let dragOffsetY = 0;

let viewScale = 1.0;
let viewOffsetX = 0;
let viewOffsetY = 0;
let isPanning = false;
let panLastX = 0;
let panLastY = 0;

let highlightNodes = new Map();
let highlightEdges = [];

function resizeCanvas() {
  const container = document.getElementById("canvas-container");
  const rect = container.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  canvas.style.width = rect.width + "px";
  canvas.style.height = rect.height + "px";
  ctx.scale(dpr, dpr);
  drawGraph();
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

canvas.addEventListener("contextmenu", (e) => e.preventDefault());

function worldToScreen(x, y) {
  return {
    x: x * viewScale + viewOffsetX,
    y: y * viewScale + viewOffsetY
  };
}

function screenToWorld(x, y) {
  return {
    x: (x - viewOffsetX) / viewScale,
    y: (y - viewOffsetY) / viewScale
  };
}

function saveState() {
  const state = JSON.stringify(graph.toDict());
  historyStack.push(state);
  if (historyStack.length > 20) historyStack.shift();
}

function undo() {
  if (!historyStack.length) {
    alert("Không còn thao tác nào để quay lại!");
    return;
  }
  const last = historyStack.pop();
  graph.fromDict(JSON.parse(last));
  selectedNode = null;
  draggingNode = null;
  highlightNodes.clear();
  highlightEdges = [];
  drawGraph();
}

function clearGraph() {
  saveState();
  graph.clear();
  selectedNode = null;
  draggingNode = null;
  highlightNodes.clear();
  highlightEdges = [];
  drawGraph();
}

function getMousePos(evt) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: evt.clientX - rect.left,
    y: evt.clientY - rect.top
  };
}

function findNodeAt(worldX, worldY) {
  for (const n of graph.nodes) {
    const dx = n.x - worldX;
    const dy = n.y - worldY;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist <= NODE_RADIUS) return n.id;
  }
  return null;
}

canvas.addEventListener("mousedown", (evt) => {
  const pos = getMousePos(evt);
  const worldPos = screenToWorld(pos.x, pos.y);
  if (evt.button === 1 || evt.button === 2) {
    isPanning = true;
    panLastX = evt.clientX;
    panLastY = evt.clientY;
    return;
  }
  if (evt.button !== 0) return;
  const nid = findNodeAt(worldPos.x, worldPos.y);
  if (nid != null) {
    draggingNode = nid;
    isDraggingNode = false;
    const n = graph.nodes[nid];
    dragOffsetX = worldPos.x - n.x;
    dragOffsetY = worldPos.y - n.y;
  } else {
    saveState();
    graph.addNode(worldPos.x, worldPos.y);
    selectedNode = null;
    drawGraph();
  }
});

canvas.addEventListener("mousemove", (evt) => {
  const pos = getMousePos(evt);
  const worldPos = screenToWorld(pos.x, pos.y);
  if (isPanning) {
    const dx = evt.clientX - panLastX;
    const dy = evt.clientY - panLastY;
    panLastX = evt.clientX;
    panLastY = evt.clientY;
    viewOffsetX += dx;
    viewOffsetY += dy;
    drawGraph();
    return;
  }
  if (draggingNode != null) {
    isDraggingNode = true;
    const n = graph.nodes[draggingNode];
    n.x = worldPos.x - dragOffsetX;
    n.y = worldPos.y - dragOffsetY;
    drawGraph();
  }
});

canvas.addEventListener("mouseup", (evt) => {
  const pos = getMousePos(evt);
  const worldPos = screenToWorld(pos.x, pos.y);
  if (evt.button === 1 || evt.button === 2) {
    isPanning = false;
    return;
  }
  if (evt.button !== 0) return;
  if (draggingNode != null) {
    const wasDragging = isDraggingNode;
    const releasedNode = draggingNode;
    draggingNode = null;
    isDraggingNode = false;
    if (wasDragging) {
      saveState();
      drawGraph();
      return;
    }
    if (selectedNode == null) {
      selectedNode = releasedNode;
      drawGraph();
    } else if (selectedNode !== releasedNode) {
      // gọi dialog cạnh
      openEdgeDialog(selectedNode, releasedNode);
    } else {
      selectedNode = null;
      drawGraph();
    }
    return;
  }
  const nid = findNodeAt(worldPos.x, worldPos.y);
  if (nid == null) {
    selectedNode = null;
    drawGraph();
  }
});

canvas.addEventListener("wheel", (evt) => {
  evt.preventDefault();
  const pos = getMousePos(evt);
  const worldBefore = screenToWorld(pos.x, pos.y);
  const zoomFactor = 1.1;
  if (evt.deltaY < 0) viewScale *= zoomFactor;
  else viewScale /= zoomFactor;
  if (viewScale < 0.2) viewScale = 0.2;
  if (viewScale > 5.0) viewScale = 5.0;
  viewOffsetX = pos.x - worldBefore.x * viewScale;
  viewOffsetY = pos.y - worldBefore.y * viewScale;
  drawGraph();
}, { passive: false });

function findReverseEdge(uId, vId) {
  return graph.edges.find(e => e.u === vId && e.v === uId);
}

function drawGraph() {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.restore();

  for (const e of graph.edges) drawEdge(e);
  for (const he of highlightEdges) drawEdgeHighlight(he.u, he.v, he.color || "#9b59b6");
  for (const n of graph.nodes) drawNode(n);
}

function drawEdge(e) {
  const u = graph.nodes[e.u];
  const v = graph.nodes[e.v];
  const su = worldToScreen(u.x, u.y);
  const sv = worldToScreen(v.x, v.y);

  let x1 = su.x, y1 = su.y;
  let x2 = sv.x, y2 = sv.y;

  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len === 0) return;

  const radiusScreen = NODE_RADIUS * viewScale;
  const reverseEdge = findReverseEdge(e.u, e.v);
  const isCurved = reverseEdge && e.isDirected && reverseEdge.isDirected;

  ctx.strokeStyle = "#34495e";
  ctx.lineWidth = 2.5;
  ctx.beginPath();

  let tx, ty;

  if (isCurved) {
    const offset = 30 * viewScale;
    const nx = -dy / len * offset;
    const ny = dx / len * offset;
    const cx = (x1 + x2) / 2 + nx;
    const cy = (y1 + y2) / 2 + ny;

    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(cx, cy, x2, y2);
    ctx.stroke();

    const vx = x2 - cx;
    const vy = y2 - cy;
    const vlen = Math.hypot(vx, vy);
    const reduction = radiusScreen + 5;
    const ratio = reduction / vlen;
    const arrX = x2 - vx * ratio;
    const arrY = y2 - vy * ratio;

    if (e.isDirected) {
      drawArrowHead(cx, cy, arrX, arrY);
    }
    tx = 0.25 * x1 + 0.5 * cx + 0.25 * x2;
    ty = 0.25 * y1 + 0.5 * cy + 0.25 * y2;

  } else {
    ctx.moveTo(x1, y1);
    let ex = x2;
    let ey = y2;
    if (e.isDirected) {
      const reduction = radiusScreen + 5;
      const ratio = reduction / len;
      ex = x2 - dx * ratio;
      ey = y2 - dy * ratio;
    }

    ctx.lineTo(ex, ey);
    ctx.stroke();

    if (e.isDirected) {
      drawArrowHead(x1, y1, ex, ey);
    }
    tx = (x1 + x2) / 2;
    ty = (y1 + y2) / 2;
  }

  const w = 34, h = 22;
  ctx.fillStyle = "white";
  ctx.strokeStyle = "#bdc3c7";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.rect(tx - w / 2, ty - h / 2, w, h);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#e74c3c";
  ctx.font = "bold 13px Verdana";
  const wVal = e.weight;
  const txt = Number.isInteger(wVal) ? String(wVal) : String(wVal);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(txt, tx, ty);
}

function drawArrowHead(fromX, fromY, toX, toY) {
  const headlen = 14;
  const angle = Math.atan2(toY - fromY, toX - fromX);
  ctx.beginPath();
  ctx.moveTo(toX, toY);
  ctx.lineTo(
    toX - headlen * Math.cos(angle - Math.PI / 6),
    toY - headlen * Math.sin(angle - Math.PI / 6)
  );
  ctx.lineTo(
    toX - headlen * Math.cos(angle + Math.PI / 6),
    toY - headlen * Math.sin(angle + Math.PI / 6)
  );
  ctx.closePath();
  ctx.fillStyle = "#34495e";
  ctx.fill();
}

function drawEdgeHighlight(uId, vId, color) {
  const u = graph.nodes[uId];
  const v = graph.nodes[vId];
  if (!u || !v) return;

  const su = worldToScreen(u.x, u.y);
  const sv = worldToScreen(v.x, v.y);
  let x1 = su.x, y1 = su.y;
  let x2 = sv.x, y2 = sv.y;

  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len === 0) return;

  const edgeUV = graph.edges.find(e => e.u === uId && e.v === vId);
  const edgeVU = graph.edges.find(e => e.u === vId && e.v === uId);
  const isCurved = edgeUV && edgeVU && edgeUV.isDirected && edgeVU.isDirected;

  ctx.strokeStyle = color;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x1, y1);

  if (isCurved) {
    const offset = 30 * viewScale;
    const nx = -dy / len * offset;
    const ny = dx / len * offset;
    const cx = (x1 + x2) / 2 + nx;
    const cy = (y1 + y2) / 2 + ny;
    ctx.quadraticCurveTo(cx, cy, x2, y2);
  } else {
    ctx.lineTo(x2, y2);
  }
  ctx.stroke();
}

function drawNode(n) {
  const s = worldToScreen(n.x, n.y);
  const isSel = n.id === selectedNode;
  const col = highlightNodes.get(n.id) || (isSel ? "#f1c40f" : "#2ecc71");
  let radiusScreen = NODE_RADIUS * viewScale;
  radiusScreen = Math.max(8, Math.min(radiusScreen, 60));

  ctx.beginPath();
  ctx.arc(s.x, s.y, radiusScreen, 0, Math.PI * 2);
  ctx.fillStyle = col;
  ctx.fill();

  ctx.lineWidth = isSel ? 5 : 3;
  ctx.strokeStyle = "#27ae60";
  ctx.stroke();

  ctx.fillStyle = "white";
  ctx.font = "bold 15px Verdana";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(String(n.id), s.x, s.y);
}

/*******************************************************
 * ANIMATIONS
 *******************************************************/
function animateNodePath(path, color = "#f1c40f", delay = 500, callback = null) {
  highlightNodes.clear();
  highlightEdges = [];
  drawGraph();
  if (!path || !path.length) {
    if (callback) callback();
    return;
  }
  path.forEach((nid, i) => {
    setTimeout(() => {
      highlightNodes.set(nid, color);
      drawGraph();
      if (i === path.length - 1 && callback) {
        setTimeout(callback, 100);
      }
    }, i * delay);
  });
}

function animateEdges(edges, color = "#9b59b6", delay = 300, callback = null) {
  highlightNodes.clear();
  highlightEdges = [];
  drawGraph();
  edges.forEach((e, i) => {
    setTimeout(() => {
      highlightEdges.push({ u: e.u, v: e.v, color });
      drawGraph();
      if (i === edges.length - 1 && callback) {
        setTimeout(callback, 100);
      }
    }, i * delay);
  });
}

// vẽ initial
drawGraph();
