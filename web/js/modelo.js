// Catálogo de modelos, formato de valores, ayudas y asignación de controles.
// Los modelos salen de datos/modelos.json: los mapeados observando los mensajes MIDI (see docs/protocol.md).
// Los que tienen "sinMapear" todavía no tienen códigos: se muestran pero no se mandan a la pedalera.
import { t, segun } from "./i18n.js";

export const BLOQUES = ["GATE", "COMP", "SYNTH", "DIST", "AMP", "CAB", "MOD/DLY"];
export const COLOR_BLOQUE = {
  "GATE": "var(--c-gate)", "COMP": "var(--c-comp)", "SYNTH": "var(--c-synth)", "DIST": "var(--c-dist)",
  "AMP": "var(--c-amp)", "CAB": "var(--c-cab)", "MOD/DLY": "var(--c-mod)",
};

// El gate de la POD es fijo (no tiene modelos para elegir).
const GATE = {
  bloque: "GATE", id: "gate", nombre: "NOISE GATE", codigo: null,
  params: [
    { id: "Threshold", nombre: "Threshold", codigo: 601, tipo: "perilla", min: -96, max: 0, def: -48 },
    { id: "Decay", nombre: "Decay", codigo: 357, tipo: "perilla", min: 0.01, max: 1, def: 0.5, escala10: true },
    { id: "Level", nombre: "Level", codigo: 138, tipo: "perilla", min: -60, max: 6, def: 0 },
  ],
};

export const SUBDIVISIONES = ["Whole", "1/2 •", "1/2", "1/2 T", "1/4 •", "1/4", "1/4 T", "1/8 •", "1/8", "1/8 T",
  "1/16 •", "1/16", "1/16 T", "1/32 •", "1/32", "1/32 T", "1/64 •", "1/64", "1/64 T"];
// Duración de cada subdivisión en negras (para dibujar el delay sobre el tempo)
export const SUBDIV_NEGRAS = [4, 3, 2, 4/3, 1.5, 1, 2/3, 0.75, 0.5, 1/3, 0.375, 0.25, 1/6, 0.1875, 0.125, 1/12, 0.09375, 0.0625, 1/24];

let catalogo = [];

export async function cargarCatalogo() {
  const r = await fetch("datos/modelos.json");
  const d = await r.json();
  catalogo = [GATE, ...d.modelos];
  return catalogo;
}

export const modelosDe = (bloque) => catalogo.filter((m) => m.bloque === bloque);
export const modelo = (id) => catalogo.find((m) => m.id === id);
export const valoresDeFabrica = (m) => Object.fromEntries(m.params.map((p) => [p.id, p.def]));

export const normal = (p, v) => (p.max === p.min ? 0 : (v - p.min) / (p.max - p.min));
export const desdeNormal = (p, n) => {
  const v = p.min + Math.max(0, Math.min(1, n)) * (p.max - p.min);
  return p.entero || p.tipo !== "perilla" ? Math.round(v) : v;
};

const esDb = (p) => ["Level", "Threshold", "Headroom", "Gain", "DriveLevel"].includes(p.id) && p.min < 0;

export function formato(p, v) {
  if (v === undefined || v === null) return "—";
  if (p.id === "SyncSelect1") return SUBDIVISIONES[Math.round(v) - 1] || "—";
  if (p.tipo === "llave") {
    if (p.id === "TempoSync1") return t(v ? "Con tempo" : "Libre");
    return t(v ? "Sí" : "No");
  }
  if (p.tipo === "selector") return t("{a} de {b}", { a: Math.round(v - p.min) + 1, b: p.max - p.min + 1 });
  if (p.id === "LowCut" || p.id === "HighCut") return v >= 1000 ? `${(v / 1000).toFixed(1)} kHz` : `${Math.round(v)} Hz`;
  if (p.id === "Time") return `${Math.round(v * 1000)} ms`;
  if (esDb(p)) return `${v.toFixed(1)} dB`;
  if (p.escala10 || (p.min === 0 && p.max === 1)) return (v * 10).toFixed(1);
  if (p.unidad === "Hz") return `${v.toFixed(2)} Hz`;
  if (p.id === "Attack") return `${(v * 1000).toFixed(1)} ms`;
  if (p.id === "Release" && p.max > 1) return `${v.toFixed(2)} s`;
  if (p.id === "Knee") return `${v.toFixed(1)} dB`;
  return Math.abs(v) >= 10 ? v.toFixed(0) : v.toFixed(2);
}

// Asignación de controles físicos: perillas P1..P8 (+ página 2) y funciones F1..F4.
export function asignar(m, valores) {
  const sync = m.params.find((p) => p.id === "TempoSync1");
  const conTempo = sync && valores[sync.id] === 1;
  // Con SYNC, la subdivisión (Note) ocupa la perilla del tiempo: Time en el delay, Speed o Rate en el resto.
  const deTiempo = sync ? ["Time", "Speed", "Rate"].find((id) => m.params.some((p) => p.id === id)) : null;
  const oculto = sync ? (conTempo ? deTiempo : "SyncSelect1") : null;
  const perillas = [], avanzadas = [], funciones = [];
  for (const p of m.params) {
    if (p.tipo === "perilla") {
      if (p.id === oculto) continue;
      (p.avanzado ? avanzadas : perillas).push(p);
    } else {
      funciones.push(p);
    }
  }
  const pag1 = perillas.slice(0, 8);
  const pag2 = [...perillas.slice(8), ...avanzadas].slice(0, 8);
  return { paginas: pag2.length ? [pag1, pag2] : [pag1], funciones: funciones.slice(0, 4) };
}

// Una línea de ayuda por perilla (lo que aparece con 💡)
const AYUDA = {
  Threshold: "Umbral: a partir de qué nivel actúa. Más bajo = actúa sobre más notas.",
  Decay: "Cuánto tarda la puerta en cerrar. Corto corta seco; largo deja respirar las notas.",
  Drive: "Cuánto empujás la entrada. Más = más saturación y más compresión natural.",
  Gain: "Ganancia: cuánta señal entra al efecto. Más = más saturación.",
  Bass: "Graves. Subilos para cuerpo; demasiado, y se embarra con el bombo.",
  Mid: "Medios: es lo que hace que el bajo se escuche en la banda.",
  LowMid: "Medios graves: calidez y cuerpo.", HighMid: "Medios agudos: ataque y definición.",
  LoMid: "Medios graves: calidez y cuerpo.", HiMid: "Medios agudos: ataque y definición.",
  Treble: "Agudos: el brillo y el chasquido de la púa o los dedos.",
  ChVol: "Volumen del canal: emparejá el nivel entre presets.",
  Master: "No es sólo volumen: alto, la etapa de potencia satura y engorda el sonido.",
  Sag: "Cuánto «cede» la fuente: más = respuesta más blanda y comprimida.",
  Hum: "Zumbido de la red eléctrica, de fondo, para realismo.",
  Ripple: "Ondulación de la fuente: un toque de suciedad valvular.",
  Bias: "Punto de trabajo de las válvulas: más frío o más caliente.", BiasX: "Cómo cambia el bias cuando le pegás fuerte.",
  Tone: "Tono: más brillante hacia la derecha, más oscuro hacia la izquierda.",
  Level: "Nivel de salida del bloque. Emparejalo con el sonido sin el efecto.",
  Mix: "Mezcla entre la señal original y la del efecto.",
  Blend: "Mezcla la señal limpia con la procesada: en el bajo conserva los graves.",
  Rate: "Velocidad de la modulación.", Depth: "Profundidad: cuánto se nota la modulación.",
  SyncSelect1: "Subdivisión del tempo: el efecto acompaña al tema.",
  Feedback: "Cuántas veces se repite. Más alto = las repeticiones tardan más en apagarse.",
  Time: "Tiempo entre repeticiones.",
  Compression: "Cuánto comprime: más = notas más parejas y más sustain.",
  PeakReduction: "Cuánto baja los picos.", Release: "Cuánto tarda en soltar después de comprimir.",
  Attack: "Cuánto tarda en empezar a comprimir: lento deja pasar el golpe inicial.",
  Ratio: "Relación: por cada X dB sobre el umbral, sale 1. Más alto = más parejo.",
  Knee: "Rodilla: suave = entra de a poco; dura = entra de golpe.",
  Octave: "Nivel de la octava de abajo.", Normal: "Nivel de tu señal original.",
  Presence: "Presencia: agudos altos, el aire del sonido.",
  Sustain: "Sustain del fuzz: cuánto se sostiene y se satura.",
  Spread: "Apertura estéreo.", Regen: "Realimentación: hace más marcado el efecto.",
  Width: "Ancho del barrido.", Manual: "Punto central del barrido.",
  Headroom: "Margen antes de saturar el efecto.",
  LowCut: "Corta los graves más bajos del gabinete (limpia el barro).",
  HighCut: "Corta los agudos del gabinete: más bajo = sonido más oscuro.",
  Playback: "Volumen de lo grabado en el looper.", Overdub: "Cuánto se conserva al grabar encima.",
};
const AYUDA_EN = {
  Threshold: "The level where it starts working. Lower = it acts on more notes.",
  Decay: "How long the gate takes to close. Short cuts tight; long lets notes breathe.",
  Drive: "How hard you push the input. More = more grit and natural compression.",
  Gain: "How much signal goes into the effect. More = more saturation.",
  Bass: "Low end. Raise it for weight; too much and it muddies up with the kick.",
  Mid: "Mids: what makes the bass cut through the band.",
  LowMid: "Low mids: warmth and body.", HighMid: "High mids: attack and definition.",
  LoMid: "Low mids: warmth and body.", HiMid: "High mids: attack and definition.",
  Treble: "Highs: the sparkle and click of your pick or fingers.",
  ChVol: "Channel volume: match levels between presets.",
  Master: "Not just volume: turned up, the power amp saturates and fattens the tone.",
  Sag: "How much the power supply «gives». More = softer, more compressed response.",
  Hum: "Mains hum in the background, for realism.",
  Ripple: "Power supply ripple: a touch of tube dirt.",
  Bias: "Tube operating point: colder or hotter.", BiasX: "How the bias shifts when you dig in hard.",
  Tone: "Tone: brighter to the right, darker to the left.",
  Level: "Block output level. Match it to the sound without the effect.",
  Mix: "Balance between the dry signal and the effect.",
  Blend: "Blends the clean and processed signal: on bass it keeps the low end.",
  Rate: "Modulation speed.", Depth: "Depth: how noticeable the modulation is.",
  SyncSelect1: "Tempo subdivision: the effect locks to the song.",
  Feedback: "How many repeats. Higher = the repeats take longer to fade out.",
  Time: "Time between repeats.",
  Compression: "How much it compresses: more = more even notes and more sustain.",
  PeakReduction: "How much it pulls down the peaks.", Release: "How long it takes to let go after compressing.",
  Attack: "How long before it starts compressing: slow lets the initial pluck through.",
  Ratio: "For every X dB over the threshold, 1 comes out. Higher = more even.",
  Knee: "Knee: soft = eases in gradually; hard = kicks in all at once.",
  Octave: "Level of the octave below.", Normal: "Level of your original signal.",
  Presence: "Presence: upper highs, the air in the tone.",
  Sustain: "Fuzz sustain: how long it holds and how much it saturates.",
  Spread: "Stereo width.", Regen: "Regeneration: makes the effect more pronounced.",
  Width: "Sweep width.", Manual: "Center point of the sweep.",
  Headroom: "Headroom before the effect starts to clip.",
  LowCut: "Cuts the cabinet's deepest lows (cleans up the mud).",
  HighCut: "Cuts the cabinet's highs: lower = darker tone.",
  Playback: "Volume of what the looper recorded.", Overdub: "How much is kept when you overdub.",
};
export const ayuda = (p) => (p ? segun(AYUDA[p.id], { en: AYUDA_EN[p.id] }) || "" : "");
