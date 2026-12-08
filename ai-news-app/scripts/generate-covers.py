#!/usr/bin/env python3
"""Deterministic parameterized editorial cover generator (1200x675 WebP, zero text/watermark)."""

import argparse
import hashlib
import json
import math
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageStat

W, H = 1600, 900
OUT_W, OUT_H = 1200, 675

PALETTES = {
    "大模型头条": {
        "center": (20, 48, 108),
        "edge": (7, 13, 28),
        "primary": (56, 189, 248),
        "secondary": (29, 78, 216),
        "highlight": (251, 191, 36),
    },
    "Agent实战": {
        "center": (76, 30, 14),
        "edge": (18, 10, 8),
        "primary": (251, 146, 60),
        "secondary": (234, 88, 12),
        "highlight": (253, 224, 71),
    },
    "硬核论文": {
        "center": (16, 68, 64),
        "edge": (6, 20, 20),
        "primary": (52, 211, 153),
        "secondary": (15, 118, 110),
        "highlight": (125, 211, 252),
    },
    "硅谷大咖": {
        "center": (52, 24, 96),
        "edge": (13, 9, 28),
        "primary": (167, 139, 250),
        "secondary": (124, 58, 237),
        "highlight": (96, 165, 250),
    },
    "算力风向": {
        "center": (76, 42, 16),
        "edge": (18, 12, 7),
        "primary": (245, 158, 11),
        "secondary": (180, 83, 9),
        "highlight": (254, 243, 199),
    },
}

CATEGORY_SLUGS = {
    "大模型头条": "frontier",
    "Agent实战": "agents",
    "硬核论文": "papers",
    "硅谷大咖": "silicon",
    "算力风向": "compute",
}


def seed_values(article_id: str):
    digest = hashlib.sha256(article_id.encode("utf-8")).digest()
    return [b / 255.0 for b in digest]


def radial_bg(c_center, c_edge, cx=0.5, cy=0.45):
    sw, sh = 160, 90
    small = Image.new("RGB", (sw, sh))
    px = small.load()
    max_d = math.hypot(max(cx, 1 - cx) * sw, max(cy, 1 - cy) * sh)
    for y in range(sh):
        for x in range(sw):
            d = math.hypot(x - cx * sw, y - cy * sh) / max_d
            t = min(1.0, d ** 1.15)
            r = int(c_center[0] * (1 - t) + c_edge[0] * t)
            g = int(c_center[1] * (1 - t) + c_edge[1] * t)
            b = int(c_center[2] * (1 - t) + c_edge[2] * t)
            px[x, y] = (r, g, b)
    return small.resize((W, H), Image.Resampling.BICUBIC).convert("RGBA")


def add_glow(base, cx, cy, rx, ry, color, alpha=140, blur=75):
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.ellipse((cx - rx, cy - ry, cx + rx, cy + ry), fill=color + (alpha,))
    layer = layer.filter(ImageFilter.GaussianBlur(blur))
    return Image.alpha_composite(base, layer)


def add_poly(base, pts, fill, outline=None, width=2, blur=0):
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.polygon(pts, fill=fill)
    if outline and width >= 1:
        d.line(pts + [pts[0]], fill=outline, width=width)
    if blur > 0:
        layer = layer.filter(ImageFilter.GaussianBlur(blur))
    return Image.alpha_composite(base, layer)


def motif_polyhedron(pal, s):
    cx = int(760 + (s[1] - 0.5) * 140)
    cy = int(390 + (s[2] - 0.5) * 60)
    img = radial_bg(pal["center"], pal["edge"], cx / W, 0.44)
    img = add_glow(img, cx, cy, 340, 260, pal["primary"], 115, 90)
    img = add_glow(img, cx, 620, 420, 120, pal["highlight"], 65, 80)
    d = ImageDraw.Draw(img, "RGBA")
    horizon = 620
    d.rectangle((0, horizon, W, H), fill=pal["edge"] + (215,))
    for i in range(-12, 13):
        d.line((cx + i * 65, horizon, cx + i * 240, H), fill=pal["primary"] + (55,), width=2)
    for r in range(1, 7):
        y = horizon + int((r / 6) ** 1.6 * (H - horizon))
        d.line((0, y, W, y), fill=pal["primary"] + (45,), width=2)
    d.ellipse((cx - 310, cy - 310, cx + 310, cy + 310), outline=pal["highlight"] + (90,), width=2)
    d.ellipse((cx - 420, cy - 115, cx + 420, cy + 115), outline=pal["primary"] + (90,), width=2)
    top, bot = (cx, cy - 220), (cx, cy + 205)
    left, right = (cx - 210, cy - 10), (cx + 210, cy - 10)
    ml, mr = (cx - 75, cy + 35), (cx + 85, cy - 45)
    img = add_poly(img, [top, left, ml], pal["secondary"] + (185,), pal["primary"] + (220,), 2)
    img = add_poly(img, [top, ml, mr], pal["primary"] + (165,), (255, 255, 255, 210), 2)
    img = add_poly(img, [top, mr, right], pal["secondary"] + (205,), pal["primary"] + (200,), 2)
    img = add_poly(img, [bot, left, ml], pal["edge"] + (210,), pal["primary"] + (160,), 2)
    img = add_poly(img, [bot, ml, mr], pal["secondary"] + (195,), (255, 255, 255, 180), 2)
    img = add_poly(img, [bot, mr, right], pal["edge"] + (220,), pal["primary"] + (150,), 2)
    img = add_poly(img, [(cx, cy - 80), (cx - 60, cy), (cx, cy + 80), (cx + 60, cy)], pal["highlight"] + (210,), (255, 255, 255, 240), 3)
    return img


def motif_isometric_cubes(pal, s):
    cx = int(800 + (s[1] - 0.5) * 120)
    cy = int(430 + (s[2] - 0.5) * 60)
    img = radial_bg(pal["center"], pal["edge"], cx / W, cy / H)
    img = add_glow(img, cx, cy, 310, 260, pal["highlight"], 120, 85)
    img = add_glow(img, cx, cy, 480, 320, pal["secondary"], 80, 100)

    def iso_box(canvas, bx, by, size, top_c, left_c, right_c, edge_c):
        h = int(size * 0.58)
        top = [(bx, by - h), (bx + size, by), (bx, by + h), (bx - size, by)]
        left = [(bx - size, by), (bx, by + h), (bx, by + h + size), (bx - size, by + size)]
        right = [(bx + size, by), (bx, by + h), (bx, by + h + size), (bx + size, by + size)]
        canvas = add_poly(canvas, left, left_c, edge_c, 2)
        canvas = add_poly(canvas, right, right_c, edge_c, 2)
        canvas = add_poly(canvas, top, top_c, edge_c, 2)
        return canvas

    offsets = [(-225, -95, 90), (225, -95, 90), (-235, 125, 86), (235, 125, 86), (0, -210, 94)]
    for dx, dy, sz in offsets:
        img = iso_box(
            img, cx + dx, cy + dy, sz,
            pal["primary"] + (165,), pal["secondary"] + (185,), pal["edge"] + (205,), pal["primary"] + (190,),
        )
    img = iso_box(
        img, cx, cy - 10, 122,
        pal["highlight"] + (225,), pal["primary"] + (215,), pal["secondary"] + (225,), (255, 255, 255, 230),
    )
    return img


def motif_orbital(pal, s):
    cx = int(780 + (s[1] - 0.5) * 160)
    cy = int(450 + (s[2] - 0.5) * 80)
    img = radial_bg(pal["center"], pal["edge"], cx / W, cy / H)
    img = add_glow(img, cx, cy, 360, 320, pal["primary"], 115, 95)
    img = add_glow(img, cx + 180, cy - 120, 180, 180, pal["highlight"], 90, 75)
    d = ImageDraw.Draw(img, "RGBA")
    for idx, r in enumerate([130, 215, 310, 420]):
        alpha = 180 - idx * 32
        col = pal["highlight"] if idx % 2 == 1 else pal["primary"]
        d.ellipse((cx - r, cy - r, cx + r, cy + r), outline=col + (alpha,), width=3 if idx < 2 else 2)
    nodes = []
    for k in range(7):
        ang = s[3 + k] * math.tau + k * (math.tau / 7)
        rad = [130, 215, 310, 420][k % 4]
        nx, ny = int(cx + math.cos(ang) * rad), int(cy + math.sin(ang) * rad)
        nodes.append((nx, ny))
    for i in range(len(nodes)):
        nx, ny = nodes[i]
        d.line((cx, cy, nx, ny), fill=pal["primary"] + (95,), width=2)
        if i > 0:
            d.line((nodes[i - 1][0], nodes[i - 1][1], nx, ny), fill=pal["highlight"] + (85,), width=2)
        d.ellipse((nx - 14, ny - 14, nx + 14, ny + 14), fill=pal["highlight"] + (235,), outline=(255, 255, 255, 240), width=2)
    d.ellipse((cx - 46, cy - 46, cx + 46, cy + 46), fill=pal["primary"] + (230,), outline=(255, 255, 255, 245), width=3)
    return img


def motif_glass_slabs(pal, s):
    img = radial_bg(pal["center"], pal["edge"], 0.45 + (s[1] - 0.5) * 0.2, 0.45)
    img = add_glow(img, 540, 460, 340, 260, pal["secondary"], 115, 90)
    img = add_glow(img, 1080, 420, 320, 240, pal["primary"], 115, 90)
    tilt = int(55 + s[2] * 70)
    for idx in range(5):
        x0 = 260 + idx * 210 + int((s[3 + idx] - 0.5) * 40)
        y0 = 150 + (idx % 2) * 55
        w, h = 230, 540
        pts = [(x0, y0 + tilt), (x0 + w, y0), (x0 + w, y0 + h), (x0, y0 + h + tilt)]
        col = pal["highlight"] if idx == 2 else (pal["primary"] if idx % 2 == 1 else pal["secondary"])
        img = add_poly(img, pts, col + (115 if idx != 2 else 170,), (255, 255, 255, 190 if idx == 2 else 120), 2)
    return img


def motif_silicon_wafer(pal, s):
    cx, cy = 800, 450
    img = radial_bg(pal["center"], pal["edge"], 0.5, 0.5)
    img = add_glow(img, cx, cy, 380, 300, pal["primary"], 110, 90)
    d = ImageDraw.Draw(img, "RGBA")
    for step in range(-6, 7):
        offset = step * 110
        d.line((cx + offset, 0, cx + offset, H), fill=pal["primary"] + (45,), width=2)
    for step in range(-4, 5):
        offset = step * 110
        d.line((0, cy + offset, W, cy + offset), fill=pal["primary"] + (45,), width=2)
    # Trace lines radiating from central die
    for k in range(12):
        ang = k * (math.tau / 12) + s[4] * 0.25
        r1, r2 = 165, 480 + int(s[5 + (k % 5)] * 160)
        x1, y1 = int(cx + math.cos(ang) * r1), int(cy + math.sin(ang) * r1)
        x2, y2 = int(cx + math.cos(ang) * r2), int(cy + math.sin(ang) * r2)
        d.line((x1, y1, x2, y2), fill=pal["highlight"] + (140,), width=3)
        d.ellipse((x2 - 8, y2 - 8, x2 + 8, y2 + 8), fill=pal["highlight"] + (230,))
    for r, fill_c in [(210, pal["secondary"] + (170,)), (150, pal["primary"] + (200,)), (82, pal["highlight"] + (235,))]:
        img = add_poly(img, [(cx - r, cy - r), (cx + r, cy - r), (cx + r, cy + r), (cx - r, cy + r)], fill_c, (255, 255, 255, 210), 3)
    return img


def motif_wave_ribbons(pal, s):
    img = radial_bg(pal["center"], pal["edge"], 0.5, 0.5)
    img = add_glow(img, 800, 450, 520, 220, pal["primary"], 120, 95)
    img = add_glow(img, 800, 450, 320, 140, pal["highlight"], 80, 75)
    d = ImageDraw.Draw(img, "RGBA")
    for w_idx in range(9):
        amp = 70 + w_idx * 16
        freq = 0.0045 + s[2 + (w_idx % 4)] * 0.0025
        phase = w_idx * 0.55 + s[6] * math.tau
        pts = []
        for x in range(0, W + 20, 20):
            y = int(H / 2 + math.sin(x * freq + phase) * amp * math.sin(math.pi * x / W))
            pts.append((x, y))
        col = pal["highlight"] if w_idx == 4 else pal["primary"]
        alpha = 230 if w_idx == 4 else max(65, 190 - w_idx * 16)
        d.line(pts, fill=col + (alpha,), width=5 if w_idx == 4 else 3)
    return img


def motif_hex_lattice(pal, s):
    img = radial_bg(pal["center"], pal["edge"], 0.5, 0.5)
    img = add_glow(img, 800, 450, 420, 290, pal["primary"], 115, 90)
    r = 78
    dx = r * 1.65
    dy = r * math.sqrt(3) * 0.95
    for row in range(-1, 8):
        for col_i in range(-1, 14):
            cx = int(col_i * dx + (row % 2) * (dx * 0.5))
            cy = int(row * dy)
            h_hash = ((row * 31 + col_i * 17 + int(s[3] * 100)) % 11)
            if h_hash > 6:
                continue
            pts = [(cx + r * math.cos(math.pi / 3 * k), cy + r * math.sin(math.pi / 3 * k)) for k in range(6)]
            if h_hash == 0:
                img = add_poly(img, pts, pal["highlight"] + (195,), (255, 255, 255, 220), 3)
            elif h_hash <= 2:
                img = add_poly(img, pts, pal["primary"] + (140,), pal["primary"] + (210,), 2)
            else:
                img = add_poly(img, pts, pal["secondary"] + (75,), pal["primary"] + (130,), 2)
    return img


def motif_data_pillars(pal, s):
    img = radial_bg(pal["center"], pal["edge"], 0.5, 0.62)
    img = add_glow(img, 800, 560, 560, 220, pal["primary"], 115, 95)
    d = ImageDraw.Draw(img, "RGBA")
    d.line((120, 700, 1480, 700), fill=pal["primary"] + (160,), width=3)
    n = 11
    gap = 108
    start_x = 240
    for i in range(n):
        h = int(170 + s[(i + 2) % len(s)] * 410)
        if i == 5:
            h = 560
        x = start_x + i * gap
        y = 700 - h
        col = pal["highlight"] if i == 5 else (pal["primary"] if i % 2 == 0 else pal["secondary"])
        img = add_poly(img, [(x, y), (x + 68, y), (x + 68, 700), (x, 700)], col + (195 if i == 5 else 155,), (255, 255, 255, 190 if i == 5 else 110), 2)
        d = ImageDraw.Draw(img, "RGBA")
        d.ellipse((x + 24, y - 24, x + 44, y - 4), fill=pal["highlight"] + (220,))
    return img


def motif_radar_compass(pal, s):
    cx = int(800 + (s[1] - 0.5) * 140)
    cy = int(450 + (s[2] - 0.5) * 60)
    img = radial_bg(pal["center"], pal["edge"], cx / W, cy / H)
    img = add_glow(img, cx, cy, 340, 340, pal["primary"], 110, 90)
    ang0 = int(s[3] * 360)
    # Sweep wedge
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ld = ImageDraw.Draw(layer)
    ld.pieslice((cx - 380, cy - 380, cx + 380, cy + 380), start=ang0, end=ang0 + 68, fill=pal["primary"] + (105,))
    img = Image.alpha_composite(img, layer)
    d = ImageDraw.Draw(img, "RGBA")
    for r in [110, 200, 290, 380]:
        d.ellipse((cx - r, cy - r, cx + r, cy + r), outline=pal["primary"] + (135,), width=2)
    d.line((cx - 430, cy, cx + 430, cy), fill=pal["primary"] + (95,), width=2)
    d.line((cx, cy - 420, cx, cy + 420), fill=pal["primary"] + (95,), width=2)
    rad_a = math.radians(ang0 + 34)
    tx, ty = int(cx + math.cos(rad_a) * 260), int(cy + math.sin(rad_a) * 260)
    d.line((cx, cy, tx, ty), fill=pal["highlight"] + (235,), width=4)
    d.ellipse((tx - 16, ty - 16, tx + 16, ty + 16), fill=pal["highlight"] + (245,), outline=(255, 255, 255, 240), width=2)
    return img


def motif_shield_balance(pal, s):
    cx, cy = 800, 445
    img = radial_bg(pal["center"], pal["edge"], 0.5, 0.48)
    img = add_glow(img, cx, cy, 340, 300, pal["primary"], 115, 90)
    img = add_glow(img, cx, cy - 40, 180, 180, pal["highlight"], 85, 70)
    outer = [(cx, cy - 290), (cx + 250, cy - 170), (cx + 210, cy + 120), (cx, cy + 295), (cx - 210, cy + 120), (cx - 250, cy - 170)]
    inner = [(cx, cy - 195), (cx + 165, cy - 110), (cx + 135, cy + 80), (cx, cy + 195), (cx - 135, cy + 80), (cx - 165, cy - 110)]
    core = [(cx, cy - 95), (cx + 85, cy), (cx, cy + 95), (cx - 85, cy)]
    img = add_poly(img, outer, pal["secondary"] + (165,), pal["primary"] + (215,), 3)
    img = add_poly(img, inner, pal["primary"] + (155,), (255, 255, 255, 210), 2)
    img = add_poly(img, core, pal["highlight"] + (225,), (255, 255, 255, 245), 3)
    d = ImageDraw.Draw(img, "RGBA")
    tilt = int((s[2] - 0.5) * 40)
    d.line((cx - 430, cy + tilt, cx + 430, cy - tilt), fill=pal["highlight"] + (145,), width=3)
    d.ellipse((cx - 442, cy + tilt - 12, cx - 418, cy + tilt + 12), fill=pal["primary"] + (230,))
    d.ellipse((cx + 418, cy - tilt - 12, cx + 442, cy - tilt + 12), fill=pal["primary"] + (230,))
    return img


MOTIFS = [
    motif_polyhedron,
    motif_isometric_cubes,
    motif_orbital,
    motif_glass_slabs,
    motif_silicon_wafer,
    motif_wave_ribbons,
    motif_hex_lattice,
    motif_data_pillars,
    motif_radar_compass,
    motif_shield_balance,
]


def verify_cover(path: Path):
    if not path.exists():
        return False, "missing"
    size = path.stat().st_size
    if size < 8192:
        return False, f"too small ({size}B)"
    with Image.open(path) as im:
        if im.size != (OUT_W, OUT_H):
            return False, f"bad size {im.size}"
        stat = ImageStat.Stat(im.convert("RGB"))
        if max(stat.stddev) < 8.0:
            return False, f"low variance ({max(stat.stddev):.1f})"
    return True, f"{OUT_W}x{OUT_H} ({size // 1024}KB)"


def render_cover(seed_key: str, category: str, out_path: Path):
    s = seed_values(seed_key)
    pal = PALETTES.get(category, PALETTES["大模型头条"])
    motif_idx = int(s[0] * 1000) % len(MOTIFS)
    canvas = MOTIFS[motif_idx](pal, s)
    final = canvas.convert("RGB").resize((OUT_W, OUT_H), Image.Resampling.LANCZOS)
    final.save(out_path, "WEBP", quality=90, method=6)
    ok, info = verify_cover(out_path)
    return ok, motif_idx, info


def main():
    parser = argparse.ArgumentParser(description="Generate parameterized 1200x675 WebP covers for Next AI")
    parser.add_argument("edition_json", type=Path, nargs="?", default=None, help="Path to editions/YYYY-MM-DD.json")
    parser.add_argument("--skip-existing", action="store_true", help="Keep existing valid cover files")
    parser.add_argument("--category-covers", action="store_true", help="Also generate 5 fallback category covers")
    parser.add_argument("--public-dir", type=Path, default=None, help="Override ai-news-app/public directory")
    args = parser.parse_args()

    if not args.edition_json and not args.category_covers:
        parser.error("必须提供 edition_json 或指定 --category-covers")

    default_public = Path(__file__).resolve().parent.parent / "public"
    public_dir = args.public_dir or (args.edition_json.resolve().parent.parent / "public" if args.edition_json else default_public)

    generated = 0
    skipped = 0
    failures = 0

    if args.category_covers:
        for cat_name, slug in CATEGORY_SLUGS.items():
            out_path = public_dir / "covers" / f"{slug}.webp"
            out_path.parent.mkdir(parents=True, exist_ok=True)
            ok, motif_idx, info = render_cover(f"category-{slug}", cat_name, out_path)
            status = "OK" if ok else "FAIL"
            if not ok:
                failures += 1
            generated += 1
            print(f"[{status}] category/{slug} (motif #{motif_idx}): {info}")

    if args.edition_json:
        edition = json.loads(args.edition_json.read_text("utf-8"))
        for article in edition["articles"]:
            cover_rel = article["cover"].lstrip("/")
            out_path = public_dir / cover_rel
            out_path.parent.mkdir(parents=True, exist_ok=True)
            if args.skip_existing and out_path.exists():
                ok, info = verify_cover(out_path)
                if ok:
                    skipped += 1
                    print(f"[SKIP] {article['id']}: {info}")
                    continue
            ok, motif_idx, info = render_cover(article["id"], article["category"], out_path)
            status = "OK" if ok else "FAIL"
            if not ok:
                failures += 1
            generated += 1
            print(f"[{status}] {article['id']} (motif #{motif_idx}): {info}")

    print(f"Summary: generated={generated}, skipped={skipped}, failures={failures}")
    if failures:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
