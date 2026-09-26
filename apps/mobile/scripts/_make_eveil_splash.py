"""Compose splash.png from L'Éveil lockup chrome VVIP."""
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
BRAND = ROOT / "assets" / "brand"
ASSETS = ROOT / "assets"

lockup = Image.open(BRAND / "invora-logo-lockup-chrome-vvip.png").convert("RGBA")

W, H = 1284, 2778
NIGHT = (5, 7, 12, 255)
canvas = Image.new("RGBA", (W, H), NIGHT)

target_w = int(W * 0.48)
ratio = target_w / lockup.width
target_h = int(lockup.height * ratio)
logo = lockup.resize((target_w, target_h), Image.Resampling.LANCZOS)

pixels = logo.load()
for y in range(logo.height):
    for x in range(logo.width):
        r, g, b, a = pixels[x, y]
        if a > 0 and r <= 18 and g <= 18 and b <= 18:
            pixels[x, y] = (0, 0, 0, 0)

x = (W - target_w) // 2
y = (H - target_h) // 2 - int(H * 0.02)
canvas.alpha_composite(logo, (x, y))

out = canvas.convert("RGB")
out_path = ASSETS / "splash.png"
out.save(out_path, "PNG", optimize=True)
print(f"wrote {out_path} {out.size} {out_path.stat().st_size}")
