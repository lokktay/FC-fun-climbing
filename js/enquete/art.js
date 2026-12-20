'use strict';
// Portraits dessinés des moniteurs suspects (SVG en aplats, style des lutins de js/noel/art.js).
// Le look de chacun se règle dans ENQ_SUSPECTS (js/enquete/story.js).
// Un suspect avec une « photo » est affiché avec sa photo à la place du dessin.

// Racine du site : les photos s'affichent aussi depuis les pages du dossier impressions/.
const ENQ_RACINE = new URL('../../', document.currentScript.src).href;

function enqHairSvg(style, color) {
    switch (style) {
        case 'long':
            return {
                back: `<path d="M28 60Q26 108 34 124H86Q94 108 92 60Z" fill="${color}"/>`,
                front: `<path d="M30 58Q34 28 60 28Q86 28 90 58Q80 46 62 44Q46 44 30 58Z" fill="${color}"/>`
            };
        case 'chignon':
            return {
                back: `<circle cx="60" cy="24" r="13" fill="${color}"/>`,
                front: `<path d="M31 60Q32 30 60 30Q88 30 89 60Q84 46 70 44Q60 50 50 44Q36 46 31 60Z" fill="${color}"/>`
            };
        case 'boucles':
            return {
                back: '',
                front: `<g fill="${color}">${[[34, 50], [42, 38], [54, 32], [66, 32], [78, 38], [86, 50], [30, 62], [90, 62]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9"/>`).join('')}</g>`
            };
        case 'rase':
            return {
                back: '',
                front: `<path d="M33 56Q36 32 60 32Q84 32 87 56Q74 46 60 46Q46 46 33 56Z" fill="${color}" opacity=".55"/>`
            };
        case 'queue':
            return {
                back: `<path d="M84 52Q104 60 98 92Q94 76 84 70Z" fill="${color}"/>`,
                front: `<path d="M31 60Q32 30 60 30Q88 30 89 60Q80 44 60 46Q42 44 31 60Z" fill="${color}"/>`
            };
        default:
            return {
                back: '',
                front: `<path d="M31 58Q32 30 60 30Q88 30 89 58Q84 44 74 46Q66 40 56 46Q44 42 31 58Z" fill="${color}"/>`
            };
    }
}

function enqHeadwearSvg(tete) {
    if (tete === 'bonnet' || tete === 'lutin') {
        const [tissu, ombre] = tete === 'bonnet' ? ['#E3262E', '#B3121B'] : ['#12A150', '#0B6B36'];
        return `
            <path d="M30 50Q36 6 76 12Q104 18 104 44Q94 30 84 32Q90 40 90 50Z" fill="${tissu}"/>
            <path d="M84 32Q94 30 104 44Q100 26 86 24Z" fill="${ombre}"/>
            <circle cx="104" cy="48" r="8" fill="#fff"/>
            <path d="M26 50Q60 40 94 50L94 60Q60 50 26 60Z" fill="#fff"/>`;
    }
    // Encore utilisé par les jeux personnalisés (js/perso/base-enquete.js).
    if (tete === 'renne') {
        const antler = `<path d="M0 0Q-2 -14 -8 -24M-3 -12L-12 -14M-5 -19L-2 -28" stroke="#8B5A2B" stroke-width="4.5" stroke-linecap="round" fill="none"/>`;
        return `
            <path d="M30 56Q30 26 60 26Q90 26 90 56" stroke="#1B1B1B" stroke-width="4" fill="none"/>
            <g transform="translate(40 32)">${antler}</g>
            <g transform="translate(80 32) scale(-1 1)">${antler}</g>
            <ellipse cx="34" cy="40" rx="5" ry="8" fill="#C98A4B" transform="rotate(-30 34 40)"/>
            <ellipse cx="86" cy="40" rx="5" ry="8" fill="#C98A4B" transform="rotate(30 86 40)"/>`;
    }
    return '';
}

function enqBadgeSvg(badge) {
    if (badge === 'etoile') return `<path d="M0 -9L2.6 -3H9L3.9 1L5.8 8L0 4L-5.8 8L-3.9 1L-9 -3H-2.6Z" fill="#FFC93C" stroke="#B57F1F" stroke-width="1.2"/>`;
    if (badge === 'sapin') return `<path d="M0 -10L7 0H3L8 7H-8L-3 0H-7Z" fill="#12A150" stroke="#0B6B36" stroke-width="1.2"/><rect x="-1.5" y="7" width="3" height="3" fill="#8B5A2B"/>`;
    return `<g stroke="#2563EB" stroke-width="2" stroke-linecap="round"><path d="M0 -9V9M-8 -4.5L8 4.5M-8 4.5L8 -4.5"/></g>`;
}

function enqBadgeRond(badge) {
    return `<g transform="translate(84 118)"><circle r="12" fill="#fff" stroke="#E5E7EB" stroke-width="1.5"/>${enqBadgeSvg(badge)}</g>`;
}

// La photo remplit le cadre du portrait (6 x 7) : elle est recadrée au centre si besoin.
function enqPhotoSvg(suspect, className) {
    return `
        <svg class="${className}" viewBox="0 0 120 140" aria-hidden="true">
            <svg width="120" height="140" style="border-radius:12px;overflow:hidden"><image href="${ENQ_RACINE}${suspect.photo}" width="120" height="140" preserveAspectRatio="xMidYMid slice"/></svg>
            ${enqBadgeRond(suspect.badge)}
        </svg>`;
}

// Portrait d'un suspect. « rayé » : grisé avec une croix (innocenté dans le carnet).
function enqSuspectSvg(suspect, className = '') {
    if (suspect.photo) return enqPhotoSvg(suspect, className);
    const look = suspect.look || {};
    const skin = look.peau || '#F2C9A0';
    const hair = enqHairSvg(look.coiffure, look.cheveux || '#3B2A1E');
    const ink = '#1B1B1B';
    return `
        <svg class="${className}" viewBox="0 0 120 140" aria-hidden="true">
            ${hair.back}
            <path d="M18 140Q20 104 60 100Q100 104 102 140Z" fill="#1E3A8A"/>
            <path d="M48 101L60 116L72 101" fill="#fff"/>
            <path d="M52 102L60 112L68 102" fill="${skin}"/>
            <text x="60" y="134" text-anchor="middle" font-size="9" font-weight="900" fill="#93C5FD" font-family="sans-serif">FC</text>
            <rect x="52" y="86" width="16" height="16" fill="${skin}"/>
            <circle cx="60" cy="64" r="29" fill="${skin}"/>
            <circle cx="31" cy="66" r="5" fill="${skin}"/><circle cx="89" cy="66" r="5" fill="${skin}"/>
            ${hair.front}
            <circle cx="50" cy="66" r="3.6" fill="${ink}"/><circle cx="70" cy="66" r="3.6" fill="${ink}"/>
            <circle cx="51.3" cy="64.7" r="1.2" fill="#fff"/><circle cx="71.3" cy="64.7" r="1.2" fill="#fff"/>
            <circle cx="43" cy="76" r="4.5" fill="#FF9DB5" opacity=".6"/><circle cx="77" cy="76" r="4.5" fill="#FF9DB5" opacity=".6"/>
            <path d="M51 80Q60 88 69 80" stroke="${ink}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
            ${enqHeadwearSvg(suspect.tete)}
            ${enqBadgeRond(suspect.badge)}
        </svg>`;
}

// Le témoin d'un lieu : un lutin, ou le Père Noël.
function enqTemoinSvg(id, className = '') {
    return id === 'perenoel' ? noelPereNoelSvg(className) : noelLutinSvg(id, className);
}
