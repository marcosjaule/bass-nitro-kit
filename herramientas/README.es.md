# Herramientas (macOS)

🇬🇧 [English version](README.md)

| Archivo | Para qué |
|---|---|
| `midi.swift` | Manda un SysEx a la pedalera y escucha lo que contesta. Compilar con `swiftc midi.swift -o midi`. Uso: `./midi escuchar 10` · `./midi enviar "F0 7E 7F 06 01 F7" 2` |
| `listar_midi.swift` | Lista los dispositivos MIDI que ve el sistema: `swift listar_midi.swift` |
| `pod.py` | Manda un parámetro con el formato del protocolo (usa `./midi`): `python3 pod.py parametro 0 601 -70` (gate · Threshold = −70 dB) |
| `leer_captura.py` | Decodifica una captura copiada de MIDI Monitor: cambios de modelo, lecturas (orden 9) y respuestas |

Cerrá POD Express Edit antes de mandar órdenes: su contador de mensajes y el nuestro se pisan.
