#!/usr/bin/env python3
"""重新生成 index.html 中的内联 PWA 清单。

用法：python3 pipeline/pwa_manifest.py（依赖 Pillow）。
"""
import base64
import io
import json
import re
from pathlib import Path
from urllib.parse import quote

from PIL import Image

APP_DIR = Path(__file__).resolve().parent.parent / "ai-news-app"
DEFAULT_URL = "https://pf7cgg38t0.feishuapp.com/app/app_17keb7xzvar/"
MANIFEST_LINK = re.compile(r'(<link\s+rel="manifest"\s+href=")[^"]*(")')


def icon_data(path):
    with Image.open(path) as source:
        icon = source.convert("RGBA").quantize(
            colors=256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE,
        )
    buffer = io.BytesIO()
    icon.save(buffer, "PNG", optimize=True)
    return "data:image/png;base64," + base64.b64encode(buffer.getvalue()).decode("ascii")


def main():
    icons = APP_DIR / "public" / "icons"
    manifest = {
        "name": "Next AI",
        "short_name": "Next AI",
        "lang": "zh-CN",
        "id": DEFAULT_URL,
        "start_url": DEFAULT_URL,
        "scope": DEFAULT_URL,
        "display": "standalone",
        "orientation": "portrait",
        "background_color": "#f8fafc",
        "theme_color": "#4f46e5",
        "icons": [
            {"src": icon_data(icons / "icon-192.png"), "sizes": "192x192", "type": "image/png"},
            {"src": icon_data(icons / "maskable-512.png"), "sizes": "512x512", "type": "image/png",
             "purpose": "maskable"},
        ],
    }
    url = "data:application/manifest+json;charset=utf-8," + quote(
        json.dumps(manifest, ensure_ascii=False, separators=(",", ":")), safe="",
    )
    index = APP_DIR / "index.html"
    source = index.read_text(encoding="utf-8")
    updated, count = MANIFEST_LINK.subn(lambda match: f"{match[1]}{url}{match[2]}", source)
    if count != 1:
        raise SystemExit(f"index.html 应包含一个 manifest link，实际找到 {count} 个")
    if updated != source:
        index.write_text(updated, encoding="utf-8")


if __name__ == "__main__":
    main()
