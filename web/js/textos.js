// Explicación de cada modelo para la pantalla: qué es y cómo usarlo en el bajo.
// Lenguaje llano; cada texto entra en 3 o 4 renglones.
import { segun } from "./i18n.js";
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

const TEXTOS_EN = {
  // ---------- AMP
  "amp-round": "The classic 60s studio sound: a small tube amp that sounds round and warm. Ideal for Motown, soul and anything that wants fat lows without breakup. With Drive low it stays clean; nudge it up so it \"breathes\".",
  "amp-grit": "The ultimate rock amp: tube-driven, huge, with mids that push. Clean it's fat and defined; with Drive up you get that classic rock growl. Mid and its frequency decide whether the bass cuts through the guitars.",
  "amp-vintage": "A 60s bass amp that ended up famous with guitarists. Vintage, loose, with a smooth breakup when you dig in. The Bright switch adds sparkle on top; Sag makes it softer and more compressed.",
  "amp-punch": "Solid-state and punchy: the sound of 80s and 90s rock and funk. Lots of attack and clarity for slap and pick. Contour scoops the mids (a \"V\" curve) and Boost adds extra push.",
  "amp-modern": "Modern drive: blends the clean signal with controlled distortion, like today's metal and rock bassists do. Blend sets how much dirt comes in; Grunt and Attack shape the lows and highs of the driven part. The EQ is in dB.",
  "amp-studio": "A modern studio preamp: clean, tight and with a wide-ranging EQ. Works for almost anything, from jazz to pop. Gain and Drive add tube warmth without losing definition; Mid Freq picks where the Mid acts.",
  "amp-deep": "Powerful and deep, with broad lows and a well-defined midrange. Great for heavy rock and for playing with a loud band. The Voice selector changes the EQ character, from flatter to more sculpted.",
  // ---------- CAB
  "cab-1x15": "A single 15\" speaker: round, smooth lows with rolled-off highs. A perfect match for ROUND for vintage tones.",
  "cab-8x10": "The \"fridge\": eight 10\" speakers. Huge low-mid push and rock presence. GRIT's natural partner.",
  "cab-2x15": "Two 15\" speakers in an open-back box: wide, slightly loose lows, very vintage.",
  "cab-4x10": "Four 10s: the do-it-all cabinet. Firm lows, clear mids and good attack for any style.",
  "cab-4x10-b": "Four 10s with more brightness and attack, made for slap and modern tones.",
  "cab-1x12": "A single 12\" speaker: compact and direct, with pronounced mids. Good for recording and for being heard in the mix.",
  "cab-6x10": "Six 10s: lots of air moving and deep lows, for playing loud.",
  // ---------- COMP
  "comp-optical": "Optical compressor: evens out your notes in a smooth, musical way, almost without you noticing. Compression sets how hard it squeezes; Blend mixes in the dry signal so you keep the attack.",
  "comp-la": "The most famous studio compressor: slow, warm and very natural. Peak Reduction is how much it compresses; Gain brings the volume back up. Ideal for keeping the bass even across the whole song.",
  "comp-deluxe": "A full compressor with every control at hand: threshold, ratio, attack and release. A slow attack lets the pick's attack through; a fast attack flattens it.",
  "comp-limiter": "Studio limiter: puts a ceiling on the peaks so no note jumps out. With a high Ratio it works as a hard stop; with a low Ratio, as a gentle compressor.",
  // ---------- SYNTH
  "synth-octave": "Adds an octave below what you play: the bass gets massive. Normal is your note, Octave the one below. Works best playing single notes higher up the neck.",
  "synth-growl": "A filter that \"talks\" and growls like a synth. Freq and Q set where and how strongly it resonates; Speed moves it on its own or in time with the song.",
  "synth-string": "Turns your bass into a string synth, with slow attack and a lush pad. Attack sets how long each note takes to fade in.",
  "synth-mutant": "The 70s auto-wah: the filter opens depending on how hard you play. The sound of funk. Peak sets the resonance and Range where it sweeps.",
  // ---------- DIST
  "dist-boost": "A clean boost: raises the volume and fattens the signal without dirtying it. Use it for solos or to push the amp into breakup.",
  "dist-overdrive": "Smooth, transparent overdrive: adds grit without eating your low end. Low Gain gives warmth; turned up, a rock crunch.",
  "dist-distort": "A drive preamp made for bass: from clean with grain to fat distortion. Blend mixes in the clean signal to keep the lows.",
  "dist-fuzz": "Classic 70s fuzz: thick, with tons of sustain and a wall of sound. Sustain is how much fuzz; Tone goes from dark to cutting.",
  // ---------- MOD/DLY
  "mod-chorus": "Chorus: doubles your signal slightly detuned and makes it shimmer. Adds width and sparkle; a staple of 80s bass. Rate is the speed and Depth the intensity.",
  "mod-flanger": "Flanger: a metallic \"jet plane\" sweep. Regen makes it more intense and Manual sets where the sweep starts.",
  "mod-phaser": "Phaser: a gentle swirl that moves with the speed. With a slow Rate it stays subtle; fast, it gets psychedelic.",
  "mod-delay": "Vintage digital delay: repeats what you play. Synced to tempo, the repeats land right with the song. Feedback is how many repeats, Mix how loud.",
  "mod-looper": "Looper: record a phrase and it keeps playing in a loop so you can play over it. Up to 30 seconds, all with one footswitch.",
};
// Texto del modelo en el idioma actual
export const textoModelo = (id) => segun(TEXTOS[id], { en: TEXTOS_EN[id] }) || "";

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
