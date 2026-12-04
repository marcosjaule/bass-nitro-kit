# How to map a new block or model

This is how every code in this project was obtained. With a POD Express Bass, POD Express Edit and a Mac, what's
missing (Distortion, Cab, Mod/Delay) can be completed in an afternoon.

## What you need
- The pedal connected over USB and **POD Express Edit** open.
- **[MIDI Monitor](https://www.snoize.com/midimonitor/)** (free). After installing it, restart the MIDI service so it
  can see the traffic between the app and the pedal:
  ```sh
  killall MIDIServer
  ```
- In MIDI Monitor, enable the "POD Express Bass" sources and destinations and show full SysEx messages.

## Step by step
1. **Pick the model in the app.** When the model changes, the app sends a command 8 (model change) and then **reads
   every parameter** with command 9. That read already gives you almost all the codes without touching anything:
   each command 9 carries `<block> <parameter>` and the reply has the default value and its type.
2. **Move the controls one at a time**, in an order you write down (for example: Drive, Bass, Mid…). Each move sends
   a pair of "command 10" messages with `<block> <parameter> <type> <value>`. With the list in order you know which
   code is which control.
3. **Move the selectors through all their positions** and toggle every switch: that shows the type (2 = selector,
   3 = switch) and how many positions it has.
4. **Copy the capture** (select all in MIDI Monitor and copy) into a text file and run it through the decoder:
   ```sh
   python3 herramientas/leer_captura.py capture.txt
   ```
   It shows model changes, reads and replies, already unpacked.

## Adding it to the project
- Add the codes to [`docs/en/protocol.md`](protocol.md) and [`docs/protocolo.md`](../protocolo.md) (model code,
  each parameter's code, type and range).
- In [`web/datos/modelos.json`](../../web/datos/modelos.json), remove `"sinMapear": true` from the model, add its
  `codigo` and the list of `params` with their `codigo`, `tipo`, `min`, `max` and `def`.
- In [`web/js/pod.js`](../../web/js/pod.js) add the block number to `NUM_BLOQUE` if it's a new block, and the codes to
  `CODIGOS_MODELO`, `TIPOS` and `MODELOS`.
- Test it against the pedal with the **CONECTAR POD** button in the web controller and send a pull request.

## Careful
- **Close POD Express Edit** before sending commands from the web controller or `pod.py`: each one keeps its own
  message counter and they collide.
- A malformed message drops the app's session ("No Device"); closing and reopening it fixes it. Nothing gets written
  to the pedal.
