#!/usr/bin/env python3
"""Genera los clips de voz de Zefir a partir de data/guiones.json (edge-tts).

Los mp3 quedan en assets/audio/voices_edge/<voz>/<practica>/ (alternativa a la
voz Cartesia que usa la app). Cada clip se recorta (silencio al principio y al
final) si hay ffmpeg, y se mide su duración real contra el tiempo de su fase.

Uso (desde cualquier carpeta):
    .venv/bin/python scripts/generate_voice_clips.py                    # todo lo que falte
    .venv/bin/python scripts/generate_voice_clips.py --force            # regenera todo
    .venv/bin/python scripts/generate_voice_clips.py --solo suspiro     # una práctica (+ comunes)
    .venv/bin/python scripts/generate_voice_clips.py --voz elena
    .venv/bin/python scripts/generate_voice_clips.py --listar           # solo cuenta, sin generar
"""
import argparse
import asyncio
import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SALIDA = RAIZ / "assets" / "audio" / "voices_edge"
sys.path.insert(0, str(Path(__file__).resolve().parent))
import validar_guiones as vg  # noqa: E402

FILTRO_RECORTE = (
    "silenceremove=start_periods=1:start_threshold=-50dB,areverse,"
    "silenceremove=start_periods=1:start_threshold=-50dB,areverse"
)


def proxy_entorno():
    """Proxy del entorno, necesario para el WebSocket de Edge TTS en contenedores."""
    for nombre in ("HTTPS_PROXY", "https_proxy", "HTTP_PROXY", "http_proxy"):
        valor = os.environ.get(nombre)
        if valor:
            return valor
    return None


def listar_clips(datos, voz, solo=None):
    """[(carpeta, archivo, texto, tipo, cue)]. tipo: 'cue' (frase de fase, corta) o 'largo'."""
    out = []

    def fases(carpeta, pools):
        for cue, pool in pools.items():
            for pref, clave in (("c", "completo"), ("b", "breve")):
                for i, t in enumerate(pool.get(clave, []), 1):
                    out.append((carpeta, "f_%s_%s%d.mp3" % (cue, pref, i), t, "cue", cue))

    c = datos["comun"][voz]
    for k in ("empezamos", "muestra", "ultimos", "cierre"):
        out.append(("comun", k + ".mp3", c[k], "largo", k))
    for n, texto in sorted((c.get("numeros") or {}).items(), key=lambda kv: int(kv[0])):
        out.append(("comun", "n_%s.mp3" % n, texto, "numero", "numero"))
    for cue, valor in (c.get("palabras") or {}).items():
        textos = valor if isinstance(valor, list) else [valor]
        for i, texto in enumerate(textos, 1):
            out.append(("comun", "w_%s_%d.mp3" % (cue, i), texto, "palabra", "palabra"))
    fases("comun", c["fases"])
    for clave, porvoz in datos["practicas"].items():
        if solo and clave != solo and not clave.startswith(solo + "-"):
            continue
        sc = porvoz[voz]
        out.append((clave, "intro.mp3", sc["intro"], "largo", "intro"))
        if sc.get("intros", {}).get("breve"):
            out.append((clave, "intro_breve.mp3", sc["intros"]["breve"], "largo", "intro_breve"))
        fases(clave, sc.get("fases", {}))
        for i, ci in enumerate(sc.get("checkins", []), 1):
            t = ci["texto"] if isinstance(ci, dict) else ci
            out.append((clave, "ci%d.mp3" % i, t, "largo", "checkin"))
        for k in ("ultimos", "cierre", "guia_inicial", "resultado"):
            if k in sc:
                out.append((clave, k + ".mp3", sc[k], "largo", k))
    return out


def recortar(ruta):
    """Quita el silencio de los extremos con ffmpeg (si está instalado)."""
    if not shutil.which("ffmpeg"):
        return
    # Temporal en la misma carpeta: /tmp suele estar en otro dispositivo y replace falla.
    fd, tmp_ruta = tempfile.mkstemp(suffix=".mp3", dir=str(ruta.parent))
    os.close(fd)
    tmp = Path(tmp_ruta)
    r = subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", str(ruta), "-af", FILTRO_RECORTE,
         "-c:a", "libmp3lame", "-q:a", "4", str(tmp)], capture_output=True)
    if r.returncode == 0 and tmp.stat().st_size > 500:
        tmp.replace(ruta)
    else:
        tmp.unlink(missing_ok=True)


def duracion(ruta):
    if not shutil.which("ffprobe"):
        try:
            from mutagen.mp3 import MP3  # type: ignore
            return MP3(str(ruta)).info.length
        except Exception:
            return None
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(ruta)],
                       capture_output=True, text=True)
    try:
        return float(r.stdout.strip())
    except ValueError:
        return None


async def sintetizar(edge_tts, cfg, texto, ruta, tipo, sem):
    rate = cfg["rate_cue"] if tipo in ("cue", "numero", "palabra") else cfg["rate"]
    async with sem:
        for intento in range(1, 4):
            try:
                opciones = {"rate": rate, "pitch": cfg.get("pitch", "+0Hz")}
                proxy = proxy_entorno()
                if proxy:
                    opciones["proxy"] = proxy
                com = edge_tts.Communicate(texto, cfg["servicio"], **opciones)
                ruta.parent.mkdir(parents=True, exist_ok=True)
                await com.save(str(ruta))
                return True
            except Exception as e:  # red, límite de ritmo, etc.
                if intento == 3:
                    print("  ✗ %s: %s" % (ruta.name, e))
                    return False
                await asyncio.sleep(1.5 * intento)


async def generar(args):
    datos = json.loads((RAIZ / "data" / "guiones.json").read_text(encoding="utf-8"))
    voces = [v.strip() for v in args.voz.split(",")]
    total = 0
    if args.listar:
        for voz in voces:
            clips = listar_clips(datos, voz, args.solo)
            print("%s: %d clips, %d caracteres" % (voz, len(clips), sum(len(c[2]) for c in clips)))
        return 0
    import edge_tts

    fases_dump = vg.cargar_fases()
    limites = vg.limites_de_pools(datos, vg.presupuestos(fases_dump, datos["practicas"])) if fases_dump else {}
    sem = asyncio.Semaphore(4)
    largos = []
    for voz in voces:
        cfg = datos["voces"][voz]
        clips = listar_clips(datos, voz, args.solo)
        pendientes = []
        for carpeta, archivo, texto, tipo, cue in clips:
            ruta = SALIDA / voz / carpeta / archivo
            if args.force or not ruta.exists():
                pendientes.append((carpeta, archivo, texto, tipo, cue, ruta))
        print("%s: %d clips (%d por generar)" % (voz, len(clips), len(pendientes)))
        res = await asyncio.gather(*[sintetizar(edge_tts, cfg, t, r, tp, sem) for (_, _, t, tp, _, r) in pendientes])
        for (carpeta, archivo, texto, tipo, cue, ruta), ok in zip(pendientes, res):
            if not ok:
                continue
            if not args.sin_recorte:
                recortar(ruta)
            total += 1
            if tipo == "cue":
                d = duracion(ruta)
                lim = limites.get((carpeta, cue))
                if d is not None and lim is not None and d > lim:
                    largos.append("%s/%s/%s  %.1f s > %.1f s  «%s»" % (voz, carpeta, archivo, d, lim, texto))
    print("\nListo: %d clips nuevos en %s" % (total, SALIDA))
    if largos:
        print("\nFrases de fase que NO entran en su tiempo (acortalas en data/guiones.json y regeneralas):")
        for x in largos:
            print("  -", x)
        return 1
    return 0


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--voz", default="elena,tomas", help="voces separadas por coma (default: elena,tomas)")
    ap.add_argument("--solo", help="id de una práctica (p. ej. suspiro, movimiento); siempre incluye los comunes")
    ap.add_argument("--force", action="store_true", help="regenerar aunque el mp3 ya exista")
    ap.add_argument("--sin-recorte", action="store_true", help="no recortar silencios con ffmpeg")
    ap.add_argument("--listar", action="store_true", help="solo contar los clips, sin generar")
    sys.exit(asyncio.run(generar(ap.parse_args())))


if __name__ == "__main__":
    main()
