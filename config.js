// =====================================================
//  CONFIGURACIÓN DE LA INVITACIÓN
//  Cambia aquí los datos. No hace falta tocar nada más.
// =====================================================
window.CONFIG = {
  cumpleanero: "Cris",
  edad: 23,

  // --- La fiesta ---
  fechaTexto: "Viernes 5 de marzo",
  hora: "21:00",
  fechaISO: "2027-03-05T21:00:00+01:00", // para la cuenta atrás
  lugar: "",        // déjalo vacío "" y saldrá como CLASIFICADO
  lugarMapa: "",    // opcional: enlace de Google Maps
  dressCode: "Guapos, como siempre",
  fechaLimite: "viernes 26 de febrero",

  // --- Donde llegan las respuestas (con prefijo, sin + ni espacios) ---
  whatsapp: "34609505192",

  // --- Créditos finales del tráiler (nombres de amigos, opcional) ---
  // Ejemplo: ["Lucía como La Que Siempre Llega Tarde", "Dani como El DJ"]
  reparto: [],

  // --- Acertijo: mensaje cifrado (solo letras sin tildes, números y espacios) ---
  mensajeCifrado: "FIESTA EL 5 DE MARZO",
  claveCifrado: 3,

  // --- Minijuego ---
  minijuego: { objetivo: 20, segundos: 30 },

  // --- Quiz del jefe final ---
  // "correcta" es la posición de la respuesta buena (0 = la primera).
  // Las opciones se barajan solas al jugar.
  quiz: [
    {
      pregunta: "¿Cuántos años cumple Cris?",
      opciones: ["23", "22 (eso era el año pasado)", "30 (por el estrés)", "18 (de mentalidad)"],
      correcta: 0
    },
    {
      pregunta: "¿Qué día es la fiesta?",
      opciones: ["Viernes 5 de marzo", "Lunes a las 7 de la mañana", "Cuando T.A.R.T.A. quiera", "Ayer. Te la perdiste."],
      correcta: 0
    },
    {
      pregunta: "¿Cuál es el dress code?",
      opciones: ["Guapos, como siempre", "Pijama y chanclas", "Disfraz de T.A.R.T.A.", "Traje de buzo"],
      correcta: 0
    },
    {
      pregunta: "¿Qué es lo más importante para el cumple de Cris?",
      opciones: ["Que vengas tú", "Los regalos (bueno, también)", "Que T.A.R.T.A. no se cuele", "El wifi"],
      correcta: 0
    },
    {
      pregunta: "Si alguien dice que no puede venir, ¿qué pasa?",
      opciones: ["Cris se lo recordará durante años", "Nada, todo bien", "Le invitan igual al siguiente", "Gana un premio"],
      correcta: 0
    },
    {
      pregunta: "¿Cómo se confirma la asistencia?",
      opciones: ["Superando esta misión y enviando el WhatsApp", "Por fax", "Con palomas mensajeras", "Pensándolo muy fuerte"],
      correcta: 0
    }
  ]
};
