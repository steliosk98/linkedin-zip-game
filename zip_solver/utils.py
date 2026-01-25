import sys
import subprocess
import importlib

REQUIRED_PACKAGES = [
    'opencv-python',
    'numpy',
    'networkx',
    'pillow',
    'pyautogui',
    'keyboard',
]


def check_and_install_packages():
    missing = []
    for pkg in REQUIRED_PACKAGES:
        try:
            importlib.import_module(pkg.split('-')[0])
        except ImportError:
            missing.append(pkg)
    if missing:
        print(f"Missing packages detected: {missing}. Installing...")
        subprocess.check_call([sys.executable, '-m', 'pip', 'install', *missing])
        print("All required packages installed.")


def fail(msg):
    print(f"Error: {msg}")
    sys.exit(1)
