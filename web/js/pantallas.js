// Dibuja la pantalla de 800×480 (SVG) según el bloque y el modelo elegidos.
// Los colores salen de variables CSS del tema (por eso se usan en style="…", no en atributos).
import { BLOQUES, COLOR_BLOQUE, normal, formato, ayuda, SUBDIV_NEGRAS, modelo as buscarModelo } from "./modelo.js";
import { textoModelo, renglones } from "./textos.js";
import { t as tr } from "./i18n.js";   // "t" se usa mucho como variable local (tiempo)

const W = 800, H = 480;
const T = "var(--texto)", TEN = "var(--tenue)", LIN = "var(--linea)", AC = "var(--acento)";
const r1 = (n) => Math.round(n * 10) / 10;

// ---------- utilidades de dibujo
function arco(cx, cy, r, a0, a1) {
  const p = (a) => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)];
  const [x0, y0] = p(a0), [x1, y1] = p(a1);
  return `M${r1(x0)} ${r1(y0)} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${r1(x1)} ${r1(y1)}`;
}
const txt = (x, y, s, { tam = 12, color = T, peso = 400, anc = "start", esp = 0 } = {}) =>
  `<text x="${r1(x)}" y="${r1(y)}" font-size="${tam}" font-weight="${peso}" text-anchor="${anc}" letter-spacing="${esp}" style="fill:${color}">${s}</text>`;
const caja = (x, y, w, h, extra = "") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" style="fill:rgba(127,127,127,.06);stroke:${LIN}" ${extra}/>`;
const linea = (pts, color, ancho = 2.5, extra = "") =>
  `<path d="M${pts.map(([a, b]) => `${r1(a)} ${r1(b)}`).join(" L")}" style="fill:none;stroke:${color};stroke-width:${ancho};stroke-linejoin:round" ${extra}/>`;

// Perilla dibujada en la pantalla (arco del valor + aguja)
function perillaPantalla(cx, cy, r, n, etiqueta, valorTxt, color, tag) {
  const a0 = 135, a1 = 135 + 270 * n;
  const ang = a1 * Math.PI / 180;
  return `<path d="${arco(cx, cy, r + 7, 135, 405)}" style="fill:none;stroke:rgba(127,127,127,.25);stroke-width:4;stroke-linecap:round"/>
    ${n > 0.002 ? `<path d="${arco(cx, cy, r + 7, a0, a1)}" style="fill:none;stroke:${color};stroke-width:4;stroke-linecap:round"/>` : ""}
    <circle cx="${cx}" cy="${cy}" r="${r}" style="fill:#151618;stroke:#000"/>
    <line x1="${r1(cx + r * .2 * Math.cos(ang))}" y1="${r1(cy + r * .2 * Math.sin(ang))}" x2="${r1(cx + r * .85 * Math.cos(ang))}" y2="${r1(cy + r * .85 * Math.sin(ang))}" style="stroke:#fff;stroke-width:2.5;stroke-linecap:round"/>
    ${txt(cx, cy + r + 21, etiqueta, { tam: 10.5, peso: 800, anc: "middle", color: "#fff", esp: .6 })}
    ${txt(cx, cy + r + 34, `${tag} · ${valorTxt}`, { tam: 10, anc: "middle", color: "rgba(255,255,255,.7)" })}`;
}

// ---------- encabezado finito: el bloque y el modelo ya se ven en los hexágonos y en la fila de modelos
function encabezado(c) {
  const { estado } = c;
  let s = `<rect x="0" y="0" width="${W}" height="30" style="fill:rgba(127,127,127,.07)"/>`;
  s += txt(14, 20, `${String(estado.indice + 1).padStart(2, "0")} · ${esc(tr(estado.preset.nombre).toUpperCase())}`, { tam: 12.5, color: TEN, esp: 1.5, peso: 700 });
  s += txt(W - 14, 20, `♩ ${estado.preset.tempo} BPM${c.paginas > 1 ? tr(" · pág. {a}/{b}", { a: c.pagina + 1, b: c.paginas }) : ""}`, { tam: 12.5, color: TEN, anc: "end" });
  return s;
}
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// ---------- pie: ayuda de la última perilla tocada
function pie(c) {
  const p = c.ultima;
  if (c.opciones.ayuda && p && ayuda(p)) {
    return `<rect x="0" y="446" width="${W}" height="34" style="fill:rgba(127,127,127,.08)"/>` +
      txt(14, 468, `💡 <tspan font-weight="800" style="fill:${COLOR_BLOQUE[c.bloque]}">${p.nombre}</tspan>  ${ayuda(p)}`, { tam: 12.5, color: T });
  }
  return txt(14, 468, tr("P = perilla · F = botón de función") + (c.paginas > 1 ? tr(" · PÁGINA cambia a los ajustes finos") : ""), { tam: 11.5, color: TEN });
}

// ---------- explicación del efecto (qué imita y cómo usarlo)
function explicacion(c, x, y, w, h) {
  const col = COLOR_BLOQUE[c.bloque];
  const titulo = c.m.sinMapear ? tr("TODAVÍA SIN MAPEAR · SÓLO SE MUESTRA") : `${c.bloque} · ${c.m.nombre}`;
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" style="fill:rgba(127,127,127,.08);stroke:${LIN}"/>`;
  s += `<rect x="${x}" y="${y + 10}" width="4" height="${h - 20}" rx="2" style="fill:${col}"/>`;
  s += txt(x + 16, y + 21, esc(titulo), { tam: 10.5, peso: 800, color: col, esp: 1 });
  const maxL = Math.floor((h - 34) / 17);
  renglones(textoModelo(c.m.id), Math.floor((w - 30) / 5.75)).slice(0, maxL)
    .forEach((l, i) => { s += txt(x + 16, y + 41 + i * 17, esc(l), { tam: 12.2, color: T }); });
  return s;
}

// ---------- perillas "de verdad" (para los frentes de amp y pedal)
function perillaReal(cx, cy, r, nv, tipo, tinta) {
  const ang = (135 + 270 * nv) * Math.PI / 180;
  const P = (k) => `${r1(cx + k * Math.cos(ang))}" y1="${r1(cy + k * Math.sin(ang))}`;
  const Q = (k) => `${r1(cx + k * Math.cos(ang))}" y2="${r1(cy + k * Math.sin(ang))}`;
  const aguja = (k0, k1, color, ancho = 2.6) => `<line x1="${P(k0)}" x2="${Q(k1)}" style="stroke:${color};stroke-width:${ancho};stroke-linecap:round"/>`;
  let s = "";
  for (let k = 0; k <= 10; k++) {
    const a = (135 + 27 * k) * Math.PI / 180, l = k % 5 === 0 ? 9 : 7;
    s += `<line x1="${r1(cx + (r + 4) * Math.cos(a))}" y1="${r1(cy + (r + 4) * Math.sin(a))}" x2="${r1(cx + (r + l) * Math.cos(a))}" y2="${r1(cy + (r + l) * Math.sin(a))}" style="stroke:${tinta};stroke-width:1.3;opacity:.7"/>`;
  }
  s += `<circle cx="${r1(cx + 1.5)}" cy="${r1(cy + 3)}" r="${r + 1}" style="fill:rgba(0,0,0,.45)"/>`;
  const estrias = `<circle cx="${cx}" cy="${cy}" r="${r - 1.2}" style="fill:none;stroke:rgba(255,255,255,.13);stroke-width:2.2;stroke-dasharray:1.1 2.1"/>`;
  if (tipo === "cromo") {
    s += `<circle cx="${cx}" cy="${cy}" r="${r}" style="fill:url(#perillaNegra);stroke:#000"/>${estrias}<circle cx="${cx}" cy="${cy}" r="${r1(r * .7)}" style="fill:url(#metal);stroke:#444"/>` + aguja(r * .15, r * .66, "#1a1a1a", 2.4);
  } else if (tipo === "crema") {
    s += `<circle cx="${cx}" cy="${cy}" r="${r}" style="fill:url(#crema);stroke:#6d6556"/>` + aguja(r * .2, r * .9, "#111", 2.6);
  } else if (tipo === "faldon") {
    s += `<circle cx="${cx}" cy="${cy}" r="${r}" style="fill:url(#perillaNegra);stroke:#000"/>${estrias}<circle cx="${cx}" cy="${cy}" r="${r1(r * .55)}" style="fill:url(#metal);stroke:#333"/>` + aguja(r * .6, r * .98, "#f2f2f2", 2.4);
  } else if (tipo === "negraPlata") {
    s += `<circle cx="${cx}" cy="${cy}" r="${r}" style="fill:url(#perillaNegra);stroke:#000"/>${estrias}<circle cx="${cx}" cy="${cy}" r="${r1(r * .45)}" style="fill:url(#metal);stroke:#222"/>` + aguja(r * .5, r * .95, "#fff", 2.6);
  } else {
    s += `<circle cx="${cx}" cy="${cy}" r="${r}" style="fill:url(#perillaNegra);stroke:#000"/>${tipo === "chica" ? "" : estrias}` + aguja(r * .2, r * .9, "#fff", 2.4);
  }
  return s;
}

// Llavecita de palanca (para las funciones F1–F4)
function llave(x, y, on, tinta) {
  return `<circle cx="${x}" cy="${y}" r="6.5" style="fill:url(#metal);stroke:#333"/>` +
    `<line x1="${x}" y1="${y}" x2="${x + (on ? 7 : -7)}" y2="${y - 9}" style="stroke:#ddd;stroke-width:3.4;stroke-linecap:round"/>` +
    `<circle cx="${x + (on ? 7 : -7)}" cy="${y - 9}" r="2.4" style="fill:#f4f4f4"/>`;
}
function tornillo(x, y) {
  return `<circle cx="${x}" cy="${y}" r="4.2" style="fill:url(#metal);stroke:rgba(0,0,0,.5)"/><line x1="${x - 2.6}" y1="${y + 1.5}" x2="${x + 2.6}" y2="${y - 1.5}" style="stroke:#444;stroke-width:1.2"/>`;
}

// ---------- pedal visto de arriba, con la cara del pedal que imita
const ESTILO_PEDAL = {
  "synth-octave": { cuerpo: "#2c4196", texto: "#fff", perilla: "negra", acabado: "martillado" },
  "synth-growl": { cuerpo: "#5b34b0", texto: "#fff", perilla: "negra", acabado: "martillado" },
  "synth-string": { cuerpo: "#3a4352", texto: "#e9eef5", perilla: "negra", acabado: "liso" },
  "synth-mutant": { cuerpo: "#a3abb0", texto: "#15301f", perilla: "negra", acabado: "cepillado" },
  "comp-optical": { cuerpo: "#1c1c1f", texto: "#f1f1f1", perilla: "cromo", acabado: "martillado" },
  "comp-la": { cuerpo: "#8f969b", texto: "#151515", perilla: "negra", acabado: "martillado" },
  "comp-deluxe": { cuerpo: "#cfa823", texto: "#141414", perilla: "negra", acabado: "martillado" },
  "comp-limiter": { cuerpo: "#202224", texto: "#e8e8e8", perilla: "negra", acabado: "cepillado" },
  "mod-chorus": { cuerpo: "#4f9ec6", texto: "#fff", perilla: "negra", acabado: "liso" },
  "mod-flanger": { cuerpo: "#2b2d31", texto: "#f0f0f0", perilla: "negra", acabado: "martillado" },
  "mod-phaser": { cuerpo: "#f06a1d", texto: "#111", perilla: "negra", acabado: "martillado" },
  "mod-delay": { cuerpo: "#1f6db5", texto: "#fff", perilla: "negra", acabado: "martillado" },
  "mod-looper": { cuerpo: "#25557f", texto: "#fff", perilla: "negra", acabado: "martillado" },
  "dist-boost": { cuerpo: "#e8e3d4", texto: "#151515", perilla: "negra", acabado: "martillado" },
  "dist-overdrive": { cuerpo: "#c9a24a", texto: "#1c1406", perilla: "crema", acabado: "cepillado" },
  "dist-distort": { cuerpo: "#b8bcc1", texto: "#111", perilla: "negra", acabado: "cepillado" },
  "dist-fuzz": { cuerpo: "#c6c8cb", texto: "#b3141a", perilla: "negra", acabado: "cepillado" },
};
function pedal(c, x, y, w, h) {
  const e = ESTILO_PEDAL[c.m.id] || { cuerpo: COLOR_BLOQUE[c.bloque], texto: "#111", perilla: "negra", acabado: "martillado" };
  const ps = c.perillas, fs = c.funciones;
  let s = `<rect x="${x + 3}" y="${y + 6}" width="${w}" height="${h}" rx="18" style="fill:rgba(0,0,0,.55)"/>`;
  // jacks a los costados
  for (const jx of [x - 7, x + w - 1]) s += `<rect x="${jx}" y="${y + 70}" width="8" height="30" rx="2" style="fill:url(#metal)"/><rect x="${jx}" y="${y + 120}" width="8" height="30" rx="2" style="fill:url(#metal)"/>`;
  s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" style="fill:${e.cuerpo}" ${e.acabado === "liso" ? "" : `filter="url(#${e.acabado})"`}/>`;
  s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" style="fill:url(#sombraPedal)"/>`;
  s += `<rect x="${x + 1.5}" y="${y + 1.5}" width="${w - 3}" height="${h - 3}" rx="17" style="fill:none;stroke:rgba(255,255,255,.22);stroke-width:1.5"/>`;
  s += tornillo(x + 13, y + 13) + tornillo(x + w - 13, y + 13) + tornillo(x + 13, y + h - 13) + tornillo(x + w - 13, y + h - 13);
  // perillas
  const cols = ps.length <= 3 ? ps.length || 1 : ps.length === 4 ? 2 : ps.length <= 6 ? 3 : 4;
  const filas = Math.ceil(ps.length / cols) || 1;
  const topeF = y + h - 128 - fs.length * 22;
  const altoFila = Math.min(96, (topeF - y - 24) / filas);
  const r = cols >= 4 ? 15 : ps.length <= 2 || ps.length === 4 ? 23 : 19;
  ps.forEach((p, i) => {
    const cx = x + w * ((i % cols) + .5) / cols;
    const cy = y + 26 + r + Math.floor(i / cols) * altoFila;
    s += perillaReal(cx, cy, r, normal(p, c.v[p.id]), e.perilla, e.texto);
    s += txt(cx, cy + r + 22, esc(p.nombre.toUpperCase().slice(0, 9)), { tam: 9.5, peso: 800, anc: "middle", color: e.texto, esp: .5 });
    s += txt(cx, cy + r + 34, `P${i + 1} · ${formato(p, c.v[p.id])}`, { tam: 9, anc: "middle", color: e.texto });
  });
  // funciones: llavecitas de palanca
  fs.forEach((p, i) => {
    const fy = topeF + 14 + i * 22;
    const on = p.tipo === "llave" ? c.v[p.id] === 1 : true;
    s += llave(x + 28, fy + 4, on, e.texto);
    s += txt(x + 44, fy + 8, `F${i + 1} · ${esc(p.nombre)}: <tspan font-weight="800">${formato(p, c.v[p.id])}</tspan>`, { tam: 10, color: e.texto });
  });
  // luz con bisel, nombre y pisada metálica con tuerca
  const ly = y + h - 102;
  s += `<circle cx="${x + w / 2}" cy="${ly}" r="8" style="fill:url(#metal);stroke:#222"/><circle cx="${x + w / 2}" cy="${ly}" r="5" style="fill:${c.on ? "#ff3b30" : "#3a0000"}"/>`;
  if (c.on) s += `<circle cx="${x + w / 2}" cy="${ly}" r="13" style="fill:#ff3b30;opacity:.28"/>`;
  s += txt(x + w / 2, y + h - 70, esc(c.m.nombre), { tam: 20, peso: 900, anc: "middle", color: e.texto, esp: 3 });
  const fx = x + w / 2, fy2 = y + h - 34;
  const hex = Array.from({ length: 6 }, (_, k) => { const a = Math.PI / 6 + k * Math.PI / 3; return `${r1(fx + 22 * Math.cos(a))},${r1(fy2 + 22 * Math.sin(a))}`; }).join(" ");
  s += `<polygon points="${hex}" style="fill:url(#metal);stroke:#333"/><circle cx="${fx}" cy="${fy2}" r="15" style="fill:url(#metal);stroke:#555"/><circle cx="${fx}" cy="${fy2}" r="10" style="fill:none;stroke:rgba(0,0,0,.25);stroke-width:2"/>`;
  return s;
}

// ---------- gráficos por tipo de efecto
const val = (c, ...ids) => { for (const id of ids) if (c.v[id] !== undefined) return c.v[id]; return undefined; };
const n01 = (c, ...ids) => { for (const id of ids) { const p = c.m.params.find((q) => q.id === id); if (p) return normal(p, c.v[id]); } return 0.5; };

function graficoCompresor(c, x, y, w, h) {
  const n = c.m.nombre;
  let thr, ratio = 4, knee = val(c, "Knee") ?? 6;
  if (n === "OPTICAL") thr = -6 - n01(c, "Compression") * 42;
  else if (n === "LA") { thr = -6 - n01(c, "PeakReduction") * 42; ratio = 3; }
  else if (n === "DELUXE") { thr = val(c, "Threshold"); ratio = [1.5, 2, 3, 4, 8, 20][Math.round(val(c, "Ratio") ?? 3)] || 4; }
  else { thr = Math.max(-60, Math.min(0, val(c, "Threshold"))); ratio = val(c, "Ratio") ?? 10; }
  const g = Math.min(h - 30, 250), gx = x + 8, gy = y + 18;
  const P = (i, o) => [gx + g * (i + 60) / 60, gy + g - g * (o + 60) / 60];
  let s = caja(gx, gy, g, g) + txt(gx, gy - 6, tr("ENTRADA → SALIDA (dB)"), { tam: 10, color: TEN, esp: 1.2 });
  for (let d = -48; d < 0; d += 12) { const [X] = P(d, 0), [, Y] = P(0, d); s += `<line x1="${X}" y1="${gy}" x2="${X}" y2="${gy + g}" style="stroke:${LIN}"/><line x1="${gx}" y1="${Y}" x2="${gx + g}" y2="${Y}" style="stroke:${LIN}"/>`; }
  s += linea([P(-60, -60), P(0, 0)], "rgba(127,127,127,.4)", 1.2, 'stroke-dasharray="4 4"');
  const curva = [];
  for (let i = -60; i <= 0; i += .5) {
    let o;
    if (i < thr - knee / 2) o = i; else if (i > thr + knee / 2) o = thr + (i - thr) / ratio;
    else o = i + (1 / ratio - 1) * (i - thr + knee / 2) ** 2 / (2 * knee);
    curva.push(P(i, o));
  }
  s += linea(curva, COLOR_BLOQUE.COMP, 3.2);
  const [tx, ty] = P(thr, thr);
  s += `<line x1="${r1(tx)}" y1="${gy}" x2="${r1(tx)}" y2="${gy + g}" style="stroke:#ff6b6b;stroke-dasharray:3 4"/><circle cx="${r1(tx)}" cy="${r1(ty)}" r="5" style="fill:var(--fondo-pantalla);stroke:${T};stroke-width:2"/>`;
  s += txt(tx + 6, gy + 14, tr("umbral {n} dB", { n: thr.toFixed(0) }), { tam: 10, color: "#ff6b6b", peso: 700 });
  // notas antes / después
  const bx = gx + g + 26, bw = x + w - bx;
  s += txt(bx, gy - 6, tr("TUS NOTAS · ANTES Y DESPUÉS"), { tam: 10, color: TEN, esp: 1.2 });
  const golpes = [-6, -28, -12, -34, -4, -22, -16, -38];
  const paso = bw / golpes.length;
  golpes.forEach((g0, j) => {
    const cmp = g0 < thr ? g0 : thr + (g0 - thr) / ratio;
    const hA = (g0 + 60) * 2.6, hD = Math.min(g, (cmp + 60) * 2.6 + (-thr) * (1 - 1 / ratio) * 1.3);
    const X = bx + j * paso;
    s += `<rect x="${r1(X)}" y="${r1(gy + g - hA)}" width="${r1(paso * .38)}" height="${r1(hA)}" rx="2" style="fill:rgba(127,127,127,.5)"/>`;
    s += `<rect x="${r1(X + paso * .42)}" y="${r1(gy + g - hD)}" width="${r1(paso * .38)}" height="${r1(hD)}" rx="2" style="fill:${COLOR_BLOQUE.COMP}"/>`;
  });
  s += txt(bx, gy + g + 18, tr("gris = sin compresor · color = con compresor · {r}:1", { r: ratio.toFixed(ratio < 10 ? 1 : 0) }), { tam: 10.5, color: TEN });
  return s;
}

function graficoDistorsion(c, x, y, w, h) {
  const d = n01(c, "Gain", "Drive", "Sustain");
  const tipo = c.m.nombre;
  const k = { BOOST: 1 + d * 1.5, OVERDRIVE: 1 + d * 4, DISTORT: 1.5 + d * 6, FUZZ: 3 + d * 14 }[tipo] ?? 1 + d * 4;
  const f = tipo === "FUZZ" ? (t) => Math.max(-1, Math.min(1, k * Math.sin(t))) : (t) => Math.tanh(k * Math.sin(t)) / Math.tanh(k);
  const onda = (ox, oy, ow, oh, fn, color) => {
    const pts = []; for (let i = 0; i <= 160; i++) pts.push([ox + ow * i / 160, oy + oh / 2 - oh / 2 * .88 * fn(2 * Math.PI * 2 * i / 160)]);
    return linea(pts, color, 2.6);
  };
  const ww = (w - 16) / 2, hh = 120;
  let s = caja(x, y + 12, ww, hh) + txt(x + 8, y + 28, tr("ENTRA · tu nota limpia"), { tam: 10, color: TEN });
  s += onda(x + 8, y + 34, ww - 16, hh - 30, Math.sin, "rgba(127,127,127,.8)");
  s += caja(x + ww + 16, y + 12, ww, hh) + txt(x + ww + 24, y + 28, tr("SALE · recortada ({n}%)", { n: Math.round(d * 100) }), { tam: 10, color: TEN });
  s += onda(x + ww + 24, y + 34, ww - 16, hh - 30, f, COLOR_BLOQUE.DIST);
  // armónicos
  const N = 256, xs = Array.from({ length: N }, (_, n) => f(2 * Math.PI * n / N));
  const mags = [];
  for (let k2 = 1; k2 <= 9; k2++) { let re = 0, im = 0; xs.forEach((v, n) => { re += v * Math.cos(2 * Math.PI * k2 * n / N); im += v * Math.sin(2 * Math.PI * k2 * n / N); }); mags.push(Math.hypot(re, im) / (N / 2)); }
  const hy = y + hh + 30, hh2 = h - hh - 40;
  s += caja(x, hy, w, hh2) + txt(x + 8, hy + 16, tr("ARMÓNICOS QUE SE SUMAN · blanco = la nota · color = lo que agrega"), { tam: 10, color: TEN });
  mags.forEach((m, i) => {
    const bh = (hh2 - 38) * Math.sqrt(Math.max(m, 0) / mags[0]);
    const X = x + 24 + i * ((w - 48) / 9);
    s += `<rect x="${r1(X)}" y="${r1(hy + hh2 - 14 - bh)}" width="${r1((w - 48) / 9 * .55)}" height="${r1(bh)}" rx="2" style="fill:${i === 0 ? T : COLOR_BLOQUE.DIST}"/>`;
  });
  return s;
}

function graficoModulacion(c, x, y, w, h) {
  const tipo = c.m.nombre, col = COLOR_BLOQUE["MOD/DLY"];
  const sync = c.v.TempoSync1 === 1;
  const rate = sync ? 4 / (SUBDIV_NEGRAS[(c.v.SyncSelect1 || 6) - 1] || 1) : 0.6 + n01(c, "Rate") * 7;
  const depth = n01(c, "Depth", "Width");
  let s = caja(x, y + 12, w, 110) + txt(x + 8, y + 28, tr("MODULACIÓN · {modo} · profundidad {n}%", { modo: tr(sync ? "sigue el tempo" : "velocidad libre"), n: Math.round(depth * 100) }), { tam: 10, color: TEN });
  const pts = []; for (let i = 0; i <= 200; i++) pts.push([x + 10 + (w - 20) * i / 200, y + 74 - 38 * depth * Math.sin(2 * Math.PI * rate * .5 * i / 200)]);
  s += `<line x1="${x + 10}" y1="${y + 74}" x2="${x + w - 10}" y2="${y + 74}" style="stroke:${LIN}"/>` + linea(pts, col, 2.6);
  const gy = y + 136, gh = h - 136;
  if (tipo === "CHORUS") {
    s += caja(x, gy, w, gh) + txt(x + 8, gy + 16, tr("TU SEÑAL Y SU COPIA DESAFINADA APENAS"), { tam: 10, color: TEN });
    const a = [], b = [];
    for (let i = 0; i <= 200; i++) { const t = i / 200; a.push([x + 10 + (w - 20) * t, gy + gh / 2 + 6 - 34 * Math.sin(2 * Math.PI * 3 * t)]); b.push([x + 10 + (w - 20) * t, gy + gh / 2 + 6 - 34 * Math.sin(2 * Math.PI * 3 * t - .5 - depth * .9 * Math.sin(2 * Math.PI * t))]); }
    s += linea(a, "rgba(127,127,127,.8)", 2.2) + linea(b, col, 2.2);
  } else {
    // flanger / phaser: respuesta en frecuencia con huecos (peine)
    const notches = tipo === "PHASER" ? 2 : 6, centro = n01(c, "Manual") || .5;
    s += caja(x, gy, w, gh) + txt(x + 8, gy + 16, tr("{titulo} · se desplazan con la modulación", { titulo: tr(tipo === "PHASER" ? "LOS HUECOS QUE SE MUEVEN (PHASER)" : "EL PEINE DE FRECUENCIAS (FLANGER)") }), { tam: 10, color: TEN });
    const pts2 = [];
    for (let i = 0; i <= 300; i++) { const t = i / 300; const ph = 2 * Math.PI * notches * (t * (0.6 + centro * .8)); pts2.push([x + 10 + (w - 20) * t, gy + 28 + (gh - 40) * (0.5 - 0.5 * Math.cos(ph)) * (0.3 + 0.7 * depth)]); }
    s += linea(pts2, col, 2.4);
  }
  return s;
}

function graficoDelay(c, x, y, w, h) {
  const col = COLOR_BLOQUE["MOD/DLY"], bpm = c.estado.preset.tempo, negra = 60 / bpm;
  const sync = c.v.TempoSync1 === 1;
  const t = sync ? negra * (SUBDIV_NEGRAS[(c.v.SyncSelect1 || 6) - 1] || 1) : (c.v.Time ?? .5);
  const fb = n01(c, "Feedback"), mix = n01(c, "Mix");
  const total = negra * 8, base = y + h - 30, hmax = h - 80;
  const px = (sec) => x + 24 + (w - 48) * sec / total;
  let s = caja(x, y + 6, w, h - 6) + txt(x + 10, y + 24, tr("REPETICIONES · 2 COMPASES"), { tam: 10, color: TEN, esp: 1 });
  for (let k = 0; k <= 8; k++) {
    s += `<line x1="${r1(px(negra * k))}" y1="${y + 36}" x2="${r1(px(negra * k))}" y2="${base}" style="stroke:${k % 4 === 0 ? "rgba(127,127,127,.45)" : LIN};stroke-width:${k % 4 === 0 ? 2 : 1}"/>`;
    if (k < 8) s += txt(px(negra * k) + 4, base + 16, (k % 4) + 1, { tam: 10, color: TEN });
  }
  s += `<rect x="${r1(px(0) - 6)}" y="${r1(base - hmax)}" width="12" height="${r1(hmax)}" rx="3" style="fill:${T}"/>`;
  let amp = Math.min(1, mix * 1.6), k = 1;
  while (px(t * k) < x + w - 20 && amp > .03 && k < 40) {
    const hh = hmax * amp, X = px(t * k);
    s += `<rect x="${r1(X - 5)}" y="${r1(base - hh)}" width="10" height="${r1(hh)}" rx="3" style="fill:${col};opacity:${r1(.35 + .65 * amp)}"/>`;
    amp *= fb; k++;
  }
  s += txt(x + w - 10, y + 24, (sync ? tr("con tempo · ") : "") + tr("{ms} ms · {n} repeticiones audibles", { ms: Math.round(t * 1000), n: k - 1 }), { tam: 11, color: T, anc: "end" });
  return s;
}

function graficoSynth(c, x, y, w, h) {
  const col = COLOR_BLOQUE.SYNTH;
  let s = caja(x, y + 6, w, h - 6);
  if (c.m.nombre === "OCTAVE") {
    const nN = n01(c, "Normal"), nO = n01(c, "Octave");
    s += txt(x + 10, y + 24, tr("TU NOTA + LA OCTAVA DE ABAJO"), { tam: 10, color: TEN });
    const a = [], b = [], sum = [];
    for (let i = 0; i <= 240; i++) { const t = i / 240; const v1 = nN * Math.sin(2 * Math.PI * 4 * t), v2 = nO * Math.sin(2 * Math.PI * 2 * t); a.push([x + 12 + (w - 24) * t, y + h * .27 - 26 * v1]); b.push([x + 12 + (w - 24) * t, y + h * .56 - 26 * v2]); sum.push([x + 12 + (w - 24) * t, y + h * .85 - 17 * (v1 + v2)]); }
    s += txt(x + 12, y + h * .27 - 32, tr("tu nota"), { tam: 10, color: TEN }) + linea(a, "rgba(127,127,127,.8)", 2.2);
    s += txt(x + 12, y + h * .56 - 32, tr("una octava abajo (la mitad de rápida)"), { tam: 10, color: col }) + linea(b, col, 2.2);
    s += txt(x + 12, y + h * .85 - 30, tr("lo que sale"), { tam: 10, color: T }) + linea(sum, T, 2.4);
  } else {
    const f = n01(c, "Freq", "Peak", "Range"), q = n01(c, "Q", "Gain");
    s += txt(x + 10, y + 24, tr("EL FILTRO QUE SE ABRE Y SE CIERRA"), { tam: 10, color: TEN });
    const pts = [];
    for (let i = 0; i <= 200; i++) { const t = i / 200; const pico = Math.exp(-(((t - f) / (.05 + .1 * (1 - q))) ** 2)) * (40 + 60 * q); const base = t < f ? 0 : -(t - f) * 260; pts.push([x + 12 + (w - 24) * t, y + h - 60 - Math.max(-140, base + pico) - 90]); }
    s += linea(pts, col, 2.6);
    s += `<path d="M${r1(x + 12 + (w - 24) * Math.max(.05, f - .25))} ${y + h - 30} L${r1(x + 12 + (w - 24) * Math.min(.95, f + .25))} ${y + h - 30}" style="stroke:${col};stroke-width:2;marker-end:url(#flecha)"/>`;
    s += txt(x + w / 2, y + h - 12, tr("el pico barre de un lado a otro según cómo tocás"), { tam: 10.5, color: TEN, anc: "middle" });
  }
  return s;
}

function graficoGate(c, x, y, w, h) {
  const thr = c.v.Threshold ?? -48, dec = n01(c, "Decay");
  const db2y = (db) => y + 30 + (h - 60) * (-db / 96);
  let s = caja(x, y + 6, w, h - 6) + txt(x + 10, y + 24, tr("CÓMO SE APAGA UNA NOTA · la puerta corta debajo del umbral"), { tam: 10, color: TEN });
  const pts = []; let corte = null;
  for (let i = 0; i <= 200; i++) {
    const t = i / 200, db = -6 - 90 * t ** .9;
    if (corte === null && db < thr) corte = i;
    const dbF = corte === null ? db : db - (i - corte) * (12 - dec * 10);
    pts.push([x + 12 + (w - 24) * t, db2y(Math.max(-96, dbF))]);
  }
  s += linea(pts, COLOR_BLOQUE.GATE, 2.6);
  s += `<line x1="${x + 12}" y1="${r1(db2y(thr))}" x2="${x + w - 12}" y2="${r1(db2y(thr))}" style="stroke:#ff6b6b;stroke-dasharray:4 4"/>` + txt(x + w - 14, db2y(thr) - 6, tr("umbral {n} dB", { n: thr.toFixed(0) }), { tam: 10.5, color: "#ff6b6b", anc: "end", peso: 700 });
  if (corte !== null) { const X = x + 12 + (w - 24) * corte / 200; s += `<line x1="${r1(X)}" y1="${y + 34}" x2="${r1(X)}" y2="${y + h - 30}" style="stroke:${TEN};stroke-dasharray:2 4"/>` + txt(X + 4, y + h - 34, tr("acá cierra"), { tam: 10, color: TEN }); }
  return s;
}

function graficoLooper(c, x, y, w, h) {
  const col = COLOR_BLOQUE["MOD/DLY"];
  let s = caja(x, y + 6, w, h - 6) + txt(x + 10, y + 24, tr("LOOPER · hasta 30 segundos · se maneja con la pisada ON"), { tam: 10, color: TEN });
  const capas = [[tr("vuelta base"), 1], [tr("capa {n}", { n: 2 }), .7], [tr("capa {n}", { n: 3 }), .45]];
  capas.forEach(([n, a], i) => {
    const Y = y + 50 + i * 54;
    s += `<rect x="${x + 14}" y="${Y}" width="${w - 28}" height="34" rx="6" style="fill:${col};opacity:${a * .6}"/>` + txt(x + 24, Y + 22, n, { tam: 11, peso: 700, color: "#fff" });
  });
  s += `<line x1="${x + 14 + (w - 28) * .62}" y1="${y + 42}" x2="${x + 14 + (w - 28) * .62}" y2="${y + 220}" style="stroke:${T};stroke-width:2"/>`;
  return s;
}

// ---------- gabinete y ecualización (para AMP y CAB)
function parlantes(nombre) {
  const m = /(\d+)x(\d+)/.exec(nombre || "");
  return m ? { n: +m[1], pulg: +m[2] } : { n: 1, pulg: 12 };
}
function esquinas(x, y, w, h, t = 16) {
  const e = (px, py, sx, sy) => `<path d="M${px} ${py} h${sx * t} v${sy * 4} h${-sx * (t - 4)} v${sy * (t - 4)} h${-sx * 4} Z" style="fill:url(#metal);stroke:rgba(0,0,0,.5)"/>`;
  return e(x, y, 1, 1) + e(x + w, y, -1, 1) + e(x, y + h, 1, -1) + e(x + w, y + h, -1, -1);
}
function gabinete(x, y, w, h, nombre, etiqueta = true) {
  const { n, pulg } = parlantes(nombre);
  const cols = n <= 1 ? 1 : n === 2 ? (pulg >= 15 ? 1 : 2) : 2;
  const filas = Math.ceil(n / cols);
  const cw = (w - 24) / cols, ch = (h - 24) / filas, r = Math.min(cw, ch) * .42;
  let s = `<rect x="${x + 2}" y="${y + 4}" width="${w}" height="${h}" rx="8" style="fill:rgba(0,0,0,.5)"/>`;
  s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" style="fill:#161616" filter="url(#cuero)"/>`;
  s += `<rect x="${x + 12}" y="${y + 12}" width="${w - 24}" height="${h - 24}" rx="3" style="fill:url(#rejillaNegra);stroke:#000"/>`;
  for (let i = 0; i < n; i++) {
    const cx = x + 12 + cw * ((i % cols) + .5), cy = y + 12 + ch * (Math.floor(i / cols) + .5);
    s += `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}" style="fill:url(#cono);stroke:#2a2a2a;stroke-width:2.5;opacity:.85"/><circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r * .3)}" style="fill:url(#capuchon)"/>`;
  }
  s += esquinas(x, y, w, h, Math.min(18, w / 8));
  if (etiqueta) s += txt(x + w / 2, y + h + 16, `${esc(nombre)} · ${tr(n > 1 ? "{n} parlantes de {pulg}\"" : "1 parlante de {pulg}\"", { n, pulg })}`, { tam: 10.5, anc: "middle", color: TEN });
  return s;
}

function curvaEQ(x, y, w, h, { bass = .5, mid = .5, treble = .5, lowcut = 20, highcut = 20000 } = {}, color = AC, titulo = tr("ECUALIZACIÓN RESULTANTE")) {
  const g = (v) => (v - .5) * 24, f0 = 30, f1 = 12000;
  const pts = [];
  for (let i = 0; i <= 120; i++) {
    const f = f0 * (f1 / f0) ** (i / 120), lf = Math.log10(f);
    let db = g(bass) / (1 + (f / 90) ** 2) + g(mid) * Math.exp(-(((lf - Math.log10(700)) / .35) ** 2)) + g(treble) / (1 + (3000 / f) ** 2);
    if (f < lowcut * 2) db -= 18 * Math.max(0, (Math.log10(lowcut * 2) - lf) / Math.log10(2));
    if (f > highcut) db -= 24 * (lf - Math.log10(highcut)) / Math.log10(2);
    db = Math.max(-18, Math.min(15, db));
    pts.push([x + w * i / 120, y + h / 2 - db / 18 * (h / 2 - 6)]);
  }
  let s = caja(x, y, w, h);
  for (const [fr, l] of [[100, "100"], [500, "500"], [1000, "1k"], [5000, "5k"]]) {
    const X = x + w * Math.log10(fr / f0) / Math.log10(f1 / f0);
    s += `<line x1="${r1(X)}" y1="${y}" x2="${r1(X)}" y2="${y + h}" style="stroke:${LIN}"/>` + txt(X, y + h + 12, l, { tam: 9, anc: "middle", color: TEN });
  }
  s += `<path d="M${pts.map(([a, b]) => `${r1(a)} ${r1(b)}`).join(" L")} L${x + w} ${y + h} L${x} ${y + h} Z" style="fill:${color};opacity:.16"/>` + linea(pts, color, 2.6);
  s += txt(x + 8, y + 14, esc(titulo), { tam: 9.5, color: TEN, esp: 1 });
  return s;
}

function datosAmp(c) {
  const v = c.v, m = c.m;
  const p = (id) => m.params.find((q) => q.id === id);
  const n = (id) => (p(id) ? normal(p(id), v[id]) : undefined);
  const mid = n("Mid") ?? ((n("LowMid") ?? n("LoMid") ?? .5) + (n("HighMid") ?? n("HiMid") ?? .5)) / 2;
  const cab = c.estado.preset.bloques.CAB;
  const cabOn = cab.on;
  return {
    bass: n("Bass") ?? .5, mid, treble: n("Treble") ?? .5,
    drive: n("Drive") ?? n("Norm Drive") ?? n("Gain") ?? .5, master: n("Master") ?? .5, chvol: n("ChVol") ?? n("Ch Vol") ?? .5,
    lowcut: cabOn ? cab.valores.LowCut ?? 20 : 20, highcut: cabOn ? cab.valores.HighCut ?? 20000 : 20000,
    cabNombre: cabOn ? (buscarModelo(cab.modelo)?.nombre || "") : tr("sin gabinete"),
  };
}

// --- AMP: el cabezal con la cara del amp que imita (tolex, panel, perillas y rejilla de cada uno)
const ESTILO_AMP = {
  "amp-round": { tolex: "#2c4a72", cuadros: true, panel: "#161616", acabado: "liso", tinta: "#e6e6e6", perilla: "cromo", rejilla: "rejillaNegra", vivo: "#cfcfcf", insignia: "plata" },
  "amp-grit": { tolex: "#151515", panel: "#c8cbcf", acabado: "cepillado", tinta: "#16244d", perilla: "negraPlata", rejilla: "rejillaNegra", vivo: "#b9bdc2", franja: "#2a56c0", insignia: "plata" },
  "amp-vintage": { tolex: "#1a1a1a", panel: "#d0d3d7", acabado: "cepillado", tinta: "#1a2140", perilla: "faldon", rejilla: "rejillaPlata", vivo: "#e2e2e2", franja: "#8e98a4", insignia: "cromo" },
  "amp-punch": { tolex: "#111", panel: "#131313", acabado: "liso", tinta: "#f2f2f2", perilla: "negra", rejilla: "rejillaMetal", vivo: "#3a3a3a", franja: "#c8102e", insignia: "negra" },
  "amp-modern": { tolex: "#24262a", panel: "#2e3135", acabado: "martillado", tinta: "#f4f4f4", perilla: "chica", rejilla: "ranuras", vivo: "#5a5e63", insignia: "negra" },
  "amp-studio": { tolex: "#141414", panel: "#2a2b2d", acabado: "martillado", tinta: "#ececec", perilla: "cromo", rejilla: "rejillaNegra", vivo: "#9a9a9a", franja: "#d6d6d6", insignia: "negra" },
  "amp-deep": { tolex: "#121212", panel: "#171717", acabado: "liso", tinta: "#dedede", perilla: "cromo", rejilla: "diamante", vivo: "#bdbdbd", insignia: "cromo" },
};
function cabezal(c, x, y, w, h) {
  const e = ESTILO_AMP[c.m.id] || ESTILO_AMP["amp-grit"];
  const ps = c.perillas, fs = c.funciones;
  let s = `<rect x="${x + 3}" y="${y + 6}" width="${w}" height="${h}" rx="14" style="fill:rgba(0,0,0,.55)"/>`;
  s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" style="fill:${e.tolex}" filter="url(#cuero)"/>`;
  if (e.cuadros) s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" style="fill:url(#cuadrille)"/>`;
  s += `<rect x="${x + 12}" y="${y + 12}" width="${w - 24}" height="${h - 24}" rx="8" style="fill:none;stroke:${e.vivo};stroke-width:2;opacity:.8"/>`;
  // panel de controles
  const px = x + 20, py = y + 20, pw = w - 40, ph = 146;
  s += `<rect x="${px}" y="${py}" width="${pw}" height="${ph}" rx="4" style="fill:${e.panel};stroke:rgba(0,0,0,.6)" ${e.acabado === "liso" ? "" : `filter="url(#${e.acabado})"`}/>`;
  s += `<rect x="${px}" y="${py}" width="${pw}" height="${ph}" rx="4" style="fill:url(#brilloPanel)"/>`;
  if (e.franja) s += `<rect x="${px}" y="${py + ph - 7}" width="${pw}" height="3" style="fill:${e.franja}"/>`;
  // luz piloto (joya) e interruptor
  const jx = px + 38, jy = py + 52;
  s += `<circle cx="${jx}" cy="${jy}" r="12" style="fill:url(#metal);stroke:#222"/><circle cx="${jx}" cy="${jy}" r="8" style="fill:${c.on ? "url(#joya)" : "#3a0606"}"/>`;
  if (c.on) s += `<circle cx="${jx}" cy="${jy}" r="17" style="fill:#ff3b30;opacity:.22"/>`;
  s += llave(jx, jy + 48, c.on, e.tinta) + txt(jx, jy + 66, "POWER", { tam: 8, peso: 800, anc: "middle", color: e.tinta, esp: 1 });
  // perillas
  const zx = px + 84, zw = pw - 84 - (fs.length ? 112 : 10), n = Math.max(ps.length, 1);
  const r = n >= 8 ? 16 : 20;
  ps.forEach((p, i) => {
    const cx = zx + zw * (i + .5) / n, cy = py + 58;
    s += perillaReal(cx, cy, r, normal(p, c.v[p.id]), e.perilla, e.tinta);
    s += txt(cx, cy + r + 26, esc(p.nombre.toUpperCase().slice(0, 10)), { tam: 9.5, peso: 800, anc: "middle", color: e.tinta, esp: .6 });
    s += txt(cx, cy + r + 39, `P${i + 1} · ${formato(p, c.v[p.id])}`, { tam: 9, anc: "middle", color: e.tinta });
  });
  // funciones (llaves y selectores) a la derecha del panel
  fs.forEach((p, i) => {
    const fx = px + pw - 98, fy = py + 26 + i * 30;
    const on = p.tipo === "llave" ? c.v[p.id] === 1 : true;
    s += llave(fx, fy + 6, on, e.tinta);
    s += txt(fx + 14, fy + 3, `F${i + 1} ${esc(p.nombre.toUpperCase().slice(0, 9))}`, { tam: 8.5, peso: 800, color: e.tinta });
    s += txt(fx + 14, fy + 14, formato(p, c.v[p.id]), { tam: 9, color: e.tinta });
  });
  // rejilla con la insignia del modelo
  const gy = py + ph + 8, gh = y + h - 20 - gy;
  s += `<rect x="${px}" y="${gy}" width="${pw}" height="${gh}" rx="3" style="fill:url(#${e.rejilla});stroke:#000"/>`;
  s += `<rect x="${px}" y="${gy}" width="${pw}" height="${gh}" rx="3" style="fill:url(#sombraRejilla)"/>`;
  const iw = 30 + c.m.nombre.length * 15, ix = px + pw - iw - 26, iy = gy + gh / 2 - 15;
  const fondoIns = e.insignia === "negra" ? "#0d0d0d" : "url(#metal)", tintaIns = e.insignia === "negra" ? "#e8e8e8" : "#151515";
  s += `<rect x="${ix + 2}" y="${iy + 3}" width="${iw}" height="30" rx="6" style="fill:rgba(0,0,0,.5)"/><rect x="${ix}" y="${iy}" width="${iw}" height="30" rx="6" style="fill:${fondoIns};stroke:rgba(255,255,255,.35)"/>`;
  s += txt(ix + iw / 2, iy + 21, esc(c.m.nombre), { tam: 16, peso: 900, anc: "middle", color: tintaIns, esp: 3 });
  s += esquinas(x, y, w, h, 20);
  return s;
}

function ampClasico(c) {
  const d = datosAmp(c), col = COLOR_BLOQUE.AMP;
  let s = cabezal(c, 12, 40, W - 24, 262);
  s += explicacion(c, 12, 312, 470, 128);
  s += curvaEQ(496, 312, W - 508, 102, d, col, tr("ECUALIZACIÓN · {cab}", { cab: d.cabNombre.toUpperCase() }));
  return s;
}

function ampAnalisis(c) {
  const d = datosAmp(c), col = COLOR_BLOQUE.AMP;
  let s = curvaEQ(16, 40, 440, 190, d, col);
  const x = 476, y = 40, w = W - 492, h = 190, k = .8 + d.drive * 4 + d.master * 1.5;
  s += caja(x, y, w, h) + txt(x + 8, y + 14, tr("SATURACIÓN (Drive + Master)"), { tam: 9.5, color: TEN, esp: 1 });
  s += linea([[x, y + h], [x + w, y]], "rgba(127,127,127,.35)", 1, 'stroke-dasharray="4 4"');
  const pts = []; for (let i = 0; i <= 100; i++) { const t = i / 100; pts.push([x + w * t, y + h - h * Math.tanh(k * t) / Math.tanh(k) * .92]); }
  s += linea(pts, col, 3);
  s += txt(x + w - 8, y + h - 8, tr("cuánto le pegás →"), { tam: 9.5, anc: "end", color: TEN });
  const ps = c.perillas, n = Math.max(ps.length, 1);
  ps.forEach((p, i) => { s += perillaPantalla(16 + (W - 32) * (i + .5) / n, 268, 18, normal(p, c.v[p.id]), p.nombre.toUpperCase().slice(0, 9), formato(p, c.v[p.id]), col, `P${i + 1}`).replaceAll("fill:#fff", `fill:${T}`).replaceAll("rgba(255,255,255,.7)", TEN); });
  s += explicacion(c, 12, 330, W - 24, 110);
  return s;
}

function ampCaracter(c) {
  const d = datosAmp(c), col = COLOR_BLOQUE.AMP;
  const ejes = [[tr("GRAVES"), d.bass], [tr("MEDIOS"), d.mid], [tr("BRILLO"), d.treble], [tr("SATURACIÓN"), d.drive * .7 + d.master * .3], [tr("VOLUMEN"), d.chvol], [tr("CUERPO"), (d.bass + d.master) / 2]];
  const cx = 160, cy = 180, R = 100;
  let s = txt(18, 46, tr("CÓMO SUENA ESTE AJUSTE"), { tam: 10, color: TEN, esp: 1.2 });
  for (const nv of [.25, .5, .75, 1]) s += `<polygon points="${ejes.map((_, i) => { const a = -Math.PI / 2 + 2 * Math.PI * i / 6; return `${r1(cx + R * nv * Math.cos(a))},${r1(cy + R * nv * Math.sin(a))}`; }).join(" ")}" style="fill:none;stroke:${LIN}"/>`;
  ejes.forEach(([n], i) => { const a = -Math.PI / 2 + 2 * Math.PI * i / 6; s += txt(cx + (R + 22) * Math.cos(a), cy + (R + 22) * Math.sin(a) + 4, n, { tam: 10.5, peso: 800, anc: "middle" }); });
  s += `<polygon points="${ejes.map(([, v], i) => { const a = -Math.PI / 2 + 2 * Math.PI * i / 6; return `${r1(cx + R * v * Math.cos(a))},${r1(cy + R * v * Math.sin(a))}`; }).join(" ")}" style="fill:${col};fill-opacity:.28;stroke:${col};stroke-width:2.5"/>`;
  const resumen = tr(d.drive > .6 ? "Saturado y con garra." : d.bass > .62 ? "Gordo y con cuerpo, poca saturación." : d.treble > .6 ? "Brillante y definido." : "Equilibrado.");
  s += txt(18, 322, resumen, { tam: 12, color: T });
  const ps = c.perillas;
  ps.forEach((p, i) => {
    const x = 360 + i * 34, y = 50, h = 210, nv = normal(p, c.v[p.id]), py = y + h - h * nv;
    s += `<rect x="${x - 3}" y="${y}" width="6" height="${h}" rx="3" style="fill:${LIN}"/><rect x="${x - 3}" y="${r1(py)}" width="6" height="${r1(y + h - py)}" rx="3" style="fill:${col}"/><rect x="${x - 12}" y="${r1(py - 6)}" width="24" height="12" rx="3" style="fill:#cfd6dd;stroke:#111"/>`;
    s += txt(x, y + h + 16, `P${i + 1}`, { tam: 9.5, peso: 800, anc: "middle" }) + txt(x, y + h + 28, p.nombre.slice(0, 5), { tam: 8.5, anc: "middle", color: TEN });
  });
  s += gabinete(650, 56, 134, 170, d.cabNombre, false) + txt(717, 246, esc(d.cabNombre), { tam: 10.5, anc: "middle", color: TEN });
  s += explicacion(c, 12, 334, W - 24, 106);
  return s;
}

function vistaCab(c) {
  const d = { bass: .5, mid: .5, treble: .5, lowcut: c.v.LowCut ?? 20, highcut: c.v.HighCut ?? 20000 };
  let s = gabinete(14, 42, 296, 376, c.m.nombre);
  s += curvaEQ(332, 42, W - 346, 160, d, COLOR_BLOQUE.CAB, tr("CÓMO RECORTA EL GABINETE"));
  const ps = c.perillas;
  ps.forEach((p, i) => { s += perillaPantalla(390 + i * 140, 252, 20, normal(p, c.v[p.id]), p.nombre.toUpperCase(), formato(p, c.v[p.id]), COLOR_BLOQUE.CAB, `P${i + 1}`).replaceAll("fill:#fff", `fill:${T}`).replaceAll("rgba(255,255,255,.7)", TEN); });
  s += explicacion(c, 332, 326, W - 346, 114);
  return s;
}

// ---------- vista completa
export function dibujar(c) {
  const { bloque, m } = c;
  let cuerpo = "";
  if (bloque === "AMP") cuerpo = { clasico: ampClasico, analisis: ampAnalisis, caracter: ampCaracter }[c.opciones.estiloAmp || "clasico"](c);
  else if (bloque === "CAB") cuerpo = vistaCab(c);
  else {
    const px = 18, py = 42, pw = 252, ph = 396, gx = 290, gw = W - gx - 12;
    cuerpo = pedal(c, px, py, pw, ph);
    const g = bloque === "COMP" ? graficoCompresor : bloque === "DIST" ? graficoDistorsion : bloque === "SYNTH" ? graficoSynth
      : bloque === "GATE" ? graficoGate : m.nombre === "DELAY" ? graficoDelay : m.nombre === "LOOPER" ? graficoLooper : graficoModulacion;
    cuerpo += g(c, gx, 34, gw, 262);
    cuerpo += explicacion(c, gx, 310, gw, 130);
  }
  const apagado = !c.on ? `<rect x="0" y="30" width="${W}" height="416" style="fill:var(--fondo-pantalla);opacity:.72"/>
      ${txt(W / 2, 230, tr("BLOQUE APAGADO"), { tam: 22, peso: 800, anc: "middle", color: TEN, esp: 3 })}
      ${txt(W / 2, 256, tr("doble clic en el hexágono (o Espacio) para prenderlo"), { tam: 12, anc: "middle", color: TEN })}` : "";
  const comparar = c.comparando ? `<rect x="${W / 2 - 120}" y="3" width="240" height="24" rx="12" style="fill:#ff6b6b"/>${txt(W / 2, 19, tr("ANTES · efecto apagado"), { tam: 12, peso: 800, anc: "middle", color: "#111" })}` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Helvetica Neue, Arial, sans-serif">
    <defs>
      <linearGradient id="sombraPedal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></linearGradient>
      <linearGradient id="brilloPanel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient>
      <linearGradient id="sombraRejilla" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset=".25" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>
      <radialGradient id="metal" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#fafafa"/><stop offset=".5" stop-color="#a9a9a9"/><stop offset="1" stop-color="#4d4d4d"/></radialGradient>
      <radialGradient id="perillaNegra" cx=".4" cy=".32" r=".75"><stop offset="0" stop-color="#5a5a5a"/><stop offset=".6" stop-color="#1a1a1a"/><stop offset="1" stop-color="#030303"/></radialGradient>
      <radialGradient id="crema" cx=".4" cy=".32" r=".75"><stop offset="0" stop-color="#fffaf0"/><stop offset=".7" stop-color="#e3d8bd"/><stop offset="1" stop-color="#a99d82"/></radialGradient>
      <radialGradient id="joya" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#ffd0c8"/><stop offset=".45" stop-color="#ff3b30"/><stop offset="1" stop-color="#7a0b05"/></radialGradient>
      <radialGradient id="cono" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#2a2a2a"/><stop offset=".7" stop-color="#101010"/><stop offset=".9" stop-color="#262626"/><stop offset="1" stop-color="#0a0a0a"/></radialGradient>
      <radialGradient id="capuchon" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#6a6a6a"/><stop offset="1" stop-color="#151515"/></radialGradient>
      <pattern id="rejillaNegra" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="#141414"/><path d="M0 4 L4 0 M-1 1 L1 -1 M3 5 L5 3" stroke="#262626" stroke-width="1"/></pattern>
      <pattern id="rejillaPlata" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="#7f8a96"/><path d="M0 4 L4 0" stroke="#a7b1bb" stroke-width="1"/><path d="M0 0 L4 4" stroke="#5f6974" stroke-width=".6"/></pattern>
      <pattern id="rejillaMetal" width="7" height="6" patternUnits="userSpaceOnUse"><rect width="7" height="6" fill="#262626"/><circle cx="1.75" cy="1.5" r="1.3" fill="#050505"/><circle cx="5.25" cy="4.5" r="1.3" fill="#050505"/></pattern>
      <pattern id="ranuras" width="40" height="9" patternUnits="userSpaceOnUse"><rect width="40" height="9" fill="#2b2e32"/><rect x="3" y="2.5" width="34" height="4" rx="2" fill="#0a0a0b"/></pattern>
      <pattern id="diamante" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#2c2c2c"/><path d="M2 5 L5 2 L6 3 L3 6 Z M8 11 L11 8 L12 9 L9 12 Z" fill="#9a9a9a"/><path d="M6 9 L9 6 L10 7 L7 10 Z" fill="#6a6a6a"/></pattern>
      <pattern id="cuadrille" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="3" height="3" fill="#fff" fill-opacity=".09"/><rect x="3" y="3" width="3" height="3" fill="#fff" fill-opacity=".09"/></pattern>
      <filter id="cuero" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".45" numOctaves="3" seed="4" result="t"/><feColorMatrix in="t" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  .55 0 0 0 -.3" result="b"/><feComposite in="b" in2="SourceGraphic" operator="in" result="bc"/><feColorMatrix in="t" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 1.1 0 0 -.5" result="o"/><feComposite in="o" in2="SourceGraphic" operator="in" result="oc"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="bc"/><feMergeNode in="oc"/></feMerge></filter>
      <filter id="martillado" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="3" seed="7" result="t"/><feDiffuseLighting in="t" surfaceScale="4.5" diffuseConstant="1.3" lighting-color="#fff" result="l"><feDistantLight azimuth="235" elevation="60"/></feDiffuseLighting><feComposite in="l" in2="SourceGraphic" operator="in" result="lc"/><feBlend in="SourceGraphic" in2="lc" mode="multiply"/></filter>
      <filter id="cepillado" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".004 .95" numOctaves="2" seed="5" result="t"/><feColorMatrix in="t" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  .5 0 0 0 -.22" result="b"/><feComposite in="b" in2="SourceGraphic" operator="in" result="bc"/><feColorMatrix in="t" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 .55 0 0 -.27" result="o"/><feComposite in="o" in2="SourceGraphic" operator="in" result="oc"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="bc"/><feMergeNode in="oc"/></feMerge></filter>
      <marker id="flecha" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill="#a46bff"/></marker>
    </defs>
    <rect width="${W}" height="${H}" style="fill:var(--fondo-pantalla)"/>
    ${encabezado(c)}
    ${cuerpo}
    ${apagado}
    ${pie(c)}
    ${comparar}
  </svg>`;
}
