# Tonos de canciones con IA (en desarrollo)

> 🚧 **En desarrollo.** La importación ya anda en el controlador web; mandar el preset completo a la pedalera al
> cambiar de preset está escrito pero todavía no se probó con el equipo.

La idea: pedirle a una IA el sonido de bajo de un tema, que lo devuelva **en el formato que entiende Bass Nitro Kit**,
pegarlo en el controlador y que vaya directo a la pedalera por MIDI. Sin el límite de 21 lugares: los presets quedan
en el controlador.

🇬🇧 [English version](../ai-prompt.md)

## Cómo se usa

1. Copiá el prompt de abajo en ChatGPT (o cualquier chat de IA) y completá el tema al final.
2. Opcional: si otra app ya te dio un tono (por ejemplo una app "tone builder" de otra pedalera), pegale también la
   cadena y los valores. Así la IA **traduce** un preset concreto en lugar de adivinar. Así se hicieron los tres
   ejemplos de abajo: GP Tone Builder (la app con IA de Valeton) propuso el tono y se tradujo a modelos de la POD.
3. Copiá el JSON que te devuelve, abrí el controlador → **Presets → pegar → Importar**. Con la POD conectada, se manda
   a la pedalera. También acepta archivos (**Abrir archivo**) y listas de presets.

Por qué hace falta el catálogo: sin él, la IA contesta con equipos reales ("un SVT con compresor") en lugar de los
modelos y perillas que tiene la pedalera. Con el catálogo sólo puede usar lo que existe, con rangos válidos.

## El prompt

Está en inglés porque así responde mejor; podés escribir el tema en castellano.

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

## Ejemplos: tres temas

[`presets/song-examples.json`](../presets/song-examples.json), listo para importar (**Abrir archivo**):

| Tema | Sonido | Estado |
|---|---|---|
| Livin' On A Prayer | limpio, amp GRIT, compresor óptico, graves grandes | ✅ probado en la pedalera (como preset `.pxp2`) |
| (I Just) Died In Your Arms | limpio y gordo, agudos recortados | falta probar |
| Knockin' On Heaven's Door | GRIT más saturado, sin compresor | falta probar |

Son puntos de partida, no copias exactas de las grabaciones. El gabinete todavía no está mapeado: se muestra pero no se manda.

## Notas

- La IA se puede equivocar: escuchá el resultado y ajustá las perillas. El oído tiene la última palabra.
- En el catálogo están sólo los modelos mapeados (gate, compresores, synths, amps). Cuando se mapeen DIST, gabinete y
  MOD/DLY se pueden sumar a la lista.
- GP Tone Builder y Valeton son marcas de sus dueños; se nombran sólo como el ejemplo que se usó.
