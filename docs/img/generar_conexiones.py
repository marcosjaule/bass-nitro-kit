#!/usr/bin/env python3
"""Genera el diagrama de conexiones en perspectiva isométrica (conexiones.svg / connections.svg).

La POD Express Bass hace de "cerebro" (procesa el sonido) y se maneja por USB MIDI desde
A) una computadora con el controlador web, o B) un controlador de piso físico (ESP32-S3 / Raspberry Pi).
"""
import math
from pathlib import Path

C30, S30 = math.cos(math.radians(30)), math.sin(math.radians(30))
OX, OY = 560, 300  # origen en la hoja


def iso(x, y, z=0):
    return (OX + (x - y) * C30, OY + (x + y) * S30 - z)


def pts(*ps):
    return " ".join(f"{a:.1f},{b:.1f}" for a, b in ps)


def caja(x, y, z, w, d, h, arriba, izq, der, borde="#0b0b0b", extra=""):
    """Prisma: cara de arriba, cara izquierda (frente y) y derecha (frente x)."""
    p = lambda a, b, c: iso(a, b, c)
    top = [p(x, y, z + h), p(x + w, y, z + h), p(x + w, y + d, z + h), p(x, y + d, z + h)]
    left = [p(x, y + d, z), p(x + w, y + d, z), p(x + w, y + d, z + h), p(x, y + d, z + h)]
    right = [p(x + w, y, z), p(x + w, y + d, z), p(x + w, y + d, z + h), p(x + w, y, z + h)]
    return (f'<polygon points="{pts(*left)}" fill="{izq}" stroke="{borde}" stroke-width="1"/>'
            f'<polygon points="{pts(*right)}" fill="{der}" stroke="{borde}" stroke-width="1"/>'
            f'<polygon points="{pts(*top)}" fill="{arriba}" stroke="{borde}" stroke-width="1" {extra}/>')


def elipse(x, y, z, r, fill, stroke="#000", sw=1):
    cx, cy = iso(x, y, z)
    return f'<ellipse cx="{cx:.1f}" cy="{cy:.1f}" rx="{r * 1.22:.1f}" ry="{r * 0.7:.1f}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>'


def perilla(x, y, z, r=6, color="#1a1a1a"):
    sx, sy = iso(x, y, z)
    tx, ty = iso(x, y, z + 5)
    return (elipse(x, y, z, r, color) +
            f'<rect x="{sx - r * 1.22:.1f}" y="{ty:.1f}" width="{r * 2.44:.1f}" height="{sy - ty:.1f}" fill="{color}"/>' +
            elipse(x, y, z + 5, r, "#3a3a3a", "#000") +
            f'<line x1="{tx:.1f}" y1="{ty:.1f}" x2="{tx + r * .6:.1f}" y2="{ty - r * .35:.1f}" stroke="#F0D27A" stroke-width="1.6"/>')


def pisada(x, y, z, r=7, aro=None):
    s = ""
    if aro:
        s += elipse(x, y, z + 0.5, r + 3, "none", aro, 2.2)
    return s + elipse(x, y, z, r, "#9a9a9a", "#333") + elipse(x, y, z + 2, r * .65, "#dcdcdc", "#555")


def texto(x, y, s, tam=14, peso=600, color="#1a1a1a", anc="middle"):
    return f'<text x="{x:.1f}" y="{y:.1f}" font-size="{tam}" font-weight="{peso}" fill="{color}" text-anchor="{anc}">{s}</text>'


def cable(a, b, color, ancho=4, guiones=None, curva=60):
    (x1, y1), (x2, y2) = a, b
    d = f"M{x1:.1f} {y1:.1f} C{x1:.1f} {y1 + curva:.1f} {x2:.1f} {y2 + curva:.1f} {x2:.1f} {y2:.1f}"
    dash = f' stroke-dasharray="{guiones}"' if guiones else ""
    return (f'<path d="{d}" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="{ancho + 3}" stroke-linecap="round"/>'
            f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{ancho}" stroke-linecap="round"{dash}/>')


def etiqueta(x, y, titulo, sub, color="#1a1a1a"):
    return texto(x, y, titulo, 15, 800, color) + (texto(x, y + 18, sub, 12, 500, "#555") if sub else "")


TXT = {
    "es": dict(
        titulo="Bajo Control · cómo se conecta", sub="La POD Express Bass es el cerebro: procesa el sonido. Se maneja por USB MIDI desde la computadora o desde un controlador de piso o de escritorio.",
        pod="POD Express Bass", pod_sub="el sonido sale de acá",
        bajo="Bajo", bajo_sub="entrada IN",
        amp="Amplificador o auriculares", amp_sub="salida OUT / PHONES",
        compu="A · Computadora", compu_sub="Chrome + controlador web (Web MIDI)",
        ctrl="B · Controlador de piso o escritorio", ctrl_sub="ESP32-S3 (USB host) o Raspberry Pi",
        fuente="Fuente 9 V", fuente_ctrl="Fuente 5 V",
        o="o",
        l_audio="Audio (cable de instrumento)", l_usb="USB-C · MIDI (órdenes SysEx)", l_pwr="Alimentación",
        usb_a="USB-C", usb_b="USB-C · host",
        nota="Con la opción B no hace falta computadora: el controlador hace de \"app\" y manda las mismas órdenes del protocolo.",
    ),
    "en": dict(
        titulo="Bajo Control · how it connects", sub="The POD Express Bass is the brain: it processes the sound. It is driven over USB MIDI from a computer or from a floor or desktop controller.",
        pod="POD Express Bass", pod_sub="the sound comes out here",
        bajo="Bass", bajo_sub="IN jack",
        amp="Amplifier or headphones", amp_sub="OUT / PHONES",
        compu="A · Computer", compu_sub="Chrome + web controller (Web MIDI)",
        ctrl="B · Floor or desktop controller", ctrl_sub="ESP32-S3 (USB host) or Raspberry Pi",
        fuente="9 V supply", fuente_ctrl="5 V supply",
        o="or",
        l_audio="Audio (instrument cable)", l_usb="USB-C · MIDI (SysEx commands)", l_pwr="Power",
        usb_a="USB-C", usb_b="USB-C · host",
        nota="With option B no computer is needed: the controller acts as the \"app\" and sends the same protocol commands.",
    ),
}

ORO, ORO2 = "#D4AF37", "#F0D27A"
GRIS_AUDIO = "#5b6470"
VERDE = "#2ea043"


def g(sx, sy, contenido):
    return f'<g transform="translate({sx},{sy})">{contenido}</g>'


def loc(sx, sy, x, y, z=0):
    """Punto local (iso con origen en 0,0) llevado a la hoja."""
    a, b = iso(x, y, z)
    return (sx + a - OX, sy + b - OY)


def ficha(x, y, color="#3a3a3a"):
    return f'<rect x="{x - 18:.1f}" y="{y - 12:.1f}" width="36" height="24" rx="4" fill="{color}" stroke="#111"/>'


def generar(idioma):
    t = TXT[idioma]
    s, cables = [], []
    L = lambda sx, sy, body: g(sx - OX, sy - OY, body)

    # ---------- POD (centro)
    PX, PY = 560, 400
    pod = caja(-75, -45, 0, 150, 90, 20, "#2a2c30", "#17181b", "#202226")
    for k, xx in enumerate([-45, -15, 15, 45]):
        pod += perilla(xx, -22, 20)
    for xx in [-45, -15, 15]:
        pod += perilla(xx, 4, 20, 5)
    pod += pisada(35, 28, 20, 8, ORO)
    s.append(L(PX, PY, pod))
    s.append(etiqueta(PX - 30, PY + 105, t["pod"], t["pod_sub"]))
    p_in = loc(PX, PY, -75, 25, 10)
    p_out = loc(PX, PY, -75, -25, 10)
    p_usb = loc(PX, PY, 75, -20, 10)
    p_pwr = loc(PX, PY, 40, 45, 6)

    # ---------- Bajo (izquierda abajo)
    BX, BY = 150, 520
    s.append(f'<rect x="{BX - 26}" y="{BY - 15}" width="52" height="30" rx="7" fill="#6b4a2b" stroke="#2b1d10"/>')
    s.append(f'<rect x="{BX + 26}" y="{BY - 4}" width="16" height="8" fill="#aaa"/>')
    s.append(etiqueta(BX, BY + 40, t["bajo"], t["bajo_sub"]))
    cables.append(cable((BX + 42, BY), p_in, GRIS_AUDIO, 4, curva=50))

    # ---------- Amplificador (izquierda arriba)
    AX, AY = 190, 300
    amp = caja(-35, -30, 0, 70, 60, 80, "#26282c", "#141518", "#1c1d20")
    amp += f'<polygon points="{pts(iso(-31, 30, 72), iso(31, 30, 72), iso(31, 30, 8), iso(-31, 30, 8))}" fill="url(#rejilla)" stroke="#000"/>'
    s.append(L(AX, AY, amp))
    s.append(etiqueta(AX, AY + 75, t["amp"], t["amp_sub"]))
    cables.append(cable(p_out, loc(AX, AY, 35, -5, 30), GRIS_AUDIO, 4, curva=40))

    # ---------- Fuente de la POD
    FX, FY = 640, 560
    s.append(ficha(FX, FY)); s.append(texto(FX, FY + 30, t["fuente"], 11, 600, "#555"))
    cables.append(cable(p_pwr, (FX, FY - 12), "#888", 2.5, "6 5", curva=30))

    # ---------- A: computadora (derecha arriba)
    CX, CY = 960, 260
    comp = caja(-75, -50, 0, 150, 100, 8, "#c9ccd1", "#9ea3a9", "#b3b7bd")
    comp += f'<polygon points="{pts(iso(-75, -50, 8), iso(75, -50, 8), iso(75, -50, 105), iso(-75, -50, 105))}" fill="#1b1d21" stroke="#0b0b0b"/>'
    comp += f'<polygon points="{pts(iso(-67, -50, 15), iso(67, -50, 15), iso(67, -50, 97), iso(-67, -50, 97))}" fill="#2a2d33"/>'
    for k, col in enumerate(["#f2d21c", "#f2d21c", "#ff3b3b", "#ff4fa3"]):
        a, b = iso(-55 + k * 14, -50, 80)
        comp += f'<circle cx="{a:.1f}" cy="{b:.1f}" r="5" fill="{col}"/>'
    for k in range(5):
        a, b = iso(-50 + k * 24, -50, 38)
        comp += f'<circle cx="{a:.1f}" cy="{b:.1f}" r="6" fill="#111" stroke="{ORO}" stroke-width="1.5"/>'
    s.append(L(CX, CY, comp))
    s.append(etiqueta(CX, CY + 90, t["compu"], t["compu_sub"]))
    cables.append(cable(p_usb, loc(CX, CY, -75, 20, 4), ORO, 4, curva=-40))
    s.append(texto(770, 270, t["usb_a"], 12, 700, "#8A6D14"))

    # ---------- B: controlador de piso (derecha abajo)
    KX, KY = 930, 560
    ctl = caja(-130, -55, 0, 260, 110, 24, "#2a2c30", "#17181b", "#202226")
    ctl += f'<polygon points="{pts(iso(-100, -45, 24.5), iso(10, -45, 24.5), iso(10, -8, 24.5), iso(-100, -8, 24.5))}" fill="#0b0d10" stroke="{ORO}" stroke-width="1"/>'
    for k in range(4):
        ctl += perilla(45 + (k % 2) * 34, -38 + (k // 2) * 28, 24, 6)
    for k in range(5):
        ctl += pisada(-105 + k * 52, 32, 24, 8, [VERDE, None, None, None, ORO][k])
    ctl += f'<polygon points="{pts(iso(130, -30, 5), iso(130, 20, 5), iso(130, 20, 18), iso(130, -30, 18))}" fill="#1f6f43" stroke="#0b3d23"/>'
    s.append(L(KX, KY, ctl))
    s.append(etiqueta(KX - 20, KY + 120, t["ctrl"], t["ctrl_sub"]))
    cables.append(cable(p_usb, loc(KX, KY, -130, -40, 12), ORO, 4, curva=70))
    s.append(texto(690, 470, t["usb_b"], 12, 700, "#8A6D14"))
    FX2, FY2 = 1130, 660
    s.append(ficha(FX2, FY2)); s.append(texto(FX2, FY2 + 30, t["fuente_ctrl"], 11, 600, "#555"))
    cables.append(cable(loc(KX, KY, 130, 30, 8), (FX2, FY2 - 12), "#888", 2.5, "6 5", curva=20))

    # "o" entre las dos opciones
    s.append(f'<circle cx="1000" cy="420" r="20" fill="#fff" stroke="{ORO}" stroke-width="2"/>')
    s.append(texto(1000, 426, t["o"], 17, 800, "#8A6D14"))

    cab = (texto(40, 50, t["titulo"], 26, 800, "#111", "start") +
           texto(40, 76, t["sub"], 14, 500, "#555", "start"))
    ley = []
    ly = 750
    for k, (col, lab, dash) in enumerate([(GRIS_AUDIO, t["l_audio"], None), (ORO, t["l_usb"], None), ("#888", t["l_pwr"], "6 5")]):
        x = 40 + k * 300
        d = f' stroke-dasharray="{dash}"' if dash else ""
        ley.append(f'<line x1="{x}" y1="{ly}" x2="{x + 40}" y2="{ly}" stroke="{col}" stroke-width="4" stroke-linecap="round"{d}/>')
        ley.append(texto(x + 50, ly + 5, lab, 13, 600, "#333", "start"))
    nota = texto(40, 784, t["nota"], 13, 500, "#555", "start")

    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 810" width="1200" height="810" font-family="Helvetica Neue, Helvetica, Arial, sans-serif">
  <defs>
    <pattern id="rejilla" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#141414"/><circle cx="2.5" cy="2.5" r="1" fill="#2e2e2e"/></pattern>
  </defs>
  <rect width="1200" height="810" fill="#f4f3f0"/>
  {cab}
  {"".join(cables)}
  {"".join(s)}
  <line x1="40" y1="722" x2="1160" y2="722" stroke="#ddd"/>
  {"".join(ley)}
  {nota}
</svg>
'''


if __name__ == "__main__":
    aqui = Path(__file__).resolve().parent
    (aqui / "conexiones.svg").write_text(generar("es"), encoding="utf-8")
    (aqui / "connections.svg").write_text(generar("en"), encoding="utf-8")
    print("listo: conexiones.svg y connections.svg")
