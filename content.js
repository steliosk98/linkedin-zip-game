// Content script for Zip Solver extension
// Developed by Tuba A. Khan

// Updated grid detection for LinkedIn Zip puzzle
// ==Zip Solver Visualizer by Tuba A. Khan==
(function() {
  const AUTO_START_DELAY_MS = 2000;
  let autoStartTimer = null;

  function isZipPage() {
    return window.location.pathname.startsWith('/games/zip');
  }

  function clearVisualizer() {
    const panel = document.getElementById('zip-visualizer-panel');
    if (panel) panel.remove();
    const canvas = document.getElementById('zip-solver-canvas');
    if (canvas) canvas.remove();
  }

  function getPuzzleData() {
    // Try multiple selectors for grid
    let grid = document.querySelector('div[role="grid"]');
    if (!grid) {
      // Try fallback: look for a div with a 5x5 or 6x6 grid structure and many child divs
      grid = Array.from(document.querySelectorAll('div')).find(div => {
        const children = div.querySelectorAll(':scope > div');
        return children.length >= 25 && children.length <= 36 && div.innerText.includes('1') && div.innerText.includes('2');
      });
    }
    if (!grid) {
      // Try fallback: look for a div with a border and grid appearance
      grid = Array.from(document.querySelectorAll('div')).find(div => {
        const style = window.getComputedStyle(div);
        return style.borderRadius && style.borderRadius !== '0px' && div.offsetWidth > 200 && div.offsetHeight > 200 && div.innerText.includes('1');
      });
    }
    if (!grid) {
      return null;
    }
    // Find all grid cells (try role, fallback to direct children)
    let cells = grid.querySelectorAll('div[role="gridcell"]');
    if (!cells || cells.length === 0) {
      // Try direct children that look like cells
      cells = Array.from(grid.children).filter(cell => cell.offsetWidth > 0 && cell.offsetHeight > 0);
    } else {
      cells = Array.from(cells).filter(cell => cell.offsetWidth > 0 && cell.offsetHeight > 0);
    }
    // If still not enough, try all visible divs inside grid
    if (cells.length < 16) {
      cells = Array.from(grid.querySelectorAll('div')).filter(cell => cell.offsetWidth > 0 && cell.offsetHeight > 0);
    }
    const size = Math.round(Math.sqrt(cells.length));
    let dots = [];
    cells.forEach((cell, idx) => {
      // Find dot number (span, button, or div with text)
      let dot = cell.querySelector('span,button');
      if (!dot) {
        // Try direct text content
        if (cell.childNodes.length === 1 && cell.childNodes[0].nodeType === 3) {
          dot = cell;
        } else {
          // Try any child with a single digit
          dot = Array.from(cell.querySelectorAll('*')).find(e => e.textContent.match(/^\d+$/));
        }
      }
      if (dot && dot.textContent.match(/^\d+$/)) {
        const row = Math.floor(idx / size);
        const col = idx % size;
        dots.push({ num: parseInt(dot.textContent), row, col });
      }
    });
    dots.sort((a, b) => a.num - b.num);
    return { size, dots };
  }

  function getGridElement() {
    let grid = document.querySelector('div[role="grid"]');
    if (!grid) {
      grid = Array.from(document.querySelectorAll('div')).find(div => {
        const children = div.querySelectorAll(':scope > div');
        return children.length >= 25 && children.length <= 36 && div.innerText.includes('1') && div.innerText.includes('2');
      });
    }
    return grid || null;
  }

  // Draw solution overlay
  function drawSolution(path, dots, size) {
    let canvas = document.getElementById('zip-solver-canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'zip-solver-canvas';
      canvas.style.position = 'absolute';
      canvas.style.top = '0';
      canvas.style.left = '0';
      canvas.style.pointerEvents = 'none';
      canvas.width = grid.offsetWidth;
      canvas.height = grid.offsetHeight;
      grid.parentElement.appendChild(canvas);
    }
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#00b140';
    ctx.beginPath();
    path.forEach((cell, i) => {
      const x = cell.col * (canvas.width / size) + (canvas.width / size) / 2;
      const y = cell.row * (canvas.height / size) + (canvas.height / size) / 2;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
    // Draw dots
    dots.forEach(dot => {
      const x = dot.col * (canvas.width / size) + (canvas.width / size) / 2;
      const y = dot.row * (canvas.height / size) + (canvas.height / size) / 2;
      ctx.beginPath();
      ctx.arc(x, y, 18, 0, 2 * Math.PI);
      ctx.fillStyle = '#000';
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 18px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(dot.num, x, y);
    });
  }

  // Expose auto-play function
  window.zipAutoPlay = function(delay=50) {
    const puzzle = getPuzzleData();
    if (!puzzle) return;
    const path = window.zipSolve(puzzle.size, puzzle.dots.map(d => [d.row, d.col]));
    if (!path) {
      alert('No solution found for this puzzle!');
      return;
    }
    let i = 0;
    function step() {
      if (i < path.length) {
        const cell = path[i];
        const grid = getGridElement();
        if (!grid) return;
        const cells = grid.querySelectorAll('div[role="gridcell"]');
        const idx = cell.row * puzzle.size + cell.col;
        cells[idx].dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
        setTimeout(() => {
          cells[idx].dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
          i++;
          step();
        }, delay);
      }
    }
    step();
  };

  // Zip puzzle solver logic (injected directly)
  function zipSolve(size, dotCells) {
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
  }
  // Main solve and visualizer UI
  function showVisualizer() {
    const puzzle = getPuzzleData();
    // Remove old visualizer if present
    let old = document.getElementById('zip-visualizer-panel');
    if (old) old.remove();
    // Always show the panel, even if detection fails
    const panel = document.createElement('div');
    panel.id = 'zip-visualizer-panel';
    panel.style.position = 'fixed';
    panel.style.top = '60px';
    panel.style.right = '40px';
    panel.style.zIndex = 99999;
    panel.style.background = '#fff';
    panel.style.border = '2px solid #0073b1';
    panel.style.borderRadius = '12px';
    panel.style.boxShadow = '0 4px 24px #0002';
    panel.style.padding = '18px 18px 10px 18px';
    panel.style.width = '340px';
    panel.style.fontFamily = 'Arial,sans-serif';
    let status = '';
    let path = null;
    if (puzzle && puzzle.dots.length > 1) {
      path = zipSolve(puzzle.size, puzzle.dots.map(d => [d.row, d.col]));
      status = path ? 'Puzzle found! Solution below:' : '<span style="color:red">No solution found.</span>';
    } else {
      status = '<span style="color:red">Could not detect puzzle.</span>';
    }
    panel.innerHTML = `<h2 style="color:#0073b1;margin:0 0 8px 0;font-size:20px;">Zip Solver Visualizer</h2>
      <div id="zip-solver-status" style="margin-bottom:8px;font-size:15px;">${status}</div>
      <canvas id="zip-solver-canvas" width="300" height="300" style="border:1px solid #ccc;background:#fafcff;display:block;margin:auto;"></canvas>
      <div style="margin:10px 0 0 0;text-align:center;">
        <button id="zip-auto-solve" style="padding:7px 18px;font-size:15px;background:#0073b1;color:#fff;border:none;border-radius:6px;cursor:pointer;">Auto Solve</button>
        <span style="font-size:12px;color:#888;margin-left:10px;">Developed by Tuba A. Khan</span>
      </div>`;
    document.body.appendChild(panel);
    // Draw solution if available
    const canvas = document.getElementById('zip-solver-canvas');
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0,0,canvas.width,canvas.height);
    if (puzzle && puzzle.dots.length > 0) {
      // Draw grid
      ctx.strokeStyle = '#bbb';
      ctx.lineWidth = 1;
      for (let i = 0; i <= puzzle.size; i++) {
        ctx.beginPath();
        ctx.moveTo(i * (300/puzzle.size), 0);
        ctx.lineTo(i * (300/puzzle.size), 300);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * (300/puzzle.size));
        ctx.lineTo(300, i * (300/puzzle.size));
        ctx.stroke();
      }
      // Draw dots
      puzzle.dots.forEach(dot => {
        const x = dot.col * (300 / puzzle.size) + (300 / puzzle.size) / 2;
        const y = dot.row * (300 / puzzle.size) + (300 / puzzle.size) / 2;
        ctx.beginPath();
        ctx.arc(x, y, 15, 0, 2 * Math.PI);
        ctx.fillStyle = '#000';
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(dot.num, x, y);
      });
      // Draw solution path
      if (path) {
        ctx.lineWidth = 6;
        ctx.strokeStyle = '#00b140';
        ctx.beginPath();
        path.forEach((cell, i) => {
          const x = cell.col * (300 / puzzle.size) + (300 / puzzle.size) / 2;
          const y = cell.row * (300 / puzzle.size) + (300 / puzzle.size) / 2;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.stroke();
      }
    }
    // Auto Solve button (still present for UI, but auto-solve triggers immediately)
    function doAutoSolve() {
      if (!path) return;
      // Try multiple selectors for grid and cells
      let grid = getGridElement();
      if (!grid) return;
      let cells = grid.querySelectorAll('div[role="gridcell"]');
      if (!cells || cells.length === 0) {
        cells = Array.from(grid.children).filter(cell => cell.offsetWidth > 0 && cell.offsetHeight > 0);
      } else {
        cells = Array.from(cells).filter(cell => cell.offsetWidth > 0 && cell.offsetHeight > 0);
      }
      if (cells.length < 16) {
        cells = Array.from(grid.querySelectorAll('div')).filter(cell => cell.offsetWidth > 0 && cell.offsetHeight > 0);
      }
      let i = 0;
      const delay = 0;
      function fireEvents(cellElem) {
        // Try pointer events (for React/modern UIs)
        cellElem.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
        cellElem.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
        // Try mouse events
        cellElem.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
        cellElem.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
        // Try click event
        cellElem.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      }
      function step() {
        if (i < path.length) {
          const cell = path[i];
          const idx = cell.row * puzzle.size + cell.col;
          if (cells[idx]) fireEvents(cells[idx]);
          i++;
          setTimeout(step, delay);
        }
      }
      step();
    }
    document.getElementById('zip-auto-solve').onclick = doAutoSolve;
    // Automatically trigger auto-solve as soon as the solution is shown
    if (path) {
      setTimeout(doAutoSolve, 500); // slight delay so user sees the solution first
    }
  }

  function scheduleAutoStart() {
    clearTimeout(autoStartTimer);
    if (!isZipPage()) {
      clearVisualizer();
      return;
    }
    autoStartTimer = window.setTimeout(() => {
      showVisualizer();
    }, AUTO_START_DELAY_MS);
  }

  const originalPushState = history.pushState;
  history.pushState = function(...args) {
    const result = originalPushState.apply(this, args);
    scheduleAutoStart();
    return result;
  };

  const originalReplaceState = history.replaceState;
  history.replaceState = function(...args) {
    const result = originalReplaceState.apply(this, args);
    scheduleAutoStart();
    return result;
  };

  window.addEventListener('popstate', scheduleAutoStart);
  window.addEventListener('load', scheduleAutoStart);
  scheduleAutoStart();
})();
