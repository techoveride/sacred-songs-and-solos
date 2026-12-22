"""Builds the YouTube promo video (1920x1080, 30 fps) from real app renders.

Usage: python design/video/make_video.py . <POPPINS_DIR> [--preview]
Inputs : design/video/raw/*.png (from test/video_captures_test.dart), images/
Outputs: design/video/sacred_songs_and_solos_promo.mp4 and thumbnail_1280x720.png
Music  : a short original soft-pad track is synthesised here (no licensing).
"""
import math
import os
import subprocess
import sys
import wave

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

project, fonts = sys.argv[1], sys.argv[2]
PREVIEW = "--preview" in sys.argv
RAW = os.path.join(project, "design", "video", "raw")
OUT_DIR = os.path.join(project, "design", "video")

W, H, FPS = 1920, 1080, 30
DEEP, ORANGE, AMBER, RED = (43, 16, 6), (241, 90, 36), (255, 152, 0), (200, 40, 20)
SOFT = (255, 224, 190)
FADE = 0.4  # cross-fade between scenes, seconds


# ----------------------------------------------------------------- helpers
def font(weight, size):
    return ImageFont.truetype(os.path.join(fonts, f"Poppins-{weight}.ttf"), size)


def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def ease(t):  # smoothstep
    t = clamp(t)
    return t * t * (3 - 2 * t)


def ease_out(t):
    t = clamp(t)
    return 1 - (1 - t) ** 3


def load(name):
    return Image.open(os.path.join(RAW, name + ".png")).convert("RGB")


# ------------------------------------------------------------- background
def make_background():
    arr = np.zeros((H, W, 3), dtype=np.float32)
    ty = np.linspace(0, 1, H, dtype=np.float32)[:, None]
    tx = np.linspace(0, 1, W, dtype=np.float32)[None, :]
    t = np.clip(0.55 * tx + 0.45 * ty, 0, 1) ** 1.25
    for c in range(3):
        arr[:, :, c] = DEEP[c] + (ORANGE[c] - DEEP[c]) * t
    img = Image.fromarray(arr.astype(np.uint8)).convert("RGBA")
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    g = ImageDraw.Draw(glow)
    g.ellipse([W * 0.55, H * -0.2, W * 1.15, H * 0.8], fill=AMBER + (110,))
    g.ellipse([W * 0.62, H * 0.5, W * 1.1, H * 1.3], fill=RED + (70,))
    img.alpha_composite(glow.filter(ImageFilter.GaussianBlur(120)))
    return img.convert("RGB")


BG = make_background()

# ------------------------------------------------------------ phone frame
SCREEN_H = 900
BEZEL = 15


def status_bar(img, ratio=2):
    """Android-style status bar (24dp) in the screen's top colour."""
    h = 24 * ratio
    color = img.getpixel((4, 4))
    out = Image.new("RGB", (img.width, img.height + h), color)
    out.paste(img, (0, h))
    d = ImageDraw.Draw(out)
    bright = sum(color) / 3 > 140
    fg = (30, 30, 34) if bright else (240, 240, 245)
    d.text((16 * ratio, h // 2), "9:41", font=font("Medium", 13 * ratio), fill=fg, anchor="lm")
    bw, bh = 20 * ratio, 10 * ratio
    bx, by = img.width - 16 * ratio - bw, h // 2 - bh // 2
    d.rounded_rectangle([bx, by, bx + bw, by + bh], radius=2 * ratio, outline=fg, width=ratio)
    d.rectangle([bx + 2 * ratio, by + 2 * ratio, bx + int(bw * 0.8), by + bh - 2 * ratio], fill=fg)
    sx = bx - 26 * ratio
    for i in range(4):
        bar = int((3 + i * 2.5) * ratio)
        x0 = sx + i * 4 * ratio
        d.rectangle([x0, h // 2 + 5 * ratio - bar, x0 + int(2.5 * ratio), h // 2 + 5 * ratio], fill=fg)
    return out


def frame_phone(screen, target_h=SCREEN_H, corner=46):
    """Screen image -> RGBA phone with bezel and rounded corners."""
    scale = target_h / screen.height
    s = screen.resize((round(screen.width * scale), target_h), Image.LANCZOS)
    w, h = s.width + BEZEL * 2, s.height + BEZEL * 2
    body = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    ImageDraw.Draw(body).rounded_rectangle([0, 0, w - 1, h - 1], radius=corner + BEZEL, fill=(22, 23, 28, 255))
    m = Image.new("L", s.size, 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, s.width - 1, s.height - 1], radius=corner, fill=255)
    body.paste(s, (BEZEL, BEZEL), m)
    return body


def blend_screens(a, b, t):
    return Image.blend(a, b, clamp(t))


# --------------------------------------------------------------- text bits
def draw_caption(img, title, sub, t, x=130, y=330, appear=0.0):
    """Title + subtitle that slide up and fade in at local time t."""
    k = ease_out((t - appear) / 0.7)
    if k <= 0:
        return
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    off = int((1 - k) * 36)
    a = int(255 * k)
    lines = title.split("\n")
    for i, line in enumerate(lines):
        d.text((x, y + off + i * 96), line, font=font("Bold", 84), fill=(255, 255, 255, a), anchor="ls")
    yy = y + off + (len(lines) - 1) * 96
    d.rounded_rectangle([x, yy + 30, x + 90, yy + 38], radius=4, fill=AMBER + (a,))
    for j, line in enumerate(sub.split("\n")):
        d.text((x, yy + 105 + j * 52), line, font=font("Medium", 36), fill=SOFT + (a,), anchor="ls")
    img.paste(layer, (0, 0), layer)


def ring(img, cx, cy, t, period=1.4, r0=18, r1=70):
    """Expanding attention ring."""
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    for k in range(2):
        p = ((t / period) + k * 0.5) % 1.0
        r = r0 + (r1 - r0) * ease_out(p)
        a = int(220 * (1 - p))
        d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=(255, 255, 255, a), width=5)
    img.paste(layer, (0, 0), layer)


def chip(img, text, cx, cy, t, appear=0.0, accent=AMBER):
    k = ease_out((t - appear) / 0.5)
    if k <= 0:
        return
    f = font("SemiBold", 30)
    d0 = ImageDraw.Draw(img)
    tw = d0.textlength(text, font=f)
    padx, h = 34, 74
    if cx is None:  # left-aligned under the caption
        cx = 130 + padx + tw / 2
    x0, y0, x1, y1 = cx - tw / 2 - padx, cy - h / 2, cx + tw / 2 + padx, cy + h / 2
    y0 += (1 - k) * 18
    y1 += (1 - k) * 18
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sh = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle([x0, y0 + 8, x1, y1 + 8], radius=h // 2, fill=(0, 0, 0, int(110 * k)))
    layer.alpha_composite(sh.filter(ImageFilter.GaussianBlur(12)))
    d = ImageDraw.Draw(layer)
    d.rounded_rectangle([x0, y0, x1, y1], radius=h // 2, fill=(255, 255, 255, int(245 * k)))
    d.ellipse([x0 + 22, (y0 + y1) / 2 - 9, x0 + 40, (y0 + y1) / 2 + 9], fill=accent + (int(255 * k),))
    d.text((x0 + padx + 20, (y0 + y1) / 2), text, font=f, fill=DEEP + (int(255 * k),), anchor="lm")
    img.paste(layer, (0, 0), layer)


def place_phone(canvas, phone, t, cx=1400, cy=540, appear=0.0):
    """Slides the phone in with a gentle float; returns the screen rect (x0, y0, w, h)."""
    k = ease_out((t - appear) / 0.9)
    float_y = math.sin(t * 1.3) * 7
    x = int(cx - phone.width / 2 + (1 - k) * 220)
    y = int(cy - phone.height / 2 + float_y)
    sh = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle([x + 10, y + 26, x + phone.width + 10, y + phone.height + 26], radius=64, fill=(0, 0, 0, int(130 * k)))
    canvas.paste(sh.filter(ImageFilter.GaussianBlur(26)), (0, 0), sh.filter(ImageFilter.GaussianBlur(26)))
    p = phone.copy()
    if k < 1:
        p.putalpha(p.getchannel("A").point(lambda v: int(v * k)))
    canvas.paste(p, (x, y), p)
    return x + BEZEL, y + BEZEL, phone.width - 2 * BEZEL, phone.height - 2 * BEZEL


# ---------------------------------------------------------------- sources
home = status_bar(load("home"))
list_tall = load("list_tall")
reading_light = status_bar(load("reading_h1_light"))
reading_night = status_bar(load("reading_h1_night"))
h2_notfav = status_bar(load("reading_h2_notfav"))
h2_fav = status_bar(load("reading_h2_fav"))
favorites = status_bar(load("favorites"))
sort_img = status_bar(load("sort"))
search_imgs = [status_bar(load(n)) for n in ["search_empty", "search_g", "search_gr", "search_gra", "search_grace"]]
tablet_img = load("tablet")

# header (status bar + app bar + tabs) of the list, fixed while the body scrolls
HEADER_PX = 264  # app bar + tab bar at 2x
list_header = home.crop((0, 0, home.width, 48 + HEADER_PX))
BODY_H = home.height - list_header.height


def list_screen(offset_px):
    body = list_tall.crop((0, HEADER_PX + offset_px, list_tall.width, HEADER_PX + offset_px + BODY_H))
    s = Image.new("RGB", home.size)
    s.paste(list_header, (0, 0))
    s.paste(body, (0, list_header.height))
    return s


PHONE_CACHE = {}


def phone_of(key, screen_fn):
    if key not in PHONE_CACHE:
        PHONE_CACHE[key] = frame_phone(screen_fn())
    return PHONE_CACHE[key]


# ----------------------------------------------------------------- scenes
def base():
    return BG.copy()


def scene_intro(t):
    img = base()
    k = ease_out(t / 1.0)
    tile = int(300 * (0.6 + 0.4 * k))
    cx, cy = W // 2, 400
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sh = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle([cx - tile // 2 + 6, cy - tile // 2 + 18, cx + tile // 2 + 6, cy + tile // 2 + 18], radius=64, fill=(0, 0, 0, 130))
    layer.alpha_composite(sh.filter(ImageFilter.GaussianBlur(24)))
    ImageDraw.Draw(layer).rounded_rectangle([cx - tile // 2, cy - tile // 2, cx + tile // 2, cy + tile // 2], radius=64, fill=(255, 255, 255, int(255 * k)))
    logo = Image.open(os.path.join(project, "images", "splash_android12.png")).convert("RGBA")
    logo = logo.crop(logo.getbbox())
    lw = int(tile * 0.78)
    logo = logo.resize((lw, int(lw * logo.height / logo.width)), Image.LANCZOS)
    layer.alpha_composite(logo, (cx - logo.width // 2, cy - logo.height // 2))
    img.paste(layer, (0, 0), layer)
    d = ImageDraw.Draw(img)
    a = ease_out((t - 0.7) / 0.8)
    if a > 0:
        tl = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        td = ImageDraw.Draw(tl)
        off = int((1 - a) * 30)
        td.text((W // 2, 700 + off), "Sacred Songs & Solos", font=font("Bold", 100), fill=(255, 255, 255, int(255 * a)), anchor="ms")
        td.rounded_rectangle([W // 2 - 60, 735 + off, W // 2 + 60, 743 + off], radius=4, fill=AMBER + (int(255 * a),))
        b = ease_out((t - 1.5) / 0.8)
        td.text((W // 2, 830 + off), "Your hymn book, always with you", font=font("Medium", 44), fill=SOFT + (int(255 * b),), anchor="ms")
        img.paste(tl, (0, 0), tl)
    return img


def scene_list(t):
    img = base()
    draw_caption(img, "1,200+ hymns", "A complete hymn book\nright on your phone", t, appear=0.3)
    # scroll: hold, glide through ~40 hymns, ease out
    total = 3420  # px of body to travel (about 38 hymns at 2x)
    off = int(total * ease(clamp((t - 1.2) / 7.0)))
    phone = frame_phone(list_screen(off))
    place_phone(img, phone, t)
    return img


def scene_lyrics(t):
    img = base()
    draw_caption(img, "Clear lyrics", "Every verse, easy to read\nand beautifully centred", t, appear=0.2)
    phone = phone_of("light", lambda: reading_light)
    place_phone(img, phone, t)
    return img


def scene_tunes(t):
    img = base()
    draw_caption(img, "Free tunes", "Tap play to hear the tune\nattached to each hymn", t, appear=0.2)
    phone = phone_of("light", lambda: reading_light)
    x0, y0, sw, sh = place_phone(img, phone, t)
    # play icon sits at ~71% across, ~3.1% down the screen area under the status bar
    px = x0 + sw * 0.709
    py = y0 + sh * (0.0275 + 0.031 * 0.97)
    if t > 0.9:
        ring(img, int(px), int(py), t - 0.9)
    chip(img, "Free tune for every hymn", None, 800, t, appear=1.3)
    return img


def scene_favorites(t):
    img = base()
    draw_caption(img, "Save your\nfavourite hymns", "One tap on the heart.\nFind them all in one place", t, appear=0.2, y=300)
    if t < 5.0:
        a = ease((t - 1.6) / 0.6)
        screen = blend_screens(h2_notfav, h2_fav, a)
        phone = frame_phone(screen)
        x0, y0, sw, sh = place_phone(img, phone, t)
        px, py = x0 + sw * 0.941, y0 + sh * (0.0275 + 0.031 * 0.97)
        if 1.0 < t < 3.2:
            ring(img, int(px), int(py), t - 1.0, r1=60)
        if t > 2.2:
            chip(img, "Saved to favourites", None, 800, t, appear=2.2, accent=RED)
    else:
        a = ease((t - 5.0) / 0.6)
        screen = blend_screens(h2_fav, favorites, a)
        phone = frame_phone(screen)
        place_phone(img, phone, 5.0)
        chip(img, "Your Favorite tab", None, 800, t, appear=5.5, accent=AMBER)
    return img


def scene_search(t):
    img = base()
    draw_caption(img, "Find any hymn\nin seconds", "Search by number, title,\nauthor or words", t, appear=0.2, y=300)
    steps = [0.0, 1.4, 1.9, 2.4, 2.9]
    idx = 0
    for i, s in enumerate(steps):
        if t >= s:
            idx = i
    screen = search_imgs[idx]
    phone = frame_phone(screen)
    place_phone(img, phone, t)
    return img


def scene_sort(t):
    img = base()
    draw_caption(img, "Sort your way", "By hymn number\nor by title (A to Z)", t, appear=0.2)
    phone = phone_of("sort", lambda: sort_img)
    place_phone(img, phone, t)
    return img


def scene_night(t):
    img = base()
    draw_caption(img, "Night mode", "Easy on the eyes\nfor evening worship", t, appear=0.2)
    a = ease((t - 1.8) / 1.0)
    screen = blend_screens(reading_light, reading_night, a)
    phone = frame_phone(screen)
    place_phone(img, phone, t)
    chip(img, "Plus themes, font size and colours", None, 800, t, appear=3.4)
    return img


def scene_tablet(t):
    img = base()
    draw_caption(img, "Made for\ntablets too", "Hymn list and lyrics\nside by side", t, appear=0.2, y=300)
    key = "tablet"
    if key not in PHONE_CACHE:
        s = status_bar(tablet_img, ratio=2)
        PHONE_CACHE[key] = frame_phone(s, target_h=900, corner=30)
    place_phone(img, PHONE_CACHE[key], t, cx=1400)
    return img


def scene_pro(t):
    img = base()
    k = ease_out(t / 0.8)
    cx, cy = W // 2, 400
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    r = int(110 * (0.7 + 0.3 * k))
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(255, 255, 255, int(255 * k)))
    # simple medal: ring + star
    d.ellipse([cx - 60, cy - 60, cx + 60, cy + 60], outline=AMBER + (int(255 * k),), width=14)
    pts = []
    for i in range(10):
        ang = -math.pi / 2 + i * math.pi / 5
        rad = 36 if i % 2 == 0 else 15
        pts.append((cx + rad * math.cos(ang), cy + rad * math.sin(ang)))
    d.polygon(pts, fill=AMBER + (int(255 * k),))
    img.paste(layer, (0, 0), layer)
    tl = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    td = ImageDraw.Draw(tl)
    a = ease_out((t - 0.5) / 0.8)
    off = int((1 - a) * 28)
    td.text((W // 2, 700 + off), "Go ad-free with Pro", font=font("Bold", 88), fill=(255, 255, 255, int(255 * a)), anchor="ms")
    b = ease_out((t - 1.1) / 0.8)
    td.text((W // 2, 790 + off), "One purchase removes all ads for good", font=font("Medium", 40), fill=SOFT + (int(255 * b),), anchor="ms")
    td.text((W // 2, 850 + off), "and restores on any device you sign in to", font=font("Medium", 40), fill=SOFT + (int(255 * b),), anchor="ms")
    img.paste(tl, (0, 0), tl)
    return img


def scene_outro(t):
    img = scene_intro(10.0)  # fully formed logo + title
    d = ImageDraw.Draw(img)
    a = ease_out((t - 0.8) / 0.8)
    if a > 0:
        tl = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        td = ImageDraw.Draw(tl)
        td.rounded_rectangle([W // 2 - 420, 905, W // 2 + 420, 995], radius=45, fill=(255, 255, 255, int(245 * a)))
        td.text((W // 2, 950), "Get it on Google Play", font=font("SemiBold", 42), fill=DEEP + (int(255 * a),), anchor="mm")
        td.text((W // 2, 1040), "Hymnestry", font=font("Medium", 30), fill=SOFT + (int(200 * a),), anchor="ms")
        img.paste(tl, (0, 0), tl)
    return img


# (scene function, duration seconds)
SCENES = [
    (scene_intro, 5.0),
    (scene_list, 9.5),
    (scene_lyrics, 5.5),
    (scene_tunes, 6.0),
    (scene_favorites, 8.0),
    (scene_search, 6.5),
    (scene_sort, 5.0),
    (scene_night, 7.0),
    (scene_tablet, 6.0),
    (scene_pro, 5.0),
    (scene_outro, 5.5),
]
starts, acc = [], 0.0
for _, dur in SCENES:
    starts.append(acc)
    acc += dur - FADE
TOTAL = acc + FADE


def frame_at(t):
    """Scene i is shown in [start_i, start_i + dur_i); the next fades in over the last FADE seconds."""
    out = None
    for i, (fn, dur) in enumerate(SCENES):
        lt = t - starts[i]
        if lt < 0 or lt >= dur:
            continue
        f = fn(lt)
        if lt > dur - FADE and i + 1 < len(SCENES):
            nxt = SCENES[i + 1][0](t - starts[i + 1])
            f = Image.blend(f, nxt, ease((lt - (dur - FADE)) / FADE))
        out = f
        break
    return out if out is not None else SCENES[-1][0](SCENES[-1][1] - 0.01)


# ------------------------------------------------------------------ music
def make_music(path, seconds):
    sr = 44100
    n = int(sr * seconds)
    t = np.arange(n) / sr
    out = np.zeros((n, 2), dtype=np.float32)
    bpm = 66
    beat = 60 / bpm
    # I - vi - IV - V in C major, two beats... one bar each, softly arpeggiated
    chords = [
        [130.81, 164.81, 196.00, 261.63, 329.63],   # C
        [110.00, 164.81, 220.00, 261.63, 329.63],   # Am
        [87.31, 174.61, 220.00, 261.63, 349.23],    # F
        [98.00, 196.00, 246.94, 293.66, 392.00],    # G
    ]
    bar = 4 * beat
    nbars = int(seconds / bar) + 2
    rng = np.random.default_rng(7)

    def tone(freq, dur, amp, attack=0.02, decay=2.2, harm=(1, 0.35, 0.12)):
        m = int(sr * dur)
        tt = np.arange(m) / sr
        env = np.minimum(tt / attack, 1.0) * np.exp(-tt * decay)
        sig = sum(a * np.sin(2 * np.pi * freq * (i + 1) * tt) for i, a in enumerate(harm))
        return (sig * env * amp).astype(np.float32)

    def add(sig, start, pan=0.5):
        i = int(start * sr)
        if i < 0:  # starts before t=0: drop the leading part
            sig = sig[-i:]
            i = 0
        if i >= n or len(sig) == 0:
            return
        j = min(n, i + len(sig))
        s = sig[: j - i]
        out[i:j, 0] += s * (1 - pan)
        out[i:j, 1] += s * pan

    for b in range(nbars):
        ch = chords[b % 4]
        start = b * bar
        # warm pad (long, soft)
        for f in (ch[0] / 2, ch[1], ch[2]):
            m = int(sr * (bar + 1.2))
            tt = np.arange(m) / sr
            env = np.minimum(tt / 1.2, 1.0) * np.minimum((bar + 1.2 - tt) / 1.2, 1.0)
            pad = np.sin(2 * np.pi * f * tt) * 0.5 + np.sin(2 * np.pi * f * 2.003 * tt) * 0.15
            add((pad * env * 0.045).astype(np.float32), start - 0.4, pan=0.5)
        # gentle arpeggio (music-box feel), eighth notes
        pattern = [0, 2, 3, 4, 3, 2, 4, 3]
        for k, idx in enumerate(pattern):
            add(tone(ch[idx] * (2 if idx == 4 else 1), 2.4, 0.075, decay=2.6), start + k * beat / 2, pan=0.35 + 0.3 * rng.random())
    # fade in/out and normalise
    fade_in = np.clip(t / 2.5, 0, 1)
    fade_out = np.clip((seconds - t) / 3.0, 0, 1)
    out *= (fade_in * fade_out)[:, None].astype(np.float32)
    # soft stereo echo
    d = int(sr * 0.28)
    echo = np.zeros_like(out)
    echo[d:, 0] = out[:-d, 1] * 0.25
    echo[d:, 1] = out[:-d, 0] * 0.25
    out += echo
    out /= max(1e-6, np.abs(out).max())
    out *= 0.55
    pcm = (out * 32767).astype(np.int16)
    with wave.open(path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


# -------------------------------------------------------------- thumbnail
def make_thumbnail():
    img = Image.new("RGB", (1280, 720))
    big = BG.resize((1280, 720), Image.LANCZOS)
    img.paste(big)
    phone = frame_phone(home, target_h=600)
    shadow = Image.new("RGBA", img.size, (0, 0, 0, 0))
    px, py = 830, 60
    ImageDraw.Draw(shadow).rounded_rectangle([px + 8, py + 20, px + phone.width + 8, py + phone.height + 20], radius=60, fill=(0, 0, 0, 140))
    sh = shadow.filter(ImageFilter.GaussianBlur(20))
    img.paste(sh, (0, 0), sh)
    img.paste(phone, (px, py), phone)
    d = ImageDraw.Draw(img)
    d.text((70, 260), "Sacred Songs", font=font("Bold", 100), fill=(255, 255, 255), anchor="ls")
    d.text((70, 370), "& Solos", font=font("Bold", 100), fill=(255, 255, 255), anchor="ls")
    d.rounded_rectangle([70, 398, 190, 410], radius=6, fill=AMBER)
    d.text((70, 480), "1,200+ hymns", font=font("SemiBold", 54), fill=SOFT, anchor="ls")
    d.text((70, 550), "Free tunes · Favourites · Night mode", font=font("Medium", 34), fill=SOFT, anchor="ls")
    path = os.path.join(OUT_DIR, "thumbnail_1280x720.png")
    img.save(path, optimize=True)
    return path


# ----------------------------------------------------------------- render
def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    print("duration %.1fs, %d frames" % (TOTAL, int(TOTAL * FPS)))
    print(make_thumbnail())
    if PREVIEW:
        for name, tt in [("intro", 2.5), ("list", 9.0), ("tunes", 21), ("fav", 27), ("search", 36), ("sort", 42), ("night", 50), ("tablet", 57), ("pro", 64), ("outro", 72)]:
            frame_at(min(tt, TOTAL - 0.1)).save(os.path.join(os.environ.get("TEMP", "."), "vid_%s.png" % name))
        return
    import imageio_ffmpeg
    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    music = os.path.join(OUT_DIR, "music_bed.wav")
    make_music(music, TOTAL + 0.5)
    out = os.path.join(OUT_DIR, "sacred_songs_and_solos_promo.mp4")
    cmd = [ffmpeg, "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
           "-i", music, "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
           "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stderr=subprocess.DEVNULL)
    nframes = int(TOTAL * FPS)
    for i in range(nframes):
        proc.stdin.write(frame_at(i / FPS).convert("RGB").tobytes())
        if i % 150 == 0:
            print("frame", i, "/", nframes, flush=True)
    proc.stdin.close()
    proc.wait()
    print(out, os.path.getsize(out) // 1024, "KB")


main()
