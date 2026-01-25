import sys
import cv2
import numpy as np
from utils import check_and_install_packages, fail
from screen_capture import capture_screen, get_screen_region
from vision import detect_grid_and_nodes, detect_paths
from graph_solver import build_grid, solve_zip_path
from auto_play import auto_play_path
import keyboard

def show_solution(img, nodes, path):
    # Draw grid lines for clarity
    h, w = img.shape[:2]
    grid_size = int(np.sqrt(len(nodes)))
    cell_w = w // grid_size
    cell_h = h // grid_size
    grid_color = (180, 180, 180)
    grid_thickness = 2
    for i in range(grid_size + 1):
        cv2.line(img, (0, i * cell_h), (w, i * cell_h), grid_color, grid_thickness)
        cv2.line(img, (i * cell_w, 0), (i * cell_w, h), grid_color, grid_thickness)
    # Draw solution path (cell centers)
    for i in range(len(path) - 1):
        r1, c1 = path[i]
        r2, c2 = path[i + 1]
        pt1 = (c1 * cell_w + cell_w // 2, r1 * cell_h + cell_h // 2)
        pt2 = (c2 * cell_w + cell_w // 2, r2 * cell_h + cell_h // 2)
        cv2.line(img, pt1, pt2, (0, 255, 0), 8)
    # Draw numbered dots
    for idx, pt in enumerate(nodes):
        col = int(round(pt[0] / cell_w))
        row = int(round(pt[1] / cell_h))
        center = (col * cell_w + cell_w // 2, row * cell_h + cell_h // 2)
        cv2.circle(img, center, 24, (0, 0, 0), -1)
        cv2.putText(img, str(idx + 1), (center[0] - 12, center[1] + 12), cv2.FONT_HERSHEY_SIMPLEX, 1, (255, 255, 255), 3)
    cv2.imshow("Zip Solver Visualizer", img)
    cv2.waitKey(0)
    cv2.destroyAllWindows()


def main():
    print("Open LinkedIn Zip puzzle and maximize it on your screen.")
    print("Capturing the entire screen automatically...")
    img = capture_screen(region=None)
    print("Detecting grid and numbered dots...")
    from vision import detect_grid_and_nodes
    nodes, grid_size = detect_grid_and_nodes(img)
    print(f"Detected {len(nodes)} dots.")
    from graph_solver import build_grid, solve_zip_path
    grid, dot_cells = build_grid(nodes, grid_size)
    print("Solving the puzzle...")
    path = solve_zip_path(grid, dot_cells)
    img_out = img.copy()
    show_solution(img_out, nodes, path)
    cv2.imwrite("zip_solution.png", img_out)
    print("Solution saved as zip_solution.png")
    sys.exit(0)


if __name__ == "__main__":
    try:
        main()
    except Exception as e:
        fail(str(e))
