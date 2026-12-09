"""Refresh the media kit's 9-carousel profile grid.

Input : mediakit/carousels.json  -> {"updated": "...", "posts": [{"code": "<shortcode>", "alt": "..."}]}
        (HQ writes it every Wednesday from InstantDM list_posts: the 9 newest CAROUSEL_ALBUM posts.)
Output: mediakit/img/grid/<code>.jpg (320 px wide) for every post; stale grid images are removed.
Covers come from https://www.instagram.com/p/<code>/media/?size=m (public, no token).
"""
import json, os, sys, io, urllib.request
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CFG = os.path.join(ROOT, "mediakit", "carousels.json")
OUT = os.path.join(ROOT, "mediakit", "img", "grid")
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"

def fetch(code):
    req = urllib.request.Request(f"https://www.instagram.com/p/{code}/media/?size=m", headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as r:
        data = r.read()
        if not r.headers.get("Content-Type", "").startswith("image/"):
            raise RuntimeError(f"{code}: not an image ({r.headers.get('Content-Type')})")
    im = Image.open(io.BytesIO(data)).convert("RGB")
    w = 320
    im = im.resize((w, int(im.size[1] * w / im.size[0])), Image.LANCZOS)
    im.save(os.path.join(OUT, f"{code}.jpg"), quality=80, optimize=True)

def main():
    posts = json.load(open(CFG, encoding="utf-8"))["posts"][:9]
    os.makedirs(OUT, exist_ok=True)
    ok, fail = [], []
    for p in posts:
        try:
            fetch(p["code"]); ok.append(p["code"])
        except Exception as e:
            fail.append(f"{p['code']}: {e}")
    keep = {f"{p['code']}.jpg" for p in posts}
    for f in os.listdir(OUT):
        if f.endswith(".jpg") and f not in keep:
            os.remove(os.path.join(OUT, f))
    print("ok", ok); print("fail", fail)
    if fail and not ok:
        sys.exit(1)

if __name__ == "__main__":
    main()
