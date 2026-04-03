# AI Pathfinding Visualizer

An interactive pathfinding visualizer built with React and Vite.

## How It Works

1. Choose an algorithm and a case mode from the top controls.
2. Pick the drawing tool, then place the start node, end node, and walls on the grid.
3. Click Visualize to animate the search process.
4. Review the results in the right panel, including visited nodes, path length, and time complexity.

<img src="./assets/readme-preview.svg" alt="AI Pathfinding Visualizer preview" width="100%" />

## View

<img src="./assets/1.png" alt="Start/End Node" width="100%" />

<img src="./assets/2.png" alt="BFS Best Cas" width="100%" />

<img src="./assets/3.png" alt="With Obstacal" width="100%" />

## Features

- Visualize multiple algorithms: BFS, DFS, A*, Hill Climbing, Best First, MiniMax
- Draw or erase walls on the grid
- Set Start and End nodes
- Choose Best, Average, or Worst case mode
- Animated traversal and path rendering
- Result panel with path metrics and time complexity summary

## Tech Stack

- React
- Vite

## Getting Started

### Prerequisites

- Node.js 18+ (recommended)
- npm

### Install

```bash
npm install
```

### Run Dev Server

```bash
npm run dev
```

Open the local URL shown in the terminal (usually http://localhost:5173).

### Build for Production

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Project Structure

```text
.
├── assets/
│   ├── readme-preview.svg
│   └── readme-results.svg
├── ai-pathfinding-visualizer.jsx
├── index.html
├── src/
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── package.json
└── README.md
```

## Notes

- The main visualizer component is defined in ai-pathfinding-visualizer.jsx and re-exported through src/App.jsx.
- UI is responsive and uses a right-side panel for definition and results on larger screens.
