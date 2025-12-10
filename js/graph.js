/*******************************************************
 * 1. MODEL (LOGIC & THUẬT TOÁN)
 *******************************************************/
class Node {
  constructor(id, x, y) {
    this.id = id;
    this.x = x;
    this.y = y;
  }
}

class Edge {
  constructor(u, v, w = 1.0, directed = false) {
    this.u = u;
    this.v = v;
    this.weight = w;
    this.isDirected = directed;
  }
}

class Graph {
  constructor() {
    this.nodes = [];
    this.edges = [];
  }

  addNode(x, y) {
    const id = this.nodes.length;
    this.nodes.push(new Node(id, x, y));
  }

  addEdge(u, v, w, directed) {
    for (const e of this.edges) {
      if (e.u === u && e.v === v) {
        e.weight = w;
        e.isDirected = directed;
        return;
      }
      if (!directed && !e.isDirected && e.u === v && e.v === u) {
        e.weight = w;
        return;
      }
    }
    this.edges.push(new Edge(u, v, w, directed));
  }

  clear() {
    this.nodes = [];
    this.edges = [];
  }

  toDict() {
    return {
      nodes: this.nodes.map(n => ({ id: n.id, x: n.x, y: n.y })),
      edges: this.edges.map(e => ({
        u: e.u,
        v: e.v,
        w: e.weight,
        d: e.isDirected
      }))
    };
  }

  fromDict(data) {
    this.clear();
    const nodes = [...data.nodes].sort((a, b) => a.id - b.id);
    for (const n of nodes) {
      this.nodes.push(new Node(n.id, n.x, n.y));
    }
    for (const e of data.edges) {
      this.edges.push(new Edge(e.u, e.v, e.w, e.d || false));
    }
  }

  getAdj(directed = false) {
    const adj = {};
    for (const n of this.nodes) adj[n.id] = [];
    for (const e of this.edges) {
      adj[e.u].push([e.v, e.weight]);
      if (!directed && !e.isDirected) {
        adj[e.v].push([e.u, e.weight]);
      }
    }
    return adj;
  }

  getMatrix() {
    const n = this.nodes.length;
    const mat = Array.from({ length: n }, () => Array(n).fill(0));
    for (const e of this.edges) {
      mat[e.u][e.v] = e.weight;
      if (!e.isDirected) mat[e.v][e.u] = e.weight;
    }
    return mat;
  }

  // BFS/DFS có tùy chọn thứ tự duyệt (descending)
  bfs(s, descending = false) {
    if (s == null || s >= this.nodes.length) return [];
    const adj = this.getAdj(false);
    const vis = new Set();
    const q = [];
    const path = [];
    vis.add(s);
    q.push(s);
    while (q.length) {
      const u = q.shift();
      path.push(u);
      let neighbors = adj[u].filter(([v]) => !vis.has(v));
      neighbors.sort((a, b) => descending ? b[0] - a[0] : a[0] - b[0]);
      for (const [v, w] of neighbors) {
        if (!vis.has(v)) {
          vis.add(v);
          q.push(v);
        }
      }
    }
    return path;
  }

  dfs(s, descending = false) {
    if (s == null || s >= this.nodes.length) return [];
    const adj = this.getAdj(false);
    const vis = new Set();
    const stack = [s];
    const path = [];
    while (stack.length) {
      const u = stack.pop();
      if (!vis.has(u)) {
        vis.add(u);
        path.push(u);
        let neighbors = adj[u].filter(([v]) => !vis.has(v));
        const sortReverse = !descending;
        neighbors.sort((a, b) => sortReverse ? b[0] - a[0] : a[0] - b[0]);
        for (const [v, w] of neighbors) {
          stack.push(v);
        }
      }
    }
    return path;
  }

  dijkstra(s, e) {
    const adj = this.getAdj(false);
    const n = this.nodes.length;
    const dist = {};
    const par = {};
    for (let i = 0; i < n; i++) {
      dist[i] = Infinity;
      par[i] = null;
    }
    dist[s] = 0;
    const pq = [];
    pq.push([0, s]);
    while (pq.length) {
      pq.sort((a, b) => a[0] - b[0]);
      const [d, u] = pq.shift();
      if (d > dist[u]) continue;
      if (u === e) break;
      for (const [v, w] of adj[u]) {
        if (dist[u] + w < dist[v]) {
          dist[v] = dist[u] + w;
          par[v] = u;
          pq.push([dist[v], v]);
        }
      }
    }
    if (dist[e] === Infinity) return { path: null, dist: Infinity };
    const path = [];
    let cur = e;
    while (cur != null) {
      path.push(cur);
      cur = par[cur];
    }
    path.reverse();
    return { path, dist: dist[e] };
  }

  // Bellman-Ford (có chu trình âm)
  bellmanFord(s, e) {
    const n = this.nodes.length;
    const dist = {};
    const par = {};
    for (let i = 0; i < n; i++) {
      dist[i] = Infinity;
      par[i] = null;
    }
    dist[s] = 0;

    for (let k = 0; k < n - 1; k++) {
      let changed = false;
      for (const edge of this.edges) {
        if (dist[edge.u] !== Infinity && dist[edge.u] + edge.weight < dist[edge.v]) {
          dist[edge.v] = dist[edge.u] + edge.weight;
          par[edge.v] = edge.u;
          changed = true;
        }
        if (!edge.isDirected) {
          if (dist[edge.v] !== Infinity && dist[edge.v] + edge.weight < dist[edge.u]) {
            dist[edge.u] = dist[edge.v] + edge.weight;
            par[edge.u] = edge.v;
            changed = true;
          }
        }
      }
      if (!changed) break;
    }

    for (const edge of this.edges) {
      if (dist[edge.u] !== Infinity && dist[edge.u] + edge.weight < dist[edge.v]) {
        return { path: null, dist: -Infinity };
      }
      if (!edge.isDirected && dist[edge.v] !== Infinity && dist[edge.v] + edge.weight < dist[edge.u]) {
        return { path: null, dist: -Infinity };
      }
    }

    if (dist[e] === Infinity) return { path: null, dist: Infinity };
    const path = [];
    let curr = e;
    while (curr != null) {
      path.push(curr);
      if (curr === s) break;
      curr = par[curr];
    }
    path.reverse();
    return { path, dist: dist[e] };
  }

  prim() {
    const n = this.nodes.length;
    if (!n) return { edges: [], weight: 0 };
    const adj = {};
    for (const node of this.nodes) adj[node.id] = [];
    for (const e of this.edges) {
      adj[e.u].push([e.v, e.weight]);
      adj[e.v].push([e.u, e.weight]);
    }
    const visited = new Set([0]);
    const pq = [];
    const mstEdges = [];
    let totalWeight = 0;
    for (const [v, w] of adj[0]) pq.push([w, 0, v]);
    while (pq.length && visited.size < n) {
      pq.sort((a, b) => a[0] - b[0]);
      const [w, u, v] = pq.shift();
      if (visited.has(v)) continue;
      visited.add(v);
      mstEdges.push(new Edge(u, v, w, false));
      totalWeight += w;
      for (const [nv, nw] of adj[v]) {
        if (!visited.has(nv)) pq.push([nw, v, nv]);
      }
    }
    return { edges: mstEdges, weight: totalWeight };
  }

  kruskal() {
    const n = this.nodes.length;
    const parent = [];
    for (let i = 0; i < n; i++) parent[i] = i;
    const find = (x) => {
      if (parent[x] === x) return x;
      parent[x] = find(parent[x]);
      return parent[x];
    };
    const union = (a, b) => {
      const ra = find(a), rb = find(b);
      if (ra !== rb) {
        parent[ra] = rb;
        return true;
      }
      return false;
    };
    const sorted = [...this.edges].sort((a, b) => a.weight - b.weight);
    const mst = [];
    let totalWeight = 0;
    for (const e of sorted) {
      if (union(e.u, e.v)) {
        mst.push(new Edge(e.u, e.v, e.weight, false));
        totalWeight += e.weight;
      }
    }
    return { edges: mst, weight: totalWeight };
  }

  // Hamilton cycle check
  checkHamilton() {
    const n = this.nodes.length;
    if (!n) return { found: false, path: [] };
    const adj = this.getAdj(false);
    const visited = new Array(n).fill(false);
    const path = [];

    const isSafe = (v, pos, pathArr) => {
      const u = pathArr[pos - 1];
      let isAdj = false;
      for (const [nei] of adj[u]) {
        if (nei === v) { isAdj = true; break; }
      }
      if (!isAdj) return false;
      if (visited[v]) return false;
      return true;
    };

    const hamUtil = (pos) => {
      if (pos === n) {
        const start = path[0];
        const last = path[path.length - 1];
        for (const [nei] of adj[last]) {
          if (nei === start) return true;
        }
        return false;
      }
      for (let v = 0; v < n; v++) {
        if (isSafe(v, pos, path)) {
          path.push(v);
          visited[v] = true;
          if (hamUtil(pos + 1)) return true;
          visited[v] = false;
          path.pop();
        }
      }
      return false;
    };

    for (let startNode = 0; startNode < n; startNode++) {
      path.length = 0;
      path.push(startNode);
      visited.fill(false);
      visited[startNode] = true;
      if (hamUtil(1)) {
        path.push(path[0]);
        return { found: true, path: [...path] };
      }
    }
    return { found: false, path: [] };
  }

  // Euler status (0: none, 1: path, 2: cycle)
  getEulerStatus() {
    if (!this.nodes.length) return { status: 0, msg: "Đồ thị trống", autoStart: null };
    const isDirectedGraph = this.edges.some(e => e.isDirected);

    const adjUndirected = {};
    const degCheck = {};
    for (const n of this.nodes) {
      adjUndirected[n.id] = [];
      degCheck[n.id] = 0;
    }
    for (const e of this.edges) {
      adjUndirected[e.u].push(e.v);
      adjUndirected[e.v].push(e.u);
      degCheck[e.u] += 1;
      degCheck[e.v] += 1;
    }
    const nonZero = this.nodes.filter(n => degCheck[n.id] > 0).map(n => n.id);
    if (!nonZero.length) return { status: 0, msg: "Không có cạnh nào", autoStart: null };

    const startBfs = nonZero[0];
    const q = [startBfs];
    const vis = new Set([startBfs]);
    let cnt = 0;
    while (q.length) {
      const u = q.shift();
      cnt++;
      for (const v of adjUndirected[u]) {
        if (!vis.has(v)) {
          vis.add(v);
          q.push(v);
        }
      }
    }
    if (cnt !== nonZero.length) {
      return { status: 0, msg: "Đồ thị không liên thông", autoStart: null };
    }

    if (isDirectedGraph) {
      const inDeg = {};
      const outDeg = {};
      for (const n of this.nodes) {
        inDeg[n.id] = 0;
        outDeg[n.id] = 0;
      }
      for (const e of this.edges) {
        if (e.isDirected) {
          outDeg[e.u] += 1;
          inDeg[e.v] += 1;
        } else {
          outDeg[e.u] += 1;
          inDeg[e.v] += 1;
          outDeg[e.v] += 1;
          inDeg[e.u] += 1;
        }
      }
      let isCycle = true;
      for (const n of this.nodes) {
        if (inDeg[n.id] !== outDeg[n.id]) {
          isCycle = false;
          break;
        }
      }
      if (isCycle) {
        return {
          status: 2,
          msg: "Đồ thị CÓ HƯỚNG: Chu trình Euler",
          autoStart: nonZero[0]
        };
      }

      const startNodes = [];
      const endNodes = [];
      let othersOK = true;
      for (const n of this.nodes) {
        const diff = outDeg[n.id] - inDeg[n.id];
        if (diff === 1) startNodes.push(n.id);
        else if (diff === -1) endNodes.push(n.id);
        else if (diff !== 0) { othersOK = false; break; }
      }
      if (othersOK && startNodes.length === 1 && endNodes.length === 1) {
        return {
          status: 1,
          msg: "Đồ thị CÓ HƯỚNG: Đường đi Euler",
          autoStart: startNodes[0]
        };
      }
      return { status: 0, msg: "Đồ thị CÓ HƯỚNG: Không Euler", autoStart: null };
    } else {
      const degree = {};
      for (const n of this.nodes) degree[n.id] = 0;
      for (const e of this.edges) {
        degree[e.u] += 1;
        degree[e.v] += 1;
      }
      const oddNodes = this.nodes.filter(n => degree[n.id] % 2 !== 0).map(n => n.id);
      if (oddNodes.length === 0) {
        return {
          status: 2,
          msg: "Đồ thị VÔ HƯỚNG: Chu trình Euler",
          autoStart: nonZero[0]
        };
      } else if (oddNodes.length === 2) {
        return {
          status: 1,
          msg: "Đồ thị VÔ HƯỚNG: Đường đi Euler",
          autoStart: oddNodes[0]
        };
      } else {
        return {
          status: 0,
          msg: `Đồ thị VÔ HƯỚNG: Không Euler (${oddNodes.length} đỉnh bậc lẻ)`,
          autoStart: null
        };
      }
    }
  }

  // Fleury
  fleury(startNode) {
    const isDirected = this.edges.some(e => e.isDirected);
    const adj = {};
    for (const n of this.nodes) adj[n.id] = [];
    for (const e of this.edges) {
      adj[e.u].push(e.v);
      if (!isDirected || !e.isDirected) {
        adj[e.v].push(e.u);
      }
    }
    const path = [startNode];
    let curr = startNode;
    while (true) {
      if (!adj[curr] || !adj[curr].length) break;
      let chosen = -1;
      if (adj[curr].length === 1) {
        chosen = adj[curr][0];
      } else {
        chosen = adj[curr][0]; // bản đơn giản
      }
      adj[curr] = adj[curr].filter(v => v !== chosen);
      if (!isDirected) {
        if (adj[chosen]) {
          const idx = adj[chosen].indexOf(curr);
          if (idx !== -1) adj[chosen].splice(idx, 1);
        }
      }
      path.push(chosen);
      curr = chosen;
    }
    return path;
  }

  // Hierholzer
  hierholzer(startNode) {
    const isDirected = this.edges.some(e => e.isDirected);
    const adj = {};
    for (const n of this.nodes) adj[n.id] = [];
    for (const e of this.edges) {
      adj[e.u].push(e.v);
      if (!isDirected || !e.isDirected) {
        adj[e.v].push(e.u);
      }
    }
    for (const k in adj) {
      adj[k].sort((a, b) => b - a); // sort desc
    }
    const stack = [startNode];
    const path = [];
    while (stack.length) {
      const v = stack[stack.length - 1];
      if (adj[v] && adj[v].length) {
        const u = adj[v].pop();
        if (!isDirected && adj[u]) {
          const idx = adj[u].indexOf(v);
          if (idx !== -1) adj[u].splice(idx, 1);
        }
        stack.push(u);
      } else {
        path.push(stack.pop());
      }
    }
    return path.reverse();
  }

  checkBipartite() {
    if (!this.nodes.length) return { ok: false, colors: {} };
    const adj = {};
    for (const n of this.nodes) adj[n.id] = [];
    for (const e of this.edges) {
      adj[e.u].push(e.v);
      adj[e.v].push(e.u);
    }
    const color = {};
    for (let i = 0; i < this.nodes.length; i++) {
      if (color[i] == null) {
        color[i] = 0;
        const q = [i];
        while (q.length) {
          const u = q.shift();
          for (const v of adj[u]) {
            if (color[v] == null) {
              color[v] = 1 - color[u];
              q.push(v);
            } else if (color[v] === color[u]) {
              return { ok: false, colors: {} };
            }
          }
        }
      }
    }
    return { ok: true, colors: color };
  }

  fordFulkerson(s, t) {
    const n = this.nodes.length;
    const cap = Array.from({ length: n }, () => Array(n).fill(0));
    for (const e of this.edges) {
      cap[e.u][e.v] = e.weight;
      if (!e.isDirected) cap[e.v][e.u] = e.weight;
    }
    let maxFlow = 0;
    while (true) {
      const parent = Array(n).fill(-1);
      parent[s] = -2;
      let pathFlow = 0;
      const q = [[s, Infinity]];
      while (q.length) {
        const [u, flow] = q.shift();
        for (let v = 0; v < n; v++) {
          if (parent[v] === -1 && cap[u][v] > 0) {
            parent[v] = u;
            const newFlow = Math.min(flow, cap[u][v]);
            if (v === t) {
              pathFlow = newFlow;
              break;
            }
            q.push([v, newFlow]);
          }
        }
        if (pathFlow > 0) break;
      }
      if (pathFlow === 0) break;
      maxFlow += pathFlow;
      let cur = t;
      while (cur !== s) {
        const p = parent[cur];
        cap[p][cur] -= pathFlow;
        cap[cur][p] += pathFlow;
        cur = p;
      }
    }
    return maxFlow;
  }
}

// Global instance cho toàn app
const graph = new Graph();
