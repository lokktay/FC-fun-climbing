'use strict';
// Illustrations du jeu de Noël : les trois lutins farceurs et le Père Noël (SVG en aplats).

const NOEL_LUTIN_STYLES = {
    pepin: { tunic: '#12A150', dark: '#0B6B36', stripe: '#E3262E', hair: '#8B5A2B' },
    grelot: { tunic: '#E3262E', dark: '#B3121B', stripe: '#12A150', hair: '#E8B33A' },
    paillette: { tunic: '#8B5CF6', dark: '#6D28D9', stripe: '#FFC93C', hair: '#F2793A' }
};

function noelStarPath(x, y, r) {
    return `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`;
}

function noelLutinSvg(id, className = '') {
    const s = NOEL_LUTIN_STYLES[id];
    const skin = '#FFD9B8';
    const ink = '#1B1B1B';
    const gold = '#FFC93C';

    const pigtails = id === 'paillette' ? `
        <circle cx="38" cy="96" r="10" fill="${s.hair}"/><circle cx="102" cy="96" r="10" fill="${s.hair}"/>
        <path d="M40 84l-8-4v10zM100 84l8-4v10z" fill="${s.stripe}"/>` : '';
    const sparkles = id === 'paillette' ? `
        <g fill="${gold}">
            <path d="${noelStarPath(18, 44, 8)}"/><path d="${noelStarPath(126, 62, 7)}"/>
            <path d="${noelStarPath(14, 118, 6)}"/><path d="${noelStarPath(124, 132, 8)}"/>
        </g>` : '';
    const hatTip = id === 'grelot'
        ? `<path d="M114 32Q114 22 122 22Q130 22 130 32L133 38H111Z" fill="${gold}"/><circle cx="122" cy="40" r="2.6" fill="#B57F1F"/>`
        : `<circle cx="122" cy="30" r="9" fill="#fff"/>`;
    const shoeBells = id === 'grelot'
        ? `<circle cx="33" cy="166" r="4" fill="${gold}"/><circle cx="107" cy="166" r="4" fill="${gold}"/>`
        : `<circle cx="33" cy="166" r="3.5" fill="#fff"/><circle cx="107" cy="166" r="3.5" fill="#fff"/>`;
    const cookie = id === 'pepin' ? `
        <circle cx="26" cy="146" r="12" fill="#C98A4B"/>
        <circle cx="22" cy="142" r="2" fill="#5C3A1E"/><circle cx="30" cy="148" r="2" fill="#5C3A1E"/><circle cx="24" cy="151" r="1.8" fill="#5C3A1E"/>
        <path d="M34 138a5 5 0 0 0 4 6" stroke="#FFF7E0" stroke-width="3" fill="none"/>
        <circle cx="82" cy="110" r="1.4" fill="#C98A4B"/><circle cx="86" cy="113" r="1.1" fill="#C98A4B"/>` : '';

    return `
        <svg class="${className}" viewBox="0 0 140 190" aria-hidden="true">
            <ellipse cx="70" cy="184" rx="36" ry="5" fill="#000" opacity=".14"/>
            ${sparkles}
            <rect x="52" y="148" width="12" height="24" fill="#fff"/>
            <rect x="76" y="148" width="12" height="24" fill="#fff"/>
            <path d="M52 152h12v4H52zM52 160h12v4H52zM52 168h12v4H52zM76 152h12v4H76zM76 160h12v4H76zM76 168h12v4H76z" fill="${s.stripe}"/>
            <path d="M64 174H46Q36 174 33 166Q40 170 46 168H64Z" fill="${s.dark}"/>
            <path d="M76 174H94Q104 174 107 166Q100 170 94 168H76Z" fill="${s.dark}"/>
            ${shoeBells}
            <path d="M48 118Q30 128 28 142" stroke="${s.tunic}" stroke-width="12" stroke-linecap="round" fill="none"/>
            <path d="M92 118Q110 108 114 94" stroke="${s.tunic}" stroke-width="12" stroke-linecap="round" fill="none"/>
            <circle cx="28" cy="146" r="7" fill="${skin}"/>
            <circle cx="115" cy="90" r="7" fill="${skin}"/>
            ${cookie}
            <path d="M46 112L94 112L106 156Q70 164 34 156Z" fill="${s.tunic}"/>
            <path d="M34 156Q70 164 106 156L100 166L94 160L88 168L82 161L76 169L70 162L64 169L58 161L52 168L46 160L40 166Z" fill="${s.tunic}"/>
            <rect x="40" y="134" width="60" height="9" fill="${ink}"/>
            <rect x="63" y="132" width="14" height="13" rx="2" fill="none" stroke="${gold}" stroke-width="3"/>
            <path d="M48 112L56 122L63 112L70 122L77 112L84 122L92 112Z" fill="#fff"/>
            ${pigtails}
            <path d="M44 82L26 70L40 94Z" fill="${skin}"/>
            <path d="M96 82L114 70L100 94Z" fill="${skin}"/>
            <circle cx="70" cy="86" r="27" fill="${skin}"/>
            <path d="M43 76Q46 60 70 58Q94 60 97 76Q90 70 84 74Q78 68 70 72Q62 68 56 74Q50 70 43 76Z" fill="${s.hair}"/>
            <path d="M54 79l10 3M86 79l-10 3" stroke="${s.hair}" stroke-width="3" stroke-linecap="round"/>
            <circle cx="60" cy="88" r="4" fill="${ink}"/><circle cx="80" cy="88" r="4" fill="${ink}"/>
            <circle cx="61.5" cy="86.5" r="1.4" fill="#fff"/><circle cx="81.5" cy="86.5" r="1.4" fill="#fff"/>
            <circle cx="53" cy="98" r="5" fill="#FF9DB5" opacity=".75"/><circle cx="87" cy="98" r="5" fill="#FF9DB5" opacity=".75"/>
            <circle cx="50" cy="94" r="1" fill="#D98A5F"/><circle cx="54" cy="92" r="1" fill="#D98A5F"/><circle cx="90" cy="94" r="1" fill="#D98A5F"/><circle cx="86" cy="92" r="1" fill="#D98A5F"/>
            <circle cx="70" cy="95" r="4" fill="#F7B58F"/>
            <path d="M60 102Q70 112 80 102" stroke="${ink}" stroke-width="3" fill="none" stroke-linecap="round"/>
            <path d="M42 66Q50 20 88 8Q116 2 122 30Q108 18 96 26Q92 40 98 64Q70 54 42 66Z" fill="${s.tunic}"/>
            <path d="M96 26Q108 18 122 30Q112 16 96 18Q92 22 96 26Z" fill="${s.dark}"/>
            <path d="M40 66Q70 54 100 66L100 76Q70 66 40 76Z" fill="#fff"/>
            ${hatTip}
        </svg>`;
}

// Les trois lutins côte à côte (étape commune et écrans d'accueil).
function noelTroisLutinsSvg(className = '') {
    return `<div class="${className}">${['pepin', 'grelot', 'paillette'].map(id => noelLutinSvg(id, 'noel-lutin-mini')).join('')}</div>`;
}

function noelLutinArt(id, className = '') {
    return id === 'tous' ? noelTroisLutinsSvg(`noel-lutins-group ${className}`) : noelLutinSvg(id, className);
}

function noelPereNoelSvg(className = '') {
    return `
        <svg class="${className}" viewBox="0 0 170 180" aria-hidden="true">
            <path d="M30 72Q50 12 110 16Q150 22 148 66Q132 42 116 46Q120 58 124 72Z" fill="#E3262E"/>
            <path d="M116 46Q132 42 148 66Q140 40 120 36Z" fill="#B3121B"/>
            <circle cx="148" cy="72" r="12" fill="#fff"/>
            <circle cx="82" cy="102" r="34" fill="#FFD9B8"/>
            <path d="M46 106Q42 152 82 168Q122 152 118 106Q110 120 98 118Q90 128 82 122Q74 128 66 118Q54 120 46 106Z" fill="#fff" stroke="#E5E7EB" stroke-width="2"/>
            <path d="M64 98q6-6 12 0M88 98q6-6 12 0" stroke="#1B1B1B" stroke-width="3.5" fill="none" stroke-linecap="round"/>
            <path d="M62 88q8-6 16 0M86 88q8-6 16 0" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>
            <circle cx="62" cy="112" r="7" fill="#FF9DB5" opacity=".8"/><circle cx="102" cy="112" r="7" fill="#FF9DB5" opacity=".8"/>
            <ellipse cx="82" cy="128" rx="6" ry="3.5" fill="#B3121B"/>
            <path d="M82 116Q68 106 56 116Q66 126 82 120Q98 126 108 116Q96 106 82 116Z" fill="#fff" stroke="#E5E7EB" stroke-width="2"/>
            <circle cx="82" cy="110" r="7" fill="#F5A07A"/>
            <path d="M24 66Q82 52 140 66L140 86Q82 72 24 86Z" fill="#fff" stroke="#E5E7EB" stroke-width="2"/>
        </svg>`;
}
