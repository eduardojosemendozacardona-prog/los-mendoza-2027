// Los Mendoza — 15 personajes jugables (Barrio La Sultana, Melgar)
// Para activar fotos reales después: sube las fotos a assets/faces/<id>.jpg
// y agrega el id al arreglo REAL_PHOTO_IDS (ej: ["julieta", "sergina"]).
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
        <stop offset="100%" stop-color="#1e1b4b"/>
      </linearGradient>
    </defs>
    <rect width="100" height="100" rx="50" fill="url(#g)"/>
    <path d="M18 96 C20 75, 80 75, 82 96 Z" fill="${shirt}"/>
    ${hairPaths[hairStyle] || hairPaths.short}
    <circle cx="50" cy="50" r="24" fill="${skin}"/>
    <circle cx="39" cy="49" r="3.4" fill="#111827"/>
    <circle cx="61" cy="49" r="3.4" fill="#111827"/>
    <circle cx="40.2" cy="47.8" r="1.1" fill="#fff"/>
    <circle cx="62.2" cy="47.8" r="1.1" fill="#fff"/>
    <ellipse cx="33" cy="55" rx="4.2" ry="2.4" fill="${cheek}" opacity="0.55"/>
    <ellipse cx="67" cy="55" rx="4.2" ry="2.4" fill="${cheek}" opacity="0.55"/>
    <path d="M41 59 Q50 67 59 59" fill="none" stroke="#7c2d12" stroke-width="2.8" stroke-linecap="round"/>
    ${accMap[accessory] || ""}
  </svg>`;

  return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
}

window.MENDOZA_CHARACTERS = [
  {
    id: "julieta",
    name: "Mamá Julieta",
    role: "La Mamita",
    tagline: "«¡Dios te bendiga, mijo!» por WhatsApp",
    perkLabel: "Escudo de Bendición extra",
    perkKey: "shield",
    startBark: "¡Dios te bendiga! 🙏",
    actionBark: "¡Bendición por WhatsApp! 💚",
    color: "#25D366",
    winQuote: "¡Mamá Julieta ya mandó la bendición al grupo de WhatsApp! 🙏💚",
    avatar: makeAvatarSvg({ bg: "#15803d", skin: "#e0a97b", hair: "#3b2314", hairStyle: "bob", shirt: "#16a34a", accessory: "whatsapp" })
  },
  {
    id: "sergina",
    name: "Abuela Sergina",
    role: "La Jefa",
    tagline: "La reina de La Sultana",
    perkLabel: "Imán de buñuelos y uvas",
    perkKey: "magnet",
    startBark: "¡Aquí mando yo! 👑",
    actionBark: "¡Coman buñuelo! 🫓",
    color: "#f59e0b",
    winQuote: "¡Abuela Sergina demostró quién manda en La Sultana! 👑✨",
    avatar: makeAvatarSvg({ bg: "#b45309", skin: "#dca478", hair: "#d1d5db", hairStyle: "bun", shirt: "#d97706", accessory: "crown" })
  },
  {
    id: "profe",
    name: "La Profe",
    role: "Hermana",
    tagline: "¡Silencio y en fila que ya son las 12!",
    perkLabel: "Velocidad 12% más controlada",
    perkKey: "slow",
    startBark: "¡Silencio en la fila! 📚",
    actionBark: "¡Nota 5.0! ⭐",
    color: "#3b82f6",
    winQuote: "¡Nota 5.0 para La Profe en esta carrera de fin de año! 📚✨",
    avatar: makeAvatarSvg({ bg: "#1d4ed8", skin: "#e3ad80", hair: "#2b1910", hairStyle: "long", shirt: "#2563eb", accessory: "book" })
  },
  {
    id: "samantha",
    name: "Samantha",
    role: "Sobrina Patinadora",
    tagline: "¡Sobre ruedas nadie la alcanza!",
    perkLabel: "Doble salto súper fluido en patines",
    perkKey: "float",
    startBark: "¡En patines vuelo! 🛼",
    actionBark: "¡Puro estilo! 🌟",
    color: "#ec4899",
    winQuote: "¡Samantha voló en patines por toda La Sultana! 🛼🌟",
    avatar: makeAvatarSvg({ bg: "#be185d", skin: "#e8b68c", hair: "#29170f", hairStyle: "pigtails", shirt: "#ec4899", accessory: "skates" })
  },
  {
    id: "sandra",
    name: "Tía Sandra",
    role: "La Religiosa",
    tagline: "¡Ave María Purísima, cuidado con la pólvora!",
    perkLabel: "Modo Milagro (+2 s en las 12 uvas)",
    perkKey: "miracle",
    startBark: "¡En manos de Dios! 🙏",
    actionBark: "¡Ave María Purísima! ✨",
    color: "#a855f7",
    winQuote: "¡Con la fe de Tía Sandra no hay trancón que la pare! ✨🙏",
    avatar: makeAvatarSvg({ bg: "#6b21a8", skin: "#dca376", hair: "#3d2518", hairStyle: "wavy", shirt: "#9333ea", accessory: "halo" })
  },
  {
    id: "emily",
    name: "Emily",
    role: "Prima",
    tagline: "Lista pa' la foto y las 12 uvas",
    perkLabel: "Cada uva vale +25% extra",
    perkKey: "grapes",
    startBark: "¡Pa' la foto! 📸",
    actionBark: "¡Uva pa' 2027! 🍇",
    color: "#f43f5e",
    winQuote: "¡Emily se comió las 12 uvas antes de que sonara el pito! 🍇🔥",
    avatar: makeAvatarSvg({ bg: "#be123c", skin: "#e5b085", hair: "#23140d", hairStyle: "long", shirt: "#f43f5e", accessory: "sparkle" })
  },
  {
    id: "nataly",
    name: "Nataly",
    role: "Prima",
    tagline: "«¡Ya voy saliendo, llego en 5!»",
    perkLabel: "Turbo 'Llego Tarde' (+15% puntos)",
    perkKey: "late",
    startBark: "¡Ya voy saliendo! ⏰",
    actionBark: "¡Llego en 5 min! 💨",
    color: "#fb7185",
    winQuote: "¡Milagro en Melgar: Nataly alcanzó a llegar antes de las 12! ⏰😂",
    avatar: makeAvatarSvg({ bg: "#9f1239", skin: "#e2ab7e", hair: "#3a2114", hairStyle: "wavy", shirt: "#e11d48", accessory: "clock" })
  },
  {
    id: "dania",
    name: "Dania",
    role: "Prima Contadora",
    tagline: "¡Que cuadre hasta el último buñuelo!",
    perkLabel: "Balance perfecto (+25% en puntos)",
    perkKey: "bonus",
    startBark: "¡A cuadrar caja! 🧮",
    actionBark: "¡Saldo a favor! 💰",
    color: "#14b8a6",
    winQuote: "¡Dania cuadró la caja de 2026 con saldo a favor! 🧮💰",
    avatar: makeAvatarSvg({ bg: "#0f766e", skin: "#e4ae82", hair: "#2a1810", hairStyle: "bob", shirt: "#0d9488", accessory: "calc" })
  },
  {
    id: "carlos",
    name: "Carlos",
    role: "Esposo de Nataly",
    tagline: "«¡Ay, mis rodillas, suave con los saltos!»",
    perkLabel: "Rodillas acolchadas (escudo extra)",
    perkKey: "shield",
    startBark: "¡Suave con mis rodillas! 🩹",
    actionBark: "¡CRACK! Mis rodillas 😅",
    color: "#0ea5e9",
    winQuote: "¡A Carlos le dolieron las rodillas, pero la rompió toda! 🩹🏆",
    avatar: makeAvatarSvg({ bg: "#0369a1", skin: "#d69c6d", hair: "#1f140e", hairStyle: "short", shirt: "#0284c7", accessory: "knee" })
  },
  {
    id: "emmanuel",
    name: "Emmanuel",
    role: "Primito",
    tagline: "Pura pila de fin de año",
    perkLabel: "TRIPLE salto aéreo ⚡",
    perkKey: "triple",
    startBark: "¡Con toda la pila! ⚡",
    actionBark: "¡Triple salto! 🚀",
    color: "#f97316",
    winQuote: "¡Emmanuel dejó regados a los grandes en La Sultana! ⚡🎉",
    avatar: makeAvatarSvg({ bg: "#c2410c", skin: "#e2ab7f", hair: "#1e120c", hairStyle: "spiky", shirt: "#f97316", accessory: "star" })
  },
  {
    id: "martin",
    name: "Martín",
    role: "Primito",
    tagline: "El terror de los buñuelos",
    perkLabel: "Imán de buñuelos y maletas",
    perkKey: "magnet",
    startBark: "¡Pasen los buñuelos! 😋",
    actionBark: "¡Qué rico! 🔥",
    color: "#22c55e",
    winQuote: "¡Martín se coronó campeón de los buñuelos 2027! 🏆🚀",
    avatar: makeAvatarSvg({ bg: "#15803d", skin: "#e6b288", hair: "#27170f", hairStyle: "curly", shirt: "#22c55e", accessory: "star" })
  },
  {
    id: "santiago",
    name: "Santiago",
    role: "Primito",
    tagline: "Velocidad pura por Melgar",
    perkLabel: "Cada 3ra uva cuenta DOBLE 🍇",
    perkKey: "fastgrapes",
    startBark: "¡Nadie me para! 💨",
    actionBark: "¡Uva doble! 🍇⚡",
    color: "#6366f1",
    winQuote: "¡Santiago rompió el cronómetro antes de medianoche! 🎆🏅",
    avatar: makeAvatarSvg({ bg: "#4338ca", skin: "#dfaa7e", hair: "#1c120c", hairStyle: "cap", shirt: "#6366f1", accessory: "sparkle" })
  },
  {
    id: "chorrocientosmil",
    name: "Chorrocientosmil",
    role: "El Matemático",
    tagline: "«¡Chorrocientos mil SÍ es un número!»",
    perkLabel: "Bono sorpresa en buñuelos y maletas",
    perkKey: "chorro",
    startBark: "¡Chorrocientos mil! ∞",
    actionBark: "×CHORROCIENTOS MIL 😂",
    color: "#eab308",
    winQuote: "¡Puntaje oficial: CHORROCIENTOS MIL puntos exactos! ∞😂",
    avatar: makeAvatarSvg({ bg: "#a16207", skin: "#dca579", hair: "#2a1a10", hairStyle: "curly", shirt: "#eab308", accessory: "infinity" })
  },
  {
    id: "waya",
    name: "Camila «Waya»",
    role: "La Novia",
    tagline: "La favorita de la casa 💛",
    perkLabel: "Corazón de Oro (+20% y escudo)",
    perkKey: "waya",
    startBark: "¡Vamos con toda! 💛",
    actionBark: "¡Puro corazón! ✨",
    color: "#fbbf24",
    winQuote: "¡Waya brilló más que los fuegos artificiales de Melgar! 💛🎆",
    avatar: makeAvatarSvg({ bg: "#b45309", skin: "#e7b48b", hair: "#2d1a10", hairStyle: "long", shirt: "#f59e0b", accessory: "heart" })
  },
  {
    id: "eduardo",
    name: "Eduardo",
    role: "El Creador",
    tagline: "El que armó el juego pa' toda la casa",
    perkLabel: "Modo Creador (+25% en puntos)",
    perkKey: "bonus",
    startBark: "¡A estrenar el juego! 🎮",
    actionBark: "¡Nivel pro! 🔥",
    color: "#38bdf8",
    winQuote: "¡Eduardo creó el juego y encima dejó marca en La Sultana! 🎮🔥",
    avatar: makeAvatarSvg({ bg: "#0c4a6e", skin: "#e0aa7e", hair: "#1c1410", hairStyle: "short", shirt: "#0f172a", accessory: "beard" })
  }
];
