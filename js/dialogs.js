/*******************************************************
 * EDGE DIALOG
 *******************************************************/
const edgeOverlay = document.getElementById("edgeDialogOverlay");
const edgeInfo = document.getElementById("edgeDialogInfo");
const edgeWeightInput = document.getElementById("edgeWeightInput");
const edgeDirectedInput = document.getElementById("edgeDirectedInput");
const edgeDialogOk = document.getElementById("edgeDialogOk");
const edgeDialogCancel = document.getElementById("edgeDialogCancel");

let edgeDialogFrom = null;
let edgeDialogTo = null;

function openEdgeDialog(u, v) {
  edgeDialogFrom = u;
  edgeDialogTo = v;
  edgeInfo.innerHTML = `<b>Kết nối:</b> ${u} ➜ ${v}`;
  edgeWeightInput.value = "1";
  edgeDirectedInput.checked = false; // mặc định vô hướng
  edgeOverlay.style.display = "flex";
  edgeWeightInput.focus();
}

function closeEdgeDialog() {
  edgeOverlay.style.display = "none";
  selectedNode = null;
  drawGraph();
}

edgeWeightInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    edgeDialogOk.click();
  }
});

edgeDialogOk.addEventListener("click", () => {
  const val = parseFloat(edgeWeightInput.value);
  if (Number.isNaN(val)) {
    alert("Vui lòng nhập số thực hợp lệ!");
    return;
  }
  const dir = edgeDirectedInput.checked;
  saveState();
  graph.addEdge(edgeDialogFrom, edgeDialogTo, val, dir);
  closeEdgeDialog();
  drawGraph();
});

edgeDialogCancel.addEventListener("click", closeEdgeDialog);
edgeOverlay.addEventListener("click", (e) => {
  if (e.target === edgeOverlay) closeEdgeDialog();
});

/*******************************************************
 * BFS/DFS SELECTION DIALOG
 *******************************************************/
function openBFSDFSDialog(mode) {
  const overlay = document.getElementById("bfsdfsDialogOverlay");
  const title = document.getElementById("bfsdfsTitle");
  const select = document.getElementById("bfsdfsSelect");
  const orderCheckbox = document.getElementById("bfsdfsOrder");

  title.innerText = mode === "bfs" ? "BFS" : "DFS";

  select.innerHTML = "";
  for (let n of graph.nodes) {
    const op = document.createElement("option");
    op.value = n.id;
    op.innerText = n.id;
    select.appendChild(op);
  }

  orderCheckbox.checked = false;
  overlay.style.display = "flex";

  return new Promise(resolve => {
    const okBtn = document.getElementById("bfsdfsOk");
    const cancelBtn = document.getElementById("bfsdfsCancel");

    okBtn.onclick = () => {
      overlay.style.display = "none";
      resolve({
        start: parseInt(select.value),
        desc: orderCheckbox.checked
      });
    };

    cancelBtn.onclick = () => {
      overlay.style.display = "none";
      resolve(null);
    };

    overlay.onclick = (e) => {
      if (e.target === overlay) {
        overlay.style.display = "none";
        resolve(null);
      }
    };
  });
}

/*******************************************************
 * DATA DIALOG
 *******************************************************/
const dataOverlay = document.getElementById("dataDialogOverlay");
const dataClose = document.getElementById("dataDialogClose");
const edgesTabDiv = document.getElementById("edgesTab");
const matrixTabDiv = document.getElementById("matrixTab");
const adjTabDiv = document.getElementById("adjTab");

document.getElementById("btnShowData").addEventListener("click", () => {
  refreshDataTabs();
  dataOverlay.style.display = "flex";
});

dataOverlay.addEventListener("click", (e) => {
  if (e.target === dataOverlay) dataOverlay.style.display = "none";
});

dataClose.addEventListener("click", () => dataOverlay.style.display = "none");

document.querySelectorAll(".tab-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    const tabId = btn.dataset.tab;
    document.querySelectorAll(".tab-panel").forEach(panel => {
      if (panel.id === tabId) panel.classList.add("active");
      else panel.classList.remove("active");
    });
  });
});

function refreshDataTabs() {
  let html = "<table><thead><tr><th>Nguồn (U)</th><th>Đích (V)</th><th>Trọng số (W)</th><th>Hướng</th></tr></thead><tbody>";
  for (const e of graph.edges) {
    html += `<tr><td>${e.u}</td><td>${e.v}</td><td>${e.weight}</td><td>${e.isDirected ? "Có" : "Không"}</td></tr>`;
  }
  html += "</tbody></table>";
  edgesTabDiv.innerHTML = html;

  const n = graph.nodes.length;
  const mat = graph.getMatrix();
  let htmlMat = "<table><thead><tr><th></th>";
  for (let i = 0; i < n; i++) htmlMat += `<th>${i}</th>`;
  htmlMat += "</tr></thead><tbody>";
  for (let i = 0; i < n; i++) {
    htmlMat += `<tr><th>${i}</th>`;
    for (let j = 0; j < n; j++) {
      const x = mat[i][j];
      let cell = (x !== 0) ? x : ".";
      htmlMat += `<td>${cell}</td>`;
    }
    htmlMat += "</tr>";
  }
  htmlMat += "</tbody></table>";
  matrixTabDiv.innerHTML = htmlMat;

  const adj = graph.getAdj(false);
  let txt = "";
  for (const [k, v] of Object.entries(adj)) {
    txt += `Node ${k} -> ${JSON.stringify(v)}\n`;
  }
  adjTabDiv.innerHTML = `<pre>${txt}</pre>`;
}
