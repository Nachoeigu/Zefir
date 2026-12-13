# Zefir · Respiración suave

Guía y entrenador de respiración suave: 15 prácticas curadas, círculo animado, voz pregrabada y sonido ambiente. Todo funciona como sitio estático en GitHub Pages, sin backend.

**Sitio:** `https://nachoeigu.github.io/Zefir/`

## Estructura

- `index.html` / `styles.css` — presentación, biblioteca con carrusel y modo focus de sesión.
- `app.js` — catálogo de prácticas, carrusel, entrenador, herramientas, voz y audio.
- `data/guiones.json` — **fuente única de lo que dicen Elena y Tomás**: intro, indicaciones de cada fase, check-ins, aviso final y cierre de cada práctica.
- `assets/audio/voices/{elena,tomas}/<práctica>/` — clips MP3 generados a partir de los guiones (612: 570 de guiones + 20 números + 22 palabras de conteo).
- `scripts/generate_voice_clips.py` — genera los clips con [edge-tts](https://pypi.org/project/edge-tts/).
- `scripts/validar_guiones.py` — chequea que cada frase entre en el tiempo de su fase.
- `manifest.json` / `service-worker.js` — app instalable y caché offline.

## Cómo funciona la voz

Cada sesión tiene cuatro momentos:

1. **Intro** (≈ 15–40 s): la voz explica la técnica. El timer no corre; hay un botón *Saltar intro*.
2. **"Empezamos."**: recién cuando termina esta frase arranca el timer y la primera indicación.
3. **Práctica**: indicaciones de fase que **se van adelgazando** (primeros ciclos completas, después breves, después silencio salvo cada tanto), más *check-ins* a lo largo de la sesión y un aviso cuando faltan ~25 s. Elena y Tomás tienen frases distintas. En *Personalizar* se elige cuánta guía: Equilibrada, Acompañada o Mínima.
4. **Cierre**: una frase propia de cada técnica.

Al tocar *Repetir* se omite la intro (pero se dice "Empezamos"). Sin voz o con *Tonos suaves*, hay 4 segundos para acomodarse y arranca.

## Editar lo que dicen

Editá `data/guiones.json`. Cada práctica tiene, por voz: `intro`, `fases` (listas `completo` y `breve`), `checkins`, `ultimos` y `cierre`. Si una fase no tiene frases propias usa las de `comun`.
Las frases de fase tienen que ser cortas: deben terminar antes de que empiece la fase siguiente.
El conteo de segundos acompaña al contador de pantalla y se puede apagar en *Personalizar sesión*. Cada fase dice su palabra (`comun.<voz>.palabras`: "Inhalá", "Exhalá"…) y el total, y después un número por segundo (`comun.<voz>.numeros`) en el momento exacto en que cambia el contador. Mientras está activo reemplaza a la frase larga de la fase. Una fase sin palabra no se cuenta, y `sin_conteo: true` lo apaga en una técnica.

```bash
python3 scripts/validar_guiones.py          # estima la duración de cada frase contra el tiempo de su fase (necesita node)
```

## Regenerar la voz

```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python scripts/generate_voice_clips.py             # genera lo que falte
.venv/bin/python scripts/generate_voice_clips.py --force     # regenera todo
.venv/bin/python scripts/generate_voice_clips.py --solo suspiro --voz elena
.venv/bin/python scripts/generate_voice_clips.py --listar    # cuenta clips sin generar
```

Si hay `ffmpeg` instalado, cada clip se recorta (sin silencio al principio y al final). Al terminar, el script mide la duración real de cada frase de fase y avisa cuáles no entran en su tiempo: se acortan en el JSON y se regeneran con `--force --solo <práctica>`.

Los clips viejos (`assets/audio/voices/<voz>/inhala.mp3`, `exhala.mp3`, `inicio.mp3`, etc.) ya no se usan: se pueden borrar una vez generados los nuevos.

## Probar local

```bash
python3 -m http.server 8000
```

Abrir `http://localhost:8000` (necesita servidor HTTP porque la app carga `data/guiones.json`). La voz son archivos estáticos y el resto es Web Audio.

## Aviso

Guía informativa y de bienestar: no reemplaza la consulta médica. Si aparece mareo, falta de aire o malestar, frená y respirá normal.
