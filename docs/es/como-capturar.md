# Cómo mapear un bloque o un modelo nuevo

🇬🇧 [English version](../how-to-capture.md)

Así se sacaron todos los códigos de este proyecto. Con una POD Express Bass, POD Express Edit y una Mac
se puede completar lo que falta (DIST, gabinete, MOD/DLY) en una tarde.

## Lo que hace falta
- La pedalera conectada por USB y **POD Express Edit** abierta.
- **[MIDI Monitor](https://www.snoize.com/midimonitor/)** (gratis). Después de instalarlo, reiniciá el servicio MIDI
  para que vea el tráfico entre la app y la pedalera:
  ```sh
  killall MIDIServer
  ```
- En MIDI Monitor, activá las fuentes y destinos de "POD Express Bass" y dejá a la vista los SysEx completos.

## Paso a paso
1. **Elegí el modelo en la app.** Al cambiar de modelo, la app manda una orden 8 (cambio de modelo) y después
   **lee cada parámetro** con órdenes 9. Esa lectura ya te da casi todos los códigos sin mover nada:
   cada orden 9 lleva `<bloque> <parámetro>` y la respuesta trae el valor de fábrica y su tipo.
2. **Mové los controles de a uno**, en un orden que anotes (por ejemplo: Drive, Bass, Mid…). Cada movimiento manda
   un par de mensajes "orden 10" con `<bloque> <parámetro> <tipo> <valor>`. Con la lista en orden sabés qué código
   es cada control.
3. **Mové los selectores por todas sus posiciones** y prendé y apagá cada llave: así se ve el tipo
   (2 = selector, 3 = llave) y cuántas posiciones tiene.
4. **Copiá la captura** (seleccionar todo en MIDI Monitor y copiar) a un archivo de texto y pasala por el decodificador:
   ```sh
   python3 herramientas/leer_captura.py captura.txt
   ```
   Muestra los cambios de modelo, las lecturas y las respuestas ya desempaquetadas.

## Cómo sumarlo al proyecto
- Agregá los códigos a [`docs/es/protocolo.md`](protocolo.md) (código del modelo, de cada parámetro, tipo y rango).
- En [`web/datos/modelos.json`](../../web/datos/modelos.json), sacale `"sinMapear": true` al modelo, ponele su `codigo`
  y la lista de `params` con su `codigo`, `tipo`, `min`, `max` y `def`.
- En [`web/js/pod.js`](../../web/js/pod.js) sumá el número de bloque a `NUM_BLOQUE` si es un bloque nuevo, y los códigos
  a `CODIGOS_MODELO`, `TIPOS` y `MODELOS`.
- Probalo contra la pedalera con el botón **CONECTAR POD** del controlador web y mandá un pull request.

## Cuidados
- **Cerrá POD Express Edit** antes de mandar órdenes desde el controlador web o `pod.py`: cada uno lleva su propio
  contador de mensajes y se pisan.
- Un mensaje mal formado corta la sesión de la app ("No Device"); se arregla cerrándola y abriéndola. No graba nada
  en la pedalera.
