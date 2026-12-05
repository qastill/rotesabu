"""Ekstrak "PENJUALAN DAN PENAMBAHAN PELANGGAN 2025 2026" (PLN ULP Rote Ndao & Sabu Raijua) ke data.js kunci `penjualan`.

Lembar: PENJUALAN 2025/2026 (GWh terjual per bulan), PELANGGAN 2025/2026 (tambahan dan total pelanggan).
2025 lengkap 12 bulan, 2026 Januari–Oktober. Wilayah ULP: Rote Ndao = sistem Rote + Ndao; Sabu Raijua = Sabu + Raijua.
Jalankan dari root repo:  python3 tools/ekstrak_penjualan.py
"""
import json
import re
from pathlib import Path

import openpyxl

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "data" / "Penjualan-Pelanggan-2025-2026.xlsx"
DATAJS = ROOT / "data.js"


def key(nama):
    return "rote" if "ROTE" in str(nama).upper() else "sabu" if "SABU" in str(nama).upper() else None


def blocks(ws):
    """Kembalikan {judul_blok: {ulp: [nilai bulan...]}} untuk setiap tabel di lembar."""
    out, title = {}, None
    for row in ws.iter_rows(values_only=True):
        a = row[0]
        if a and str(a).isupper() and row[1] is None and "REALISASI" not in str(a):
            title = str(a).strip()
        k = key(a) if row[1] else None
        if k and title:
            vals = [v for v in row[2:14]]
            while vals and vals[-1] is None:
                vals.pop()
            out.setdefault(title, {})[k] = [round(float(v), 3) for v in vals]
    return out


def main():
    wb = openpyxl.load_workbook(SRC, data_only=True)
    res = {"src": "PLN ULP Rote Ndao & Sabu Raijua: penjualan dan pelanggan 2025–Okt 2026", "rote": {}, "sabu": {}}
    for th in ("2025", "2026"):
        jual = blocks(wb[f"PENJUALAN {th}"])["PENJUALAN"]
        plg = blocks(wb[f"PELANGGAN {th}"])
        for k in ("rote", "sabu"):
            res[k][f"jual{th[2:]}"] = jual[k]  # GWh
            res[k][f"add{th[2:]}"] = [int(v) for v in plg["PENAMBAHAN JUMLAH PELANGGAN"][k]]
            res[k][f"plg{th[2:]}"] = [int(v) for v in plg["TOTAL JUMLAH PELANGGAN"][k]]
    for k in ("rote", "sabu"):  # cek: total bulan ini = total bulan lalu + tambahan
        r = res[k]
        seq, add = r["plg25"] + r["plg26"], r["add25"] + r["add26"]
        bad = [i for i in range(1, len(seq)) if seq[i] - seq[i - 1] != add[i]]
        print(k, "jual", sum(r["jual25"]), sum(r["jual26"]), "pelanggan", seq[-1], "selisih kumulatif di bulan ke", bad)
    js = DATAJS.read_text(encoding="utf-8")
    data = json.loads(re.match(r"window\.DATA=(.*?);?\s*$", js, re.S).group(1))
    data["penjualan"] = res
    DATAJS.write_text("window.DATA=" + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")


if __name__ == "__main__":
    main()
