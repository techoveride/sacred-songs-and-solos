"""Google Play feature graphic, 1024x500. Rendered at 2x and downscaled."""
import os, sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont

project, fonts = sys.argv[1], sys.argv[2]
out_dir = os.path.join(project, "design", "store")
os.makedirs(out_dir, exist_ok=True)

S = 2
W, H = 1024 * S, 500 * S
DEEP, ORANGE, AMBER, RED = (43, 16, 6), (241, 90, 36), (255, 152, 0), (200, 40, 20)


def font(weight, size):
    return ImageFont.truetype(os.path.join(fonts, f"Poppins-{weight}.ttf"), size * S)


def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


# Background: deep brown -> app orange, left to right
bg = Image.new("RGB", (W, H))
px = bg.load()
for x in range(W):
    c = lerp(DEEP, ORANGE, min(1, (x / (W - 1)) * 1.1) ** 1.2)
    for y in range(H):
        px[x, y] = c
img = bg.convert("RGBA")

# Soft glows behind the tile
glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
g = ImageDraw.Draw(glow)
g.ellipse([W * 0.60, H * -0.15, W * 1.10, H * 0.85], fill=AMBER + (130,))
g.ellipse([W * 0.68, H * 0.45, W * 1.05, H * 1.25], fill=RED + (80,))
img.alpha_composite(glow.filter(ImageFilter.GaussianBlur(90 * S)))

# Faint music-note watermark on the left for texture
d = ImageDraw.Draw(img)
wm = Image.new("RGBA", (W, H), (0, 0, 0, 0))
wd = ImageDraw.Draw(wm)
nx, ny, nr = int(W * 0.14), int(H * 0.78), int(H * 0.17)
wd.ellipse([nx - nr, ny - int(nr * 0.7), nx + nr, ny + int(nr * 0.7)], fill=(255, 255, 255, 14))
wd.rectangle([nx + nr - int(nr * 0.28), int(H * 0.05), nx + nr, ny], fill=(255, 255, 255, 14))
img.alpha_composite(wm)

# Right: white rounded tile holding the app logo
tile = int(270 * S)
tx, ty = int(W * 0.735 - tile / 2), int(H / 2 - tile / 2)
shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
ImageDraw.Draw(shadow).rounded_rectangle([tx + 6 * S, ty + 14 * S, tx + tile + 6 * S, ty + tile + 14 * S], radius=56 * S, fill=(0, 0, 0, 120))
img.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(18 * S)))
ImageDraw.Draw(img).rounded_rectangle([tx, ty, tx + tile, ty + tile], radius=56 * S, fill=(255, 255, 255, 255))

logo = Image.open(os.path.join(project, "images", "splash_android12.png")).convert("RGBA")
logo = logo.crop(logo.getbbox())
lw = int(tile * 0.78)
logo = logo.resize((lw, int(lw * logo.height / logo.width)), Image.LANCZOS)
img.alpha_composite(logo, (tx + (tile - logo.width) // 2, ty + (tile - logo.height) // 2))


# Feature chips around the tile
def chip(text, cx, cy, accent):
    f = font("SemiBold", 19)
    d = ImageDraw.Draw(img)
    tw = d.textlength(text, font=f)
    pad_x, h = 20 * S, 44 * S
    x0, y0 = int(cx - tw / 2 - pad_x), int(cy - h / 2)
    x1, y1 = int(cx + tw / 2 + pad_x), int(cy + h / 2)
    sh = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle([x0, y0 + 6 * S, x1, y1 + 6 * S], radius=h // 2, fill=(0, 0, 0, 90))
    img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(10 * S)))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([x0, y0, x1, y1], radius=h // 2, fill=(255, 255, 255, 245))
    d.ellipse([x0 + 14 * S, cy - 6 * S, x0 + 26 * S, cy + 6 * S], fill=accent)
    d.text((x0 + pad_x + 12 * S, cy), text, font=f, fill=DEEP, anchor="lm")


chip("Free tunes", W * 0.735, ty - 8 * S, ORANGE)
chip("Favourites", tx + tile + 28 * S, H * 0.64, RED)
chip("Night mode", tx - 34 * S, H * 0.76, AMBER)

# Left: name + tagline
d = ImageDraw.Draw(img)
left = int(72 * S)
d.text((left, int(H * 0.30)), "Sacred Songs", font=font("Bold", 56), fill=(255, 255, 255), anchor="ls")
d.text((left, int(H * 0.30) + 72 * S), "& Solos", font=font("Bold", 56), fill=(255, 255, 255), anchor="ls")
d.rounded_rectangle([left, int(H * 0.30) + 96 * S, left + 70 * S, int(H * 0.30) + 102 * S], radius=3 * S, fill=AMBER)
tag = font("Medium", 22)
lines = ["1,200+ hymns · Free tunes", "Favourites · Search · Themes"]
for i, line in enumerate(lines):
    d.text((left, int(H * 0.30) + 146 * S + i * 36 * S), line, font=tag, fill=(255, 224, 190), anchor="ls")

final = img.convert("RGB").resize((1024, 500), Image.LANCZOS)
path = os.path.join(out_dir, "feature_graphic_1024x500.png")
final.save(path, optimize=True)
print(path, final.size, os.path.getsize(path) // 1024, "KB")
