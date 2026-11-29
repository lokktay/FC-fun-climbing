'use strict';
// Données des ateliers, événements saisonniers et normalisation des réglages.

// --- DONNÉES DES ATELIERS & RÉPONSES DU DÉFI D'HALLOWEEN ---
const REPONSES_HALLOWEEN = {
    'bambous': 7, 'faceaface': 12, 'zigzag': 4, 'nuages': 3, 'fissure': 9,
    'haricot': 5, 'labyrinthe': 8, 'tangrams': 6, 'chrono_gauche': 2,
    'chrono_droit': 1, 'diedre': 10, 'dinosaures': 13, 'tuyaux': 11,
    'gratteciel': 15, 'planetes': 14, 'engrenage': 18, 'rondin': 16,
    'echelle': 17, 'tornade': 19
};

const ATELIERS = [
    {
        id: 'bambous', name: 'Les bambous',
        defis: [{ id: 'b1', text: 'Être debout sur le dernier bambou', points: 5 }, { id: 'b2', text: 'Monter sans les mains', points: 10 }, { id: 'b3', text: 'Monter les yeux bandés', points: 20 }],
        preview: `<div class="absolute inset-0 bg-sky-950 w-full h-full flex items-end justify-center gap-1 sm:gap-1.5 px-2 overflow-hidden">${[20, 30, 42, 55, 68, 80, 92].map(h => `<div class="w-2.5 sm:w-4 bg-green-600 rounded-t-full shadow-inner border-r border-green-700" style="height: ${h}%"></div>`).join('')}</div>`
    },
    {
        id: 'faceaface', name: 'Face à face',
        defis: [{ id: 'f1', text: 'Utiliser que les prises vertes', points: 5 }, { id: 'f2', text: 'Utiliser que les prises violettes', points: 10 }, { id: 'f3', text: 'Grimper en miroir (en binôme)', points: 20 }],
        preview: `<div class="absolute inset-0 bg-white/40 backdrop-blur-sm w-full h-full border-4 border-blue-200 relative overflow-hidden"><div class="absolute top-3 left-4 w-3 h-3 bg-green-400 rounded-full shadow"></div><div class="absolute top-8 right-6 w-3.5 h-3.5 bg-purple-500 rounded-full shadow"></div><div class="absolute top-1/3 left-8 w-3.5 h-3.5 bg-blue-500 rounded-full shadow"></div><div class="absolute top-1/2 right-10 w-3 h-3 bg-green-400 rounded-full shadow"></div><div class="absolute top-1/2 left-5 w-4 h-4 bg-purple-500 rounded-full shadow"></div><div class="absolute bottom-6 left-10 w-3.5 h-3.5 bg-blue-500 rounded-full shadow"></div><div class="absolute bottom-4 right-5 w-3 h-3 bg-green-400 rounded-full shadow"></div><div class="absolute top-1/4 left-1/2 w-3 h-3 bg-yellow-400 rounded-full shadow"></div></div>`
    },
    {
        id: 'zigzag', name: 'Zig Zag',
        defis: [{ id: 'z1', text: 'Utiliser que les barres rouges', points: 5 }, { id: 'z2', text: 'Utiliser que les pinces jaunes', points: 10 }, { id: 'z3', text: 'Ne pas utiliser les trous sur le côté', points: 20 }],
        preview: `<div class="absolute inset-0 bg-green-700 w-full h-full flex flex-col justify-evenly px-4"><div class="h-3 bg-red-600 transform -skew-y-12 shadow-sm"></div><div class="h-3 bg-yellow-400 transform skew-y-12 shadow-sm"></div><div class="h-3 bg-red-600 transform -skew-y-12 shadow-sm"></div></div>`
    },
    {
        id: 'nuages', name: 'Les nuages',
        defis: [{ id: 'n1', text: 'Utiliser que 4 prises roses', points: 5 }, { id: 'n2', text: 'Utiliser que 3 prises roses', points: 10 }, { id: 'n3', text: 'Utiliser que 2 prises roses', points: 20 }],
        preview: `<div class="absolute inset-0 bg-[#8b5a2b] w-full h-full flex flex-col items-center justify-around py-3"><div class="w-16 h-6 bg-gray-200 rounded-full shadow-md relative"><div class="absolute -top-2 left-3 w-8 h-6 bg-gray-200 rounded-full"></div><div class="absolute -top-3 right-3 w-7 h-7 bg-gray-200 rounded-full"></div></div><div class="w-20 h-7 bg-gray-200 rounded-full shadow-md relative flex items-center justify-center"><div class="absolute -top-3 left-4 w-9 h-7 bg-gray-200 rounded-full"></div><div class="absolute -top-3 right-4 w-8 h-8 bg-gray-200 rounded-full"></div><div class="w-2 h-2 rounded-full bg-pink-500 z-10"></div></div><div class="w-14 h-5 bg-gray-200 rounded-full shadow-md relative"><div class="absolute -top-2 left-2 w-6 h-5 bg-gray-200 rounded-full"></div></div></div>`
    },
    {
        id: 'fissure', name: 'La fissure',
        defis: [{ id: 'fi1', text: 'Fissure pour mains, prises pour pieds', points: 5 }, { id: 'fi2', text: 'Prises pour mains, fissure pour pieds', points: 10 }, { id: 'fi3', text: 'Utiliser que la fissure', points: 20 }],
        preview: `<div class="absolute inset-0 bg-[#e5d3b3] w-full h-full border-x-8 border-blue-500 relative"><svg viewBox="0 0 100 100" class="w-full h-full" fill="none" stroke="#2563eb" stroke-width="6" stroke-linejoin="miter"><path d="M 40 0 L 20 45 L 60 45 L 30 100" /></svg><div class="absolute top-6 left-2 w-2.5 h-2.5 bg-red-500 rounded-full shadow"></div><div class="absolute top-1/2 left-2 w-2.5 h-2.5 bg-yellow-400 rounded-full shadow"></div><div class="absolute top-10 right-2 w-2.5 h-2.5 bg-green-500 rounded-full shadow"></div><div class="absolute top-1/2 right-2 w-2.5 h-2.5 bg-purple-500 rounded-full shadow"></div><div class="absolute bottom-6 right-2 w-2.5 h-2.5 bg-blue-400 rounded-full shadow"></div></div>`
    },
    {
        id: 'haricot', name: 'Le haricot magique',
        defis: [{ id: 'h1', text: 'Ne pas utiliser les 4 feuilles détachées', points: 5 }, { id: 'h2', text: 'Utiliser que les prises jaunes', points: 10 }, { id: 'h3', text: 'Utiliser que la tige', points: 20 }],
        preview: `<div class="absolute inset-0 bg-blue-900 w-full h-full flex items-center justify-center"><svg viewBox="0 0 100 100" class="w-full h-full drop-shadow-md" fill="none" stroke="#84cc16" stroke-width="12" stroke-linecap="round"><path d="M 50 90 Q 20 60 60 40 T 40 10" /></svg></div>`
    },
    {
        id: 'labyrinthe', name: 'Le labyrinthe',
        defis: [{ id: 'l1', text: 'Utiliser que les parties gauche et droites', points: 5 }, { id: 'l2', text: 'Toucher les 7 miroirs', points: 10 }, { id: 'l3', text: 'Les yeux bandés, toucher les 7 miroirs', points: 20 }],
        preview: `<div class="absolute inset-0 bg-green-600 w-full h-full border-x-8 border-yellow-400 p-2 flex flex-col justify-around"><div class="w-full h-2 bg-red-600 rounded"></div><div class="w-2/3 h-2 bg-red-600 rounded self-end"></div><div class="w-3/4 h-2 bg-red-600 rounded"></div><div class="w-1/2 h-2 bg-red-600 rounded self-center"></div><div class="w-4/5 h-2 bg-red-600 rounded self-end"></div></div>`
    },
    {
        id: 'tangrams', name: 'Les tangrams',
        defis: [{ id: 'ta1', text: 'Tangrams pour mains, vertes pieds', points: 5 }, { id: 'ta2', text: 'Utiliser que les tangrams', points: 10 }, { id: 'ta3', text: 'Utiliser que les prises vertes', points: 20 }],
        preview: `<div class="absolute inset-0 bg-[#a16207] w-full h-full p-2 flex flex-col justify-around items-center border-x-8 border-yellow-500"><div class="w-6 h-6 bg-amber-800 transform rotate-12 rounded-sm shadow"></div><div class="w-8 h-4 bg-amber-900 transform -rotate-45 rounded-sm shadow"></div><div class="w-7 h-7 bg-amber-700 transform rotate-45 rounded-sm shadow"></div><div class="w-6 h-5 bg-amber-900 transform rotate-6 rounded-sm shadow"></div></div>`
    },
    {
        id: 'chrono_gauche', name: 'Le chrono (G)',
        defis: [{ id: 'cg1', text: 'Moins de 90 secondes', points: 5 }, { id: 'cg2', text: 'Moins de 60 secondes', points: 10 }, { id: 'cg3', text: 'Moins de 30 secondes', points: 20 }],
        preview: `<div class="absolute inset-0 bg-red-600 w-full h-full border-x-8 border-blue-500 relative flex flex-col items-center justify-end pb-3"><div class="absolute top-3 left-4 w-3 h-3 bg-green-400 rounded-full shadow"></div><div class="absolute top-10 right-6 w-3.5 h-3.5 bg-blue-300 rounded-full shadow"></div><div class="absolute top-1/3 left-6 w-3.5 h-3.5 bg-green-500 rounded-full shadow"></div><div class="absolute top-1/2 right-5 w-3 h-3 bg-blue-400 rounded-full shadow"></div><div class="bg-black text-red-500 font-mono text-[10px] px-2 py-0.5 rounded border border-gray-700 shadow-md">00.00</div></div>`
    },
    {
        id: 'chrono_droit', name: 'Le chrono (D)',
        defis: [{ id: 'cd1', text: 'Moins de 90 secondes', points: 5 }, { id: 'cd2', text: 'Moins de 60 secondes', points: 10 }, { id: 'cd3', text: 'Moins de 30 secondes', points: 20 }],
        preview: `<div class="absolute inset-0 bg-red-600 w-full h-full border-x-8 border-blue-500 relative flex flex-col items-center justify-end pb-3"><div class="absolute top-4 right-4 w-3 h-3 bg-yellow-400 rounded-full shadow"></div><div class="absolute top-12 left-5 w-3.5 h-3.5 bg-purple-500 rounded-full shadow"></div><div class="absolute top-1/3 right-6 w-3.5 h-3.5 bg-red-400 rounded-full shadow"></div><div class="absolute top-1/2 left-6 w-3 h-3 bg-yellow-300 rounded-full shadow"></div><div class="bg-black text-red-500 font-mono text-[10px] px-2 py-0.5 rounded border border-gray-700 shadow-md">00.00</div></div>`
    },
    {
        id: 'diedre', name: 'Le dièdre',
        defis: [{ id: 'd1', text: 'Utiliser que les prises vertes', points: 5 }, { id: 'd2', text: 'Utiliser que les prises bleues', points: 10 }, { id: 'd3', text: 'Ne pas utiliser de prises (mains)', points: 20 }],
        preview: `<div class="absolute inset-0 bg-gradient-to-r from-blue-600 via-blue-900 to-blue-600 w-full h-full relative flex justify-center"><div class="w-0.5 h-full bg-black/60"></div><div class="absolute top-4 left-3 w-3 h-3 bg-green-400 rounded-full shadow"></div><div class="absolute top-12 right-4 w-3 h-3 bg-blue-400 rounded-full shadow"></div><div class="absolute top-1/2 left-5 w-3.5 h-3.5 bg-green-500 rounded-full shadow"></div><div class="absolute bottom-6 right-5 w-3.5 h-3.5 bg-blue-500 rounded-full shadow"></div></div>`
    },
    {
        id: 'dinosaures', name: 'Les dinosaures',
        defis: [{ id: 'di1', text: 'Utiliser que jaunes et vertes', points: 5 }, { id: 'di2', text: 'Utiliser que oranges et violettes', points: 10 }, { id: 'di3', text: 'Utiliser que bleues', points: 20 }],
        preview: `<div class="absolute inset-0 bg-[#f8fafc] w-full h-full border-x-8 border-blue-500 relative overflow-hidden"><div class="absolute top-1 left-1 text-2xl transform -scale-x-100 drop-shadow-sm">🦖</div><div class="absolute top-7 right-1 text-xl drop-shadow-sm">🦕</div><div class="absolute top-1/2 left-3 text-[22px] drop-shadow-sm">🦖</div><div class="absolute bottom-3 right-1 text-2xl transform -scale-x-100 drop-shadow-sm">🦕</div><div class="absolute bottom-1 left-2 text-lg drop-shadow-sm">🦖</div><div class="absolute top-1/3 right-6 text-sm drop-shadow-sm">🦕</div></div>`
    },
    {
        id: 'tuyaux', name: 'Les tuyaux',
        defis: [{ id: 'tu1', text: 'Utiliser que les tuyaux verts', points: 5 }, { id: 'tu2', text: 'Utiliser que les tuyaux bleus', points: 10 }, { id: 'tu3', text: 'Lumières vertes et oranges', points: 20 }],
        preview: `<div class="absolute inset-0 bg-white w-full h-full border-x-8 border-teal-600 relative overflow-hidden"><div class="absolute top-3 left-4 w-2.5 h-2.5 rounded-full bg-green-500 shadow-[0_0_6px_rgba(34,197,94,0.9)]"></div><div class="absolute top-8 right-5 w-2.5 h-2.5 rounded-full bg-orange-500 shadow-[0_0_6px_rgba(249,115,22,0.9)]"></div><div class="absolute top-1/3 left-6 w-2.5 h-2.5 rounded-full bg-blue-500 shadow-[0_0_6px_rgba(59,130,246,0.9)]"></div><div class="absolute top-1/2 right-7 w-2.5 h-2.5 rounded-full bg-green-500 shadow-[0_0_6px_rgba(34,197,94,0.9)]"></div><div class="absolute bottom-6 left-5 w-2.5 h-2.5 rounded-full bg-red-500 shadow-[0_0_6px_rgba(239,68,68,0.9)]"></div><div class="absolute bottom-3 right-4 w-2.5 h-2.5 rounded-full bg-blue-500 shadow-[0_0_6px_rgba(59,130,246,0.9)]"></div></div>`
    },
    {
        id: 'gratteciel', name: 'Le gratte-ciel',
        defis: [{ id: 'g1', text: 'Utiliser que les fenêtres jaunes', points: 5 }, { id: 'g2', text: 'Utiliser que les fenêtres rouges', points: 10 }, { id: 'g3', text: 'Utiliser que les fenêtres bleues', points: 20 }],
        preview: `<div class="absolute inset-0 bg-black w-full h-full p-2 grid grid-cols-3 gap-1">${Array.from({ length: 15 }).map((_, i) => `<div class="w-full h-full rounded-xs ${i % 4 === 0 ? 'bg-yellow-400' : i % 7 === 0 ? 'bg-red-600' : i % 5 === 0 ? 'bg-blue-600' : 'bg-gray-900'}"></div>`).join('')}</div>`
    },
    {
        id: 'planetes', name: 'Les planètes',
        defis: [{ id: 'p1', text: 'Utiliser que les barres en bois', points: 5 }, { id: 'p2', text: 'Utiliser que les planètes', points: 10 }, { id: 'p3', text: 'Utiliser que les petites planètes', points: 20 }],
        preview: `<div class="absolute inset-0 bg-gray-950 w-full h-full border-x-4 border-pink-500 relative flex items-center justify-center"><div class="absolute top-3 left-2 w-8 h-8 rounded-full bg-amber-200/80 shadow-inner"></div><div class="absolute top-12 right-3 w-6 h-6 rounded-full bg-amber-100/70 shadow-inner"></div><div class="absolute bottom-4 left-5 w-9 h-9 rounded-full bg-amber-300/90 shadow-inner"></div></div>`
    },
    {
        id: 'engrenage', name: "L'engrenage",
        defis: [{ id: 'e1', text: 'Utiliser que les prises oranges', points: 5 }, { id: 'e2', text: 'Utiliser que les prises jaunes', points: 10 }, { id: 'e3', text: 'Oranges (pieds), jaunes (mains)', points: 20 }],
        preview: `<div class="absolute inset-0 bg-green-500 w-full h-full border-x-8 border-purple-700 flex flex-col items-center justify-around py-1"><div class="w-12 h-12 rounded-full bg-yellow-400 border-2 border-orange-500 shadow"></div><div class="w-12 h-12 rounded-full bg-orange-500 border-2 border-purple-800 shadow"></div></div>`
    },
    {
        id: 'rondin', name: 'Le rondin de la jungle',
        defis: [{ id: 'rj1', text: 'Mains: que les cordes du filet', points: 5 }, { id: 'rj2', text: 'Utiliser que les prises du rondin', points: 10 }, { id: 'rj3', text: 'Ne pas utiliser les mains sur le rondin', points: 20 }],
        preview: `<div class="absolute inset-0 bg-emerald-800 w-full h-full border-x-4 border-emerald-900 flex justify-center items-center"><div class="w-4 h-full bg-amber-800 rounded shadow-md border border-amber-950"></div></div>`
    },
    {
        id: 'echelle', name: "L'échelle de la jungle",
        defis: [{ id: 'ej1', text: 'Mains: cordes verticales échelle', points: 5 }, { id: 'ej2', text: 'Cordes verticales (filet et échelle) mains', points: 10 }, { id: 'ej3', text: 'Ne pas utiliser les doigts pour grimper', points: 20 }],
        preview: `<div class="absolute inset-0 bg-emerald-800 w-full h-full border-x-4 border-emerald-900 flex flex-col justify-evenly items-center p-2"><div class="w-8 h-full border-x-2 border-amber-900 flex flex-col justify-around"><div class="w-full h-1 bg-amber-700"></div><div class="w-full h-1 bg-amber-700"></div><div class="w-full h-1 bg-amber-700"></div><div class="w-full h-1 bg-amber-700"></div></div></div>`
    },
    {
        id: 'tornade', name: 'La tornade',
        defis: [{ id: 't1', text: 'Utiliser que les fentes', points: 5 }, { id: 't2', text: 'Utiliser que les fentes inversées', points: 10 }, { id: 't3', text: 'Ne pas utiliser les fentes', points: 20 }],
        preview: `<div class="absolute inset-0 bg-slate-900 w-full h-full flex flex-col justify-between py-1 px-3"><div class="w-full h-2 bg-red-500 transform -rotate-3"></div><div class="w-full h-2 bg-yellow-400 transform rotate-3"></div><div class="w-full h-2 bg-green-500 transform -rotate-2"></div><div class="w-full h-2 bg-blue-500 transform rotate-2"></div><div class="w-full h-2 bg-teal-400 transform -rotate-3"></div><div class="w-full h-2 bg-purple-600 transform rotate-3"></div><div class="w-full h-2 bg-pink-500 transform -rotate-2"></div></div>`
    }
];
const DEFAULT_ATELIERS = ATELIERS.map(atelier => ({
    ...atelier,
    defis: atelier.defis.map(defi => ({ ...defi }))
}));
const DIFF_GROUPES = {
    'facile': ['faceaface', 'zigzag', 'nuages', 'labyrinthe', 'gratteciel', 'echelle', 'tornade'],
    'moyen': ['faceaface', 'zigzag', 'nuages', 'labyrinthe', 'gratteciel', 'echelle', 'tornade', 'bambous', 'fissure', 'tangrams', 'dinosaures', 'rondin'],
    'difficile': ['faceaface', 'zigzag', 'nuages', 'labyrinthe', 'gratteciel', 'echelle', 'tornade', 'bambous', 'fissure', 'tangrams', 'dinosaures', 'rondin', 'haricot', 'chrono_gauche', 'diedre', 'tuyaux', 'planetes', 'engrenage', 'chrono_droit']
};
const LEVEL_KEYS = ['facile', 'moyen', 'difficile'];
const CHALLENGE_COLORS = {
    lavender: { label: 'Lavande', swatch: 'bg-violet-200', card: 'border-violet-200 bg-violet-50/90 text-violet-900', progress: 'bg-violet-300', completed: 'bg-violet-400', reward: 'bg-violet-100 text-violet-800' },
    mint: { label: 'Menthe', swatch: 'bg-emerald-200', card: 'border-emerald-200 bg-emerald-50/90 text-emerald-900', progress: 'bg-emerald-300', completed: 'bg-emerald-400', reward: 'bg-emerald-100 text-emerald-800' },
    peach: { label: 'Pêche', swatch: 'bg-orange-200', card: 'border-orange-200 bg-orange-50/90 text-orange-900', progress: 'bg-orange-300', completed: 'bg-orange-400', reward: 'bg-orange-100 text-orange-800' },
    sky: { label: 'Bleu ciel', swatch: 'bg-sky-200', card: 'border-sky-200 bg-sky-50/90 text-sky-900', progress: 'bg-sky-300', completed: 'bg-sky-400', reward: 'bg-sky-100 text-sky-800' },
    rose: { label: 'Rose poudré', swatch: 'bg-rose-200', card: 'border-rose-200 bg-rose-50/90 text-rose-900', progress: 'bg-rose-300', completed: 'bg-rose-400', reward: 'bg-rose-100 text-rose-800' },
    butter: { label: 'Vanille', swatch: 'bg-amber-200', card: 'border-amber-200 bg-amber-50/90 text-amber-900', progress: 'bg-amber-300', completed: 'bg-amber-400', reward: 'bg-amber-100 text-amber-800' }
};
const EVENT_INFO = {
    halloween: { label: "Halloween", icon: "ghost", emoji: "🎃" },
    christmas: { label: "Noël", icon: "snowflake", emoji: "🎄" },
    easter: { label: "Pâques", icon: "egg", emoji: "🐣" }
};
const DEFAULT_EVENTS = {
    halloween: {
        title: "Le Mystère d'Halloween",
        description: "Remplis toutes les cases des nombres cachés pour les ateliers de ce niveau, puis clique sur vérifier !",
        levels: Object.fromEntries(LEVEL_KEYS.map(level => [
            level,
            DIFF_GROUPES[level].map(atelierId => ({ atelierId, answer: REPONSES_HALLOWEEN[atelierId] }))
        ]))
    },
    christmas: { title: "Le défi de Noël", description: "Les énigmes de Noël seront bientôt disponibles.", levels: { facile: [], moyen: [], difficile: [] } },
    easter: { title: "Le défi de Pâques", description: "Les énigmes de Pâques seront bientôt disponibles.", levels: { facile: [], moyen: [], difficile: [] } }
};
const DEFAULT_APP_SETTINGS = {
    mode: 'classic',
    skin: 'classic',
    challengeEnabled: true,
    monthlyRewardsEnabled: false,
    monthlyRewards: [],
    workshops: {},
    events: DEFAULT_EVENTS
};
const VALID_MODES = ['classic', ...Object.keys(EVENT_INFO)];
const VALID_SKINS = ['classic', ...Object.keys(EVENT_INFO)];

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[character]);
}

function normalizeAppSettings(rawSettings) {
    const raw = rawSettings && typeof rawSettings === 'object' ? rawSettings : {};
    const configuredWorkshopIds = Array.isArray(raw.workshopIds)
        ? raw.workshopIds.filter(id => typeof id === 'string' && /^[a-zA-Z0-9_-]{1,80}$/.test(id))
        : DEFAULT_ATELIERS.map(atelier => atelier.id);
    const activeWorkshopIds = new Set(configuredWorkshopIds);
    const activeWorkshops = DEFAULT_ATELIERS
        .filter(atelier => activeWorkshopIds.has(atelier.id))
        .map(atelier => ({ ...atelier, defis: atelier.defis.map(defi => ({ ...defi })) }));
    ATELIERS.splice(0, ATELIERS.length, ...activeWorkshops);
    if (raw.workshops && typeof raw.workshops === 'object') {
        Object.entries(raw.workshops).forEach(([id, workshop]) => {
            if (!activeWorkshopIds.has(id) || ATELIERS.some(atelier => atelier.id === id)) return;
            if (!workshop || typeof workshop !== 'object') return;
            ATELIERS.push({
                id,
                name: typeof workshop.name === 'string' && workshop.name.trim() ? workshop.name.trim().slice(0, 80) : 'Nouvel atelier',
                defis: [],
                preview: '<div class="absolute inset-0 flex items-center justify-center bg-slate-200"><span class="text-4xl">🧗</span></div>'
            });
        });
    }
    const settings = {
        mode: VALID_MODES.includes(raw.mode) ? raw.mode : DEFAULT_APP_SETTINGS.mode,
        skin: VALID_SKINS.includes(raw.skin) ? raw.skin : DEFAULT_APP_SETTINGS.skin,
        challengeEnabled: typeof raw.challengeEnabled === 'boolean' ? raw.challengeEnabled : DEFAULT_APP_SETTINGS.challengeEnabled,
        monthlyRewardsEnabled: typeof raw.monthlyRewardsEnabled === 'boolean' ? raw.monthlyRewardsEnabled : DEFAULT_APP_SETTINGS.monthlyRewardsEnabled,
        monthlyRewards: [],
        workshopIds: ATELIERS.map(atelier => atelier.id),
        workshops: {},
        events: {}
    };

    const usedRewardIds = new Set();
    if (Array.isArray(raw.monthlyRewards)) {
        raw.monthlyRewards.slice(0, 20).forEach(reward => {
            if (!reward || typeof reward.id !== 'string' || !/^[a-zA-Z0-9_-]{1,80}$/.test(reward.id)
                || usedRewardIds.has(reward.id) || !Number.isInteger(Number(reward.points))
                || Number(reward.points) < 1 || Number(reward.points) > 100000
                || typeof reward.title !== 'string' || !reward.title.trim()) return;
            usedRewardIds.add(reward.id);
            settings.monthlyRewards.push({
                id: reward.id,
                points: Number(reward.points),
                title: reward.title.trim().slice(0, 80),
                description: typeof reward.description === 'string' ? reward.description.trim().slice(0, 240) : ''
            });
        });
    }

    const usedDefiIds = new Set();
    ATELIERS.forEach(atelier => {
        const custom = raw.workshops && raw.workshops[atelier.id];
        if (!custom || typeof custom !== 'object') {
            atelier.defis.forEach(defi => usedDefiIds.add(defi.id));
            return;
        }
        if (typeof custom.name === 'string' && custom.name.trim()) {
            atelier.name = custom.name.trim().slice(0, 80);
        }
        if (Array.isArray(custom.defis)) {
            const normalizedDefis = [];
            custom.defis.slice(0, 10).forEach(customDefi => {
                if (!customDefi || typeof customDefi.id !== 'string' || !/^[a-zA-Z0-9_-]{1,80}$/.test(customDefi.id)
                    || usedDefiIds.has(customDefi.id) || typeof customDefi.text !== 'string' || !customDefi.text.trim()) return;
                const rewardType = customDefi.rewardType === 'gift' ? 'gift' : 'points';
                const points = Number(customDefi.points);
                if (rewardType === 'points' && (!Number.isInteger(points) || points < 1 || points > 100)) return;
                usedDefiIds.add(customDefi.id);
                normalizedDefis.push({
                    id: customDefi.id,
                    text: customDefi.text.trim().slice(0, 160),
                    points: rewardType === 'points' ? points : 0,
                    color: Object.prototype.hasOwnProperty.call(CHALLENGE_COLORS, customDefi.color) ? customDefi.color : 'lavender',
                    rewardType,
                    rewardText: typeof customDefi.rewardText === 'string' ? customDefi.rewardText.trim().slice(0, 80) : ''
                });
            });
            if (normalizedDefis.length) atelier.defis = normalizedDefis;
        }
    });

    Object.keys(EVENT_INFO).forEach(eventKey => {
        const defaultEvent = DEFAULT_EVENTS[eventKey];
        const custom = raw.events && raw.events[eventKey] && typeof raw.events[eventKey] === 'object'
            ? raw.events[eventKey] : {};
        const event = {
            title: typeof custom.title === 'string' && custom.title.trim() ? custom.title.trim().slice(0, 100) : defaultEvent.title,
            description: typeof custom.description === 'string' ? custom.description.trim().slice(0, 300) : defaultEvent.description,
            levels: {}
        };
        LEVEL_KEYS.forEach(level => {
            const entries = custom.levels && Array.isArray(custom.levels[level]) ? custom.levels[level] : defaultEvent.levels[level];
            event.levels[level] = entries
                .filter(entry => entry && ATELIERS.some(atelier => atelier.id === entry.atelierId) && Number.isFinite(Number(entry.answer)))
                .slice(0, 30)
                .map(entry => ({ atelierId: entry.atelierId, answer: Number(entry.answer) }));
        });
        settings.events[eventKey] = event;
    });

    return settings;
}

function getWorkshopSettings() {
    return Object.fromEntries(ATELIERS.map(atelier => [atelier.id, {
        name: atelier.name,
        defis: atelier.defis.map(({ id, text, points, color, rewardType, rewardText }) => ({
            id, text, points, color: color || 'lavender',
            rewardType: rewardType || 'points',
            rewardText: rewardText || ''
        }))
    }]));
}

function getChallengeColor(defi) {
    return CHALLENGE_COLORS[defi.color] || CHALLENGE_COLORS.lavender;
}

function getChallengeRewardLabel(defi) {
    return defi.rewardType === 'gift'
        ? (defi.rewardText || '🎁 Cadeau')
        : `${defi.points} pts`;
}

function getAppSettingsPayload(settings = appSettings) {
    return {
        mode: settings.mode,
        skin: settings.skin,
        challengeEnabled: settings.challengeEnabled,
        monthlyRewardsEnabled: settings.monthlyRewardsEnabled,
        monthlyRewards: settings.monthlyRewards,
        workshopIds: ATELIERS.map(atelier => atelier.id),
        workshops: getWorkshopSettings(),
        events: settings.events
    };
}

function getAtelierPreview(atelier) {
    if (!workshopImagesReady) {
        return '<div class="absolute inset-0 animate-pulse bg-gray-200" aria-label="Chargement de la miniature"></div>';
    }
    const imageDataUrl = workshopImages[atelier.id];
    if (typeof imageDataUrl === 'string' && imageDataUrl.startsWith('data:image/')) {
        return `<img src="${escapeHtml(imageDataUrl)}" alt="${escapeHtml(atelier.name)}" class="absolute inset-0 h-full w-full object-cover" />`;
    }
    return atelier.preview;
}
