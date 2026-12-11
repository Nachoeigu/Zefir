#!/usr/bin/env python3
"""App Respiración: archivos estáticos + voz neural gratuita (Edge TTS).

GET  /api/tts?text=...&voice=edge_elena|edge_tomas|edge_elvira|edge_alvaro|edge_dalia|edge_jorge
POST /api/tts  {"text": "...", "voice": "edge_elena"} -> audio (mp3 o wav)

La voz pedida se respeta siempre: no hay cambio automático de voz. Edge TTS
(voces neurales en español, gratis, sin clave) vía el paquete `edge-tts`
requiere internet; en este entorno sale por el proxy de HTTPS_PROXY (el DNS
local no resuelve). Si Edge falla, el endpoint devuelve error y la guía sigue
en silencio esa frase. Cache en tts-cache/ por hash texto+voz.
Correr: .venv/bin/python server.py  (puerto 3000)

Cabeceras: CORS abierto en /api/* (pedido simple GET: sin preflight que se
caiga a otra voz) y no-store en HTML/CSS/JS (nada cacheado viejo).
"""

import hashlib
import json
import os
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

BASE = Path(__file__).resolve().parent
CACHE_DIR = BASE / "tts-cache"
CACHE_DIR.mkdir(exist_ok=True)

# Voces neurales gratuitas de Microsoft Edge TTS (sin clave ni cuota pública).
# IDs cortos propios -> ID real del servicio. Elena/Tomás: español de
# Argentina (voseo, como las frases de la guía); Elvira/Álvaro: español de
# España. Dalia/Jorge (México) quedan disponibles por API.
EDGE_VOZES = {
    "edge_elena": "es-AR-ElenaNeural",
    "edge_tomas": "es-AR-TomasNeural",
    "edge_elvira": "es-ES-ElviraNeural",
    "edge_alvaro": "es-ES-AlvaroNeural",
    "edge_dalia": "es-MX-DaliaNeural",
    "edge_jorge": "es-MX-JorgeNeural",
}
VOZ_POR_DEFECTO = "edge_elena"
VOCES_VALIDAS = set(EDGE_VOZES)

# Textos permitidos para sintetizar por /api/tts. Cierra el endpoint para que
# no sirva de TTS gratuito para cualquier texto: solo las frases del guion de
# la app (voz, apertura, cierre, recordatorio y prueba). Coincidir exactamente
# con app.js (FRASES + aperturas / cierres / recordatorios / prueba).
ALLOWED_TEXTS = {
    # lenta-guiada
    "Inhalá por la nariz… suave…",
    "Cinco para adentro… sin apurar…",
    "Inhalá por la nariz… cinco segundos… la panza sube…",
    "Aire por la nariz… parejo, sin cortes… cinco segundos…",
    "Exhalá por la boca… soltá el aire…",
    "Cinco para afuera… con calma…",
    "Exhalá por la boca… cinco segundos… soltá los hombros…",
    "Soltá el aire… parejo… sin apretar… cinco segundos…",
    # suspiro
    "Inhalá por la nariz…",
    "Aire por la nariz… suave…",
    "Inhalá por la nariz… suavemente…",
    "Tomá aire por la nariz… sin llenar de más…",
    "Un poco más…",
    "Un sorbito más…",
    "Un poco más de aire…",
    "Un sorbito más… sin soltar el primero…",
    "Soltá largo por la boca… aflojá los hombros…",
    "Exhalá largo… soltalo todo…",
    "Soltá largo por la boca… despacio… aflojá los hombros… ahhh…",
    "Exhalá bien largo… soltá todo el cuerpo… sin apretar…",
    # dormir
    "Inhalá… despacio.",
    "Aire por la nariz… suave.",
    "Inhalá… muy despacio… suave…",
    "Aire por la nariz… lento… sin apurar…",
    "Soltá… como un suspiro.",
    "Exhalá… largo…",
    "Soltá el aire… como un suspiro largo… dejá caer los hombros…",
    "Exhalá… muy largo… aflojá todo… soltá el aire…",
    # foco
    "Inhalá… cuatro tiempos.",
    "Aire por la nariz… cuatro…",
    "Inhalá contando hasta cuatro… sin retener… suave…",
    "Aire por la nariz… parejo… cuatro tiempos…",
    "Exhalá… cuatro tiempos.",
    "Soltá el aire… cuatro…",
    "Exhalá contando hasta cuatro… soltá… con calma…",
    "Soltá el aire… mismo ritmo… cuatro tiempos…",
    # diafragmática
    "Inhalá por la nariz… la panza sube.",
    "Inhalá suave… sin subir el pecho…",
    "Inhalá por la nariz… sentí que sube la panza… el pecho casi no se mueve…",
    "Aire por la nariz… suave… la panza se expande… sin subir el pecho…",
    "Soltá el aire por la boca… la panza baja.",
    "Exhalá despacio… como empañando un vidrio…",
    "Exhalá lento por la boca… la panza baja… largo y suave… sin apretar…",
    "Soltá el aire… como empañando un vidrio… hasta soltar todo… sin apretar…",
    # mapa
    "Respirá como lo hacés ahora… sin cambiar nada.",
    "Observá qué se mueve más… el pecho o la panza…",
    "Una mano en el pecho, otra en la panza. Respirá sin cambiar nada… ¿cuál se mueve más?",
    "Cualquier respuesta está bien: es solo información… observá tu respiración…",
    # aperturas
    "Ritmo parejo: cinco para adentro, cinco para afuera. Es el ritmo más estudiado en respiración lenta.",
    "Es un suspiro a propósito: aire por la nariz, un sorbito más, y salida larga por la boca.",
    "Acostate cómodo. Aflojá la mandíbula… los hombros… las manos. No hay nada que lograr: solo dejar que el cuerpo baje.",
    "Sentate derecho. Vamos a usar la respiración como ancla: un lugar al que volver.",
    "Acomodate como puedas. Una mano en el pecho, otra en la panza. No hay forma de hacerlo mal.",
    "Una mano en el pecho, otra en la panza. Respirá como lo hacés ahora, sin cambiar nada. ¿Cuál se mueve más?",
    # recordatorios
    "Como una ola: sube, baja, sin frenar.",
    "Con cada suspiro, soltá un poquito más.",
    "Si aparecen pensamientos, dejalos pasar y volvé a la exhalación.",
    "Se fue la cabeza a otro lado… es normal, es parte del ejercicio. Volvé al aire.",
    "Fijate si los hombros subieron… dejalos caer.",
    "Ahora probá llevar un poco más de movimiento a la panza… despacio.",
    # cierres
    "Listo. Dejá la respiración libre… notá cómo estás ahora, sin juzgarlo. Abrí los ojos cuando quieras.",
    "Eso es todo. Lo podés repetir cuando lo necesites.",
    "Quedate así. Respirá a tu ritmo.",
    "Antes de arrancar, elegí lo primero que vas a hacer.",
    # prueba de voz
    "Hola… soy tu guía de respiración. Vamos a respirar juntos, con calma. Inhalá lento por la nariz… y exhalá despacio por la boca…",
    "Muy bien… respirá normal… y abrí los ojos cuando quieras.",
}

_lock_edge = threading.Lock()


def _proxy_entorno():
    """Proxy HTTP del entorno para el WebSocket de Edge TTS.

    aiohttp no aplica https_proxy al WebSocket (trust_env alcanza para HTTP,
    no para wss), así que hay que pasarlo explícito. Sin proxy local —p. ej.
    en la máquina del usuario— devuelve None y conecta directo.
    """
    for nombre in ("https_proxy", "HTTPS_PROXY", "http_proxy", "HTTP_PROXY"):
        proxy = os.environ.get(nombre)
        if proxy:
            return proxy
    return None


def sintetizar_edge(texto, voz_servicio):
    """Sintetiza con Edge TTS (mp3, cacheado). Lanza si el servicio falla."""
    clave = hashlib.sha256(
        f"edge1-r10-{voz_servicio}|{texto}".encode("utf-8")
    ).hexdigest()[:24]
    destino = CACHE_DIR / f"{clave}.mp3"
    if destino.exists():
        return destino.read_bytes()
    with _lock_edge:
        if destino.exists():
            return destino.read_bytes()
        import edge_tts

        # Ritmo un toque más lento que el natural: frases de respiración.
        # El "-10%" va en la clave de caché: cambiar el ritmo no reusa mp3 viejo.
        comunicador = edge_tts.Communicate(
            texto, voz_servicio, rate="-10%", proxy=_proxy_entorno()
        )
        # Archivo temporal junto al destino: si la conexión se corta, no
        # queda un mp3 truncado cacheado como si fuera válido.
        temporal = CACHE_DIR / f".{clave}.part.mp3"
        try:
            comunicador.save_sync(str(temporal))
        except Exception:
            temporal.unlink(missing_ok=True)
            raise
        if not temporal.exists() or temporal.stat().st_size == 0:
            temporal.unlink(missing_ok=True)
            raise RuntimeError("Edge TTS no devolvió audio")
        datos = temporal.read_bytes()
        temporal.replace(destino)
        return datos


def sintetizar(texto, voz):
    """Devuelve (bytes, content-type) con la voz pedida, sin cambiarla.

    Si una voz Edge falla, la excepción sube y el endpoint responde 422: la
    guía sigue en silencio esa frase en vez de cambiar de voz sola.
    """
    return sintetizar_edge(texto, EDGE_VOZES[voz]), "audio/mpeg"


class Manejador(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(BASE), **kwargs)

    def end_headers(self):
        ruta = urlparse(self.path).path
        if ruta.startswith("/api/"):
            self.send_header("Access-Control-Allow-Origin", "*")
            self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
            self.send_header("Access-Control-Allow-Headers", "Content-Type")
        if ruta.startswith("/api/tts"):
            self.send_header("Cache-Control", "public, max-age=86400")
        elif ruta in ("/", "") or ruta.endswith((".html", ".css", ".js")):
            self.send_header("Cache-Control", "no-store, must-revalidate")
        super().end_headers()

    def _responder_audio(self, texto, voz):
        try:
            texto = str(texto or "").strip()[:300]
            if not texto:
                raise ValueError("sin texto")
            if texto not in ALLOWED_TEXTS:
                raise ValueError("texto no permitido")
            if voz not in VOCES_VALIDAS:
                voz = VOZ_POR_DEFECTO
            audio, tipo = sintetizar(texto, voz)
        except Exception as exc:
            self.send_response(422)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.end_headers()
            self.wfile.write(json.dumps({"error": str(exc)}).encode("utf-8"))
            return
        self.send_response(200)
        self.send_header("Content-Type", tipo)
        self.send_header("Content-Length", str(len(audio)))
        self.end_headers()
        self.wfile.write(audio)

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Content-Length", "0")
        self.end_headers()

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path == "/tts-config.js":
            # Con servidor local sí hay voz; sobrescribe el archivo estático.
            cuerpo = b"window.ZEFIR_VOZ_SERVIDOR = true;\n"
            self.send_response(200)
            self.send_header("Content-Type", "application/javascript; charset=utf-8")
            self.send_header("Cache-Control", "no-store")
            self.send_header("Content-Length", str(len(cuerpo)))
            self.end_headers()
            self.wfile.write(cuerpo)
            return
        if parsed.path == "/api/tts":
            qs = parse_qs(parsed.query)
            texto = (qs.get("text") or [""])[0]
            voz = (qs.get("voice") or [VOZ_POR_DEFECTO])[0]
            self._responder_audio(texto, voz)
            return
        super().do_GET()

    def do_POST(self):
        if urlparse(self.path).path != "/api/tts":
            self.send_error(404)
            return
        try:
            largo = int(self.headers.get("Content-Length") or 0)
            if largo <= 0 or largo > 8192:
                raise ValueError("cuerpo inválido")
            datos = json.loads(self.rfile.read(largo).decode("utf-8"))
        except Exception as exc:
            self.send_response(422)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.end_headers()
            self.wfile.write(json.dumps({"error": str(exc)}).encode("utf-8"))
            return
        self._responder_audio(datos.get("text"), datos.get("voice"))

    def log_message(self, formato, *args):
        print(f"{self.address_string()} {formato % args}", flush=True)


if __name__ == "__main__":
    print("voz Edge TTS lista: " + ", ".join(EDGE_VOZES), flush=True)
    servidor = ThreadingHTTPServer(("0.0.0.0", 3000), Manejador)
    print("respiracion + /api/tts en :3000", flush=True)
    servidor.serve_forever()
