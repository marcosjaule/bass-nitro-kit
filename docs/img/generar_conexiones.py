#!/usr/bin/env python3
"""Genera el diagrama de conexiones (conexiones.svg / connections.svg), estilo dibujo de líneas.

La pedalera procesa el sonido y Bass Nitro Kit la maneja por USB MIDI desde
A) una computadora con el controlador web, o B) un controlador de piso o de escritorio propio.
Los conectores del panel siguen el manual público de la POD Express (paneles trasero e izquierdo);
el dibujo es propio.
"""
import math
from pathlib import Path

TINTA = "#1d1d1f"
AUDIO, USB, PWR, EXP = "#d62828", "#1f9d55", "#f08a24", "#8e44ad"
ORO = "#B8901E"

TXT = {
    "es": dict(
        titulo="Bass Nitro Kit · conexiones",
        sub="La pedalera procesa el sonido. Bass Nitro Kit sólo le manda órdenes por USB MIDI.",
        pod="POD Express Bass · panel trasero",
        bajo="Bajo", amp="Amplificador de bajo, parlante activo o consola",
        amp_sub="OUT L/MONO (o L + R en estéreo)",
        phones="Auriculares", phones_sub="PHONES, costado izquierdo",
        compu="A · Computadora", compu_sub="Bass Nitro Kit en Chrome (Web MIDI)",
        ctrl="B · Controlador de piso o escritorio", ctrl_sub="ESP32-S3 (USB host) o Raspberry Pi",
        o="o",
        fuente="Fuente 9 V", fuente_sub="o 3 pilas AA",
        exp="Pedal de expresión o pisadas", exp_sub="opcional · VOLUME | FS 3/4",
        l_audio="Audio", l_usb="USB · MIDI", l_pwr="Alimentación", l_exp="Expresión / pisadas",
        nota1="El USB de la pedalera es sólo de datos: no la alimenta. Conectala directo, sin hub USB.",
        nota2="Con la opción B no hace falta computadora: el controlador manda las mismas órdenes del protocolo.",
        nota3="Con la opción A el USB también es placa de sonido: la música de la compu sale por la pedalera.",
    ),
    "en": dict(
        titulo="Bass Nitro Kit · connections",
        sub="The pedal processes the sound. Bass Nitro Kit only sends it commands over USB MIDI.",
        pod="POD Express Bass · rear panel",
        bajo="Bass", amp="Bass amp, powered speaker or mixer",
        amp_sub="OUT L/MONO (or L + R for stereo)",
        phones="Headphones", phones_sub="PHONES, left side",
        compu="A · Computer", compu_sub="Bass Nitro Kit in Chrome (Web MIDI)",
        ctrl="B · Floor or desktop controller", ctrl_sub="ESP32-S3 (USB host) or Raspberry Pi",
        o="or",
        fuente="9 V supply", fuente_sub="or 3 AA batteries",
        exp="Expression pedal or footswitches", exp_sub="optional · VOLUME | FS 3/4",
        l_audio="Audio", l_usb="USB · MIDI", l_pwr="Power", l_exp="Expression / footswitches",
        nota1="The pedal's USB port is data only: it does not power it. Connect it directly, no USB hub.",
        nota2="With option B no computer is needed: the controller sends the same protocol commands.",
        nota3="With option A, USB is also an audio interface: music from the computer plays through the pedal.",
    ),
}


def T(x, y, s, tam=13, peso=500, color=TINTA, anc="middle"):
    return f'<text x="{x}" y="{y}" font-size="{tam}" font-weight="{peso}" fill="{color}" text-anchor="{anc}">{s}</text>'


def linea(pts, color, ancho=3, guiones=None):
    d = " ".join(f"{x},{y}" for x, y in pts)
    g = f' stroke-dasharray="{guiones}"' if guiones else ""
    return f'<polyline points="{d}" fill="none" stroke="{color}" stroke-width="{ancho}" stroke-linejoin="round" stroke-linecap="round"{g}/>'


def flecha(x, y, color, dirc="up"):
    p = {"up": f"{x},{y} {x-6},{y+10} {x+6},{y+10}", "down": f"{x},{y} {x-6},{y-10} {x+6},{y-10}",
         "right": f"{x},{y} {x-10},{y-6} {x-10},{y+6}", "left": f"{x},{y} {x+10},{y-6} {x+10},{y+6}"}[dirc]
    return f'<polygon points="{p}" fill="{color}"/>'


def hexa(cx, cy, r):
    return " ".join(f"{cx + r*math.cos(math.radians(60*i+30)):.1f},{cy + r*math.sin(math.radians(60*i+30)):.1f}" for i in range(6))


def jack(x, y, r=13):
    return (f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff" stroke="{TINTA}" stroke-width="2.2"/>'
            f'<circle cx="{x}" cy="{y}" r="{r*.45:.1f}" fill="{TINTA}"/>')


def pedalera(t):
    s = []
    x0, y0, w, h = 380, 470, 440, 130
    for cx, ancho in [(450, 46), (600, 58), (750, 46)]:
        s.append(f'<rect x="{cx-ancho/2}" y="{y0-34}" width="{ancho}" height="40" rx="7" fill="#fff" stroke="{TINTA}" stroke-width="2"/>')
        for k in range(1, 5):
            xx = cx - ancho / 2 + k * ancho / 5
            s.append(f'<line x1="{xx}" y1="{y0-30}" x2="{xx}" y2="{y0+2}" stroke="{TINTA}" stroke-width="1"/>')
    s.append(f'<rect x="{x0}" y="{y0}" width="{w}" height="{h}" rx="14" fill="#fff" stroke="{TINTA}" stroke-width="2.5"/>')
    s.append(f'<line x1="{x0+8}" y1="{y0+18}" x2="{x0+w-8}" y2="{y0+18}" stroke="{TINTA}" stroke-width="1"/>')
    for fx in (x0 + 30, x0 + w - 30):
        s.append(f'<rect x="{fx-16}" y="{y0+h}" width="32" height="8" rx="3" fill="{TINTA}"/>')
    jy = 555
    s.append(T(440, 515, "IN", 12, 700))
    s.append(T(555, 506, "OUT", 12, 700))
    s.append(f'<line x1="505" y1="513" x2="605" y2="513" stroke="{TINTA}" stroke-width="1.2"/>')
    s.append(T(520, 530, "L/MONO", 9, 600)); s.append(T(590, 530, "RIGHT", 9, 600))
    s.append(T(665, 515, "VOLUME", 11, 700)); s.append(T(665, 530, "FS 3/4", 9, 600))
    for x in (440, 520, 590, 665):
        s.append(jack(x, jy))
    s.append(f'<rect x="752" y="500" width="34" height="11" rx="5.5" fill="#fff" stroke="{TINTA}" stroke-width="2"/>')
    s.append(T(769, 494, "USB", 9, 700))
    s.append(T(769, 532, "DC IN", 9, 700))
    s.append(f'<rect x="755" y="538" width="28" height="30" rx="3" fill="#fff" stroke="{TINTA}" stroke-width="2"/>')
    s.append(f'<circle cx="769" cy="553" r="6" fill="{TINTA}"/>')
    s.append(T(515, 634, t["pod"], 14, 800))
    return "".join(s)


def bajo():
    cuerdas = "".join(f'<line x1="{x}" y1="184" x2="{x}" y2="598"/>' for x in (136, 139.5, 142.5, 146))
    clavijas = "".join(f'<circle cx="{x}" cy="{y}" r="3"/>' for x, y in [(124, 158), (124, 172), (154, 158), (154, 172)])
    perillas = "".join(f'<circle cx="{x}" cy="{y}" r="5"/>' for x, y in [(176, 560), (178, 582), (170, 602)])
    return f'''<g fill="#fff" stroke="{TINTA}" stroke-width="2.2" stroke-linejoin="round">
  <rect x="128" y="150" width="22" height="34" rx="4"/>
  <rect x="133" y="182" width="12" height="250"/>
  <path d="M120 430 C 95 425 90 470 104 500 C 80 520 78 600 120 618 C 140 626 160 624 172 612 C 196 588 192 525 170 505 C 184 478 182 440 164 432 C 158 448 152 452 139 452 C 128 452 124 446 120 430 Z"/>
  <rect x="124" y="500" width="30" height="12" rx="2"/>
  <rect x="124" y="540" width="30" height="12" rx="2"/>
  <rect x="134" y="580" width="12" height="18" rx="2"/>
</g>
<g stroke="{TINTA}" stroke-width="1">{cuerdas}</g>
<g fill="{TINTA}">{clavijas}</g>
<g fill="#fff" stroke="{TINTA}" stroke-width="1.8">{perillas}</g>'''


def amplificador():
    x, y, w, h = 300, 140, 200, 160
    s = [f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="10" fill="#fff" stroke="{TINTA}" stroke-width="2.5"/>',
         f'<rect x="{x+12}" y="{y+12}" width="{w-24}" height="26" rx="3" fill="#fff" stroke="{TINTA}" stroke-width="1.5"/>',
         f'<rect x="{x+12}" y="{y+46}" width="{w-24}" height="{h-58}" rx="4" fill="url(#rejilla)" stroke="{TINTA}" stroke-width="1.5"/>',
         f'<circle cx="{x+w/2}" cy="{y+46+(h-58)/2}" r="38" fill="#fff" stroke="{TINTA}" stroke-width="1.2" stroke-dasharray="3 3"/>',
         f'<rect x="{x+70}" y="{y-12}" width="60" height="12" rx="6" fill="#fff" stroke="{TINTA}" stroke-width="2"/>']
    for k in range(6):
        s.append(f'<circle cx="{x+30+k*28}" cy="{y+25}" r="6" fill="#fff" stroke="{TINTA}" stroke-width="1.5"/>')
    return "".join(s)


def auriculares():
    return f'''<path d="M220 395 C 220 330 300 330 300 395" fill="none" stroke="{TINTA}" stroke-width="3" stroke-linecap="round"/>
<g fill="#fff" stroke="{TINTA}" stroke-width="2.2"><rect x="208" y="388" width="22" height="40" rx="9"/><rect x="290" y="388" width="22" height="40" rx="9"/></g>'''


def computadora():
    x, y = 860, 120
    s = [f'<rect x="{x}" y="{y}" width="230" height="145" rx="8" fill="#fff" stroke="{TINTA}" stroke-width="2.5"/>',
         f'<rect x="{x+10}" y="{y+10}" width="210" height="125" rx="3" fill="#1f2125"/>',
         f'<path d="M{x-25} {y+150} L{x+255} {y+150} L{x+240} {y+168} L{x-10} {y+168} Z" fill="#fff" stroke="{TINTA}" stroke-width="2.5" stroke-linejoin="round"/>',
         T(x + 22, y + 30, "BASS NITRO KIT", 9, 800, "#E0A82E", "start")]
    for k, c in enumerate(["#f2d21c", "#f2d21c", "#ff3b3b", "#ff4fa3"]):
        s.append(f'<polygon points="{hexa(x+30+(k%2)*20+(k//2)*10, y+52+(k//2)*17, 9)}" fill="{c}"/>')
    s.append(f'<rect x="{x+85}" y="{y+40}" width="122" height="52" rx="3" fill="#0b0c0e" stroke="#444"/>')
    s.append(f'<path d="M{x+90} {y+80} C {x+120} {y+80} {x+130} {y+55} {x+150} {y+62} S {x+190} {y+70} {x+202} {y+66}" fill="none" stroke="#ff3b3b" stroke-width="2"/>')
    for k in range(6):
        s.append(f'<circle cx="{x+30+k*33}" cy="{y+113}" r="9" fill="#111" stroke="#E0A82E" stroke-width="2"/>')
    return "".join(s)


def controlador():
    x, y, w, h = 880, 400, 290, 150
    s = [f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="12" fill="#fff" stroke="{TINTA}" stroke-width="2.5"/>',
         f'<rect x="{x+16}" y="{y+16}" width="120" height="58" rx="4" fill="#1f2125"/>',
         T(x + 26, y + 34, "BASS NITRO KIT", 8, 800, "#E0A82E", "start"),
         f'<path d="M{x+24} {y+62} C {x+50} {y+62} {x+60} {y+44} {x+80} {y+50} S {x+115} {y+56} {x+128} {y+52}" fill="none" stroke="#ff3b3b" stroke-width="2"/>']
    for k in range(4):
        cx, cy = x + 175 + (k % 2) * 50, y + 30 + (k // 2) * 36
        s.append(f'<circle cx="{cx}" cy="{cy}" r="15" fill="none" stroke="#E0A82E" stroke-width="2" stroke-dasharray="2 3"/>')
        s.append(f'<circle cx="{cx}" cy="{cy}" r="10" fill="#fff" stroke="{TINTA}" stroke-width="2"/>')
        s.append(f'<line x1="{cx}" y1="{cy}" x2="{cx}" y2="{cy-9}" stroke="{TINTA}" stroke-width="2"/>')
    for k in range(5):
        cx = x + 34 + k * 55
        aro = ["#1f9d55", None, None, None, "#E0A82E"][k]
        if aro:
            s.append(f'<circle cx="{cx}" cy="{y+118}" r="18" fill="none" stroke="{aro}" stroke-width="3"/>')
        s.append(f'<circle cx="{cx}" cy="{y+118}" r="13" fill="#fff" stroke="{TINTA}" stroke-width="2.2"/>')
        s.append(f'<circle cx="{cx}" cy="{y+118}" r="6" fill="#fff" stroke="{TINTA}" stroke-width="1.5"/>')
    s.append(f'<rect x="{x+w-6}" y="{y+40}" width="14" height="60" rx="2" fill="#2e8b57" stroke="{TINTA}" stroke-width="1.5"/>')
    return "".join(s)


def fuente(x, y):
    return (f'<rect x="{x-24}" y="{y-18}" width="48" height="36" rx="5" fill="#fff" stroke="{TINTA}" stroke-width="2.2"/>'
            f'<line x1="{x-10}" y1="{y-18}" x2="{x-10}" y2="{y-28}" stroke="{TINTA}" stroke-width="2.5"/>'
            f'<line x1="{x+10}" y1="{y-18}" x2="{x+10}" y2="{y-28}" stroke="{TINTA}" stroke-width="2.5"/>')


def expresion(x, y):
    return (f'<path d="M{x} {y+70} L{x+60} {y+70} L{x+56} {y} L{x+4} {y} Z" fill="#fff" stroke="{TINTA}" stroke-width="2.2" stroke-linejoin="round"/>'
            f'<rect x="{x+12}" y="{y+8}" width="36" height="52" rx="3" fill="url(#rejilla2)" stroke="{TINTA}" stroke-width="1.2"/>'
            f'<rect x="{x+80}" y="{y+30}" width="44" height="40" rx="5" fill="#fff" stroke="{TINTA}" stroke-width="2.2"/>'
            f'<rect x="{x+88}" y="{y+40}" width="28" height="12" rx="2" fill="#fff" stroke="{TINTA}" stroke-width="1.5"/>')


def generar(idioma):
    t = TXT[idioma]
    s = []
    # cables (por detrás de los equipos)
    s.append(linea([(150, 618), (150, 690), (440, 690), (440, 572)], AUDIO)); s.append(flecha(440, 570, AUDIO, "up"))
    s.append(linea([(520, 542), (520, 410), (440, 410), (440, 304)], AUDIO)); s.append(flecha(440, 302, AUDIO, "up"))
    s.append(linea([(590, 542), (590, 380), (470, 380), (470, 304)], AUDIO, 3, "7 6")); s.append(flecha(470, 302, AUDIO, "up"))
    s.append(linea([(380, 520), (330, 520), (330, 450), (301, 450), (301, 432)], AUDIO)); s.append(flecha(301, 430, AUDIO, "up"))
    s.append(linea([(769, 500), (769, 330), (960, 330), (960, 292)], USB, 3.5)); s.append(flecha(960, 290, USB, "up"))
    s.append(linea([(786, 505), (830, 505), (830, 470), (876, 470)], USB, 3.5)); s.append(flecha(878, 470, USB, "right"))
    s.append(linea([(769, 568), (769, 700), (900, 700), (900, 660)], PWR, 3, "2 6"))
    s.append(linea([(665, 570), (665, 640)], EXP)); s.append(flecha(665, 568, EXP, "up"))

    # equipos y etiquetas
    s.append(bajo()); s.append(T(150, 730, t["bajo"], 14, 800))
    s.append(amplificador()); s.append(T(400, 108, t["amp"], 14, 800)); s.append(T(400, 124, t["amp_sub"], 11, 500, "#555"))
    s.append(auriculares()); s.append(T(260, 318, t["phones"], 13, 800)); s.append(T(260, 333, t["phones_sub"], 10.5, 500, "#555"))
    s.append(pedalera(t))
    s.append(computadora()); s.append(T(975, 310, t["compu"], 14, 800, TINTA, "start")); s.append(T(975, 327, t["compu_sub"], 11, 500, "#555", "start"))
    s.append(controlador()); s.append(T(1025, 580, t["ctrl"], 14, 800)); s.append(T(1025, 597, t["ctrl_sub"], 11, 500, "#555"))
    s.append(f'<circle cx="1120" cy="368" r="18" fill="#fff" stroke="{ORO}" stroke-width="2"/>'); s.append(T(1120, 374, t["o"], 15, 800, ORO))
    s.append(fuente(900, 680)); s.append(T(935, 680, t["fuente"], 12, 700, TINTA, "start")); s.append(T(935, 695, t["fuente_sub"], 10.5, 500, "#555", "start"))
    s.append(expresion(600, 640)); s.append(T(600, 728, t["exp"], 12, 700, TINTA, "start")); s.append(T(600, 742, t["exp_sub"], 10.5, 500, "#555", "start"))

    ley = []
    for k, (col, lab, dash) in enumerate([(AUDIO, t["l_audio"], None), (USB, t["l_usb"], None), (PWR, t["l_pwr"], "2 6"), (EXP, t["l_exp"], None)]):
        x = 40 + k * 150
        d = f' stroke-dasharray="{dash}"' if dash else ""
        ley.append(f'<line x1="{x}" y1="40" x2="{x+30}" y2="40" stroke="{col}" stroke-width="3.5" stroke-linecap="round"{d}/>')
        ley.append(T(x + 38, 44, lab, 12, 600, "#333", "start"))
    leyenda = f'<g transform="translate(470,10)">{"".join(ley)}</g>'
    notas = (f'<line x1="40" y1="762" x2="1160" y2="762" stroke="#ddd"/>' +
             T(40, 786, "• " + t["nota1"], 12.5, 500, "#444", "start") +
             T(40, 806, "• " + t["nota2"], 12.5, 500, "#444", "start") +
             T(40, 826, "• " + t["nota3"], 12.5, 500, "#444", "start"))

    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 850" width="1200" height="850" font-family="Roboto, Helvetica Neue, Helvetica, Arial, sans-serif">
  <defs>
    <pattern id="rejilla" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#fff"/><path d="M0 6 L6 0" stroke="#bbb" stroke-width="1"/></pattern>
    <pattern id="rejilla2" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#fff"/><line x1="0" y1="2.5" x2="5" y2="2.5" stroke="#bbb"/></pattern>
  </defs>
  <rect width="1200" height="850" fill="#ffffff"/>
  {T(40, 52, t["titulo"], 28, 800, TINTA, "start")}
  {T(40, 78, t["sub"], 14, 500, "#555", "start")}
  {leyenda}
  {"".join(s)}
  {notas}
</svg>
'''


if __name__ == "__main__":
    aqui = Path(__file__).resolve().parent
    (aqui / "conexiones.svg").write_text(generar("es"), encoding="utf-8")
    (aqui / "connections.svg").write_text(generar("en"), encoding="utf-8")
    print("listo: conexiones.svg y connections.svg")
