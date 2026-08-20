from PIL import Image
import os

src = r"C:\Users\dound\.cursor\projects\c-Dev-Projects-INVORA-SYSTEM\assets\c__Users_dound_AppData_Roaming_Cursor_User_workspaceStorage_d762a592e034ba6597423be2ba9e2813_images_image-08906569-d66e-44a9-8d20-4e43fe9efd67.png"
brand = r"c:\Dev\Projects\INVORA SYSTEM\apps\mobile\assets\brand"
claim = r"c:\Dev\Projects\INVORA SYSTEM\_import\my-invitation-pass-main\my-invitation-pass-main\public\brand"
assets = r"c:\Dev\Projects\INVORA SYSTEM\apps\mobile\assets"

img = Image.open(src).convert("RGBA")
pixels = img.load()
w, h = img.size

for y in range(h):
    for x in range(w):
        r, g, b, a = pixels[x, y]
        if r <= 28 and g <= 28 and b <= 28:
            pixels[x, y] = (r, g, b, 0)
            continue
        if r <= 45 and g <= 40 and b <= 35:
            lum = (r + g + b) / 3.0
            if max(r, g, b) < 55 and (max(r, g, b) - min(r, g, b)) < 18:
                alpha = int(max(0, min(255, (lum - 8) * 8)))
                pixels[x, y] = (r, g, b, alpha)

out_lockup = os.path.join(brand, "invora-logo-lockup.png")
img.save(out_lockup, "PNG")
os.makedirs(claim, exist_ok=True)
img.save(os.path.join(claim, "invora-logo-lockup.png"), "PNG")


def square_transparent(logo, size=1024, pad_ratio=0.12):
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    pad = int(size * pad_ratio)
    box = size - 2 * pad
    scale = min(box / logo.width, box / logo.height)
    nw, nh = int(logo.width * scale), int(logo.height * scale)
    resized = logo.resize((nw, nh), Image.Resampling.LANCZOS)
    x = (size - nw) // 2
    y = (size - nh) // 2
    canvas.paste(resized, (x, y), resized)
    return canvas


sq = square_transparent(img, 1024, 0.10)
sq.save(os.path.join(brand, "invora-icone-lockup-1024.png"), "PNG")
sq.save(os.path.join(assets, "adaptive-icon.png"), "PNG")

opaque = Image.new("RGBA", (1024, 1024), (12, 12, 15, 255))
opaque.paste(sq, (0, 0), sq)
opaque.convert("RGB").save(os.path.join(assets, "icon.png"), "PNG")

splash = Image.new("RGBA", (1284, 1284), (12, 12, 15, 255))
sq_splash = square_transparent(img, 1284, 0.16)
splash.paste(sq_splash, (0, 0), sq_splash)
splash.convert("RGB").save(os.path.join(assets, "splash.png"), "PNG")

print("ok", os.path.getsize(out_lockup))
