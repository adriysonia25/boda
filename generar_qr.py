"""Genera QR localmente desde un CSV privado con columnas grupo,enlace."""
import csv, pathlib, sys, qrcode
out=pathlib.Path('qr_privados');out.mkdir(exist_ok=True)
with open(sys.argv[1],encoding='utf-8-sig',newline='') as f:
    seen=set()
    for row in csv.DictReader(f):
        url=row['enlace'].strip()
        if not url or url in seen: continue
        seen.add(url)
        qrcode.make(url).save(out / f'invitacion-{len(seen):03}.png')
        print(f'invitacion-{len(seen):03}.png: {row["grupo"]}')
