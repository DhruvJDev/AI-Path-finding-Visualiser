# AI Pathfinding Visualizer

An interactive pathfinding visualizer built with React and Vite.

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
