#!/usr/bin/env python3
"""Genera los clips de voz estáticos de Zefir con edge-tts.

Los MP3 quedan en assets/audio/voices/<voz>/ y GitHub Pages los sirve sin
backend. Ejecutar desde cualquier lado:

    .venv/bin/python scripts/generate_voice_clips.py
    .venv/bin/python scripts/generate_voice_clips.py --voices elena,tomas --force
"""
import argparse
import asyncio
import os
import sys
from pathlib import Path

VOCES = {
    "elena": "es-AR-ElenaNeural",
    "tomas": "es-AR-TomasNeural",
    "elvira": "es-ES-ElviraNeural",
    "alvaro": "es-ES-AlvaroNeural",
}

CLIPS = {
    "inicio": "Vamos a empezar. Acomodate y seguí la guía.",
    "inhala": "Inhalá por la nariz, suave.",
    "un_poco_mas": "Un poco más.",
    "sostene": "Sostené el aire, sin forzar.",
    "exhala": "Exhalá despacio, soltá los hombros.",
    "cambia": "Cambiá de lado, con calma.",
    "normal": "Respirá normal, sin apuro.",
    "fin": "Sesión terminada. Tomate un momento.",
    "muestra": "Inhalá suave por la nariz, exhalá lento y sin forzar.",
}

BASE = Path(__file__).resolve().parent.parent / "assets" / "audio" / "voices"
RAIZ = BASE.parent.parent.parent


def proxy_entorno():
    for nombre in ("HTTPS_PROXY", "https_proxy", "HTTP_PROXY", "http_proxy"):
        valor = os.environ.get(nombre)
        if valor:
            return valor
    return None


async def generar_voz(voz_id, voz_servicio, forzar):
    import edge_tts

    destino = BASE / voz_id
    destino.mkdir(parents=True, exist_ok=True)
    for clave, texto in CLIPS.items():
        archivo = destino / f"{clave}.mp3"
        if archivo.exists() and archivo.stat().st_size > 0 and not forzar:
            print("existe", archivo.relative_to(RAIZ))
            continue
        opciones = {"rate": "-12%"}
        proxy = proxy_entorno()
        if proxy:
            opciones["proxy"] = proxy
        comunicador = edge_tts.Communicate(texto, voz_servicio, **opciones)
        temporal = archivo.with_suffix(".part.mp3")
        try:
            await comunicador.save(str(temporal))
            if not temporal.exists() or temporal.stat().st_size == 0:
                raise RuntimeError("edge-tts no devolvió audio")
            temporal.replace(archivo)
        finally:
            temporal.unlink(missing_ok=True)
        print("ok", archivo.relative_to(RAIZ), archivo.stat().st_size, "bytes")


async def main():
    parser = argparse.ArgumentParser(description="Genera los clips de voz de Zefir")
    parser.add_argument("--voices", default="elena,tomas", help="lista separada por comas")
    parser.add_argument("--force", action="store_true", help="regenerar aunque existan")
    args = parser.parse_args()

    for voz_id in [v.strip() for v in args.voices.split(",") if v.strip()]:
        if voz_id not in VOCES:
            sys.exit(f"voz desconocida: {voz_id} (usá: {', '.join(VOCES)})")
        print("voz", voz_id, "->", VOCES[voz_id])
        await generar_voz(voz_id, VOCES[voz_id], args.force)


if __name__ == "__main__":
    asyncio.run(main())
