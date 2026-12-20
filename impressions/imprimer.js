'use strict';
// Construit les pages à imprimer (A4) à partir des données du jeu de Noël.

const PRINT_LUTINS = ['pepin', 'grelot', 'paillette'];
const PRINT_COULEURS_NOMS = { pepin: 'vertes', grelot: 'rouges', paillette: 'violettes' };

function printEscape(value) {
    return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]))
        .replace(/ ([!?:;])/g, '&nbsp;$1')
        .replace(/(\d) h (\d)/g, '$1&nbsp;h&nbsp;$2');
}

// Même forme d'empreinte que dans l'appli (js/noel/voyage.js), orteils vers le haut.
function printFootSvg(color, mirror) {
    return `<svg viewBox="0 0 24 34" style="${mirror ? 'transform:scaleX(-1)' : ''}"><ellipse cx="12" cy="22" rx="8" ry="11" fill="${color}"/><circle cx="5" cy="7" r="3" fill="${color}"/><circle cx="11" cy="4" r="3.2" fill="${color}"/><circle cx="17.5" cy="6" r="2.8" fill="${color}"/><ellipse cx="12" cy="23" rx="3.2" ry="4.2" fill="#fff" opacity=".35"/></svg>`;
}

function chaptersOf(lutinId) {
    return NOEL_CHAPITRES.filter(chapter => chapter.lutin === lutinId || chapter.lutin === 'tous');
}

// --- 1. Empreintes à scotcher au sol ---
// Les traces sont le seul moyen de trouver le jeu suivant : un chemin d'environ
// PRINT_EMPREINTES_PAR_CHEMIN empreintes mène à chaque jeu (le premier part de l'affiche
// d'entrée). Vers les jeux des trois lutins, les trois couleurs alternent.
const PRINT_EMPREINTES_PAR_CHEMIN = 6;

function docEmpreintes() {
    const pages = [];
    const shared = NOEL_CHAPITRES.filter(chapter => chapter.lutin === 'tous').length;
    PRINT_LUTINS.forEach(id => {
        const lutin = NOEL_LUTINS[id];
        const vers = chaptersOf(id).map(chapter => `« ${chapter.titre} »`).join(', ');
        const depart = NOEL_CHAPITRES[0].lutin === id ? ' (le premier chemin part de l’affiche d’entrée)' : '';
        const own = NOEL_CHAPITRES.filter(chapter => chapter.lutin === id).length;
        const needed = own * PRINT_EMPREINTES_PAR_CHEMIN + Math.ceil(shared * PRINT_EMPREINTES_PAR_CHEMIN / PRINT_LUTINS.length);
        const sheets = Math.ceil(needed / 4);
        for (let sheet = 0; sheet < sheets; sheet += 1) {
            pages.push(`
                <section class="page page--feet">
                    <header class="feet-header">
                        ${noelLutinSvg(id, 'feet-header-lutin')}
                        <div>
                            <strong>Traces de ${printEscape(lutin.nom)} (${PRINT_COULEURS_NOMS[id]}) · feuille ${sheet + 1} sur ${sheets}</strong>
                            <span>À scotcher au sol pour mener vers : ${printEscape(vers)}${printEscape(depart)}</span>
                        </div>
                    </header>
                    <div class="feet-grid">
                        ${[0, 1, 2, 3].map(index => `<div class="foot-cell"><div class="foot">${printFootSvg(lutin.couleur, index % 2 === 1)}</div></div>`).join('')}
                    </div>
                </section>`);
        }
    });
    return pages.join('');
}

// --- 2. Grelots recto-verso (12 par feuille, une feuille par dessin) ---
// La grille est centrée : le verso tombe pile derrière le recto, quel que soit le sens
// de retournement choisi à l'impression recto-verso.
function docGrelots() {
    const pages = [];
    NOEL_CHAPITRES.forEach((chapter, index) => {
        const symbol = NOEL_SYMBOLES[chapter.symbole];
        pages.push(`
            <section class="page page--tokens">
                <div class="token-grid">
                    ${Array.from({ length: 12 }, () => `
                        <div class="token-cell"><div class="token token--recto">
                            <span class="token-emoji">${symbol.emoji}</span>
                        </div></div>`).join('')}
                </div>
            </section>
            <section class="page page--tokens">
                <div class="token-grid">
                    ${Array.from({ length: 12 }, () => `
                        <div class="token-cell"><div class="token token--verso">
                            ${noelLutinArt(chapter.lutin, 'token-lutin')}
                        </div></div>`).join('')}
                </div>
            </section>`);
    });
    return pages.join('');
}

// --- 3. Affiches des jeux + fiche d'installation ---
function docAffiches() {
    const premier = NOEL_LUTINS[NOEL_CHAPITRES[0].lutin];
    const communs = NOEL_CHAPITRES.filter(chapter => chapter.lutin === 'tous').map(chapter => `« ${chapter.titre} »`).join(' et ');
    const recap = `
        <section class="page page--poster">
            <div class="poster-band"></div>
            <h1 class="poster-title">Installation des jeux</h1>
            <p class="poster-intro">La mission des lutins farceurs · ${NOEL_CHAPITRES.length} jeux. Toutes les familles les font dans cet ordre, en suivant les traces des lutins : l’appli n’indique pas où se trouve le jeu suivant.</p>
            <table class="recap">
                <thead><tr><th>#</th><th>Jeu</th><th>Traces qui y mènent</th><th>Grelot</th><th>Mini-jeu dans l'appli</th></tr></thead>
                <tbody>
                    ${NOEL_CHAPITRES.map((chapter, index) => {
                        const ids = chapter.lutin === 'tous' ? PRINT_LUTINS : [chapter.lutin];
                        return `
                            <tr>
                                <td class="recap-num">${index + 1}</td>
                                <td><strong>${printEscape(chapter.titre)}</strong><br><small>${printEscape(chapter.mission)}</small></td>
                                <td>${ids.map(id => `<span class="recap-lutin"><span class="recap-dot" style="background:${NOEL_LUTINS[id].couleur}"></span>${printEscape(NOEL_LUTINS[id].nom)}</span>`).join('<br>')}</td>
                                <td><div class="recap-grelot"><span class="recap-emoji">${NOEL_SYMBOLES[chapter.symbole].emoji}</span><small>${printEscape(chapter.cachette)}</small></div></td>
                                <td><small>${printEscape(NOEL_INTERACTIONS[chapter.interaction] || '')}</small></td>
                            </tr>`;
                    }).join('')}
                </tbody>
            </table>
            <ul class="recap-notes">
                <li>Depuis l’affiche d’entrée (QR code), scotcher au sol les traces de ${printEscape(premier.nom)} jusqu’au jeu 1. Puis, entre deux jeux, environ ${PRINT_EMPREINTES_PAR_CHEMIN} empreintes de la couleur du lutin du jeu suivant${communs ? ` (vers ${printEscape(communs)}, alterner les trois couleurs)` : ''}.</li>
                <li>Cacher à chaque jeu une réserve de grelots du bon dessin : chaque enfant en prend un pour valider l’étape dans l’appli, et le garde.</li>
                <li>Tout le monde suit le même ordre : faire partir les familles à quelques minutes d’écart pour éviter les bouchons.</li>
            </ul>
        </section>`;
    const posters = NOEL_CHAPITRES.map((chapter, index) => {
        const lutin = NOEL_LUTINS[chapter.lutin];
        return `
            <section class="page page--poster">
                <div class="poster-band"></div>
                <p class="poster-kicker">Bêtise n°${index + 1} · ${printEscape(lutin.nom)}</p>
                <h1 class="poster-title">${printEscape(chapter.titre)}</h1>
                <div class="poster-art">${noelLutinArt(chapter.lutin, 'poster-lutin')}</div>
                <p class="poster-story">${printEscape(chapter.histoire)}</p>
                <div class="poster-mission"><strong>La mission</strong>${printEscape(chapter.mission)}</div>
                <p class="poster-footer">Climb Up · La mission des lutins farceurs</p>
            </section>`;
    });
    return recap + posters.join('');
}

// --- 4. Affiches d'entrée avec QR code ---
// Adresse publique du site (GitHub Pages).
const SITE_URL = 'https://lokktay.github.io/FC-fun-climbing/';

function qrSvg(url, color = '#1B1B1B') {
    const qr = qrcode(0, 'M');
    qr.addData(url);
    qr.make();
    const count = qr.getModuleCount();
    let path = '';
    for (let row = 0; row < count; row += 1) {
        for (let col = 0; col < count; col += 1) {
            if (qr.isDark(row, col)) path += `M${col} ${row}h1v1h-1z`;
        }
    }
    return `<svg class="qr" viewBox="-2 -2 ${count + 4} ${count + 4}" shape-rendering="crispEdges"><rect x="-2" y="-2" width="${count + 4}" height="${count + 4}" fill="#fff"/><path d="${path}" fill="${color}"/></svg>`;
}

function mountainSvg(className) {
    return `
        <svg class="${className}" viewBox="0 0 120 90" aria-hidden="true">
            <path d="M4 86L44 22L62 48L76 30L116 86Z" fill="#fff"/>
            <path d="M44 22L54 38L48 36L42 44L36 38Z" fill="#C4B5FD"/>
            <path d="M76 30L84 42L78 41L74 46L70 41Z" fill="#99F6E4"/>
            <circle cx="92" cy="18" r="9" fill="#FDE68A"/>
        </svg>`;
}

function docAfficheAppli() {
    return `
        <section class="page page--app">
            <div class="app-blob app-blob--1"></div>
            <div class="app-blob app-blob--2"></div>
            <div class="app-head">
                ${mountainSvg('app-mountain')}
                <h1>Climb Up</h1>
                <p>Fun Climbing <span>•</span> Défis</p>
            </div>
            <div class="app-card">
                <h2>Relève les défis de la salle&nbsp;!</h2>
                <div class="app-qr">${qrSvg(SITE_URL, '#4C1D95')}</div>
                <p class="app-scan">📱 Scanne-moi avec ton téléphone</p>
                <ol class="app-steps">
                    <li><b>1</b><span>Choisis ton pseudo<small>Pas de compte, pas de mot de passe</small></span></li>
                    <li><b>2</b><span>Valide les défis des ateliers<small>Chaque défi réussi rapporte des points</small></span></li>
                    <li><b>3</b><span>Grimpe au classement<small>Du jour, de la semaine et du mois</small></span></li>
                </ol>
            </div>
        </section>`;
}

function docAfficheNoel() {
    const url = `${SITE_URL}noel.html`;
    return `
        <section class="page page--xmas">
            <div class="xmas-snowdots"></div>
            <div class="poster-band"></div>
            <p class="xmas-kicker">Goûter de Noël · École d'escalade</p>
            <h1 class="xmas-title">La mission des<br>lutins farceurs</h1>
            <div class="xmas-cast">
                ${noelLutinSvg('pepin', 'xmas-cast-lutin')}
                ${noelPereNoelSvg('xmas-cast-santa')}
                ${noelLutinSvg('grelot', 'xmas-cast-lutin')}
                ${noelLutinSvg('paillette', 'xmas-cast-lutin')}
            </div>
            <div class="xmas-card">
                <p class="xmas-story">Cette nuit, Pépin, Grelot et Paillette ont fait plein de bêtises dans la salle… et ils ont caché les grelots du traîneau&nbsp;!</p>
                <div class="xmas-qr-row">
                    <div class="xmas-qr">${qrSvg(url, '#8E0E14')}</div>
                    <div class="xmas-how">
                        <strong>Aide le Père Noël à tout réparer&nbsp;!</strong>
                        <span>📱 Scanne le QR code avec le téléphone d'un parent</span>
                        <span>🧒 Pour les enfants de 3 à 5 ans</span>
                        <span>🔔 ${NOEL_CHAPITRES.length} bêtises à réparer, ${NOEL_CHAPITRES.length} grelots à retrouver</span>
                        <span>👣 Suis les traces des lutins, de jeu en jeu</span>
                    </div>
                </div>
            </div>
            <div class="xmas-ground"></div>
            <div class="xmas-ground-trees"><span>🎄</span><span>⛄</span><span>🎁</span><span>🎄</span></div>
        </section>`;
}

// =====================================================================
// Enquête « Le sabotage du traîneau » (6 – 13 ans), textes dans js/enquete/story.js
// =====================================================================

// --- 7. Badges des moniteurs (un par suspect + un de réserve par sorte) ---
function docEnqueteBadges() {
    const sortes = Object.keys(ENQ_ACCESSOIRES.badge);
    const badges = sortes.flatMap(id => {
        const nombre = ENQ_SUSPECTS.filter(suspect => suspect.badge === id).length + 1;
        return Array(nombre).fill(id);
    });
    const pages = [];
    for (let start = 0; start < badges.length; start += 12) {
        pages.push(`
            <section class="page page--tokens">
                <div class="token-grid">
                    ${badges.slice(start, start + 12).map(id => `
                        <div class="token-cell"><div class="token badge badge--${id}">
                            <span class="badge-emoji">${ENQ_ACCESSOIRES.badge[id].emoji}</span>
                            <span class="badge-label">Climb Up</span>
                        </div></div>`).join('')}
                </div>
            </section>`);
    }
    return pages.join('');
}

// --- 10. Les dossiers à fouiller en vrai (un ou plusieurs documents par lieu) ---
// Tout est généré depuis js/enquete/story.js : les réponses de l'appli correspondent toujours.

function enqLettres(value) {
    return String(value).toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

// En-tête commun : titre du document et, en petit, où l'installer.
function enqDossierPage(lieu, titre, contenu, classe = '') {
    return `
        <section class="page page--dossier ${classe}">
            <p class="dossier-install">À installer : ${lieu.icone} ${printEscape(lieu.titre)}</p>
            <h1 class="dossier-title">${titre}</h1>
            ${contenu}
        </section>`;
}

// Le message codé : des exemplaires à mettre dans l'enveloppe du relais, puis la grille
// de l'alphabet lutin à afficher près de la voie.
function enqDossierMessage(lieu) {
    const coder = texte => enqLettres(texte).split(' ').map(mot => `<span class="cipher-word">${mot.split('').map(lettre => `<span>${ENQ_ALPHABET_LUTIN[lettre] || lettre}</span>`).join('')}</span>`).join('');
    const exemplaire = `
        <div class="carry-card">
            <p class="carry-card-head">🧱 Le message codé de Pépin · à déchiffrer au sol avec la grille</p>
            <div class="cipher-message cipher-message--vert"><b>Message vert</b>${coder(lieu.enigme.apprentis.reponse)}</div>
            <div class="cipher-message cipher-message--rouge"><b>Message rouge</b>${coder(lieu.enigme.agents.reponse)}</div>
        </div>`;
    return enqDossierPage(lieu, '🧱 Le message codé · exemplaires pour le relais', `
        <p class="dossier-intro">À imprimer en plusieurs feuilles (un exemplaire par équipe), à découper et à mettre dans l’enveloppe au relais de chaque voie.</p>
        <div class="carry-cards">${exemplaire.repeat(3)}</div>`)
        + enqDossierPage(lieu, '🧱 La grille de l’alphabet lutin', `
        <p class="dossier-intro">À afficher près des voies, hors de la zone de réception. Chaque dessin est une lettre !</p>
        <div class="cipher-key cipher-key--big">${Object.entries(ENQ_ALPHABET_LUTIN).map(([lettre, dessin]) => `<span><i>${dessin}</i><b>${lettre}</b></span>`).join('')}</div>`);
}

function enqDossierEtiquettes(lieu) {
    return enqDossierPage(lieu, '🔔 Les étiquettes des cadeaux', `
        <p class="dossier-intro">À découper le long des pointillés, puis à attacher aux paquets cadeaux posés sur la table de l’atelier.</p>
        <div class="tags">
            ${ENQ_ETIQUETTES.map(tag => `
                <div class="tag">
                    <span class="tag-hole"></span>
                    <p class="tag-for">Pour : <b>${printEscape(tag.pour)}</b></p>
                    <p>🎁 ${printEscape(tag.cadeau)}</p>
                    <p class="tag-sign">Emballé par <b>${printEscape(tag.par)}</b><br>à <b>${printEscape(tag.heure)}</b> · nuit du 23 au 24 déc.</p>
                </div>`).join('')}
        </div>`);
}

function enqDossierBoules(lieu) {
    const mot = enqLettres(lieu.enigme.apprentis.reponse).replace(/[^A-Z]/g, '');
    const couleurs = ['#E3262E', '#12A150', '#2563EB', '#F59E0B', '#8B5CF6', '#DB2777'];
    // Les boules sont imprimées dans le désordre : c'est le numéro qui donne la place de la lettre.
    const ordre = mot.split('').map((lettre, index) => ({ lettre, numero: index + 1 })).sort((a, b) => ((a.numero * 7) % 11) - ((b.numero * 7) % 11));
    return enqDossierPage(lieu, '🎄 Les boules du sapin', `
        <p class="dossier-intro">À découper, plastifier et accrocher au sapin en corde sur le mur, à des hauteurs différentes. Installation à valider par le moniteur de la voie : rien ne doit gêner les prises ni la corde d’assurage.</p>
        <div class="baubles">
            ${ordre.map(({ lettre, numero }, index) => `
                <div class="bauble" style="--bauble:${couleurs[index % couleurs.length]}">
                    <span class="bauble-cap"></span>
                    <b>${lettre}</b>
                    <i>n° ${numero}</i>
                </div>`).join('')}
        </div>`);
}

// Les 3 pistes d'empreintes du mur : une carte-dessin au bout de chaque piste, puis une
// page d'empreintes (mains et pieds) par couleur.
const ENQ_PISTES_COULEURS = [
    { nom: 'rouge', couleur: '#E3262E' },
    { nom: 'verte', couleur: '#12A150' },
    { nom: 'bleue', couleur: '#2563EB' }
];

// Empreinte de main, dans le style d'une vraie main tamponnée : chaque doigt en trois
// morceaux séparés par les plis, une paume large avec un creux, le pouce détaché,
// et un effet d'encre (bords irréguliers, grain).
// Dessinée comme une main droite (pouce à gauche) ; sans « mirror », on la retourne
// pour obtenir une main gauche (pouce à droite).
let enqMainNumero = 0;
function enqMainSvg(color, mirror) {
    enqMainNumero += 1;
    const id = `encre-${enqMainNumero}`;
    // Un doigt : base, milieu et bout, empilés le long de l'axe puis inclinés.
    const doigt = (angle, x, baseY, largeur, [base, milieu, bout]) => {
        const ecart = 1.2;
        const yBase = baseY - base;
        const yMilieu = yBase - ecart - milieu;
        const yBout = yMilieu - ecart - bout;
        return `
            <g transform="rotate(${angle} ${x} ${baseY})">
                <rect x="${x - largeur / 2 + 0.6}" y="${yBase}" width="${largeur - 1.2}" height="${base}" rx="${base / 2.4}"/>
                <rect x="${x - largeur / 2}" y="${yMilieu}" width="${largeur}" height="${milieu}" rx="${largeur / 2.6}"/>
                <rect x="${x - largeur / 2 - 0.4}" y="${yBout}" width="${largeur + 0.8}" height="${bout}" rx="${(largeur + 0.8) / 2}"/>
            </g>`;
    };
    return `<svg viewBox="0 0 100 128" style="${mirror ? '' : 'transform:scaleX(-1)'}">
        <defs>
            <filter id="${id}" x="-5%" y="-5%" width="110%" height="110%">
                <feTurbulence type="fractalNoise" baseFrequency="0.08" numOctaves="2" seed="${enqMainNumero}" result="forme"/>
                <feDisplacementMap in="SourceGraphic" in2="forme" scale="2.6" xChannelSelector="R" yChannelSelector="G" result="bords"/>
                <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="1" seed="${enqMainNumero + 7}" result="bruit"/>
                <feColorMatrix in="bruit" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -9 0 0 0 7.2" result="grain"/>
                <feComposite in="bords" in2="grain" operator="in"/>
            </filter>
        </defs>
        <g fill="${color}" filter="url(#${id})">
            ${doigt(-12, 38, 62, 10, [9, 12, 20])}
            ${doigt(-3, 51, 60, 10.5, [10, 13, 23])}
            ${doigt(7, 63, 62, 10, [9, 12, 20])}
            ${doigt(25, 75, 69, 9, [7, 9, 15])}
            <ellipse cx="17" cy="90" rx="13" ry="6.5" transform="rotate(32 17 90)"/>
            <path d="M31 74C33 65 45 62 56 63C69 63 79 66 81 76C83 87 81 99 78 108C74 119 63 123 51 122C38 121 30 113 29 102C28 92 30 84 31 74Z"/>
        </g>
        <path d="M51 82C57 77 66 81 65 88C64 95 57 98 52 94C47 90 46 85 51 82Z" fill="#fff" opacity=".6" filter="url(#${id})"/>
    </svg>`;
}

function enqDossierPistes(lieu) {
    const dessins = lieu.enigme.apprentis.reponse;
    const cartes = enqDossierPage(lieu, '👣 Les cartes au bout des pistes', `
        <p class="dossier-intro">Une carte au bout de chaque piste, sur le mur (installation avec le moniteur de la voie).</p>
        <div class="trail-cards">
            ${dessins.map((id, index) => {
                const piste = ENQ_PISTES_COULEURS[index] || ENQ_PISTES_COULEURS[0];
                return `
                    <div class="trail-card" style="--trail:${piste.couleur}">
                        <p>Piste ${piste.nom} · dessin n° ${index + 1}</p>
                        <span>${ENQ_SYMBOLES[id].emoji}</span>
                    </div>`;
            }).join('')}
        </div>`);
    const empreintes = ENQ_PISTES_COULEURS.slice(0, dessins.length).map(piste => enqDossierPage(lieu, `👣 Empreintes de la piste ${piste.nom}`, `
        <p class="dossier-intro">À découper et à coller sur le mur à côté des prises à utiliser (sans les masquer), jusqu’à la carte de la piste ${piste.nom}. Imprimer plusieurs feuilles si besoin.</p>
        <div class="wall-prints">
            ${[0, 1, 2, 3].map(index => `<div class="wall-print">${enqMainSvg(piste.couleur, index % 2 === 1)}</div>`).join('')}
            ${[0, 1, 2, 3].map(index => `<div class="wall-print">${printFootSvg(piste.couleur, index % 2 === 1)}</div>`).join('')}
        </div>`));
    return cartes + empreintes.join('');
}

// Le télégramme : des exemplaires pour l'enveloppe du relais, puis le tableau du morse.
function enqDossierTelegramme(lieu) {
    const coder = texte => enqLettres(texte).replace(/[^A-Z]/g, '').split('').map(lettre => `<span>${ENQ_MORSE[lettre]}</span>`).join('');
    const exemplaire = `
        <div class="telegram telegram--card">
            <p class="telegram-head">TÉLÉGRAMME · PÔLE NORD → CLIMB UP · URGENT</p>
            <div class="telegram-line telegram-line--vert"><b>Télégramme vert</b><div>${coder(lieu.enigme.apprentis.reponse)}</div></div>
            <div class="telegram-line telegram-line--rouge"><b>Télégramme rouge</b><div>${coder(lieu.enigme.agents.reponse)}</div></div>
            <p class="telegram-foot">• = son court · — = son long · un espace sépare deux lettres</p>
        </div>`;
    return enqDossierPage(lieu, '🏠 Le télégramme · exemplaires pour le relais', `
        <p class="dossier-intro">À imprimer en plusieurs feuilles (un exemplaire par équipe), à découper et à mettre dans l’enveloppe au relais de chaque voie.</p>
        <div class="carry-cards">${exemplaire.repeat(3)}</div>`)
        + enqDossierPage(lieu, '🏠 Le tableau du code morse', `
        <p class="dossier-intro">À afficher près des voies, hors de la zone de réception.</p>
        <div class="morse-key morse-key--big">${Object.entries(ENQ_MORSE).map(([lettre, code]) => `<span><b>${lettre}</b>${code}</span>`).join('')}</div>`);
}

// Le message à lire la tête à l'envers : imprimé retourné, plus deux empreintes de mains pour le sol.
function enqDossierEnvers(lieu) {
    const message = printEscape(lieu.enigme.message).replace(/\b([A-ZÀ-Ý]{3,})\b/g, '<b>$1</b>');
    return enqDossierPage(lieu, '🛷 La tête à l’envers · le message', `
        <p class="dossier-intro">À scotcher en bas du mur, hors des voies, dans ce sens-là (le texte est volontairement à l’envers).</p>
        <div class="upside"><p>${message}</p></div>`)
        + enqDossierPage(lieu, '🛷 La tête à l’envers · les mains', `
        <p class="dossier-intro">À découper et à coller au sol, à environ 1,5 mètre du mur, les doigts tournés à l’opposé du mur. On se met dos au mur, on pose les mains dessus et on regarde entre ses jambes.</p>
        <div class="floor-hands">
            <div>${enqMainSvg('#1E2A5A', false)}<span>Main gauche</span></div>
            <div>${enqMainSvg('#1E2A5A', true)}<span>Main droite</span></div>
        </div>`);
}

function enqDossierMiroir(lieu) {
    return enqDossierPage(lieu, '🧊 Gravé dans la glace', `
        <p class="dossier-intro">Le message est écrit à l’envers… Un miroir, ou la caméra selfie du téléphone, peut aider !</p>
        <div class="mirror"><p>${printEscape(lieu.enigme.message)}</p></div>`);
}

// La lettre déchirée : une bande par ligne, avec des lettres en rouge qui forment le mot réponse.
function enqDossierLettre(lieu) {
    const cible = enqLettres(lieu.enigme.apprentis.reponse).replace(/[^A-Z]/g, '').split('');
    const lignes = lieu.lettre;
    const marques = lignes.map(() => new Set());
    const textes = lignes.map(enqLettres);
    // Toutes les places possibles de « lettre » après (ligne, position), dans l'ordre de lecture.
    const places = (lettre, ligne, position) => {
        const liste = [];
        for (let l = ligne; l < textes.length; l += 1) {
            for (let p = l === ligne ? position : 0; p < textes[l].length; p += 1) {
                if (textes[l][p] === lettre) liste.push([l, p]);
            }
        }
        return liste;
    };
    // On répartit les lettres rouges sur toute la lettre (environ une par ligne) en
    // préférant la ligne « visée », et on revient en arrière si la suite ne rentre plus.
    const placer = (index, ligne, position) => {
        if (index === cible.length) return [];
        const visee = Math.floor(index * lignes.length / cible.length);
        const candidates = places(cible[index], ligne, position)
            .sort((a, b) => Math.abs(a[0] - visee) - Math.abs(b[0] - visee) || a[0] - b[0] || a[1] - b[1]);
        for (const [l, p] of candidates) {
            const suite = placer(index + 1, l, p + 1);
            if (suite) return [[l, p], ...suite];
        }
        return null;
    };
    const solution = placer(0, 0, 0);
    if (solution) solution.forEach(([l, p]) => marques[l].add(p));
    else console.warn(`Lettre déchirée : impossible d’écrire « ${cible.join('')} » en rouge dans ce texte.`);
    return enqDossierPage(lieu, '✉️ La lettre déchirée', `
        <p class="dossier-intro">Un exemplaire par équipe. À découper le long des pointillés (une bande par ligne) ; chaque bande va dans sa propre pochette sur le mur, les pochettes placées dans le désordre.</p>
        <div class="torn-letter">
            ${lignes.map((texte, index) => `<p class="torn-strip" style="--tilt:${index % 2 ? 0.6 : -0.5}deg">${texte.split('').map((char, pos) => (marques[index].has(pos) ? `<b>${printEscape(char)}</b>` : printEscape(char))).join('')}</p>`).join('')}
        </div>`);
}

// Le registre des cordes : une couverture, puis une page par nuit.
function enqDossierRegistre(lieu) {
    const remarques = [
        'Penser à commander de la magnésie.',
        'Chaussons de location taille 38 à réparer.',
        'Prise orange qui tourne sur la voie violette : à resserrer.',
        'Le chocolat chaud de la machine est trop chaud !',
        'Tapis de réception du mur des enfants à nettoyer.'
    ];
    const couverture = `
        <section class="page page--dossier page--register-cover">
            <p class="dossier-install">À installer : ${lieu.icone} ${printEscape(lieu.titre)} · scotcher toutes les pages en bas du mur, le long de la traversée, dans le désordre</p>
            <div class="register-cover">
                <p>Climb Up</p>
                <h1>Registre<br>des cordes</h1>
                <span>Contrôles de nuit · décembre</span>
                <small>Document interne · à remplir à chaque contrôle</small>
            </div>
        </section>`;
    const nuits = ENQ_REGISTRE.map((nuit, index) => `
        <section class="page page--dossier page--register">
            <p class="register-page">Registre des cordes · page ${index + 1}</p>
            <h1 class="register-night">${printEscape(nuit.nuit)}</h1>
            <table class="register-table">
                <thead><tr><th>Heure</th><th>Voie</th><th>Opération</th><th>Signature</th></tr></thead>
                <tbody>
                    ${nuit.lignes.map(([heure, voie, operation, nom]) => `<tr><td>${printEscape(heure)}</td><td>${printEscape(voie)}</td><td>${printEscape(operation)}</td><td class="register-sign">${printEscape(nom)}</td></tr>`).join('')}
                    ${Array.from({ length: Math.max(0, 14 - nuit.lignes.length) }, () => '<tr><td></td><td></td><td></td><td></td></tr>').join('')}
                </tbody>
            </table>
            <div class="register-notes"><b>Remarques :</b> <span>${printEscape(remarques[index % remarques.length])}</span></div>
        </section>`);
    return couverture + nuits.join('');
}

const ENQ_DOSSIERS = {
    message: enqDossierMessage,
    etiquettes: enqDossierEtiquettes,
    boules: enqDossierBoules,
    telegramme: enqDossierTelegramme,
    miroir: enqDossierMiroir,
    lettre: enqDossierLettre,
    pistes: enqDossierPistes,
    envers: enqDossierEnvers,
    registre: enqDossierRegistre
};

// imprimer.html?doc=enquete-dossiers (tous) ou &lieu=registre (un seul lieu).
function docEnqueteDossiers() {
    const seul = new URLSearchParams(location.search).get('lieu');
    return ENQ_LIEUX
        .filter(lieu => ENQ_DOSSIERS[lieu.enigme.support] && (!seul || seul === lieu.id))
        .map(lieu => ENQ_DOSSIERS[lieu.enigme.support](lieu))
        .join('');
}

// --- 8. Fiche d'installation et des solutions (réservée aux moniteurs) ---
function docEnqueteInstallation() {
    const coupable = ENQ_SUSPECTS.find(suspect => suspect.id === ENQ_COUPABLE);
    const nomDe = id => (ENQ_SUSPECTS.find(suspect => suspect.id === id) || { nom: id }).nom;
    const compte = (cle, valeur) => ENQ_SUSPECTS.filter(suspect => suspect[cle] === valeur).length;
    const materiel = lieu => lieu.enigme.materiel;
    const reponse = question => (question.type === 'symboles'
        ? question.reponse.map(id => ENQ_SYMBOLES[id].emoji).join('')
        : question.reponse);
    const reponses = lieu => {
        const apprentis = reponse(lieu.enigme.apprentis);
        const agents = reponse(lieu.enigme.agents);
        return apprentis === agents ? apprentis : `${apprentis} / ${agents}`;
    };
    return `
        <section class="page page--poster page--install">
            <div class="poster-band"></div>
            <p class="poster-kicker">Réservé aux moniteurs · ne pas afficher</p>
            <h1 class="poster-title">Le sabotage du traîneau</h1>
            <p class="poster-intro">Coupable : <b>${printEscape(coupable ? coupable.nom : ENQ_COUPABLE)}</b> · mot de passe : <b>${printEscape(ENQ_MOT_DE_PASSE)}</b> · crime à ${printEscape(ENQ_HEURE_CRIME)}</p>
            <table class="recap">
                <thead><tr><th>#</th><th>Lieu</th><th>À installer</th><th>Réponse (apprentis / agents)</th><th>Indice</th><th>Lettre</th></tr></thead>
                <tbody>
                    ${ENQ_LIEUX.map((lieu, index) => {
                        const indice = lieu.indice.innocente ? `Alibi : ${lieu.indice.innocente.map(nomDe).join(', ')}`
                            : lieu.indice.critere ? `Preuve : ${Object.entries(lieu.indice.critere).map(([cle, valeur]) => ENQ_ACCESSOIRES[cle][valeur].nom).join(', ')}`
                            : 'Mobile';
                        return `
                            <tr>
                                <td class="recap-num">${index + 1}</td>
                                <td><strong>${lieu.icone} ${printEscape(lieu.titre)}</strong></td>
                                <td><small>${printEscape(materiel(lieu))}</small></td>
                                <td><small><b>${printEscape(reponses(lieu))}</b></small></td>
                                <td><small>${printEscape(indice)}</small></td>
                                <td class="recap-num">${printEscape(ENQ_MOT_DE_PASSE[index] || '?')}</td>
                            </tr>`;
                    }).join('')}
                </tbody>
            </table>
        </section>
        <section class="page page--poster page--install">
            <div class="poster-band"></div>
            <p class="poster-kicker">Réservé aux moniteurs · ne pas afficher</p>
            <h2 class="install-title">Accessoires du jour J</h2>
            <p class="install-count">À prévoir : ${Object.keys(ENQ_ACCESSOIRES.tete).filter(id => id !== 'aucun').map(id => `${compte('tete', id)} × ${printEscape(ENQ_ACCESSOIRES.tete[id].nom.replace(/^une? /, ''))}`).join(' · ')} · badges : imprimer.html?doc=enquete-badges</p>
            <div class="install-suspects">
                ${ENQ_SUSPECTS.map(suspect => `
                    <div class="install-suspect ${suspect.id === ENQ_COUPABLE ? 'is-culprit' : ''}">
                        ${enqSuspectSvg(suspect, 'install-suspect-art')}
                        <b>${printEscape(suspect.nom)}</b>
                        <span>${ENQ_ACCESSOIRES.tete[suspect.tete].emoji} ${printEscape(ENQ_ACCESSOIRES.tete[suspect.tete].court)}</span>
                        <span>${ENQ_ACCESSOIRES.badge[suspect.badge].emoji} ${printEscape(ENQ_ACCESSOIRES.badge[suspect.badge].court)}</span>
                    </div>`).join('')}
            </div>
            <ul class="recap-notes">
                <li>Pas d’écharpe ni de guirlande autour du cou : ça peut se prendre dans le système d’assurage.</li>
                <li>Un enfant ne grimpe qu’avec le feu vert du moniteur de la voie. Sur le mur : enveloppes au relais, sapin en corde, pistes d’empreintes, pochettes de la lettre et pages du registre, installés sans gêner les prises ni la corde d’assurage.</li>
                <li>À l’accueil : la récompense (les « cristaux ») attend dans le bac des chaussons. ${printEscape(coupable ? coupable.nom : '')} peut jouer les aveux !</li>
                <li>Vérification de l’enquête et solutions des énigmes : noel-enquete.html?moniteurs</li>
            </ul>
        </section>`;
}

// --- 9. Affiche d'entrée de l'enquête avec QR code ---
function docAfficheEnquete() {
    const url = `${SITE_URL}noel-enquete.html`;
    return `
        <section class="page page--xmas page--enquete">
            <div class="xmas-snowdots"></div>
            <div class="poster-band"></div>
            <p class="xmas-kicker">Goûter de Noël · 6 – 13 ans</p>
            <h1 class="xmas-title">Le sabotage<br>du traîneau</h1>
            <div class="enquete-suspects">
                ${ENQ_SUSPECTS.slice(0, 5).map(suspect => enqSuspectSvg(suspect, 'enquete-suspect')).join('')}
                <span class="enquete-question">?</span>
            </div>
            <div class="xmas-card">
                <p class="xmas-story">Cette nuit, quelqu’un a volé les cristaux du traîneau du Père Noël… et le coupable est l’un de vos moniteurs&nbsp;!</p>
                <div class="xmas-qr-row">
                    <div class="xmas-qr">${qrSvg(url, '#8E0E14')}</div>
                    <div class="xmas-how">
                        <strong>Menez l’enquête&nbsp;!</strong>
                        <span>👥 Seul ou par équipes de 2 à 4, avec un téléphone</span>
                        <span>🧑‍🧒 6 – 9 ans : avec un adulte, c’est conseillé</span>
                        <span>🧗 Grimpez chercher les indices en haut des voies</span>
                        <span>🔎 ${ENQ_LIEUX.length} lieux, ${ENQ_SUSPECTS.length} suspects, 1 coupable</span>
                    </div>
                </div>
            </div>
            <div class="xmas-ground"></div>
            <div class="xmas-ground-trees"><span>🎄</span><span>🔍</span><span>🎁</span><span>🎄</span></div>
        </section>`;
}

// --- 11. Guide des ateliers pour l'équipe (principe, installation, fonctionnement) ---
function enqGuideTexte(value) {
    return String(value)
        .replace(/\{heure\}/g, ENQ_HEURE_CRIME)
        .replace(/\{nombre\}/g, ENQ_LIEUX.length)
        .replace(/\{nuit\}/g, ENQ_REGISTRE_NUIT_CRIME.replace(/^Nuit/, 'nuit'));
}

const ENQ_GUIDE_SUPPORTS = {
    message: { doc: 'PDF 10 · « Le message codé » : exemplaires pour l’enveloppe du relais (3 par page, un par équipe) + la grille de l’alphabet lutin + 2 enveloppes', remise: 'Vérifier que la grille est en place et qu’il reste assez d’exemplaires dans les enveloppes (en prévoir pour toutes les équipes dès le début).' },
    etiquettes: { doc: 'PDF 10 · « Les étiquettes des cadeaux » (1 page, 12 étiquettes à découper) + 12 paquets cadeaux', remise: 'Remettre les paquets en vrac sur la table.' },
    boules: { doc: 'PDF 10 · « Les boules du sapin » (1 page, 6 boules à découper et plastifier) + le sapin en corde', remise: 'Vérifier que les 6 boules sont toujours accrochées au sapin.' },
    pistes: { doc: 'PDF 10 · « Les cartes au bout des pistes » (3 cartes) + empreintes de mains et de pieds (1 page par couleur)', remise: 'Vérifier que les cartes et les empreintes tiennent sur le mur.' },
    telegramme: { doc: 'PDF 10 · « Le télégramme » : exemplaires pour l’enveloppe du relais (3 par page, un par équipe) + le tableau du morse + 2 enveloppes', remise: 'Vérifier que le tableau est en place et qu’il reste assez d’exemplaires dans les enveloppes.' },
    miroir: { doc: 'PDF 10 · « Gravé dans la glace » (1 page) + un petit miroir si possible', remise: 'Vérifier que la feuille (et le miroir) sont en place.' },
    lettre: { doc: 'PDF 10 · « La lettre déchirée » : un exemplaire par équipe, découpé en 7 bandes + 7 pochettes', remise: 'Vérifier qu’il reste des morceaux dans chacune des 7 pochettes.' },
    envers: { doc: 'PDF 10 · « La tête à l’envers » : le message (imprimé à l’envers) + 2 empreintes de mains pour le sol', remise: 'Vérifier que le message et les empreintes de mains tiennent bien.' },
    registre: { doc: 'PDF 10 · « Registre des cordes » : couverture + 5 pages, à scotcher en bas du mur', remise: 'Vérifier que les pages tiennent au mur.' }
};

function enqGuideReponse(question) {
    return question.type === 'symboles'
        ? question.reponse.map(id => ENQ_SYMBOLES[id].emoji).join(' ')
        : enqGuideTexte(question.reponse);
}

function enqGuideIndice(lieu) {
    const nomDe = id => (ENQ_SUSPECTS.find(suspect => suspect.id === id) || { nom: id }).nom;
    const indice = lieu.indice;
    if (indice.type === 'alibi') return `<b>Alibi</b> : innocente ${printEscape(indice.innocente.map(nomDe).join(' et '))}.`;
    if (indice.type === 'preuve') return `<b>Preuve</b> : le coupable porte ${printEscape(Object.entries(indice.critere).map(([cle, valeur]) => ENQ_ACCESSOIRES[cle][valeur].nom).join(' et '))}.`;
    return '<b>Mobile</b> : le voleur voulait juste conduire le traîneau (ne désigne personne).';
}

function docEnqueteGuide() {
    const coupable = ENQ_SUSPECTS.find(suspect => suspect.id === ENQ_COUPABLE);
    const nomCoupable = coupable ? coupable.nom : ENQ_COUPABLE;
    const murs = ENQ_LIEUX.filter(lieu => lieu.type === 'mur');
    const entete = sousTitre => `
        <div class="poster-band"></div>
        <p class="guide-kicker">Le sabotage du traîneau · guide des ateliers · réservé à l’équipe</p>
        ${sousTitre ? `<h1 class="guide-title">${sousTitre}</h1>` : ''}`;

    const principe = `
        <section class="page page--guide">
            ${entete('Le principe du jeu')}
            <p class="guide-lead">Une enquête de Noël pour les <b>6 – 13 ans</b>, de 45 minutes à 1 heure. Cette nuit, à ${printEscape(ENQ_HEURE_CRIME)}, quelqu’un a volé les cristaux qui font voler le traîneau du Père Noël… et le coupable est l’un des ${ENQ_SUSPECTS.length} moniteurs&nbsp;!</p>
            <div class="guide-cols">
                <div class="guide-box">
                    <h2>👥 Qui joue&nbsp;?</h2>
                    <ul>
                        <li>Seul, ou par équipes de 2 à 4, avec <b>un téléphone</b> (QR code de l’affiche).</li>
                        <li>Deux niveaux au choix : <b>Apprentis</b> (6 – 9 ans, un adulte conseillé pour lire) et <b>Agents spéciaux</b> (10 – 13 ans, énigmes plus dures).</li>
                        <li>Pas de compte, pas de chrono : la progression reste sur le téléphone.</li>
                    </ul>
                </div>
                <div class="guide-box">
                    <h2>📱 Le rôle du téléphone</h2>
                    <ul>
                        <li>Le site n’est <b>qu’un guide</b> : il donne la mission et vérifie la réponse.</li>
                        <li>Tout se fait <b>en vrai</b> : grimper, fouiller des documents, déchiffrer.</li>
                        <li>Un « coup de pouce » est disponible à chaque atelier.</li>
                    </ul>
                </div>
            </div>
            <h2 class="guide-h2">Le déroulé d’une partie</h2>
            <ol class="guide-steps">
                <li><b>1</b><span>L’équipe scanne le QR code, choisit <b>seul ou en équipe</b>, entre les prénoms et le niveau, puis lit les règles.</span></li>
                <li><b>2</b><span>Une <b>carte des ${ENQ_LIEUX.length} ateliers</b> s’affiche. On les fait <b>dans l’ordre qu’on veut</b> : un atelier occupé, on va ailleurs. L’appli en conseille un, en alternant mur et sol, pour répartir les équipes.</span></li>
                <li><b>3</b><span>À chaque atelier : on fait la mission en vrai, on entre la réponse, et on gagne <b>un indice</b> et <b>une lettre</b> du mot de passe.</span></li>
                <li><b>4</b><span>Dans le <b>carnet des suspects</b>, on raye les moniteurs innocentés (les Apprentis ont un bouton qui le fait pour eux).</span></li>
                <li><b>5</b><span>Quand les ${ENQ_LIEUX.length} ateliers sont faits : on <b>accuse le coupable</b>, puis on remet les lettres dans l’ordre pour trouver le mot de passe <b>${printEscape(ENQ_MOT_DE_PASSE)}</b>.</span></li>
                <li><b>6</b><span>Écran final : « Courez à l’accueil (sans courir !) et demandez à voir le bac des chaussons ». La récompense est remise en vrai.</span></li>
            </ol>
        </section>
        <section class="page page--guide">
            ${entete('Les ateliers et l’enquête')}
            <h2 class="guide-h2">Deux sortes d’ateliers</h2>
            <div class="guide-cols">
                <div class="guide-box guide-box--mur">
                    <h2>🧗 Atelier d’escalade (${murs.length})</h2>
                    <ul>
                        <li>Un équipier, désigné <b>à tour de rôle</b> par l’appli, grimpe <b>avec le feu vert du moniteur</b>.</li>
                        <li>Il va <b>chercher sur le mur ce qu’il faut pour l’énigme</b> : un message codé, un télégramme, les morceaux d’une lettre, les lettres des boules, les dessins au bout des pistes, les pages du registre (en traversée).</li>
                        <li>Pendant ce temps, les autres attendent <b>à l’écart de la voie</b> et l’aident à repérer.</li>
                        <li>De retour au sol, toute l’équipe résout l’énigme et entre la réponse.</li>
                        <li>Deux voies par atelier quand c’est possible (une facile, une plus dure) : deux équipes à la fois.</li>
                    </ul>
                </div>
                <div class="guide-box guide-box--sol">
                    <h2>🔎 Atelier au sol (${ENQ_LIEUX.length - murs.length})</h2>
                    <ul>
                        <li>Quelque chose à <b>fouiller ou à lire en vrai</b> : des paquets cadeaux, un message en miroir, un message à lire la tête à l’envers…</li>
                        <li>La question change selon le niveau (Apprentis ou Agents).</li>
                        <li>Mauvaise réponse : l’appli dit « Retournez vérifier ! », sans pénalité.</li>
                    </ul>
                </div>
            </div>
            <h2 class="guide-h2">Comment on trouve le coupable</h2>
            <p class="guide-text">Chaque moniteur porte deux accessoires le jour J : <b>sur la tête</b> (${Object.values(ENQ_ACCESSOIRES.tete).map(item => printEscape(item.nom.replace(/^une? /, '').replace(/ sur la tête$/, ''))).join(', ').replace(/, ([^,]*)$/, ' ou $1')}) et <b>un badge</b> (étoile, sapin ou flocon). Les indices se croisent :</p>
            <ul class="guide-list">
                <li><b>6 alibis</b> innocentent les ${ENQ_SUSPECTS.length - 1} autres moniteurs.</li>
                <li><b>2 preuves</b> : le coupable porte <b>${printEscape(ENQ_ACCESSOIRES.tete.bonnet.nom)}</b> et un <b>badge étoile</b> (ils sont ${ENQ_SUSPECTS.filter(suspect => suspect.tete === 'bonnet' && suspect.badge === 'etoile').length} à avoir les deux).</li>
                <li><b>1 mobile</b> : la lettre déchirée (« je rêve de conduire ton traîneau »).</li>
            </ul>
            <div class="guide-secret">🤫 Coupable : <b>${printEscape(nomCoupable)}</b> (${printEscape(ENQ_ACCESSOIRES.tete.bonnet.court.toLowerCase())} + badge étoile) · mot de passe : <b>${printEscape(ENQ_MOT_DE_PASSE)}</b>. La liste des accessoires de chacun est sur la fiche 8.</div>
        </section>
        <section class="page page--guide">
            ${entete('Préparer la salle et le jour J')}
            <h2 class="guide-h2">Les documents à imprimer</h2>
            <table class="guide-table">
                <tbody>
                    <tr><td><b>PDF 7</b></td><td>Badges des moniteurs (étoile, sapin, flocon), à découper et à épingler</td></tr>
                    <tr><td><b>PDF 8</b></td><td>Fiche des solutions et accessoires de chaque moniteur — <b>à ne pas afficher</b></td></tr>
                    <tr><td><b>PDF 9</b></td><td>Affiche d’entrée avec le QR code</td></tr>
                    <tr><td><b>PDF 10</b></td><td>Tout le matériel des ateliers : messages, étiquettes, boules, pistes, lettre, registre…</td></tr>
                    <tr><td><b>PDF 11</b></td><td>Ce guide</td></tr>
                    <tr><td><b>PDF 12</b></td><td>Les panneaux des ateliers, à poser devant chaque atelier pour les joueurs</td></tr>
                </tbody>
            </table>
            <p class="guide-text"><b>Matériel en plus :</b> ${Object.keys(ENQ_ACCESSOIRES.tete).filter(id => id !== 'aucun').map(id => `${ENQ_SUSPECTS.filter(suspect => suspect.tete === id).length} × ${printEscape(ENQ_ACCESSOIRES.tete[id].nom.replace(/^une? /, ''))}`).join(', ')}, 4 enveloppes (relais de la cheminée et du toit), 7 pochettes (lettre déchirée), 12 paquets cadeaux, le sapin en corde, un petit miroir (grotte), scotch, ciseaux, épingles. Plastifier ce qui reste au mur, et imprimer assez d’exemplaires à emporter (messages, télégrammes, lettres) pour toutes les équipes.</p>
            <h2 class="guide-h2">Les rôles le jour J</h2>
            <ul class="guide-list">
                <li><b>Aux ${murs.length} ateliers d’escalade</b> : un moniteur assure sur les deux voies. Il donne le feu vert et surveille que personne ne reste sous le grimpeur.</li>
                <li><b>À l’accueil</b> : ${printEscape(nomCoupable)} (le coupable) attend les équipes pour les aveux, avec la récompense dans le bac des chaussons.</li>
                <li><b>Un moniteur volant</b> : il remet le matériel en place entre deux équipes et aide les équipes bloquées.</li>
            </ul>
            <div class="guide-safety">
                <b>⚠️ Sécurité</b>
                <ul>
                    <li>On ne grimpe <b>jamais</b> sans le feu vert du moniteur de la voie. Pas de chrono : personne n’a de raison de se presser.</li>
                    <li>Tous les documents des ateliers d’escalade sont posés <b>à quelques mètres des voies</b>, hors de la zone de réception : personne ne doit lire ou chercher sous un grimpeur.</li>
                    <li>Tout ce qui est sur le mur (enveloppes, sapin en corde, empreintes, pochettes, pages du registre) est installé par un moniteur, sans gêner les prises ni la corde d’assurage.</li>
                    <li>La traversée du registre se fait les pieds près du sol, sur tapis, avec le feu vert du moniteur.</li>
                    <li>Pas d’écharpe ni de guirlande autour du cou pour les moniteurs (risque avec le système d’assurage).</li>
                </ul>
            </div>
        </section>`;

    const ateliers = ENQ_LIEUX.map((lieu, index) => {
        const enigme = lieu.enigme;
        const support = ENQ_GUIDE_SUPPORTS[enigme.support] || { doc: '—', remise: '—' };
        const temoin = ENQ_TEMOINS[lieu.temoin];
        const memeQuestion = enqGuideTexte(enigme.apprentis.question) === enqGuideTexte(enigme.agents.question)
            && enqGuideReponse(enigme.apprentis) === enqGuideReponse(enigme.agents);
        const question = (niveau, q) => `
            <div class="guide-q">
                <span class="guide-q-level guide-q-level--${niveau}">${niveau === 'apprentis' ? 'Apprentis 6 – 9 ans' : niveau === 'agents' ? 'Agents 10 – 13 ans' : 'Les deux niveaux'}</span>
                <p>${printEscape(enqGuideTexte(q.question))}</p>
                <p class="guide-answer">Réponse : <b>${printEscape(enqGuideReponse(q))}</b>${q.type === 'choix' ? ` <small>(choix : ${printEscape(q.choix.map(enqGuideTexte).join(', '))})</small>` : ''}</p>
                ${q.aide ? `<p class="guide-help">💡 Coup de pouce : ${printEscape(enqGuideTexte(q.aide))}</p>` : ''}
            </div>`;
        return `
            <section class="page page--guide">
                ${entete('')}
                <header class="guide-atelier-head">
                    <span class="guide-num">${index + 1}</span>
                    <div>
                        <h1>${lieu.icone} ${printEscape(lieu.titre)}</h1>
                        <p><span class="guide-tag guide-tag--${lieu.type}">${lieu.type === 'mur' ? '🧗 Escalade + mission au sol' : '🔎 Au sol'}</span></p>
                    </div>
                    <div class="guide-temoin">${lieu.temoin === 'perenoel' ? noelPereNoelSvg('guide-temoin-art') : noelLutinSvg(lieu.temoin, 'guide-temoin-art')}<small>Témoin : ${printEscape(temoin.nom)}</small></div>
                </header>
                <div class="guide-section">
                    <h2>📖 Le principe</h2>
                    <p>${printEscape(enqGuideTexte(lieu.accroche))}</p>
                </div>
                <div class="guide-section">
                    <h2>🛠️ L’installation</h2>
                    <ul>
                        <li>${printEscape(enigme.materiel)}</li>
                        <li><b>À imprimer :</b> ${printEscape(support.doc)}</li>
                    </ul>
                </div>
                <div class="guide-section">
                    <h2>⚙️ Comment ça fonctionne</h2>
                    <ol class="guide-flow">
                        ${lieu.type === 'mur' ? `
                            <li>L’appli désigne ${lieu.grimpe && lieu.grimpe.parties ? `un grimpeur par partie (${printEscape(lieu.grimpe.parties.join(', '))}), chacun son tour` : 'le grimpeur'}. Avec le feu vert du moniteur : ${printEscape(enqGuideTexte(lieu.grimpe ? lieu.grimpe.consigne : ''))}</li>
                            <li>Les autres : ${printEscape(enqGuideTexte(lieu.grimpe ? lieu.grimpe.pendant : ''))}</li>` : ''}
                        <li>${printEscape(enqGuideTexte(enigme.enVrai))}</li>
                        <li>L’équipe entre sa réponse dans l’appli :</li>
                    </ol>
                    ${memeQuestion ? question('tous', enigme.apprentis) : question('apprentis', enigme.apprentis) + question('agents', enigme.agents)}
                </div>
                <div class="guide-cols guide-cols--bottom">
                    <div class="guide-box">
                        <h2>🔓 Ce que ça révèle</h2>
                        <p>${enqGuideIndice(lieu)}</p>
                        <p>Lettre n° ${index + 1} du mot de passe : <b class="guide-letter">${printEscape(ENQ_MOT_DE_PASSE[index] || '?')}</b></p>
                    </div>
                    <div class="guide-box">
                        <h2>🔁 Entre deux équipes</h2>
                        <p>${printEscape(support.remise)}</p>
                    </div>
                </div>
            </section>`;
    });

    const fin = `
        <section class="page page--guide">
            ${entete('La fin du jeu et les questions fréquentes')}
            <h2 class="guide-h2">Le dénouement</h2>
            <ol class="guide-steps">
                <li><b>1</b><span>Quand les ${ENQ_LIEUX.length} ateliers sont faits, l’appli propose de <b>démasquer le coupable</b> parmi les ${ENQ_SUSPECTS.length} portraits. En cas d’erreur : « Relisez bien votre carnet », sans pénalité.</span></li>
                <li><b>2</b><span>Coupable trouvé (<b>${printEscape(nomCoupable)}</b>) : l’équipe remet les ${ENQ_LIEUX.length} lettres dans l’ordre. Les Apprentis voient le numéro de chaque lettre, les Agents doivent trouver le mot (« un objet que tout grimpeur connaît »).</span></li>
                <li><b>3</b><span>Mot de passe <b>${printEscape(ENQ_MOT_DE_PASSE)}</b> : les aveux s’affichent, puis « Courez à l’accueil (sans courir !) et demandez à voir le bac des chaussons ».</span></li>
                <li><b>4</b><span>À l’accueil : ${printEscape(nomCoupable)} joue les aveux et remet la récompense (les « cristaux ») cachée dans le bac des chaussons. L’écran final demande aussi de ne rien révéler aux autres équipes.</span></li>
            </ol>
            <h2 class="guide-h2">Questions fréquentes</h2>
            <dl class="guide-faq">
                <dt>Un grimpeur a oublié ce qu’il a vu sur le mur.</dt>
                <dd>Il regrimpe quand la voie est libre (bouton « Il faut regrimper ? » dans l’appli), ou un moniteur l’aide avec la fiche 8.</dd>
                <dt>Il n’y a plus d’exemplaire dans une enveloppe ou une pochette.</dt>
                <dd>Le moniteur de la voie en remet (prévoir une réserve au pied de chaque atelier, hors de portée des joueurs).</dd>
                <dt>Une équipe bloque sur une énigme.</dt>
                <dd>Le bouton « 💡 Un coup de pouce ? » donne une aide. Sinon, un moniteur peut donner la réponse (fiche 8).</dd>
                <dt>Tous les ateliers d’escalade sont occupés.</dt>
                <dd>Les équipes font les ateliers au sol en attendant : l’ordre est libre, rien ne presse.</dd>
                <dt>Le téléphone s’est éteint ou la page s’est fermée.</dt>
                <dd>La progression est gardée sur le téléphone : on rouvre la page (même QR code) et on reprend où on en était. Il faut un peu de réseau pour recharger la page.</dd>
                <dt>Une équipe veut recommencer, ou un autre groupe prend le téléphone.</dt>
                <dd>En bas de la carte des ateliers : « Recommencer une nouvelle enquête ».</dd>
                <dt>Un moniteur suspect est absent.</dt>
                <dd>Aucun problème : les indices sont dans l’appli et les documents. Seul le coupable doit être là.</dd>
                <dt>Vérifier l’enquête après une modification des textes.</dt>
                <dd>Ouvrir <b>noel-enquete.html?moniteurs</b> : la page vérifie qu’il n’y a qu’une seule solution et affiche toutes les réponses. Puis réimprimer les PDF.</dd>
            </dl>
        </section>`;

    return principe + ateliers.join('') + fin;
}

// --- 12. Panneaux des ateliers, pour les joueurs (sur les stands ou près des voies) ---
// Aucun panneau ne donne de réponse : seulement l'histoire, la mission et les règles.
const ENQ_PANNEAU_REMISE = {
    message: 'Au relais, on ne prend qu’UN message par équipe : il en faut pour tout le monde. La grille reste ici.',
    etiquettes: 'Avant de partir : remettez les paquets sur la table pour l’équipe suivante.',
    boules: 'Ne touchez pas les boules du sapin : on les lit sans les décrocher.',
    pistes: 'On ne décolle ni les empreintes ni les cartes : on les laisse pour les autres équipes.',
    telegramme: 'Au relais, on ne prend qu’UN télégramme par équipe : il en faut pour tout le monde. Le tableau reste ici.',
    miroir: 'Le message reste dans la grotte. Remettez le miroir à sa place.',
    lettre: 'On ne prend qu’UN morceau par pochette : il en faut pour toutes les équipes.',
    envers: 'Le message et les empreintes de mains restent en place.',
    registre: 'On ne décolle pas les pages du registre : on les lit pendant la traversée.'
};

function docEnquetePanneaux() {
    return ENQ_LIEUX.map((lieu, index) => {
        const temoin = lieu.temoin === 'perenoel' ? noelPereNoelSvg('panel-temoin') : noelLutinSvg(lieu.temoin, 'panel-temoin');
        const mur = lieu.type === 'mur';
        return `
            <section class="page page--panel">
                <div class="xmas-snowdots"></div>
                <div class="poster-band"></div>
                <div class="panel-head">
                    <span class="panel-num">${index + 1}</span>
                    <p class="panel-kicker">🕵️ Le sabotage du traîneau · ${mur ? '🧗 atelier d’escalade' : '🔎 atelier d’enquête'}</p>
                </div>
                <h1 class="panel-title">${lieu.icone} ${printEscape(lieu.titre)}</h1>
                <div class="panel-card">
                    <div class="panel-story">
                        ${temoin}
                        <p>${printEscape(enqGuideTexte(lieu.accroche))}</p>
                    </div>
                    <div class="panel-steps">
                        ${mur ? `
                            <div class="panel-step panel-step--climb">
                                <b>1</b>
                                <div><strong>${lieu.grimpe && lieu.grimpe.parties ? `${lieu.grimpe.parties.length} grimpes, chacun son tour` : printEscape((lieu.grimpe && lieu.grimpe.titre) || 'Un équipier grimpe')}</strong>L’appli dit qui. ${printEscape(enqGuideTexte(lieu.grimpe ? lieu.grimpe.consigne : ''))}</div>
                            </div>
                            <div class="panel-step">
                                <b>2</b>
                                <div><strong>Pendant ce temps</strong>${printEscape(enqGuideTexte(lieu.grimpe ? lieu.grimpe.pendant : ''))}</div>
                            </div>
                            <div class="panel-step">
                                <b>3</b>
                                <div><strong>Ensuite, tous ensemble&nbsp;: ${printEscape(lieu.enigme.titre)}</strong>${printEscape(enqGuideTexte(lieu.enigme.enVrai))} Puis entrez la réponse dans l’appli.</div>
                            </div>
                        ` : `
                            <div class="panel-step">
                                <b>1</b>
                                <div><strong>Votre mission&nbsp;: ${printEscape(lieu.enigme.titre)}</strong>${printEscape(enqGuideTexte(lieu.enigme.enVrai))}</div>
                            </div>
                            <div class="panel-step">
                                <b>2</b>
                                <div><strong>Dans l’appli</strong>Ouvrez l’atelier « ${printEscape(lieu.titre)} » et entrez votre réponse. Bloqués&nbsp;? Touchez «&nbsp;💡 Un coup de pouce&nbsp;».</div>
                            </div>
                        `}
                    </div>
                    <p class="panel-reward">🎁 À gagner&nbsp;: un indice sur le coupable et une lettre du mot de passe&nbsp;!</p>
                </div>
                ${mur ? `
                    <div class="panel-safety">
                        <span>✋</span>
                        <p><b>On ne grimpe JAMAIS sans le feu vert du moniteur.</b> Personne sous un grimpeur&nbsp;: on fait la mission à l’écart de la voie. Pas de chrono, on ne court pas&nbsp;!</p>
                    </div>` : ''}
                <p class="panel-reset">🔁 ${printEscape(ENQ_PANNEAU_REMISE[lieu.enigme.support] || 'Remettez tout en place pour l’équipe suivante.')}</p>
                <p class="panel-footer">Climb Up · Goûter de Noël</p>
            </section>`;
    }).join('');
}

const PRINT_DOCS = {
    'enquete-panneaux': docEnquetePanneaux,
    'enquete-guide': docEnqueteGuide,
    empreintes: docEmpreintes,
    grelots: docGrelots,
    affiches: docAffiches,
    'affiche-appli': docAfficheAppli,
    'affiche-noel': docAfficheNoel,
    'enquete-badges': docEnqueteBadges,
    'enquete-installation': docEnqueteInstallation,
    'affiche-enquete': docAfficheEnquete,
    'enquete-dossiers': docEnqueteDossiers
};
const printDoc = new URLSearchParams(location.search).get('doc') || 'affiches';
document.title = `Impression · ${printDoc}`;
document.getElementById('pages').innerHTML = (PRINT_DOCS[printDoc] || docAffiches)();
// Aperçu d'une seule page : imprimer.html?doc=grelots&page=2
const printOnlyPage = Number(new URLSearchParams(location.search).get('page'));
if (printOnlyPage > 0) {
    document.querySelectorAll('.page').forEach((page, index) => {
        if (index + 1 !== printOnlyPage) page.remove();
    });
}
