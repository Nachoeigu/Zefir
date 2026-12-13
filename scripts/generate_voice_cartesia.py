#!/usr/bin/env python3
"""Genera los clips de voz de Zefir con Cartesia Sonic (voces argentinas).

Lee data/guiones.json y deja los mp3 en assets/audio/voices/<voz>/.
Usa la pasarela de la bóveda (CARTESIA_KEY_BASE_URL): la clave no se ve acá.

Uso:
    .venv/bin/python scripts/generate_voice_cartesia.py --voz elena
    .venv/bin/python scripts/generate_voice_cartesia.py --voz tomas
    .venv/bin/python scripts/generate_voice_cartesia.py --listar
"""
import argparse
import json
import os
import shutil
import sys
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SALIDA = RAIZ / "assets" / "audio" / "voices"
sys.path.insert(0, str(Path(__file__).resolve().parent))
import validar_guiones as vg  # noqa: E402
import generate_voice_clips as eg  # noqa: E402

MODELO = "sonic-3.6"
VERSION = "2026-08-14"
VEL_LARGO = 0.88
VEL_CUE = 0.9
VEL_ACCION = 0.9
VEL_NUM = 0.92


def base_url():
    url = os.environ.get("CARTESIA_KEY_BASE_URL", "").rstrip("/")
    if not url:
        raise SystemExit("Falta CARTESIA_KEY_BASE_URL (cargá CARTESIA_KEY en la bóveda)")
    return url


def abrir_json(req):
    # Sin proxy: la pasarela vive en la red interna.
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
    return opener.open(req, timeout=120)


def sintetizar(texto, cfg, tipo, destino, estado):
    velocidad = {"cue": VEL_CUE, "palabra": VEL_ACCION, "numero": VEL_NUM}.get(tipo, VEL_LARGO)
    cuerpo = {
        "model_id": MODELO,
        "transcript": texto,
        "voice": {"mode": "id", "id": cfg["cartesia"]},
        "language": "es",
        "generation_config": {"speed": velocidad},
        "output_format": {"container": "mp3", "bit_rate": 128000, "sample_rate": 44100},
    }
    datos = json.dumps(cuerpo, ensure_ascii=False).encode("utf-8")
    url = base_url() + "/tts/bytes?cartesia_version=" + VERSION
    for intento in range(1, 5):
        req = urllib.request.Request(url, data=datos, method="POST",
                                     headers={"Content-Type": "application/json"})
        try:
            with abrir_json(req) as r:
                audio = r.read()
            if len(audio) < 1000:
                raise RuntimeError("respuesta vacía")
            destino.parent.mkdir(parents=True, exist_ok=True)
            destino.write_bytes(audio)
            return True
        except urllib.error.HTTPError as e:
            detalle = e.read().decode("utf-8", "replace")[:300]
            if e.code == 402:
                estado["creditos"] = True
                print("  ! Sin créditos en esta cuenta:", detalle)
                return False
            if e.code in (429, 500, 502, 503, 504) and intento < 4:
                time.sleep(2 * intento)
                continue
            print("  ✗ %s: HTTP %s %s" % (destino.name, e.code, detalle))
            return False
        except Exception as e:
            if intento < 4:
                time.sleep(2 * intento)
                continue
            print("  ✗ %s: %s" % (destino.name, e))
            return False
    return False


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--voz", default="elena,tomas")
    ap.add_argument("--solo")
    ap.add_argument("--palabras", action="store_true", help="solo las palabras de acción/conteo")
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--rehacer", default="", help="archivos o prefijos separados por coma a regenerar (ej. n_,w_hito_,intro_breve)")
    ap.add_argument("--sin-recorte", action="store_true")
    ap.add_argument("--listar", action="store_true")
    ap.add_argument("--max-caracteres", type=int, default=19900)
    args = ap.parse_args()

    datos = json.loads((RAIZ / "data" / "guiones.json").read_text(encoding="utf-8"))
    voces = [v.strip() for v in args.voz.split(",") if v.strip()]
    if args.listar:
        for voz in voces:
            clips = eg.listar_clips(datos, voz, args.solo)
            if args.palabras:
                clips = [c for c in clips if c[3] == "palabra"]
            print("%s: %d clips, %d caracteres" % (voz, len(clips), sum(len(c[2]) for c in clips)))
        return 0

    fases_dump = vg.cargar_fases()
    limites = vg.limites_de_pools(datos, vg.presupuestos(fases_dump, datos["practicas"])) if fases_dump else {}
    total = 0
    gastado = 0
    largos = []
    estado = {"creditos": False}
    for voz in voces:
        cfg = datos["voces"][voz]
        clips = eg.listar_clips(datos, voz, args.solo)
        if args.palabras:
            clips = [c for c in clips if c[3] == "palabra"]
        rehacer = [x.strip() for x in args.rehacer.split(",") if x.strip()]
        pendientes = []
        for carpeta, archivo, texto, tipo, cue in clips:
            destino = SALIDA / voz / carpeta / archivo
            pedido = any(x in (carpeta + "/" + archivo) for x in rehacer)
            if args.force or pedido or not destino.exists():
                pendientes.append((carpeta, archivo, texto, tipo, cue, destino))
        print("%s: %d clips (%d por generar), %d caracteres pendientes" %
              (voz, len(clips), len(pendientes), sum(len(p[2]) for p in pendientes)))

        with ThreadPoolExecutor(max_workers=2) as pool:
            futuros = {}
            for (carpeta, archivo, texto, tipo, cue, destino) in pendientes:
                if estado["creditos"]:
                    break
                if gastado + len(texto) > args.max_caracteres:
                    print("  - tope de caracteres alcanzado; quedan clips sin generar")
                    break
                futuros[pool.submit(sintetizar, texto, cfg, tipo, destino, estado)] = (carpeta, archivo, texto, tipo, cue, destino)
                gastado += len(texto)
            for fut in as_completed(futuros):
                carpeta, archivo, texto, tipo, cue, destino = futuros[fut]
                if not fut.result():
                    continue
                if not args.sin_recorte:
                    eg.recortar(destino)
                total += 1
                if total % 25 == 0:
                    print("  ... %d clips" % total)
                if tipo == "cue":
                    d = eg.duracion(destino)
                    lim = limites.get((carpeta, cue))
                    if d is not None and lim is not None and d > lim:
                        largos.append("%s/%s/%s  %.1f s > %.1f s  «%s»" %
                                      (voz, carpeta, archivo, d, lim, texto))

    print("\nListo: %d clips nuevos en %s (%d caracteres pedidos)" % (total, SALIDA, gastado))
    if largos:
        print("\nFrases de fase que no entran en su tiempo:")
        for x in largos:
            print("  -", x)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
