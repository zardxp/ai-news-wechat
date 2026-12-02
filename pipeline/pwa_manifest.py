#!/opt/python3.12/bin/python3
"""生成内联 data: 清单并写入 ai-news-app/index.html（妙搭静态文件会跨域跳转，清单必须内联）。
用法：/opt/python3.12/bin/python3 pipeline/pwa_manifest.py"""
import base64, io, json, re, urllib.parse
from PIL import Image
ROOT = "/home/user/Doubao/chats/38457645579442178/ai-news-app"
def b64(path):
    im = Image.open(path).convert("RGBA").quantize(colors=256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
    buf = io.BytesIO(); im.save(buf, "PNG", optimize=True)
    return base64.b64encode(buf.getvalue()).decode()
base = "https://pf7cgg38t0.feishuapp.com/app/app_17k2re49n4a/"
manifest = {"name": "AI资讯", "short_name": "AI资讯", "lang": "zh-CN", "id": base, "start_url": base, "scope": base,
  "display": "standalone", "orientation": "portrait", "background_color": "#f8fafc", "theme_color": "#4f46e5",
  "icons": [{"src": "data:image/png;base64,"+b64(f"{ROOT}/public/icons/icon-192.png"), "sizes": "192x192", "type": "image/png"},
            {"src": "data:image/png;base64,"+b64(f"{ROOT}/public/icons/maskable-512.png"), "sizes": "512x512", "type": "image/png", "purpose": "maskable"}]}
url = "data:application/manifest+json;charset=utf-8," + urllib.parse.quote(json.dumps(manifest, ensure_ascii=False, separators=(",",":")), safe="")
p = f"{ROOT}/index.html"; s = open(p, encoding="utf-8").read()
s2 = re.sub(r'<link rel="manifest" href="[^"]*" />', '<link rel="manifest" href="'+url+'" />', s)
assert s2 != s, "index.html 中未找到 manifest link"
open(p, "w", encoding="utf-8").write(s2); print("ok", len(url))
