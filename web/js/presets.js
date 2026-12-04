// Presets de ejemplo. Valores en unidades de la POD (0–1 para perillas comunes, dB…).
// Lo que falta toma el valor de fábrica del catálogo.

const base = (nombre, tempo, b) => ({
  nombre, tempo,
  bloques: {
    "GATE": { on: true, modelo: "gate", valores: {} },
    "COMP": { on: false, modelo: "comp-optical", valores: {} },
    "SYNTH": { on: false, modelo: "synth-octave", valores: {} },
    "DIST": { on: false, modelo: "dist-overdrive", valores: {} },
    "AMP": { on: true, modelo: "amp-grit", valores: {} },
    "CAB": { on: true, modelo: "cab-4x10", valores: {} },
    "MOD/DLY": { on: false, modelo: "mod-chorus", valores: {} },
    ...b,
  },
});

export const PRESETS_INICIALES = [
  base("Limpio con cuerpo", 100, {
    "COMP": { on: true, modelo: "comp-optical", valores: { Compression: 0.4, Release: 0.25, Blend: 1, Level: 0.65 } },
    "AMP": { on: true, modelo: "amp-grit", valores: { Drive: 0.4, Bass: 0.65, Mid: 0.55, Treble: 0.45, ChVol: 0.75, Master: 0.9 } },
  }),
  base("Saturado", 120, {
    "AMP": { on: true, modelo: "amp-modern", valores: {} },
  }),
  base("Octavador funk", 105, {
    "SYNTH": { on: true, modelo: "synth-octave", valores: { Normal: 1, Octave: 0.8 } },
    "AMP": { on: true, modelo: "amp-punch", valores: {} },
  }),
];
