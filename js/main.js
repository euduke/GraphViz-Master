/*******************************************************
 * ALGORITHM RUNNERS
 *******************************************************/
async function runBFS() {
  if (graph.nodes.length === 0) {
    alert("Đồ thị chưa có đỉnh!");
    return;
  }

  const res = await openBFSDFSDialog("bfs");
  if (!res) return;

  const path = graph.bfs(res.start, res.desc);
  animateNodePath(path, "#f1c40f", 400, () => {
    alert(`Thứ tự BFS (${res.desc ? "Lớn → Nhỏ" : "Nhỏ → Lớn"}): ${JSON.stringify(path)}`);
  });
}

async function runDFS() {
  if (graph.nodes.length === 0) {
    alert("Đồ thị chưa có đỉnh!");
    return;
  }

  const res = await openBFSDFSDialog("dfs");
  if (!res) return;

  const path = graph.dfs(res.start, res.desc);
  animateNodePath(path, "#f39c12", 400, () => {
    alert(`Thứ tự DFS (${res.desc ? "Lớn → Nhỏ" : "Nhỏ → Lớn"}): ${JSON.stringify(path)}`);
  });
}

function runDijkstra() {
  const hasNegative = graph.edges.some(e => e.weight < 0);
  if (hasNegative) {
    alert("Dijkstra KHÔNG hoạt động với trọng số ÂM!");
    return;
  }
  const s = prompt("Dijkstra - Điểm đi:");
  if (s == null) return;
  const e = prompt("Dijkstra - Điểm đến:");
  if (e == null) return;
  const start = parseInt(s, 10);
  const end = parseInt(e, 10);
  if (Number.isNaN(start) || start < 0 || Number.isNaN(end) || end < 0) {
    alert("Đỉnh không hợp lệ!");
    return;
  }
  const res = graph.dijkstra(start, end);
  if (!res.path) {
    alert("Không tìm thấy đường đi!");
    return;
  }
  animateNodePath(res.path, "#e74c3c", 450, () => {
    alert("Tổng chi phí: " + res.dist + "\nLộ trình: " + JSON.stringify(res.path));
  });
}

function runBellman() {
  const s = prompt("Bellman-Ford - Điểm đi:");
  if (s == null) return;
  const e = prompt("Bellman-Ford - Điểm đến:");
  if (e == null) return;
  const start = parseInt(s, 10);
  const end = parseInt(e, 10);
  if (Number.isNaN(start) || start < 0 || Number.isNaN(end) || end < 0) {
    alert("Đỉnh không hợp lệ!");
    return;
  }
  const res = graph.bellmanFord(start, end);
  if (res.dist === -Infinity) {
    alert("Phát hiện CHU TRÌNH ÂM!\nKhông thể tính đường đi ngắn nhất.");
    return;
  }
  if (!res.path) {
    alert("Không tìm thấy đường đi!");
    return;
  }
  animateNodePath(res.path, "#e74c3c", 450, () => {
    alert("Tổng chi phí (Bellman-Ford): " + res.dist + "\nLộ trình: " + JSON.stringify(res.path));
  });
}

function runPrim() {
  const hasDirected = graph.edges.some(e => e.isDirected);
  if (hasDirected) {
    alert("MST (Prim) chỉ dùng cho đồ thị VÔ HƯỚNG!");
    return;
  }
  const { edges, weight } = graph.prim();
  animateEdges(edges, "#3498db", 300, () => {
    alert("Prim MST - Tổng trọng số: " + weight);
  });
}

function runKruskal() {
  const hasDirected = graph.edges.some(e => e.isDirected);
  if (hasDirected) {
    alert("MST (Kruskal) chỉ dùng cho đồ thị VÔ HƯỚNG!");
    return;
  }
  const { edges, weight } = graph.kruskal();
  animateEdges(edges, "#9b59b6", 300, () => {
    alert("Kruskal MST - Tổng trọng số: " + weight);
  });
}

function runEulerCheck() {
  const res = graph.getEulerStatus();
  alert(res.msg);
}

function runFleury() {
  const status = graph.getEulerStatus();
  if (status.status === 0) {
    alert("Không thể chạy Fleury.\nLý do: " + status.msg);
    return;
  }
  let startNode = status.autoStart;
  if (status.status === 2) {
    const inp = prompt(
      "Fleury - Chọn đỉnh bắt đầu (mặc định " + startNode + "):",
      String(startNode)
    );
    if (inp !== null) {
      const v = parseInt(inp, 10);
      if (!Number.isNaN(v) && v >= 0 && v < graph.nodes.length) {
        const hasEdge = graph.edges.some(e => e.u === v || e.v === v);
        if (hasEdge) startNode = v;
        else alert("Đỉnh " + v + " cô lập, dùng mặc định " + startNode);
      }
    }
  }
  const path = graph.fleury(startNode);
  animateNodePath(path, "#f1c40f", 400, () => {
    alert("Kết quả Fleury: " + JSON.stringify(path));
  });
}

function runHierholzer() {
  const status = graph.getEulerStatus();
  if (status.status === 0) {
    alert("Không thể chạy Hierholzer.\nLý do: " + status.msg);
    return;
  }
  let startNode = status.autoStart;
  if (status.status === 2) {
    const inp = prompt(
      "Hierholzer - Chọn đỉnh bắt đầu (mặc định " + startNode + "):",
      String(startNode)
    );
    if (inp !== null) {
      const v = parseInt(inp, 10);
      if (!Number.isNaN(v) && v >= 0 && v < graph.nodes.length) {
        const hasEdge = graph.edges.some(e => e.u === v || e.v === v);
        if (hasEdge) startNode = v;
        else alert("Đỉnh " + v + " cô lập, dùng mặc định " + startNode);
      }
    }
  }
  const path = graph.hierholzer(startNode);
  animateNodePath(path, "#e67e22", 400, () => {
    alert("Kết quả Hierholzer: " + JSON.stringify(path));
  });
}

function runHamilton() {
  if (graph.nodes.length < 3) {
    alert("Cần ít nhất 3 đỉnh để xét chu trình Hamilton.");
    return;
  }
  const res = graph.checkHamilton();
  if (!res.found) {
    alert("Không tồn tại Chu trình Hamilton trong đồ thị này.");
    return;
  }
  animateNodePath(res.path, "#e84393", 450, () => {
    alert("Chu trình Hamilton tìm được: " + JSON.stringify(res.path));
  });
}

function runMaxFlow() {
  const s = prompt("Max Flow - Nguồn (S):");
  if (s == null) return;
  const t = prompt("Max Flow - Đích (T):");
  if (t == null) return;
  const start = parseInt(s, 10);
  const end = parseInt(t, 10);
  if (Number.isNaN(start) || Number.isNaN(end)) {
    alert("Đỉnh không hợp lệ!");
    return;
  }
  const flow = graph.fordFulkerson(start, end);
  alert("Max Flow - Luồng cực đại: " + flow);
}

function runBi() {
  const res = graph.checkBipartite();
  if (!res.ok) {
    alert("KHÔNG phải đồ thị 2 phía!");
    return;
  }
  highlightNodes.clear();
  for (const [nidStr, c] of Object.entries(res.colors)) {
    const nid = parseInt(nidStr, 10);
    highlightNodes.set(nid, c ? "#e74c3c" : "#3498db");
  }
  highlightEdges = [];
  drawGraph();
  alert("Là đồ thị 2 phía (bipartite).");
}

/*******************************************************
 * SAVE / LOAD
 *******************************************************/
const btnSave = document.getElementById("btnSave");
const btnLoad = document.getElementById("btnLoad");
const fileInput = document.getElementById("fileInput");

btnSave.addEventListener("click", () => {
  const dataStr = JSON.stringify(graph.toDict(), null, 2);
  const blob = new Blob([dataStr], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "graph_data.json";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
});

btnLoad.addEventListener("click", () => fileInput.click());

fileInput.addEventListener("change", (evt) => {
  const file = evt.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const data = JSON.parse(e.target.result);
      saveState();
      graph.fromDict(data);
      selectedNode = null;
      draggingNode = null;
      highlightNodes.clear();
      highlightEdges = [];
      drawGraph();
    } catch (err) {
      alert("File JSON lỗi!");
    }
  };
  reader.readAsText(file);
  fileInput.value = "";
});

/*******************************************************
 * ADVANCED DIALOG (THƯ VIỆN THUẬT TOÁN)
 *******************************************************/
const advOverlay = document.getElementById("advDialogOverlay");
const advClose = document.getElementById("advDialogClose");

document.getElementById("btnAdv").addEventListener("click", () => {
  advOverlay.style.display = "flex";
});

advOverlay.addEventListener("click", (e) => {
  if (e.target === advOverlay) advOverlay.style.display = "none";
});

advClose.addEventListener("click", () => advOverlay.style.display = "none");

document.getElementById("btnDijkstra").addEventListener("click", () => {
  advOverlay.style.display = "none";
  runDijkstra();
});
document.getElementById("btnBellman").addEventListener("click", () => {
  advOverlay.style.display = "none";
  runBellman();
});
document.getElementById("btnPrim").addEventListener("click", () => {
  advOverlay.style.display = "none";
  runPrim();
});
document.getElementById("btnKruskal").addEventListener("click", () => {
  advOverlay.style.display = "none";
  runKruskal();
});
document.getElementById("btnEulerCheck").addEventListener("click", () => {
  advOverlay.style.display = "none";
  runEulerCheck();
});
document.getElementById("btnFleury").addEventListener("click", () => {
  advOverlay.style.display = "none";
  runFleury();
});
document.getElementById("btnHierholzer").addEventListener("click", () => {
  advOverlay.style.display = "none";
  runHierholzer();
});
document.getElementById("btnHamilton").addEventListener("click", () => {
  advOverlay.style.display = "none";
  runHamilton();
});
document.getElementById("btnMaxFlow").addEventListener("click", () => {
  advOverlay.style.display = "none";
  runMaxFlow();
});
document.getElementById("btnBi").addEventListener("click", () => {
  advOverlay.style.display = "none";
  runBi();
});

/*******************************************************
 * BUTTONS & HOTKEYS
 *******************************************************/
document.getElementById("btnUndo").addEventListener("click", undo);
document.getElementById("btnClear").addEventListener("click", clearGraph);
document.getElementById("btnBFS").addEventListener("click", runBFS);
document.getElementById("btnDFS").addEventListener("click", runDFS);

window.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
    e.preventDefault();
    undo();
  }
});
