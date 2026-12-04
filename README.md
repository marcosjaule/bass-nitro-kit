# POD Express Bass · control MIDI por USB desde el navegador

Investigación del **protocolo MIDI por USB de la Line 6 POD Express Bass** y un **controlador web** que maneja la
pedalera desde Chrome, sin instalar nada: elegir el modelo de cada bloque, mover las perillas y prender o apagar
bloques, en tiempo real.

Todo salió de **observar los mensajes MIDI** que intercambian POD Express Edit y la pedalera, y de comprobar que la
pedalera acepta esos mismos mensajes mandados desde un programa propio. No se modificó la app ni el firmware.

> Proyecto personal, sin relación con Line 6. "POD" y "Line 6" son marcas de sus dueños.

## Estado

El proyecto quedó **a medias**: vendí la pedalera, así que no puedo seguir mapeando. Lo publico para que otro con una
POD Express Bass lo pueda completar siguiendo el mismo método ([cómo mapear](docs/como-capturar.md)).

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

## Qué hay

- **[`docs/protocolo.md`](docs/protocolo.md)**: el formato de los mensajes, el empaquetado de 7 bits, las órdenes
  (cambiar un parámetro, cambiar de modelo, leer un parámetro, sesión) y la tabla de códigos de cada bloque y modelo.
- **[`web/`](web)**: el controlador. Simula un controlador de piso con pantalla, perillas y botones; con
  **CONECTAR POD** manda los cambios a la pedalera real por Web MIDI.
- **[`herramientas/`](herramientas)**: utilidades de línea de comandos para macOS: mandar y escuchar SysEx
  (`midi.swift`), mandar un parámetro (`pod.py`) y decodificar capturas de MIDI Monitor (`leer_captura.py`).
- **[`docs/como-capturar.md`](docs/como-capturar.md)**: el paso a paso para mapear lo que falta.

## Probar el controlador

Hace falta **Chrome** (o Edge): Web MIDI con SysEx no anda en Safari ni Firefox. Como los módulos de JavaScript no
cargan desde `file://`, hay que servirlo:

```sh
cd web
python3 servidor.py        # http://localhost:8790
```

En macOS también se puede abrir con doble clic en `web/abrir.command`.

- Sin la pedalera funciona como simulador: bloques, modelos y perillas se mueven igual, sin mandar nada.
- Con la pedalera conectada por USB, cerrá POD Express Edit y tocá **CONECTAR POD**. Chrome va a pedir permiso para
  usar dispositivos MIDI.
- Atajos: `1`–`7` elegir bloque, `Q W E R / A S D F` perillas (con Shift bajan), `Espacio` prender o apagar el bloque.

## Cómo funciona, en una línea

Cada orden es un SysEx de Line 6 (`F0 00 01 0C 25 07 4D 00 …`) con un contador, un tipo y datos empaquetados de a 7
bytes. Cambiar una perilla son dos mensajes: un anuncio (orden 10) y el dato `<bloque> <parámetro> <tipo> <valor>`.
El detalle está en [`docs/protocolo.md`](docs/protocolo.md).

## Licencia

[MIT](LICENSE). Si lo completás o lo usás en otra cosa, me encantaría saberlo.
