# Zefir · Respiración suave

Guía y entrenador de respiración suave: 15 prácticas curadas, círculo animado, voz pregrabada y sonido ambiente. Todo funciona como sitio estático en GitHub Pages, sin backend.

**Sitio:** `https://nachoeigu.github.io/Zefir/`

## Estructura

- `index.html` / `styles.css` — presentación, biblioteca con carrusel y modo focus de sesión.
- `app.js` — catálogo de prácticas, carrusel, entrenador, herramientas, voz y audio.
- `assets/audio/voices/{elena,tomas}/` — clips MP3 pregrabados (inhala, exhala, sostiene, fin, etc.).
- `scripts/generate_voice_clips.py` — regenera los clips con [edge-tts](https://pypi.org/project/edge-tts/).
- `manifest.json` / `service-worker.js` — app instalable y caché offline.

## Regenerar la voz

```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python scripts/generate_voice_clips.py --voices elena,tomas
```

Se puede limitar `--voices` a las voces deseadas y forzar la regeneración con `--force`.

## Probar local

```bash
python3 -m http.server 8000
```

Abrir `http://localhost:8000`. No hace falta ningún servidor Python especial: la voz son archivos estáticos y el resto es Web Audio.

## Aviso

Guía informativa y de bienestar: no reemplaza la consulta médica. Si aparece mareo, falta de aire o malestar, frená y respirá normal.
