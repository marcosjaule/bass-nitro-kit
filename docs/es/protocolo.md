# Protocolo MIDI por USB de la POD Express Bass

🇬🇧 [English version](../protocol.md)

Lo que se pudo ver observando los mensajes MIDI que intercambian POD Express Edit y la pedalera
(con [MIDI Monitor](https://www.snoize.com/midimonitor/) en macOS), y comprobado mandando esos mismos mensajes desde
un programa propio. No hay nada oficial: si algo no coincide con tu pedalera, abrí un issue.

Pruebas de noviembre de 2026 con firmware 2.0 y POD Express Edit 1.10. Herramientas en [`herramientas/`](../../herramientas).

## Conexión
- Por USB aparece como **placa de sonido** ("POD Express Bass AUDIO", 4 entradas) y como **dispositivo MIDI**
  con entrada y salida ("POD Express Bass").
- **Consulta de identidad estándar** `F0 7E 7F 06 01 F7` → responde
  `F0 7E 00 06 02 00 01 0C 25 00 07 00 00 00 00 02 F7` (Line 6 `00 01 0C`, familia/modelo `25 00 07 00`
  = 0x00250007 = 2424839, el código de la Bass en los presets) y un sysex con
  `L6ImageType:main L6ImageVersion:2.0.0.0.0`.
- Mientras hay una **sesión** (la app conectada) manda un **latido** cada 5 s:
  `F0 00 01 0C 25 07 4D 00 <contador> 00 00 0B 00 01 00 00 00 04 … 02 00 00 F7`.
- Fuera de sesión no avisa cambios. Mandar un mensaje mal formado **corta la sesión de la app**
  (la app muestra "No Device"; se arregla cerrándola y abriéndola). No graba nada en la pedalera.

## Avisos de la pedalera (pedalera → computadora)
Todos empiezan con `F0 00 01 0C 25 07 4D 00 <contador>`.

### Cambio de un parámetro (tipo `01 07`)
```
F0 00 01 0C 25 07 4D 00 cc 00 01 07 00 04 00 00 00 10 00 00 00 00 BB 00 00 00 PP qq ff 00 00 04 00 00 00 x0 h x1 x2 x3 00 00 00 00 F7
```
- `BB` (byte 22) = **bloque**: 00 gate · 02 amp · 03 gabinete (los demás, por ver).
- `PP qq` (bytes 26–27) = **parámetro**.
- Valor = float de 32 bits little endian: `b0 = x0`, `b1 = x1 | bit6(h)<<7`, `b2 = x2 | bit5(h)<<7`, `b3 = x3 | bit4(h)<<7`.
- Llega unas 80 veces por segundo mientras se mueve una perilla en la app.

| Bloque | Parámetro | Código | Rango |
|---|---|---|---|
| Gate (00) | Threshold | `59 02` | −96 … 0 dB |
| Gate (00) | Decay | `65 01` | 0 … 1 (la app lo muestra en ms: 0,468 = 468 ms) |
| Gate (00) | Level | `8A 00` (138) | −60 … +6 dB |
| Amp (02) | Drive | `01 00` | 0 … 1 |
| Amp (02) | Bass | `11 00` | 0 … 1 |
| Amp (02) | Mid | `12 00` | 0 … 1 |
| Comp (04) · OPTICAL | Compress | 649 (`89 02`) | 0 … 1 ✅ observado |
| Comp (04) · OPTICAL | Release | 635 (`7B 02`) | 0 … 1 ✅ observado |
| Comp (04) · OPTICAL | Mix | 139 (`8B`) | 0 … 1 ✅ observado |
| Comp (04) · OPTICAL | Level | 138 (`8A`) | 0 … 1 ✅ observado |

| Bloque · modelo | Parámetro | Código | Rango / tipo |
|---|---|---|---|
| Comp (04) · LA (modelo 648) | Peak Reduc. | 639 | 0 … 1 (leído) |
| Comp (04) · LA | Gain | 99 | 0 … 1 (leído) |
| Comp (04) · LA | Type (botón) | 642 | entero 0/1 — la pedalera lo devuelve como tipo 3 (leído) |
| Comp (04) · LA | Emphasis | 646 | 0 … 1 (leído) |
| Comp (04) · LA | Mix | **363** | 0 … 1 (leído) — ¡otro código que en el OPTICAL! |
| Comp (04) · LA | Level | 138 | en dB (leído, 0 de fábrica) |

| Bloque · modelo | Parámetro | Código | Rango / tipo |
|---|---|---|---|
| Comp (04) · DELUXE (modelo **638**) | Threshold | 601 | −60 … 0 dB ✅ observado |
| Comp (04) · DELUXE | Ratio (selector) | 628 | entero 0 … 5, **tipo 2** ✅ |
| Comp (04) · DELUXE | Attack | 137 | 0 … 0,2 ✅ |
| Comp (04) · DELUXE | Release | 635 | 0,05 … 2,5 ✅ |
| Comp (04) · DELUXE | Mix | 363 | 0 … 1 ✅ |
| Comp (04) · DELUXE | Level | 138 | −60 … +36 dB ✅ |
| Comp (04) · DELUXE | Knee | 637 | 0 … 20 ✅ |

| Bloque · modelo | Parámetro | Código | Rango / tipo |
|---|---|---|---|
| Comp (04) · LIMITER (modelo **655**) | Gain | 99 | −15 … +15 dB ✅ observado |
| Comp (04) · LIMITER | Threshold | 601 | −40 … +22 dB ✅ |
| Comp (04) · LIMITER | Ratio | 628 | 1 … 40, **float (tipo 4)** — en el DELUXE es selector ✅ |
| Comp (04) · LIMITER | Attack | 137 | 0 … 0,02 ✅ |
| Comp (04) · LIMITER | Release | 635 | 0,1 … 3 ✅ |
| Comp (04) · LIMITER | Level | 138 | −20 … +20 dB ✅ |
| Comp (04) · LIMITER | Knee | 637 | 0 … 20 ✅ |
| Comp (04) · LIMITER | Mix | 363 | 0 … 1 ✅ |

| Bloque · modelo | Parámetro | Código | Rango / tipo |
|---|---|---|---|
| Synth (05) · OCTAVE (modelo **627**) | Normal | 551 | 0 … 1 ✅ observado (1 de fábrica) |
| Synth (05) · OCTAVE | Octave | 626 | 0 … 1 ✅ (0,85) |
| Synth (05) · OCTAVE | Level | 138 | −60 … +6 dB ✅ (0) |
| Synth (05) · OCTAVE | Tone | 198 | 0 … 1 ✅ (0,5) |

| Bloque · modelo | Parámetro | Código | Rango / tipo |
|---|---|---|---|
| Synth (05) · GROWL (modelo **625**) | SYNC (llave) | 351 | 0/1, **tipo 3** ✅ observado |
| Synth (05) · GROWL | Speed | 431 | 0 … 15 ✅ (con SYNC apagado) |
| Synth (05) · GROWL | Note (selector) | 352 | 0 … 18, **tipo 2** ✅ (aparece con SYNC prendido) |
| Synth (05) · GROWL | Freq | 621 | 0 … 1 ✅ |
| Synth (05) · GROWL | Q | 624 | 0 … 1 ✅ |
| Synth (05) · GROWL | Pitch | 622 | 0 … 1 ✅ |
| Synth (05) · GROWL | Mix | 363 | 0 … 1 ✅ |
| Synth (05) · GROWL | Level | 138 | −60 … +6 dB ✅ |

| Bloque · modelo | Parámetro | Código | Rango / tipo |
|---|---|---|---|
| Synth (05) · STRING (modelo **623**) | SYNC · Speed · Note · Freq · Pitch · Mix · Level | 351 · 431 · 352 · 621 · 622 · 363 · 138 | iguales que el GROWL (leído) |
| Synth (05) · STRING | Attack | 137 | 0 … 1 (leído, 1 de fábrica) — en lugar del Q |

| Bloque · modelo | Parámetro | Código | Rango / tipo |
|---|---|---|---|
| Synth (05) · MUTANT (modelo **620**) | Mode (selector) | 440 | entero 0/1/2, **tipo 2** (probado, 1 de fábrica) |
| Synth (05) · MUTANT | Peak | 616 | 0 … 1 (leído, 0,8) |
| Synth (05) · MUTANT | Gain | 99 | 0 … 1 (leído, 0,15) |
| Synth (05) · MUTANT | Range (llave) | 617 | 0/1, **tipo 3** (probado, 0 de fábrica) |
| Synth (05) · MUTANT | Drive (llave) | **1** | 0/1, **tipo 3** (probado, 1) — mismo número que el Drive del amp, en otro bloque |
| Synth (05) · MUTANT | Mix · Level | 363 · 138 | Mix 0 … 1, Level −60 … +6 dB (probado) |

En las tablas: **observado** = visto moviendo el control en la app; **leído** = visto en la lectura que hace la app
al cambiar de modelo; **probado** = mandado desde un programa propio y aplicado por la pedalera.

Tipos de dato en los mensajes: **4 = float, 3 = llave on/off, 2 = selector entero**.
Los códigos de perilla dependen del modelo: no alcanza con el nombre. **El tipo de dato también** (Ratio 628: selector en el DELUXE, float en el LIMITER). Level = 138 parece común a varios bloques (el Level del gate también es 138).

### Cambio de modelo (tipo `00 0F`)
```
F0 00 01 0C 25 07 4D 00 cc 00 00 0F 00 03 00 00 00 08 00 00 [h] 00 BB 00 00 00 MM mm 00 … F7
```
- `BB` = bloque, `MM mm` = código del modelo (16 bits, con el bit alto en el byte `h` de empaquetado).
- **Los códigos son los mismos que en los archivos de preset `.pxp2`**: amp ROUND = 124, GRIT = 128; gabinete 1x15 = 310,
  el del GRIT = 318 (al cambiar de amp, la pedalera cambia también el gabinete).

### Valores del modelo nuevo (tipo `01 03`)
Después de un cambio de modelo llegan ~15 mensajes cortos, uno por parámetro, con un float al final
(empaquetado con un byte de bits altos antes de los 4 bytes del valor).

## Órdenes de la computadora (computadora → pedalera) ✅
Vistas con MIDI Monitor mientras se usaba POD Express Edit (después de instalar MIDI Monitor hay que reiniciar el
servicio MIDI con `killall MIDIServer` para que vea el tráfico). Probado: la pedalera acepta las mismas órdenes
mandadas desde un programa propio.

Todos los mensajes: `F0 00 01 0C 25 07 4D 00 <contador> 00 00 <tipo> <datos empaquetados> F7`.
- **Contador** propio de la computadora (sube de a 1 por mensaje, 7 bits). La pedalera usa el suyo.
- **Empaquetado**: los datos van en grupos de 7 bytes precedidos por un byte con sus bits altos
  (bit 6 = bit alto del 1.º byte, bit 5 = del 2.º, … bit 0 = del 7.º).
- Desempaquetados, los datos son enteros de 32 bits little endian y floats de 32 bits.

### Cambiar un parámetro (dos mensajes)
1. Anuncio, tipo `07`: datos `0A 00 00 00 | 10 00 00 00 | 00 …` (orden 10, 16 bytes de datos a continuación).
2. Dato, tipo `0F`: datos `<bloque u32> <parámetro u32> 04 00 00 00 <valor float> 00 00 00 00 00`.

Ejemplo (gate · Threshold = −70 dB):
```
F0 00 01 0C 25 07 4D 00 10 00 00 07 00 0A 00 00 00 10 00 00 00 00 00 00 00 00 00 00 F7
F0 00 01 0C 25 07 4D 00 11 00 00 0F 00 00 00 00 00 59 02 00 00 00 04 00 00 00 00 00 60 0C 42 00 00 00 00 00 F7
```
La pedalera responde "recibido" (tipo `0B`, termina en `00 00 00 00`) y el aviso del valor aplicado.
Herramienta: `python3 herramientas/pod.py parametro <bloque> <parámetro> <valor>`.

Los códigos de parámetro son enteros: Threshold = 601 (`59 02`), Decay = 357 (`65 01`), Level del gate = 138 (`8A`; el bit alto viaja en el byte de empaquetado, por eso parecía 10),
Drive = 1, Bass = 17 (`11`), Mid = 18 (`12`).

### Cambiar el modelo de un bloque (orden 8)
1. Anuncio, tipo `07`: datos `08 00 00 00 | 08 00 00 00 | 00 …` (orden 8, 8 bytes).
2. Dato, tipo `07`: datos `<bloque u32> <modelo u32> 00 …`.
Ejemplo: comp (bloque 4) → OPTICAL (650): `… 07 04 04 00 00 00 0A 02 00 …`.
La pedalera contesta con tipo `0F`: `03 00 00 00 08 00 00 00 <bloque> <modelo>`.

**Apagar un bloque = elegir el modelo vacío 607 ("NONE")**, el mismo código que usan los `.pxp2` para un FX vacío.
Prenderlo = volver a mandar su modelo. Ojo: al cambiar de modelo la pedalera vuelve las perillas a sus valores de
fábrica (lo vimos con el comp: al volver a OPTICAL leyó 0,5 / 0,25 / 1 / 0,65), así que hay que reenviarlas.

**Amp en NONE** (capturado): el amp no usa el 607 sino **82** (`52`). El dato del cambio de modelo entra en un mensaje corto (tipo `07`): `02 00 00 00 | 52 00 00 00`. La pedalera avisa con dos mensajes tipo `0F`: `03 | 08 | 03 | 82` y `03 | 08 | 02 | 82`, que serían "orden 8 aplicada: bloque 3 (gabinete) → 82" y "bloque 2 (amp) → 82". O sea, **al sacar el amp también se saca el gabinete**.

**Amp ROUND (modelo 124)**, capturado moviendo los 12 controles (todos float 0 … 1, tipo 4):
Drive 1 · Bass 17 · LowMid 110 · HighMid 90 · Treble 19 · ChVol 23 · Master 26 · Sag 27 · Hum 28 · Ripple 29 · Bias 30 · BiasX 31.
Al elegir un amp desde NONE la pedalera avisa "bloque 3 → 310" (pone sola el gabinete 1x15 B15) y "bloque 2 → 124".
La app después lee también el gabinete: bloque 3, params 278 (≈9,95), 281 (10050, High Cut en Hz) y 138 (Level, 0).

**Amp GRIT (modelo 128)**, capturado moviendo los 12 controles: Drive 1 · Bass 17 · Mid 18 · **MidFreq 130 (selector, tipo 2; se vieron 0, 1 y 2, de fábrica 1)** · Treble 19 · ChVol 23 · Master 26 · Sag 27 · Hum 28 · Ripple 29 · Bias 30 · BiasX 31 (el resto float 0 … 1).
Al elegirlo, la pedalera cambió sola el gabinete a **318** (ROUND había puesto 310). Gabinete leído: 278 = 37, 281 = 4000 (High Cut Hz), 138 = 0.
**Amp VINTAGE (modelo 114)**, capturado moviendo los 12 controles: **Drive 117** (no 1) · Bass 17 · Mid 18 · Treble 19 · **Bright 118 (llave, tipo 3; de fábrica prendida)** · ChVol 23 · Master 26 · Sag 27 · Hum 28 · Ripple 29 · Bias 30 · BiasX 31.
Al elegirlo, la pedalera cambió sola el gabinete a **320**.
**Amp PUNCH (modelo 105)**, capturado moviendo los 9 controles: Drive 1 · Bass 17 · LowMid 110 · HighMid 90 · Treble 19 · ChVol 23 · Master 26 · **Boost 111** · **Contour 112 (llave, tipo 3; de fábrica prendida)**. No tiene Sag/Hum/Ripple/Bias/BiasX.
Al elegirlo, la pedalera cambió sola el gabinete a **313** (4x10).
**Amp MODERN (modelo 135)**, capturado moviendo los 13 controles: Drive 1 · Level 138 · Grunt 136 (selector 0–2) · Attack 137 (selector 0–2) · Blend 139 · Bass 17 · LoMidFreq 153 (selector 0–2) · LoMid 159 · HiMidFreq 161 (selector 0–2) · HiMid 85 · Treble 19 · Master 26 · ChVol 23.
**Ojo: Bass/LoMid/HiMid/Treble van en dB reales** (Bass y Treble ±20, medios ±15), no 0…1. La app además lee el 168 (llave, de fábrica 1) que no aparece en pantalla.
Al elegirlo, la pedalera cambió sola el gabinete a **316**. El código del modelo (135) lleva el bit alto en la cabecera del empaquetado.
**Amp STUDIO (modelo 98)**, capturado moviendo los 8 controles: Gain 99 · Drive 1 · Bass 17 · Mid 18 · Treble 19 · **ChVol 25** (no 23) · Master 26 · Mid Freq 103 (perilla float, no selector). Todo float 0…1.
Al elegirlo, la pedalera cambió sola el gabinete a **297**.
**Amp DEEP (modelo 83)**, gabinete automático 323: Drive 1, Bass 17, Mid 18, High Mid 90, Treble 19, Ch Vol 23, Master 26, Sag 27, Voice 61 (selector tipo 2, posiciones 0–4, de fábrica 3).

Códigos comunes a ROUND, GRIT y VINTAGE (salvo Drive, que en VINTAGE es 117): Drive 1, Bass 17, Treble 19, ChVol 23, Master 26, Sag 27, Hum 28, Ripple 29, Bias 30, BiasX 31.

### Leer un parámetro (orden 9)
1. Anuncio, tipo `07`: datos `09 00 00 00 | 08 00 00 00 | 00 …`.
2. Dato, tipo `07`: datos `<bloque u32> <parámetro u32> 00 …`.
La pedalera contesta tipo `01 03`: desempaquetado `01 00 00 00 0C 00 00 00 00 00 00 00 04 00 00 00 <float>`.
En la respuesta, el campo de tipo dice cómo leer el valor: 4 = float, 3 = entero (botones/llaves).
La app lo usa después de cambiar de modelo para leer todas las perillas (así salen los códigos sin mover nada).

### Sesión
La app manda cada ~5 s `…07` con datos `01 00 00 00 …` (orden 1) y la pedalera contesta con el latido
(`…0B … 02 00 00`).

### Releer los avisos
Los avisos de la pedalera usan el mismo empaquetado desde el byte 12; por eso el valor parecía tener el byte de
bits altos "en el medio".

## Falta (si tenés la pedalera, ¡ayudá a completarlo!)
- Bloques **DIST** (BOOST, OVERDRIVE, DISTORT, FUZZ), **gabinete** (Low Cut, High Cut, Level, y qué es el parámetro 278) y **MOD/DLY** (chorus, flanger, phaser, delay, looper): códigos de bloque, de modelo y de parámetros.
- Probar contra la pedalera los amps VINTAGE, PUNCH, MODERN, STUDIO y DEEP desde el controlador web (están capturados, falta confirmar el envío).
- Saludo de inicio de sesión, pedido de lista de presets, carga de un preset completo.
- Códigos de bloque de dist y mod/delay (comp = 4, synth = 5). 
