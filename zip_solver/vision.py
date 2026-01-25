
import cv2
import numpy as np
import pytesseract
from utils import fail


def detect_grid_and_nodes(img):


    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    blur = cv2.GaussianBlur(gray, (3, 3), 0)

    # Detect grid using Hough lines
    edges = cv2.Canny(blur, 50, 150, apertureSize=3)
    lines = cv2.HoughLinesP(edges, 1, np.pi/180, threshold=100, minLineLength=50, maxLineGap=10)
    grid_img = img.copy()
    if lines is not None:
        for line in lines:
            x1, y1, x2, y2 = line[0]
            cv2.line(grid_img, (x1, y1), (x2, y2), (0, 255, 0), 2)
    cv2.imshow("DEBUG: Detected Grid", grid_img)
    cv2.waitKey(0)
    cv2.destroyWindow("DEBUG: Detected Grid")

    # Cell-wise OCR for robust dot detection
    height, width = gray.shape
    grid_size = 5  # LinkedIn Zip is always 5x5
    cell_w = width // grid_size
    cell_h = height // grid_size
    nodes = []
    for row in range(grid_size):
        for col in range(grid_size):
            x1 = col * cell_w
            y1 = row * cell_h
            x2 = x1 + cell_w
            y2 = y1 + cell_h
            cell_img = gray[y1:y2, x1:x2]
            cell_img = cv2.adaptiveThreshold(cell_img, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY_INV, 11, 2)
            custom_config = r'--oem 3 --psm 10 -c tessedit_char_whitelist=123456789'
            text = pytesseract.image_to_string(cell_img, config=custom_config).strip()
            if text.isdigit():
                nodes.append((int(text), (x1 + cell_w // 2, y1 + cell_h // 2)))

    if len(nodes) < 2:
        fail("Could not detect enough numbered nodes.")
    nodes = sorted(nodes, key=lambda p: p[0])  # sort by number
    positions = [pos for num, pos in nodes]
    return positions, grid_size


def detect_paths(img, nodes, grid_size):
    # For Zip puzzle, valid paths are between consecutive numbered nodes
    edges = []
    for i in range(len(nodes) - 1):
        edges.append((i, i + 1))
    return edges
