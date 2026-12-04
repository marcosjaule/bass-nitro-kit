# POD Express Bass USB MIDI protocol

What could be seen by observing the MIDI messages exchanged between POD Express Edit and the pedal (with
[MIDI Monitor](https://www.snoize.com/midimonitor/) on macOS), and verified by sending those same messages from a
separate program. Nothing here is official: if something doesn't match your pedal, please open an issue.

Tested in November 2026 with firmware 2.0 and POD Express Edit 1.10. Tools in [`herramientas/`](../../herramientas).
Spanish version, with the original notes: [`docs/protocolo.md`](../protocolo.md).

## Connection
- Over USB the pedal shows up as an **audio interface** ("POD Express Bass AUDIO", 4 in / 4 out, 48 kHz) and as a
  **MIDI device** with input and output ("POD Express Bass").
- **Standard identity request** `F0 7E 7F 06 01 F7` → reply
  `F0 7E 00 06 02 00 01 0C 25 00 07 00 00 00 00 02 F7` (Line 6 manufacturer ID `00 01 0C`, family/model
  `25 00 07 00` = 0x00250007 = 2424839, the Bass code used in preset files), plus a SysEx with
  `L6ImageType:main L6ImageVersion:2.0.0.0.0`.
- While a **session** is open (the app connected) the pedal sends a **heartbeat** every 5 s.
- Outside a session it doesn't report changes. Sending a malformed message **drops the app's session** (the app shows
  "No Device"; closing and reopening it fixes it). Nothing gets written to the pedal.

## Message format
Every message: `F0 00 01 0C 25 07 4D 00 <counter> 00 00 <type> <packed data> F7`.

- **Counter**: each side keeps its own, incremented by 1 per message (7 bits). That's why the app and your program
  can't send at the same time: their counters collide.
- **Packing**: the data travels in groups of 7 bytes, each group preceded by a byte holding their high bits
  (bit 6 = high bit of byte 1, bit 5 = byte 2, … bit 0 = byte 7).
- Unpacked, the data are 32-bit little-endian integers and 32-bit little-endian floats.

```js
function pack(raw) {
  const out = [];
  for (let g = 0; g < raw.length; g += 7) {
    const d = raw.slice(g, g + 7); let h = 0;
    d.forEach((b, i) => { if (b & 0x80) h |= 1 << (6 - i); });
    out.push(h, ...d.map((b) => b & 0x7F));
  }
  return out;
}
```

## Commands (computer → pedal)

### Set a parameter (command 10, two messages)
1. Announcement, type `07`: data `0A 00 00 00 | 10 00 00 00 | 00 …` (command 10, 16 bytes of data follow).
2. Data, type `0F`: `<block u32> <parameter u32> <value type u32> <value> 00 00 00 00 00`.

Value types: **4 = float**, **3 = on/off switch**, **2 = integer selector** (for 3 and 2 the value goes as a u32).

Example (gate · Threshold = −70 dB):
```
F0 00 01 0C 25 07 4D 00 10 00 00 07 00 0A 00 00 00 10 00 00 00 00 00 00 00 00 00 00 F7
F0 00 01 0C 25 07 4D 00 11 00 00 0F 00 00 00 00 00 59 02 00 00 00 04 00 00 00 00 00 60 0C 42 00 00 00 00 00 F7
```
The pedal replies "received" (type `0B`, ending in `00 00 00 00`) and a notification with the applied value.
Tool: `python3 herramientas/pod.py parametro <block> <parameter> <value>`.

### Change a block's model (command 8)
1. Announcement, type `07`: data `08 00 00 00 | 08 00 00 00 | 00 …` (command 8, 8 bytes).
2. Data, type `07`: `<block u32> <model u32> 00 …`.

Example: comp (block 4) → OPTICAL (650): `… 07 04 04 00 00 00 0A 02 00 …`.
The pedal answers with type `0F`: `03 00 00 00 08 00 00 00 <block> <model>`.

- **Switching a block off = selecting the empty model 607 ("NONE")**, the same code preset files use for an empty FX.
  Switching it on = sending its model again. After a model change the pedal **resets the knobs to their defaults**,
  so they have to be sent again.
- **The amp uses its own empty model, 82**, and removing the amp also removes the cab (the pedal reports
  "block 3 → 82" and "block 2 → 82").
- **Selecting an amp also changes the cab on its own** (see the table of default cabs below).

### Read a parameter (command 9)
1. Announcement, type `07`: data `09 00 00 00 | 08 00 00 00 | 00 …`.
2. Data, type `07`: `<block u32> <parameter u32> 00 …`.

The pedal answers with type `01 03`; unpacked: `01 00 00 00 0C 00 00 00 00 00 00 00 <value type> 00 00 00 <value>`.
The app uses this after every model change to read all the knobs, which gives you most codes without touching
anything.

### Session
The app sends about every 5 s a type `07` message with data `01 00 00 00 …` (command 1), and the pedal answers with
the heartbeat (type `0B`, ending in `02 00 00`).

## Notifications (pedal → computer)

### Parameter changed (type `01 07`)
```
F0 00 01 0C 25 07 4D 00 cc 00 01 07 00 04 00 00 00 10 00 00 00 00 BB 00 00 00 PP qq ff 00 00 04 00 00 00 x0 h x1 x2 x3 00 00 00 00 F7
```
- `BB` = block, `PP qq` = parameter, value = 32-bit float with the same packing (the high-bit byte is the `h` in the
  middle). It arrives about 80 times per second while a knob is being turned in the app.

## Block numbers

| Block | Number |
|---|---|
| Gate | 0 |
| Amp | 2 |
| Cab | 3 |
| Compressor | 4 |
| Synth | 5 |
| Distortion, Mod/Delay | not mapped |

## Model codes

| Block | Model | Code | Default cab the pedal selects |
|---|---|---|---|
| Comp | OPTICAL | 650 | |
| Comp | LA | 648 | |
| Comp | DELUXE | 638 | |
| Comp | LIMITER | 655 | |
| Comp / Synth / FX | empty (NONE) | 607 | |
| Synth | OCTAVE | 627 | |
| Synth | GROWL | 625 | |
| Synth | STRING | 623 | |
| Synth | MUTANT | 620 | |
| Amp | empty (NONE) | 82 | removes the cab too |
| Amp | ROUND | 124 | 310 |
| Amp | GRIT | 128 | 318 |
| Amp | VINTAGE | 114 | 320 |
| Amp | PUNCH | 105 | 313 |
| Amp | MODERN | 135 | 316 |
| Amp | STUDIO | 98 | 297 |
| Amp | DEEP | 83 | 323 |

## Parameter codes

Parameter codes **depend on the model**: the same name can have a different code in another model (Mix is 139 in
OPTICAL and 363 in LA), and so can the **value type** (Ratio 628 is a selector in DELUXE and a float in LIMITER).
Type 4 (float) unless noted.

### Gate (block 0)
| Parameter | Code | Range |
|---|---|---|
| Threshold | 601 | −96 … 0 dB |
| Decay | 357 | 0 … 1 (the app shows ms: 0.468 = 468 ms) |
| Level | 138 | −60 … +6 dB |

### Compressor (block 4)
| Model | Parameter | Code | Range / type |
|---|---|---|---|
| OPTICAL | Compression | 649 | 0 … 1 |
| OPTICAL | Release | 635 | 0 … 1 |
| OPTICAL | Blend (Mix) | 139 | 0 … 1 |
| OPTICAL | Level | 138 | 0 … 1 |
| LA | Peak Reduction | 639 | 0 … 1 |
| LA | Gain | 99 | 0 … 1 |
| LA | Type | 642 | switch 0/1, **type 3** |
| LA | Emphasis | 646 | 0 … 1 |
| LA | Mix | 363 | 0 … 1 |
| LA | Level | 138 | dB |
| DELUXE | Threshold | 601 | −60 … 0 dB |
| DELUXE | Ratio | 628 | selector 0 … 5, **type 2** |
| DELUXE | Attack | 137 | 0 … 0.2 |
| DELUXE | Release | 635 | 0.05 … 2.5 |
| DELUXE | Mix | 363 | 0 … 1 |
| DELUXE | Level | 138 | −60 … +36 dB |
| DELUXE | Knee | 637 | 0 … 20 |
| LIMITER | Gain | 99 | −15 … +15 dB |
| LIMITER | Threshold | 601 | −40 … +22 dB |
| LIMITER | Ratio | 628 | 1 … 40, **float** |
| LIMITER | Attack | 137 | 0 … 0.02 |
| LIMITER | Release | 635 | 0.1 … 3 |
| LIMITER | Level | 138 | −20 … +20 dB |
| LIMITER | Knee | 637 | 0 … 20 |
| LIMITER | Mix | 363 | 0 … 1 |

### Synth (block 5)
| Model | Parameter | Code | Range / type |
|---|---|---|---|
| OCTAVE | Normal | 551 | 0 … 1 |
| OCTAVE | Octave | 626 | 0 … 1 |
| OCTAVE | Level | 138 | −60 … +6 dB |
| OCTAVE | Tone | 198 | 0 … 1 |
| GROWL | Sync | 351 | switch 0/1, **type 3** |
| GROWL | Speed | 431 | 0 … 15 (with Sync off) |
| GROWL | Note | 352 | selector 0 … 18, **type 2** (with Sync on) |
| GROWL | Freq | 621 | 0 … 1 |
| GROWL | Q | 624 | 0 … 1 |
| GROWL | Pitch | 622 | 0 … 1 |
| GROWL | Mix | 363 | 0 … 1 |
| GROWL | Level | 138 | −60 … +6 dB |
| STRING | Sync · Speed · Note · Freq · Pitch · Mix · Level | 351 · 431 · 352 · 621 · 622 · 363 · 138 | same as GROWL |
| STRING | Attack | 137 | 0 … 1 (instead of Q) |
| MUTANT | Mode | 440 | selector 0/1/2, **type 2** |
| MUTANT | Peak | 616 | 0 … 1 |
| MUTANT | Gain | 99 | 0 … 1 |
| MUTANT | Range | 617 | switch 0/1, **type 3** |
| MUTANT | Drive | 1 | switch 0/1, **type 3** (same number as the amp's Drive, different block) |
| MUTANT | Mix · Level | 363 · 138 | Mix 0 … 1, Level −60 … +6 dB |

### Amp (block 2)
Floats 0 … 1 unless noted.

| Model | Parameters (code) |
|---|---|
| ROUND | Drive 1 · Bass 17 · Low Mid 110 · High Mid 90 · Treble 19 · Ch Vol 23 · Master 26 · Sag 27 · Hum 28 · Ripple 29 · Bias 30 · Bias X 31 |
| GRIT | Drive 1 · Bass 17 · Mid 18 · **Mid Freq 130 (selector 0–2, type 2)** · Treble 19 · Ch Vol 23 · Master 26 · Sag 27 · Hum 28 · Ripple 29 · Bias 30 · Bias X 31 |
| VINTAGE | **Drive 117** · Bass 17 · Mid 18 · Treble 19 · **Bright 118 (switch, type 3)** · Ch Vol 23 · Master 26 · Sag 27 · Hum 28 · Ripple 29 · Bias 30 · Bias X 31 |
| PUNCH | Drive 1 · Bass 17 · Low Mid 110 · High Mid 90 · Treble 19 · Ch Vol 23 · Master 26 · Boost 111 · **Contour 112 (switch, type 3)** |
| MODERN | Drive 1 · Level 138 · **Grunt 136 · Attack 137 (selectors 0–2)** · Blend 139 · Bass 17 · **Lo Mid Freq 153 (selector 0–2)** · Lo Mid 159 · **Hi Mid Freq 161 (selector 0–2)** · Hi Mid 85 · Treble 19 · Master 26 · Ch Vol 23. **Bass, Lo Mid, Hi Mid and Treble are real dB** (Bass/Treble ±20, mids ±15). The app also reads 168 (switch, default 1), not shown on screen. |
| STUDIO | Gain 99 · Drive 1 · Bass 17 · Mid 18 · Treble 19 · **Ch Vol 25** (not 23) · Master 26 · Mid Freq 103 (float knob) |
| DEEP | Drive 1 · Bass 17 · Mid 18 · High Mid 90 · Treble 19 · Ch Vol 23 · Master 26 · Sag 27 · **Voice 61 (selector 0–4, type 2)** |

### Cab (block 3)
Only partially seen: after selecting an amp, the app reads parameters 278 (unknown), 281 (High Cut in Hz) and
138 (Level).

## Missing (if you have the pedal, help complete it!)
- **Distortion** (BOOST, OVERDRIVE, DISTORT, FUZZ), **Cab** (Low Cut, High Cut, Level, and what parameter 278 is) and
  **Mod/Delay** (chorus, flanger, phaser, delay, looper): block, model and parameter codes.
- Test from the web controller the amps VINTAGE, PUNCH, MODERN, STUDIO and DEEP (captured, sending still to confirm).
- Session handshake, preset list, loading a full preset.
