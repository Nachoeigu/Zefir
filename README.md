# Zefir · Respiración consciente

Guía de respiración diafragmática y entrenador guiado: técnicas, ritmos y un círculo que acompaña la inhalación y la exhalación. Sonido ambiente sintetizado con Web Audio (oleaje, pad y campana) y, al correrlo con su servidor, voz neural.

**Sitio publicado:** GitHub Pages (rama `main`, raíz del repo).

## Qué incluye

- `index.html` / `styles.css` — presentación.
- `app.js` — técnicas, objetivos, frases guiadas, entrenador, voz vía `/api/tts` y ambiente.
- `manifest.json` / `service-worker.js` — instalable como app y con caché offline.
- `server.py` / `requirements.txt` — servidor opcional con voz neural gratuita (Edge TTS).

## Voz (solo local)

GitHub Pages sirve únicamente archivos estáticos, así que en el sitio publicado el círculo, los textos y el sonido ambiente funcionan, pero **la voz guiada queda en silencio**. Para tener voz:

```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python server.py
```

Abre `http://localhost:3000`. El endpoint `GET /api/tts?text=...&voice=edge_elena|edge_tomas|edge_elvira|edge_alvaro` devuelve el audio y lo cachea en `tts-cache/`.

## Aviso

Guía informativa: no reemplaza el consejo de un profesional de la salud. Si aparece mareo, hormigueo o malestar, frená y respirá normal.
