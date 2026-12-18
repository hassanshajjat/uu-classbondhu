#!/usr/bin/env python3
"""Generate all UU ClassBondhu icons deterministically with Pillow.

The GitHub push tooling cannot push binary PNGs, so the committed PNGs may
not reach the repo; the APK workflow runs this script before building so
every icon exists in CI. It also regenerates the PWA icons locally.

Artwork: teal diagonal gradient (#14b58a -> #073d30), white graduation
cap, amber tassel (#f5b041), bold white "UU" drawn as vector shapes
(no font dependency, so output is identical on any machine).

Outputs (overwritten in place, paths relative to repo root):
  icons/icon-192.png, icons/icon-512.png, icons/icon-maskable-512.png,
  icons/apple-touch-icon.png
  android/app/src/main/res/mipmap-{mdpi,hdpi,xhdpi,xxhdpi,xxxhdpi}/
      ic_launcher.png, ic_launcher_round.png, ic_launcher_foreground.png
"""

from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent

TEAL_LIGHT = (0x14, 0xB5, 0x8A)  # #14b58a, top-left
TEAL_DARK = (0x07, 0x3D, 0x30)  # #073d30, bottom-right
WHITE = (255, 255, 255, 255)
AMBER = (0xF5, 0xB0, 0x41, 255)  # tassel

SS = 4  # supersampling factor for smooth edges
MASTER = 512 * SS


def gradient(size):
    """Diagonal teal gradient, light at top-left, dark at bottom-right."""
    img = Image.new("RGB", (size, size))
    px = img.load()
    denom = 1.47 * (size - 1)  # matches the original artwork's falloff
    for y in range(size):
        for x in range(size):
            t = min(1.0, (x + y) / denom)
            px[x, y] = tuple(
                round(TEAL_LIGHT[i] + (TEAL_DARK[i] - TEAL_LIGHT[i]) * t)
                for i in range(3)
            )
    return img.convert("RGBA")


def draw_u(draw, x0, y0, x1, y1, stroke, ry_out):
    """Bold capital U as a shape: two stems joined by a flattened curve."""
    cy = y1 - ry_out  # centre of the bottom half-ellipse
    # Outer silhouette: rectangle down to cy, half-ellipse below.
    draw.rectangle([x0, y0, x1, cy], fill=WHITE)
    draw.pieslice([x0, cy - ry_out, x1, cy + ry_out], 0, 180, fill=WHITE)
    # Inner counter: caller draws on its own layer, so clear with alpha 0.
    ix0, ix1 = x0 + stroke, x1 - stroke
    ry_in = max(1.0, ry_out - stroke * 0.9)
    draw.rectangle([ix0, y0, ix1, cy], fill=(0, 0, 0, 0))
    draw.pieslice([ix0, cy - ry_in, ix1, cy + ry_in], 0, 180, fill=(0, 0, 0, 0))


def artwork(scale):
    """Cap + tassel + UU on a transparent MASTER canvas.

    scale shrinks the artwork about the centre (maskable / adaptive-icon
    safe zones). Geometry is in unit-square coordinates measured from the
    original icon-512.png.
    """
    layer = Image.new("RGBA", (MASTER, MASTER), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)

    def p(x, y):
        cx = cy = 0.5
        return ((cx + (x - cx) * scale) * MASTER,
                (cy + (y - cy) * scale) * MASTER)

    def s(v):  # scale a length
        return v * scale * MASTER

    # Graduation cap head (under the board): straight sides, round bottom.
    hx0, hx1 = 0.332, 0.668
    h_top, h_cy = 0.395, 0.500
    rx = (hx1 - hx0) / 2
    ry = 0.072
    d.rectangle([p(hx0, h_top), p(hx1, h_cy)], fill=WHITE)
    d.pieslice([p(0.5 - rx, h_cy - ry), p(0.5 + rx, h_cy + ry)], 0, 180,
               fill=WHITE)

    # Cap board (diamond).
    d.polygon([p(0.213, 0.348), p(0.500, 0.248), p(0.785, 0.348),
               p(0.500, 0.448)], fill=WHITE)

    # Amber tassel hanging from the board's right corner.
    tx = 0.766
    d.line([p(tx, 0.340), p(tx, 0.515)], fill=AMBER, width=max(1, round(s(0.016))))
    tr = 0.031
    d.ellipse([p(tx - tr, 0.535 - tr), p(tx + tr, 0.535 + tr)], fill=AMBER)

    # Bold "UU" under the cap, drawn as shapes (no font needed).
    uu_y0, uu_y1 = 0.645, 0.820
    uu_w, uu_gap, uu_stroke = 0.205, 0.045, 0.052
    total = uu_w * 2 + uu_gap
    x = 0.5 - total / 2
    for _ in range(2):
        x0, y0 = p(x, uu_y0)
        x1, y1 = p(x + uu_w, uu_y1)
        draw_u(d, x0, y0, x1, y1, s(uu_stroke), s(0.078))
        x += uu_w + uu_gap
    return layer


_CACHE = {}


def _cached(key, make):
    if key not in _CACHE:
        _CACHE[key] = make()
    return _CACHE[key].copy()


def compose(size, scale, background=True, round_mask=False):
    if background:
        img = _cached("gradient", lambda: gradient(MASTER))
        img.alpha_composite(_cached(("art", scale), lambda: artwork(scale)))
    else:
        img = _cached(("art", scale), lambda: artwork(scale))
    if round_mask:
        mask = Image.new("L", (MASTER, MASTER), 0)
        ImageDraw.Draw(mask).ellipse([0, 0, MASTER - 1, MASTER - 1], fill=255)
        img.putalpha(mask)
    return img.resize((size, size), Image.LANCZOS)


# (relative path, pixel size, artwork scale, gradient bg, circular mask)
TARGETS = [
    ("icons/icon-192.png", 192, 1.00, True, False),
    ("icons/icon-512.png", 512, 1.00, True, False),
    ("icons/icon-maskable-512.png", 512, 0.78, True, False),
    ("icons/apple-touch-icon.png", 180, 1.00, True, False),
]

# Android launcher densities: (folder, launcher px, foreground px)
DENSITIES = [
    ("mipmap-mdpi", 48, 108),
    ("mipmap-hdpi", 72, 162),
    ("mipmap-xhdpi", 96, 216),
    ("mipmap-xxhdpi", 144, 324),
    ("mipmap-xxxhdpi", 192, 432),
]
for folder, launcher, foreground in DENSITIES:
    base = f"android/app/src/main/res/{folder}"
    TARGETS += [
        (f"{base}/ic_launcher.png", launcher, 1.00, True, False),
        (f"{base}/ic_launcher_round.png", launcher, 1.00, True, True),
        # Adaptive-icon foreground: transparent, artwork inside safe zone.
        (f"{base}/ic_launcher_foreground.png", foreground, 0.64, False, False),
    ]


def main():
    for rel, size, scale, bg, rnd in TARGETS:
        out = ROOT / rel
        out.parent.mkdir(parents=True, exist_ok=True)
        compose(size, scale, bg, rnd).save(out, "PNG")
        print(f"{rel} {size}x{size}")


if __name__ == "__main__":
    main()
