# Tools (macOS)

🇦🇷 [Versión en castellano](README.es.md)

Command-line tools used to map the protocol. The command words are in Spanish (`escuchar` = listen,
`enviar` = send, `parametro` = parameter).

| File | What it does |
|---|---|
| `midi.swift` | Sends a SysEx to the pedal and listens to the reply. Build with `swiftc midi.swift -o midi`. Usage: `./midi escuchar 10` (listen for 10 s) · `./midi enviar "F0 7E 7F 06 01 F7" 2` (send, then listen for 2 s) |
| `listar_midi.swift` | Lists the MIDI devices the system can see: `swift listar_midi.swift` |
| `pod.py` | Sends one parameter using the protocol format (uses `./midi`): `python3 pod.py parametro 0 601 -70` (gate · Threshold = −70 dB) |
| `leer_captura.py` | Decodes a capture copied from MIDI Monitor: model changes, reads (command 9) and replies |

Close POD Express Edit before sending commands: its message counter and ours collide.
