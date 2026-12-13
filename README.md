# Zefir · Respiración suave

Guía y entrenador de respiración suave: 15 prácticas curadas, círculo animado, voz pregrabada y sonido ambiente. Todo funciona como sitio estático en GitHub Pages, sin backend.

**Sitio:** `https://nachoeigu.github.io/Zefir/`

## Estructura

- `index.html` / `styles.css` — presentación, biblioteca con carrusel y modo focus de sesión.
- `app.js` — catálogo de prácticas, carrusel, entrenador, herramientas, voz y audio.
- `data/guiones.json` — **fuente única de lo que dicen Micaela y Felipe**: intro, indicaciones de cada fase, check-ins, aviso final y cierre de cada práctica.
- `assets/audio/voices/{elena,tomas}/<práctica>/` — clips MP3 generados a partir de los guiones (indicaciones, intros, check-ins, números y palabras de acción).
- `scripts/generate_voice_cartesia.py` — genera los clips con **Cartesia Sonic 3.6** (voces argentinas Micaela y Felipe). Usa la clave `CARTESIA_KEY` de la bóveda.
- `scripts/generate_voice_clips.py` — generador alternativo con [edge-tts](https://pypi.org/project/edge-tts/).
- `scripts/validar_guiones.py` — chequea que cada frase entre en el tiempo de su fase.
- `manifest.json` / `service-worker.js` — app instalable y caché offline.

## Cómo funciona la voz

Cada sesión tiene cuatro momentos:

1. **Intro** (directa, breve o completa): la voz explica la técnica. El timer no corre; hay un botón *Saltar intro*. Por defecto es **directa**.
2. **"Empezamos."**: recién cuando termina esta frase arranca el timer y la primera indicación.
3. **Práctica**: por defecto (**Esencial + conteo**) la voz dice solo la acción y el conteo. La ruta se nombra solo al empezar: "Inhalá por la nariz" en el primer ciclo y "Inhalá." desde el segundo. Las frases explicativas y los check-ins quedan para el modo **Guiado**. También existe **Esencial** (sin números) y **Solo tonos** (sin voz), elegibles en *Personalizar sesión*.
4. **Cierre**: en Esencial suena un tono suave; en Guiado, una frase propia de cada técnica.

El conteo es regresivo por defecto: el primer número cae a los **2 s** y sigue el reloj de la fase, sin decir el total. Se puede cambiar a ascendente, a cada segundo, a los últimos 3 s, a pulso o apagarlo. El último número respeta ~300 ms de margen antes del cambio de fase.

Al tocar *Repetir* se omite la intro (pero se dice "Empezamos"). Sin voz o con *Solo tonos*, hay 4 segundos para acomodarse y arranca.

## Sonidos de fondo

En *Personalizar sesión* se pueden combinar varios sonidos sintetizados en tiempo real: **mar**, **pájaros**, **lluvia**, **viento**, **fuego** y **drone**. Cada uno se prende o apaga por separado, suenan a la vez si hay varios activos y quedan por debajo de la voz. El volumen general y el interruptor *Sonido ambiente* controlan toda la mezcla, que se guarda entre sesiones. No usan archivos externos: funcionan sin conexión y no suman descargas.

## Editar lo que dicen

Editá `data/guiones.json`. Cada práctica tiene, por voz: `intro`, `fases` (listas `completo` y `breve`), `checkins`, `ultimos` y `cierre`. Si una fase no tiene frases propias usa las de `comun`.
Las frases de fase tienen que ser cortas: deben terminar antes de que empiece la fase siguiente.
El conteo de segundos acompaña al contador de pantalla y se configura en *Personalizar sesión*. Cada fase usa `comun.<voz>.palabras` (listas con sinónimos: "Inhalá", "Exhalá", "Sostené", "Tapá y movete"…) y después un número por segundo (`comun.<voz>.numeros`). En regresivo el primer número sale a los 2 s; en ascendente, a los 2 s se dice "3" y sube con el reloj. Las fases de 1–2 s, el Suspiro, la práctica de Conteo y la apnea de Descongestión no llevan números. `contar: false` lo desactiva en una fase y `sin_conteo: true` en toda una técnica.

```bash
python3 scripts/validar_guiones.py          # estima la duración de cada frase contra el tiempo de su fase (necesita node)
```

## Regenerar la voz

La voz actual es **Cartesia Sonic 3.6** (Micaela y Felipe), con `CARTESIA_KEY` cargada en la bóveda:

```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python scripts/generate_voice_cartesia.py --voz elena
.venv/bin/python scripts/generate_voice_cartesia.py --voz tomas
.venv/bin/python scripts/generate_voice_cartesia.py --listar
```

El script escribe en `assets/audio/voices/<voz>/`. Por defecto solo genera lo que falta; para rehacer archivos puntuales:

```bash
.venv/bin/python scripts/generate_voice_cartesia.py --rehacer comun/n_,comun/w_,intro_breve
```

Velocidades: frases largas **0.88**, indicaciones de fase **0.90**, palabras de acción **0.90** y números **0.92**.

Para regenerar solo las acciones y sinónimos:

```bash
.venv/bin/python scripts/generate_voice_cartesia.py --voz elena,tomas --palabras
```

Alternativa con Edge TTS (gratis, sin clave; escribe en `assets/audio/voices_edge/`, no pisa la voz activa):

```bash
.venv/bin/python scripts/generate_voice_clips.py --voz elena
.venv/bin/python scripts/generate_voice_clips.py --solo suspiro --voz elena
```

Si hay `ffmpeg` instalado, cada clip se recorta (sin silencio al principio y al final). Al terminar, el script mide la duración real de cada frase de fase y avisa cuáles no entran en su tiempo: se acortan en el JSON y se regeneran con `--force --solo <práctica>`.

## Probar local

```bash
python3 -m http.server 8000
```

Abrir `http://localhost:8000` (necesita servidor HTTP porque la app carga `data/guiones.json`). La voz son archivos estáticos y el resto es Web Audio.

## Aviso

Guía informativa y de bienestar: no reemplaza la consulta médica. Si aparece mareo, falta de aire o malestar, frená y respirá normal.
