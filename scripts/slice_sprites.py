from pathlib import Path

from PIL import Image


SOURCE = Path("src/assets/city-spritesheet-base.png")
TARGET_DIR = Path("src/assets/sprites")

SPRITES = {
    "grass": (32, 41, 216, 234),
    "residential-1": (243, 41, 428, 234),
    "residential-2": (455, 41, 643, 234),
    "residential-3": (671, 41, 855, 234),
    "commercial-1": (883, 41, 1070, 234),
    "commercial-2": (1098, 41, 1285, 234),
    "commercial-3": (1312, 41, 1497, 234),
    "industrial-1": (32, 271, 216, 459),
    "industrial-2": (243, 271, 428, 458),
    "industrial-3": (455, 271, 643, 458),
    "road-horizontal": (671, 271, 855, 458),
    "road-vertical": (883, 271, 1070, 458),
    "road-curve": (1098, 271, 1284, 458),
    "road-t": (1312, 271, 1497, 458),
    "road-cross": (31, 495, 216, 684),
    "road-dead-end": (243, 495, 427, 684),
    "power-pole": (455, 495, 643, 684),
    "power-horizontal": (671, 495, 855, 684),
    "power-vertical": (883, 495, 1070, 684),
    "power-curve": (1098, 495, 1285, 684),
    "hydro": (1312, 495, 1497, 684),
    "pump": (31, 720, 216, 912),
    "pipe-horizontal": (243, 720, 427, 911),
    "pipe-vertical": (455, 720, 643, 911),
    "pipe-curve": (671, 720, 855, 911),
    "pipe-t": (883, 720, 1070, 912),
    "pipe-cross": (1098, 720, 1284, 911)
}


def main():
    TARGET_DIR.mkdir(parents=True, exist_ok=True)
    image = Image.open(SOURCE)

    for name, box in SPRITES.items():
      tile = image.crop(box).resize((32, 32), Image.Resampling.NEAREST)
      tile.save(TARGET_DIR / f"{name}.png")


if __name__ == "__main__":
    main()
