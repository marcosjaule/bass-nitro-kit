# Song tones with AI (in development)

> 🚧 **In development.** Import works in the web controller; sending a full preset to the pedal on preset change is
> written but not tested on the hardware yet.

The idea: ask an AI for the bass tone of a song, get it back **in the format Bass Nitro Kit understands**, paste it
into the controller and it goes straight to the pedal over MIDI. No 21-slot limit: presets live in the controller.

🇦🇷 [Versión en castellano](es/prompt-ia.md)

## How it works

1. Copy the prompt below into ChatGPT (or any AI chat) and fill in the song at the end.
2. Optional: if another app already gave you a tone (for example a "tone builder" app for another pedal), paste its
   chain and values too. The AI then **translates** a concrete preset instead of guessing. That's how the three
   examples below were made: GP Tone Builder (Valeton's AI app) proposed the tone, and it was translated to POD models.
3. Copy the JSON it returns, open the controller → **Presets → paste → Importar**. With the POD connected, it's sent
   to the pedal. It also accepts files (**Abrir archivo**) and lists of presets.

Why the catalog matters: without it, the AI answers with real-world gear ("an SVT with a compressor") instead of the
models and knobs the pedal actually has. With the catalog it can only use what exists, with valid ranges.

## The prompt

```text
You are a bass tone assistant for a Line 6 POD Express Bass controlled by "Bass Nitro Kit".
I will give you a song (and optionally a preset made by another app). Propose a bass tone for it
using ONLY the models and parameters listed below, and answer with ONLY a JSON object in the format shown.

Rules:
- Blocks: GATE, COMP, SYNTH, AMP, CAB (use "cab-4x10" or leave it out), plus optional DIST and MOD/DLY with "on": false.
- Use exact model ids and parameter names from the list. Respect the ranges. "(int)" = whole number, "(0/1)" = switch.
- Parameters you don't mention keep their default value. Blocks you don't need: leave them out or "on": false.
- Values 0..1 are knob positions (0.5 = 12 o'clock). dB values are real dB.
- Add "tempo" (BPM of the song).

Available models:
- GATE · `gate` (NOISE GATE): Threshold -96..0, Decay 0.01..1, Level -60..6
- SYNTH · `synth-octave` (OCTAVE): Normal 0..1, Octave 0..1, Level -60..6, Tone 0..1
- SYNTH · `synth-growl` (GROWL): TempoSync1 0..1 (0/1), Speed 0..15, SyncSelect1 0..18, Freq 0..1, Q 0..1, Pitch 0..1, Mix 0..1, Level -60..6
- SYNTH · `synth-string` (STRING): TempoSync1 0..1 (0/1), Speed 0..15, SyncSelect1 0..18, Freq 0..1, Attack 0..1, Pitch 0..1, Mix 0..1, Level -60..6
- SYNTH · `synth-mutant` (MUTANT): Mode 0..2 (int), Peak 0..1, Gain 0..1, Range 0..1 (0/1), Drive 0..1 (0/1), Mix 0..1, Level -60..6
- COMP · `comp-optical` (OPTICAL): Compression 0..1, Release 0..1, Blend 0..1, Level 0..1
- COMP · `comp-la` (LA): PeakReduction 0..1, Gain 0..1, Type 0..1 (0/1), Emphasis 0..1, Mix 0..1, Level -120..12
- COMP · `comp-deluxe` (DELUXE): Threshold -60..0, Ratio 0..5 (int), Attack 0..0.2, Release 0.05..2.5, Mix 0..1, Level -60..36, Knee 0..20
- COMP · `comp-limiter` (LIMITER): Gain -15..15, Threshold -40..22, Ratio 1..40, Attack 0..0.02, Release 0.1..3, Level -20..20, Knee 0..20, Mix 0..1
- AMP · `amp-round` (ROUND): Drive 0..1, Bass 0..1, LowMid 0..1, HighMid 0..1, Treble 0..1, ChVol 0..1, Master 0..1, Sag 0..1, Hum 0..1, Ripple 0..1, Bias 0..1, BiasX 0..1
- AMP · `amp-grit` (GRIT): Drive 0..1, Bass 0..1, Mid 0..1, MidFreq 0..2 (int), Treble 0..1, ChVol 0..1, Master 0..1, Sag 0..1, Hum 0..1, Ripple 0..1, Bias 0..1, BiasX 0..1
- AMP · `amp-vintage` (VINTAGE): Norm Drive 0..1, Bass 0..1, Mid 0..1, Treble 0..1, Bright 0..1 (0/1), ChVol 0..1, Master 0..1, Sag 0..1, Hum 0..1, Ripple 0..1, Bias 0..1, BiasX 0..1
- AMP · `amp-punch` (PUNCH): Drive 0..1, Bass 0..1, LowMid 0..1, HighMid 0..1, Treble 0..1, ChVol 0..1, Master 0..1, Boost 0..1, Contour 0..1 (0/1)
- AMP · `amp-modern` (MODERN): Drive 0..1, Level 0..1, Grunt 0..2 (int), Attack 0..2 (int), Blend 0..1, Bass -20..20, LoMidFreq 0..2 (int), LoMid -15..15, HiMidFreq 0..2 (int), HiMid -15..15, Treble -20..20, Master 0..1, ChVol 0..1
- AMP · `amp-studio` (STUDIO): Gain 0..1, Drive 0..1, Bass 0..1, Mid 0..1, Treble 0..1, Ch Vol 0..1, Master 0..1, Mid Freq 0..1
- AMP · `amp-deep` (DEEP): Drive 0..1, Bass 0..1, Mid 0..1, HighMid 0..1, Treble 0..1, ChVol 0..1, Master 0..1, Sag 0..1, Voice 0..4 (int)

Answer format (example):
{
  "nombre": "Livin' On A Prayer",
  "tempo": 122,
  "bloques": {
    "GATE": { "on": true,  "modelo": "gate",         "valores": { "Threshold": -55 } },
    "COMP": { "on": true,  "modelo": "comp-optical", "valores": { "Compression": 0.4 } },
    "AMP":  { "on": true,  "modelo": "amp-grit",     "valores": { "Drive": 0.42, "Bass": 0.68, "Mid": 0.55, "Treble": 0.44, "ChVol": 0.75, "Master": 0.9 } },
    "CAB":  { "on": true,  "modelo": "cab-4x10",     "valores": {} }
  }
}

Song: <ARTIST - SONG, which part, playing style (fingers, pick, slap)>
Optional, preset from another app to translate: <paste its chain and values here>
```

## Examples: three songs

[`presets/song-examples.json`](presets/song-examples.json), ready to import (**Abrir archivo**):

| Song | Tone | Status |
|---|---|---|
| Livin' On A Prayer | clean, GRIT amp, optical comp, big low end | ✅ tested on the pedal (as a `.pxp2` preset) |
| (I Just) Died In Your Arms | clean and fat, highs rolled off | not tested yet |
| Knockin' On Heaven's Door | GRIT pushed harder, no comp | not tested yet |

They're starting points, not exact copies of the recordings. The cab block isn't mapped yet, so it's shown but not sent.

## Notes

- The AI can be wrong: check the result by ear and adjust the knobs. Your ears have the last word.
- Only mapped models are in the catalog (gate, compressors, synths, amps). When DIST, cab and MOD/DLY get mapped,
  they can be added to the list.
- GP Tone Builder and Valeton are trademarks of their owners; they're mentioned only as the example that was used.
