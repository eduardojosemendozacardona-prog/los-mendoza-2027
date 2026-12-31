// MENDOZA KOMBAT — 15 Peleadores Oficiales (Barrio La Sultana, Melgar)
// Para activar fotos reales después: sube las fotos a assets/faces/<id>.jpg
// y agrega el id al arreglo MENDOZA_REAL_PHOTO_IDS.
window.MENDOZA_REAL_PHOTO_IDS = [];

function makeAvatarSvg({ bg, skin, hair, hairStyle = "short", shirt, accessory = "", cheek = "#f48fb1" }) {
  const hairPaths = {
    bun: `<circle cx="50" cy="18" r="14" fill="${hair}"/><path d="M22 44 C22 20, 78 20, 78 44 C78 34, 22 34, 22 44 Z" fill="${hair}"/>`,
    long: `<path d="M18 46 C18 16, 82 16, 82 46 L84 84 L16 84 Z" fill="${hair}"/>`,
    wavy: `<path d="M19 46 C19 16, 81 16, 81 46 C86 64, 82 78, 76 84 L24 84 C18 78, 14 64, 19 46 Z" fill="${hair}"/>`,
    bob: `<path d="M20 46 C20 18, 80 18, 80 46 L80 68 C74 72, 26 72, 20 68 Z" fill="${hair}"/>`,
    curly: `<circle cx="30" cy="28" r="12" fill="${hair}"/><circle cx="50" cy="22" r="13" fill="${hair}"/><circle cx="70" cy="28" r="12" fill="${hair}"/><circle cx="24" cy="40" r="9" fill="${hair}"/><circle cx="76" cy="40" r="9" fill="${hair}"/>`,
    short: `<path d="M23 44 C23 20, 77 20, 77 44 C73 31, 27 31, 23 44 Z" fill="${hair}"/>`,
    spiky: `<path d="M22 44 L26 24 L36 30 L45 18 L55 29 L66 19 L74 30 L78 44 Z" fill="${hair}"/>`,
    cap: `<path d="M22 40 C22 18, 78 18, 78 40 Z" fill="${shirt}"/><rect x="18" y="34" width="66" height="8" rx="4" fill="${shirt}"/><path d="M26 36 L74 36" stroke="#fff" stroke-width="2" opacity="0.5"/>`,
    pigtails: `<circle cx="18" cy="44" r="11" fill="${hair}"/><circle cx="82" cy="44" r="11" fill="${hair}"/><path d="M24 44 C24 20, 76 20, 76 44 C72 32, 28 32, 24 44 Z" fill="${hair}"/>`
  };

  const accMap = {
    halo: `<ellipse cx="50" cy="12" rx="18" ry="4.5" fill="none" stroke="#fbbf24" stroke-width="3.2"/>`,
    beard: `<path d="M31 58 C34 74, 66 74, 69 58 C64 65, 36 65, 31 58 Z" fill="${hair}" opacity="0.88"/>`,
    heart: `<text x="76" y="28" font-size="18">💛</text>`,
    whatsapp: `<circle cx="80" cy="24" r="11" fill="#25D366"/><text x="80" y="29" text-anchor="middle" font-size="13" fill="#fff">🙏</text>`,
    skates: `<text x="74" y="28" font-size="18">🛼</text>`,
    clock: `<text x="74" y="28" font-size="18">⏰</text>`,
    calc: `<text x="74" y="28" font-size="18">🧮</text>`,
    knee: `<text x="74" y="28" font-size="18">🩹</text>`,
    book: `<text x="74" y="28" font-size="18">📚</text>`,
    infinity: `<circle cx="79" cy="24" r="12" fill="#f59e0b"/><text x="79" y="29" text-anchor="middle" font-size="12" font-weight="900" fill="#111">∞</text>`,
    crown: `<text x="50" y="18" text-anchor="middle" font-size="18">👑</text>`,
    star: `<text x="75" y="28" font-size="17">⭐</text>`,
    sparkle: `<text x="75" y="28" font-size="17">✨</text>`
  };

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg}"/>
        <stop offset="100%" stop-color="#111827"/>
      </linearGradient>
    </defs>
    <rect width="100" height="100" rx="50" fill="url(#g)"/>
    ${hairPaths[hairStyle] || hairPaths.short}
    <circle cx="50" cy="52" r="25" fill="${skin}"/>
    <path d="M33 43 L44 46" stroke="#111827" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M67 43 L56 46" stroke="#111827" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="39" cy="51" r="3.4" fill="#111827"/>
    <circle cx="61" cy="51" r="3.4" fill="#111827"/>
    <circle cx="40.2" cy="49.8" r="1.1" fill="#fff"/>
    <circle cx="62.2" cy="49.8" r="1.1" fill="#fff"/>
    <ellipse cx="32" cy="57" rx="4" ry="2.2" fill="${cheek}" opacity="0.5"/>
    <ellipse cx="68" cy="57" rx="4" ry="2.2" fill="${cheek}" opacity="0.5"/>
    <path d="M41 62 Q50 69 59 62" fill="none" stroke="#7c2d12" stroke-width="2.8" stroke-linecap="round"/>
    ${accMap[accessory] || ""}
  </svg>`;

  return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
}

window.MENDOZA_FIGHTERS = [
  {
    id: "sergina",
    name: "Abuela Sergina",
    role: "La Jefa",
    shirt: "#d97706",
    pants: "#78350f",
    color: "#fbbf24",
    speed: 255,
    power: 1.15,
    superName: "¡LA CHANCLA VOLADORA!",
    superType: "chancla",
    superQuote: "¡Pa' que aprenda a respetar a la abuela! 🩴🔥",
    winQuote: "¡Abuela Sergina barrió el piso en La Sultana! 👑",
    avatar: makeAvatarSvg({ bg: "#b45309", skin: "#dca478", hair: "#d1d5db", hairStyle: "bun", shirt: "#d97706", accessory: "crown" })
  },
  {
    id: "julieta",
    name: "Mamá Julieta",
    role: "La Mamita",
    shirt: "#16a34a",
    pants: "#14532d",
    color: "#25D366",
    speed: 265,
    power: 1.05,
    superName: "¡BENDICIÓN DE WHATSAPP!",
    superType: "whatsapp",
    superQuote: "¡Dios te bendiga, mijo! 🙏🌹",
    winQuote: "¡Mamá Julieta ganó y ya mandó la bendición al grupo! 💚",
    avatar: makeAvatarSvg({ bg: "#15803d", skin: "#e0a97b", hair: "#3b2314", hairStyle: "bob", shirt: "#16a34a", accessory: "whatsapp" })
  },
  {
    id: "sandra",
    name: "Tía Sandra",
    role: "La Religiosa",
    shirt: "#9333ea",
    pants: "#4c1d95",
    color: "#c084fc",
    speed: 260,
    power: 1.1,
    superName: "¡AVE MARÍA PURÍSIMA!",
    superType: "lightning",
    superQuote: "¡Que baje el rayo divino! ⚡🙏",
    winQuote: "¡Con la fe de Tía Sandra nadie pudo! ✨",
    avatar: makeAvatarSvg({ bg: "#6b21a8", skin: "#dca376", hair: "#3d2518", hairStyle: "wavy", shirt: "#9333ea", accessory: "halo" })
  },
  {
    id: "carlos",
    name: "Carlos",
    role: "Rodillas de Acero",
    shirt: "#0284c7",
    pants: "#1e3a8a",
    color: "#38bdf8",
    speed: 250,
    power: 1.2,
    superName: "¡RODILLAZO CRÍTICO!",
    superType: "knee",
    superQuote: "¡CRACK! ¡Ay, mis rodillas pero qué golpe! 🩹💥",
    winQuote: "¡Le dolieron las rodillas, pero ganó por K.O.! 🏆",
    avatar: makeAvatarSvg({ bg: "#0369a1", skin: "#d69c6d", hair: "#1f140e", hairStyle: "short", shirt: "#0284c7", accessory: "knee" })
  },
  {
    id: "nataly",
    name: "Nataly",
    role: "Siempre Tarde",
    shirt: "#e11d48",
    pants: "#881337",
    color: "#fb7185",
    speed: 295,
    power: 1.0,
    superName: "¡YA VOY SALIENDO!",
    superType: "teleport",
    superQuote: "¡Llego en 5 minutos... por tu espalda! ⏰💨",
    winQuote: "¡Nataly llegó tarde, pero llegó a noquear! ⏰🔥",
    avatar: makeAvatarSvg({ bg: "#9f1239", skin: "#e2ab7e", hair: "#3a2114", hairStyle: "wavy", shirt: "#e11d48", accessory: "clock" })
  },
  {
    id: "samantha",
    name: "Samantha",
    role: "La Patinadora",
    shirt: "#ec4899",
    pants: "#831843",
    color: "#f472b6",
    speed: 315,
    power: 0.98,
    hasSkates: true,
    superName: "¡TURBO EN PATINES!",
    superType: "dash",
    superQuote: "¡Sobre ruedas nadie me alcanza! 🛼⚡",
    winQuote: "¡Samantha arrasó en patines por La Sultana! 🛼🌟",
    avatar: makeAvatarSvg({ bg: "#be185d", skin: "#e8b68c", hair: "#29170f", hairStyle: "pigtails", shirt: "#ec4899", accessory: "skates" })
  },
  {
    id: "profe",
    name: "La Profe",
    role: "Hermana",
    shirt: "#2563eb",
    pants: "#1e3a8a",
    color: "#60a5fa",
    speed: 265,
    power: 1.08,
    superName: "¡TAREA PA' VACACIONES!",
    superType: "books",
    superQuote: "¡Silencio en el salón y tome nota! 📚💥",
    winQuote: "¡La Profe puso 5.0 en este combate! 📚🏆",
    avatar: makeAvatarSvg({ bg: "#1d4ed8", skin: "#e3ad80", hair: "#2b1910", hairStyle: "long", shirt: "#2563eb", accessory: "book" })
  },
  {
    id: "dania",
    name: "Dania",
    role: "La Contadora",
    shirt: "#0d9488",
    pants: "#134e4a",
    color: "#2dd4bf",
    speed: 270,
    power: 1.08,
    superName: "¡FACTURA DE LA DIAN!",
    superType: "calc",
    superQuote: "¡A cuadrar caja con intereses! 🧮💸",
    winQuote: "¡Dania dejó al rival en saldo rojo! 🧮🔥",
    avatar: makeAvatarSvg({ bg: "#0f766e", skin: "#e4ae82", hair: "#2a1810", hairStyle: "bob", shirt: "#0d9488", accessory: "calc" })
  },
  {
    id: "chorrocientosmil",
    name: "Chorrocientosmil",
    role: "El Matemático",
    shirt: "#eab308",
    pants: "#713f12",
    color: "#fde047",
    speed: 275,
    power: 1.12,
    superName: "¡GOLPE ×CHORROCIENTOS MIL!",
    superType: "chorro",
    superQuote: "¡Chorrocientos mil SÍ es un número! ∞💥",
    winQuote: "¡Daño oficial: CHORROCIENTOS MIL puntos! ∞😂",
    avatar: makeAvatarSvg({ bg: "#a16207", skin: "#dca579", hair: "#2a1a10", hairStyle: "curly", shirt: "#eab308", accessory: "infinity" })
  },
  {
    id: "waya",
    name: "Camila «Waya»",
    role: "La Novia",
    shirt: "#f59e0b",
    pants: "#78350f",
    color: "#fde047",
    speed: 285,
    power: 1.08,
    superName: "¡CORAZÓN DE ORO!",
    superType: "hearts",
    superQuote: "¡Con cariño pero con fuerza! 💛✨",
    winQuote: "¡Waya se coronó campeona de Melgar! 💛👑",
    avatar: makeAvatarSvg({ bg: "#b45309", skin: "#e7b48b", hair: "#2d1a10", hairStyle: "long", shirt: "#f59e0b", accessory: "heart" })
  },
  {
    id: "eduardo",
    name: "Eduardo",
    role: "El Creador",
    shirt: "#0f172a",
    pants: "#1e293b",
    color: "#38bdf8",
    speed: 285,
    power: 1.1,
    superName: "¡MODO CREADOR!",
    superType: "beam",
    superQuote: "¡Yo programé este juego! 🎮⚡",
    winQuote: "¡Eduardo ganó en su propio juego! 🎮🔥",
    avatar: makeAvatarSvg({ bg: "#0c4a6e", skin: "#e0aa7e", hair: "#1c1410", hairStyle: "short", shirt: "#0f172a", accessory: "beard" })
  },
  {
    id: "emily",
    name: "Emily",
    role: "Prima",
    shirt: "#f43f5e",
    pants: "#881337",
    color: "#fb7185",
    speed: 285,
    power: 1.02,
    superName: "¡LLUVIA DE 12 UVAS!",
    superType: "uvas",
    superQuote: "¡12 uvas directo al pecho! 🍇🔥",
    winQuote: "¡Emily se llevó la corona de 2027! 🍇👑",
    avatar: makeAvatarSvg({ bg: "#be123c", skin: "#e5b085", hair: "#23140d", hairStyle: "long", shirt: "#f43f5e", accessory: "sparkle" })
  },
  {
    id: "emmanuel",
    name: "Emmanuel",
    role: "Primito",
    shirt: "#f97316",
    pants: "#7c2d12",
    color: "#fb923c",
    speed: 305,
    power: 1.0,
    superName: "¡RAYO DE PILA!",
    superType: "dash",
    superQuote: "¡Pura energía de fin de año! ⚡🚀",
    winQuote: "¡Emmanuel dejó regados a los grandes! ⚡🏆",
    avatar: makeAvatarSvg({ bg: "#c2410c", skin: "#e2ab7f", hair: "#1e120c", hairStyle: "spiky", shirt: "#f97316", accessory: "star" })
  },
  {
    id: "martin",
    name: "Martín",
    role: "Primito",
    shirt: "#22c55e",
    pants: "#14532d",
    color: "#4ade80",
    speed: 280,
    power: 1.08,
    superName: "¡BUÑUELO BOMBA!",
    superType: "bunuelo",
    superQuote: "¡Toma buñuelo caliente! 💥🔥",
    winQuote: "¡Martín ganó a punta de buñuelos! 🏆🎉",
    avatar: makeAvatarSvg({ bg: "#15803d", skin: "#e6b288", hair: "#27170f", hairStyle: "curly", shirt: "#22c55e", accessory: "star" })
  },
  {
    id: "santiago",
    name: "Santiago",
    role: "Primito",
    shirt: "#6366f1",
    pants: "#312e81",
    color: "#818cf8",
    speed: 310,
    power: 1.0,
    superName: "¡VELOCIDAD MELGAR!",
    superType: "dash",
    superQuote: "¡Ni me viste pasar! 💨⚡",
    winQuote: "¡Santiago noqueó en tiempo récord! 🏅🎆",
    avatar: makeAvatarSvg({ bg: "#4338ca", skin: "#dfaa7e", hair: "#1c120c", hairStyle: "cap", shirt: "#6366f1", accessory: "sparkle" })
  }
];
