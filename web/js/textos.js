// Explicación de cada modelo para la pantalla: qué es y cómo usarlo en el bajo.
// Lenguaje llano; cada texto entra en 3 o 4 renglones.
export const TEXTOS = {
  // ---------- AMP
  "amp-round": "El clásico de estudio de los 60: un amp chico y valvular que suena redondo y cálido. Ideal para Motown, soul y todo lo que pida graves gordos sin saturar. Con el Drive bajo queda limpio; subilo apenas para que \"respire\".",
  "amp-grit": "El amp de rock por excelencia: valvular, enorme y con medios que empujan. Limpio es gordo y definido; con Drive arriba aparece ese gruñido de rock clásico. El Mid y su frecuencia deciden si el bajo se corta entre las guitarras.",
  "amp-vintage": "Un amp de bajo de los 60 que terminó siendo famoso con guitarras. Suena vintage, suelto y con un quiebre suave cuando le pegás fuerte. El botón Bright le suma brillo arriba; el Sag lo hace más blando y comprimido.",
  "amp-punch": "Transistorizado y punzante, el sonido del rock y el funk de los 80 y 90. Mucho ataque y claridad para el slap y la púa. El Contour saca medios (sonido \"en V\") y el Boost le agrega empuje.",
  "amp-modern": "Saturación moderna: mezcla la señal limpia con una distorsión controlada, como hacen los bajistas de metal y rock actual. Blend decide cuánto sucio entra; Grunt y Attack tallan graves y agudos de la parte saturada. El EQ va en dB.",
  "amp-studio": "Un preamp de estudio moderno: limpio, firme y con mucho rango en el EQ. Sirve para casi todo, del jazz al pop. Gain y Drive suman calidez de válvula sin perder definición; el Mid Freq elige dónde actúa el Mid.",
  "amp-deep": "Potente y profundo, con graves amplios y un medio bien definido. Bueno para rock pesado y para tocar con banda fuerte. El selector Voice cambia el carácter del EQ, del más plano al más esculpido.",
  // ---------- CAB
  "cab-1x15": "Un solo parlante de 15\": grave redondo y suave, agudos recortados. Va perfecto con el ROUND para sonidos vintage.",
  "cab-8x10": "La \"heladera\": ocho parlantes de 10\". Mucho empuje en los medios-graves y presencia de rock. La pareja natural del GRIT.",
  "cab-2x15": "Dos parlantes de 15\" en caja abierta: grave amplio y algo flojo, muy vintage.",
  "cab-4x10": "Cuatro de 10\": el gabinete todoterreno. Graves firmes, medios claros y buen ataque para cualquier estilo.",
  "cab-4x10-b": "Cuatro de 10\" con más brillo y ataque, pensado para slap y sonidos modernos.",
  "cab-1x12": "Un parlante de 12\": compacto y directo, con medios marcados. Bueno para grabar y para que el bajo se oiga en la mezcla.",
  "cab-6x10": "Seis de 10\": mucho volumen de aire y grave profundo, para tocar fuerte.",
  // ---------- COMP
  "comp-optical": "Compresor óptico: empareja las notas de forma suave y musical, casi sin que se note. Compression dice cuánto aprieta; Blend mezcla con la señal original para no perder ataque.",
  "comp-la": "El compresor de estudio más famoso: lento, cálido y muy natural. Peak Reduction es cuánto comprime; Gain recupera el volumen. Ideal para dejar el bajo parejo en toda la canción.",
  "comp-deluxe": "Compresor completo, con todos los ajustes a mano: umbral, proporción, ataque y relevo. Ataque lento deja pasar el golpe de la púa; ataque rápido lo achata.",
  "comp-limiter": "Limitador de estudio: pone un techo a los picos para que ninguna nota salte. Con Ratio alto funciona como un tope; con Ratio bajo, como un compresor suave.",
  // ---------- SYNTH
  "synth-octave": "Suma una octava abajo de lo que tocás: el bajo se vuelve enorme. Normal es tu nota, Octave la de abajo. Funciona mejor tocando de a una nota y arriba en el diapasón.",
  "synth-growl": "Un filtro que \"habla\" y gruñe, como un synth. Freq y Q definen dónde y cuán fuerte resuena; Speed lo mueve solo o al ritmo de la canción.",
  "synth-string": "Convierte el bajo en un synth de cuerdas, con ataque lento y colchón. Attack decide cuánto tarda en aparecer cada nota.",
  "synth-mutant": "El auto-wah de los 70: el filtro se abre según cuán fuerte tocás. El sonido del funk. Peak marca la resonancia y Range hacia dónde barre.",
  // ---------- DIST
  "dist-boost": "Un realce limpio: sube el volumen y engorda la señal sin ensuciarla. Sirve para solos o para empujar al amp a saturar.",
  "dist-overdrive": "Overdrive suave y transparente: suma saturación sin comerse los graves. Con Gain bajo da calidez; arriba, un crunch de rock.",
  "dist-distort": "Preamp con saturación pensado para bajo: de limpio con grano a distorsión gorda. Blend mezcla con la señal limpia para conservar los graves.",
  "dist-fuzz": "Fuzz clásico de los 70: espeso, con mucho sustain y una pared de sonido. Sustain es cuánto fuzz; Tone va de oscuro a filoso.",
  // ---------- MOD/DLY
  "mod-chorus": "Chorus: duplica tu señal apenas desafinada y la hace ondular. Da amplitud y brillo; muy usado en el bajo de los 80. Rate es la velocidad y Depth la profundidad.",
  "mod-flanger": "Flanger: un barrido metálico tipo \"avión\". Regen lo hace más intenso y Manual elige dónde arranca el barrido.",
  "mod-phaser": "Phaser: un remolino suave que se mueve con la velocidad. Con Rate lento queda sutil; rápido, psicodélico.",
  "mod-delay": "Delay digital vintage: repite lo que tocás. Con tempo, las repeticiones caen justo con la canción. Feedback es cuántas repeticiones, Mix cuán fuertes.",
  "mod-looper": "Looper: grabás una frase y queda sonando en bucle para tocar encima. Hasta 30 segundos, todo con una pisada.",
};

// Corta un texto en renglones de hasta n caracteres
export function renglones(texto, n) {
  const out = []; let linea = "";
  for (const pal of texto.split(" ")) {
    if ((linea + " " + pal).trim().length > n) { out.push(linea.trim()); linea = pal; }
    else linea += " " + pal;
  }
  if (linea.trim()) out.push(linea.trim());
  return out;
}
