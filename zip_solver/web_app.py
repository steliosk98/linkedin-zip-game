
import cv2
import numpy as np
from PIL import Image
from utils import fail
from graph_solver import build_grid, solve_zip_path
from main import show_solution

def main():
    img_path = input("Enter the path to your Zip puzzle image (PNG/JPG): ").strip()
    img = Image.open(img_path).convert('RGB')
    img_np = np.array(img)
    img_bgr = cv2.cvtColor(img_np, cv2.COLOR_RGB2BGR)
    grid_size = 5
    print("Enter the coordinates for each dot (row,col) in order (1-9), separated by spaces. Example: 0,0 4,0 4,4 ...")
    coords = input("Dot coordinates: ").strip().split()
    dot_cells = [tuple(map(int, c.split(','))) for c in coords]
    # Convert grid cell indices to pixel positions for visualization
    h, w = img_bgr.shape[:2]
    cell_w = w // grid_size
    cell_h = h // grid_size
    nodes = [(c * cell_w + cell_w // 2, r * cell_h + cell_h // 2) for r, c in dot_cells]
    grid = [[None for _ in range(grid_size)] for _ in range(grid_size)]
    for idx, (r, c) in enumerate(dot_cells):
        grid[r][c] = idx + 1
    path = solve_zip_path(grid, dot_cells)
    img_out = img_bgr.copy()
    show_solution(img_out, nodes, path)
    out_path = "zip_solution.png"
    cv2.imwrite(out_path, img_out)
    print(f"Solution saved as {out_path}")

if __name__ == "__main__":
    main()
