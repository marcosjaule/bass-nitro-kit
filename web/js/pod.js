// Conexión real con la POD Express Bass por USB (Web MIDI, Chrome).
// Protocolo en ../../docs/protocol.md. Sólo se mandan los parámetros con código conocido.
import { t } from "./i18n.js";

const CABECERA = [0xF0, 0x00, 0x01, 0x0C, 0x25, 0x07, 0x4D, 0x00];
const NUM_BLOQUE = { GATE: 0, AMP: 2, CAB: 3, COMP: 4, SYNTH: 5 };
// Códigos de parámetro. Van por modelo (el mismo nombre puede tener otro código en otro modelo:
// Mix es 139 en el OPTICAL y 363 en el LA). Los de "bloque" valen para cualquier modelo del bloque.
const CODIGOS_BLOQUE = {
  GATE: { Threshold: 601, Decay: 357, Level: 138 },
  AMP: { Drive: 1, Bass: 17, Mid: 18 },
};
const CODIGOS_MODELO = {
  "comp-optical": { Compression: 649, Release: 635, Blend: 139, Level: 138 },                    // OPTICAL
  "comp-la": { PeakReduction: 639, Gain: 99, Type: 642, Emphasis: 646, Mix: 363, Level: 138 }, // LA
  "comp-deluxe": { Threshold: 601, Ratio: 628, Attack: 137, Release: 635, Mix: 363, Level: 138, Knee: 637 }, // DELUXE
  "synth-octave": { Normal: 551, Octave: 626, Level: 138, Tone: 198 }, // SYNTH · OCTAVE
  "synth-string": { TempoSync1: 351, Speed: 431, SyncSelect1: 352, Freq: 621, Attack: 137, Pitch: 622, Mix: 363, Level: 138 }, // SYNTH · STRING (leído)
  "amp-grit": { Drive: 1, Bass: 17, Mid: 18, MidFreq: 130, Treble: 19, ChVol: 23, Master: 26, Sag: 27, Hum: 28, Ripple: 29, Bias: 30, BiasX: 31 }, // AMP · GRIT (probado)
  "amp-vintage": { "Norm Drive": 117, Bass: 17, Mid: 18, Treble: 19, Bright: 118, ChVol: 23, Master: 26, Sag: 27, Hum: 28, Ripple: 29, Bias: 30, BiasX: 31 }, // AMP · VINTAGE (probado)
  "amp-punch": { Drive: 1, Bass: 17, LowMid: 110, HighMid: 90, Treble: 19, ChVol: 23, Master: 26, Boost: 111, Contour: 112 }, // AMP · PUNCH (probado)
  "amp-modern": { Drive: 1, Level: 138, Grunt: 136, Attack: 137, Blend: 139, Bass: 17, LoMidFreq: 153, LoMid: 159, HiMidFreq: 161, HiMid: 85, Treble: 19, Master: 26, ChVol: 23 }, // AMP · MODERN (probado; EQ en dB reales)
  "amp-deep": { Drive: 1, Bass: 17, Mid: 18, HighMid: 90, Treble: 19, ChVol: 23, Master: 26, Sag: 27, Voice: 61 }, // AMP · DEEP
  "amp-studio": { Gain: 99, Drive: 1, Bass: 17, Mid: 18, Treble: 19, "Ch Vol": 25, Master: 26, "Mid Freq": 103 }, // AMP · STUDIO (probado; ojo Ch Vol 25, no 23)
  "amp-round": { Drive: 1, Bass: 17, LowMid: 110, HighMid: 90, Treble: 19, ChVol: 23, Master: 26, Sag: 27, Hum: 28, Ripple: 29, Bias: 30, BiasX: 31 }, // AMP · ROUND (probado)
  "synth-mutant": { Mode: 440, Peak: 616, Gain: 99, Range: 617, Drive: 1, Mix: 363, Level: 138 }, // SYNTH · MUTANT (leído)
  "synth-growl": { TempoSync1: 351, Speed: 431, SyncSelect1: 352, Freq: 621, Q: 624, Pitch: 622, Mix: 363, Level: 138 }, // SYNTH · GROWL
  "comp-limiter": { Gain: 99, Threshold: 601, Ratio: 628, Attack: 137, Release: 635, Level: 138, Knee: 637, Mix: 363 }, // LIMITER
};
// Tipo de dato en el mensaje: 4 = float (por defecto), 3 = llave on/off, 2 = selector (entero).
// Depende del modelo: el Ratio (628) es selector en el DELUXE pero perilla (float) en el LIMITER.
const TIPOS = { "comp-la": { 642: 3 }, "comp-deluxe": { 628: 2 }, "synth-growl": { 351: 3, 352: 2 }, "synth-string": { 351: 3, 352: 2 }, "synth-mutant": { 440: 2, 617: 3, 1: 3 }, "amp-grit": { 130: 2 }, "amp-vintage": { 118: 3 }, "amp-punch": { 112: 3 }, "amp-modern": { 136: 2, 137: 2, 153: 2, 161: 2 }, "amp-deep": { 61: 2 } };
const codigo = (bloque, modelo, id) => CODIGOS_MODELO[modelo]?.[id] ?? CODIGOS_BLOQUE[bloque]?.[id];
// Códigos de modelo (los mismos que en los .pxp2)
const MODELOS = {
  "comp-optical": 650, "comp-la": 648, "comp-limiter": 655, "comp-deluxe": 638, "synth-octave": 627, "synth-string": 623, "synth-growl": 625, "synth-mutant": 620,
  "amp-round": 124, "amp-grit": 128, "amp-vintage": 114, "amp-punch": 105, "amp-studio": 98, "amp-modern": 135, "amp-deep": 83,
  "cab-1x15": 310, "cab-4x10": 313,
};

let entrada = null, alConfirmar = () => {};
let salida = null, contador = 0, latido = null, alCambiar = () => {};
const pendientes = new Map();   // "bloque:param:tipo" → valor (se manda el último, ~60 por segundo)
let programado = false;

function empaquetar(raw) {
  const out = [];
  for (let g = 0; g < raw.length; g += 7) {
    const d = raw.slice(g, g + 7); let h = 0;
    d.forEach((b, i) => { if (b & 0x80) h |= 1 << (6 - i); });
    out.push(h, ...d.map((b) => b & 0x7F));
  }
  return out;
}
function mensaje(tipo, raw) {
  const n = contador; contador = (contador + 1) & 0x7F;
  return [...CABECERA, n, 0x00, 0x00, tipo, ...empaquetar(raw), 0xF7];
}
function bytesU32(...ns) { const b = new DataView(new ArrayBuffer(ns.length * 4)); ns.forEach((n, i) => b.setUint32(i * 4, n, true)); return [...new Uint8Array(b.buffer)]; }
function bytesF32(v) { const b = new DataView(new ArrayBuffer(4)); b.setFloat32(0, v, true); return [...new Uint8Array(b.buffer)]; }

function mandarParametro(bloque, param, tipo, valor) {
  salida.send(mensaje(0x07, [0x0A, 0, 0, 0, 0x10, 0, 0, 0, 0, 0, 0, 0, 0, 0]));
  salida.send(mensaje(0x0F, [...bytesU32(bloque, param, tipo), ...(tipo === 4 ? bytesF32(valor) : bytesU32(Math.round(valor))), 0, 0, 0, 0, 0]));
}
function vaciar() {
  programado = false;
  if (!salida) return;
  for (const [k, v] of pendientes) { const [b, p, t] = k.split(":").map(Number); mandarParametro(b, p, t, v); }
  pendientes.clear();
}

export const conectada = () => !!salida;
export const tieneCodigo = (bloque, modelo, id) => codigo(bloque, modelo, id) !== undefined;

function desempaquetar(p) {
  const out = [];
  for (let g = 0; g < p.length; g += 8) {
    const h = p[g];
    p.slice(g + 1, g + 8).forEach((b, i) => out.push(b | (h & (1 << (6 - i)) ? 0x80 : 0)));
  }
  return new DataView(new Uint8Array(out).buffer);
}
const NOMBRE_BLOQUE = Object.fromEntries(Object.entries(NUM_BLOQUE).map(([k, v]) => [v, k]));
// Aviso de la pedalera "valor aplicado" (tipo 01 07): bloque, parámetro y valor.
function recibir(e) {
  const m = [...e.data];
  if (m[0] !== 0xF0 || m[10] !== 0x01 || m[11] !== 0x07 || m.length < 40) return;
  const d = desempaquetar(m.slice(12, -1));
  const b = NOMBRE_BLOQUE[d.getUint32(8, true)], cod = d.getUint32(12, true), v = d.getFloat32(20, true);
  const todos = [...Object.values(CODIGOS_MODELO), CODIGOS_BLOQUE[b] || {}];
  const id = todos.map((t) => Object.entries(t).find(([, c]) => c === cod)?.[0]).find(Boolean);
  alConfirmar({ bloque: b ?? d.getUint32(8, true), id: id ?? cod, valor: v });
}

export async function conectar(aviso, confirmar = () => {}) {
  alCambiar = aviso; alConfirmar = confirmar;
  if (!navigator.requestMIDIAccess) throw new Error(t("Este navegador no tiene Web MIDI (usá Chrome)."));
  const acceso = await navigator.requestMIDIAccess({ sysex: true });
  const buscar = () => [...acceso.outputs.values()].find((o) => /POD Express/i.test(o.name)) || null;
  const buscarEntrada = () => [...acceso.inputs.values()].find((i) => /POD Express/i.test(i.name)) || null;
  salida = buscar();
  if (entrada) entrada.onmidimessage = null;
  entrada = buscarEntrada(); if (entrada) entrada.onmidimessage = recibir;
  acceso.onstatechange = () => {
    salida = buscar(); const nueva = buscarEntrada();
    if (nueva && nueva !== entrada) { entrada = nueva; entrada.onmidimessage = recibir; }
    alCambiar(!!salida);
  };
  if (!salida) throw new Error(t("No encuentro la POD Express por USB. ¿Está conectada y prendida?"));
  clearInterval(latido);
  latido = setInterval(() => salida && salida.send(mensaje(0x07, [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0])), 5000);
  alCambiar(true);
  return salida.name;
}

// Llamar cada vez que cambia un valor en el simulador. Devuelve true si se manda a la pedalera.
export function enviar(bloque, id, valor, modelo) {
  const cod = codigo(bloque, modelo, id);
  if (!salida || cod === undefined) return false;
  pendientes.set(`${NUM_BLOQUE[bloque]}:${cod}:${TIPOS[modelo]?.[cod] ?? 4}`, valor);
  if (!programado) { programado = true; setTimeout(vaciar, 16); }
  return true;
}

// Cambia el modelo de un bloque (orden 8: anuncio + bloque y modelo). Devuelve true si se mandó.
const NINGUNO = 607;   // modelo vacío ("NONE"): así se apaga un bloque de efecto
const NINGUNO_BLOQUE = { AMP: 82 };   // el amp usa su propio "NONE" (82); la pedalera apaga también el gabinete
export function cambiarModelo(bloque, id) {
  const cod = id === null ? (NINGUNO_BLOQUE[bloque] ?? NINGUNO) : MODELOS[id], b = NUM_BLOQUE[bloque];
  if (!salida || cod === undefined || b === undefined) return false;
  vaciar();
  salida.send(mensaje(0x07, [0x08, 0, 0, 0, 0x08, 0, 0, 0, 0, 0, 0, 0, 0, 0]));
  salida.send(mensaje(0x07, [...bytesU32(b, cod), 0, 0, 0, 0, 0, 0]));
  return true;
}

// Prender (con su modelo y sus valores) o apagar (modelo vacío) un bloque.
export function prenderBloque(bloque, bl) {
  if (!bl.on) return ["COMP", "SYNTH", "AMP"].includes(bloque) && cambiarModelo(bloque, null);   // probado en comp, synth y amp
  const ok = cambiarModelo(bloque, bl.modelo);
  if (ok) for (const [id, v] of Object.entries(bl.valores)) enviar(bloque, id, v, bl.modelo);   // al cambiar de modelo la pedalera vuelve a fábrica
  return ok;
}

// Manda todos los valores conocidos del preset (al conectar o al cambiar de preset).
export function enviarTodo(bloques) {
  for (const [b, bl] of Object.entries(bloques)) for (const [id, v] of Object.entries(bl.valores || {})) enviar(b, id, v, bl.modelo);
}
