<p align="center"><img src="docs/img/logo.png" alt="Bass Nitro Kit" width="140"></p>

# Bass Nitro Kit

**Un kit de nitro para el motor de la POD Express Bass: control MIDI por USB + IA, desde el navegador.**

Como un turbo que se le acopla al motor de un auto, no toca nada adentro de la pedalera: se le conecta por USB y le
suma más controles, presets ilimitados y sonidos de temas hechos con IA.

**[▶ Probalo en vivo](https://marcosjaule.github.io/bass-nitro-kit/?lang=es)** (Chrome o Edge; sin la pedalera funciona como simulador)

🇬🇧 [English version](README.md)

Investigación del **protocolo MIDI por USB de la Line 6 POD Express Bass** y un **controlador web** que maneja la
pedalera desde Chrome, sin instalar nada: elegir el modelo de cada bloque, mover las perillas y prender o apagar
bloques, en tiempo real.

Todo salió de **observar los mensajes MIDI** que intercambian POD Express Edit y la pedalera, y de comprobar que la
pedalera acepta esos mismos mensajes mandados desde un programa propio. No se modificó la app ni el firmware.

## Por qué la POD Express

Compré la POD Express Bass porque conocía la trayectoria de Line 6 y la calidad de sus efectos: los modelos vienen de
la familia HX, la misma de sus equipos grandes. Y es un **todo en uno**: amps, gabinetes, compresores, synths y efectos
en una pedalera chica, que además funciona como placa de sonido por USB.

Para alguien que está aprendiendo es **perfecta**. En lugar de gastar en un pedal acá y otro allá, que después no sabés
si vas a usar, tenés todo en un solo equipo para probar, comparar y descubrir qué sonido te gusta. Es un equipazo.

Bass Nitro Kit nació como un proyecto **para aprender a hacer tu propio controlador**. La POD pone el sonido y funciona
como un **motor de caja negra perfecto**: adentro ya están los amps y los efectos, con la calidad de Line 6, y uno sólo
tiene que saber qué mensajes mandarle. Así te podés concentrar en lo divertido, que es diseñar tu controlador:
perillas, botones, pantalla, gráficos, y aprender en el camino cómo funciona el MIDI, la electrónica y el sonido.

> Proyecto personal, sin relación con Line 6 ni con ningún fabricante. Cada uno lo usa con su pedalera bajo su propia
> responsabilidad. Ver [Marcas, propiedad y responsabilidad](#marcas-propiedad-y-responsabilidad).

## Qué le suma el kit

| | Pedalera sola | Con Bass Nitro Kit |
|---|---|---|
| Controles | pocas perillas, combinaciones con ALT | una perilla por parámetro, un botón por bloque y por modelo |
| Presets | 21 lugares | **ilimitados**: viven en el controlador y se le mandan a la pedalera por MIDI al elegirlos *(en desarrollo)* |
| Aprender | — | cada amp y pedal dibujado como el equipo que imita, con explicaciones y gráficos |
| Sonidos de temas | armarlos a mano | pedírselos a una IA con [el prompt](docs/es/prompt-ia.md), pegar el resultado y listo *(en desarrollo)* |

## Prueba rápida (2 minutos)

Lo más rápido: abrí la **[demo en vivo](https://marcosjaule.github.io/bass-nitro-kit/?lang=es)**. Para correrlo en tu compu:

Sólo hace falta **Chrome** (o Edge) y **Python 3** (en macOS ya viene).

1. Bajá el proyecto: botón verde **Code → Download ZIP** y descomprimilo, o `git clone` de este repositorio.
2. Abrí el controlador:
   - **macOS:** doble clic en `web/abrir.command`.
   - **Windows / Linux:** en una terminal, dentro de la carpeta, `python3 web/servidor.py` (en Windows `py web\servidor.py`)
     y abrí **http://localhost:8790** en Chrome.
3. **Sin pedalera:** funciona como simulador. Tocá los bloques (hexágonos), elegí modelos abajo y mové las perillas
   con la rueda del mouse o arrastrando.
4. **Con la POD Express Bass:** enchufala por USB, **cerrá POD Express Edit**, tocá **CONECTAR POD** y aceptá el
   permiso de MIDI. Elegí el bloque **AMP**, modelo **GRIT**, y mové **DRIVE**: tiene que cambiar el sonido en la
   pedalera.

## Estado

El proyecto quedó **a medias**: vendí la pedalera, así que no puedo seguir mapeando. Lo publico para que otro con una
POD Express Bass lo pueda completar siguiendo el mismo método ([cómo mapear](docs/es/como-capturar.md)).

| Bloque | Estado |
|---|---|
| Gate | ✅ Threshold, Decay, Level |
| Compresor | ✅ los 4 modelos (OPTICAL, LA, DELUXE, LIMITER) |
| Synth | ✅ los 4 modelos (OCTAVE, GROWL, STRING, MUTANT) |
| Amp | ✅ los 7 modelos y el vacío (todos capturados; el envío desde el controlador se confirmó con GRIT, falta probar el resto) |
| Gabinete | ⏳ sólo se sabe que la pedalera lo cambia sola al elegir un amp |
| Distorsión | ⏳ sin mapear |
| Mod / Delay | ⏳ sin mapear |
| Presets completos | ⏳ sin mapear |

## Presets ilimitados y sonidos de temas con IA (en desarrollo)

> 🚧 Estas dos funciones están **en desarrollo**: andan en el controlador web, pero mandar un preset completo a la
> pedalera todavía no se probó con el equipo.

- **Presets ilimitados.** La pedalera tiene 21 lugares. Bass Nitro Kit guarda todos los presets que quieras (hoy en el
  navegador; en un controlador físico, en una tarjeta SD o memoria flash) y, al elegir uno con la POD conectada, le
  manda el preset entero por MIDI: el modelo y cada perilla de cada bloque. El panel **Presets** permite crearlos,
  borrarlos, importarlos y exportarlos como archivos JSON.
- **Sonidos de temas con IA.** Elegimos temas, una app de IA que saca el sonido de un tema (separa el bajo de la grabación
  y propone ajustes para otra pedalera) sugirió el sonido de cada uno, y lo tradujimos a los modelos de la POD. Ahora se puede hacer lo mismo con ChatGPT o cualquier
  chat de IA: [`docs/es/prompt-ia.md`](docs/es/prompt-ia.md) tiene un prompt listo para pegar, con el catálogo de
  modelos y perillas, para que la IA conteste en el formato del controlador. Pegás el resultado en **Importar** y va a
  la pedalera. Ejemplos: *Livin' On A Prayer* (probado), *(I Just) Died In Your Arms* y *Knockin' On Heaven's Door*,
  en [`docs/presets/song-examples.json`](docs/presets/song-examples.json).

## Cómo se conecta

La POD sigue siendo el cerebro: el bajo entra en ella y el sonido sale de ella. **Bass Nitro Kit** sólo le manda
órdenes por USB, desde la computadora (A) o desde un controlador de piso o de escritorio propio (B).

![Diagrama de conexiones: bajo, POD Express Bass, amplificador, computadora o controlador de piso](docs/img/conexiones.svg)

## Capturas

**Bass Nitro Kit** simula un controlador de piso con pantalla, perillas y botones. Cada amp y cada pedal tiene su
propia pantalla, y las perillas sólo se prenden si el modelo las usa. La interfaz está en castellano y en inglés (se elige en el panel de la derecha).

![El controlador con el amp GRIT](docs/img/controlador.png)

| | |
|---|---|
| ![Amp VINTAGE](docs/img/amp-vintage.png) | ![Amp ROUND](docs/img/amp-round.png) |
| ![Compresor OPTICAL](docs/img/comp-optical.png) | ![Synth OCTAVE](docs/img/synth-octave.png) |

## La idea: un controlador de piso o de escritorio

La POD Express Bass tiene mucho adentro (siete amps, compresores, synths, efectos), pero en la pedalera se maneja
con pocas perillas y pisadas. La idea de **Bass Nitro Kit** es **aprovechar ese poder con más controles a mano**: un
controlador **de piso o de escritorio**, con una perilla por parámetro, botones por bloque y por modelo, y una
pantalla.

Y además **aprender mientras tocás**: cada amp y cada pedal se ve como el equipo que imita, con una explicación
corta de qué hace y de cada perilla, y gráficos que muestran lo que pasa con el sonido (la curva de ecualización del
amp, la curva del compresor, cuánto aprieta en cada nota).

El controlador web es el prototipo de esa interfaz. Para pasarlo a un equipo físico:

Como todo pasa por **USB MIDI** con mensajes SysEx documentados, se puede armar con hardware chico y barato:

- **ESP32-S3** (o cualquier placa con **USB OTG en modo host**, como Teensy 4.1 o RP2040 con USB host): hace de
  "computadora" para la POD, manda el latido de sesión cada 5 s y las órdenes de [`docs/es/protocolo.md`](docs/es/protocolo.md)
  (cambiar parámetro, cambiar de modelo, leer). Encoders o potenciómetros para las perillas, botones para los bloques,
  una pantalla chica SPI (ST7789, ILI9341) y anillos de LEDs WS2812. Con la librería de USB Host de ESP-IDF o
  TinyUSB y su clase MIDI alcanza.
- **Raspberry Pi** con una pantalla de 4,3": corre este mismo controlador web en Chromium a pantalla completa, con
  Web MIDI, y lee perillas y botones por GPIO. Era el plan inicial.

Según el manual, el USB de la pedalera **es sólo de datos**: la POD no toma corriente por USB (va con su fuente de
9 V o con pilas) y no funciona a través de un hub USB, así que la placa se conecta directo.

## Qué hay

- **[`docs/es/protocolo.md`](docs/es/protocolo.md)**: el formato de los mensajes, el empaquetado de 7 bits, las órdenes
  (cambiar un parámetro, cambiar de modelo, leer un parámetro, sesión) y la tabla de códigos de cada bloque y modelo.
- **[`web/`](web)**: el controlador. Simula un controlador de piso con pantalla, perillas y botones; con
  **CONECTAR POD** manda los cambios a la pedalera real por Web MIDI.
- **[`herramientas/`](herramientas)**: utilidades de línea de comandos para macOS: mandar y escuchar SysEx
  (`midi.swift`), mandar un parámetro (`pod.py`) y decodificar capturas de MIDI Monitor (`leer_captura.py`).
- **[`docs/es/como-capturar.md`](docs/es/como-capturar.md)**: el paso a paso para mapear lo que falta.
- **[`docs/es/prompt-ia.md`](docs/es/prompt-ia.md)** y **[`docs/presets/`](docs/presets)**: el prompt para la IA y los
  temas de ejemplo *(en desarrollo)*.

## Atajos y detalles

- Teclado: `1`–`7` elegir bloque, `Q W E R / A S D F` perillas (con Shift bajan), `Espacio` prender o apagar el bloque.
- Hace falta Chrome o Edge porque Web MIDI con SysEx no anda en Safari ni Firefox, y hay que abrirlo con el servidor
  (no con doble clic en `index.html`) porque los módulos de JavaScript no cargan desde `file://`.

## Cómo funciona, en una línea

Cada orden es un SysEx de Line 6 (`F0 00 01 0C 25 07 4D 00 …`) con un contador, un tipo y datos empaquetados de a 7
bytes. Cambiar una perilla son dos mensajes: un anuncio (orden 10) y el dato `<bloque> <parámetro> <tipo> <valor>`.
El detalle está en [`docs/es/protocolo.md`](docs/es/protocolo.md).

## Marcas, propiedad y responsabilidad

**La POD Express Bass no es mía: es un producto de Line 6.** Line 6, POD, POD Express, POD Express Bass y POD Express
Edit son marcas registradas de Line 6, Inc. (Yamaha Guitar Group) y/o sus empresas relacionadas. Todos los demás
nombres de productos y marcas que se mencionan (incluidos los de los amplificadores y efectos en los que se basan los
modelos) **pertenecen a sus respectivos dueños, no a mí**.

Este proyecto **no está afiliado, avalado ni patrocinado** por Line 6 ni por ningún otro fabricante. La información
del protocolo sale sólo de observar los mensajes MIDI entre la app oficial y la pedalera; no se modificó ni se
redistribuye software ni firmware de nadie.

**Cada uno usa su pedalera como quiera y bajo su propia responsabilidad.** Este proyecto se comparte tal como está,
sin garantías de ningún tipo: no me hago responsable por daños, pérdida de presets o configuraciones, fallas de
funcionamiento ni por la pérdida de la garantía del fabricante que pudieran resultar de usarlo. Para soporte oficial
del equipo, contactá a Line 6.

## Apoyar el proyecto

Si este proyecto te sirvió o aprendiste algo con él, podés invitarme un café. Me ayuda a seguir armando y compartiendo
proyectos como este.

[![Invitame un café en Ko-fi](https://img.shields.io/badge/Ko--fi-Invitame%20un%20caf%C3%A9-FF5E5B?logo=ko-fi&logoColor=white)](https://ko-fi.com/marcosjaule)

## Licencia

[MIT](LICENSE), sólo para el código y la documentación de este repositorio. Si lo completás o lo usás en otra cosa,
me encantaría saberlo.
