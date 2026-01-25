// Zip puzzle solver logic
// Developed by Tuba A. Khan

window.zipSolve = function(size, dotCells) {
  // Backtracking Hamiltonian path solver for Zip puzzle
  const total = size * size;
  const directions = [ [-1,0], [1,0], [0,-1], [0,1] ];
  let path = [];
  let visited = Array.from({length: size}, () => Array(size).fill(false));

  function dfs(r, c, dotIdx, filled) {
    path.push({row: r, col: c});
    visited[r][c] = true;
    if (filled === total && dotIdx === dotCells.length - 1) return true;
    let nextDot = dotCells[dotIdx+1] || null;
    for (let [dr, dc] of directions) {
      let nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < size && nc >= 0 && nc < size && !visited[nr][nc]) {
        if (nextDot && nr === nextDot[0] && nc === nextDot[1]) {
          if (dfs(nr, nc, dotIdx+1, filled+1)) return true;
        } else if (!nextDot || !dotCells.some(([rr,cc],i) => i>dotIdx && rr===nr && cc===nc)) {
          if (dfs(nr, nc, dotIdx, filled+1)) return true;
        }
      }
    }
    visited[r][c] = false;
    path.pop();
    return false;
  }

  let [sr, sc] = dotCells[0];
  if (dfs(sr, sc, 0, 1)) return path;
  return null;
};
