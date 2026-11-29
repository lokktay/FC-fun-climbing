'use strict';
// Skins : couleurs par thème, décors, personnages et habillage de la page d'énigmes.
// Les skins festifs (Noël, Halloween, Pâques) partagent les mêmes composants « fest-* »
// stylés dans css/styles.css (section « SKINS FESTIFS ») : chaque skin n'y définit
// que sa palette. Ici : textes, personnages SVG et composition des scènes (FEST_SKINS).

const THEME_STYLES = {
    classic: { page: 'bg-gray-50 text-gray-800', header: 'bg-white/90 shadow-[0_8px_28px_rgba(30,41,59,0.08)] backdrop-blur-xl border-b border-white', logo: 'bg-clip-text text-transparent bg-gradient-to-r from-violet-700 via-purple-600 to-teal-500', badge: 'bg-white border border-purple-100 text-purple-700 shadow-md shadow-purple-100/70', icon: 'mountain', accent: 'text-purple-600' },
    christmas: { page: 'fest-skin', header: 'fest-header', logo: 'fest-logo', badge: 'fest-badge', icon: 'snowflake', accent: 'fest-accent' },
    halloween: { page: 'fest-skin', header: 'fest-header', logo: 'fest-logo', badge: 'fest-badge', icon: 'ghost', accent: 'fest-accent' },
    easter: { page: 'fest-skin', header: 'fest-header', logo: 'fest-logo', badge: 'fest-badge', icon: 'egg', accent: 'fest-accent' }
};

function getActiveSkin() {
    return currentTab === 'admin' ? 'classic' : appSettings.skin;
}

// --- Page d'énigmes saisonnières ---
const EVENT_VERIFY_BASE = 'px-8 py-4 rounded-2xl font-black text-lg transition-all shadow-lg flex items-center gap-3';

// Habillage historique (sombre / orange), utilisé par le skin classique.
const EVENT_UI_DEFAULT = {
    iconWrap: 'w-20 h-20 bg-orange-600/20 border border-orange-500/40 rounded-full flex items-center justify-center mb-4',
    icon: 'w-10 h-10 text-orange-400',
    heading: 'text-3xl font-black text-orange-400 mb-2',
    text: 'text-slate-300 text-sm mb-8 max-w-md',
    level: (index, disabled) => {
        const color = ['emerald', 'amber', 'red'][index];
        return `flex-1 bg-slate-900 border-2 border-${color}-500/50 ${disabled ? 'opacity-40 cursor-not-allowed' : `hover:bg-${color}-950/30 active:scale-95`} text-${color}-400 font-black py-5 rounded-2xl shadow-lg transition text-lg flex items-center justify-center gap-2`;
    },
    levelMarks: ['🟢', '🟠', '🔴'],
    doneMedal: 'w-32 h-32 bg-orange-600 rounded-full flex items-center justify-center shadow-[0_0_50px_rgba(234,88,12,0.8)] mb-6 animate-bounce',
    doneTitle: 'text-4xl font-black text-orange-400 mb-4',
    doneText: 'text-slate-300 text-lg max-w-xl mb-8',
    doneName: 'font-bold text-orange-400',
    ticket: 'bg-slate-900 border-2 border-orange-500/50 p-6 rounded-3xl shadow-xl max-w-md w-full mb-8',
    ticketLabel: 'text-orange-300 font-bold mb-2',
    ticketCode: 'bg-slate-950 p-4 rounded-xl border border-orange-500/20 text-emerald-400 font-mono text-xl font-black tracking-wider',
    link: 'text-sm text-orange-400 underline hover:text-orange-300',
    backBtn: 'text-xs bg-slate-800 text-orange-400 px-3 py-2 rounded-xl font-bold border border-orange-500/30 hover:bg-slate-700 transition',
    banner: 'bg-gradient-to-r from-orange-900/60 to-purple-950/60 border border-orange-500/30 rounded-3xl p-6 mb-6 text-center shadow-lg',
    bannerTitle: 'text-2xl font-black text-orange-400 mb-2',
    bannerText: 'text-slate-300 text-sm',
    card: 'bg-slate-900 border rounded-2xl p-4 flex flex-col justify-between shadow-md',
    cardIdle: 'border-slate-800',
    cardCorrect: 'border-emerald-500 bg-emerald-950/20',
    cardError: 'border-red-500 bg-red-950/20',
    cardTitle: 'text-slate-100 font-bold text-sm mb-3',
    input: 'w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold text-center text-sm outline-none focus:border-orange-500',
    verifyOn: `${EVENT_VERIFY_BASE} bg-orange-600 text-white shadow-orange-900/50 hover:bg-orange-500 cursor-pointer active:scale-95`,
    verifyOff: `${EVENT_VERIFY_BASE} bg-slate-800 text-slate-500 cursor-not-allowed opacity-60`
};

const EVENT_UI_FEST = {
    iconWrap: 'fest-medallion w-20 h-20 mb-4',
    icon: 'w-10 h-10',
    heading: 'fest-display text-4xl mb-2',
    text: 'fest-on-bg text-sm mb-8 max-w-md',
    level: (index, disabled) => `fest-level fest-level--${LEVEL_KEYS[index]} flex-1 py-5 text-lg flex items-center justify-center gap-2 ${disabled ? 'opacity-40 cursor-not-allowed' : 'active:scale-95'}`,
    levelMarks: ['🟢', '🟠', '🔴'],
    doneMedal: 'fest-medallion fest-medallion--big w-32 h-32 mb-6',
    doneTitle: 'fest-display text-4xl mb-4',
    doneText: 'fest-on-bg text-lg max-w-xl mb-8',
    doneName: 'fest-highlight-text font-bold',
    ticket: 'fest-ticket p-6 max-w-md w-full mb-8',
    ticketLabel: 'fest-accent font-bold mb-2',
    ticketCode: 'fest-ticket-code p-4 font-mono text-xl font-black tracking-wider',
    link: 'fest-on-bg text-sm font-bold underline',
    backBtn: 'fest-ghost-btn text-xs px-3 py-2 font-bold',
    banner: 'fest-banner p-6 mb-6 text-center',
    bannerTitle: 'fest-display text-3xl mb-2',
    bannerText: 'fest-on-bg text-sm',
    card: 'fest-card p-4 flex flex-col justify-between',
    cardIdle: '',
    cardCorrect: 'fest-card--correct',
    cardError: 'fest-card--error',
    cardTitle: 'fest-ink font-bold text-sm mb-3',
    input: 'fest-input w-full px-3 py-2 font-bold text-center text-sm outline-none',
    verifyOn: `${EVENT_VERIFY_BASE} fest-primary-btn cursor-pointer active:scale-95`,
    verifyOff: `${EVENT_VERIFY_BASE} fest-primary-btn opacity-50 cursor-not-allowed`
};

function getEventUi(skin = getActiveSkin()) {
    const fest = FEST_SKINS[skin];
    return fest ? { ...EVENT_UI_FEST, levelMarks: fest.levelMarks } : EVENT_UI_DEFAULT;
}

// --- Illustrations du skin Noël (SVG en aplats, couleurs vives) ---
const XMAS_COLORS = {
    red: '#E3262E', redDark: '#B3121B', green: '#12A150', greenDark: '#0B6B36',
    gold: '#FFC93C', brown: '#8B5A2B', brownDark: '#6B3E1E', ink: '#1B1B1B'
};

function xmasSnowmanSvg(className = '') {
    const c = XMAS_COLORS;
    return `
        <svg class="${className}" viewBox="0 0 120 172" aria-hidden="true">
            <ellipse cx="60" cy="166" rx="46" ry="6" fill="#000" opacity=".12"/>
            <path d="M34 78 L8 60 M16 66 l-7-8 M86 78 L112 58 M103 65 l7-9" stroke="${c.brownDark}" stroke-width="4" stroke-linecap="round" fill="none"/>
            <circle cx="60" cy="128" r="38" fill="#fff"/>
            <path d="M28 146a38 38 0 0 0 66-4a44 44 0 0 1-66 4z" fill="#DCEBF5"/>
            <circle cx="60" cy="80" r="28" fill="#fff"/>
            <path d="M37 92a28 28 0 0 0 48-2a32 32 0 0 1-48 2z" fill="#DCEBF5"/>
            <circle cx="60" cy="70" r="3.2" fill="${c.ink}"/>
            <circle cx="60" cy="82" r="3.2" fill="${c.ink}"/>
            <circle cx="60" cy="94" r="3.2" fill="${c.ink}"/>
            <circle cx="60" cy="40" r="21" fill="#fff"/>
            <path d="M36 54q24 12 48 0v9q-24 12-48 0z" fill="${c.red}"/>
            <path d="M70 60l7 28 11-3-8-26z" fill="${c.red}"/>
            <path d="M72 70l9-2M74 78l9-2" stroke="#fff" stroke-width="2.2"/>
            <circle cx="53" cy="36" r="2.8" fill="${c.ink}"/>
            <circle cx="67" cy="36" r="2.8" fill="${c.ink}"/>
            <path d="M60 41l18 4-18 4z" fill="#FF8A1F"/>
            <circle cx="51" cy="48" r="1.6" fill="${c.ink}"/><circle cx="56" cy="50.5" r="1.6" fill="${c.ink}"/>
            <circle cx="62" cy="51" r="1.6" fill="${c.ink}"/><circle cx="67.5" cy="49" r="1.6" fill="${c.ink}"/>
            <rect x="36" y="18" width="48" height="6" rx="3" fill="${c.ink}"/>
            <rect x="44" y="-2" width="32" height="22" rx="3" fill="${c.ink}"/>
            <rect x="44" y="12" width="32" height="5" fill="${c.red}"/>
            <circle cx="72" cy="12" r="3.5" fill="${c.green}"/>
        </svg>`;
}

function xmasTreeSvg(className = '') {
    const c = XMAS_COLORS;
    return `
        <svg class="${className}" viewBox="0 -10 100 150" aria-hidden="true">
            <rect x="44" y="118" width="12" height="18" rx="2" fill="${c.brown}"/>
            <path d="M50 54L96 122H4Z" fill="${c.greenDark}"/>
            <path d="M50 54L96 122H50Z" fill="#0A5C2E"/>
            <path d="M50 26L86 82H14Z" fill="${c.green}"/>
            <path d="M50 26L86 82H50Z" fill="${c.greenDark}"/>
            <path d="M50 4L76 46H24Z" fill="#1DBF62"/>
            <path d="M50 4L76 46H50Z" fill="${c.green}"/>
            <path d="M4 122q8-7 16 0q8-7 16 0q8-7 14 0q8-7 16 0q8-7 15 0q8-7 15 0" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/>
            <path d="M14 82q6-6 12 0q6-6 12 0q6-6 12 0q6-6 12 0q6-6 12 0q6-6 12 0" stroke="#fff" stroke-width="4.5" stroke-linecap="round" fill="none"/>
            <path d="M24 46q5-5 10 0q5-5 10 0q5-5 10 0q5-5 10 0q5-5 12 0" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/>
            <circle cx="40" cy="66" r="4.5" fill="${c.red}"/><circle cx="62" cy="72" r="4.5" fill="${c.gold}"/>
            <circle cx="30" cy="104" r="5" fill="${c.gold}"/><circle cx="54" cy="100" r="5" fill="${c.red}"/>
            <circle cx="76" cy="108" r="5" fill="#fff"/><circle cx="50" cy="36" r="4" fill="${c.red}"/>
            <path d="M50-8l3.6 7.6 8.4 1-6.2 5.8 1.6 8.3L50 10.6 42.6 14.7l1.6-8.3L38 .6l8.4-1z" fill="${c.gold}" stroke="#E0A800" stroke-width="1"/>
        </svg>`;
}

function xmasGiftsSvg(className = '') {
    const c = XMAS_COLORS;
    return `
        <svg class="${className}" viewBox="-4 0 128 70" aria-hidden="true">
            <rect x="0" y="26" width="46" height="42" rx="3" fill="${c.red}"/>
            <rect x="-2" y="18" width="50" height="11" rx="2" fill="${c.redDark}"/>
            <rect x="19" y="18" width="8" height="50" fill="${c.gold}"/>
            <ellipse cx="16" cy="13" rx="8" ry="5" fill="none" stroke="${c.gold}" stroke-width="3.5"/>
            <ellipse cx="30" cy="13" rx="8" ry="5" fill="none" stroke="${c.gold}" stroke-width="3.5"/>
            <rect x="50" y="36" width="38" height="32" rx="3" fill="${c.green}"/>
            <rect x="48" y="29" width="42" height="9" rx="2" fill="${c.greenDark}"/>
            <rect x="65" y="29" width="8" height="39" fill="#fff"/>
            <ellipse cx="63" cy="25" rx="6" ry="4" fill="none" stroke="#fff" stroke-width="3"/>
            <ellipse cx="75" cy="25" rx="6" ry="4" fill="none" stroke="#fff" stroke-width="3"/>
            <rect x="92" y="47" width="28" height="21" rx="2" fill="${c.gold}"/>
            <rect x="90" y="42" width="32" height="7" rx="2" fill="#F2AE14"/>
            <rect x="103" y="42" width="6" height="26" fill="${c.red}"/>
        </svg>`;
}

function xmasSleighSvg(className = '') {
    const c = XMAS_COLORS;
    const deer = x => `
        <g transform="translate(${x} 30)">
            <path d="M18 48L4 60M25 50L14 64M44 50L58 60M50 47L64 54" stroke="#7A4A1F" stroke-width="4.5" stroke-linecap="round"/>
            <ellipse cx="34" cy="40" rx="25" ry="12.5" fill="#A0682F"/>
            <ellipse cx="34" cy="45" rx="16" ry="6" fill="#DDAE72"/>
            <path d="M50 34L62 15L69 19L58 41Z" fill="#A0682F"/>
            <ellipse cx="67" cy="15" rx="10.5" ry="7.5" fill="#A0682F"/>
            <ellipse cx="75" cy="17" rx="5" ry="4" fill="#DDAE72"/>
            <circle cx="79.5" cy="16" r="2.6" fill="#3B2412"/>
            <circle cx="67" cy="12" r="1.7" fill="${c.ink}"/>
            <path d="M61 9l-7-4 4 8z" fill="#7A4A1F"/>
            <path d="M63 8L58-4M59 1l-6-5M68 8l4-12M71 0l6-4" stroke="${c.brownDark}" stroke-width="2.6" stroke-linecap="round" fill="none"/>
            <circle cx="9" cy="35" r="4" fill="#fff"/>
            <path d="M45 29q5 11 0 23" stroke="${c.red}" stroke-width="5" fill="none"/>
            <circle cx="47" cy="44" r="3.4" fill="${c.gold}"/>
        </g>`;
    return `
        <svg class="${className}" viewBox="0 -14 410 130" aria-hidden="true">
            <g fill="${c.gold}">
                <circle cx="6" cy="60" r="2"/><circle cx="18" cy="50" r="2.6"/><circle cx="14" cy="72" r="1.6"/><circle cx="30" cy="62" r="2"/>
            </g>
            <path d="M120 55L237 70L323 70" stroke="${c.brownDark}" stroke-width="1.6" fill="none"/>
            ${deer(192)}${deer(278)}
            <rect x="52" y="30" width="22" height="22" rx="2" fill="${c.green}"/><rect x="60" y="30" width="6" height="22" fill="#fff"/>
            <rect x="40" y="38" width="16" height="16" rx="2" fill="${c.gold}"/><rect x="46" y="38" width="5" height="16" fill="${c.red}"/>
            <circle cx="96" cy="52" r="19" fill="${c.red}"/>
            <rect x="80" y="52" width="34" height="6" rx="3" fill="${c.ink}"/>
            <path d="M104 46L119 54" stroke="${c.red}" stroke-width="8" stroke-linecap="round"/>
            <circle cx="120" cy="55" r="4.5" fill="${c.ink}"/>
            <circle cx="98" cy="26" r="11" fill="#FFD3B0"/>
            <path d="M86 28q12 26 26 0q-1 16-13 19q-12-3-13-19z" fill="#fff"/>
            <circle cx="102" cy="24" r="1.6" fill="${c.ink}"/>
            <circle cx="106" cy="28" r="2.2" fill="#F2A08A"/>
            <path d="M86 20Q90 2 110 10L112 18Z" fill="${c.red}"/>
            <circle cx="84" cy="10" r="4.5" fill="#fff"/>
            <rect x="86" y="16" width="27" height="6" rx="3" fill="#fff"/>
            <path d="M30 52q0 36 30 36h72q24 0 30-40h-14q-5 22-22 22H74l-8-18z" fill="${c.red}"/>
            <path d="M30 52h36l8 18h52q17 0 22-22" stroke="${c.gold}" stroke-width="3.5" fill="none" stroke-linejoin="round"/>
            <path d="M48 88v14M128 88v14" stroke="${c.gold}" stroke-width="4"/>
            <path d="M22 102h122q18 0 24-16" stroke="${c.gold}" stroke-width="5" stroke-linecap="round" fill="none"/>
        </svg>`;
}


// --- Illustrations du skin Halloween ---
const HW_COLORS = { orange: '#FF7A00', orangeDark: '#D45A00', glow: '#FFD23F', purple: '#7C3AED', purpleDeep: '#3C096C', lime: '#84CC16', witch: '#8BD86A', ink: '#1B1B1B' };

function hwPumpkinSvg(className = '') {
    const c = HW_COLORS;
    return `
        <svg class="${className}" viewBox="0 0 100 92" aria-hidden="true">
            <ellipse cx="50" cy="88" rx="40" ry="4" fill="#000" opacity=".22"/>
            <path d="M56 10q12-8 20 2" stroke="#3F8F1F" stroke-width="3" fill="none" stroke-linecap="round"/>
            <path d="M46 16q1-12 13-15l2 5q-8 3-8 11z" fill="#3F8F1F"/>
            <ellipse cx="30" cy="52" rx="24" ry="33" fill="${c.orangeDark}"/>
            <ellipse cx="70" cy="52" rx="24" ry="33" fill="${c.orangeDark}"/>
            <ellipse cx="50" cy="52" rx="26" ry="36" fill="${c.orange}"/>
            <ellipse cx="40" cy="36" rx="5" ry="13" fill="#FFA04D" opacity=".7"/>
            <path d="M30 44l9-13 9 13z" fill="${c.glow}"/>
            <path d="M52 44l9-13 9 13z" fill="${c.glow}"/>
            <path d="M46 54l4-6 4 6z" fill="${c.glow}"/>
            <path d="M26 60Q50 84 74 60L66 64L62 58L56 64L50 58L44 64L38 58L34 64Z" fill="${c.glow}"/>
        </svg>`;
}

function hwGhostSvg(className = '') {
    return `
        <svg class="${className}" viewBox="-8 0 96 100" aria-hidden="true">
            <path d="M10 48q-12 2-12 16M70 48q12 2 12 16" stroke="#fff" stroke-width="9" stroke-linecap="round" fill="none"/>
            <path d="M40 4C20 4 8 20 8 40v52l10-8 10 8 12-8 12 8 10-8 10 8V40C72 20 60 4 40 4z" fill="#fff"/>
            <path d="M58 12c9 7 14 16 14 28v52l-10-8V40c0-11-1-19-4-28z" fill="#E4DCF5"/>
            <ellipse cx="29" cy="40" rx="6" ry="9" fill="#1B1B1B"/><ellipse cx="51" cy="40" rx="6" ry="9" fill="#1B1B1B"/>
            <circle cx="31" cy="36" r="2.2" fill="#fff"/><circle cx="53" cy="36" r="2.2" fill="#fff"/>
            <ellipse cx="40" cy="60" rx="7" ry="9" fill="#1B1B1B"/>
            <circle cx="20" cy="53" r="4.5" fill="#FFB3D1" opacity=".85"/><circle cx="60" cy="53" r="4.5" fill="#FFB3D1" opacity=".85"/>
        </svg>`;
}

function hwBatSvg(className = '') {
    return `
        <svg class="${className}" viewBox="0 0 64 32" aria-hidden="true">
            <path fill="currentColor" d="M32 10c3 0 5 2 5 5 4-4 10-8 18-8-2 4-2 8 0 12-4-2-8-1-10 3-2-3-6-4-9-2-1 3-2 5-4 5s-3-2-4-5c-3-2-7-1-9 2-2-4-6-5-10-3 2-4 2-8 0-12 8 0 14 4 18 8 0-3 2-5 5-5z"/>
            <path fill="currentColor" d="M29 11l-1-5 3 3zM35 11l1-5-3 3z"/>
            <circle cx="30" cy="15" r="1.3" fill="#FFD23F"/><circle cx="34" cy="15" r="1.3" fill="#FFD23F"/>
        </svg>`;
}

function hwTombSvg(className = '') {
    return `
        <svg class="${className}" viewBox="0 0 80 92" aria-hidden="true">
            <path d="M14 88V34C14 16 26 6 40 6s26 10 26 28v54z" fill="#B3ADC6"/>
            <path d="M54 10c8 5 12 13 12 24v54H56V34c0-10-1-18-2-24z" fill="#8F88A8"/>
            <text x="40" y="44" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="15" fill="#5B5670">R.I.P</text>
            <path d="M28 58h24M28 67h18" stroke="#8F88A8" stroke-width="3" stroke-linecap="round"/>
            <path d="M4 92L8 78L12 92L16 81L20 92H60L64 80L68 92L72 76L76 92Z" fill="${HW_COLORS.lime}"/>
        </svg>`;
}

function hwWitchSvg(className = '') {
    const c = HW_COLORS;
    return `
        <svg class="${className}" viewBox="0 -24 200 114" aria-hidden="true">
            <g fill="${c.orange}"><circle cx="4" cy="52" r="2"/><circle cx="14" cy="42" r="2.6"/><circle cx="10" cy="64" r="1.6"/><circle cx="22" cy="54" r="2"/></g>
            <path d="M40 66L190 56" stroke="#8B5A2B" stroke-width="5" stroke-linecap="round"/>
            <path d="M44 60L6 48L2 66L8 84L44 72Z" fill="#E0A63A"/>
            <path d="M8 54L42 64M5 66L42 67M8 78L42 70" stroke="#B57F1F" stroke-width="2"/>
            <rect x="40" y="58" width="8" height="16" rx="2" fill="${c.purple}"/>
            <path d="M96 30Q70 36 54 62L96 58Z" fill="${c.purple}"/>
            <path d="M92 26H122L130 60H88Z" fill="${c.purpleDeep}"/>
            <path d="M116 58L136 74" stroke="${c.purpleDeep}" stroke-width="7" stroke-linecap="round"/>
            <ellipse cx="140" cy="76" rx="8" ry="4.5" fill="${c.ink}"/>
            <path d="M118 34L140 56" stroke="${c.purpleDeep}" stroke-width="7" stroke-linecap="round"/>
            <circle cx="141" cy="57" r="4.5" fill="${c.witch}"/>
            <path d="M98 14Q90 30 100 38M104 12Q98 28 108 34" stroke="${c.orange}" stroke-width="5" stroke-linecap="round" fill="none"/>
            <circle cx="110" cy="14" r="11" fill="${c.witch}"/>
            <path d="M119 14l9 4-9 2z" fill="#79C95A"/>
            <circle cx="114" cy="11" r="1.8" fill="${c.ink}"/>
            <path d="M112 21q4 3 7 0" stroke="${c.ink}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
            <ellipse cx="108" cy="4" rx="20" ry="4.5" fill="${c.ink}"/>
            <path d="M96 3L106-20Q112-24 122-16L114-14L120 3Z" fill="${c.ink}"/>
            <path d="M98-1H119L120 3H96Z" fill="${c.purple}"/>
            <rect x="106" y="-2" width="5" height="5" fill="${c.glow}"/>
            <path d="M156 48q-10-2-8-12q2-6 6-4" stroke="${c.ink}" stroke-width="3" fill="none" stroke-linecap="round"/>
            <ellipse cx="166" cy="50" rx="11" ry="8" fill="${c.ink}"/>
            <circle cx="177" cy="42" r="7" fill="${c.ink}"/>
            <path d="M172 37l1-7 4 5zM180 36l3-6 1 7z" fill="${c.ink}"/>
            <circle cx="176" cy="41" r="1.4" fill="${c.glow}"/><circle cx="180" cy="41" r="1.4" fill="${c.glow}"/>
        </svg>`;
}

// --- Illustrations du skin Pâques ---
const EA_COLORS = { pink: '#FF4FA3', yellow: '#FFE14D', sky: '#4FC3F7', green: '#22C55E', greenDark: '#16A34A', purple: '#A78BFA', ink: '#1B1B1B', blush: '#FFB3D1' };

function eaBunnySvg(className = '') {
    const c = EA_COLORS;
    return `
        <svg class="${className}" viewBox="0 0 100 126" aria-hidden="true">
            <ellipse cx="50" cy="121" rx="30" ry="4" fill="#000" opacity=".15"/>
            <ellipse cx="38" cy="24" rx="8.5" ry="22" fill="#fff" stroke="#E2DCEC" stroke-width="1.5" transform="rotate(-12 38 24)"/>
            <ellipse cx="38" cy="26" rx="4" ry="15" fill="${c.blush}" transform="rotate(-12 38 26)"/>
            <ellipse cx="62" cy="24" rx="8.5" ry="22" fill="#fff" stroke="#E2DCEC" stroke-width="1.5" transform="rotate(12 62 24)"/>
            <ellipse cx="62" cy="26" rx="4" ry="15" fill="${c.blush}" transform="rotate(12 62 26)"/>
            <ellipse cx="50" cy="92" rx="30" ry="26" fill="#fff" stroke="#E2DCEC" stroke-width="1.5"/>
            <ellipse cx="34" cy="116" rx="11" ry="6" fill="#fff" stroke="#E2DCEC" stroke-width="1.5"/>
            <ellipse cx="66" cy="116" rx="11" ry="6" fill="#fff" stroke="#E2DCEC" stroke-width="1.5"/>
            <circle cx="50" cy="56" r="22" fill="#fff" stroke="#E2DCEC" stroke-width="1.5"/>
            <circle cx="38" cy="64" r="4" fill="${c.blush}"/><circle cx="62" cy="64" r="4" fill="${c.blush}"/>
            <circle cx="42" cy="54" r="3.4" fill="${c.ink}"/><circle cx="58" cy="54" r="3.4" fill="${c.ink}"/>
            <circle cx="43.2" cy="52.8" r="1.1" fill="#fff"/><circle cx="59.2" cy="52.8" r="1.1" fill="#fff"/>
            <path d="M46 61h8l-4 4z" fill="${c.pink}"/>
            <path d="M50 65q-3 4-6 2M50 65q3 4 6 2" stroke="${c.ink}" stroke-width="1.5" fill="none" stroke-linecap="round"/>
            <path d="M50 79l-10-6v12zM50 79l10-6v12z" fill="${c.green}"/><circle cx="50" cy="79" r="3" fill="${c.greenDark}"/>
            <ellipse cx="50" cy="99" rx="9" ry="11" fill="${c.yellow}"/>
            <path d="M42 98l4-3 4 3 4-3 4 3" stroke="${c.pink}" stroke-width="2.5" fill="none"/>
            <circle cx="40" cy="98" r="5.5" fill="#fff" stroke="#E2DCEC" stroke-width="1.5"/>
            <circle cx="60" cy="98" r="5.5" fill="#fff" stroke="#E2DCEC" stroke-width="1.5"/>
        </svg>`;
}

function eaEggShape(c1, c2, c3) {
    return `
        <path d="M30 2C46 2 58 30 58 48C58 64 46 74 30 74S2 64 2 48C2 30 14 2 30 2Z" fill="${c1}"/>
        <path d="M8 36l7-5 7 5 7-5 7 5 7-5 7 5" stroke="${c2}" stroke-width="5" fill="none" stroke-linejoin="round"/>
        <path d="M4 52h52" stroke="${c3}" stroke-width="4"/>
        <circle cx="23" cy="20" r="3" fill="${c3}"/><circle cx="37" cy="20" r="3" fill="${c3}"/>
        <circle cx="17" cy="62" r="3" fill="${c2}"/><circle cx="30" cy="65" r="3" fill="${c2}"/><circle cx="43" cy="62" r="3" fill="${c2}"/>
        <ellipse cx="19" cy="30" rx="4" ry="9" fill="#fff" opacity=".35"/>`;
}

function eaEggSvg(className = '', colors = [EA_COLORS.pink, EA_COLORS.yellow, '#fff']) {
    return `<svg class="${className}" viewBox="0 0 60 76" aria-hidden="true">${eaEggShape(...colors)}</svg>`;
}

function eaEggsSvg(className = '') {
    const c = EA_COLORS;
    return `
        <svg class="${className}" viewBox="0 0 130 84" aria-hidden="true">
            <g transform="translate(0 14) scale(.9)">${eaEggShape(c.pink, c.yellow, '#fff')}</g>
            <g transform="translate(70 18) scale(.82)">${eaEggShape(c.yellow, c.green, c.pink)}</g>
            <g transform="translate(36 4)">${eaEggShape(c.sky, '#fff', c.pink)}</g>
            <path d="M0 84L5 72L9 84L14 74L18 84H112L116 72L121 84L126 75L130 84Z" fill="${c.greenDark}"/>
        </svg>`;
}

function eaChickSvg(className = '') {
    const c = EA_COLORS;
    return `
        <svg class="${className}" viewBox="0 0 80 84" aria-hidden="true">
            <ellipse cx="40" cy="80" rx="26" ry="3.5" fill="#000" opacity=".15"/>
            <circle cx="40" cy="50" r="22" fill="#FFD93D"/>
            <ellipse cx="20" cy="48" rx="6" ry="10" fill="#FFC400" transform="rotate(25 20 48)"/>
            <ellipse cx="60" cy="48" rx="6" ry="10" fill="#FFC400" transform="rotate(-25 60 48)"/>
            <circle cx="40" cy="28" r="15" fill="#FFD93D"/>
            <path d="M38 13q2-8 7-6q-4 2-2 6z" fill="#FFC400"/>
            <circle cx="34" cy="26" r="2.5" fill="${c.ink}"/><circle cx="46" cy="26" r="2.5" fill="${c.ink}"/>
            <circle cx="30" cy="32" r="3" fill="${c.blush}"/><circle cx="50" cy="32" r="3" fill="${c.blush}"/>
            <path d="M36 31l4 5 4-5z" fill="#FF8A1F"/>
            <path d="M14 52L20 46L26 52L32 46L38 52L44 46L50 52L56 46L62 52L66 48V66Q40 86 14 66Z" fill="#fff" stroke="#E2DCEC" stroke-width="1.5"/>
            <circle cx="28" cy="64" r="2.5" fill="${c.sky}"/><circle cx="40" cy="68" r="2.5" fill="${c.pink}"/><circle cx="52" cy="64" r="2.5" fill="${c.sky}"/>
        </svg>`;
}

function eaTulipShape(color) {
    return `
        <path d="M20 40V94" stroke="#16A34A" stroke-width="4"/>
        <path d="M20 82Q4 72 6 54Q16 64 20 76z" fill="#22C55E"/>
        <path d="M20 88Q36 78 34 60Q24 70 20 82z" fill="#16A34A"/>
        <path d="M8 18L14 26L20 12L26 26L32 18V32Q32 44 20 44Q8 44 8 32Z" fill="${color}"/>
        <ellipse cx="14" cy="32" rx="2.5" ry="6" fill="#fff" opacity=".35"/>`;
}

function eaTulipsSvg(className = '') {
    const c = EA_COLORS;
    return `
        <svg class="${className}" viewBox="0 0 100 100" aria-hidden="true">
            <g transform="translate(0 6)">${eaTulipShape(c.pink)}</g>
            <g transform="translate(60 8)">${eaTulipShape(c.purple)}</g>
            <g transform="translate(30 0)">${eaTulipShape(c.yellow)}</g>
        </svg>`;
}

// --- Motifs flottants sur les côtés ---
const FEST_FLAKES = {
    christmas: `<g stroke="currentColor" stroke-width="2.6" stroke-linecap="round" fill="none"><path d="M24 3v42M5.8 13.5l36.4 21M5.8 34.5l36.4-21"/><path d="M18 7l6 5 6-5M18 41l6-5 6 5M6 20l8-1.5-2.5-7.5M42 28l-8 1.5 2.5 7.5M6 28l8 1.5-2.5 7.5M42 20l-8-1.5 2.5-7.5"/></g>`,
    halloween: `<path fill="currentColor" d="M24 18c2 0 3.5 1.5 3.5 3.5 3-3 7-5.5 13-5.5-1.5 3-1.5 6 0 9-3-1.5-6-.7-7.5 2.3-1.5-2.3-4.5-3-6.5-1.5-.7 2.2-1.5 3.7-2.5 3.7s-1.8-1.5-2.5-3.7c-2-1.5-5-.8-6.5 1.5-1.5-3-4.5-3.8-7.5-2.3 1.5-3 1.5-6 0-9 6 0 10 2.5 13 5.5 0-2 1.5-3.5 3.5-3.5z"/>`,
    easter: `<g fill="currentColor"><circle cx="24" cy="12" r="8"/><circle cx="35" cy="20" r="8"/><circle cx="31" cy="34" r="8"/><circle cx="17" cy="34" r="8"/><circle cx="13" cy="20" r="8"/></g><circle cx="24" cy="24" r="6" fill="#FFE14D"/>`
};

// --- Composition de chaque skin festif ---
// hero : personnages de la bannière, de droite à gauche (positions .fest-hero-a à -d).
// ground : décor du bas de l'écran (positions .fest-ground-a à -f).
const FEST_SKINS = {
    christmas: {
        fonts: ['Lilita+One'],
        kicker: 'Climb Up · Spécial Noël',
        greeting: 'Joyeux Noël',
        sub: 'Grimpe, relève les défis et remplis ta hotte de points 🎁',
        levelMarks: ['⛄', '🦌', '🎅'],
        traveler: () => xmasSleighSvg('fest-traveler-art'),
        hero: () => [xmasTreeSvg('fest-hero-d'), xmasTreeSvg('fest-hero-c'), xmasGiftsSvg('fest-hero-b'), xmasSnowmanSvg('fest-hero-a')],
        ground: () => [xmasTreeSvg('fest-ground-a'), xmasTreeSvg('fest-ground-b'), xmasSnowmanSvg('fest-ground-c'), xmasTreeSvg('fest-ground-d'), xmasGiftsSvg('fest-ground-e'), xmasTreeSvg('fest-ground-f')]
    },
    halloween: {
        fonts: ['Lilita+One', 'Creepster'],
        kicker: 'Climb Up · Spécial Halloween',
        greeting: 'Joyeux Halloween',
        sub: "Grimpe si tu l'oses… et récolte un max de points 🍬",
        levelMarks: ['🎃', '👻', '🧙'],
        traveler: () => hwWitchSvg('fest-traveler-art'),
        hero: () => [hwBatSvg('fest-hero-bat fest-hero-bat--1'), hwBatSvg('fest-hero-bat fest-hero-bat--2'), hwPumpkinSvg('fest-hero-d'), hwTombSvg('fest-hero-c'), hwGhostSvg('fest-hero-b fest-floaty'), hwPumpkinSvg('fest-hero-a')],
        ground: () => [hwPumpkinSvg('fest-ground-a'), hwTombSvg('fest-ground-b'), hwGhostSvg('fest-ground-c fest-floaty'), hwTombSvg('fest-ground-d'), hwPumpkinSvg('fest-ground-e'), hwPumpkinSvg('fest-ground-f')]
    },
    easter: {
        fonts: ['Lilita+One'],
        kicker: 'Climb Up · Spécial Pâques',
        greeting: 'Joyeuses Pâques',
        sub: 'Grimpe, relève les défis et pars à la chasse aux points 🥚',
        levelMarks: ['🐣', '🐰', '🥚'],
        traveler: () => eaBunnySvg('fest-traveler-art'),
        hero: () => [eaEggSvg('fest-hero-d', [EA_COLORS.purple, EA_COLORS.yellow, '#fff']), eaTulipsSvg('fest-hero-c'), eaEggsSvg('fest-hero-b'), eaChickSvg('fest-hero-a')],
        ground: () => [eaTulipsSvg('fest-ground-a'), eaEggSvg('fest-ground-b'), eaBunnySvg('fest-ground-c'), eaTulipsSvg('fest-ground-d'), eaEggsSvg('fest-ground-e'), eaChickSvg('fest-ground-f')]
    }
};

function isFestiveSkin(skin) {
    return Object.prototype.hasOwnProperty.call(FEST_SKINS, skin);
}

// Polices d'affichage des skins festifs, chargées seulement quand le skin est utilisé.
function ensureFestFont(skin) {
    const fest = FEST_SKINS[skin];
    if (!fest || document.getElementById(`fest-font-${skin}`)) return;
    const link = document.createElement('link');
    link.id = `fest-font-${skin}`;
    link.rel = 'stylesheet';
    link.href = `https://fonts.googleapis.com/css2?${fest.fonts.map(family => `family=${family}`).join('&')}&display=swap`;
    document.head.appendChild(link);
}

function getFestGarland() {
    return `<div class="fest-garland" aria-hidden="true">${'<span></span>'.repeat(48)}</div>`;
}

// Bannière illustrée affichée en haut de chaque page d'un skin festif.
// render() recrée la bannière à chaque mise à jour : le retard d'animation calé sur
// l'horloge évite que le personnage reparte du bord à chaque fois.
// FEST_TRAVELER_LOOP_MS doit rester égal à la durée de .fest-traveler dans css/styles.css.
const FEST_TRAVELER_LOOP_MS = 14000;
function getFestHero(skin) {
    const fest = FEST_SKINS[skin];
    if (!fest) return '';
    const name = pseudo ? escapeHtml(pseudo) : '';
    return `
        <section class="fest-hero" aria-label="${fest.greeting}">
            <div class="fest-hero-glow" aria-hidden="true"></div>
            <div class="fest-traveler" style="animation-delay:-${(Date.now() % FEST_TRAVELER_LOOP_MS) / 1000}s" aria-hidden="true">${fest.traveler()}</div>
            <div class="fest-hero-text">
                <p class="fest-hero-kicker">${fest.kicker}</p>
                <h2 class="fest-hero-title">${fest.greeting}${name ? `, ${name}` : ''}&nbsp;!</h2>
                <p class="fest-hero-sub">${fest.sub}</p>
            </div>
            <svg class="fest-hero-hills" viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true">
                <path class="h1" d="M0 64Q200 18 420 58T840 46T1200 52V120H0Z"/>
                <path class="h2" d="M0 96Q300 58 600 86T1200 78V120H0Z"/>
            </svg>
            ${fest.hero().join('')}
        </section>
    `;
}

function getFestDecor(skin) {
    const fest = FEST_SKINS[skin];
    const flakes = [
        'top-[22rem] left-[3%] w-10', 'top-[40rem] right-[4%] w-14', 'top-[62rem] left-[6%] w-12',
        'top-[86rem] right-[7%] w-10', 'top-[110rem] left-[4%] w-14', 'top-[134rem] right-[5%] w-12'
    ];
    return `
        <div class="fest-particles fest-particles--far"></div>
        <div class="fest-particles fest-particles--near"></div>
        ${flakes.map((position, index) => `<svg class="fest-flake ${position}" style="animation-delay:${-index * 1.7}s" viewBox="0 0 48 48">${FEST_FLAKES[skin]}</svg>`).join('')}
        <div class="fest-ground">
            <svg class="fest-ground-hills" viewBox="0 0 1440 140" preserveAspectRatio="none">
                <path class="h1" d="M0 70Q240 20 520 62T1040 50T1440 58V140H0Z"/>
                <path class="h2" d="M0 104Q360 62 720 96T1440 88V140H0Z"/>
            </svg>
            ${fest.ground().join('')}
        </div>
    `;
}

// --- Décor de fond de chaque skin ---
function getSeasonalDecor(skin) {
    return isFestiveSkin(skin) ? getFestDecor(skin) : '';
}
