"use strict";

/* ============================ Utilidades ============================ */
const $ = function (id) { return document.getElementById(id); };
const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function fmtTiempo(totalSeg) {
  const s = Math.max(0, Math.round(totalSeg));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return (m < 10 ? "0" : "") + m + ":" + (r < 10 ? "0" : "") + r;
}
function fmtSeg(seg) {
  return Number.isInteger(seg) ? seg + " s" : String(seg).replace(".", ",") + " s";
}
function minTexto(ms) {
  const min = Math.round(ms / 60000);
  return min <= 0 ? "menos de 1 min" : min + " min";
}

/* ============================ Catálogo ============================ */
const CATEGORIAS = {
  calma: "Calma y sueño",
  foco: "Foco y ritmo",
  nasal: "Nasal y base",
  medicion: "Medición y movimiento"
};

function p(etiqueta, seg, escala, audio, texto, extra) {
  const fase = { etiqueta: etiqueta, seg: seg, escala: escala, audio: audio, texto: texto };
  if (extra) Object.keys(extra).forEach(function (k) { fase[k] = extra[k]; });
  return fase;
}

function fasesCaminando() {
  const f = [];
  function tramo(n, sube) {
    const plural = n > 1 ? "s" : "";
    let cueIn = "inhala";                       // también en 1-2 pasos: evita seis segundos de silencio
    const cueEx = "exhala";
    if (sube && n === 4) cueIn = "hito_sube";
    if (sube && n === 10) cueIn = "hito_tope";
    if (!sube && n === 4) cueIn = "hito_baja";
    f.push(p("Inhalá " + n + " paso" + plural, n, 1, "inhala", "Inhalá mientras das " + n + " paso" + plural, { cue: cueIn }));
    f.push(p("Exhalá " + n + " paso" + plural, n, 0.5, "exhala", "Exhalá mientras das " + n + " paso" + plural, { cue: cueEx }));
  }
  for (let n = 1; n <= 10; n++) tramo(n, true);
  for (let n = 9; n >= 1; n--) tramo(n, false);
  return f;
}

const PRACTICAS = [
  {
    id: "suspiro", nombre: "Suspiro de alivio", categoria: "calma",
    resumen: "Doble inhalación y exhalación larga para descargar tensión en minutos.",
    ritmo: "2 s + 1 s / 6 s · 2–3 min", duracionDefault: 3,
    tipo: "guiada", pausa: false, nivel: "suave", nasalPorDefecto: false,
    fases: [
      p("Inhalá", 2, 0.8, "inhala", "Inhalá por la nariz, sin llenarte de más"),
      p("Segundo sorbito", 1, 0.92, "un_poco_mas", "Otra inhalación corta por la nariz, sin soltar el aire", { cue: "otra", ruta: "nariz" }),
      p("Exhalá", 6, 0.5, "exhala", "Exhalá largo por la boca, aflojando los hombros")
    ],
    pasos: [
      "Inhalá suave por la nariz.",
      "Sin soltar el aire, hacé un segundo sorbito corto por la nariz.",
      "Exhalá largo por la boca y aflojá los hombros.",
      "Repetí tres o cuatro veces, sin forzar."
    ],
    fundamento: "El suspiro de dos tiempos es un reflejo natural del cuerpo: el aire extra abre los pulmones y la exhalación larga ayuda a descargar tensión.",
    precauciones: "No retengas el aire. Si aparece mareo, frená y respirá normal."
  },
  {
    id: "resonante", nombre: "Respiración resonante", categoria: "calma",
    resumen: "Ritmo parejo de 5,5 por minuto que equilibra pulso y respiración.",
    ritmo: "5,5 s / 5,5 s · 5 min", duracionDefault: 5,
    tipo: "guiada", pausa: false, nivel: "suave", nasalPorDefecto: true,
    fases: [p("Inhalá", 5.5, 1, "inhala", "Inhalá por la nariz, sin pausas"), p("Exhalá", 5.5, 0.5, "exhala", "Exhalá por la nariz, parejo")],
    variantes: [
      { id: "55", nombre: "5,5 s / 5,5 s", ritmo: "5,5 s / 5,5 s · 5 min", fases: [p("Inhalá", 5.5, 1, "inhala", "Inhalá por la nariz, sin pausas"), p("Exhalá", 5.5, 0.5, "exhala", "Exhalá por la nariz, parejo")] },
      { id: "50", nombre: "5 s / 5 s", ritmo: "5 s / 5 s · 5 min", fases: [p("Inhalá", 5, 1, "inhala", "Inhalá por la nariz, sin pausas"), p("Exhalá", 5, 0.5, "exhala", "Exhalá por la nariz, parejo")] },
      { id: "44", nombre: "4 s / 4 s", ritmo: "4 s / 4 s · 5 min", fases: [p("Inhalá", 4, 1, "inhala", "Inhalá por la nariz, sin pausas"), p("Exhalá", 4, 0.5, "exhala", "Exhalá por la nariz, parejo")] }
    ],
    pasos: [
      "Sentate cómodo y dejá los hombros sueltos.",
      "Inhalá por la nariz contando hasta 5,5 sin apurar.",
      "Exhalá por la nariz el mismo tiempo, sin pausa entre fases.",
      "Mantené el ritmo parejo; si te falta aire, pasá a 5 s / 5 s."
    ],
    fundamento: "A unas 5,5 respiraciones por minuto, el ritmo respiratorio se acopla con el cardiovascular y favorece el tono vagal.",
    precauciones: "Sin retención. Si te cuesta sostener el ritmo, acortá los tiempos."
  },
  {
    id: "exhalacion", nombre: "Exhalación prolongada", categoria: "calma",
    resumen: "Exhalar más de lo que inhalás para bajar la activación antes de dormir.",
    ritmo: "4 s / 8 s · 5–10 min", duracionDefault: 5,
    tipo: "guiada", pausa: false, nivel: "suave", nasalPorDefecto: true,
    fases: [p("Inhalá", 4, 1, "inhala", "Inhalá por la nariz"), p("Exhalá", 8, 0.5, "exhala", "Exhalá largo por la nariz")],
    variantes: [
      { id: "48", nombre: "4 s / 8 s", ritmo: "4 s / 8 s · 5–10 min", fases: [p("Inhalá", 4, 1, "inhala", "Inhalá por la nariz"), p("Exhalá", 8, 0.5, "exhala", "Exhalá largo por la nariz")] },
      { id: "46", nombre: "4 s / 6 s", ritmo: "4 s / 6 s · 5–10 min", fases: [p("Inhalá", 4, 1, "inhala", "Inhalá por la nariz"), p("Exhalá", 6, 0.5, "exhala", "Exhalá por la nariz, sin apuro")] },
      { id: "26", nombre: "2 s / 6 s", ritmo: "2 s / 6 s · 5–10 min", fases: [p("Inhalá", 2, 1, "inhala", "Inhalá corto por la nariz"), p("Exhalá", 6, 0.5, "exhala", "Exhalá largo por la nariz")] }
    ],
    pasos: [
      "Acostate o sentate con comodidad.",
      "Inhalá suave por la nariz, sin llenar de más.",
      "Exhalá más largo, como si empañaras un vidrio.",
      "Elegí el ritmo que te resulte cómodo: 4/6, 2/6 o 4/8."
    ],
    fundamento: "Una exhalación más larga que la inhalación activa la rama parasimpática y baja el ritmo cardíaco.",
    precauciones: "Si la exhalación larga te genera ahogo, acortala. Sin retención."
  },
  {
    id: "478", nombre: "Respiración 4-7-8", categoria: "calma",
    resumen: "Pausa breve y salida extendida para inducir calma profunda.",
    ritmo: "4 / 7 / 8 s · 3–5 min", duracionDefault: 3,
    tipo: "guiada", pausa: true, nivel: "intermedio", nasalPorDefecto: false,
    fases: [
      p("Inhalá", 4, 1, "inhala", "Inhalá por la nariz"),
      p("Sostené", 7, 1, "sostene", "Sostené suave, sin apretar"),
      p("Exhalá", 8, 0.5, "exhala", "Exhalá por la boca o la nariz")
    ],
    pasos: [
      "Inhalá por la nariz contando hasta cuatro.",
      "Sostené el aire suave, sin tensión, contando hasta siete.",
      "Exhalá despacio contando hasta ocho.",
      "Si la pausa te incomoda, pasá a la exhalación prolongada sin retención."
    ],
    fundamento: "La pausa breve y la exhalación extendida alargan la fase de calma del ciclo respiratorio.",
    precauciones: "Con pausa de aire. Evitala en embarazo, hipertensión no controlada, cardiopatías o disnea. Si cuesta, usá 4/6 sin pausa."
  },
  {
    id: "cuadrada", nombre: "Respiración cuadrada", categoria: "foco",
    resumen: "Cuatro tiempos parejos para ordenar la atención sin dormirte.",
    ritmo: "4-4-4-4 · 5 min", duracionDefault: 5,
    tipo: "guiada", pausa: true, nivel: "intermedio", nasalPorDefecto: true,
    fases: [p("Inhalá", 4, 1, "inhala", "Inhalá por la nariz"), p("Sostené", 4, 1, "sostene", "Sostené suave"), p("Exhalá", 4, 0.5, "exhala", "Exhalá por la nariz"), p("Pausa", 4, 0.5, "sostene", "Quedate sin aire, sin forzar", { cue: "pausa" })],
    variantes: [
      { id: "4444", nombre: "4-4-4-4", ritmo: "4-4-4-4 · 5 min", fases: [p("Inhalá", 4, 1, "inhala", "Inhalá por la nariz"), p("Sostené", 4, 1, "sostene", "Sostené suave"), p("Exhalá", 4, 0.5, "exhala", "Exhalá por la nariz"), p("Pausa", 4, 0.5, "sostene", "Quedate sin aire, sin forzar", { cue: "pausa" })] },
      { id: "4462", nombre: "4-4-6-2", ritmo: "4-4-6-2 · 5 min", fases: [p("Inhalá", 4, 1, "inhala", "Inhalá por la nariz"), p("Sostené", 4, 1, "sostene", "Sostené suave"), p("Exhalá", 6, 0.5, "exhala", "Exhalá largo, sin apuro"), p("Pausa", 2, 0.5, "sostene", "Pausa corta y cómoda", { cue: "pausa" })] }
    ],
    pasos: [
      "Inhalá en cuatro tiempos por la nariz.",
      "Sostené cuatro tiempos, sin tensar el cuello.",
      "Exhalá en cuatro tiempos.",
      "Quedate sin aire otros cuatro, cómodo. Para cerrar el día probá 4-4-6-2."
    ],
    fundamento: "El ritmo simétrico da una referencia estable a la atención: contar ocupa la mente y el cuerpo baja revoluciones.",
    precauciones: "Con pausa de aire. Evitá las pausas si estás embarazada o tenés hipertensión, cardiopatía o disnea."
  },
  {
    id: "calma-alerta", nombre: "Calma alerta", categoria: "foco",
    resumen: "Pausas breves para bajar revoluciones sin perder claridad diurna.",
    ritmo: "3-3-6-3 / 2-6-6 · 5 min", duracionDefault: 5,
    tipo: "guiada", pausa: true, nivel: "intermedio", nasalPorDefecto: true,
    fases: [p("Inhalá", 3, 1, "inhala", "Inhalá por la nariz"), p("Sostené", 3, 1, "sostene", "Sostené suave"), p("Exhalá", 6, 0.5, "exhala", "Exhalá largo por la nariz"), p("Pausa", 3, 0.5, "sostene", "Pausa cómoda, sin forzar", { cue: "pausa" })],
    variantes: [
      { id: "3363", nombre: "3-3-6-3", ritmo: "3-3-6-3 · 5 min", fases: [p("Inhalá", 3, 1, "inhala", "Inhalá por la nariz"), p("Sostené", 3, 1, "sostene", "Sostené suave"), p("Exhalá", 6, 0.5, "exhala", "Exhalá largo por la nariz"), p("Pausa", 3, 0.5, "sostene", "Pausa cómoda, sin forzar", { cue: "pausa" })] },
      { id: "266", nombre: "2-6-6", ritmo: "2-6-6 · 5 min", fases: [p("Inhalá", 2, 1, "inhala", "Inhalá corto por la nariz"), p("Sostené", 6, 1, "sostene", "Sostené sin apretar"), p("Exhalá", 6, 0.5, "exhala", "Exhalá largo por la nariz")] }
    ],
    pasos: [
      "Inhalá por la nariz en tres tiempos.",
      "Sostené otros tres, sin tensión.",
      "Exhalá en seis tiempos y quedate sin aire tres más.",
      "Para una versión más simple, probá 2-6-6."
    ],
    fundamento: "Pausas cortas y exhalaciones largas calman sin la somnolencia de las prácticas más lentas.",
    precauciones: "Con pausa de aire. Si tenés alguna condición cardiorrespiratoria o estás embarazada, consultá antes."
  },
  {
    id: "zumbido", nombre: "Zumbido nasal", categoria: "nasal",
    resumen: "Exhalar tarareando con labios cerrados para despejar la cabeza.",
    ritmo: "4 s / 6–8 s · 3–5 min", duracionDefault: 3,
    tipo: "guiada", pausa: false, nivel: "suave", nasalPorDefecto: true,
    fases: [p("Inhalá", 4, 1, "inhala", "Inhalá por la nariz"), p("Zumbá", 7, 0.5, "exhala", "Exhalá por la nariz tarareando suave: mmmm", { cue: "zumba" })],
    pasos: [
      "Inhalá por la nariz, sin llenarte.",
      "Cerrá los labios y exhalá por la nariz haciendo un zumbido suave.",
      "Sostené el zumbido mientras dure el aire, sin apretar.",
      "Repetí durante unos minutos, con la mandíbula floja."
    ],
    fundamento: "El zumbido prolonga la exhalación y la vibración nasal estimula la nariz; suele ordenar la cabeza cuando hay pensamientos en bucle.",
    precauciones: "Si te marea tararear, bajá el volumen y acortá la exhalación."
  },
  {
    id: "diafragmatica", nombre: "Diafragmática ligera", categoria: "nasal",
    resumen: "Respiración silenciosa hacia el abdomen para entrenar el diafragma.",
    ritmo: "4 s / 6 s · 5 min", duracionDefault: 5,
    tipo: "guiada", pausa: false, nivel: "suave", nasalPorDefecto: true,
    fases: [p("Inhalá", 4, 1, "inhala", "Inhalá por la nariz; la panza sube"), p("Exhalá", 6, 0.5, "exhala", "Exhalá por la nariz; la panza baja")],
    pasos: [
      "Sentate o acostate y apoyá una mano en el abdomen.",
      "Inhalá por la nariz sintiendo que la panza se infla.",
      "Exhalá por la nariz sin empujar; el abdomen baja solo.",
      "Mantené el aire silencioso y de poco volumen."
    ],
    fundamento: "Mover el diafragma en lugar del pecho hace la respiración más eficiente y suele sentirse más calmada.",
    precauciones: "Sin forzar el abdomen. Si aparece mareo, volvé a tu respiración habitual."
  },
  {
    id: "tres-fases", nombre: "Respiración en 3 fases", categoria: "nasal",
    resumen: "Llenar y vaciar el torso en tres zonas, sin tirones.",
    ritmo: "6 s / 6 s · 5 min", duracionDefault: 5,
    tipo: "guiada", pausa: false, nivel: "suave", nasalPorDefecto: true,
    fases: [p("Inhalá", 6, 1, "inhala", "Inhalá por la nariz: abdomen, costillas y parte alta"), p("Exhalá", 6, 0.5, "exhala", "Exhalá por la nariz vaciando en orden inverso")],
    pasos: [
      "Inhalá llevando el aire primero al abdomen.",
      "Seguí por las costillas y terminá en la parte alta del pecho.",
      "Exhalá vaciando en orden inverso, sin tirones.",
      "Buscá un movimiento continuo, como una ola."
    ],
    fundamento: "Coordinar las tres zonas aprovecha mejor la capacidad pulmonar sin necesidad de más volumen de aire.",
    precauciones: "Si te cuesta, reducí la inhalación a cuatro tiempos."
  },
  {
    id: "conteo", nombre: "Coordinación por conteo", categoria: "nasal",
    resumen: "Inhalación corta y exhalación contada hasta vaciar con comodidad.",
    ritmo: "3 s / 9 s · 5 min", duracionDefault: 5,
    tipo: "guiada", pausa: false, nivel: "suave", nasalPorDefecto: true,
    fases: [p("Inhalá", 3, 1, "inhala", "Inhalá suave por la nariz"), p("Exhalá", 9, 0.5, "exhala", "Exhalá contando hasta vaciar, sin forzar")],
    pasos: [
      "Inhalá por la nariz en tres tiempos.",
      "Exhalá lento contando en voz baja hasta que el aire se termine.",
      "No apures el final: vaciá solo hasta donde sea cómodo.",
      "Repetí manteniendo el mismo ritmo."
    ],
    fundamento: "Contar acompaña la exhalación y evita que el aire salga de golpe; el cuerpo entra en un ritmo estable.",
    precauciones: "Si te falta el aire, acortá la exhalación. No retengas."
  },
  {
    id: "atencion", nombre: "Atención consciente", categoria: "calma",
    resumen: "Temporizador sereno para observar el aire o recorrer el cuerpo.",
    ritmo: "Libre · 5–10 min", duracionDefault: 5,
    tipo: "libre", pausa: false, nivel: "suave", nasalPorDefecto: true,
    pasos: [
      "Sentate o acostate en un lugar tranquilo.",
      "Respirá como quieras, sin imponer un ritmo.",
      "Llevá la atención al aire o recorre las sensaciones del cuerpo.",
      "Si te distraés, volvé sin juzgarte."
    ],
    fundamento: "Observar sin corregir entrena la atención y deja que el sistema nervioso se acomode por su cuenta.",
    precauciones: "Si observar el cuerpo te incomoda, abrí los ojos y enfocate en el aire."
  },
  {
    id: "alterna", nombre: "Respiración nasal alterna", categoria: "nasal",
    resumen: "Alternar fosas nasales para equilibrar y enfocar la atención.",
    ritmo: "4 s por fosa · 3–5 min", duracionDefault: 3,
    tipo: "alterna", pausa: false, nivel: "suave", nasalPorDefecto: true,
    fases: [
      p("Inhalá izquierda", 4, 1, "inhala", "Inhalá por la fosa izquierda", { lado: "izq", cue: "inhala_izq" }),
      p("Sostené", 1, 1, "cambia", "Pausa breve y suave", { lado: null, cue: null }),
      p("Exhalá derecha", 4, 0.5, "exhala", "Exhalá por la fosa derecha", { lado: "der", cue: "exhala_der" }),
      p("Inhalá derecha", 4, 1, "inhala", "Inhalá por la fosa derecha", { lado: "der", cue: "inhala_der" }),
      p("Exhalá izquierda", 4, 0.5, "exhala", "Exhalá por la fosa izquierda", { lado: "izq", cue: "exhala_izq" })
    ],
    pasos: [
      "Tapá suavemente la fosa derecha e inhalá por la izquierda.",
      "Soltá y tapá la izquierda: exhalá por la derecha.",
      "Inhalá por la derecha y después exhalá por la izquierda.",
      "Repetí el ciclo con la mano relajada, sin presionar la nariz."
    ],
    fundamento: "Alternar fosas cambia el flujo de aire entre lados y da un ancla concreta a la atención.",
    precauciones: "Presioná apenas la nariz. Si tenés congestión fuerte, evitá tapar las fosas."
  },
  {
    id: "descongestion", nombre: "Descongestionar la nariz", categoria: "nasal",
    resumen: "Pasos breves y controlados para destapar la nariz sin forzar.",
    ritmo: "Pasos guiados · 2–3 min", duracionDefault: 2,
    tipo: "pasos", pausa: true, nivel: "intermedio", nasalPorDefecto: true,
    fases: [
      p("Exhalá", 3, 0.5, null, "Exhalá suave por la nariz", { cue: "d_exhala" }),
      p("Tapá y movete", 10, 1, null, "Tapá la nariz y mové la cabeza o caminá despacio hasta el primer deseo de aire", { cue: "tapa", ruta: null, contar: false }),
      p("Inhalá", 5, 1, "normal", "Destapá e inhalá calmo por la nariz", { cue: "d_inhala", ruta: "nariz" }),
      p("Recuperá", 25, 0.5, null, "Respirá normal por la nariz, sin buscar el límite", { cue: "recupera", ruta: "nariz", contar: false })
    ],
    pasos: [
      "Exhalá suave por la nariz, sin vaciar del todo.",
      "Tapá la nariz y mové la cabeza o caminá despacio solo hasta el primer deseo moderado de aire.",
      "Destapá e inhalá calmo por la nariz.",
      "Repetí entre cuatro y seis veces, sin buscar el límite."
    ],
    fundamento: "El movimiento suave y la respiración contenida por pocos segundos ayudan a destapar la nariz sin esfuerzo intenso.",
    precauciones: "No lo hagas si tenés hipertensión, cardiopatía o estás embarazada. Nunca hasta el límite."
  },
  {
    id: "pausa-control", nombre: "Pausa de control", categoria: "medicion",
    resumen: "Medí tu tolerancia al CO₂ en reposo, sin competir.",
    ritmo: "Cronómetro · 1 min", duracionDefault: 1,
    tipo: "crono", pausa: true, nivel: "intermedio", nasalPorDefecto: true,
    pasos: [
      "Sentate y respirá normal un momento.",
      "Exhalá suave, sin vaciar del todo.",
      "Contá los segundos hasta la primera gana natural de respirar.",
      "Anotá el resultado para comparar semana a semana. No es apnea ni una prueba de resistencia."
    ],
    fundamento: "La pausa de control es una referencia personal de tolerancia al CO₂; sirve para ver progreso, no para competir.",
    precauciones: "Nunca aguantes al límite. Si te marea o te da ansiedad, respirá normal y dejá la medición."
  },
  {
    id: "movimiento", nombre: "En movimiento", categoria: "medicion",
    resumen: "Caminar o abrir el pecho coordinando el aire con el cuerpo.",
    ritmo: "Pasos / brazos · 5 min", duracionDefault: 5,
    tipo: "guiada", pausa: false, nivel: "suave", nasalPorDefecto: true,
    fases: [p("Inhalá", 4, 1, "inhala", "Abrí brazos y pecho mientras inhalás"), p("Exhalá", 4, 0.5, "exhala", "Cerrá brazos y aflojá mientras exhalás")],
    variantes: [
      { id: "aire", nombre: "Abrir y cerrar", ritmo: "Brazos 4/4 · 5 min", fases: [p("Inhalá", 4, 1, "inhala", "Abrí brazos y pecho mientras inhalás"), p("Exhalá", 4, 0.5, "exhala", "Cerrá brazos y aflojá mientras exhalás")] },
      { id: "caminar", nombre: "Respirar caminando", ritmo: "Escalera 1 a 10 pasos", fases: fasesCaminando() }
    ],
    pasos: [
      "Elegí caminar o mover los brazos.",
      "Caminando: inhalá un paso y exhalá un paso; subí de a uno hasta diez y volvé.",
      "Con brazos: abrí el pecho al inhalar y cerralo al exhalar.",
      "Si te agitás, bajá la escalera o volvé a respirar normal."
    ],
    fundamento: "Coordinar el aire con el movimiento mantiene el ritmo sin necesidad de contar y suma movimiento cotidiano.",
    precauciones: "Sin agitarte. Si te falta el aire, pará y respirá normal."
  }
];

const RUTAS_EXHALA = {
  suspiro: "boca",
  resonante: "nariz",
  exhalacion: "nariz",
  "478": "configurable",
  cuadrada: "configurable",
  "calma-alerta": "nariz",
  zumbido: "zumba",
  diafragmatica: "configurable",
  "tres-fases": "nariz",
  conteo: "boca",
  atencion: "nariz",
  alterna: "nariz",
  descongestion: "nariz",
  "pausa-control": "nariz",
  "movimiento-aire": "configurable",
  "movimiento-caminar": "nariz"
};

function rutaExhalaDe(practica, varianteIdx) {
  const v = practica.variantes && practica.variantes[varianteIdx];
  const clave = v ? practica.id + "-" + v.id : practica.id;
  return RUTAS_EXHALA[clave] || practica.rutaExhala || "configurable";
}

function rutaDeFase(practica, f, idx, rutaExhala) {
  const cue = f.cue;
  if (cue === "otra") return "nariz";
  if (cue === "zumba") return "zumba";
  if (cue === "inhala" || cue === "inhala_nariz" || cue === "inhala_boca") {
    return cue === "inhala_boca" ? "boca" : "nariz";
  }
  if (cue === "exhala" || cue === "exhala_nariz" || cue === "exhala_boca" || cue === "d_exhala") {
    return rutaExhala || practica.rutaExhala || "nariz";
  }
  if (cue && cue.indexOf("inhala_") === 0) return "nariz";
  if (cue && cue.indexOf("exhala_") === 0) return "nariz";
  if (practica.id === "suspiro" && idx === 1) return "nariz";
  return null;
}

function normalizarFase(practica, f, idx, rutaExhala) {
  if (f._norm) return f;
  f._norm = true;
  f.cue = ("cue" in f) ? f.cue : (f.audio || null);
  if (f.cue === "un_poco_mas") f.cue = "otra";
  if (f.cue === "d_tapa") f.cue = "tapa";
  if (practica.id === "alterna" && idx === 1 && !f.cue) f.cue = "cambia";
  f.ruta = f.ruta || rutaDeFase(practica, f, idx, rutaExhala);
  if (f.contar === undefined) {
    f.contar = !(
      practica.id === "conteo" ||
      (practica.id === "suspiro" && idx < 2) ||
      (practica.id === "descongestion" && (f.cue === "tapa" || f.cue === "recupera")) ||
      f.seg <= 2 || f.cue === "cambia"
    );
  }
  return f;
}

function normalizarVariante(practica, fases, rutaExhala) {
  (fases || []).forEach(function (f, i) { normalizarFase(practica, f, i, rutaExhala); });
}

function normalizarPracticas() {
  PRACTICAS.forEach(function (practica) {
    if (practica._norm) return;
    practica._norm = true;
    practica.rutaExhala = practica.rutaExhala || RUTAS_EXHALA[practica.id] || "configurable";
    if (practica.rutaExhala === "nariz") practica.nasalPorDefecto = true;
    if (practica.rutaExhala === "boca") practica.nasalPorDefecto = false;
    normalizarVariante(practica, practica.fases, practica.rutaExhala);
    (practica.variantes || []).forEach(function (v, i) {
      normalizarVariante(practica, v.fases, rutaExhalaDe(practica, i));
    });
  });
}
normalizarPracticas();

const ATAJOS = [
  { id: "suspiro", texto: "Calmarme ya" },
  { id: "resonante", texto: "Bajar estrés" },
  { id: "exhalacion", texto: "Dormir" },
  { id: "cuadrada", texto: "Recuperar foco" },
  { id: "descongestion", texto: "Destapar nariz" }
];

function practicaPorId(id) {
  return PRACTICAS.filter(function (x) { return x.id === id; })[0] || PRACTICAS[0];
}

const DURACION_TARJETA = {
  suspiro: "2–3 min",
  resonante: "5 min",
  exhalacion: "5–10 min",
  "478": "3–5 min",
  cuadrada: "5 min",
  "calma-alerta": "5 min",
  zumbido: "3–5 min",
  diafragmatica: "5 min",
  "tres-fases": "5 min",
  conteo: "5 min",
  atencion: "5–10 min",
  alterna: "3–5 min",
  descongestion: "2–3 min",
  "pausa-control": "1 min",
  movimiento: "5 min"
};

/* ============================ Estado ============================ */
const estado = {
  practica: PRACTICAS[0],
  varianteIdx: 0,
  duracionMin: 3,
  postura: "sentado",
  corriente: false,
  pausa: false,
  faseIdx: 0,
  faseRestanteMs: 0,
  totalMs: 0,
  transcurridoMs: 0,
  ciclos: 0,
  timer: null,
  tipo: "guiada",
  wake: null,
  cronoInicio: 0,
  cronoCorriendo: false,
  cronoFinalizado: false,
  cronoValor: 0,
  ultimoMinuto: 0,
  preludio: false,
  preludioEtapa: null,
  preludioMs: 0,
  preludioTotalMs: 0,
  checkinsTiempo: [],
  checkinsCiclo: [],
  ultimosDicho: false,
  ultimosHabilitado: false,
  ultimoIdx: {},
  ultimaPalabra: {},
  conteo: null,
  tab: "todas"
};

/* ============================ Audio ============================ */
const AUDIO_DIR = "assets/audio/voices/";
const GUIONES_URL = "data/guiones.json?v=23";
const ULTIMOS_SEG = 25;            // la voz avisa "ya casi" cuando faltan ~25 s
const PRELUDIO_MAX_MS = 90000;     // tope de seguridad: si un audio se traba, la práctica arranca igual
let GUIONES = null;                // guiones de voz (data/guiones.json)
let vozEl = null;                  // <audio> para clips largos (intro, check-ins, cierre)
let vozToken = 0;                  // identifica la frase en curso
let vozMeta = null;                // { prio, tipo } de lo que suena: 1 = fase, 2 = intro / check-in / cierre
const clipsPrecargados = {};       // url -> blob: | "cargando" | "error"
const buffersVoz = {};             // url -> AudioBuffer (acciones y números)
const cargandoBuffer = {};         // url -> Promise
let coachTimer = null;

let audioCtx = null;
let masterGain = null;
let ambienteGain = null;
let respiraGain = null;
let chimeGain = null;
let vozBus = null;
let vozDry = null;
let vozWet = null;
let convolver = null;
let ambienteCreado = false;
let sonidosAmb = {};               // clave -> { activo, salida, timer }
let bufRosa = null;
let bufBlanco = null;
let vozElSource = null;
let vozElEnBus = false;

function crearAudio() {
  if (audioCtx) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  try { audioCtx = new AC(); } catch (e) { audioCtx = null; return; }

  masterGain = audioCtx.createGain();
  masterGain.gain.value = 1;
  masterGain.connect(audioCtx.destination);

  vozBus = audioCtx.createGain();
  vozBus.gain.value = volumenVoz();
  vozDry = audioCtx.createGain();
  vozDry.gain.value = 0.9;
  vozWet = audioCtx.createGain();
  vozWet.gain.value = 0.1;
  convolver = audioCtx.createConvolver();
  const ir = audioCtx.createBuffer(2, Math.floor(audioCtx.sampleRate * 1.2), audioCtx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = ir.getChannelData(c);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2.6);
  }
  convolver.buffer = ir;
  vozBus.connect(vozDry);
  vozDry.connect(masterGain);
  vozBus.connect(vozWet);
  vozWet.connect(convolver);
  convolver.connect(masterGain);

  chimeGain = audioCtx.createGain();
  chimeGain.gain.value = volumenTonos() * 0.63;
  chimeGain.connect(masterGain);

  ambienteGain = audioCtx.createGain();
  ambienteGain.gain.value = 0;
  ambienteGain.connect(masterGain);
}

function crearAmbiente() {
  crearAudio();
  if (!audioCtx || ambienteCreado) return;
  ambienteCreado = true;

  respiraGain = audioCtx.createGain();
  respiraGain.gain.value = 0.65;

  const comp = audioCtx.createDynamicsCompressor();
  comp.threshold.value = -16;
  comp.knee.value = 14;
  comp.ratio.value = 3;
  comp.attack.value = 0.02;
  comp.release.value = 0.3;
  respiraGain.connect(comp);
  comp.connect(ambienteGain);

  const dur = 6;
  bufRosa = audioCtx.createBuffer(1, Math.floor(audioCtx.sampleRate * dur), audioCtx.sampleRate);
  const dRosa = bufRosa.getChannelData(0);
  let ultimo = 0;
  for (let i = 0; i < dRosa.length; i++) {
    ultimo = (ultimo + 0.02 * (Math.random() * 2 - 1)) / 1.02;
    dRosa[i] = ultimo * 3.4;
  }
  bufBlanco = audioCtx.createBuffer(1, Math.floor(audioCtx.sampleRate * dur), audioCtx.sampleRate);
  const dBlanco = bufBlanco.getChannelData(0);
  for (let i = 0; i < dBlanco.length; i++) dBlanco[i] = Math.random() * 2 - 1;

  construirSonidos();
  aplicarSonidosAmbiente();
}

function capaSonido(clave) {
  const salida = audioCtx.createGain();
  salida.gain.value = 0;
  salida.connect(respiraGain);
  let paneo = null;
  if (audioCtx.createStereoPanner) {
    paneo = audioCtx.createStereoPanner();
    paneo.connect(salida);
  }
  sonidosAmb[clave] = { activo: false, salida: salida, paneo: paneo, timer: null };
  return salida;
}

function bucleRuido(buffer, filtros, nivel, destino) {
  const src = audioCtx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  let nodo = src;
  filtros.forEach(function (f) {
    const b = audioCtx.createBiquadFilter();
    b.type = f[0];
    b.frequency.value = f[1];
    if (f[2] != null) b.Q.value = f[2];
    nodo.connect(b);
    nodo = b;
  });
  const g = audioCtx.createGain();
  g.gain.value = nivel;
  nodo.connect(g);
  g.connect(destino);
  src.start();
  return g;
}

function lfo(freq, profundidad, destino) {
  const osc = audioCtx.createOscillator();
  osc.frequency.value = freq;
  const g = audioCtx.createGain();
  g.gain.value = profundidad;
  osc.connect(g);
  g.connect(destino);
  osc.start();
}

function construirSonidos() {
  const mar = capaSonido("mar");
  const marMod = audioCtx.createGain();
  marMod.gain.value = 0.55;
  marMod.connect(mar);
  lfo(0.075, 0.38, marMod.gain);
  bucleRuido(bufRosa, [["lowpass", 480, 0.7]], 0.5, marMod);
  bucleRuido(bufBlanco, [["bandpass", 1100, 0.5]], 0.045, marMod);

  const lluvia = capaSonido("lluvia");
  bucleRuido(bufBlanco, [["highpass", 800, 0.7], ["lowpass", 7000, 0.7]], 0.16, lluvia);
  bucleRuido(bufBlanco, [["bandpass", 3200, 0.5]], 0.045, lluvia);

  const viento = capaSonido("viento");
  const vMod = audioCtx.createGain();
  vMod.gain.value = 0.55;
  vMod.connect(viento);
  lfo(0.05, 0.32, vMod.gain);
  bucleRuido(bufRosa, [["lowpass", 280, 0.6]], 0.35, vMod);
  bucleRuido(bufBlanco, [["bandpass", 520, 1.2]], 0.028, vMod);

  const fuego = capaSonido("fuego");
  bucleRuido(bufRosa, [["lowpass", 140, 0.6]], 0.25, fuego);

  capaSonido("pajaros");

  const drone = capaSonido("drone");
  [[130.81, "sine", 0.028, -5], [196, "sine", 0.016, 4], [329.63, "triangle", 0.007, 0]].forEach(function (def) {
    const osc = audioCtx.createOscillator();
    osc.type = def[1];
    osc.frequency.value = def[0];
    osc.detune.value = def[3];
    const g = audioCtx.createGain();
    g.gain.value = def[2];
    osc.connect(g);
    g.connect(drone);
    osc.start();
  });
}

function chirrido() {
  const capa = sonidosAmb.pajaros;
  if (!audioCtx || !capa) return;
  const destino = capa.paneo || capa.salida;
  if (capa.paneo) capa.paneo.pan.value = Math.random() * 1.6 - 0.8;
  const base = 2100 + Math.random() * 1600;
  const n = 2 + Math.floor(Math.random() * 3);
  for (let i = 0; i < n; i++) {
    const t = audioCtx.currentTime + 0.04 + i * (0.09 + Math.random() * 0.05);
    const f = base * (1 + (Math.random() - 0.5) * 0.08);
    const osc = audioCtx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(f, t);
    osc.frequency.exponentialRampToValueAtTime(f * 1.3, t + 0.05);
    osc.frequency.exponentialRampToValueAtTime(f * 0.9, t + 0.13);
    const g = audioCtx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.035, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    osc.connect(g);
    g.connect(destino);
    osc.start(t);
    osc.stop(t + 0.18);
  }
}

function chispa() {
  const capa = sonidosAmb.fuego;
  if (!audioCtx || !capa) return;
  const dur = 0.02 + Math.random() * 0.05;
  const t = audioCtx.currentTime;
  const src = audioCtx.createBufferSource();
  src.buffer = bufBlanco;
  const bp = audioCtx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 1200 + Math.random() * 3000;
  bp.Q.value = 2;
  const g = audioCtx.createGain();
  g.gain.setValueAtTime(0.015 + Math.random() * 0.05, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(bp);
  bp.connect(g);
  g.connect(capa.paneo || capa.salida);
  if (capa.paneo) capa.paneo.pan.value = Math.random() * 1.4 - 0.7;
  src.start(t, Math.random() * 5, dur);
}

function programarPajaros() {
  const capa = sonidosAmb.pajaros;
  if (!capa) return;
  clearTimeout(capa.timer);
  if (!capa.activo) return;
  capa.timer = setTimeout(function () {
    if (!capa.activo) return;
    chirrido();
    programarPajaros();
  }, 2500 + Math.random() * 7000);
}

function programarFuego() {
  const capa = sonidosAmb.fuego;
  if (!capa) return;
  clearTimeout(capa.timer);
  if (!capa.activo) return;
  capa.timer = setTimeout(function () {
    if (!capa.activo) return;
    chispa();
    programarFuego();
  }, 120 + Math.random() * 600);
}

function sonidosElegidos() {
  return Array.prototype.filter.call(document.querySelectorAll("input[data-sonido]"), function (i) { return i.checked; })
    .map(function (i) { return i.dataset.sonido; });
}

function marcarSonidos(lista) {
  const set = {};
  (lista || []).forEach(function (k) { set[k] = true; });
  Array.prototype.forEach.call(document.querySelectorAll("input[data-sonido]"), function (i) {
    i.checked = !!set[i.dataset.sonido];
  });
  aplicarSonidosAmbiente();
}

function aplicarSonidosAmbiente() {
  if (!audioCtx) return;
  const elegidos = {};
  sonidosElegidos().forEach(function (k) { elegidos[k] = true; });
  const t = audioCtx.currentTime;
  Object.keys(sonidosAmb).forEach(function (k) {
    const capa = sonidosAmb[k];
    capa.activo = !!elegidos[k];
    capa.salida.gain.setTargetAtTime(capa.activo ? 1 : 0, t, 0.35);
    if (!capa.activo && capa.timer) clearTimeout(capa.timer);
  });
  if (sonidosAmb.pajaros && sonidosAmb.pajaros.activo) programarPajaros();
  if (sonidosAmb.fuego && sonidosAmb.fuego.activo) programarFuego();
}

function animarSonidoFase(f) {
  if (!audioCtx || !respiraGain) return;
  const esExhalar = /exhal|zumb|pausa/i.test(f.etiqueta);
  const t = audioCtx.currentTime;
  respiraGain.gain.cancelScheduledValues(t);
  respiraGain.gain.setTargetAtTime(esExhalar ? 0.42 : 1.0, t, Math.max(0.4, f.seg / 3.2));
}

function sonarCampana(clave) {
  if (!audioCtx) crearAudio();
  if (!audioCtx || !chimeGain) return;
  if (audioCtx.state === "suspended") audioCtx.resume();
  const mapa = { inhala: 392, un_poco_mas: 440, sostene: 523.25, exhala: 293.66, cambia: 440, normal: 349.23, fin: 261.63, muestra: 392 };
  const base = mapa[clave] || 349.23;
  const t = audioCtx.currentTime;
  const dur = clave === "fin" ? 2.4 : clave === "exhala" ? 1.6 : 1.1;
  [[base, 0.07], [base * 2, 0.02]].forEach(function (def) {
    const osc = audioCtx.createOscillator();
    osc.type = "sine";
    osc.frequency.value = def[0];
    const g = audioCtx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(def[1], t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(chimeGain);
    osc.start(t);
    osc.stop(t + dur + 0.1);
  });
}

/* ---- Guiones y frases ---- */
function cargarGuiones() {
  return fetch(GUIONES_URL)
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (d) { GUIONES = d; })
    .catch(function () { GUIONES = null; });
}

function modoActual() { return ($("select-guia") && $("select-guia").value) || "esencial_conteo"; }
function esGuiado() { return modoActual() === "guiado"; }
function esTonos() { return modoActual() === "tonos"; }
function esEsencial() { return modoActual() === "esencial" || modoActual() === "esencial_conteo"; }
function vozActiva() { return !esTonos(); }
function frasesActivas() { return esGuiado(); }
function nombreVoz() { return $("select-voz").value === "tomas" ? "Felipe" : "Micaela"; }
function volumenVoz() { return (parseFloat($("vol-voz").value) || 0) / 100; }
function volumenTonos() { return (parseFloat($("vol-tonos").value) || 75) / 100; }

const VOLUMENES = { voz: "vol-voz", ambiente: "vol-ambiente", tonos: "vol-tonos" };
function pintarVolumen(clave, valor) {
  const n = Math.max(0, Math.min(100, Math.round(parseFloat(valor) || 0)));
  [$(VOLUMENES[clave]), $("vol-" + clave + "-sesion")].forEach(function (el) {
    if (el) el.value = n;
  });
  const salida = document.querySelector('output[for="vol-' + clave + '-sesion"]');
  if (salida) salida.textContent = n;
  if (!audioCtx) return;
  const t = audioCtx.currentTime;
  if (clave === "voz" && vozBus) vozBus.gain.setTargetAtTime(n / 100, t, 0.05);
  if (clave === "ambiente" && ambienteGain) ambienteGain.gain.setTargetAtTime((n / 100) * 0.3, t, 0.1);
  if (clave === "tonos" && chimeGain) chimeGain.gain.setTargetAtTime((n / 100) * 0.63, t, 0.05);
}
function aplicarVolumen(clave, valor) {
  pintarVolumen(clave, valor);
  guardarPreferencias();
}
function sincronizarVolumenes() {
  Object.keys(VOLUMENES).forEach(function (k) {
    pintarVolumen(k, $(VOLUMENES[k]).value);
  });
}
function panelVolumenAbierto(abierto) {
  const panel = $("panel-volumen");
  if (!panel) return;
  panel.classList.toggle("abierto", abierto);
  $("btn-volumen").setAttribute("aria-expanded", abierto ? "true" : "false");
  $("panel-volumen-cuerpo").setAttribute("aria-hidden", abierto ? "false" : "true");
}
function rutaHablada() { return ($("select-ruta-hablada") && $("select-ruta-hablada").value) || "inicio"; }
function direccionConteo() { return ($("select-conteo-direccion") && $("select-conteo-direccion").value) || "regresivo"; }
function cadenciaConteo() { return ($("select-conteo-cadencia") && $("select-conteo-cadencia").value) || "espaciado"; }
function checkinsActivos() { return esGuiado() && $("select-checkins") && $("select-checkins").value === "on"; }
function avisosActivos() { return esGuiado() && $("select-checkins") && $("select-checkins").value !== "off"; }
function rutaExhalaActual() {
  return rutaExhalaDe(estado.practica, estado.varianteIdx);
}

function rutaResuelta(f) {
  const r = f.ruta || rutaExhalaActual();
  if (r === "configurable") return $("check-nariz").checked ? "nariz" : "boca";
  return r;
}

function claveGuion(practica, varianteIdx) {
  const v = practica.variantes && practica.variantes[varianteIdx];
  if (v && GUIONES.practicas[practica.id + "-" + v.id]) return practica.id + "-" + v.id;
  return practica.id;
}

function guionActual() {
  if (!GUIONES) return null;
  const voz = $("select-voz").value;
  const clave = claveGuion(estado.practica, estado.varianteIdx);
  const porVoz = GUIONES.practicas[clave];
  const sc = porVoz && porVoz[voz];
  return sc ? { clave: clave, voz: voz, sc: sc } : null;
}

function urlClip(voz, carpeta, archivo) { return AUDIO_DIR + voz + "/" + carpeta + "/" + archivo + "?v=22"; }
function clavePalabra(f, cue) {
  if (cue === "otra" || cue === "tapa" || cue === "recupera" || cue === "cambia") return cue;
  if (cue.indexOf("hito_") === 0) return cue;
  const ruta = rutaResuelta(f);
  const nombrar = rutaHablada() === "siempre" || (rutaHablada() === "inicio" && estado.ciclos === 0);
  if (cue === "inhala" || cue === "d_inhala") {
    if (!nombrar) return "inhala";
    return ruta === "boca" ? "inhala_boca" : "inhala_nariz";
  }
  if (cue === "exhala" || cue === "d_exhala") {
    if (ruta === "zumba" || rutaExhalaActual() === "zumba") return "zumba";
    if (!nombrar) return "exhala";
    return ruta === "nariz" ? "exhala_nariz" : "exhala_boca";
  }
  return cue;
}

function poolPalabras(palabras, clave) {
  const v = palabras[clave];
  return Array.isArray(v) ? v : (v ? [v] : []);
}

function palabrasDeAccion(g, f, cue) {
  const palabras = (GUIONES.comun[g.voz] || {}).palabras || {};
  if (cue === "sostene") {
    const lista = [];
    ["sostene", "contene"].forEach(function (k) {
      poolPalabras(palabras, k).forEach(function (_, i) { lista.push({ clave: k, idx: i }); });
    });
    return lista;
  }
  const clave = clavePalabra(f, cue);
  return poolPalabras(palabras, clave).map(function (_, i) { return { clave: clave, idx: i }; });
}

function elegirPalabraDeAccion(g, f, cue) {
  const lista = palabrasDeAccion(g, f, cue);
  if (!lista.length) return null;
  return lista[elegirPalabra("accion_" + cue, lista.length)];
}
function elegirPalabra(clave, n) {
  let i = Math.floor(Math.random() * n);
  if (n > 1 && i === estado.ultimaPalabra[clave]) i = (i + 1) % n;
  estado.ultimaPalabra[clave] = i;
  return i;
}

function poolDe(g, cue) {
  if (g.sc.fases && g.sc.fases[cue]) return { carpeta: g.clave, pool: g.sc.fases[cue] };
  const c = GUIONES.comun[g.voz];
  if (c && c.fases && c.fases[cue]) return { carpeta: "comun", pool: c.fases[cue] };
  return null;
}

/* ---- Precarga: baja los clips de la técnica elegida para que suenen sin demora ---- */
function urlsDeGuion(g) {
  const urls = [];
  const add = function (carpeta, archivo) { urls.push(urlClip(g.voz, carpeta, archivo)); };
  const addPool = function (carpeta, cue, p) {
    [["c", "completo"], ["b", "breve"]].forEach(function (par) {
      (p[par[1]] || []).forEach(function (_, i) { add(carpeta, "f_" + cue + "_" + par[0] + (i + 1) + ".mp3"); });
    });
  };
  add(g.clave, "intro.mp3");
  add(g.clave, "intro_breve.mp3");
  add("comun", "empezamos.mp3");
  ["ultimos", "cierre", "guia_inicial", "resultado"].forEach(function (k) { if (g.sc[k]) add(g.clave, k + ".mp3"); });
  add("comun", "ultimos.mp3");
  add("comun", "cierre.mp3");
  for (let n = 1; n <= 10; n++) add("comun", "n_" + n + ".mp3");
  (g.sc.checkins || []).forEach(function (_, i) { add(g.clave, "ci" + (i + 1) + ".mp3"); });
  Object.keys(g.sc.fases || {}).forEach(function (cue) { addPool(g.clave, cue, g.sc.fases[cue]); });
  const comun = GUIONES.comun[g.voz];
  Object.keys(comun.palabras || {}).forEach(function (k) {
    const valor = comun.palabras[k];
    const arr = Array.isArray(valor) ? valor : [valor];
    arr.forEach(function (_, i) { add("comun", "w_" + k + "_" + (i + 1) + ".mp3"); });
  });
  const usados = {};
  fasesDe(estado.practica, estado.varianteIdx).forEach(function (f) {
    const cue = f.cue;
    if (cue && !usados[cue] && !(g.sc.fases && g.sc.fases[cue]) && comun.fases[cue]) {
      usados[cue] = true;
      addPool("comun", cue, comun.fases[cue]);
    }
  });
  return urls;
}

function esCorto(url) { return /\/w_[a-z0-9_]+_\d+\.mp3|\/n_\d+\.mp3/i.test(url); }

function precargarBuffer(url) {
  if (!audioCtx || buffersVoz[url] || cargandoBuffer[url]) return cargandoBuffer[url] || null;
  cargandoBuffer[url] = fetch(url)
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
    .then(function (b) { return audioCtx.decodeAudioData(b); })
    .then(function (buf) { buffersVoz[url] = buf; return buf; })
    .catch(function () { return null; });
  return cargandoBuffer[url];
}

function precargarVoz() {
  if (!vozActiva()) return;
  const g = guionActual();
  if (!g) return;
  crearAudio();
  urlsDeGuion(g).forEach(function (u) {
    if (esCorto(u) && audioCtx) { precargarBuffer(u); return; }
    if (clipsPrecargados[u]) return;
    clipsPrecargados[u] = "cargando";
    fetch(u)
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.blob(); })
      .then(function (b) { clipsPrecargados[u] = URL.createObjectURL(b); })
      .catch(function () { clipsPrecargados[u] = "error"; });
  });
}

/* ---- Reproducción híbrida: buffers para acciones/números, <audio> para frases largas ---- */
function hablar(url, opts) {
  opts = opts || {};
  if (!vozActiva()) return false;
  const prio = opts.prio || 1;
  if (vozMeta && !vozMeta.fin && vozMeta.prio > prio) return false;
  crearAudio();
  if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
  detenerVozActual();

  const token = ++vozToken;
  let terminado = false;
  vozMeta = { prio: prio, fin: false, token: token };
  function cerrar(fallo) {
    if (terminado || token !== vozToken) return;
    terminado = true;
    if (vozMeta && vozMeta.token === token) vozMeta = null;
    if (opts.texto && !opts.mantener) ocultarCoach(1800);
    if (fallo && opts.onfail) opts.onfail();
    if (opts.onend) opts.onend(fallo);
  }
  if (opts.texto) mostrarCoach(opts.texto);

  const buf = esCorto(url) ? buffersVoz[url] : null;
  if (buf) {
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    src.connect(vozBus);
    vozMeta.tipo = "buffer";
    vozMeta.source = src;
    src.onended = function () { cerrar(false); };
    try { src.start(); } catch (e) { cerrar(true); }
    return true;
  }

  if (!vozEl) { vozEl = new Audio(); vozEl.preload = "auto"; }
  const el = vozEl;
  if (audioCtx && !vozElSource) {
    try {
      vozElSource = audioCtx.createMediaElementSource(el);
      vozElSource.connect(vozBus);
      vozElEnBus = true;
    } catch (e) { vozElEnBus = false; }
  }
  vozMeta.tipo = "element";
  el.onended = function () { cerrar(false); };
  el.onerror = function () { cerrar(true); };
  const pre = clipsPrecargados[url];
  el.src = (typeof pre === "string" && pre.indexOf("blob:") === 0) ? pre : url;
  el.volume = vozElEnBus ? 1 : volumenVoz();
  const pr = el.play();
  if (pr && pr.catch) pr.catch(function (e) { if (e && e.name === "AbortError") return; cerrar(true); });
  return true;
}

function detenerVozActual() {
  if (!vozMeta) return;
  if (vozMeta.tipo === "buffer" && vozMeta.source) {
    try { vozMeta.source.onended = null; vozMeta.source.stop(); } catch (e) {}
  } else if (vozEl) {
    try { vozEl.pause(); } catch (e) {}
  }
  vozMeta = null;
}

function detenerVoz() {
  vozToken++;
  detenerVozActual();
  ocultarCoach(0);
}

function reanudarVoz() {
  if (vozMeta && vozMeta.tipo === "element" && vozEl && vozEl.paused && !vozEl.ended) {
    const pr = vozEl.play();
    if (pr && pr.catch) pr.catch(function () { if (estado.preludio) comenzarSesion(); });
  }
}

function mostrarCoach(texto) {
  clearTimeout(coachTimer);
  $("coach-quien").textContent = nombreVoz();
  $("coach-linea").textContent = texto;
  $("coach").classList.add("visible");
}

function ocultarCoach(demoraMs) {
  clearTimeout(coachTimer);
  coachTimer = setTimeout(function () {
    if (estado.preludio) return;           // durante el preludio queda visible (ahí vive "Saltar intro")
    $("coach").classList.remove("visible");
  }, demoraMs || 0);
}

/* ---- Cuánta voz hay: se va adelgazando a medida que avanza la sesión ---- */
function tipoLinea(pool, ciclo) {
  if (!esGuiado()) return null;
  if (!pool.breve || !pool.breve.length) return "completo";
  if (ciclo < 3) return "completo";
  if (ciclo < 8) return "breve";
  return ciclo % 3 === 0 ? "breve" : null;
}

function elegirIndice(cue, tipo, n) {
  if (n <= 1) return 0;
  const k = cue + tipo;
  let i = Math.floor(Math.random() * n);
  if (i === estado.ultimoIdx[k]) i = (i + 1) % n;
  estado.ultimoIdx[k] = i;
  return i;
}

/* ---- Check-ins y aviso final ---- */
function planificarCheckins(sc, totalSeg) {
  estado.checkinsTiempo = [];
  estado.checkinsCiclo = [];
  const auto = [];
  (sc.checkins || []).forEach(function (c, i) {
    if (typeof c === "object" && c.ciclo !== undefined) estado.checkinsCiclo.push({ ciclo: c.ciclo, idx: i, texto: c.texto, dicho: false });
    else auto.push({ idx: i, texto: typeof c === "string" ? c : c.texto });
  });
  const ini = 35, fin = totalSeg - 35;                         // ni al arrancar ni pegado al final
  if (auto.length && fin > ini) {
    const paso = Math.min(75, Math.max(40, (fin - ini) / auto.length));
    auto.forEach(function (c, k) {
      const t = ini + k * paso;
      if (t <= fin) estado.checkinsTiempo.push({ t: t, idx: c.idx, texto: c.texto, dicho: false });
    });
  }
}

function decirCheckin(g, c) {
  return hablar(urlClip(g.voz, g.clave, "ci" + (c.idx + 1) + ".mp3"), { prio: 2, texto: c.texto });
}

function decirUltimos(g) {
  const propio = !!g.sc.ultimos;
  const texto = propio ? g.sc.ultimos : GUIONES.comun[g.voz].ultimos;
  return hablar(urlClip(g.voz, propio ? g.clave : "comun", "ultimos.mp3"), { prio: 2, texto: texto });
}

function avisarUltimos(g) {
  estado.ultimosDicho = true;
  estado.checkinsTiempo.forEach(function (c) { c.dicho = true; });
  decirUltimos(g);
}

/* Al empezar una fase: ¿toca un check-in o el aviso final en lugar de la indicación? */
function decirPendientes(f, g) {
  if (estado.tipo === "crono") return false;
  if (!frasesActivas()) return false;
  if (avisosActivos() && estado.ultimosHabilitado && !estado.ultimosDicho && estado.totalMs / 1000 <= ULTIMOS_SEG && f.seg >= 2) {
    avisarUltimos(g);
    return true;
  }
  if (!checkinsActivos() || f.seg < 3) return false;
  if (estado.faseIdx === 0) {
    const r = estado.checkinsCiclo.filter(function (x) { return !x.dicho && x.ciclo === estado.ciclos; })[0];
    if (r) { r.dicho = true; decirCheckin(g, r); return true; }
  }
  const t = estado.transcurridoMs / 1000;
  const c = estado.checkinsTiempo.filter(function (x) { return !x.dicho && x.t <= t; })[0];
  if (c) {
    const enExhalacion = /exhal|zumb/i.test(f.etiqueta) && f.seg >= 4;
    const atrasado = t - c.t > 25;
    if (enExhalacion || atrasado) { c.dicho = true; decirCheckin(g, c); return true; }
  }
  return false;
}

/* Práctica libre: no hay fases; la voz va guiando el cuerpo por tiempo */
function hablarLibre() {
  if (!vozActiva() || vozOcupada()) return;
  const g = guionActual();
  if (!g || !frasesActivas()) return;
  if (avisosActivos() && estado.ultimosHabilitado && !estado.ultimosDicho && estado.totalMs / 1000 <= ULTIMOS_SEG) { avisarUltimos(g); return; }
  if (!checkinsActivos()) return;
  const t = estado.transcurridoMs / 1000;
  const c = estado.checkinsTiempo.filter(function (x) { return !x.dicho && x.t <= t; })[0];
  if (c) { c.dicho = true; decirCheckin(g, c); }
}

/* Indicación de cada fase (o campana si estás en "tonos suaves") */
function reproducirFase(f) {
  const campana = function () { if (f.audio) { crearAmbiente(); sonarCampana(f.audio); } };
  if (esTonos()) { campana(); return; }
  if (!vozActiva()) return;
  const g = guionActual();
  if (!g) return;
  if (decirPendientes(f, g)) return;
  const cue = f.cue;
  if (!cue) return;
  const r = poolDe(g, cue);
  const hito = cue.indexOf("hito_") === 0;
  const tipo = r ? (hito ? "completo" : tipoLinea(r.pool, estado.ciclos)) : null;
  const conFrases = frasesActivas() && r && tipo && f.seg >= 3 && (hito || estado.ciclos % 3 === 0);
  if (conFrases) {
    const lista = r.pool[tipo];
    if (lista && lista.length) {
      const i = elegirIndice(cue, tipo, lista.length);
      hablar(urlClip(g.voz, r.carpeta, "f_" + cue + "_" + (tipo === "breve" ? "b" : "c") + (i + 1) + ".mp3"), { prio: 1, onfail: campana });
      return;
    }
  }
  if (iniciarConteo(f, cue, g)) return;
  if (decirAccion(f, cue, g)) return;
  if (frasesActivas() && r && tipo && f.seg >= 3) {
    const lista = r.pool[tipo];
    if (!lista || !lista.length) return;
    const i = elegirIndice(cue, tipo, lista.length);
    hablar(urlClip(g.voz, r.carpeta, "f_" + cue + "_" + (tipo === "breve" ? "b" : "c") + (i + 1) + ".mp3"), { prio: 1, onfail: campana });
  }
}

/* ---- Conteo hablado, sincronizado con el reloj de pantalla ----
   La acción suena en t = 0. El primer número cae en t = 2 s y coincide con el
   valor que muestra el círculo. No se dice el total de la fase.
   Si el último número no termina con 300 ms de aire antes del cambio de fase, se omite. */
const CONTEO_ADELANTO_MS = 60;
const CONTEO_TOLERANCIA_MS = 500;
const CONTEO_MARGEN_FIN = 0.3;
const CONTEO_DUR_NUM = 0.55;

function conteoActivo() {
  if (esTonos() || modoActual() === "esencial") return false;
  if (direccionConteo() === "apagado") return false;
  if (!estado.corriente || estado.preludio) return false;
  if (estado.practica.id === "conteo") return false;
  return estado.tipo === "guiada" || estado.tipo === "alterna" || estado.tipo === "pasos";
}

function vozOcupada() {
  return !!(vozMeta && !vozMeta.fin);
}

function iniciarConteo(f, cue, g) {
  estado.conteo = null;
  if (!conteoActivo() || g.sc.sin_conteo || f.contar === false) return false;
  const palabra = elegirPalabraDeAccion(g, f, cue);
  if (!palabra) return false;
  const T = f.seg;
  const cad = cadenciaConteo();
  const dir = direccionConteo();
  const minSeg = cad === "espaciado" ? 4 : 3;
  if (T < minSeg) return false;
  const lead = cad === "cada_segundo" ? 1 : 2;
  const eventos = [{ t: 0, palabra: true }];
  if (dir === "regresivo") {
    if (cad === "ultimos_3") {
      for (let n = 3; n >= 1; n--) {
        const t = T - n;
        if (t + CONTEO_DUR_NUM + CONTEO_MARGEN_FIN > T) continue;
        eventos.push({ t: t, n: n });
      }
    } else {
      const primero = Math.ceil(T - lead);
      for (let n = primero; n >= 1; n--) {
        const t = lead + (primero - n);
        if (t + CONTEO_DUR_NUM + CONTEO_MARGEN_FIN > T) continue;
        eventos.push({ t: t, n: n });
      }
    }
  } else if (dir === "ascendente") {
    let n = Math.floor(lead) + 1;
    for (let t = lead; n <= Math.ceil(T); t++, n++) {
      if (t + CONTEO_DUR_NUM + CONTEO_MARGEN_FIN > T) break;
      eventos.push({ t: t, n: n });
    }
  }
  if (eventos.length < 2) return false;
  const pulso = cad === "pulso";
  if (pulso) crearAudio();
  estado.conteo = {
    cue: cue, clave: palabra.clave, palabraIdx: palabra.idx,
    voz: g.voz, T: T, eventos: eventos, i: 0, pulso: pulso
  };
  conteoTick();
  return true;
}

function decirEventoConteo(c, e) {
  if (c.pulso) { sonarCampana("normal"); return; }
  const num = function (n) { return urlClip(c.voz, "comun", "n_" + n + ".mp3"); };
  if (!e.palabra) { hablar(num(e.n), { prio: 1 }); return; }
  hablar(urlClip(c.voz, "comun", "w_" + c.clave + "_" + (c.palabraIdx + 1) + ".mp3"), { prio: 1 });
}

function decirAccion(f, cue, g) {
  const palabra = elegirPalabraDeAccion(g, f, cue);
  if (!palabra) return false;
  hablar(urlClip(g.voz, "comun", "w_" + palabra.clave + "_" + (palabra.idx + 1) + ".mp3"), { prio: 1 });
  return true;
}

function conteoTick() {
  const c = estado.conteo;
  if (!c) return;
  if (!conteoActivo()) { estado.conteo = null; return; }
  const transcurrido = c.T * 1000 - estado.faseRestanteMs;
  while (c.i < c.eventos.length) {
    const e = c.eventos[c.i];
    const objetivo = e.t * 1000;
    if (transcurrido < objetivo - CONTEO_ADELANTO_MS) return;
    if (transcurrido > objetivo + CONTEO_TOLERANCIA_MS) { c.i++; continue; }
    if (!c.pulso && vozOcupada()) return;
    c.i++;
    decirEventoConteo(c, e);
    return;
  }
}

function probarVoz() {
  crearAmbiente();
  if (esTonos()) { sonarCampana("muestra"); return; }
  hablar(urlClip($("select-voz").value, "comun", "muestra.mp3"), { prio: 2, texto: "Así suena tu voz guía." });
}

function iniciarAmbiente() {
  if (!$("check-ambiente").checked) return;
  crearAmbiente();
  if (!audioCtx || !ambienteGain) return;
  if (audioCtx.state === "suspended") audioCtx.resume();
  aplicarSonidosAmbiente();
  const vol = (parseFloat($("vol-ambiente").value) || 0) / 100;
  const t = audioCtx.currentTime;
  ambienteGain.gain.cancelScheduledValues(t);
  ambienteGain.gain.setTargetAtTime(vol * 0.3, t, 0.8);
}

function detenerAmbiente() {
  if (!audioCtx || !ambienteGain) return;
  const t = audioCtx.currentTime;
  ambienteGain.gain.cancelScheduledValues(t);
  ambienteGain.gain.setTargetAtTime(0, t, 0.4);
}

function atenuarAmbiente(activo) {
  if (!audioCtx || !ambienteGain) return;
  const vol = (parseFloat($("vol-ambiente").value) || 0) / 100;
  const t = audioCtx.currentTime;
  ambienteGain.gain.setTargetAtTime(activo ? vol * 0.12 : vol * 0.3, t, 0.25);
}

/* ============================ Biblioteca ============================ */
function fasesDe(practica, varianteIdx) {
  if (practica.variantes && practica.variantes[varianteIdx]) return practica.variantes[varianteIdx].fases;
  return practica.fases || [];
}
function ritmoDe(practica, varianteIdx) {
  if (practica.variantes && practica.variantes[varianteIdx]) return practica.variantes[varianteIdx].ritmo;
  return practica.ritmo;
}

function renderAtajos() {
  const cont = $("atajos-chips");
  cont.innerHTML = "";
  ATAJOS.forEach(function (a) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "chip";
    b.setAttribute("data-practicar", a.id);
    b.innerHTML = a.texto + ' <span class="chip-flecha" aria-hidden="true">→</span>';
    cont.appendChild(b);
  });
}

function renderTabs() {
  const cont = $("tabs");
  cont.innerHTML = "";
  const defs = [{ id: "todas", nombre: "Todas" }].concat(Object.keys(CATEGORIAS).map(function (k) { return { id: k, nombre: CATEGORIAS[k] }; }));
  defs.forEach(function (d) {
    const n = d.id === "todas" ? PRACTICAS.length : PRACTICAS.filter(function (x) { return x.categoria === d.id; }).length;
    const b = document.createElement("button");
    b.type = "button";
    b.className = "tab" + (estado.tab === d.id ? " activo" : "");
    b.setAttribute("role", "tab");
    b.setAttribute("aria-selected", estado.tab === d.id ? "true" : "false");
    b.setAttribute("data-tab", d.id);
    b.textContent = d.nombre + " (" + n + ")";
    cont.appendChild(b);
  });
}

function tarjetaHTML(practica) {
  const badge = practica.pausa
    ? '<span class="badge-pausa">Con pausa de aire · Nivel intermedio / Sin forzar</span>'
    : "";
  return '<article class="tarjeta-tecnica">' +
    '<div class="tarjeta-top"><span class="tag-cat">' + CATEGORIAS[practica.categoria] + '</span>' + badge + '</div>' +
    '<h3>' + practica.nombre + '</h3>' +
    '<p class="tarjeta-resumen">' + practica.resumen + '</p>' +
    '<p class="tarjeta-ritmo">' + (DURACION_TARJETA[practica.id] || "") + '</p>' +
    '<div class="tarjeta-acciones">' +
      '<button class="boton principal sm" type="button" data-practicar="' + practica.id + '">Practicar</button>' +
      '<button class="link-como" type="button" data-como="' + practica.id + '">Cómo se hace</button>' +
    '</div>' +
  '</article>';
}

function renderTarjetas() {
  const track = $("carrusel-track");
  const lista = estado.tab === "todas" ? PRACTICAS : PRACTICAS.filter(function (x) { return x.categoria === estado.tab; });
  track.innerHTML = lista.map(tarjetaHTML).join("");
  track.scrollLeft = 0;
  requestAnimationFrame(function () { actualizarCarrusel(); });
}

function paso() {
  const card = $("carrusel-track").querySelector(".tarjeta-tecnica");
  if (!card) return 300;
  return card.getBoundingClientRect().width + 18;
}

function metricasCarrusel() {
  const track = $("carrusel-track");
  const max = Math.max(0, track.scrollWidth - track.clientWidth);
  const pages = Math.min(6, Math.max(1, Math.ceil(track.scrollWidth / Math.max(1, track.clientWidth))));
  return { track: track, max: max, pages: pages };
}

function crearDots() {
  const m = metricasCarrusel();
  const cont = $("carrusel-dots");
  cont.innerHTML = "";
  if (m.pages <= 1) return;
  for (let i = 0; i < m.pages; i++) {
    const d = document.createElement("button");
    d.type = "button";
    d.className = "dot";
    d.setAttribute("aria-label", "Ir al grupo " + (i + 1));
    d.addEventListener("click", function () {
      m.track.scrollTo({ left: (m.max / (m.pages - 1)) * i, behavior: "smooth" });
    });
    cont.appendChild(d);
  }
}

function actualizarCarrusel() {
  const m = metricasCarrusel();
  $("carrusel-prev").disabled = m.track.scrollLeft <= 4;
  $("carrusel-next").disabled = m.track.scrollLeft >= m.max - 4;
  if ($("carrusel-dots").children.length !== (m.pages > 1 ? m.pages : 0)) crearDots();
  const activo = m.max ? Math.round((m.track.scrollLeft / m.max) * (m.pages - 1)) : 0;
  Array.from($("carrusel-dots").children).forEach(function (d, i) {
    d.classList.toggle("activo", i === activo);
  });
}

function moverCarrusel(dir) {
  $("carrusel-track").scrollBy({ left: dir * paso(), behavior: "smooth" });
}

function configurarCarrusel() {
  const track = $("carrusel-track");
  let down = false, movido = false, startX = 0, startLeft = 0;

  $("carrusel-prev").addEventListener("click", function () { moverCarrusel(-1); });
  $("carrusel-next").addEventListener("click", function () { moverCarrusel(1); });

  track.addEventListener("pointerdown", function (e) {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    down = true; movido = false; startX = e.clientX; startLeft = track.scrollLeft;
    track.classList.add("dragging");
  });
  window.addEventListener("pointermove", function (e) {
    if (!down) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 6) movido = true;
    if (movido) {
      track.scrollLeft = startLeft - dx;
      if (e.cancelable) e.preventDefault();
    }
  });
  function soltar() {
    if (!down) return;
    down = false;
    track.classList.remove("dragging");
    setTimeout(function () { movido = false; }, 250);
  }
  window.addEventListener("pointerup", soltar);
  window.addEventListener("pointercancel", soltar);
  track.addEventListener("click", function (e) {
    if (movido) { e.preventDefault(); e.stopPropagation(); movido = false; }
  }, true);

  track.addEventListener("wheel", function (e) {
    if (e.shiftKey) { e.preventDefault(); track.scrollLeft += e.deltaY; }
  }, { passive: false });

  track.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") { e.preventDefault(); moverCarrusel(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); moverCarrusel(-1); }
    if (e.key === "Home") { e.preventDefault(); track.scrollTo({ left: 0, behavior: "smooth" }); }
    if (e.key === "End") { e.preventDefault(); track.scrollTo({ left: track.scrollWidth, behavior: "smooth" }); }
  });

  let pendiente = false;
  track.addEventListener("scroll", function () {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(function () { pendiente = false; actualizarCarrusel(); });
  });

  if (window.ResizeObserver) {
    new ResizeObserver(function () { crearDots(); actualizarCarrusel(); }).observe(track);
  }
  window.addEventListener("resize", function () { crearDots(); actualizarCarrusel(); });
}

/* ============================ Selector de técnica ============================ */
function actualizarRutaUI() {
  const practica = estado.practica;
  const check = $("check-nariz");
  const hint = $("ruta-fija");
  if (!check || !hint) return;
  const ruta = rutaExhalaDe(practica, estado.varianteIdx);
  if (ruta === "configurable") {
    check.disabled = false;
    hint.textContent = "Elegí la salida: nariz o boca.";
  } else {
    check.disabled = true;
    check.checked = ruta === "nariz";
    hint.textContent = ruta === "zumba" ? "Salida fija: zumbido nasal."
      : ruta === "nariz" ? "Salida fija: nariz." : "Salida fija: boca.";
  }
}

function actualizarSelector() {
  const practica = estado.practica;
  $("tecnica-actual-nombre").textContent = practica.nombre;
  $("tecnica-actual-cat").textContent = CATEGORIAS[practica.categoria];

  const campoVar = $("campo-variante");
  const pillsVar = $("pills-variante");
  pillsVar.innerHTML = "";
  if (practica.variantes && practica.variantes.length > 1) {
    campoVar.classList.remove("hidden");
    practica.variantes.forEach(function (v, i) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "pill" + (i === estado.varianteIdx ? " activo" : "");
      b.textContent = v.nombre;
      b.addEventListener("click", function () {
        estado.varianteIdx = i;
        actualizarSelector();
      });
      pillsVar.appendChild(b);
    });
  } else {
    campoVar.classList.add("hidden");
    estado.varianteIdx = 0;
  }

  $("postura-linea").textContent = estado.postura === "acostado"
    ? "Acostado boca arriba, rodillas libres y mandíbula suelta."
    : "Columna erguida, hombros sueltos, labios cerrados y lengua suave en el paladar.";
  actualizarRutaUI();
}

function renderListaTecnica() {
  const cont = $("lista-tecnica");
  cont.innerHTML = "";
  Object.keys(CATEGORIAS).forEach(function (cat) {
    const grupo = document.createElement("div");
    grupo.className = "lista-grupo";
    const titulo = document.createElement("p");
    titulo.className = "lista-grupo-titulo";
    titulo.textContent = CATEGORIAS[cat];
    grupo.appendChild(titulo);
    PRACTICAS.filter(function (x) { return x.categoria === cat; }).forEach(function (practica) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "lista-item" + (practica.id === estado.practica.id ? " elegida" : "");
      b.setAttribute("role", "option");
      b.textContent = practica.nombre + (practica.pausa ? " · con pausa" : "");
      b.addEventListener("click", function () {
        seleccionarPractica(practica.id);
        cerrarListaTecnica();
      });
      grupo.appendChild(b);
    });
    cont.appendChild(grupo);
  });
}

function abrirListaTecnica() {
  renderListaTecnica();
  $("lista-tecnica").classList.remove("hidden");
  $("btn-tecnica").setAttribute("aria-expanded", "true");
}
function cerrarListaTecnica() {
  $("lista-tecnica").classList.add("hidden");
  $("btn-tecnica").setAttribute("aria-expanded", "false");
}

function seleccionarPractica(id) {
  const practica = practicaPorId(id);
  estado.practica = practica;
  estado.varianteIdx = 0;
  estado.duracionMin = practica.duracionDefault || 5;
  if (rutaExhalaDe(practica, 0) === "configurable") $("check-nariz").checked = practica.nasalPorDefecto !== false;
  actualizarSelector();
  actualizarPillsDuracion();
}

function actualizarPillsDuracion() {
  $("pills-duracion").querySelectorAll(".pill").forEach(function (b) {
    b.classList.toggle("activo", parseInt(b.dataset.min, 10) === estado.duracionMin);
  });
}

/* ============================ Modal ============================ */
let modalPracticaId = null;

function fondoInerte(activo) {
  ["main", "topbar"].forEach(function (id) {
    const el = $(id);
    if (el) el.inert = activo;
  });
  const footer = document.querySelector("footer");
  if (footer) footer.inert = activo;
}

function abrirModal(id) {
  const practica = practicaPorId(id);
  modalPracticaId = id;
  $("modal-tag").textContent = CATEGORIAS[practica.categoria] + (practica.pausa ? " · Con pausa de aire" : "");
  $("modal-titulo").textContent = practica.nombre;
  $("modal-resumen").textContent = practica.resumen + " Ritmo sugerido: " + practica.ritmo + ".";
  $("modal-pasos").innerHTML = practica.pasos.map(function (pasoTexto) { return "<li>" + pasoTexto + "</li>"; }).join("");
  $("modal-fundamento").textContent = practica.fundamento;
  $("modal-precauciones").textContent = practica.precauciones;
  const modal = $("modal-tecnica");
  modal.classList.remove("hidden");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  fondoInerte(true);
  $("modal-practicar").focus();
}
function cerrarModal() {
  $("modal-tecnica").classList.add("hidden");
  $("modal-tecnica").setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  if (!estado.corriente) fondoInerte(false);
}

/* ============================ Sesión ============================ */
function mostrarStage(cual) {
  ["circulo-wrap", "guia-nasal", "guia-pasos", "cronometro"].forEach(function (id) {
    $(id).classList.toggle("hidden", id !== cual);
  });
}

function iniciarSesion(opciones) {
  const practica = estado.practica;
  estado.tipo = practica.tipo;
  estado.corriente = true;
  estado.pausa = false;
  estado.faseIdx = 0;
  estado.ciclos = 0;
  estado.transcurridoMs = 0;
  estado.totalMs = (estado.duracionMin || practica.duracionDefault || 5) * 60000;
  estado.duracionMin = Math.max(1, Math.round(estado.totalMs / 60000));
  estado.cronoInicio = 0;
  estado.cronoCorriendo = false;
  estado.cronoFinalizado = false;
  estado.cronoValor = 0;
  estado.ultimoMinuto = 0;
  estado.preludio = false;
  estado.preludioEtapa = null;
  estado.ultimosDicho = false;
  estado.ultimosHabilitado = false;
  estado.checkinsTiempo = [];
  estado.checkinsCiclo = [];
  estado.ultimoIdx = {};
  estado.conteo = null;
  detenerVoz();
  crearAudio();                                     // desbloquea el audio en el click de inicio (iOS)
  if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
  if (!GUIONES) cargarGuiones();

  const fases = fasesDe(practica, estado.varianteIdx);
  estado.faseRestanteMs = fases.length ? fases[0].seg * 1000 : 0;

  $("sesion-tecnica").textContent = practica.nombre;
  $("sesion-categoria").textContent = CATEGORIAS[practica.categoria];
  $("sesion").classList.remove("hidden");
  $("sesion").setAttribute("aria-hidden", "false");
  $("resumen").classList.add("hidden");
  document.body.classList.add("en-sesion");
  document.body.classList.toggle("ojos-cerrados", $("check-ojos").checked);
  sincronizarVolumenes();
  panelVolumenAbierto(false);
  fondoInerte(true);
  $("btn-pausar").textContent = "Pausar";

  if (estado.tipo === "alterna") mostrarStage("guia-nasal");
  else if (estado.tipo === "pasos") mostrarStage("guia-pasos");
  else if (estado.tipo === "crono") mostrarStage("cronometro");
  else mostrarStage("circulo-wrap");

  $("contador-ciclos").textContent = "Ciclos: 0";
  $("tiempo-total").textContent = "Tiempo: 00:00";
  $("duracion-restante").textContent = estado.tipo === "crono" ? "Restante: —" : "Restante: " + fmtTiempo(estado.totalMs / 1000);
  $("progreso-barra").style.width = "0%";
  $("sesion-nota").textContent = estado.postura === "acostado"
    ? "Si sentís mareo o falta de aire, frená y respirá normal."
    : "Si sentís mareo o falta de aire, frená y respirá normal.";

  if (estado.tipo === "crono") {
    $("crono-tiempo").textContent = "0,0 s";
    $("crono-resultado").classList.add("hidden");
    $("btn-marcar").textContent = "Empezar";
  }

  $("circulo").classList.toggle("libre", estado.tipo === "libre");
  if (estado.tipo === "libre") {
    $("fase-texto").textContent = "Respirá";
    $("fase-segundos").textContent = "a tu ritmo";
    $("fase-detalle").textContent = "Observá el aire o recorré las sensaciones del cuerpo, sin corregir nada.";
    $("circulo").style.transitionDuration = "0s";
    $("circulo").style.transform = reduceMotion ? "none" : "scale(0.92)";
    void $("circulo").offsetWidth;
  } else if (estado.tipo !== "crono") {
    $("circulo").style.transitionDuration = "0s";
    $("circulo").style.transform = reduceMotion ? "none" : "scale(0.5)";
    void $("circulo").offsetWidth;
  }

  iniciarAmbiente();
  solicitarWakeLock();
  iniciarPreludio(!!(opciones && opciones.saltarIntro));      // el timer NO corre hasta el "Empezamos"
  clearInterval(estado.timer);
  estado.timer = setInterval(tick, 100);
  setTimeout(precargarVoz, 400);
}

/* ---- Preludio: intro hablada -> "Empezamos." -> recién ahí arranca la práctica y el timer ---- */
function textoPostura() {
  return estado.postura === "acostado"
    ? "Acomodate: espalda apoyada, hombros sueltos, boca cerrada."
    : "Acomodate: espalda larga, hombros sueltos, boca cerrada.";
}

function introTipo() { return ($("select-intro") && $("select-intro").value) || "directo"; }

function iniciarPreludio(saltarIntro) {
  estado.preludio = true;
  estado.preludioMs = 0;
  estado.preludioTotalMs = 0;
  const t = estado.tipo;
  if (t === "guiada" || t === "libre") { $("fase-texto").textContent = "Preparate"; $("fase-segundos").textContent = ""; }
  else if (t === "alterna") { $("manual-nasal").textContent = "Preparate: pulgar sobre la fosa derecha, anular sobre la izquierda."; $("fosa-segundos").textContent = ""; }
  else if (t === "pasos") { $("paso-ronda").textContent = "Preparate"; $("paso-texto").textContent = "En un momento empezamos."; $("paso-segundos").textContent = ""; }
  else if (t === "crono") { $("btn-marcar").disabled = true; $("btn-reiniciar-crono").disabled = true; }
  $("fase-detalle").textContent = "";
  $("btn-siguiente-paso").disabled = true;
  $("btn-saltar-intro").classList.remove("hidden");
  $("coach").classList.add("visible");

  const g = vozActiva() ? guionActual() : null;
  const tipoIntro = introTipo();
  if (g && !saltarIntro && tipoIntro !== "directo") {
    estado.preludioEtapa = "intro";
    const breve = tipoIntro === "breve";
    const texto = breve
      ? ((g.sc.intros && g.sc.intros.breve) || textoPostura())
      : ((g.sc.intros && g.sc.intros.completa) || g.sc.intro);
    const archivo = breve ? "intro_breve.mp3" : "intro.mp3";
    hablar(urlClip(g.voz, g.clave, archivo), {
      prio: 2, texto: texto, mantener: true,
      onfail: function () { if (estado.preludio) decirEmpezamos(); },
      onend: function () {
        if (estado.preludio && estado.preludioEtapa === "intro") { estado.preludioEtapa = "pausa"; estado.preludioMs = breve ? 600 : 900; }
      }
    });
  } else if (g) {
    estado.preludioEtapa = "pausa";
    estado.preludioMs = 300;
  } else {
    estado.preludioEtapa = "cuenta";
    estado.preludioMs = 4000;
    $("coach-quien").textContent = "";
    $("coach-linea").textContent = textoPostura();
  }
}

function tickPreludio() {
  estado.preludioTotalMs += 100;
  if (estado.preludioTotalMs > PRELUDIO_MAX_MS) { comenzarSesion(); return; }
  if (estado.preludioEtapa === "pausa") {
    estado.preludioMs -= 100;
    if (estado.preludioMs <= 0) decirEmpezamos();
  } else if (estado.preludioEtapa === "cuenta") {
    estado.preludioMs -= 100;
    if (estado.tipo === "guiada" || estado.tipo === "libre") $("fase-segundos").textContent = String(Math.max(1, Math.ceil(estado.preludioMs / 1000)));
    if (estado.preludioMs <= 0) comenzarSesion();
  }
}

function decirEmpezamos() {
  const g = guionActual();
  estado.preludioEtapa = "empezamos";
  if (!g) { comenzarSesion(); return; }
  hablar(urlClip(g.voz, "comun", "empezamos.mp3"), {
    prio: 2, texto: GUIONES.comun[g.voz].empezamos, mantener: true,
    onfail: function () { if (estado.preludio) comenzarSesion(); },
    onend: function () { if (estado.preludio) comenzarSesion(); }
  });
}

function saltarIntro() {
  if (!estado.preludio) return;
  detenerVoz();
  comenzarSesion();
}

/* Acá empieza de verdad: desde este momento corre el timer y suenan las indicaciones */
function comenzarSesion() {
  if (!estado.preludio) return;
  estado.preludio = false;
  estado.preludioEtapa = null;
  estado.transcurridoMs = 0;
  $("btn-saltar-intro").classList.add("hidden");
  $("btn-siguiente-paso").disabled = false;
  $("btn-marcar").disabled = false;
  $("btn-reiniciar-crono").disabled = false;
  if (vozMeta) detenerVoz();
  ocultarCoach(0);

  const g = vozActiva() ? guionActual() : null;
  const totalSeg = estado.totalMs / 1000;
  estado.ultimosHabilitado = !!g && avisosActivos() && estado.tipo !== "pasos" && estado.tipo !== "crono" && totalSeg >= 90;
  if (g && checkinsActivos()) planificarCheckins(g.sc, totalSeg);

  if (estado.tipo === "libre") {
    $("fase-texto").textContent = "Respirá";
    $("fase-segundos").textContent = "00:00";
    $("fase-detalle").textContent = "Observá el aire o recorré las sensaciones del cuerpo, sin corregir nada.";
  } else if (estado.tipo === "crono") {
    $("fase-detalle").textContent = "Exhalá suave, tocá Empezar y marcá cuando aparezca la primera gana de respirar.";
    if (g && g.sc.guia_inicial) hablar(urlClip(g.voz, g.clave, "guia_inicial.mp3"), { prio: 2, texto: g.sc.guia_inicial });
  } else {
    aplicarFase();
  }
}

function aplicarFase() {
  const fases = fasesDe(estado.practica, estado.varianteIdx);
  if (!fases.length) return;
  const f = fases[estado.faseIdx];
  estado.conteo = null;                                       // cada fase arma su propio conteo
  const circulo = $("circulo");
  if (estado.tipo === "guiada" || estado.tipo === "alterna") {
    if (estado.tipo === "guiada") {
      $("fase-texto").textContent = f.etiqueta;
      $("fase-segundos").textContent = fmtSeg(f.seg);
      if (reduceMotion) {
        circulo.style.transform = "none";
        circulo.style.opacity = /exhal|pausa/i.test(f.etiqueta) ? "0.55" : "1";
      } else {
        circulo.style.opacity = "1";
        circulo.style.transitionDuration = f.seg + "s";
        circulo.style.transform = "scale(" + f.escala + ")";
      }
    }
    if (estado.tipo === "alterna") actualizarGuiaNasal(f);
  } else if (estado.tipo === "pasos") {
    actualizarGuiaPasos(f);
  }

  $("fase-detalle").textContent = textoFase(f);
  animarSonidoFase(f);
  reproducirFase(f);
}

function textoFase(f) {
  let texto = f.texto || "";
  if (/^(Exhal|Zumb|Pausa)/i.test(f.etiqueta) && f.ruta !== "zumba") {
    const ruta = rutaResuelta(f);
    if (ruta === "nariz" || ruta === "boca") {
      texto = texto.replace(/por la boca/i, "por la " + ruta).replace(/por la nariz/i, "por la " + ruta);
    }
  }
  return texto;
}

function actualizarGuiaNasal(f) {
  const izq = document.querySelector(".fosa.izq");
  const der = document.querySelector(".fosa.der");
  izq.classList.remove("activa", "tapada");
  der.classList.remove("activa", "tapada");
  if (f.lado === "izq") { izq.classList.add("activa"); der.classList.add("tapada"); }
  else if (f.lado === "der") { der.classList.add("activa"); izq.classList.add("tapada"); }
  $("manual-nasal").textContent = f.texto + (f.lado ? " (tapá la otra fosa)" : "");
  $("fosa-segundos").textContent = fmtSeg(f.seg);
}

function actualizarGuiaPasos(f) {
  const ronda = Math.min(estado.ciclos + 1, 6);
  $("paso-ronda").textContent = "Ronda " + ronda + " de 6";
  $("paso-texto").textContent = f.texto;
  $("paso-segundos").textContent = fmtSeg(f.seg);
}

function siguientePasoManual() {
  if (estado.tipo !== "pasos" || estado.preludio) return;
  estado.faseRestanteMs = 0;
  avanzarFase();
}

function avanzarFase() {
  const fases = fasesDe(estado.practica, estado.varianteIdx);
  if (!fases.length) return;
  estado.faseIdx += 1;
  if (estado.faseIdx >= fases.length) {
    estado.faseIdx = 0;
    estado.ciclos += 1;
    $("contador-ciclos").textContent = "Ciclos: " + estado.ciclos;
    if (estado.tipo === "pasos" && estado.ciclos >= 6) { finalizarSesion(true); return; }
  }
  const f = fases[estado.faseIdx];
  estado.faseRestanteMs = f.seg * 1000;
  aplicarFase();
}

function tick() {
  if (!estado.corriente || estado.pausa) return;
  if (estado.preludio) { tickPreludio(); return; }              // la intro no cuenta para el tiempo de la práctica
  estado.transcurridoMs += 100;

  if (estado.tipo === "crono") {
    if (estado.cronoCorriendo) {
      estado.cronoValor = (Date.now() - estado.cronoInicio) / 1000;
      $("crono-tiempo").textContent = estado.cronoValor.toFixed(1).replace(".", ",") + " s";
      if (estado.cronoValor >= 60) detenerCrono(true);
    }
    $("tiempo-total").textContent = "Tiempo: " + fmtTiempo(estado.transcurridoMs / 1000);
    return;
  }

  estado.faseRestanteMs -= 100;
  estado.totalMs -= 100;
  $("tiempo-total").textContent = "Tiempo: " + fmtTiempo(estado.transcurridoMs / 1000);
  const restante = Math.max(0, estado.totalMs);
  $("duracion-restante").textContent = "Restante: " + fmtTiempo(restante / 1000);
  $("progreso-barra").style.width = Math.min(100, (estado.transcurridoMs / (estado.transcurridoMs + restante)) * 100) + "%";

  if (estado.tipo === "libre") {
    $("fase-segundos").textContent = fmtTiempo(estado.transcurridoMs / 1000);
    const min = Math.floor(estado.transcurridoMs / 60000);
    if (min > estado.ultimoMinuto) { estado.ultimoMinuto = min; if (!vozActiva()) sonarCampana("sostene"); }
    hablarLibre();
  } else {
    const f = fasesDe(estado.practica, estado.varianteIdx)[estado.faseIdx];
    if (f) {
      if (estado.tipo === "guiada") $("fase-segundos").textContent = Math.max(0, Math.ceil(estado.faseRestanteMs / 1000)) + " s";
      if (estado.tipo === "alterna") $("fosa-segundos").textContent = Math.max(0, Math.ceil(estado.faseRestanteMs / 1000)) + " s";
      if (estado.tipo === "pasos") $("paso-segundos").textContent = Math.max(0, Math.ceil(estado.faseRestanteMs / 1000)) + " s";
    }
    if (estado.faseRestanteMs <= 0) avanzarFase();
    else conteoTick();
  }

  if (estado.totalMs <= 0) finalizarSesion(true);
}

function finalizarSesion(completa) {
  if (!estado.corriente) return;
  estado.corriente = false;
  clearInterval(estado.timer);
  estado.timer = null;
  estado.preludio = false;
  $("btn-saltar-intro").classList.add("hidden");
  $("btn-siguiente-paso").disabled = false;
  $("btn-marcar").disabled = false;
  $("btn-reiniciar-crono").disabled = false;
  detenerVoz();
  detenerAmbiente();
  liberarWakeLock();
  let notaCierre = "Tomate un momento antes de seguir.";
  const gCierre = vozActiva() ? guionActual() : null;
  if (esGuiado() && gCierre && (completa || (estado.tipo === "crono" && estado.cronoFinalizado))) {
    const propio = !!gCierre.sc.cierre;
    notaCierre = propio ? gCierre.sc.cierre : GUIONES.comun[gCierre.voz].cierre;
    hablar(urlClip(gCierre.voz, propio ? gCierre.clave : "comun", "cierre.mp3"), { prio: 2 });
  } else if (completa) {
    sonarCampana("fin");
  }
  $("resumen-nota").textContent = notaCierre;

  const minutos = estado.transcurridoMs / 60000;
  let datos = minTexto(estado.transcurridoMs);
  if (estado.tipo === "crono") {
    datos = (estado.cronoValor ? estado.cronoValor.toFixed(1).replace(".", ",") + " s · " : "") + "medición guardada";
  } else if (estado.tipo !== "libre") {
    datos += " · " + estado.ciclos + (estado.ciclos === 1 ? " ciclo" : " ciclos");
  }
  $("resumen-eyebrow").textContent = completa ? "Sesión completa" : "Sesión detenida";
  $("resumen-datos").textContent = datos;
  $("resumen").classList.remove("hidden");
}

function pausarSesion() {
  if (!estado.corriente) return;
  estado.pausa = !estado.pausa;
  $("btn-pausar").textContent = estado.pausa ? "Reanudar" : "Pausar";
  if (estado.pausa) {
    if (vozMeta && vozMeta.prio === 2 && vozMeta.tipo === "element" && vozEl) {
      try { vozEl.pause(); } catch (e) {}
    } else {
      detenerVoz();
    }
    atenuarAmbiente(false);
    if (estado.tipo === "crono" && estado.cronoCorriendo) {
      estado.cronoValor = (Date.now() - estado.cronoInicio) / 1000;
      estado.cronoCorriendo = false;
    }
  } else {
    reanudarVoz();
    atenuarAmbiente(true);
    if (estado.tipo === "crono" && !estado.cronoFinalizado && estado.cronoValor > 0) {
      estado.cronoInicio = Date.now() - estado.cronoValor * 1000;
      estado.cronoCorriendo = true;
    }
  }
}

function cerrarSesion() {
  estado.corriente = false;
  estado.pausa = false;
  clearInterval(estado.timer);
  estado.timer = null;
  estado.preludio = false;
  $("btn-saltar-intro").classList.add("hidden");
  $("btn-siguiente-paso").disabled = false;
  $("btn-marcar").disabled = false;
  $("btn-reiniciar-crono").disabled = false;
  detenerVoz();
  detenerAmbiente();
  liberarWakeLock();
  $("sesion").classList.add("hidden");
  $("sesion").setAttribute("aria-hidden", "true");
  $("resumen").classList.add("hidden");
  panelVolumenAbierto(false);
  document.body.classList.remove("en-sesion", "ojos-cerrados", "revelar");
  fondoInerte(false);
  $("circulo").classList.remove("libre");
}

/* Cronómetro */
function iniciarCrono() {
  if (estado.cronoFinalizado) { reiniciarCrono(); }
  if (estado.cronoCorriendo) return;
  estado.cronoInicio = Date.now() - estado.cronoValor * 1000;
  estado.cronoCorriendo = true;
  $("btn-marcar").textContent = "Marcar";
  $("crono-resultado").classList.add("hidden");
}
function detenerCrono(guardar) {
  if (!estado.cronoCorriendo) return;
  estado.cronoCorriendo = false;
  estado.cronoValor = (Date.now() - estado.cronoInicio) / 1000;
  estado.cronoFinalizado = true;
  $("crono-tiempo").textContent = estado.cronoValor.toFixed(1).replace(".", ",") + " s";
  $("btn-marcar").textContent = "Otra vez";
  const resultado = $("crono-resultado");
  resultado.textContent = "Tu pausa de control: " + estado.cronoValor.toFixed(1).replace(".", ",") + " s. Es una referencia personal, no una competencia.";
  resultado.classList.remove("hidden");
  const gRes = vozActiva() ? guionActual() : null;
  if (gRes && gRes.sc.resultado) hablar(urlClip(gRes.voz, gRes.clave, "resultado.mp3"), { prio: 2, texto: gRes.sc.resultado });
  if (guardar) {
    try { localStorage.setItem("zefir:pausa", estado.cronoValor.toFixed(1)); } catch (e) {}
  }
}
function reiniciarCrono() {
  estado.cronoCorriendo = false;
  estado.cronoFinalizado = false;
  estado.cronoValor = 0;
  $("crono-tiempo").textContent = "0,0 s";
  $("btn-marcar").textContent = "Empezar";
  $("crono-resultado").classList.add("hidden");
}

/* Wake lock */
function solicitarWakeLock() {
  if (navigator.wakeLock && navigator.wakeLock.request) {
    navigator.wakeLock.request("screen").then(function (lock) {
      estado.wake = lock;
      lock.addEventListener("release", function () { estado.wake = null; });
    }).catch(function () {});
  }
}
function liberarWakeLock() {
  if (estado.wake) { try { estado.wake.release(); } catch (e) {} estado.wake = null; }
}

/* ============================ Preferencias ============================ */
function guardarPreferencias() {
  try {
    localStorage.setItem("zefir:prefs", JSON.stringify({
      voz: $("select-voz").value,
      modo: $("select-guia").value,
      intro: $("select-intro").value,
      conteoDireccion: $("select-conteo-direccion").value,
      conteoCadencia: $("select-conteo-cadencia").value,
      checkins: $("select-checkins").value,
      rutaHablada: $("select-ruta-hablada").value,
      sonidos: sonidosElegidos(),
      volVoz: $("vol-voz").value,
      volAmb: $("vol-ambiente").value,
      volTonos: $("vol-tonos").value,
      ambiente: $("check-ambiente").checked,
      ojos: $("check-ojos").checked
    }));
  } catch (e) {}
}
function cargarPreferencias() {
  let p = null;
  try { p = JSON.parse(localStorage.getItem("zefir:prefs") || "null"); } catch (e) {}
  if (!p) return;
  if (p.voz) $("select-voz").value = p.voz;
  if (p.modo) $("select-guia").value = p.modo;
  else if (p.guia) {
    const mapa = { minima: "esencial", equilibrada: "guiado", acompanada: "guiado" };
    if (mapa[p.guia]) $("select-guia").value = mapa[p.guia];
  }
  if (!p.modo && p.tonos === true) $("select-guia").value = "tonos";
  if (p.intro) $("select-intro").value = p.intro;
  else $("select-intro").value = $("select-guia").value === "guiado" ? "breve" : "directo";
  if (p.conteoDireccion) $("select-conteo-direccion").value = p.conteoDireccion;
  else if (p.contar === false) $("select-conteo-direccion").value = "apagado";
  if (p.conteoCadencia) $("select-conteo-cadencia").value = p.conteoCadencia;
  if (typeof p.checkins === "string") $("select-checkins").value = p.checkins;
  else if (p.frases === true) $("select-checkins").value = "on";
  if (p.rutaHablada) $("select-ruta-hablada").value = p.rutaHablada;
  if (Array.isArray(p.sonidos)) marcarSonidos(p.sonidos);
  else if (p.ambientePreset) {
    const mapa = { lluvia: ["lluvia"], viento: ["viento"], drone: ["drone"], silencio: [] };
    if (mapa[p.ambientePreset]) marcarSonidos(mapa[p.ambientePreset]);
  }
  if (p.volVoz) $("vol-voz").value = p.volVoz;
  if (p.volAmb) $("vol-ambiente").value = p.volAmb;
  if (p.volTonos) $("vol-tonos").value = p.volTonos;
  if (typeof p.ambiente === "boolean") $("check-ambiente").checked = p.ambiente;
  if (typeof p.ojos === "boolean") $("check-ojos").checked = p.ojos;
}

/* ============================ Init ============================ */
function init() {
  cargarPreferencias();
  sincronizarVolumenes();
  renderAtajos();
  renderTabs();
  renderTarjetas();
  configurarCarrusel();
  renderListaTecnica();

  const pillsDur = $("pills-duracion");
  [1, 3, 5, 10].forEach(function (min) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "pill";
    b.dataset.min = min;
    b.textContent = min + " min";
    b.addEventListener("click", function () {
      estado.duracionMin = min;
      actualizarPillsDuracion();
    });
    pillsDur.appendChild(b);
  });

  const pillsPost = $("pills-postura");
  [["sentado", "Sentado"], ["acostado", "Acostado"]].forEach(function (par) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "pill" + (estado.postura === par[0] ? " activo" : "");
    b.dataset.postura = par[0];
    b.textContent = par[1];
    b.addEventListener("click", function () {
      estado.postura = par[0];
      Array.from(pillsPost.children).forEach(function (x) { x.classList.toggle("activo", x === b); });
      actualizarSelector();
    });
    pillsPost.appendChild(b);
  });

  $("btn-tecnica").addEventListener("click", function () {
    if ($("lista-tecnica").classList.contains("hidden")) abrirListaTecnica(); else cerrarListaTecnica();
  });
  document.addEventListener("click", function (e) {
    if (!e.target.closest(".campo-tecnica")) cerrarListaTecnica();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { cerrarListaTecnica(); if (!$("modal-tecnica").classList.contains("hidden")) cerrarModal(); }
  });

  document.addEventListener("click", function (e) {
    const practicar = e.target.closest("[data-practicar]");
    if (practicar) {
      e.preventDefault();
      seleccionarPractica(practicar.dataset.practicar);
      iniciarSesion();
      return;
    }
    const como = e.target.closest("[data-como]");
    if (como) { e.preventDefault(); abrirModal(como.dataset.como); return; }
    if (e.target.closest("[data-cerrar-modal]")) cerrarModal();
    const tab = e.target.closest("[data-tab]");
    if (tab) {
      estado.tab = tab.dataset.tab;
      renderTabs();
      renderTarjetas();
    }
  });

  $("modal-practicar").addEventListener("click", function () {
    const id = modalPracticaId;
    cerrarModal();
    if (id) { seleccionarPractica(id); iniciarSesion(); }
  });

  $("btn-iniciar").addEventListener("click", function () { iniciarSesion(); });
  $("btn-pausar").addEventListener("click", pausarSesion);
  $("btn-detener").addEventListener("click", function () { finalizarSesion(false); });
  $("btn-siguiente-paso").addEventListener("click", siguientePasoManual);
  $("btn-marcar").addEventListener("click", function () {
    if (estado.cronoCorriendo) detenerCrono(true);
    else iniciarCrono();
  });
  $("btn-reiniciar-crono").addEventListener("click", reiniciarCrono);
  $("btn-repetir").addEventListener("click", function () { $("resumen").classList.add("hidden"); iniciarSesion({ saltarIntro: true }); });
  $("btn-saltar-intro").addEventListener("click", saltarIntro);
  $("btn-elegir-otra").addEventListener("click", function () {
    cerrarSesion();
    document.getElementById("biblioteca").scrollIntoView({ behavior: "smooth" });
  });
  $("btn-cerrar-sesion").addEventListener("click", cerrarSesion);

  $("btn-probar-voz").addEventListener("click", probarVoz);

  Object.keys(VOLUMENES).forEach(function (clave) {
    $("vol-" + clave + "-sesion").addEventListener("input", function () {
      aplicarVolumen(clave, this.value);
    });
  });
  $("btn-volumen").addEventListener("click", function () {
    panelVolumenAbierto(!$("panel-volumen").classList.contains("abierto"));
  });
  document.addEventListener("click", function (e) {
    if (!e.target.closest("#panel-volumen")) panelVolumenAbierto(false);
  });

  ["select-voz", "select-guia", "select-intro", "select-conteo-direccion",
    "select-conteo-cadencia", "select-checkins", "select-ruta-hablada",
    "vol-voz", "vol-ambiente", "vol-tonos", "check-ambiente", "check-nariz", "check-ojos"].forEach(function (id) {
    $(id).addEventListener("change", function () {
      if (id === "select-guia") {
        if ($("select-guia").value === "guiado" && $("select-intro").value === "directo") $("select-intro").value = "breve";
        if (($("select-guia").value === "esencial" || $("select-guia").value === "esencial_conteo") && $("select-intro").value === "breve") $("select-intro").value = "directo";
      }
      if (id === "vol-voz") aplicarVolumen("voz", $("vol-voz").value);
      if (id === "vol-ambiente") aplicarVolumen("ambiente", $("vol-ambiente").value);
      if (id === "vol-tonos") aplicarVolumen("tonos", $("vol-tonos").value);
      if (id === "check-ambiente") {
        if ($("check-ambiente").checked) iniciarAmbiente(); else detenerAmbiente();
      }
      guardarPreferencias();
      if (id === "check-ojos" && estado.corriente) document.body.classList.toggle("ojos-cerrados", $("check-ojos").checked);
      if (id === "check-nariz" && estado.corriente) {
        const f = fasesDe(estado.practica, estado.varianteIdx)[estado.faseIdx];
        if (f) $("fase-detalle").textContent = textoFase(f);
      }
    });
  });

  Array.prototype.forEach.call(document.querySelectorAll("input[data-sonido]"), function (input) {
    input.addEventListener("change", function () {
      aplicarSonidosAmbiente();
      guardarPreferencias();
    });
  });

  document.addEventListener("pointermove", revelarControles);
  document.addEventListener("touchstart", revelarControles, { passive: true });
  let revelarTimer = null;
  function revelarControles() {
    if (!document.body.classList.contains("ojos-cerrados")) return;
    document.body.classList.add("revelar");
    clearTimeout(revelarTimer);
    revelarTimer = setTimeout(function () { document.body.classList.remove("revelar"); }, 2600);
  }

  seleccionarPractica(estado.practica.id);
  cargarGuiones();
}

document.addEventListener("DOMContentLoaded", init);
