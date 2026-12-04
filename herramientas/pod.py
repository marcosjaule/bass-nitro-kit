#!/usr/bin/env python3
"""Manda órdenes a la POD Express Bass por MIDI (usa ./midi para enviar).

Uso:  python3 pod.py parametro <bloque> <parametro> <valor>
      python3 pod.py parametro 0 601 -70      # gate · Threshold = −70 dB
      python3 pod.py parametro 2 1 0.42       # amp · Drive = 0,42

Cerrá POD Express Edit antes: si está abierta, su contador y el nuestro se pisan.
See docs/protocol.md.
"""
import struct, subprocess, sys, json
from pathlib import Path

AQUI = Path(__file__).resolve().parent
ESTADO = AQUI / ".contador.json"

def empaquetar(raw):
    out = []
    for g in range(0, len(raw), 7):
        d = raw[g:g + 7]; h = 0
        for i, b in enumerate(d):
            if b & 0x80: h |= 1 << (6 - i)
        out += [h] + [b & 0x7F for b in d]
    return out

def mensaje(cnt, tipo, raw):
    return [0xF0, 0x00, 0x01, 0x0C, 0x25, 0x07, 0x4D, 0x00, cnt & 0x7F, 0x00, 0x00, tipo] + empaquetar(raw) + [0xF7]

def contador():
    n = json.loads(ESTADO.read_text())["n"] if ESTADO.exists() else 0x10
    ESTADO.write_text(json.dumps({"n": (n + 2) & 0x7F}))
    return n

def enviar(m, escuchar="0.3"):
    txt = " ".join(f"{x:02X}" for x in m)
    return subprocess.run([str(AQUI / "midi"), "enviar", txt, escuchar], capture_output=True, text=True).stdout

def parametro(bloque, param, valor):
    n = contador()
    anuncio = mensaje(n, 0x07, bytes([0x0A, 0, 0, 0, 0x10, 0, 0] + [0] * 7))
    dato = mensaje(n + 1, 0x0F, struct.pack("<II", bloque, param) + struct.pack("<I", 4) + struct.pack("<f", valor) + bytes(5))
    enviar(anuncio, "0.05")
    print(enviar(dato, "1"))

if __name__ == "__main__":
    if len(sys.argv) == 5 and sys.argv[1] == "parametro":
        parametro(int(sys.argv[2]), int(sys.argv[3]), float(sys.argv[4]))
    else:
        print(__doc__)
