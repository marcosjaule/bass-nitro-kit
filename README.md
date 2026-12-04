<p align="center"><img src="docs/img/logo.png" alt="Bass Nitro Kit" width="140"></p>

# Bass Nitro Kit

**A nitro kit for the POD Express Bass engine: USB MIDI control + AI, from the browser.**

Like a turbo bolted onto a car engine, it doesn't touch the pedal's insides: it plugs into it over USB and gives it
more controls, unlimited presets and song tones made with AI.

**[▶ Try it live](https://marcosjaule.github.io/bass-nitro-kit/)** (Chrome or Edge; works as a simulator without the pedal)

🇦🇷 [Versión en castellano](README.es.md)

Research on the **USB MIDI protocol of the Line 6 POD Express Bass**, plus a **web controller** that drives the pedal
from Chrome with nothing to install: pick the model of each block, turn the knobs and switch blocks on and off, in
real time.

Everything comes from **observing the MIDI messages** exchanged between POD Express Edit and the pedal, and from
checking that the pedal accepts those same messages sent by a separate program. Neither the app nor the firmware was
modified.

## Why the POD Express

I bought the POD Express Bass because I knew Line 6's track record and the quality of its effects: the models come
from the HX family, the same as its bigger units. And it's an **all-in-one**: amps, cabs, compressors, synths and
effects in a small pedal that also works as a USB audio interface.

For someone who's learning it's **perfect**. Instead of spending money on one pedal here and another there that you
may never end up using, you get everything in a single unit to try, compare and discover the sound you like. It's a
great piece of gear.

Bass Nitro Kit started as a project **to learn how to build your own controller**. The POD provides the sound and works
as a **perfect black-box engine**: the amps and effects are already inside, with Line 6 quality, and all you need to
know is which messages to send it. That lets you focus on the fun part, designing your controller: knobs, buttons, a
screen, graphics, and learning along the way how MIDI, electronics and sound work.

> Personal project, not affiliated with Line 6 or any manufacturer. Everyone uses it with their own pedal at their own
> risk. See [Trademarks, ownership and liability](#trademarks-ownership-and-liability).

## What the kit adds

| | Pedal alone | With Bass Nitro Kit |
|---|---|---|
| Controls | a few knobs, ALT combinations | one knob per parameter, a button per block and per model |
| Presets | 21 slots | **unlimited**: they live in the controller and are sent to the pedal over MIDI when you pick one *(in development)* |
| Learning | — | each amp and pedal drawn like the gear it emulates, with explanations and graphs |
| Song tones | build them by hand | ask an AI with [the prompt](docs/ai-prompt.md), paste the result, done *(in development)* |

## Quick test (2 minutes)

The fastest way: open the **[live demo](https://marcosjaule.github.io/bass-nitro-kit/)**. To run it locally:

All you need is **Chrome** (or Edge) and **Python 3** (already included in macOS).

1. Get the project: green **Code → Download ZIP** button and unzip it, or `git clone` this repository.
2. Open the controller:
   - **macOS:** double-click `web/abrir.command`.
   - **Windows / Linux:** in a terminal, inside the folder, run `python3 web/servidor.py` (on Windows `py web\servidor.py`)
     and open **http://localhost:8790** in Chrome.
3. **Without the pedal:** it works as a simulator. Click the blocks (hexagons), pick models at the bottom and turn the
   knobs with the mouse wheel or by dragging.
4. **With a POD Express Bass:** plug it in over USB, **close POD Express Edit**, press **CONECTAR POD** (connect POD)
   and allow MIDI access. Pick the **AMP** block, **GRIT** model, and turn **DRIVE**: the sound on the pedal should
   change.

## Status

The project is **unfinished**: I sold the pedal, so I can't keep mapping it. I'm publishing it so someone else with a
POD Express Bass can complete it using the same method ([how to map](docs/how-to-capture.md)).

| Block | Status |
|---|---|
| Gate | ✅ Threshold, Decay, Level |
| Compressor | ✅ all 4 models (OPTICAL, LA, DELUXE, LIMITER) |
| Synth | ✅ all 4 models (OCTAVE, GROWL, STRING, MUTANT) |
| Amp | ✅ all 7 models plus "none" (all captured; sending from the controller confirmed with GRIT, the rest still to test) |
| Cab | ⏳ we only know the pedal changes it on its own when you pick an amp |
| Distortion | ⏳ not mapped |
| Mod / Delay | ⏳ not mapped |
| Full presets | ⏳ not mapped |

## Unlimited presets and song tones with AI (in development)

> 🚧 These two features are **in development**: they work in the web controller, but sending a full preset to the
> pedal hasn't been tested on the hardware yet.

- **Unlimited presets.** The pedal has 21 slots. Bass Nitro Kit stores as many presets as you want (today in the
  browser; on a hardware controller, on an SD card or flash memory) and, when you pick one with the POD connected,
  sends the whole preset over MIDI: the model and every knob of each block. The **Presets** panel can create, delete,
  import and export them as JSON files.
- **Song tones with AI.** We picked songs, had an AI tone-matching app (one that isolates the bass from the recording and
  proposes settings for another pedal) suggest each bass tone, and translated it to the POD's models. Now the same can be done with ChatGPT or any AI chat:
  [`docs/ai-prompt.md`](docs/ai-prompt.md) has a ready-to-paste prompt with the catalog of models and knobs, so the
  AI answers in the controller's format. You paste the result in **Importar** and it goes to the pedal.
  Examples: *Livin' On A Prayer* (tested), *(I Just) Died In Your Arms* and *Knockin' On Heaven's Door*, in
  [`docs/presets/song-examples.json`](docs/presets/song-examples.json).

## How it connects

The POD is still the brain: the bass goes into it and the sound comes out of it. **Bass Nitro Kit** only sends it
commands over USB, from a computer (A) or from a custom floor or desktop controller (B).

![Connection diagram: bass, POD Express Bass, amplifier, computer or floor controller](docs/img/connections.svg)

## Screenshots

**Bass Nitro Kit** simulates a floor controller with a screen, knobs and buttons. Each amp and each pedal has its own
screen, and the knobs only light up when the model uses them. The interface is available in English and Spanish (selector in the side panel).

![The controller with the GRIT amp](docs/img/controlador.png)

| | |
|---|---|
| ![VINTAGE amp](docs/img/amp-vintage.png) | ![ROUND amp](docs/img/amp-round.png) |
| ![OPTICAL compressor](docs/img/comp-optical.png) | ![OCTAVE synth](docs/img/synth-octave.png) |

## The idea: a floor or desktop controller

The POD Express Bass packs a lot inside (seven amps, compressors, synths, effects), but on the unit itself you only
get a few knobs and footswitches. The idea behind **Bass Nitro Kit** is to **tap into that power with more controls at
hand**: a **floor or desktop** controller with one knob per parameter, buttons per block and per model, and a screen.

And to **learn while you play**: each amp and pedal looks like the gear it emulates, with a short explanation of what
it does and of every knob, plus graphs that show what happens to the sound (the amp's EQ curve, the compressor's
curve, how hard it squeezes each note).

The web controller is the prototype of that interface. To turn it into real hardware:

Since everything goes over **USB MIDI** with documented SysEx messages, it can be built with small, cheap hardware:

- **ESP32-S3** (or any board with **USB OTG in host mode**, such as a Teensy 4.1 or an RP2040 with USB host): it acts
  as the "computer" for the POD, sends the session heartbeat every 5 s and the commands from
  [`docs/protocol.md`](docs/protocol.md) (set a parameter, change model, read). Encoders or potentiometers for
  the knobs, buttons for the blocks, a small SPI screen (ST7789, ILI9341) and WS2812 LED rings. The ESP-IDF USB Host
  library or TinyUSB with its MIDI class is enough.
- **Raspberry Pi** with a 4.3" screen: runs this same web controller in Chromium full screen, with Web MIDI, and reads
  knobs and buttons through GPIO. That was the initial plan.

According to the manual, the pedal's USB port **is data only**: the POD does not draw power over USB (it runs on its
9 V supply or batteries) and doesn't work through a USB hub, so the board connects directly.

## What's inside

- **[`docs/protocol.md`](docs/protocol.md)**: message format, 7-bit packing, commands (set a parameter, change
  model, read a parameter, session) and the code table for every block and model.
- **[`web/`](web)**: the controller. It simulates a floor controller with a screen, knobs and buttons; with
  **CONECTAR POD** (connect POD) it sends the changes to the real pedal through Web MIDI.
- **[`herramientas/`](herramientas)** (tools): command-line tools for macOS: send and listen to SysEx (`midi.swift`), send a
  parameter (`pod.py`) and decode MIDI Monitor captures (`leer_captura.py`).
- **[`docs/how-to-capture.md`](docs/how-to-capture.md)**: step by step to map what's missing.
- **[`docs/ai-prompt.md`](docs/ai-prompt.md)** and **[`docs/presets/`](docs/presets)**: the AI prompt and the song
  examples *(in development)*.

## Shortcuts and details

- Keyboard: `1`–`7` pick a block, `Q W E R / A S D F` knobs (with Shift they go down), `Space` turns the block on or off.
- Chrome or Edge is required because Web MIDI with SysEx doesn't work in Safari or Firefox, and it has to be opened
  through the server (not by double-clicking `index.html`) because JavaScript modules don't load from `file://`.

## How it works, in one line

Every command is a Line 6 SysEx (`F0 00 01 0C 25 07 4D 00 …`) with a counter, a type and data packed in groups of 7
bytes. Turning a knob takes two messages: an announcement (command 10) and the data
`<block> <parameter> <type> <value>`. Details in [`docs/protocol.md`](docs/protocol.md).

## Trademarks, ownership and liability

**The POD Express Bass is not mine: it's a Line 6 product.** Line 6, POD, POD Express, POD Express Bass and POD
Express Edit are trademarks of Line 6, Inc. (Yamaha Guitar Group) and/or its related companies. All other product
names and brands mentioned (including those of the amplifiers and effects the models are based on) **belong to their
respective owners, not to me**.

This project is **not affiliated with, endorsed or sponsored by** Line 6 or any other manufacturer. The protocol
information comes only from observing the MIDI messages between the official app and the pedal; no one's software or
firmware was modified or is redistributed.

**Everyone uses their pedal as they wish and at their own risk.** This project is provided as is, without warranty of
any kind: I am not liable for any damage, loss of presets or settings, malfunction, or loss of the manufacturer's
warranty that may result from using it. For official support, contact Line 6.

## Support

If this project helped you or you learned something from it, you can buy me a coffee. It helps me keep building and
sharing projects like this one.

[![Buy me a coffee on Ko-fi](https://img.shields.io/badge/Ko--fi-Buy%20me%20a%20coffee-FF5E5B?logo=ko-fi&logoColor=white)](https://ko-fi.com/marcosjaule)

## License

[MIT](LICENSE), covering only the code and documentation in this repository. If you complete it or use it for
something else, I'd love to hear about it.
