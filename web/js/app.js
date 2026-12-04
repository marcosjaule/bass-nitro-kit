// Simulador del controlador: estado, controles virtuales y dibujo.
import { BLOQUES, COLOR_BLOQUE, cargarCatalogo, modelosDe, modelo, valoresDeFabrica, normal, desdeNormal, formato, asignar } from "./modelo.js";
import { PRESETS_INICIALES } from "./presets.js";
import { dibujar } from "./pantallas.js";
import * as pod from "./pod.js";
import { t, setIdioma, getIdioma, traducirPagina, IDIOMAS } from "./i18n.js";

const CLAVE = "pod-express-bass-midi-v1";   // se mantiene para no perder presets guardados
const $ = (id) => document.getElementById(id);

const estado = {
  indice: 0, presets: [], bloque: "AMP", pagina: 0, ultima: null, comparando: false,
  opciones: { idioma: null, tema: "ambar", estiloAmp: "clasico", ayuda: true, coloresBloque: true },
};

// ---------------------------------------------------------------- estado y guardado
function completar(preset) {
  for (const b of BLOQUES) {
    const bl = preset.bloques[b];
    const m = modelo(bl.modelo) || modelosDe(b)[0];
    bl.modelo = m.id;
    bl.valores = { ...valoresDeFabrica(m), ...bl.valores };
    bl.memoria = bl.memoria || {};
  }
  return preset;
}
function guardar() {
  try { localStorage.setItem(CLAVE, JSON.stringify({ indice: estado.indice, presets: estado.presets, opciones: estado.opciones, bloque: estado.bloque })); } catch { /* sin almacenamiento: sigue funcionando */ }
}
function cargarGuardado() {
  try {
    const d = JSON.parse(localStorage.getItem(CLAVE) || "null");
    if (d && Array.isArray(d.presets) && d.presets.length) {
      estado.presets = d.presets; estado.indice = Math.min(d.indice || 0, d.presets.length - 1);
      Object.assign(estado.opciones, d.opciones || {}); if (BLOQUES.includes(d.bloque)) estado.bloque = d.bloque;
      return true;
    }
  } catch { /* datos viejos o bloqueados: arranca de cero */ }
  return false;
}

const presetActual = () => estado.presets[estado.indice];
const bloqueActual = () => presetActual().bloques[estado.bloque];
const modeloActual = () => modelo(bloqueActual().modelo);
function contexto() {
  const bl = bloqueActual(), m = modeloActual();
  const a = asignar(m, bl.valores);
  if (estado.pagina >= a.paginas.length) estado.pagina = 0;
  return {
    estado: { indice: estado.indice, preset: presetActual() }, bloque: estado.bloque, m, v: bl.valores,
    on: bl.on && !estado.comparando, comparando: estado.comparando,
    perillas: a.paginas[estado.pagina], funciones: a.funciones, pagina: estado.pagina, paginas: a.paginas.length,
    ultima: estado.ultima, opciones: estado.opciones,
  };
}

// ---------------------------------------------------------------- acciones
function elegirBloque(b) { estado.bloque = b; estado.pagina = 0; estado.ultima = null; dibujarTodo(); }
function alternarBloque(b = estado.bloque) { const bl = presetActual().bloques[b]; bl.on = !bl.on; pod.prenderBloque(b, bl); dibujarTodo(); }
function elegirModelo(id) {
  const bl = bloqueActual();
  if (bl.modelo === id) return;
  bl.memoria[bl.modelo] = { ...bl.valores };                 // recuerda los ajustes del modelo anterior
  bl.modelo = id;
  bl.valores = bl.memoria[id] ? { ...bl.memoria[id] } : valoresDeFabrica(modelo(id));
  bl.on = true; estado.pagina = 0; estado.ultima = null;
  pod.prenderBloque(estado.bloque, bl);
  dibujarTodo();
}
function cambiarValor(p, nuevo) {
  const v = bloqueActual().valores;
  const lim = Math.max(p.min, Math.min(p.max, nuevo));
  v[p.id] = p.entero || p.tipo !== "perilla" ? Math.round(lim) : lim;
  estado.ultima = p;
  pod.enviar(estado.bloque, p.id, v[p.id], bloqueActual().modelo);
  dibujarTodo();
}
function girar(p, pasos, fino = false) {
  const v = bloqueActual().valores[p.id];
  if (p.entero || p.tipo !== "perilla") cambiarValor(p, v + Math.sign(pasos));
  else cambiarValor(p, v + pasos * (p.max - p.min) / (fino ? 1000 : 100));
}
function apretarFuncion(p) {
  const v = bloqueActual().valores[p.id];
  cambiarValor(p, v >= p.max ? p.min : v + 1);
}
function cambiarPreset(d) {
  estado.indice = (estado.indice + d + estado.presets.length) % estado.presets.length; estado.pagina = 0; estado.ultima = null;
  mandarPreset(); dibujarTodo();
}

// ---------------------------------------------------------------- presets: importar / exportar (en desarrollo)
// Los presets se guardan en el navegador, sin límite de cantidad: al elegir uno, si la POD está conectada,
// se le manda entero (modelo y valores de cada bloque). La pedalera sólo tiene 21 lugares; acá no hay tope.
function mandarPreset(p = presetActual()) {
  if (!pod.conectada()) return;
  for (const b of BLOQUES) pod.prenderBloque(b, p.bloques[b]);
}
// Preset "limpio" para mostrar, copiar o exportar: ids de modelo y valores redondeados.
function limpio(p) {
  return {
    nombre: p.nombre, tempo: p.tempo,
    bloques: Object.fromEntries(BLOQUES.map((b) => [b, {
      on: p.bloques[b].on, modelo: p.bloques[b].modelo,
      valores: Object.fromEntries(Object.entries(p.bloques[b].valores).map(([k, v]) => [k, Math.round(v * 1000) / 1000])),
    }])),
  };
}
const sinAcentos = (s) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
function nombreBloque(k) {
  const s = sinAcentos(k);
  if (["mod", "dly", "delay", "moddly", "moddelay", "modulation"].includes(s)) return "MOD/DLY";
  if (["compressor", "compresor"].includes(s)) return "COMP";
  if (["distortion", "distorsion", "drive"].includes(s)) return "DIST";
  if (["cabinet", "gabinete"].includes(s)) return "CAB";
  if (["noisegate", "puerta"].includes(s)) return "GATE";
  return BLOQUES.find((b) => sinAcentos(b) === s);
}
// Acepta un preset suelto, una lista o un archivo exportado; tolera nombres en inglés o castellano.
function leerPresets(texto) {
  const avisos = [];
  let d;
  try { d = JSON.parse(texto.trim().replace(/^```(?:json)?|```$/g, "")); }
  catch (e) { throw new Error(t("No es un JSON válido: {error}", { error: e.message })); }
  const lista = Array.isArray(d) ? d : Array.isArray(d.presets) ? d.presets : [d];
  const presets = lista.map((x, i) => {
    const nombre = String(x.nombre ?? x.name ?? t("Importado {n}", { n: i + 1 })).slice(0, 40);
    const entrada = x.bloques ?? x.blocks ?? {};
    const bloques = {};
    for (const [k, v] of Object.entries(entrada)) {
      const b = nombreBloque(k);
      if (!b) { avisos.push(t("{nombre}: bloque desconocido \"{k}\", se ignora.", { nombre, k })); continue; }
      bloques[b] = v;
    }
    const p = { nombre, tempo: Math.round(+(x.tempo ?? x.bpm) || 120), bloques: {} };
    for (const b of BLOQUES) {
      const v = bloques[b];
      const posibles = modelosDe(b);
      let m = posibles[0];
      if (v?.modelo ?? v?.model) {
        const buscado = sinAcentos(v.modelo ?? v.model);
        const hallado = posibles.find((q) => sinAcentos(q.id) === buscado || sinAcentos(q.nombre) === buscado || sinAcentos(q.id).endsWith(buscado));
        if (hallado) m = hallado; else avisos.push(t("{nombre}: modelo \"{m}\" no existe en {b}, uso {uso}.", { nombre, m: v.modelo ?? v.model, b, uso: m.nombre }));
      }
      const valores = valoresDeFabrica(m);
      for (const [pk, pv] of Object.entries(v?.valores ?? v?.values ?? {})) {
        const par = m.params.find((q) => sinAcentos(q.id) === sinAcentos(pk) || sinAcentos(q.nombre) === sinAcentos(pk));
        if (!par || typeof pv !== "number") { avisos.push(t("{nombre}: {b} · \"{pk}\" no es una perilla de {m}, se ignora.", { nombre, b, pk, m: m.nombre })); continue; }
        valores[par.id] = Math.max(par.min, Math.min(par.max, pv));
      }
      if (m.sinMapear && v?.on) avisos.push(t("{nombre}: {b} · {m} todavía no está mapeado; se muestra pero no se manda a la POD.", { nombre, b, m: m.nombre }));
      p.bloques[b] = { on: !!(v?.on ?? (v ? true : false)), modelo: m.id, valores, memoria: {} };
    }
    return p;
  });
  return { presets, avisos };
}
function avisar(texto, error = false) { const el = $("importar-aviso"); el.textContent = texto; el.classList.toggle("error", error); }
function importar(texto) {
  try {
    const { presets, avisos } = leerPresets(texto);
    estado.presets.push(...presets);
    estado.indice = estado.presets.length - presets.length; estado.pagina = 0; estado.ultima = null;
    mandarPreset(); dibujarTodo();
    avisar(`✓ ${presets.length === 1 ? t("\"{nombre}\" importado", { nombre: presets[0].nombre }) : t("{n} presets importados", { n: presets.length })}${pod.conectada() ? t(" y mandado a la POD") : ""}.` + (avisos.length ? "\n" + avisos.slice(0, 6).join("\n") : ""));
    $("importar-texto").value = "";
  } catch (e) { avisar(e.message, true); }
}
function exportar() {
  const datos = { app: "Bass Nitro Kit", formato: 1, presets: estado.presets.map(limpio) };
  const url = URL.createObjectURL(new Blob([JSON.stringify(datos, null, 2)], { type: "application/json" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: "bass-nitro-kit-presets.json" });
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ---------------------------------------------------------------- controles virtuales
const POS_HEX = [[34, 0], [102, 0], [0, 61], [68, 61], [136, 61], [34, 122], [102, 122]];
function dibujarPanal() {
  const cont = $("panal"); cont.innerHTML = "";
  BLOQUES.forEach((b, i) => {
    const bl = presetActual().bloques[b];
    const el = document.createElement("button");
    el.className = `hex${b === estado.bloque ? " elegido" : ""}${bl.on ? "" : " apagado"}`;
    el.style.left = POS_HEX[i][0] + "px"; el.style.top = POS_HEX[i][1] + "px";
    el.style.setProperty("--color", COLOR_BLOQUE[b]);
    el.title = `${b} · ${t(bl.on ? "prendido" : "apagado")}`;
    el.innerHTML = `<span>${b === "MOD/DLY" ? "MOD/DLY" : b}</span>`;
    el.addEventListener("click", () => elegirBloque(b));
    el.addEventListener("dblclick", () => alternarBloque(b));
    cont.appendChild(el);
  });
}

function dibujarModelos() {
  const cont = $("modelos"); cont.innerHTML = "";
  const lista = modelosDe(estado.bloque);
  for (let i = 0; i < 8; i++) {
    const m = lista[i];
    const el = document.createElement("button");
    el.className = "modelo" + (!m ? " vacio" : m.id === bloqueActual().modelo ? " elegido" : "");
    el.style.setProperty("--color", COLOR_BLOQUE[estado.bloque]);
    el.textContent = m ? m.nombre : "—";
    if (m) { el.title = m.sinMapear ? t("{m} (todavía sin mapear)", { m: m.nombre }) : m.nombre; el.addEventListener("click", () => elegirModelo(m.id)); }
    else el.disabled = true;
    cont.appendChild(el);
  }
}

function svgPerilla(n, color, activa) {
  let s = `<svg width="104" height="104" viewBox="0 0 104 104">`;
  for (let k = 0; k < 16; k++) {
    const a = (-225 + k * 270 / 15) * Math.PI / 180, x = 52 + 44 * Math.cos(a), y = 52 + 44 * Math.sin(a);
    const on = activa && k <= Math.round(15 * n);
    if (on) s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6" style="fill:${color};opacity:.28"/>`;
    s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.4" style="fill:${on ? color : "#3b3f45"}"/>`;
  }
  s += `<circle cx="52" cy="52" r="30" fill="url(#gp)" stroke="#000" stroke-width="2" opacity="${activa ? 1 : .45}"/>
    <defs><radialGradient id="gp" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#5b5f66"/><stop offset=".6" stop-color="#26282c"/><stop offset="1" stop-color="#101113"/></radialGradient></defs>`;
  if (activa) { const a = (-225 + 270 * n) * Math.PI / 180; s += `<line x1="${(52 + 9 * Math.cos(a)).toFixed(1)}" y1="${(52 + 9 * Math.sin(a)).toFixed(1)}" x2="${(52 + 26 * Math.cos(a)).toFixed(1)}" y2="${(52 + 26 * Math.sin(a)).toFixed(1)}" stroke="#f3f3f3" stroke-width="3.5" stroke-linecap="round"/>`; }
  return s + "</svg>";
}

function dibujarPerillas(ctx) {
  const cont = $("perillas"); cont.innerHTML = "";
  const color = estado.opciones.coloresBloque ? COLOR_BLOQUE[estado.bloque] : "var(--acento)";
  for (let i = 0; i < 8; i++) {
    const p = ctx.perillas[i];
    const el = document.createElement("div");
    el.className = "perilla" + (p ? "" : " inactiva");
    el.style.setProperty("--color", color);
    const n = p ? normal(p, ctx.v[p.id]) : 0;
    el.innerHTML = svgPerilla(n, color, !!p) + `<div class="etiqueta">${p ? `P${i + 1} · ${p.nombre.toUpperCase().slice(0, 11)}<b>${formato(p, ctx.v[p.id])}</b>` : "—"}</div>`;
    if (p) {
      const svg = el.querySelector("svg");
      svg.addEventListener("wheel", (e) => { e.preventDefault(); girar(p, e.deltaY < 0 ? 1 : -1, e.shiftKey); }, { passive: false });
      svg.addEventListener("pointerdown", (e) => {
        svg.setPointerCapture(e.pointerId);
        const y0 = e.clientY, n0 = normal(p, bloqueActual().valores[p.id]);
        const mover = (ev) => cambiarValor(p, desdeNormal(p, n0 + (y0 - ev.clientY) / (ev.shiftKey ? 900 : 180)));
        const soltar = () => { svg.removeEventListener("pointermove", mover); svg.removeEventListener("pointerup", soltar); };
        svg.addEventListener("pointermove", mover); svg.addEventListener("pointerup", soltar);
      });
      svg.addEventListener("dblclick", () => cambiarValor(p, modelo(bloqueActual().modelo).params.find((q) => q.id === p.id).def));
      svg.title = t("rueda o arrastrar · Shift = fino · doble clic = valor de fábrica");
    }
    cont.appendChild(el);
  }
}

function dibujarFunciones(ctx) {
  const cont = $("funciones"); cont.innerHTML = "";
  for (let i = 0; i < 4; i++) {
    const p = ctx.funciones[i];
    const el = document.createElement("button");
    el.className = "funcion" + (p ? "" : " inactiva");
    el.innerHTML = p ? `F${i + 1} · ${p.nombre.toUpperCase()}<b>${formato(p, ctx.v[p.id])}</b>` : "—";
    if (p) el.addEventListener("click", () => apretarFuncion(p)); else el.disabled = true;
    cont.appendChild(el);
  }
}

// ---------------------------------------------------------------- dibujo general
let podConectada = false;
function marcarPod() {
  const b = $("conectar-pod");
  if (b.dataset.aviso && podConectada) return;   // está mostrando un "✓ POD: …"
  b.textContent = t(podConectada ? "● POD CONECTADA" : "CONECTAR POD"); b.classList.toggle("conectada", podConectada);
}
function dibujarTodo() {
  document.documentElement.dataset.tema = estado.opciones.tema;
  setIdioma(estado.opciones.idioma); traducirPagina(); marcarPod();
  const ctx = contexto();
  $("pantalla").innerHTML = dibujar(ctx);
  dibujarPanal(); dibujarModelos(); dibujarPerillas(ctx); dibujarFunciones(ctx);
  const pag = $("pagina");
  pag.textContent = t("PÁGINA {a}/{b}", { a: ctx.pagina + 1, b: ctx.paginas }); pag.disabled = ctx.paginas < 2;
  const p = presetActual();
  $("json-preset").textContent = JSON.stringify(limpio(p), null, 1);
  const np = estado.presets.length;
  $("cuenta-presets").textContent = t(np === 1 ? "{n} preset guardado en este navegador, sin límite (la pedalera tiene 21 lugares). Al elegir uno con la POD conectada, se le manda entero."
    : "{n} presets guardados en este navegador, sin límite (la pedalera tiene 21 lugares). Al elegir uno con la POD conectada, se le manda entero.", { n: np });
  guardar();
}

function escalar() {
  const esc = $("escenario");
  esc.style.transform = "none";
  const s = Math.min(window.innerWidth / esc.scrollWidth, window.innerHeight / esc.scrollHeight, 1);
  esc.style.transform = `scale(${s})`;
}

// ---------------------------------------------------------------- arranque
async function iniciar() {
  await cargarCatalogo();
  if (!cargarGuardado()) estado.presets = structuredClone(PRESETS_INICIALES);
  estado.presets.forEach(completar);
  // Abrir directo en un bloque/modelo: ?bloque=COMP&modelo=comp-deluxe&amp=analisis&pagina=2
  const q = new URLSearchParams(location.search);
  if (BLOQUES.includes(q.get("bloque"))) estado.bloque = q.get("bloque");
  if (q.get("modelo") && modelo(q.get("modelo"))) { const bl = bloqueActual(); bl.modelo = q.get("modelo"); bl.valores = valoresDeFabrica(modelo(q.get("modelo"))); bl.on = true; }
  if (q.get("amp")) estado.opciones.estiloAmp = q.get("amp");
  if (q.get("tema")) estado.opciones.tema = q.get("tema");
  if (q.get("pagina")) estado.pagina = (+q.get("pagina") || 1) - 1;
  // Idioma: ?lang=en|es, si no el elegido antes, si no el del navegador
  estado.opciones.idioma = setIdioma(IDIOMAS.includes(q.get("lang")) ? q.get("lang") : estado.opciones.idioma);

  $("preset-ant").addEventListener("click", () => cambiarPreset(-1));
  $("preset-sig").addEventListener("click", () => cambiarPreset(1));
  $("pagina").addEventListener("click", () => { estado.pagina = (estado.pagina + 1) % contexto().paginas; dibujarTodo(); });
  $("restablecer").addEventListener("click", () => { bloqueActual().valores = valoresDeFabrica(modeloActual()); estado.ultima = null; dibujarTodo(); });
  const bpod = $("conectar-pod");
  const marcar = (ok) => { podConectada = ok; delete bpod.dataset.aviso; marcarPod(); };
  bpod.addEventListener("click", async () => {
    try {
      await pod.conectar(marcar, ({ bloque, id, valor }) => {
        bpod.dataset.aviso = "1"; bpod.textContent = `✓ POD: ${bloque} ${id} = ${Math.round(valor * 100) / 100}`;
      });
    }
    catch (err) { marcar(false); alert(err.message); }
  });
  $("importar").addEventListener("click", () => importar($("importar-texto").value));
  $("importar-archivo").addEventListener("change", async (e) => { const f = e.target.files[0]; if (f) importar(await f.text()); e.target.value = ""; });
  $("exportar").addEventListener("click", exportar);
  $("nuevo-preset").addEventListener("click", () => {
    const copia = structuredClone(presetActual()); copia.nombre = `${t(copia.nombre)} ${t("(copia)")}`.slice(0, 40);
    estado.presets.splice(estado.indice + 1, 0, copia); estado.indice++; dibujarTodo(); avisar(t("✓ Nuevo preset \"{nombre}\".", { nombre: copia.nombre }));
  });
  $("borrar-preset").addEventListener("click", () => {
    if (estado.presets.length < 2) return avisar(t("Tiene que quedar al menos un preset."), true);
    if (!confirm(t("¿Borrar \"{nombre}\"?", { nombre: t(presetActual().nombre) }))) return;
    estado.presets.splice(estado.indice, 1); estado.indice = Math.min(estado.indice, estado.presets.length - 1); dibujarTodo(); avisar(t("Preset borrado."));
  });

  const cmp = $("comparar");
  const fin = () => { if (estado.comparando) { estado.comparando = false; cmp.classList.remove("apretado"); dibujarTodo(); } };
  cmp.addEventListener("pointerdown", () => { estado.comparando = true; cmp.classList.add("apretado"); dibujarTodo(); });
  cmp.addEventListener("pointerup", fin); cmp.addEventListener("pointerleave", fin);

  const opc = estado.opciones;
  $("idioma").value = getIdioma();
  $("idioma").addEventListener("change", (e) => { opc.idioma = e.target.value; dibujarTodo(); });
  $("tema").value = opc.tema; $("estilo-amp").value = opc.estiloAmp; $("ayuda").checked = opc.ayuda; $("colores-bloque").checked = opc.coloresBloque;
  $("tema").addEventListener("change", (e) => { opc.tema = e.target.value; dibujarTodo(); });
  $("estilo-amp").addEventListener("change", (e) => { opc.estiloAmp = e.target.value; dibujarTodo(); });
  $("ayuda").addEventListener("change", (e) => { opc.ayuda = e.target.checked; dibujarTodo(); });
  $("colores-bloque").addEventListener("change", (e) => { opc.coloresBloque = e.target.checked; dibujarTodo(); });

  const TECLAS_PERILLA = ["q", "w", "e", "r", "a", "s", "d", "f"], TECLAS_FUNCION = ["z", "x", "c", "v"];
  document.addEventListener("keydown", (e) => {
    if (["SELECT", "INPUT", "TEXTAREA"].includes(e.target.tagName)) return;
    const k = e.key.toLowerCase(), ctx = contexto();
    if (k >= "1" && k <= "7") elegirBloque(BLOQUES[+k - 1]);
    else if (TECLAS_PERILLA.includes(k)) { const p = ctx.perillas[TECLAS_PERILLA.indexOf(k)]; if (p) girar(p, e.shiftKey ? -1 : 1); }
    else if (TECLAS_FUNCION.includes(k)) { const p = ctx.funciones[TECLAS_FUNCION.indexOf(k)]; if (p) apretarFuncion(p); }
    else if (e.key === "ArrowLeft") cambiarPreset(-1);
    else if (e.key === "ArrowRight") cambiarPreset(1);
    else if (e.key === " ") { e.preventDefault(); alternarBloque(); }
  });

  window.addEventListener("resize", escalar);
  dibujarTodo();
  escalar();
}

iniciar().catch((err) => {
  const pre = Object.assign(document.createElement("pre"), { textContent: t("No se pudo iniciar el simulador:\n{error}\n\n¿Lo abriste con el servidor? (ver README)", { error: err.stack || err }) });
  pre.style.cssText = "padding:20px;color:#b00"; document.body.replaceChildren(pre);
});
