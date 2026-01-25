

# Build a grid representation for Zip puzzle
def build_grid(nodes, grid_size):
    # nodes: list of (x, y) positions, sorted by dot number
    # grid_size: number of rows/cols
    # Map each node to grid cell
    cell_w = max(x for x, y in nodes) // (grid_size - 1)
    cell_h = max(y for x, y in nodes) // (grid_size - 1)
    grid = [[None for _ in range(grid_size)] for _ in range(grid_size)]
    dot_cells = []
    for idx, (x, y) in enumerate(nodes):
        col = int(round(x / cell_w))
        row = int(round(y / cell_h))
        grid[row][col] = idx + 1  # 1-based dot number
        dot_cells.append((row, col))
    return grid, dot_cells

# Backtracking solver for Zip puzzle
def solve_zip_path(grid, dot_cells):
    from collections import deque
    n = len(grid)
    total_cells = n * n
    directions = [(-1,0),(1,0),(0,-1),(0,1)]
    start = dot_cells[0]
    dots = set(dot_cells)
    dot_order = {dot_cells[i]: i for i in range(len(dot_cells))}

    # BFS state: (r, c, dot_idx, filled, path, visited)
    queue = deque()
    visited_set = set()
    queue.append((start[0], start[1], 0, 1, [start], {(start[0], start[1])}))

    while queue:
        r, c, dot_idx, filled, path, visited = queue.popleft()
        if filled == total_cells and dot_idx == len(dot_cells)-1:
            return path
        next_dot = dot_cells[dot_idx+1] if dot_idx+1 < len(dot_cells) else None
        for dr, dc in directions:
            nr, nc = r+dr, c+dc
            if 0<=nr<n and 0<=nc<n and (nr, nc) not in visited:
                # If next dot, must go there
                if next_dot and (nr, nc) == next_dot:
                    queue.append((nr, nc, dot_idx+1, filled+1, path+[(nr, nc)], visited | {(nr, nc)}))
                elif not next_dot or grid[nr][nc] is None:
                    queue.append((nr, nc, dot_idx, filled+1, path+[(nr, nc)], visited | {(nr, nc)}))
    from utils import fail
    fail("No solution found for the puzzle.")
