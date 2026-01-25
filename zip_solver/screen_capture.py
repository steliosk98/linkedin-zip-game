import cv2
import numpy as np
from PIL import ImageGrab
import keyboard


def capture_screen(region=None):
    print("Press 'c' to capture the puzzle screen.")
    while True:
        if keyboard.is_pressed('c'):
            img = ImageGrab.grab(bbox=region)
            img_np = np.array(img)
            img_bgr = cv2.cvtColor(img_np, cv2.COLOR_RGB2BGR)
            print("Screen captured.")
            return img_bgr


def get_screen_region():
    import pyautogui
    print("Move your mouse to the top-left corner of the puzzle and press 's'.")
    while True:
        if keyboard.is_pressed('s'):
            x1, y1 = pyautogui.position()
            print(f"Top-left: ({x1}, {y1})")
            break
    pyautogui.sleep(0.5)
    print("Move your mouse to the bottom-right corner of the puzzle and press 's'.")
    while True:
        if keyboard.is_pressed('s'):
            x2, y2 = pyautogui.position()
            print(f"Bottom-right: ({x2}, {y2})")
            break
    if x1 == x2 or y1 == y2:
        print("Invalid region selected. Please select two different corners.")
        return get_screen_region()
    # Preview region
    print("Previewing selected region...")
    img = pyautogui.screenshot(region=(x1, y1, x2 - x1, y2 - y1))
    img.show()
    confirm = input("Is the region correct? (y/n): ").strip().lower()
    if confirm != 'y':
        print("Please select the region again.")
        return get_screen_region()
    return (x1, y1, x2, y2)
