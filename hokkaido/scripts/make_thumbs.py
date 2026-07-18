#!/usr/bin/env python3
"""유튜브 썸네일 → 16:9 크롭·압축 → base64 JSON 저장.
사용법: python3 make_thumbs.py VIDEO_ID1 VIDEO_ID2 ...  → thumbs.json
HTML에서: <img src="data:image/jpeg;base64,{thumbs[ID]}">
사전 준비: pip install requests pillow --break-system-packages
"""
import sys, io, json, base64, requests
from PIL import Image

H = {"User-Agent": "Mozilla/5.0"}
out = {}
for vid in sys.argv[1:]:
    img = None
    for q in ["maxresdefault", "hqdefault"]:
        r = requests.get(f"https://i.ytimg.com/vi/{vid}/{q}.jpg", headers=H, timeout=15)
        if r.status_code == 200 and len(r.content) > 2000:
            img = Image.open(io.BytesIO(r.content)).convert("RGB"); break
    if img is None:
        print(vid, "실패"); continue
    w, h = img.size
    if abs(w/h - 4/3) < 0.05:  # hqdefault 레터박스 → 16:9 크롭
        ch = int(w*9/16); top = (h-ch)//2
        img = img.crop((0, top, w, top+ch))
    img.thumbnail((440, 248))
    buf = io.BytesIO(); img.save(buf, "JPEG", quality=60, optimize=True)
    out[vid] = base64.b64encode(buf.getvalue()).decode()
    print(vid, f"{len(out[vid])//1024}KB")
json.dump(out, open("thumbs.json", "w"))
print("→ thumbs.json 저장, 총", sum(len(v) for v in out.values())//1024, "KB")
