/* Contenido de las técnicas, los objetivos, el entrenador y la voz guiada. */

const TECNICAS = [
  {
    id: "lenta-guiada",
    nombre: "Respiración lenta guiada",
    paraQue: "Bajar el estrés y la ansiedad con el tiempo, practicando con regularidad.",
    ritmo: "Inhalá 5 segundos y exhalá 5 segundos (unos 6 respiraciones por minuto), o 4/6 si te resulta más cómodo.",
    duracion: "5 a 10 minutos al día, al menos 4 semanas.",
    pasos: [
      "Sentate con la espalda apoyada o acostate cómodo.",
      "Inhalá lento por la nariz contando hasta 5, sin subir el pecho.",
      "Exhalá lento por la boca (o la nariz) contando hasta 5.",
      "Mantené el ritmo parejo, sin cortar el aire ni retenerlo."
    ],
    precauciones: "Si sentís mareo, hormigueo o malestar, frená y respirá normal. No reemplaza un tratamiento médico.",
    apertura: "Ritmo parejo: cinco para adentro, cinco para afuera. Es el ritmo más estudiado en respiración lenta.",
    cierre: "Listo. Dejá la respiración libre… notá cómo estás ahora, sin juzgarlo. Abrí los ojos cuando quieras.",
    recordatorio: "Como una ola: sube, baja, sin frenar.",
    fases: [
      { texto: "Inhalá por la nariz", seg: 5, escala: 1, etiqueta: "Inhalá", fraseId: "lenta-inhalar" },
      { texto: "Exhalá por la boca", seg: 5, escala: 0.5, etiqueta: "Exhalá", fraseId: "lenta-exhalar" }
    ]
  },
  {
    id: "suspiro",
    nombre: "Suspiro de alivio",
    paraQue: "Un momento de mucha tensión, cuando necesitás una pausa corta. El suspiro cíclico es la técnica con mejor evidencia directa de esta guía para mejorar el ánimo en pocos minutos.",
    ritmo: "Dos inhalaciones cortas por la nariz y una exhalación larga por la boca.",
    duracion: "Unos 5 minutos, o 3 a 4 suspiros cuando lo necesites.",
    pasos: [
      "Inhalá lento por la nariz.",
      "Sin soltar todo el aire, inhalá de nuevo un poco más.",
      "Exhalá largo por la boca, aflojando los hombros.",
      "Repetí 3 o 4 veces, sin forzar."
    ],
    precauciones: "Sin retención forzada. Si hay mareo, frená.",
    apertura: "Es un suspiro a propósito: aire por la nariz, un sorbito más, y salida larga por la boca.",
    cierre: "Eso es todo. Lo podés repetir cuando lo necesites.",
    recordatorio: "Con cada suspiro, soltá un poquito más.",
    fases: [
      { texto: "Inhalá por la nariz", seg: 2, escala: 0.8, etiqueta: "Inhalá", fraseId: "suspiro-inhalar" },
      { texto: "Inhalá un poco más", seg: 1, escala: 0.9, etiqueta: "Un poco más", fraseId: "suspiro-mas" },
      { texto: "Exhalá largo por la boca", seg: 6, escala: 0.5, etiqueta: "Exhalá", fraseId: "suspiro-exhalar" }
    ]
  },
  {
    id: "para-dormir",
    nombre: "Respiración para dormir",
    paraQue: "Bajar la activación antes de dormir, cuando la cabeza no para. Exhalación larga, acostado, con la voz que se apaga al final.",
    ritmo: "Inhalá 4 segundos, exhalá 8 segundos (unos 5 respiraciones por minuto).",
    duracion: "5 a 10 minutos, acostado.",
    pasos: [
      "Acostate boca arriba, con las rodillas flexionadas.",
      "Aflojá la mandíbula, los hombros y las manos.",
      "Inhalá lento por la nariz.",
      "Exhalá más largo por la boca, como un suspiro suave."
    ],
    precauciones: "Sin retención. Si aparece mareo, respirá normal.",
    apertura: "Acostate cómodo. Aflojá la mandíbula… los hombros… las manos. No hay nada que lograr: solo dejar que el cuerpo baje.",
    cierre: "Quedate así. Respirá a tu ritmo.",
    recordatorio: "Si aparecen pensamientos, dejalos pasar y volvé a la exhalación.",
    fases: [
      { texto: "Inhalá por la nariz", seg: 4, escala: 1, etiqueta: "Inhalá", fraseId: "dormir-inhalar" },
      { texto: "Exhalá largo, como un suspiro", seg: 8, escala: 0.5, etiqueta: "Exhalá", fraseId: "dormir-exhalar" }
    ],
    dormir: true
  },
  {
    id: "foco",
    nombre: "Atención a la respiración",
    paraQue: "Volver al presente cuando estás disperso o con muchas cosas en la cabeza. Usá la respiración como ancla.",
    ritmo: "Inhalá 4 segundos, exhalá 4 segundos.",
    duracion: "2 a 3 minutos.",
    pasos: [
      "Sentate derecho, con los pies apoyados.",
      "Llevá la atención al aire que entra y sale.",
      "Inhalá contando 4 y exhalá contando 4.",
      "Si aparece un pensamiento, volvé al conteo sin retener el aire."
    ],
    precauciones: "Sin retención. Si te distrae el conteo, simplemente observá la respiración.",
    apertura: "Sentate derecho. Vamos a usar la respiración como ancla: un lugar al que volver.",
    cierre: "Antes de arrancar, elegí lo primero que vas a hacer.",
    recordatorio: "Se fue la cabeza a otro lado… es normal, es parte del ejercicio. Volvé al aire.",
    fases: [
      { texto: "Inhalá contando hasta 4", seg: 4, escala: 1, etiqueta: "Inhalá", fraseId: "foco-inhalar" },
      { texto: "Exhalá contando hasta 4", seg: 4, escala: 0.5, etiqueta: "Exhalá", fraseId: "foco-exhalar" }
    ]
  },
  {
    id: "diafragmatica",
    nombre: "Aprender respiración diafragmática",
    paraQue: "Ejercicio de aprendizaje, no de ritmo. Una mano en el pecho, otra en la panza, para sentir el diafragma y diferenciarlo de la respiración alta.",
    ritmo: "Sin ritmo fijo: respirá a tu aire, sintiendo el movimiento de la panza.",
    duracion: "5 minutos, acostado.",
    pasos: [
      "Acostate boca arriba con las rodillas flexionadas.",
      "Poné una mano en el pecho y otra en el abdomen.",
      "Inhalá por la nariz: tiene que subir el abdomen mientras el pecho casi no se mueve.",
      "Exhalá lento por la boca y sentí que baja el abdomen."
    ],
    precauciones: "Sin forzar. Si sentís mareo, frená y respirá normal.",
    apertura: "Acomodate como puedas. Una mano en el pecho, otra en la panza. No hay forma de hacerlo mal.",
    cierre: "Listo. Dejá la respiración libre… notá cómo estás ahora, sin juzgarlo. Abrí los ojos cuando quieras.",
    recordatorio: "Fijate si los hombros subieron… dejalos caer.",
    fases: [
      { texto: "Inhalá por la nariz", seg: 5, escala: 1, etiqueta: "Inhalá", fraseId: "dia-inhalar" },
      { texto: "Exhalá por la boca", seg: 6, escala: 0.5, etiqueta: "Exhalá", fraseId: "dia-exhalar" }
    ]
  },
  {
    id: "mapa",
    nombre: "Mapa de tu respiración",
    paraQue: "Conciencia de un minuto: qué se mueve más, el pecho o la panza. Reemplaza a la respiración alta/clavicular como ejercicio de reconocimiento, no como técnica para practicar.",
    ritmo: "Sin ritmo: respirá como lo hacés ahora, sin cambiar nada.",
    duracion: "Unos 60 segundos.",
    pasos: [
      "Sentate o acostate cómodo.",
      "Una mano en el pecho, otra en la panza.",
      "Respirá como lo hacés ahora, sin cambiar nada. ¿Cuál se mueve más?",
      "Cualquier respuesta está bien: es solo información."
    ],
    precauciones: "No hay forma de hacerlo mal. Es solo información.",
    apertura: "Una mano en el pecho, otra en la panza. Respirá como lo hacés ahora, sin cambiar nada. ¿Cuál se mueve más?",
    cierre: "Cualquier respuesta está bien: es solo información.",
    recordatorio: "Ahora probá llevar un poco más de movimiento a la panza… despacio.",
    fases: [
      { texto: "Observá tu respiración", seg: 30, escala: 1, etiqueta: "Observá", fraseId: "mapa-observar" }
    ]
  }
];

const OBJETIVOS = [
  {
    id: "calmar",
    etiqueta: "Calmarme ahora",
    idTecnica: "suspiro",
    porQue: "El suspiro cíclico (dos inhalaciones y una exhalación larga) es la técnica con mejor evidencia directa para mejorar el ánimo en pocos minutos.",
    dosis: "Unos 5 minutos, o 3 a 4 suspiros cuando lo necesites.",
    autoconfig: { voz: "completa al inicio", campana: "Sí", pantalla: "Normal" }
  },
  {
    id: "estres",
    etiqueta: "Bajar el estrés y la ansiedad",
    idTecnica: "lenta-guiada",
    porQue: "La respiración lenta a 5-6 por minuto tiene el respaldo más consistente para el estrés y la ansiedad con el tiempo.",
    dosis: "5 a 10 minutos al día, al menos 4 semanas.",
    autoconfig: { voz: "Decreciente", campana: "Sí", pantalla: "Normal" }
  },
  {
    id: "dormir",
    etiqueta: "Dormir",
    idTecnica: "para-dormir",
    porQue: "La exhalación larga, acostado y con la voz que se apaga, ayuda a bajar la activación antes de dormir.",
    dosis: "5 a 10 minutos, acostado.",
    autoconfig: { voz: "Mínima, se apaga", campana: "No", pantalla: "Oscura" }
  },
  {
    id: "foco",
    etiqueta: "Recuperar el foco",
    idTecnica: "foco",
    porQue: "Usar la respiración como ancla para volver al presente cuando la mente está dispersa.",
    dosis: "2 a 3 minutos.",
    autoconfig: { voz: "Mínima", campana: "Sí", pantalla: "Normal" }
  },
  {
    id: "presion",
    etiqueta: "Presión arterial (complemento)",
    idTecnica: "lenta-guiada",
    porQue: "La respiración lenta puede ayudar de forma modesta a algunas personas, como complemento y nunca como reemplazo del tratamiento. Consultá con tu médico antes de tocar la medicación.",
    dosis: "5 minutos o más, al menos 3 días por semana, durante 4 semanas.",
    autoconfig: { voz: "Completa al inicio", campana: "Sí", pantalla: "Normal" },
    avisoMedico: true
  },
  {
    id: "diafragmatica",
    etiqueta: "Aprender la respiración diafragmática",
    idTecnica: "diafragmatica",
    porQue: "Ejercicio de aprendizaje acostado: una mano en el pecho, otra en la panza, para sentir el diafragma.",
    dosis: "5 minutos, acostado.",
    autoconfig: { voz: "Con referencias físicas", campana: "Sí", pantalla: "Normal" }
  }
];

/* ---------- Frases habladas: clave -> variantes cortas/largas ----------
   Cada frase respeta el largo de la fase (~2 palabras por segundo).
   Nunca se prometen resultados; cada una señala una sensación física. */
const FRASES = {
  "lenta-inhalar": {
    corta: ["Inhalá por la nariz… suave…", "Cinco para adentro… sin apurar…"],
    larga: ["Inhalá por la nariz… cinco segundos… la panza sube…", "Aire por la nariz… parejo, sin cortes… cinco segundos…"]
  },
  "lenta-exhalar": {
    corta: ["Exhalá por la boca… soltá el aire…", "Cinco para afuera… con calma…"],
    larga: ["Exhalá por la boca… cinco segundos… soltá los hombros…", "Soltá el aire… parejo… sin apretar… cinco segundos…"]
  },
  "suspiro-inhalar": {
    corta: ["Inhalá por la nariz…", "Aire por la nariz… suave…"],
    larga: ["Inhalá por la nariz… suavemente…", "Tomá aire por la nariz… sin llenar de más…"]
  },
  "suspiro-mas": {
    corta: ["Un poco más…", "Un sorbito más…"],
    larga: ["Un poco más de aire…", "Un sorbito más… sin soltar el primero…"]
  },
  "suspiro-exhalar": {
    corta: ["Soltá largo por la boca… aflojá los hombros…", "Exhalá largo… soltalo todo…"],
    larga: ["Soltá largo por la boca… despacio… aflojá los hombros… ahhh…", "Exhalá bien largo… soltá todo el cuerpo… sin apretar…"]
  },
  "dormir-inhalar": {
    corta: ["Inhalá… despacio.", "Aire por la nariz… suave."],
    larga: ["Inhalá… muy despacio… suave…", "Aire por la nariz… lento… sin apurar…"]
  },
  "dormir-exhalar": {
    corta: ["Soltá… como un suspiro.", "Exhalá… largo…"],
    larga: ["Soltá el aire… como un suspiro largo… dejá caer los hombros…", "Exhalá… muy largo… aflojá todo… soltá el aire…"]
  },
  "foco-inhalar": {
    corta: ["Inhalá… cuatro tiempos.", "Aire por la nariz… cuatro…"],
    larga: ["Inhalá contando hasta cuatro… sin retener… suave…", "Aire por la nariz… parejo… cuatro tiempos…"]
  },
  "foco-exhalar": {
    corta: ["Exhalá… cuatro tiempos.", "Soltá el aire… cuatro…"],
    larga: ["Exhalá contando hasta cuatro… soltá… con calma…", "Soltá el aire… mismo ritmo… cuatro tiempos…"]
  },
  "dia-inhalar": {
    corta: ["Inhalá por la nariz… la panza sube.", "Inhalá suave… sin subir el pecho…"],
    larga: ["Inhalá por la nariz… sentí que sube la panza… el pecho casi no se mueve…", "Aire por la nariz… suave… la panza se expande… sin subir el pecho…"]
  },
  "dia-exhalar": {
    corta: ["Soltá el aire por la boca… la panza baja.", "Exhalá despacio… como empañando un vidrio…"],
    larga: ["Exhalá lento por la boca… la panza baja… largo y suave… sin apretar…", "Soltá el aire… como empañando un vidrio… hasta soltar todo… sin apretar…"]
  },
  "mapa-observar": {
    corta: ["Respirá como lo hacés ahora… sin cambiar nada.", "Observá qué se mueve más… el pecho o la panza…"],
    larga: ["Una mano en el pecho, otra en la panza. Respirá sin cambiar nada… ¿cuál se mueve más?", "Cualquier respuesta está bien: es solo información… observá tu respiración…"]
  }
};

const ALLOWED_TEXTS = Object.values(FRASES).flatMap(function (v) {
  return v.corta.concat(v.larga);
});

/* ---------- Voz guiada (/api/tts, solo frases permitidas) ---------- */

let vozAudio = null;
let turnoVoz = 0;
const cacheAudioVoz = new Map();

function vozHabilitada() {
  return window.ZEFIR_VOZ_SERVIDOR !== false;
}

const NOMBRES_VOZ = {
  "edge_elena": "Elena (Edge TTS)",
  "edge_tomas": "Tomás (Edge TTS)",
  "edge_elvira": "Elvira (Edge TTS)",
  "edge_alvaro": "Álvaro (Edge TTS)"
};

const VOZ_GUARDADA = "respiracion:voz";
const OBJETIVO_GUARDADO = "respiracion:objetivo";
const TECNICA_GUARDADA = "respiracion:tecnica";
let vozFijada = null;

function vozDelSelector() {
  const sel = document.getElementById("select-voz");
  const v = sel ? sel.value : "";
  return NOMBRES_VOZ[v] ? v : "edge_elena";
}

function vozElegida() {
  return vozFijada || vozDelSelector();
}

function fijarVozSesion() {
  vozFijada = vozDelSelector();
  return vozFijada;
}

function textoDeFrase(fraseId) {
  const entrada = FRASES[fraseId];
  if (!entrada) return "";
  const pool = typeof entrada === "string" ? [entrada] : entrada.corta;
  return pool[0];
}

function urlAudioVoz(texto, genero) {
  if (!vozHabilitada()) return Promise.reject(new Error("voz-off"));
  if (!texto) return Promise.reject(new Error("sin texto"));
  const clave = genero + "|" + texto;
  if (!cacheAudioVoz.has(clave)) {
    const ruta = "/api/tts?id=" + encodeURIComponent(texto) +
      "&text=" + encodeURIComponent(texto) +
      "&voice=" + encodeURIComponent(genero);
    const promesa = fetch(ruta).then(function (r) {
      if (!r.ok) throw new Error("tts " + r.status);
      return r.blob();
    }).then(function (b) { return URL.createObjectURL(b); })
      .catch(function (e) { cacheAudioVoz.delete(clave); throw e; });
    cacheAudioVoz.set(clave, promesa);
  }
  return cacheAudioVoz.get(clave);
}

function fraseDeFase(fase, ciclos) {
  const f = estado.tec.fases[fase];
  if (!f.fraseId) return "";
  const entrada = FRASES[f.fraseId];
  if (!entrada) return "";
  const esPrimera = fase === 0 && ciclos === 0 && estado.esPrimeraSesion;
  const pool = esPrimera && entrada.larga.length ? entrada.larga : (f.seg <= 4 ? entrada.corta : entrada.larga);
  const turno = typeof estado.ciclos === "number" ? estado.ciclos : 0;
  return pool[turno % pool.length];
}

function precargarFrase(fase, ciclos) {
  if (!vozHabilitada()) return;
  const f = estado.tec.fases[fase];
  if (!f || !f.fraseId) return;
  const texto = fraseDeFase(fase, ciclos);
  urlAudioVoz(texto, vozElegida()).catch(function () {});
}

function detenerVoz() {
  turnoVoz += 1;
  if (vozAudio) {
    vozAudio.onended = null;
    vozAudio.onerror = null;
    vozAudio.pause();
    vozAudio = null;
  }
}

function hablar(texto, forzar) {
  const check = document.getElementById("check-voz");
  if (!forzar && check && !check.checked) return;
  detenerVoz();
  if (!vozHabilitada()) {
    notaVoz("La voz guiada no está disponible en la versión publicada; seguimos con el círculo y el sonido ambiente.");
    return;
  }
  const miTurno = turnoVoz;
  let yaAviso = false;
  function notaVoz(texto) {
    const nota = document.getElementById("nota-voz");
    if (nota) nota.textContent = texto || "";
    const aviso = document.getElementById("fase-aviso");
    if (aviso) aviso.textContent = texto ? "Voz no disponible: seguimos con el círculo y el sonido." : "";
  }
  function avisarFallo() {
    if (yaAviso || miTurno !== turnoVoz) return;
    yaAviso = true;
    document.documentElement.dataset.motorVoz = "sin-servidor";
    notaVoz("No se pudo cargar la voz; la práctica sigue con el círculo y el sonido ambiente.");
  }
  if (!texto) { avisarFallo(); return; }
  const vozActual = vozElegida();
  urlAudioVoz(texto, vozActual).then(function (url) {
    if (miTurno !== turnoVoz) return;
    const a = new Audio(url);
    vozAudio = a;
    const vol = parseFloat(document.getElementById("vol-voz").value) / 100 || 0;
    a.volume = vol;
    a.onplay = function () {
      document.documentElement.dataset.motorVoz = "edge";
      notaVoz("");
      atenuarAmbiente(true);
    };
    a.onended = function () { atenuarAmbiente(false); };
    a.onerror = function () { atenuarAmbiente(false); avisarFallo(); };
    a.play().catch(avisarFallo);
  }).catch(avisarFallo);
}

/* ---------- Sonido ambiente ---------- */

let audioCtx = null;
let ambienteGain = null;
let respiraGain = null;
let chimeGain = null;

function crearAmbiente() {
  if (audioCtx) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  try {
    audioCtx = new AC();
  } catch (e) {
    audioCtx = null;
    return;
  }
  const master = audioCtx.createGain();
  master.gain.value = 0;
  master.connect(audioCtx.destination);
  ambienteGain = master;

  chimeGain = audioCtx.createGain();
  chimeGain.gain.value = 0.5;
  chimeGain.connect(audioCtx.destination);

  const modulador = audioCtx.createGain();
  modulador.gain.value = 0.82;
  modulador.connect(master);

  respiraGain = audioCtx.createGain();
  respiraGain.gain.value = 0.65;
  respiraGain.connect(modulador);

  const dur = 6;
  const buffer = audioCtx.createBuffer(1, Math.floor(audioCtx.sampleRate * dur), audioCtx.sampleRate);
  const datos = buffer.getChannelData(0);
  let ultimo = 0;
  for (let i = 0; i < datos.length; i++) {
    ultimo = (ultimo + 0.02 * (Math.random() * 2 - 1)) / 1.02;
    datos[i] = ultimo * 3.4;
  }
  const ruido = audioCtx.createBufferSource();
  ruido.buffer = buffer;
  ruido.loop = true;
  const filtro = audioCtx.createBiquadFilter();
  filtro.type = "lowpass";
  filtro.frequency.value = 360;
  const gRuido = audioCtx.createGain();
  gRuido.gain.value = 0.17;
  ruido.connect(filtro);
  filtro.connect(gRuido);
  gRuido.connect(respiraGain);
  ruido.start();

  const espuma = audioCtx.createBufferSource();
  const bufferBlanco = audioCtx.createBuffer(1, Math.floor(audioCtx.sampleRate * dur), audioCtx.sampleRate);
  const datosBlancos = bufferBlanco.getChannelData(0);
  for (let i = 0; i < datosBlancos.length; i++) datosBlancos[i] = Math.random() * 2 - 1;
  espuma.buffer = bufferBlanco;
  espuma.loop = true;
  const bp = audioCtx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 700;
  bp.Q.value = 0.6;
  const gEspuma = audioCtx.createGain();
  gEspuma.gain.value = 0.022;
  espuma.connect(bp);
  bp.connect(gEspuma);
  gEspuma.connect(respiraGain);
  espuma.start();

  [[130.81, "sine", 0.026, -5], [196, "sine", 0.016, 4], [329.63, "triangle", 0.007, 0]].forEach(function (def) {
    const osc = audioCtx.createOscillator();
    osc.type = def[1];
    osc.frequency.value = def[0];
    osc.detune.value = def[3];
    const g = audioCtx.createGain();
    g.gain.value = def[2];
    osc.connect(g);
    g.connect(respiraGain);
    osc.start();
  });

  const lfo = audioCtx.createOscillator();
  lfo.frequency.value = 0.06;
  const gLfo = audioCtx.createGain();
  gLfo.gain.value = 0.16;
  lfo.connect(gLfo);
  gLfo.connect(modulador.gain);
  lfo.start();
}

function animarRespiracionSonora(f) {
  if (!audioCtx || !respiraGain) return;
  const esExhalar = esExhalarFase(f);
  const t = audioCtx.currentTime;
  respiraGain.gain.cancelScheduledValues(t);
  respiraGain.gain.setTargetAtTime(esExhalar ? 0.42 : 1.0, t, Math.max(0.4, f.seg / 3.2));
}

function sonarCambio(esExhalar, esExtra) {
  if (!audioCtx || !chimeGain) return;
  const check = document.getElementById("check-ambiente");
  if (check && !check.checked) return;
  if (audioCtx.state === "suspended") audioCtx.resume();
  const base = esExtra ? 440 : esExhalar ? 293.66 : 392;
  const t = audioCtx.currentTime;
  [[base, 0.07, 1.8], [base * 2, 0.022, 0.9]].forEach(function (def) {
    const osc = audioCtx.createOscillator();
    osc.type = "sine";
    osc.frequency.value = def[0];
    const g = audioCtx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(def[1], t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + def[2]);
    osc.connect(g);
    g.connect(chimeGain);
    osc.start(t);
    osc.stop(t + def[2] + 0.1);
  });
}

function iniciarAmbiente() {
  const check = document.getElementById("check-ambiente");
  if (check && !check.checked) return;
  crearAmbiente();
  if (!audioCtx || !ambienteGain) return;
  if (audioCtx.state === "suspended") audioCtx.resume();
  const vol = parseFloat(document.getElementById("vol-ambiente").value) / 100 || 0;
  const t = audioCtx.currentTime;
  ambienteGain.gain.cancelScheduledValues(t);
  ambienteGain.gain.setTargetAtTime(vol * 0.5, t, 0.8);
}

function detenerAmbiente() {
  if (!audioCtx || !ambienteGain) return;
  const t = audioCtx.currentTime;
  ambienteGain.gain.cancelScheduledValues(t);
  ambienteGain.gain.setTargetAtTime(0, t, 0.4);
}

function atenuarAmbiente(activo) {
  if (!audioCtx || !ambienteGain) return;
  if (!activo && ambienteGain.gain.value < 0.02) return;
  const t = audioCtx.currentTime;
  const vol = parseFloat(document.getElementById("vol-ambiente").value) / 100 || 0;
  ambienteGain.gain.setTargetAtTime(activo ? vol * 0.2 : vol * 0.5, t, 0.25);
}

/* ---------- Entrenador ---------- */

const els = {
  circulo: document.getElementById("circulo"),
  faseTexto: document.getElementById("fase-texto"),
  faseSegundos: document.getElementById("fase-segundos"),
  contador: document.getElementById("contador-ciclos"),
  tiempo: document.getElementById("tiempo-total"),
  restante: document.getElementById("duracion-restante"),
  btnIniciar: document.getElementById("btn-iniciar"),
  btnDetener: document.getElementById("btn-detener"),
  btnPausar: document.getElementById("btn-pausar"),
  selTecnica: document.getElementById("select-tecnica")
};

const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const estado = {
  corriendo: false,
  pausa: false,
  preparando: false,
  terminado: false,
  tec: null,
  objetivo: null,
  fase: 0,
  ciclos: 0,
  cicloGuiaRestantes: 2,
  inicio: 0,
  duracionMs: 0,
  proxFaseEn: 0,
  faseRestanteMs: 0,
  timer: null,
  esPrimeraSesion: true,
  ratingAntes: null,
  ratingDespues: null,
  wakeLock: null
};

function tecnicaActual() {
  const id = els.selTecnica ? els.selTecnica.value : TECNICAS[0].id;
  return TECNICAS.filter(function (t) { return t.id === id; })[0] || TECNICAS[0];
}

function objetivoPorId(id) {
  return OBJETIVOS.filter(function (o) { return o.id === id; })[0] || OBJETIVOS[0];
}

function tecnicaPorId(id) {
  return TECNICAS.filter(function (t) { return t.id === id; })[0] || TECNICAS[0];
}

function fmtTiempo(segundos) {
  const m = Math.floor(segundos / 60);
  const s = segundos % 60;
  return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
}

function duracionMasCercana(minutos) {
  return [1, 3, 5, 10].reduce(function (mejor, opcion) {
    return Math.abs(opcion - minutos) < Math.abs(mejor - minutos) ? opcion : mejor;
  }) * 60000;
}

function mostrarPanel(id) {
  ["check-before", "setup-panel", "sesion", "check-after"].forEach(function (p) {
    const el = document.getElementById(p);
    if (el) el.classList.toggle("hidden", p !== id);
  });
  if (id === "sesion") {
    const nombre = estado.objetivo ? estado.objetivo.etiqueta : (estado.tec ? estado.tec.nombre : "");
    document.getElementById("sesion-objetivo").textContent = nombre;
  }
}

function esExhalarFase(f) {
  return /^(Exhal|Soltá)/.test(f.texto);
}

function aplicarFase() {
  if (!estado.tec || !estado.tec.fases.length) return;
  const f = estado.tec.fases[estado.fase];
  els.faseTexto.textContent = f.etiqueta || f.texto.split(" ")[0];
  els.faseSegundos.textContent = f.seg + " s";
  const esExhalar = esExhalarFase(f);
  els.circulo.classList.toggle("exhalar", esExhalar);
  els.circulo.style.transitionDuration = f.seg + "s";
  if (reduceMotion) {
    els.circulo.style.transform = "none";
    els.circulo.style.opacity = esExhalar ? "0.55" : "1";
  } else {
    els.circulo.style.opacity = "1";
    els.circulo.style.transform = "scale(" + f.escala + ")";
  }
  estado.proxFaseEn = Date.now() + f.seg * 1000;
  animarRespiracionSonora(f);
  sonarCambio(esExhalar, /un poco más/i.test(f.texto));

  /* Voz: guía completa los primeros N ciclos, luego campana y recordatorio cada 5 ciclos. */
  let hablarAhora = null;
  if (estado.ciclos < estado.cicloGuiaRestantes) {
    hablarAhora = fraseDeFase(estado.fase, estado.ciclos);
  } else if (estado.ciclos > 0 && estado.ciclos % 5 === 0 && estado.fase === 0) {
    hablarAhora = estado.tec.recordatorio;
  }
  if (hablarAhora) hablar(hablarAhora);
  precargarSiguiente();
}

function precargarSiguiente() {
  if (!estado.tec || !estado.tec.fases.length) return;
  let sig = estado.fase + 1;
  let ciclos = estado.ciclos;
  if (sig >= estado.tec.fases.length) { sig = 0; ciclos += 1; }
  precargarFrase(sig, ciclos);
}

function avanzarFase() {
  estado.fase += 1;
  if (estado.fase >= estado.tec.fases.length) {
    estado.fase = 0;
    estado.ciclos += 1;
    els.contador.textContent = "Ciclos: " + estado.ciclos;
    if (estado.ciclos === estado.cicloGuiaRestantes) {
      /* Se terminó la guía completa: avisar con un recordatorio corto. */
      hablar(estado.tec.recordatorio);
    }
  }
  aplicarFase();
}

function tick() {
  if (!estado.corriendo || estado.pausa) return;
  const ahora = Date.now();
  estado.faseRestanteMs = Math.max(0, estado.proxFaseEn - ahora);
  const restante = estado.faseRestanteMs / 1000;
  const seg = Math.ceil(restante);
  els.faseSegundos.textContent = seg + " s";
  els.tiempo.textContent = "Tiempo: " + fmtTiempo(Math.floor((ahora - estado.inicio) / 1000));

  if (estado.duracionMs > 0) {
    const transcurrido = ahora - estado.inicio;
    const restMs = Math.max(0, estado.duracionMs - transcurrido);
    els.restante.textContent = "Restante: " + fmtTiempo(Math.ceil(restMs / 1000));
    if (restMs <= 0) finalizarSesion();
  }

  if (ahora >= estado.proxFaseEn) avanzarFase();
}

function iniciarSesion() {
  if (estado.corriendo) return;
  estado.tec = tecnicaActual();
  if (!estado.tec || !estado.tec.fases.length) return;

  estado.corriendo = true;
  estado.pausa = false;
  estado.preparando = false;
  estado.terminado = false;
  estado.ratingDespues = null;
  limpiarRating("rating-after");
  estado.fase = 0;
  estado.ciclos = 0;
  estado.inicio = Date.now();
  try {
    estado.esPrimeraSesion = JSON.parse(localStorage.getItem("respiracion:sesiones") || "[]").length === 0;
  } catch (e) { estado.esPrimeraSesion = true; }
  estado.cicloGuiaRestantes = 2;

  const durSel = document.getElementById("select-duracion");
  estado.duracionMs = durSel ? parseInt(durSel.value, 10) : 300000;
  if (!estado.duracionMs || estado.duracionMs < 0) estado.duracionMs = 300000;
  estado.faseRestanteMs = 0;

  fijarVozSesion();
  try { localStorage.setItem(TECNICA_GUARDADA, estado.tec.id); } catch (e) {}
  try { localStorage.setItem(OBJETIVO_GUARDADO, estado.objetivo ? estado.objetivo.id : ""); } catch (e) {}

  els.contador.textContent = "Ciclos: 0";
  els.tiempo.textContent = "Tiempo: 00:00";
  els.restante.textContent = "Restante: " + fmtTiempo(estado.duracionMs / 1000);

  document.body.classList.add("en-sesion");
  if (document.getElementById("check-ojos").checked) document.body.classList.add("ojos-cerrados");

  mostrarPanel("sesion");
  iniciarAmbiente();
  aplicarFase();

  estado.timer = setInterval(tick, 100);
  solicitarWakeLock();
}

function solicitarWakeLock() {
  if (navigator.wakeLock && navigator.wakeLock.request) {
    navigator.wakeLock.request("screen").then(function (lock) {
      estado.wakeLock = lock;
    }).catch(function () {});
  }
}

function liberarWakeLock() {
  if (estado.wakeLock) { estado.wakeLock.release().catch(function () {}); estado.wakeLock = null; }
  document.body.classList.remove("en-sesion", "ojos-cerrados");
}

function togglePausa() {
  if (!estado.corriendo || estado.terminado) return;
  estado.pausa = !estado.pausa;
  if (estado.timer) clearInterval(estado.timer);
  estado.timer = null;
  if (estado.pausa) {
    estado.faseRestanteMs = Math.max(0, estado.proxFaseEn - Date.now());
    estado.pausaEn = Date.now();
    detenerVoz();
    detenerAmbiente();
    els.btnPausar.textContent = "Reanudar";
    document.body.classList.add("pausada");
  } else {
    if (estado.pausaEn) {
      estado.inicio += Date.now() - estado.pausaEn;
      estado.pausaEn = null;
    }
    estado.proxFaseEn = Date.now() + estado.faseRestanteMs;
    iniciarAmbiente();
    estado.timer = setInterval(tick, 100);
    els.btnPausar.textContent = "Pausar";
    document.body.classList.remove("pausada");
  }
}

function detener(silencioso) {
  if (estado.timer) clearInterval(estado.timer);
  estado.timer = null;
  estado.corriendo = false;
  estado.pausa = false;
  estado.preparando = false;
  estado.fase = 0;
  estado.ciclos = 0;
  detenerVoz();
  detenerAmbiente();
  liberarWakeLock();

  els.circulo.classList.remove("exhalar");
  els.circulo.style.transitionDuration = "0.3s";
  els.circulo.style.transform = "scale(0.6)";
  els.faseTexto.textContent = "Listo";
  els.faseSegundos.textContent = "";
  els.contador.textContent = "Ciclos: 0";
  els.tiempo.textContent = "Tiempo: 00:00";
  els.restante.textContent = "Restante: --:--";
  vozFijada = null;

  if (!silencioso) mostrarPanel("check-after");
}

function finalizarSesion() {
  estado.terminado = true;
  if (estado.timer) clearInterval(estado.timer);
  estado.timer = null;
  estado.corriendo = false;
  detenerVoz();
  detenerAmbiente();
  liberarWakeLock();

  const cierre = estado.tec.dormir ? "Quedate así. Respirá a tu ritmo." : estado.tec.cierre;
  hablar(cierre);

  els.faseTexto.textContent = "Listo";
  els.faseSegundos.textContent = "";
  els.circulo.classList.remove("exhalar");
  els.circulo.style.transitionDuration = "0.3s";
  els.circulo.style.transform = "scale(0.6)";
  els.contador.textContent = "Ciclos: 0";
  els.tiempo.textContent = "Tiempo: 00:00";
  els.restante.textContent = "Restante: 00:00";

  setTimeout(function () { mostrarPanel("check-after"); }, 2500);
}

/* ---------- Antes / Después (0-10, solo en el dispositivo) ---------- */

function limpiarRating(containerId) {
  const cont = document.getElementById(containerId);
  if (!cont) return;
  cont.querySelectorAll("button").forEach(function (b) {
    b.setAttribute("aria-checked", "false");
    b.classList.remove("activo");
  });
}

function crearRating(containerId, clave) {
  const cont = document.getElementById(containerId);
  if (!cont) return;
  cont.innerHTML = "";
  for (let i = 0; i <= 10; i++) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = i;
    btn.setAttribute("role", "radio");
    btn.setAttribute("aria-checked", "false");
    btn.dataset.val = i;
    btn.className = "rating-btn";
    btn.addEventListener("click", function () {
      limpiarRating(containerId);
      btn.setAttribute("aria-checked", "true");
      btn.classList.add("activo");
      estado[clave] = parseInt(btn.dataset.val, 10);
    });
    cont.appendChild(btn);
  }
}

function obtenerRating(clave) {
  return typeof estado[clave] === "number" ? estado[clave] : null;
}

/* ---------- Render de objetivos y técnicas ---------- */

function tarjetaObjetivoHTML(o) {
  const tecn = tecnicaPorId(o.idTecnica);
  return "" +
    '<li class="tarjeta objetivo-card" data-id="' + o.id + '">' +
    '<h3>' + o.etiqueta + '</h3>' +
    '<p><strong>Sugerido:</strong> ' + tecn.nombre + ' · ' + tecn.ritmo + '</p>' +
    '<p><strong>Por qué:</strong> ' + o.porQue + '</p>' +
    '<p><strong>Dosis:</strong> ' + o.dosis + '</p>' +
    (o.avisoMedico ? '<p class="aviso-medico">⚠ Como complemento, no reemplaza el tratamiento: consultá con tu médico antes de tocar la medicación.</p>' : '') +
    '<button class="boton principal elegir-objetivo" type="button">Elegir este objetivo</button>' +
    '</li>';
}

function renderObjetivos() {
  const cont = document.getElementById("objetivos-lista");
  if (!cont) return;
  cont.innerHTML = OBJETIVOS.map(tarjetaObjetivoHTML).join("");
  cont.querySelectorAll(".elegir-objetivo").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const card = btn.closest(".objetivo-card");
      const id = card.getAttribute("data-id");
      elegirObjetivo(id);
    });
  });
}

function aplicarDosisYPostura(obj) {
  const selDur = document.getElementById("select-duracion");
  const selPost = document.getElementById("select-postura");
  const rango = obj.dosis.match(/(\d+)\s*a\s*(\d+)\s*minutos/);
  const simple = obj.dosis.match(/(\d+)\s*minutos/);
  const minutos = rango ? (parseInt(rango[1], 10) + parseInt(rango[2], 10)) / 2 :
    (simple ? parseInt(simple[1], 10) : 5);
  if (selDur) selDur.value = String(duracionMasCercana(minutos));
  if (selPost) selPost.value = obj.id === "dormir" || obj.id === "diafragmatica" ? "acostado" : "sentado";
}

function marcarObjetivo(id) {
  const cont = document.getElementById("objetivos-lista");
  if (!cont) return;
  cont.querySelectorAll(".objetivo-card").forEach(function (card) {
    card.classList.toggle("seleccionado", card.dataset.id === id);
  });
}

function elegirObjetivo(id) {
  estado.objetivo = objetivoPorId(id);
  estado.tec = tecnicaPorId(estado.objetivo.idTecnica);
  const selTec = document.getElementById("select-tecnica");
  if (selTec) selTec.value = estado.tec.id;
  aplicarDosisYPostura(estado.objetivo);
  try { localStorage.setItem(OBJETIVO_GUARDADO, id); } catch (e) {}
  estado.ratingAntes = null;
  limpiarRating("rating-before");
  marcarObjetivo(id);
  mostrarPanel("check-before");
  document.getElementById("entrenador").scrollIntoView({ behavior: "smooth" });
}

function tarjetaHTML(t) {
  const pasos = t.pasos.map(function (p) { return "<li>" + p + "</li>"; }).join("");
  return "" +
    '<li class="tarjeta" data-id="' + t.id + '">' +
    '<h3>' + t.nombre + '</h3>' +
    '<p><strong>Para qué sirve:</strong> ' + t.paraQue + '</p>' +
    '<p><strong>Pasos:</strong></p>' +
    '<ol>' + pasos + '</ol>' +
    '<p><strong>Ritmo:</strong> ' + t.ritmo + '</p>' +
    '<p><strong>Duración:</strong> ' + t.duracion + '</p>' +
    '<p><strong>Precauciones:</strong> ' + t.precauciones + '</p>' +
    '<button class="boton principal practicar-tecnica" type="button">Practicar esta <span aria-hidden="true">→</span></button>' +
    '</li>';
}

function renderTecnicas() {
  const cont = document.getElementById("tecnicas-lista");
  if (!cont) return;
  cont.innerHTML = TECNICAS.map(tarjetaHTML).join("");
  cont.querySelectorAll(".practicar-tecnica").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const card = btn.closest(".tarjeta");
      const t = tecnicaPorId(card.dataset.id);
      estado.tec = t;
      estado.objetivo = null;
      estado.ratingAntes = null;
      limpiarRating("rating-before");
      marcarObjetivo(null);
      const selTec = document.getElementById("select-tecnica");
      if (selTec) selTec.value = t.id;
      const selPost = document.getElementById("select-postura");
      if (selPost && (t.id === "para-dormir" || t.id === "diafragmatica")) selPost.value = "acostado";
      if (t.id === "mapa") document.getElementById("select-duracion").value = "60000";
      mostrarPanel("setup-panel");
      document.getElementById("entrenador").scrollIntoView({ behavior: "smooth" });
    });
  });
}

function opcionHTML(valor, texto) {
  return '<option value="' + valor + '">' + texto + "</option>";
}

function renderSelects() {
  const selTecnica = document.getElementById("select-tecnica");
  const selDur = document.getElementById("select-duracion");
  const selPost = document.getElementById("select-postura");

  if (selTecnica) {
    selTecnica.innerHTML = TECNICAS.map(function (t) {
      return opcionHTML(t.id, t.nombre);
    }).join("");
  }

  if (selDur) {
    selDur.innerHTML =
      opcionHTML("60000", "1 minuto") +
      opcionHTML("180000", "3 minutos") +
      opcionHTML("300000", "5 minutos") +
      opcionHTML("600000", "10 minutos");
  }

  if (selPost) {
    selPost.innerHTML =
      opcionHTML("sentado", "Sentado") +
      opcionHTML("acostado", "Acostado");
  }

  /* Volumen sliders -> outputs */
  ["vol-voz", "vol-ambiente"].forEach(function (id) {
    const inp = document.getElementById(id);
    const out = document.getElementById("out-" + id.split("-")[1]);
    if (inp && out) {
      out.textContent = inp.value + "%";
      inp.addEventListener("input", function () { out.textContent = inp.value + "%"; });
    }
  });
}

/* ---------- Ayuda (mantenida por compatibilidad, vacía) ---------- */

/* ---------- Arranque ---------- */

function initEntrenador() {
  if (!els.btnIniciar || !els.btnDetener) return;

  crearRating("rating-before", "ratingAntes");
  crearRating("rating-after", "ratingDespues");

  const selVoz = document.getElementById("select-voz");
  if (selVoz) {
    let guardada = "";
    try { guardada = localStorage.getItem(VOZ_GUARDADA) || ""; } catch (e) {}
    if (NOMBRES_VOZ[guardada]) selVoz.value = guardada;
    selVoz.addEventListener("change", function () {
      try { localStorage.setItem(VOZ_GUARDADA, selVoz.value); } catch (e) {}
    });
  }

  const btnProbar = document.getElementById("btn-probar-voz");
  if (btnProbar) {
    btnProbar.addEventListener("click", function () {
      hablar("Hola… soy tu guía de respiración. Vamos a respirar juntos, con calma. Inhalá lento por la nariz… y exhalá despacio por la boca…", true);
    });
  }

  const checkAmbiente = document.getElementById("check-ambiente");
  if (checkAmbiente) {
    checkAmbiente.addEventListener("change", function () {
      if (!checkAmbiente.checked) {
        detenerAmbiente();
      } else if (estado.corriendo) {
        iniciarAmbiente();
      }
    });
  }

  const volVoz = document.getElementById("vol-voz");
  if (volVoz) {
    volVoz.addEventListener("input", function () {
      if (vozAudio) vozAudio.volume = parseInt(volVoz.value, 10) / 100;
    });
  }

  els.btnIniciar.addEventListener("click", function () {
    /* Validar antes: rating antes obligatorio? No, opcional. Empezar sesión. */
    iniciarSesion();
  });

  const btnDetenerSetup = document.getElementById("btn-detener-setup");
  if (btnDetenerSetup) {
    btnDetenerSetup.style.display = "none";
  }

  els.btnPausar.addEventListener("click", function () { togglePausa(); });

  els.btnDetener.addEventListener("click", function () { detener(false); });

  const btnCerrar = document.getElementById("btn-cerrar-sesion");
  if (btnCerrar) {
    btnCerrar.addEventListener("click", function () {
      /* Guardar seguimiento en el dispositivo. */
      var registro = {
        objetivo: estado.objetivo ? estado.objetivo.id : "",
        tecnica: estado.tec ? estado.tec.id : "",
        ratingAntes: estado.ratingAntes,
        ratingDespues: obtenerRating("ratingDespues"),
        fecha: new Date().toISOString()
      };
      try {
        var previos = JSON.parse(localStorage.getItem("respiracion:sesiones") || "[]");
        previos.push(registro);
        localStorage.setItem("respiracion:sesiones", JSON.stringify(previos));
      } catch (e) {}
      mostrarPanel("setup-panel");
      estado.ratingDespues = null;
      limpiarRating("rating-after");
    });
  }

  const btnEmpezar = document.getElementById("btn-empezar-sesion");
  if (btnEmpezar) {
    btnEmpezar.addEventListener("click", function () {
      estado.ratingAntes = obtenerRating("ratingAntes");
      mostrarPanel("setup-panel");
    });
  }

  const selTecnica = document.getElementById("select-tecnica");
  if (selTecnica) {
    selTecnica.addEventListener("change", function () {
      var habiaCorriendo = estado.corriendo;
      if (habiaCorriendo) detener(true);
      estado.tec = tecnicaActual();
      if (habiaCorriendo) iniciarSesion();
    });
  }

  renderSelects();

  /* Cargar objetivo y técnica guardados. */
  try {
    var guardado = localStorage.getItem(OBJETIVO_GUARDADO);
    if (guardado) {
      var obj = objetivoPorId(guardado);
      if (obj) {
        estado.objetivo = obj;
        estado.tec = tecnicaPorId(obj.idTecnica);
        var st = document.getElementById("select-tecnica");
        if (st) st.value = obj.idTecnica;
        aplicarDosisYPostura(obj);
      }
    } else {
      estado.tec = tecnicaPorId(localStorage.getItem(TECNICA_GUARDADA) || TECNICAS[0].id);
    }
  } catch (e) { estado.tec = TECNICAS[0]; }
  if (els.selTecnica && estado.tec) els.selTecnica.value = estado.tec.id;

  marcarObjetivo(estado.objetivo ? estado.objetivo.id : null);

  if (els.selTecnica && estado.tec && estado.tec.fases.length > 1) {
    precargarFrase(0, 0);
    precargarFrase(1, 0);
  }

  const notaInicial = document.getElementById("nota-voz");
  if (notaInicial && !vozHabilitada()) {
    notaInicial.textContent = "La voz guiada no está disponible en la versión publicada; sí al correrlo local con server.py.";
  }

  els.faseTexto.textContent = "Listo";
  mostrarPanel("check-before");
}

renderObjetivos();
renderTecnicas();
initEntrenador();
