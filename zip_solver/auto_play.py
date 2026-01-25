import pyautogui
import time


def auto_play_path(nodes, path, delay=0.2):
    print("Auto-playing solution...")
    for idx in path:
        x, y = nodes[idx]
        pyautogui.moveTo(x, y, duration=delay)
        pyautogui.mouseDown()
        time.sleep(delay)
        pyautogui.mouseUp()
    print("Auto-play complete.")
