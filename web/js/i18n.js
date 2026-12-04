// Traducciones. La clave es el texto en castellano (si falta una traducción, se ve en castellano).
// Los textos con datos usan {marcadores}: t("umbral {n} dB", { n: -30 }).
export const IDIOMAS = ["es", "en"];

const EN = {
  // ---------- index.html
  "Bass Nitro Kit · simulador": "Bass Nitro Kit · simulator",
  "ESCRITORIO · SIMULADOR": "DESKTOP · SIMULATOR",
  "BLOQUES": "BLOCKS",
  "clic = editar<br>doble clic = prender / apagar": "click = edit<br>double-click = on / off",
  "Pantalla 4,3\" IPS · 800×480 · sin táctil": "4.3\" IPS screen · 800×480 · no touch",
  "Preset anterior": "Previous preset",
  "Preset siguiente": "Next preset",
  "Mantener apretado: escuchar sin el efecto": "Hold down: hear it without the effect",
  "ANTES / DESPUÉS": "BEFORE / AFTER",
  "Vuelve el modelo a sus valores de fábrica": "Resets the model to its factory values",
  "VALORES DE FÁBRICA": "FACTORY DEFAULTS",
  "Manda los cambios a la POD Express real por USB (Chrome)": "Sends your changes to the real POD Express over USB (Chrome)",
  "CONECTAR POD": "CONNECT POD",
  "● POD CONECTADA": "● POD CONNECTED",
  "MODELOS DEL BLOQUE": "BLOCK MODELS",
  "PERILLAS · se prenden según lo que use el modelo · rueda del mouse o arrastrar": "KNOBS · light up according to what the model uses · mouse wheel or drag",
  "FUNCIONES": "FUNCTIONS",
  "Personalizar": "Customize",
  "En el equipo real esto se abre desde el celular por WiFi.": "On the real unit this opens from your phone over WiFi.",
  "Tema": "Theme",
  "Oscuro · ámbar": "Dark · amber",
  "Oscuro · azul hielo": "Dark · ice blue",
  "Vintage · crema": "Vintage · cream",
  "Monocromo": "Monochrome",
  "Pantalla del amplificador": "Amp screen",
  "Frente clásico": "Classic front panel",
  "Análisis (ecualización + saturación)": "Analysis (EQ + saturation)",
  "Carácter (radar)": "Character (radar)",
  "Mostrar ayuda de cada perilla (💡)": "Show help for each knob (💡)",
  "Perillas con el color del bloque": "Knobs in the block's color",
  "Atajos de teclado": "Keyboard shortcuts",
  "<b>1–7</b> elegir bloque": "<b>1–7</b> select block",
  "<b>Q W E R / A S D F</b> perillas 1–8 (con <b>Shift</b> bajan)": "<b>Q W E R / A S D F</b> knobs 1–8 (<b>Shift</b> turns them down)",
  "<b>Z X C V</b> funciones 1–4": "<b>Z X C V</b> functions 1–4",
  "<b>← →</b> preset anterior / siguiente": "<b>← →</b> previous / next preset",
  "<b>Espacio</b> prender / apagar el bloque": "<b>Space</b> turn the block on / off",
  "EN DESARROLLO": "IN DEVELOPMENT",
  "Copia el preset actual como uno nuevo": "Copies the current preset as a new one",
  "Nuevo": "New",
  "Borra el preset actual": "Deletes the current preset",
  "Borrar": "Delete",
  "Baja todos los presets en un archivo JSON": "Downloads all presets as a JSON file",
  "Exportar": "Export",
  "Pegá acá un preset en JSON (por ejemplo, el que te devuelve ChatGPT con el prompt de docs/ai-prompt.md) o un archivo exportado.": "Paste a preset in JSON here (for example, the one ChatGPT gives you with the prompt in docs/ai-prompt.md) or an exported file.",
  "Importar": "Import",
  "Abrir archivo": "Open file",
  "Preset actual": "Current preset",
  // ---------- app.js
  "No es un JSON válido: {error}": "Not valid JSON: {error}",
  "Importado {n}": "Imported {n}",
  "{nombre}: bloque desconocido \"{k}\", se ignora.": "{nombre}: unknown block \"{k}\", ignored.",
  "{nombre}: modelo \"{m}\" no existe en {b}, uso {uso}.": "{nombre}: model \"{m}\" doesn't exist in {b}, using {uso}.",
  "{nombre}: {b} · \"{pk}\" no es una perilla de {m}, se ignora.": "{nombre}: {b} · \"{pk}\" is not a {m} knob, ignored.",
  "{nombre}: {b} · {m} todavía no está mapeado; se muestra pero no se manda a la POD.": "{nombre}: {b} · {m} is not mapped yet; it's shown but not sent to the POD.",
  "\"{nombre}\" importado": "\"{nombre}\" imported",
  "{n} presets importados": "{n} presets imported",
  " y mandado a la POD": " and sent to the POD",
  "prendido": "on",
  "apagado": "off",
  "{m} (todavía sin mapear)": "{m} (not mapped yet)",
  "rueda o arrastrar · Shift = fino · doble clic = valor de fábrica": "wheel or drag · Shift = fine · double-click = factory value",
  "PÁGINA {a}/{b}": "PAGE {a}/{b}",
  "{n} preset guardado en este navegador, sin límite (la pedalera tiene 21 lugares). Al elegir uno con la POD conectada, se le manda entero.":
    "{n} preset saved in this browser, no limit (the pedal has 21 slots). When you pick one with the POD connected, the whole preset is sent to it.",
  "{n} presets guardados en este navegador, sin límite (la pedalera tiene 21 lugares). Al elegir uno con la POD conectada, se le manda entero.":
    "{n} presets saved in this browser, no limit (the pedal has 21 slots). When you pick one with the POD connected, the whole preset is sent to it.",
  "(copia)": "(copy)",
  "✓ Nuevo preset \"{nombre}\".": "✓ New preset \"{nombre}\".",
  "Tiene que quedar al menos un preset.": "You need to keep at least one preset.",
  "¿Borrar \"{nombre}\"?": "Delete \"{nombre}\"?",
  "Preset borrado.": "Preset deleted.",
  "No se pudo iniciar el simulador:\n{error}\n\n¿Lo abriste con el servidor? (ver README)": "The simulator couldn't start:\n{error}\n\nDid you open it through the server? (see README)",
  // ---------- pod.js
  "Este navegador no tiene Web MIDI (usá Chrome).": "This browser doesn't support Web MIDI (use Chrome).",
  "No encuentro la POD Express por USB. ¿Está conectada y prendida?": "Can't find the POD Express over USB. Is it plugged in and powered on?",
  // ---------- presets.js (nombres de los presets de ejemplo)
  "Limpio con cuerpo": "Clean with body",
  "Saturado": "Driven",
  "Octavador funk": "Funk octaver",
  // ---------- modelo.js · formato()
  "Con tempo": "Synced",
  "Libre": "Free",
  "Sí": "Yes",
  "{a} de {b}": "{a} of {b}",
  // ---------- pantallas.js
  " · pág. {a}/{b}": " · pg. {a}/{b}",
  "P = perilla · F = botón de función": "P = knob · F = function button",
  " · PÁGINA cambia a los ajustes finos": " · PAGE switches to fine settings",
  "TODAVÍA SIN MAPEAR · SÓLO SE MUESTRA": "NOT MAPPED YET · DISPLAY ONLY",
  "ENTRADA → SALIDA (dB)": "INPUT → OUTPUT (dB)",
  "umbral {n} dB": "threshold {n} dB",
  "TUS NOTAS · ANTES Y DESPUÉS": "YOUR NOTES · BEFORE AND AFTER",
  "gris = sin compresor · color = con compresor · {r}:1": "gray = dry · color = compressed · {r}:1",
  "ENTRA · tu nota limpia": "IN · your clean note",
  "SALE · recortada ({n}%)": "OUT · clipped ({n}%)",
  "ARMÓNICOS QUE SE SUMAN · blanco = la nota · color = lo que agrega": "ADDED HARMONICS · white = the note · color = what it adds",
  "MODULACIÓN · {modo} · profundidad {n}%": "MODULATION · {modo} · depth {n}%",
  "sigue el tempo": "follows the tempo",
  "velocidad libre": "free rate",
  "TU SEÑAL Y SU COPIA DESAFINADA APENAS": "YOUR SIGNAL AND A SLIGHTLY DETUNED COPY",
  "LOS HUECOS QUE SE MUEVEN (PHASER)": "THE MOVING NOTCHES (PHASER)",
  "EL PEINE DE FRECUENCIAS (FLANGER)": "THE FREQUENCY COMB (FLANGER)",
  "{titulo} · se desplazan con la modulación": "{titulo} · they shift with the modulation",
  "REPETICIONES · 2 COMPASES": "REPEATS · 2 BARS",
  "con tempo · ": "synced · ",
  "{ms} ms · {n} repeticiones audibles": "{ms} ms · {n} audible repeats",
  "TU NOTA + LA OCTAVA DE ABAJO": "YOUR NOTE + THE OCTAVE BELOW",
  "tu nota": "your note",
  "una octava abajo (la mitad de rápida)": "one octave down (half the speed)",
  "lo que sale": "what comes out",
  "EL FILTRO QUE SE ABRE Y SE CIERRA": "THE FILTER THAT OPENS AND CLOSES",
  "el pico barre de un lado a otro según cómo tocás": "the peak sweeps back and forth with how you play",
  "CÓMO SE APAGA UNA NOTA · la puerta corta debajo del umbral": "HOW A NOTE FADES OUT · the gate cuts below the threshold",
  "acá cierra": "closes here",
  "LOOPER · hasta 30 segundos · se maneja con la pisada ON": "LOOPER · up to 30 seconds · run it with the ON footswitch",
  "vuelta base": "base loop",
  "capa {n}": "layer {n}",
  "1 parlante de {pulg}\"": "one {pulg}\" speaker",
  "{n} parlantes de {pulg}\"": "{n} × {pulg}\" speakers",
  "ECUALIZACIÓN RESULTANTE": "RESULTING EQ",
  "sin gabinete": "no cabinet",
  "ECUALIZACIÓN · {cab}": "EQ · {cab}",
  "SATURACIÓN (Drive + Master)": "SATURATION (Drive + Master)",
  "cuánto le pegás →": "how hard you hit it →",
  "GRAVES": "LOWS", "MEDIOS": "MIDS", "BRILLO": "BRIGHTNESS", "SATURACIÓN": "SATURATION", "VOLUMEN": "VOLUME", "CUERPO": "BODY",
  "CÓMO SUENA ESTE AJUSTE": "HOW THIS SETTING SOUNDS",
  "Saturado y con garra.": "Driven and gritty.",
  "Gordo y con cuerpo, poca saturación.": "Fat and full-bodied, little drive.",
  "Brillante y definido.": "Bright and defined.",
  "Equilibrado.": "Balanced.",
  "CÓMO RECORTA EL GABINETE": "HOW THE CABINET SHAPES THE TONE",
  "BLOQUE APAGADO": "BLOCK OFF",
  "doble clic en el hexágono (o Espacio) para prenderlo": "double-click the hexagon (or press Space) to turn it on",
  "ANTES · efecto apagado": "BEFORE · effect off",
};
const DICCIONARIOS = { en: EN };

const detectar = () => (typeof navigator !== "undefined" && /^es/i.test(navigator.language || "") ? "es" : "en");
let actual = detectar();

export const getIdioma = () => actual;
export function setIdioma(l) {
  actual = IDIOMAS.includes(l) ? l : detectar();
  if (typeof document !== "undefined") document.documentElement.lang = actual;
  return actual;
}
// Elige entre el castellano y el texto del idioma actual (para los textos largos: TEXTOS, AYUDA).
export const segun = (es, otros) => (actual === "es" ? es : otros?.[actual] ?? es);

export function t(clave, vars) {
  const s = actual === "es" ? clave : DICCIONARIOS[actual]?.[clave] ?? clave;
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m)) : s;
}

// Textos fijos del HTML: data-i18n (texto), data-i18n-html (con etiquetas), data-i18n-title, data-i18n-placeholder.
// La primera vez guarda el castellano original como clave.
export function traducirPagina(raiz = document) {
  const pares = [["i18n", (el) => el.textContent.trim(), (el, s) => { el.textContent = s; }],
    ["i18nHtml", (el) => el.innerHTML.trim(), (el, s) => { el.innerHTML = s; }],
    ["i18nTitle", (el) => el.title, (el, s) => { el.title = s; }],
    ["i18nPlaceholder", (el) => el.placeholder, (el, s) => { el.placeholder = s; }]];
  for (const [dato, leer, poner] of pares) {
    const attr = "data-" + dato.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
    raiz.querySelectorAll(`[${attr}]`).forEach((el) => {
      if (!el.dataset[dato]) el.dataset[dato] = leer(el);
      poner(el, t(el.dataset[dato]));
    });
  }
  document.title = t("Bass Nitro Kit · simulador");
  document.documentElement.lang = actual;
}
