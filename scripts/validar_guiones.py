#!/usr/bin/env python3
"""Valida data/guiones.json contra las fases reales de app.js.

Chequea:
  1. que cada fase con voz tenga un pool de frases (de la práctica o de "comun");
  2. que cada frase de fase entre en el tiempo que dura esa fase (estimado por sílabas);
  3. que check-ins, intros y cierres tengan una longitud razonable.

Uso:   python3 scripts/validar_guiones.py            (requiere node para leer app.js)
       python3 scripts/validar_guiones.py --verbose
Las duraciones son una ESTIMACIÓN (~3,2 sílabas/seg con la voz a -12 %). Al generar los
mp3, generate_voice_clips.py vuelve a medir con la duración real y avisa si alguno no entra.
"""
import json
import re
import subprocess
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
MARGEN = 0.3          # segundos de aire que dejamos antes de la fase siguiente
SIL_POR_SEG = 3.2
COLA = 0.2            # silencio residual de un clip recortado
PAUSA_PUNTUACION = 0.25
MAX_CHECKIN = 8.5     # s
MAX_INTRO = 40.0      # s

NODE_DUMP = r"""
const fs=require("fs");const src=fs.readFileSync(process.argv[1],"utf8");
const a=src.indexOf("function p(etiqueta"),b=src.indexOf("const ATAJOS");
const m={exports:{}};new Function("module",src.slice(a,b)+"; module.exports={PRACTICAS};")(m);
const out={};
for(const x of m.exports.PRACTICAS){
  const vs=x.variantes?x.variantes.map(v=>[v.id,v.fases]):[[null,x.fases||[]]];
  for(const [vid,fases] of vs){
    out[vid?x.id+"-"+vid:x.id]={base:x.id,tipo:x.tipo,ruta:x.rutaExhala,fases:fases.map(f=>({seg:f.seg,cue:("cue" in f)?f.cue:(f.audio||null),ruta:f.ruta||null,contar:f.contar!==false,etiqueta:f.etiqueta}))};
  }
}
process.stdout.write(JSON.stringify(out));
"""


def silabas(texto):
    """Cuenta sílabas en español (aproximado, suficiente para estimar duración)."""
    total = 0
    for w in re.findall(r"[a-záéíóúüñ]+", texto.lower()):
        w = w.replace("h", "")
        w = re.sub(r"qu([ei])", r"k\1", w)
        w = re.sub(r"gu([ei])", r"g\1", w)
        if w == "y":
            total += 1
            continue
        w = re.sub(r"(?<=[aeiouáéíóú])y$", "", w)
        grupos = re.findall(r"[aeiouáéíóúü]+", w)
        for g in grupos:
            n = 1
            for prev, cur in zip(g, g[1:]):
                fuerte = lambda c: c in "aeoáéó"
                if (fuerte(prev) and fuerte(cur)) or prev in "íú" or cur in "íú":
                    n += 1
            total += n
    return total


def estimar(texto):
    puntos = len(re.findall(r"[,;:.…]", texto.rstrip(".!?… ")))
    return silabas(texto) / SIL_POR_SEG + COLA + puntos * PAUSA_PUNTUACION


def cargar_fases():
    try:
        r = subprocess.run(["node", "-e", NODE_DUMP, str(RAIZ / "app.js")], capture_output=True, text=True, check=True)
        return json.loads(r.stdout)
    except (OSError, subprocess.CalledProcessError) as e:
        print("No pude leer app.js con node (%s). Salteo el chequeo de tiempos." % e)
        return None


def clave_guion(clave_variante, base, practicas):
    return clave_variante if clave_variante in practicas else base


def presupuestos(fases_dump, practicas):
    """{clave_guion: {cue: segundos máximos}}; si tras una fase vienen fases mudas, la frase puede extenderse sobre ellas."""
    out = {}
    for clave_v, info in fases_dump.items():
        g = clave_guion(clave_v, info["base"], practicas)
        fases = info["fases"]
        for i, f in enumerate(fases):
            cue = f["cue"]
            if not cue or f["seg"] < 3:
                continue
            ventana = f["seg"]
            j = i + 1
            while j < len(fases) and not fases[j]["cue"]:
                ventana += fases[j]["seg"]
                j += 1
            lim = ventana - MARGEN
            d = out.setdefault(g, {})
            d[cue] = min(d.get(cue, 999), lim)
    return out


def limites_de_pools(datos, pres):
    """{(carpeta, cue): segundos}: el límite más exigente entre las prácticas que usan ese pool."""
    lim = {}
    for g, cues in pres.items():
        pg = datos["practicas"].get(g, {}).get("elena", {})
        for cue, l in cues.items():
            carpeta = g if cue in pg.get("fases", {}) else "comun"
            lim[(carpeta, cue)] = min(lim.get((carpeta, cue), 999), l)
    return lim


def pool_de(practica_guion, cue, comun_voz):
    pool = (practica_guion.get("fases", {}).get(cue)) or comun_voz["fases"].get(cue)
    if pool:
        return pool
    palabras = comun_voz.get("palabras", {}).get(cue)
    if palabras:
        return {"completo": palabras if isinstance(palabras, list) else [palabras], "breve": []}
    return None


def main():
    verbose = "--verbose" in sys.argv
    datos = json.loads((RAIZ / "data" / "guiones.json").read_text(encoding="utf-8"))
    practicas, comun = datos["practicas"], datos["comun"]
    fases_dump = cargar_fases()
    errores, avisos = [], []

    if fases_dump:
        pres = presupuestos(fases_dump, practicas)
        for clave_v, info in fases_dump.items():
            g = clave_guion(clave_v, info["base"], practicas)
            if g not in practicas and info["tipo"] not in ("libre", "crono"):
                errores.append("falta el guion de '%s'" % g)
        for g, cues in pres.items():
            for voz in ("elena", "tomas"):
                pg = practicas.get(g, {}).get(voz, {})
                for cue, limite in cues.items():
                    pool = pool_de(pg, cue, comun[voz])
                    if not pool:
                        errores.append("%s/%s: no hay frases para la fase '%s'" % (g, voz, cue))
                        continue
                    for tipo in ("completo", "breve"):
                        for t in pool.get(tipo, []):
                            e = estimar(t)
                            if e > limite:
                                errores.append("%s/%s/%s (%s): %.1f s > %.1f s  «%s»" % (g, voz, cue, tipo, e, limite, t))
                            elif verbose:
                                print("ok  %s/%s/%s %.1f/%.1f  %s" % (g, voz, cue, e, limite, t))

    for g, porvoz in practicas.items():
        for voz, sc in porvoz.items():
            e = estimar(sc["intro"])
            if e > MAX_INTRO:
                avisos.append("%s/%s: intro de ~%.0f s (más de %d s)" % (g, voz, e, MAX_INTRO))
            if sc.get("intros", {}).get("breve"):
                eb = estimar(sc["intros"]["breve"])
                if eb > 12:
                    errores.append("%s/%s: intro breve de ~%.1f s (más de 12 s)" % (g, voz, eb))
            for c in sc.get("checkins", []):
                t = c["texto"] if isinstance(c, dict) else c
                if estimar(t) > MAX_CHECKIN:
                    errores.append("%s/%s: check-in de ~%.1f s «%s»" % (g, voz, estimar(t), t))
            if "cierre" not in sc:
                avisos.append("%s/%s: sin cierre (usa el común)" % (g, voz))

    for voz in ("elena", "tomas"):
        palabras = comun[voz].get("palabras", {})
        if palabras.get("hito_baja") != ["Inhalá, bajá."]:
            errores.append("comun/%s: hito_baja debe ser «Inhalá, bajá.»" % voz)
        for k in ("inhala", "exhala", "otra", "tapa", "recupera", "cambia", "contene"):
            if k not in palabras:
                errores.append("comun/%s: falta palabras.%s" % (voz, k))
        for k in ("Aspirá.", "Aire.", "Adentro.", "Suave.", "Parejo.", "Vacío.", "Baja.", "Hacia abajo."):
            for cue, arr in palabras.items():
                vals = arr if isinstance(arr, list) else [arr]
                if k in vals:
                    avisos.append("comun/%s/%s: frase ambigua «%s»" % (voz, cue, k))

    if fases_dump:
        for clave_v, info in fases_dump.items():
            for i, f in enumerate(info["fases"]):
                cue = f["cue"]
                if not cue:
                    continue
                if info.get("ruta") == "zumba" and cue == "exhala" and f.get("ruta") != "zumba":
                    errores.append("%s: exhalación sin ruta zumba" % clave_v)

    for a in avisos:
        print("AVISO ", a)
    for e in errores:
        print("ERROR ", e)
    print("\n%d errores, %d avisos" % (len(errores), len(avisos)))
    sys.exit(1 if errores else 0)


if __name__ == "__main__":
    main()
