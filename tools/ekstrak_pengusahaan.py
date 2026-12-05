"""Ekstrak "PivotTable - Pengusahaan.xlsx" (PLN, Jan–Okt 2026) ke data.js kunci `pengusahaan`.

Lembar Sheet2 adalah pivot: baris = sistem > pembangkit > unit, kolom = 9 ukuran × 10 bulan
(urutan bulan di lembar alfabetis: April, September, ...). Nama pembangkit kadang ditulis dua kali
(dengan/ tanpa spasi di belakang) untuk bulan yang berbeda, jadi unit digabung berdasarkan nama yang
dirapikan.

Ukuran per unit per bulan:
  bpp    Rp/kWh, biaya BBM (+pelumas) per kWh = SFC × (harga dasar + ongkos angkut)
  dt     daya terpasang kW, dmn daya mampu netto kW, dmp daya mampu pasok kW
  sfc    L/kWh (bruto)
  harga  harga dasar biodiesel Rp/L, angkut ongkos angkut HSD Rp/L
  bbm    pemakaian BBM L (di data ini = SFC × produksi, bukan hasil meter)
  prod   produksi bruto kWh

Angka sistem/pembangkit di pivot adalah "Sum of", sehingga BPP, SFC dan harga di tingkat itu tidak
bermakna; semuanya dihitung ulang dari tingkat unit di analisis.js.

Jalankan dari root repo:  python3 tools/ekstrak_pengusahaan.py
"""
import json
import re
from pathlib import Path

import openpyxl

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "data" / "Pengusahaan-Jan-Okt-2026.xlsx"
DATAJS = ROOT / "data.js"

BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober"]
UKUR = ["bpp", "dt", "dmn", "dmp", "sfc", "harga", "angkut", "bbm", "prod"]
SYS = {"SISTEM ISOLATED PULAU RAIJUA": "raijua", "SISTEM ISOLATED PULAU ROTE": "rote", "SISTEM ISOLATED PULAU SABU": "sabu"}


def rapi(s):
    return re.sub(r"\s+", " ", str(s)).strip().upper()


def r1(v, d=3):
    if v is None:
        return None
    v = round(float(v), d)
    return int(v) if v == int(v) else v


def jenis(nama):
    n = rapi(nama)
    if n.startswith("PLTS"):
        return "pv"
    if " SW " in f" {n} " or "(PT" in n:
        return "sewa"
    return "pln"


def pemilik(nama):
    m = re.search(r"\(PT\.? ([^)]+)\)", nama, re.I)
    return m.group(1).title() if m else "PLN"


def main():
    ws = openpyxl.load_workbook(SRC, data_only=True)["Sheet2"]
    # peta kolom: ukuran -> {bulan -> kolom}
    col = {}
    for c in range(2, ws.max_column + 1):
        head = ws.cell(4, c).value
        if head:
            cur = head
        b = ws.cell(5, c).value
        if b in BULAN:
            k = UKUR[[i for i, h in enumerate(
                ["BIAYA OPERASI", "DAYA TERPASANG", "DAYA MAMPU NETTO", "DAYA MAMPU PASOK", "SFC", "HARGA DASAR",
                 "ONGKOS ANGKUT", "TOTAL PEMKN BBM", "PROD_BRUTO"]) if h in cur][0]]
            col.setdefault(k, {})[b] = c
    assert all(len(col[k]) == 10 for k in UKUR), {k: len(v) for k, v in col.items()}

    out = {k: {"units": []} for k in SYS.values()}
    idx = {}
    sysk = plant = None
    for r in range(6, ws.max_row + 1):
        name = ws.cell(r, 1).value
        if name is None:
            continue
        n = rapi(name)
        if n in SYS:
            sysk = SYS[n]
            continue
        if "#" not in n:
            plant = n
            continue
        key = (sysk, n)
        if key not in idx:
            u = {"n": str(name).strip(), "plant": plant.title().replace("'A", "'a"), "g": jenis(name),
                 "own": pemilik(name), **{k: [None] * 10 for k in UKUR}}
            idx[key] = u
            out[sysk]["units"].append(u)
        u = idx[key]
        for k in UKUR:
            for i, b in enumerate(BULAN):
                v = ws.cell(r, col[k][b]).value
                if v is not None:
                    assert u[k][i] is None or abs(u[k][i] - v) < 1e-6, (key, k, b)
                    u[k][i] = r1(v, 4 if k == "sfc" else 1)

    # periksa: jumlah produksi unit = baris sistem
    for title, k in SYS.items():
        r = next(r for r in range(6, ws.max_row + 1) if rapi(ws.cell(r, 1).value or "") == title)
        for i, b in enumerate(BULAN):
            tot = sum(u["prod"][i] or 0 for u in out[k]["units"])
            ref = ws.cell(r, col["prod"][b]).value or 0
            assert abs(tot - ref) < 1, (k, b, tot, ref)

    js = DATAJS.read_text(encoding="utf-8")
    data = json.loads(re.match(r"window\.DATA=(.*?);?\s*$", js, re.S).group(1))
    data["pengusahaan"] = {"bulan": BULAN, "src": "PivotTable Pengusahaan Jan–Okt 2026 (PLN)", **out}
    DATAJS.write_text("window.DATA=" + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
    for k, v in out.items():
        print(k, len(v["units"]), "unit")


if __name__ == "__main__":
    main()
