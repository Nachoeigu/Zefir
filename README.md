# Zefir · Respiración suave

Guía y entrenador de respiración suave: 15 prácticas curadas, círculo animado, voz pregrabada y sonido ambiente. Todo funciona como sitio estático en GitHub Pages, sin backend.

**Sitio:** `https://nachoeigu.github.io/Zefir/`

## Estructura

- `index.html` / `styles.css` — presentación, biblioteca con carrusel y modo focus de sesión.
- `app.js` — catálogo de prácticas, carrusel, entrenador, herramientas, voz y audio.
- `data/guiones.json` — **fuente única de lo que dicen Micaela y Felipe**: intro, indicaciones de cada fase, check-ins, aviso final y cierre de cada práctica.
- `assets/audio/voices/{elena,tomas}/<práctica>/` — clips MP3 generados a partir de los guiones (612: 570 de guiones + 20 números + 22 palabras de conteo).
- `scripts/generate_voice_cartesia.py` — genera los clips con **Cartesia Sonic 3.6** (voces argentinas Micaela y Felipe). Usa la clave `CARTESIA_KEY` de la bóveda.
- `scripts/generate_voice_clips.py` — generador alternativo con [edge-tts](https://pypi.org/project/edge-tts/).
- `scripts/validar_guiones.py` — chequea que cada frase entre en el tiempo de su fase.
- `manifest.json` / `service-worker.js` — app instalable y caché offline.

## Cómo funciona la voz

Cada sesión tiene cuatro momentos:

1. **Intro** (≈ 15–40 s): la voz explica la técnica. El timer no corre; hay un botón *Saltar intro*.
2. **"Empezamos."**: recién cuando termina esta frase arranca el timer y la primera indicación.
3. **Práctica**: por defecto la voz dice solo la **acción con su ruta** ("Inhalá por la nariz", "Exhalá por la boca", "Sostené"…) y el **conteo** de segundos. Las frases explicativas largas están apagadas; se activan en *Personalizar → Frases entre indicaciones* y aparecen cada tanto. También hay *check-ins* a lo largo de la sesión y un aviso cuando faltan ~25 s. Micaela y Felipe tienen frases distintas. En *Personalizar* se elige cuánta guía: Equilibrada, Acompañada o Mínima.
4. **Cierre**: una frase propia de cada técnica.

Al tocar *Repetir* se omite la intro (pero se dice "Empezamos"). Sin voz o con *Tonos suaves*, hay 4 segundos para acomodarse y arranca.

## Editar lo que dicen

Editá `data/guiones.json`. Cada práctica tiene, por voz: `intro`, `fases` (listas `completo` y `breve`), `checkins`, `ultimos` y `cierre`. Si una fase no tiene frases propias usa las de `comun`.
Las frases de fase tienen que ser cortas: deben terminar antes de que empiece la fase siguiente.
El conteo de segundos acompaña al contador de pantalla y se puede apagar en *Personalizar sesión*. Cada fase dice su acción (`comun.<voz>.palabras`: listas con rutas y sinónimos como "Inhalá por la nariz", "Liberá el aire", "Sostené") y después un número por segundo (`comun.<voz>.numeros`) en el momento exacto en que cambia el contador; el total de la fase queda en pantalla para no pisar el primer número. La ruta de la exhalación sigue el check *Exhalar por la nariz*. Si la acción dura más de un segundo, el conteo corre su inicio para no encimar el 5 con el 4. Una fase sin acción no se cuenta, y `sin_conteo: true` lo apaga en una técnica.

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

El script escribe en `assets/audio/voices_cartesia/` para no romper la voz anterior. Cuando están todos los clips, se reemplaza `assets/audio/voices/` por esa carpeta. Velocidades: intros, check-ins, cierres, números y palabras de conteo a **0.75**; acciones ("Inhalá por la nariz", "Exhalá por la boca") a **1.15** para entrar antes del primer número; indicaciones de fase a **0.9**.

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
