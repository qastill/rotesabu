"""Bangun peta.js: garis pantai pulau kajian sebagai path SVG.

Sumber: @geo-maps/earth-lands-1km 0.6.0 (npm), turunan OpenStreetMap, lisensi ODbL 1.0.
  npm pack @geo-maps/earth-lands-1km && tar xzf geo-maps-earth-lands-1km-0.6.0.tgz
  python3 tools/peta.py package/map.geo.json

Proyeksi equirectangular dengan faktor cos(lintang tengah); garis dihaluskan dengan kurva
Catmull-Rom agar tampak ilustratif. Resolusi 1 km: bentuk pulau kecil (Ndao, Raijua) hanya kasar.
"""
import json
import math
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LON0, LON1, LAT0, LAT1 = 121.40, 123.80, -9.98, -11.12  # barat, timur, utara, selatan
W = 1000
K = W / ((LON1 - LON0) * math.cos(math.radians((LAT0 + LAT1) / 2)))
COS = math.cos(math.radians((LAT0 + LAT1) / 2))
H = round((LAT0 - LAT1) * K)

NAMA = [  # (nama, lon, lat) untuk memberi id pada pulau utama
    ("rote", 123.1, -10.75), ("sabu", 121.85, -10.52), ("raijua", 121.58, -10.62),
    ("ndao", 122.66, -10.82), ("semau", 123.40, -10.22), ("timor", 124.5, -9.6)]


def xy(lon, lat):
    return (lon - LON0) * COS * K, (LAT0 - lat) * K


def smooth(pts):
    n = len(pts)
    if n < 5:
        pts = pts * 1  # tetap dihaluskan, cukup sebagai titik pulau kecil
    d = f"M{pts[0][0]:.1f},{pts[0][1]:.1f}"
    for i in range(n):
        p0, p1, p2, p3 = pts[i - 1], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f"C{c1[0]:.1f},{c1[1]:.1f} {c2[0]:.1f},{c2[1]:.1f} {p2[0]:.1f},{p2[1]:.1f}"
    return d + "Z"


def main(src):
    g = json.load(open(src))
    geoms = []

    def walk(o):
        t = o.get("type")
        if t == "GeometryCollection":
            for x in o["geometries"]:
                walk(x)
        elif t == "FeatureCollection":
            for x in o["features"]:
                walk(x["geometry"])
        elif t in ("Polygon", "MultiPolygon"):
            geoms.append(o)
    walk(g)
    land = []
    for geom in geoms:
        for p in ([geom["coordinates"]] if geom["type"] == "Polygon" else geom["coordinates"]):
            ring = p[0]
            xs, ys = [c[0] for c in ring], [c[1] for c in ring]
            if max(xs) < LON0 - .2 or min(xs) > LON1 + .2 or max(ys) < LAT1 - .2 or min(ys) > LAT0 + .2:
                continue
            if len(ring) > 5000:  # benua Australia, tidak tampak di bingkai
                continue
            pts = [xy(*c) for c in ring[:-1]]
            cx, cy = sum(xs) / len(xs), sum(ys) / len(ys)
            nm = next((n for n, lo, la in NAMA if min(xs) <= lo <= max(xs) and min(ys) <= la <= max(ys)), "")
            if nm == "timor":  # potong agar path tidak terlalu panjang: titik di luar bingkai dipepetkan
                pts = [(min(max(x, -40), W + 40), min(max(y, -40), H + 40)) for x, y in pts]
            land.append({"id": nm, "d": smooth(pts), "c": [round(xy(cx, cy)[0], 1), round(xy(cx, cy)[1], 1)]})
    land.sort(key=lambda o: o["id"] == "")
    out = {"w": W, "h": H, "lon0": LON0, "lat0": LAT0, "k": round(K, 4), "cos": round(COS, 6), "land": land,
           "src": "OpenStreetMap via @geo-maps/earth-lands-1km (ODbL 1.0)"}
    (ROOT / "peta.js").write_text("window.PETA=" + json.dumps(out, separators=(",", ":")) + ";\n", encoding="utf-8")
    print(W, H, len(land), [o["id"] for o in land])


if __name__ == "__main__":
    main(sys.argv[1])
