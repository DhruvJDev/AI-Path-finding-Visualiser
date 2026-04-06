import React, { useState, useEffect, useRef, useCallback } from "react";

const ROWS = 20;
const COLS = 30;
const CELL = 28;

const COLORS = {
  empty: "var(--color-background-primary)",
  wall: "#2C2C2A",
  start: "#1D9E75",
  end: "#D85A30",
  visited: "#B5D4F4",
  visiting: "#85B7EB",
  path: "#EF9F27",
  bestPath: "#EF9F27",
  worstPath: "#E24B4A",
  avgPath: "#7F77DD",
};

const ALGORITHMS = ["BFS", "DFS", "A*", "Hill Climbing", "Best First", "MiniMax"];

const MODES = ["Best Case", "Average Case", "Worst Case"];

function createGrid()
{
  return Array.from({ length: ROWS }, (_, r) =>
    Array.from({ length: COLS }, (_, c) => ({
      row: r, col: c, type: "empty", g: 0, h: 0, f: 0, parent: null,
    }))
  );
}

function heuristic(a, b)
{
  return Math.abs(a.row - b.row) + Math.abs(a.col - b.col);
}

function getNeighbors(grid, node)
{
  const dirs = [[0, 1], [1, 0], [0, -1], [-1, 0]];
  return dirs.reduce((acc, [dr, dc]) =>
  {
    const r = node.row + dr, c = node.col + dc;
    if (r >= 0 && r < ROWS && c >= 0 && c < COLS && grid[r][c].type !== "wall")
    {
      acc.push(grid[r][c]);
    }
    return acc;
  }, []);
}

function bfs(grid, start, end)
{
  const visited = new Set();
  const queue = [start];
  const visitedOrder = [];
  const parentMap = new Map();
  visited.add(`${start.row},${start.col}`);
  while (queue.length)
  {
    const curr = queue.shift();
    visitedOrder.push(curr);
    if (curr.row === end.row && curr.col === end.col)
    {
      return { visitedOrder, path: reconstructPath(parentMap, end) };
    }
    for (const nb of getNeighbors(grid, curr))
    {
      const key = `${nb.row},${nb.col}`;
      if (!visited.has(key))
      {
        visited.add(key);
        parentMap.set(key, curr);
        queue.push(nb);
      }
    }
  }
  return { visitedOrder, path: [] };
}

function dfs(grid, start, end)
{
  const visited = new Set();
  const stack = [start];
  const visitedOrder = [];
  const parentMap = new Map();
  while (stack.length)
  {
    const curr = stack.pop();
    const key = `${curr.row},${curr.col}`;
    if (visited.has(key)) continue;
    visited.add(key);
    visitedOrder.push(curr);
    if (curr.row === end.row && curr.col === end.col)
    {
      return { visitedOrder, path: reconstructPath(parentMap, end) };
    }
    for (const nb of getNeighbors(grid, curr))
    {
      const nk = `${nb.row},${nb.col}`;
      if (!visited.has(nk))
      {
        parentMap.set(nk, curr);
        stack.push(nb);
      }
    }
  }
  return { visitedOrder, path: [] };
}

function astar(grid, start, end)
{
  const openSet = [{ ...start, g: 0, h: heuristic(start, end), f: heuristic(start, end) }];
  const visited = new Set();
  const parentMap = new Map();
  const visitedOrder = [];
  const gScore = new Map();
  gScore.set(`${start.row},${start.col}`, 0);
  while (openSet.length)
  {
    openSet.sort((a, b) => a.f - b.f);
    const curr = openSet.shift();
    const key = `${curr.row},${curr.col}`;
    if (visited.has(key)) continue;
    visited.add(key);
    visitedOrder.push(curr);
    if (curr.row === end.row && curr.col === end.col)
    {
      return { visitedOrder, path: reconstructPath(parentMap, end) };
    }
    for (const nb of getNeighbors(grid, curr))
    {
      const nk = `${nb.row},${nb.col}`;
      const tentG = (gScore.get(key) || 0) + 1;
      if (tentG < (gScore.get(nk) ?? Infinity))
      {
        gScore.set(nk, tentG);
        parentMap.set(nk, curr);
        const h = heuristic(nb, end);
        openSet.push({ ...nb, g: tentG, h, f: tentG + h });
      }
    }
  }
  return { visitedOrder, path: [] };
}

function hillClimbing(grid, start, end)
{
  const visitedOrder = [];
  const parentMap = new Map();
  let curr = start;
  const visited = new Set();
  while (curr)
  {
    const key = `${curr.row},${curr.col}`;
    if (visited.has(key)) break;
    visited.add(key);
    visitedOrder.push(curr);
    if (curr.row === end.row && curr.col === end.col)
    {
      return { visitedOrder, path: reconstructPath(parentMap, end) };
    }
    const neighbors = getNeighbors(grid, curr)
      .filter(n => !visited.has(`${n.row},${n.col}`))
      .sort((a, b) => heuristic(a, end) - heuristic(b, end));
    if (neighbors.length && heuristic(neighbors[0], end) < heuristic(curr, end))
    {
      const next = neighbors[0];
      parentMap.set(`${next.row},${next.col}`, curr);
      curr = next;
    } else break;
  }
  return { visitedOrder, path: [] };
}

function bestFirst(grid, start, end)
{
  const openSet = [{ ...start, h: heuristic(start, end) }];
  const visited = new Set();
  const parentMap = new Map();
  const visitedOrder = [];
  while (openSet.length)
  {
    openSet.sort((a, b) => a.h - b.h);
    const curr = openSet.shift();
    const key = `${curr.row},${curr.col}`;
    if (visited.has(key)) continue;
    visited.add(key);
    visitedOrder.push(curr);
    if (curr.row === end.row && curr.col === end.col)
    {
      return { visitedOrder, path: reconstructPath(parentMap, end) };
    }
    for (const nb of getNeighbors(grid, curr))
    {
      const nk = `${nb.row},${nb.col}`;
      if (!visited.has(nk))
      {
        parentMap.set(nk, curr);
        openSet.push({ ...nb, h: heuristic(nb, end) });
      }
    }
  }
  return { visitedOrder, path: [] };
}

function minimax(grid, start, end)
{
  const visitedOrder = [];
  const parentMap = new Map();
  const visited = new Set();
  function mm(node, depth, isMax)
  {
    const key = `${node.row},${node.col}`;
    if (visited.has(key) || depth === 0) return heuristic(node, end);
    visited.add(key);
    visitedOrder.push(node);
    if (node.row === end.row && node.col === end.col) return 0;
    const neighbors = getNeighbors(grid, node).filter(n => !visited.has(`${n.row},${n.col}`));
    if (!neighbors.length) return heuristic(node, end);
    if (isMax)
    {
      let best = -Infinity;
      for (const nb of neighbors)
      {
        const val = mm(nb, depth - 1, false);
        if (val > best) { best = val; parentMap.set(`${nb.row},${nb.col}`, node); }
      }
      return best;
    } else
    {
      let best = Infinity;
      for (const nb of neighbors)
      {
        const val = mm(nb, depth - 1, true);
        if (val < best) { best = val; parentMap.set(`${nb.row},${nb.col}`, node); }
      }
      return best;
    }
  }
  mm(start, 5, true);
  return { visitedOrder, path: reconstructPath(parentMap, end) };
}

function reconstructPath(parentMap, end)
{
  const path = [];
  let curr = end;
  while (curr)
  {
    path.unshift(curr);
    curr = parentMap.get(`${curr.row},${curr.col}`);
  }
  return path.length > 1 ? path : [];
}

function runAlgorithm(algo, grid, start, end)
{
  const g = grid.map(row => row.map(c => ({ ...c })));
  const s = g[start.row][start.col];
  const e = g[end.row][end.col];
  switch (algo)
  {
    case "BFS": return bfs(g, s, e);
    case "DFS": return dfs(g, s, e);
    case "A*": return astar(g, s, e);
    case "Hill Climbing": return hillClimbing(g, s, e);
    case "Best First": return bestFirst(g, s, e);
    case "MiniMax": return minimax(g, s, e);
    default: return { visitedOrder: [], path: [] };
  }
}

export default function App()
{
  const [grid, setGrid] = useState(createGrid);
  const [start, setStart] = useState({ row: 5, col: 3 });
  const [end, setEnd] = useState({ row: 14, col: 26 });
  const [tool, setTool] = useState("wall");
  const [algorithm, setAlgorithm] = useState("A*");
  const [caseMode, setCaseMode] = useState("Average Case");
  const [isRunning, setIsRunning] = useState(false);
  const [stats, setStats] = useState(null);
  const [cellStates, setCellStates] = useState({});
  const [mouseDown, setMouseDown] = useState(false);
  const [speed, setSpeed] = useState(18);
  const [showValues, setShowValues] = useState(true);
  const animRef = useRef([]);
  const runningRef = useRef(false);

  useEffect(() =>
  {
    if (!mouseDown)
    {
      document.body.style.userSelect = "";
      return;
    }

    document.body.style.userSelect = "none";
    return () =>
    {
      document.body.style.userSelect = "";
    };
  }, [mouseDown]);

  const clearVisualization = useCallback(() =>
  {
    animRef.current.forEach(clearTimeout);
    animRef.current = [];
    runningRef.current = false;
    setCellStates({});
    setIsRunning(false);
    setStats(null);
  }, []);

  const resetGrid = useCallback(() =>
  {
    clearVisualization();
    setGrid(createGrid());
  }, [clearVisualization]);

  const getCaseGrid = useCallback((baseGrid) =>
  {
    const g = baseGrid.map(row => row.map(c => ({ ...c })));
    if (caseMode === "Best Case")
    {
      for (let r = 0; r < ROWS; r++)
        for (let c = 0; c < COLS; c++)
          if (g[r][c].type === "wall") g[r][c].type = "empty";
    } else if (caseMode === "Worst Case")
    {
      const wallDensity = 0.35;
      for (let r = 0; r < ROWS; r++)
        for (let c = 0; c < COLS; c++)
        {
          const isStart = r === start.row && c === start.col;
          const isEnd = r === end.row && c === end.col;
          if (!isStart && !isEnd && Math.random() < wallDensity)
            g[r][c].type = "wall";
        }
    }
    return g;
  }, [caseMode, start, end]);

  const visualize = useCallback(() =>
  {
    clearVisualization();
    runningRef.current = true;
    setIsRunning(true);
    const caseGrid = getCaseGrid(grid);
    setGrid(caseGrid);
    const t0 = performance.now();
    const { visitedOrder, path } = runAlgorithm(algorithm, caseGrid, start, end);
    const t1 = performance.now();
    const delay = Math.max(1, 21 - speed);
    const newStates = {};
    visitedOrder.forEach((node, i) =>
    {
      const tid = setTimeout(() =>
      {
        if (!runningRef.current) return;
        setCellStates(prev => ({ ...prev, [`${node.row},${node.col}`]: "visited" }));
      }, i * delay);
      animRef.current.push(tid);
    });
    const pathDelay = visitedOrder.length * delay + 50;
    const pathColor = caseMode === "Best Case" ? "bestPath" : caseMode === "Worst Case" ? "worstPath" : "avgPath";
    path.forEach((node, i) =>
    {
      const tid = setTimeout(() =>
      {
        if (!runningRef.current) return;
        setCellStates(prev => ({ ...prev, [`${node.row},${node.col}`]: pathColor }));
      }, pathDelay + i * (delay * 2));
      animRef.current.push(tid);
    });
    const doneTid = setTimeout(() =>
    {
      if (!runningRef.current) return;
      setIsRunning(false);
      setStats({
        algo: algorithm,
        visited: visitedOrder.length,
        pathLen: path.length,
        found: path.length > 0,
        timeMs: (t1 - t0).toFixed(2),
        caseMode,
        pathColor,
      });
    }, pathDelay + path.length * (delay * 2) + 100);
    animRef.current.push(doneTid);
  }, [grid, start, end, algorithm, caseMode, speed, clearVisualization, getCaseGrid]);

  const handleCellInteract = useCallback((r, c) =>
  {
    const key = `${r},${c}`;
    if (tool === "start")
    {
      setStart({ row: r, col: c });
      clearVisualization();
    } else if (tool === "end")
    {
      setEnd({ row: r, col: c });
      clearVisualization();
    } else
    {
      const isStart = r === start.row && c === start.col;
      const isEnd = r === end.row && c === end.col;
      if (isStart || isEnd) return;
      setGrid(prev =>
      {
        const ng = prev.map(row => [...row]);
        const curr = ng[r][c];
        ng[r][c] = { ...curr, type: curr.type === "wall" ? "empty" : "wall" };
        return ng;
      });
      clearVisualization();
    }
  }, [tool, start, end, clearVisualization]);

  const getCellColor = (r, c) =>
  {
    const isStart = r === start.row && c === start.col;
    const isEnd = r === end.row && c === end.col;
    if (isStart) return COLORS.start;
    if (isEnd) return COLORS.end;
    const stateKey = `${r},${c}`;
    const state = cellStates[stateKey];
    if (state === "visited") return COLORS.visited;
    if (state === "bestPath") return COLORS.bestPath;
    if (state === "worstPath") return COLORS.worstPath;
    if (state === "avgPath") return COLORS.avgPath;
    if (grid[r]?.[c]?.type === "wall") return COLORS.wall;
    return COLORS.empty;
  };

  const getCellBorder = (r, c) =>
  {
    const isStart = r === start.row && c === start.col;
    const isEnd = r === end.row && c === end.col;
    if (isStart || isEnd) return "2px solid rgba(255,255,255,0.3)";
    const stateKey = `${r},${c}`;
    const state = cellStates[stateKey];
    if (state) return "none";
    return "0.5px solid var(--color-border-tertiary)";
  };

  const getCellValue = (r, c) =>
  {
    const isStart = r === start.row && c === start.col;
    const isEnd = r === end.row && c === end.col;
    if (isStart || isEnd) return "";
    if (grid[r]?.[c]?.type === "wall") return "";
    return String(heuristic({ row: r, col: c }, end));
  };

  const caseColors = { "Best Case": "#1D9E75", "Average Case": "#7F77DD", "Worst Case": "#E24B4A" };

  return (
    <div className="visualizer-shell" style={{ fontFamily: "var(--font-sans)" }}>
      <div className="visualizer-card">
        {/* Header */}
        <div style={{ marginBottom: "1.25rem" }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginBottom: 4 }}>
            <h2 className="header-title">
              AI Pathfinding Visualizer
            </h2>
            <span className="header-badge">MERN-ready · 6 algorithms</span>
          </div>
          <p style={{ margin: 0, fontSize: 14, color: "var(--color-text-secondary)" }}>
            Select a tool, draw walls on the grid, then run any algorithm to watch it explore and find the path.
          </p>
        </div>

        {/* Controls Row 1 */}
        <div className="controls-card" style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
          {/* Algorithm */}
          <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
            {ALGORITHMS.map(a => (
              <button className="chip-btn" key={a} onClick={() => setAlgorithm(a)} style={{
                fontWeight: algorithm === a ? 600 : 500,
                background: algorithm === a ? "#2B3440" : "rgba(255,255,255,0.76)",
                color: algorithm === a ? "#F1EFE8" : "var(--color-text-secondary)",
                border: algorithm === a ? "1px solid #2B3440" : "1px solid rgba(181, 173, 160, 0.6)",
              }}>{a}</button>
            ))}
          </div>
        </div>

        {/* Controls Row 2 */}
        <div className="controls-card" style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 12, alignItems: "center" }}>
          {/* Case Mode */}
          <div style={{ display: "flex", gap: 4 }}>
            {MODES.map(m => (
              <button className="chip-btn" key={m} onClick={() => setCaseMode(m)} style={{
                fontWeight: caseMode === m ? 600 : 500,
                background: caseMode === m ? caseColors[m] : "rgba(255,255,255,0.76)",
                color: caseMode === m ? "#fff" : "var(--color-text-secondary)",
                border: caseMode === m ? "1px solid transparent" : "1px solid rgba(181, 173, 160, 0.6)",
              }}>{m}</button>
            ))}
          </div>

          {/* Tool */}
          <div style={{ display: "flex", gap: 4 }}>
            {[
              { id: "wall", label: "Wall", emoji: "⬛" },
              { id: "start", label: "Start", emoji: "🟢" },
              { id: "end", label: "End", emoji: "🔴" },
            ].map(t => (
              <button className="chip-btn" key={t.id} onClick={() => setTool(t.id)} style={{
                fontWeight: tool === t.id ? 600 : 500,
                background: tool === t.id ? "#E5E2D6" : "rgba(255,255,255,0.76)",
                color: "var(--color-text-primary)",
                border: tool === t.id ? "1px solid var(--color-border-primary)" : "1px solid rgba(181, 173, 160, 0.6)",
              }}>{t.label}</button>
            ))}
          </div>

          {/* Speed */}
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>Speed</span>
            <input type="range" min="1" max="20" step="1" value={speed}
              onChange={e => setSpeed(Number(e.target.value))} style={{ width: 80 }} />
          </div>

          <button className="chip-btn" onClick={() => setShowValues(prev => !prev)} style={{
            fontWeight: showValues ? 600 : 500,
            background: showValues ? "#E5E2D6" : "rgba(255,255,255,0.76)",
            color: "var(--color-text-primary)",
            border: showValues ? "1px solid var(--color-border-primary)" : "1px solid rgba(181, 173, 160, 0.6)",
          }}>
            {showValues ? "Hide Values" : "Show Values"}
          </button>

          {/* Action buttons */}
          <button className="action-btn primary" onClick={visualize} disabled={isRunning} style={{
            fontWeight: 600,
            background: isRunning ? "var(--color-background-secondary)" : "#1D9E75",
            color: isRunning ? "var(--color-text-secondary)" : "#fff",
            cursor: isRunning ? "not-allowed" : "pointer",
          }}>
            {isRunning ? "Running…" : "▶ Visualize"}
          </button>
          <button className="action-btn ghost" onClick={clearVisualization} style={{
            background: "rgba(255,255,255,0.66)", color: "var(--color-text-secondary)",
          }}>Clear Path</button>
          <button className="action-btn ghost" onClick={resetGrid} style={{
            background: "rgba(255,255,255,0.66)", color: "var(--color-text-secondary)",
          }}>Reset Grid</button>
        </div>

        <div className="workspace-layout">
          <div className="canvas-column">
            {/* Grid */}
            <div className="grid-scroll">
              <div
                style={{
                  display: "inline-grid",
                  gridTemplateColumns: `repeat(${COLS}, ${CELL}px)`,
                  gap: 0,
                  border: "1px solid rgba(198, 190, 176, 0.6)",
                  borderRadius: "10px",
                  overflow: "hidden",
                  userSelect: "none",
                  cursor: tool === "wall" ? "crosshair" : "pointer",
                }}
                onMouseLeave={() => setMouseDown(false)}
              >
                {Array.from({ length: ROWS }, (_, r) =>
                  Array.from({ length: COLS }, (_, c) =>
                  {
                    const isStart = r === start.row && c === start.col;
                    const isEnd = r === end.row && c === end.col;
                    const bg = getCellColor(r, c);
                    const bdr = getCellBorder(r, c);
                    return (
                      <div
                        key={`${r}-${c}`}
                        style={{
                          width: CELL, height: CELL,
                          background: bg,
                          border: bdr,
                          display: "flex", alignItems: "center", justifyContent: "center",
                          fontSize: 14,
                          transition: bg === COLORS.empty || bg === COLORS.wall ? "none" : "background 0.15s",
                        }}
                        onMouseDown={(e) =>
                        {
                          e.preventDefault();
                          setMouseDown(true);
                          handleCellInteract(r, c);
                        }}
                        onMouseUp={() => setMouseDown(false)}
                        onMouseEnter={() => { if (mouseDown && tool === "wall") handleCellInteract(r, c); }}
                      >
                        {isStart ? <span style={{ fontSize: 12, lineHeight: 1, fontWeight: 700 }}>S</span> : null}
                        {isEnd ? <span style={{ fontSize: 12, lineHeight: 1, fontWeight: 700 }}>E</span> : null}
                        {!isStart && !isEnd && showValues ? (
                          <span style={{
                            fontSize: 9,
                            lineHeight: 1,
                            fontWeight: 500,
                            color: cellStates[`${r},${c}`] ? "#1A2736" : "#758192",
                            opacity: 0.95,
                            pointerEvents: "none",
                          }}>
                            {getCellValue(r, c)}
                          </span>
                        ) : null}
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Legend */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 14, marginTop: 12, alignItems: "center" }}>
              {[
                { color: COLORS.start, label: "Start" },
                { color: COLORS.end, label: "End" },
                { color: "#2C2C2A", label: "Wall" },
                { color: COLORS.visited, label: "Visited" },
                { color: COLORS.bestPath, label: "Best Case Path" },
                { color: COLORS.avgPath, label: "Avg Case Path" },
                { color: COLORS.worstPath, label: "Worst Case Path" },
              ].map(({ color, label }) => (
                <div key={label} className="legend-pill">
                  <div style={{ width: 12, height: 12, borderRadius: 3, background: color, border: "0.5px solid var(--color-border-secondary)" }} />
                  <span style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>{label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="side-column">
            {/* Algo description */}
            <div className="side-panel" style={{ padding: "12px 14px", border: "1px solid rgba(200, 191, 177, 0.7)", borderRadius: "var(--border-radius-lg)", background: "rgba(255,255,255,0.6)" }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: "var(--color-text-secondary)", marginBottom: 6 }}>
                Algorithm Insight
              </div>
              <span style={{ fontSize: 13, color: "var(--color-text-secondary)", lineHeight: 1.5 }}>
                {({
                  "BFS": "Breadth-First Search explores all nodes layer by layer. Guarantees the shortest path on unweighted grids.",
                  "DFS": "Depth-First Search dives deep along one branch before backtracking. Memory efficient but doesn't guarantee shortest path.",
                  "A*": "A* combines actual cost and heuristic estimate. Optimal and efficient — the gold standard for pathfinding.",
                  "Hill Climbing": "Greedy local search always moves toward lower heuristic values. Fast but can get stuck at local optima.",
                  "Best First": "Best-First Search always expands the most promising node by heuristic. Faster than BFS but not guaranteed optimal.",
                  "MiniMax": "MiniMax treats pathfinding as a two-player game — maximizer finds paths, minimizer creates obstacles. Used in adversarial AI.",
                })[algorithm]}
              </span>
            </div>

            <div className="side-panel" style={{
              marginTop: 12,
              padding: "12px 14px",
              background: "var(--color-background-secondary)",
              borderRadius: "var(--border-radius-lg)",
              border: "0.5px solid var(--color-border-tertiary)",
            }}>
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 10, color: "var(--color-text-primary)" }}>
                Results {stats ? `— ${stats.algo} · ${stats.caseMode}` : ""}
              </div>

              {stats ? (
                <>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(110px, 1fr))", gap: 10 }}>
                    {[
                      { label: "Status", val: stats.found ? "✓ Path Found" : "✗ No Path", color: stats.found ? "#1D9E75" : "#E24B4A" },
                      { label: "Nodes", val: stats.visited },
                      { label: "Path", val: stats.pathLen || "—" },
                      { label: "Time", val: `${stats.timeMs}ms` },
                    ].map(({ label, val, color }) => (
                      <div key={label} style={{ background: "var(--color-background-primary)", padding: "10px 12px", borderRadius: "var(--border-radius-md)", border: "0.5px solid var(--color-border-tertiary)" }}>
                        <div style={{ fontSize: 11, color: "var(--color-text-secondary)", marginBottom: 4 }}>{label}</div>
                        <div style={{ fontSize: 14, fontWeight: 600, color: color || "var(--color-text-primary)" }}>{val}</div>
                      </div>
                    ))}
                  </div>

                  <div style={{ marginTop: 12 }}>
                    <div style={{ fontSize: 12, color: "var(--color-text-secondary)", marginBottom: 6 }}>Time Complexity</div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      {[
                        { label: "Best", val: { "BFS": "O(1)", "DFS": "O(1)", "A*": "O(b^d)", "Hill Climbing": "O(b·m)", "Best First": "O(b^m)", "MiniMax": "O(b^m)" }[stats.algo] || "O(?)", color: "#1D9E75" },
                        { label: "Average", val: { "BFS": "O(V+E)", "DFS": "O(V+E)", "A*": "O(b^d)", "Hill Climbing": "O(b·m)", "Best First": "O(b^m)", "MiniMax": "O(b^m)" }[stats.algo] || "O(?)", color: "#7F77DD" },
                        { label: "Worst", val: { "BFS": "O(V+E)", "DFS": "O(V+E)", "A*": "O(b^d)", "Hill Climbing": "O(b·m)", "Best First": "O(b^m)", "MiniMax": "O(b^m)" }[stats.algo] || "O(?)", color: "#E24B4A" },
                      ].map(({ label, val, color }) => (
                        <div key={label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "var(--color-background-primary)", padding: "8px 10px", borderRadius: "var(--border-radius-md)", border: `0.5px solid ${color}40` }}>
                          <div style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>{label}</div>
                          <div style={{ fontSize: 14, fontWeight: 600, color, fontFamily: "var(--font-mono)" }}>{val}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <div style={{ fontSize: 13, color: "var(--color-text-secondary)", lineHeight: 1.45 }}>
                  Run any algorithm to see metrics here. This panel uses the empty right side space on desktop.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
