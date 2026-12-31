// MENDOZA KOMBAT — 15 Playable Mortal Kombat Fighters (Barrio La Sultana, Melgar)
// Each fighter has a distinct MK outfit palette-swap tint (preserving natural skin tones!),
// signature emblem badge, unique Super Move, and unique Family Fatality!

window.MENDOZA_REAL_PHOTO_IDS = [];

window.MENDOZA_FIGHTERS = [
  {
    id: "abuela_sergina",
    name: "Abuela Sergina",
    role: "La Jefa Suprema",
    emblem: "👑",
    bodyType: "abuela",
    avatar: "assets/portrait_abuela.png",
    tintRgb: [147, 51, 234], // Royal Plum
    color: "#fbbf24",
    speed: 255,
    power: 1.16,
    superName: "¡LA CHANCLA VOLADORA!",
    fatalityName: "¡CHANCLETALITY!",
    superType: "chancla",
    superQuote: "¡TOME PA' QUE RESPETE!",
    winQuote: "Con la Abuela Sergina nadie se mete en La Sultana. ¡Vaya lávese los dientes!"
  },
  {
    id: "mama_julieta",
    name: "Mamá Julieta",
    role: "La Mamita",
    emblem: "🙏",
    bodyType: "abuela",
    avatar: "assets/portrait_abuela.png",
    tintRgb: [22, 163, 74], // Emerald WhatsApp Green
    color: "#22c55e",
    speed: 265,
    power: 1.06,
    superName: "¡BENDICIÓN DE WHATSAPP!",
    fatalityName: "¡BENDICIÓNALITY!",
    superType: "whatsapp",
    superQuote: "¡DIOS TE BENDIGA, MIJO!",
    winQuote: "Te gané a punta de bendiciones y cadenas de buenos días por WhatsApp."
  },
  {
    id: "tia_sandra",
    name: "Tía Sandra",
    role: "La Religiosa",
    emblem: "⚡",
    bodyType: "abuela",
    avatar: "assets/portrait_abuela.png",
    tintRgb: [37, 99, 235], // Sacred Cobalt Blue
    color: "#c084fc",
    speed: 260,
    power: 1.12,
    superName: "¡AVE MARÍA PURÍSIMA!",
    fatalityName: "¡AVE MARÍA-LITY!",
    superType: "lightning",
    superQuote: "¡ARREPIÉNTETE PECADOR!",
    winQuote: "Ese rayo del cielo fue pa' que vayas a misa este 1 de enero."
  },
  {
    id: "carlos",
    name: "Carlos",
    role: "Rodillas de Cristal",
    emblem: "🩹",
    bodyType: "male",
    avatar: "assets/portrait_male.png",
    tintRgb: [234, 88, 12], // Scorched Amber
    color: "#f59e0b",
    speed: 245,
    power: 1.18,
    superName: "¡RODILLAZO CRÍTICO!",
    fatalityName: "¡RODILLALITY!",
    superType: "knee",
    superQuote: "¡AY MIS RODILLAS, PERO TOME!",
    winQuote: "Gané el combate... ¡ahora pásenme un Dolex y hielo pa' las rodillas!"
  },
  {
    id: "nataly",
    name: "Nataly",
    role: "Siempre Llega Tarde",
    emblem: "⏰",
    bodyType: "female",
    avatar: "assets/portrait_female.png",
    tintRgb: [220, 38, 38], // Crimson
    color: "#f43f5e",
    speed: 315,
    power: 1.04,
    superName: "¡YA VOY SALIENDO!",
    fatalityName: "¡TARDELITY!",
    superType: "teleport",
    superQuote: "¡ESTOY A 5 MINUTOS!",
    winQuote: "Llegué tarde al Round 1, pero igual te mandé a dormir en La Sultana."
  },
  {
    id: "samantha",
    name: "Samantha",
    role: "La Patinadora",
    emblem: "🛼",
    bodyType: "female",
    avatar: "assets/portrait_female.png",
    tintRgb: [236, 72, 153], // Neon Pink
    color: "#ec4899",
    speed: 335,
    power: 1.02,
    hasSkates: true,
    superName: "¡TURBO EN PATINES!",
    fatalityName: "¡PATINALITY!",
    superType: "dash",
    superQuote: "¡ABRAN PASO QUE VOY VOLANDO!",
    winQuote: "Ni me viste pasar — campeona en patines y ahora en Mendoza Kombat."
  },
  {
    id: "hermana_profe",
    name: "La Profe",
    role: "Hermana Profesora",
    emblem: "📚",
    bodyType: "female",
    avatar: "assets/portrait_female.png",
    tintRgb: [37, 99, 235], // Academic Blue
    color: "#60a5fa",
    speed: 275,
    power: 1.08,
    superName: "¡TAREA PA' VACACIONES!",
    fatalityName: "¡REPROBALITY!",
    superType: "books",
    superQuote: "¡SACARON 1.0 EN EL EXAMEN!",
    winQuote: "Perdiste la materia y perdiste la pelea. ¡A recuperar en enero!"
  },
  {
    id: "dania",
    name: "Dania",
    role: "Prima Contadora",
    emblem: "🧮",
    bodyType: "female",
    avatar: "assets/portrait_female.png",
    tintRgb: [13, 148, 136], // Jade Teal
    color: "#14b8a6",
    speed: 275,
    power: 1.1,
    superName: "¡FACTURA DE LA DIAN!",
    fatalityName: "¡DIANALITY!",
    superType: "calc",
    superQuote: "¡TE CAYÓ AUDITORÍA!",
    winQuote: "Hice el balance de esta pelea: 100% ganancia pa' Dania, 0% pa' ti."
  },
  {
    id: "chorrocientosmil",
    name: "Chorrocientosmil",
    role: "El Matemático ∞",
    emblem: "∞",
    bodyType: "kid",
    avatar: "assets/portrait_kid.png",
    tintRgb: [234, 179, 8], // Electric Gold
    color: "#facc15",
    speed: 295,
    power: 1.14,
    superName: "¡GOLPE ×CHORROCIENTOS MIL!",
    fatalityName: "¡CHORROCIENTOS-LITY!",
    superType: "chorro",
    superQuote: "¡ESO SÍ ES UN NÚMERO REAL!",
    winQuote: "Te metí exactamente chorrocientos mil golpes. ¡Acepta que sí existe ese número!"
  },
  {
    id: "camila_waya",
    name: "Camila «Waya»",
    role: "La Novia",
    emblem: "💛",
    bodyType: "female",
    avatar: "assets/portrait_female.png",
    tintRgb: [245, 158, 11], // Golden Sunset
    color: "#fbbf24",
    speed: 290,
    power: 1.07,
    superName: "¡CORAZÓN DE ORO!",
    fatalityName: "¡WAYALITY!",
    superType: "hearts",
    superQuote: "¡CON CARIÑO, PERO DURO!",
    winQuote: "Waya ganó con clase, estilo y el apoyo oficial del creador del juego."
  },
  {
    id: "eduardo",
    name: "Eduardo",
    role: "El Creador",
    emblem: "🎮",
    bodyType: "male",
    avatar: "assets/portrait_male.png",
    tintRgb: [14, 165, 233], // Cyber Sub-Zero Cyan
    color: "#38bdf8",
    speed: 295,
    power: 1.12,
    superName: "¡MODO CREADOR!",
    fatalityName: "¡PROGRAMALITY!",
    superType: "beam",
    superQuote: "¡YO PROGRAMÉ ESTE JUEGO!",
    winQuote: "Ventaja de ser el programador: ¡K.O. oficial en Barrio La Sultana!"
  },
  {
    id: "emily",
    name: "Emily",
    role: "La Prima",
    emblem: "🍇",
    bodyType: "female",
    avatar: "assets/portrait_female.png",
    tintRgb: [147, 51, 234], // Violet Uva
    color: "#a855f7",
    speed: 300,
    power: 1.05,
    superName: "¡LLUVIA DE 12 UVAS!",
    fatalityName: "¡UVALITY!",
    superType: "uvas",
    superQuote: "¡12 DESEOS DE PURO K.O.!",
    winQuote: "Me comí las 12 uvas antes de las 12 y mi primer deseo era ganarte."
  },
  {
    id: "emmanuel",
    name: "Emmanuel",
    role: "Primito Rayo",
    emblem: "⚡",
    bodyType: "kid",
    avatar: "assets/portrait_kid.png",
    tintRgb: [6, 182, 212], // Volt Cyan
    color: "#06b6d4",
    speed: 325,
    power: 1.02,
    superName: "¡RAYO DE PILA!",
    fatalityName: "¡TURBOTALITY!",
    superType: "dash",
    superQuote: "¡NO ME ALCANZAS NI EN MOTO!",
    winQuote: "Demasiada energía pa' ti. ¡Los primitos mandamos en Melgar!"
  },
  {
    id: "martin",
    name: "Martín",
    role: "Primito Dinamita",
    emblem: "🔥",
    bodyType: "kid",
    avatar: "assets/portrait_kid.png",
    tintRgb: [234, 88, 12], // Buñuelo Fire Orange
    color: "#f97316",
    speed: 310,
    power: 1.06,
    superName: "¡BUÑUELO BOMBA!",
    fatalityName: "¡BUÑUELALITY!",
    superType: "bunuelo",
    superQuote: "¡BUÑUELO CALIENTICO EN LA CARA!",
    winQuote: "¡BUM! Nadie sobrevive al Buñuelo Bomba de Martín."
  },
  {
    id: "santiago",
    name: "Santiago",
    role: "Primito Turbo",
    emblem: "💨",
    bodyType: "kid",
    avatar: "assets/portrait_kid.png",
    tintRgb: [22, 163, 74], // Reptile Turbo Green
    color: "#22c55e",
    speed: 330,
    power: 1.03,
    superName: "¡VELOCIDAD MELGAR!",
    fatalityName: "¡MELGARLITY!",
    superType: "dash",
    superQuote: "¡A TODA MECHA!",
    winQuote: "Santiago campeón invicto de la cuadra en La Sultana."
  }
];
