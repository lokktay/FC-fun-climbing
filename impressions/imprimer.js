'use strict';
// Construit les pages à imprimer (A4) à partir des données du jeu de Noël.

const PRINT_LUTINS = ['pepin', 'grelot', 'paillette'];
const PRINT_COULEURS_NOMS = { pepin: 'vertes', grelot: 'rouges', paillette: 'violettes' };

function printEscape(value) {
    return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]))
        .replace(/ ([!?:;])/g, '&nbsp;$1');
}

// Même forme d'empreinte que dans l'appli (js/noel/voyage.js), orteils vers le haut.
function printFootSvg(color, mirror) {
    return `<svg viewBox="0 0 24 34" style="${mirror ? 'transform:scaleX(-1)' : ''}"><ellipse cx="12" cy="22" rx="8" ry="11" fill="${color}"/><circle cx="5" cy="7" r="3" fill="${color}"/><circle cx="11" cy="4" r="3.2" fill="${color}"/><circle cx="17.5" cy="6" r="2.8" fill="${color}"/><ellipse cx="12" cy="23" rx="3.2" ry="4.2" fill="#fff" opacity=".35"/></svg>`;
}

function chaptersOf(lutinId) {
    return NOEL_CHAPITRES.filter(chapter => chapter.lutin === lutinId || chapter.lutin === 'tous');
}

// --- 1. Empreintes à scotcher au sol ---
function docEmpreintes() {
    const pages = [];
    PRINT_LUTINS.forEach(id => {
        const lutin = NOEL_LUTINS[id];
        const vers = chaptersOf(id).map(chapter => `« ${chapter.titre} »`).join(', ');
        for (let sheet = 0; sheet < 2; sheet += 1) {
            pages.push(`
                <section class="page page--feet">
                    <header class="feet-header">
                        ${noelLutinSvg(id, 'feet-header-lutin')}
                        <div>
                            <strong>Traces de ${printEscape(lutin.nom)} (${PRINT_COULEURS_NOMS[id]}) · feuille ${sheet + 1}</strong>
                            <span>À scotcher au sol pour mener vers : ${printEscape(vers)}</span>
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
    const recap = `
        <section class="page page--poster">
            <div class="poster-band"></div>
            <h1 class="poster-title">Installation des jeux</h1>
            <p class="poster-intro">La mission des lutins farceurs · ${NOEL_CHAPITRES.length} jeux dans l'ordre de l'histoire. Les familles commencent au jeu ${NOEL_DEPARTS.join(' ou au jeu ')}.</p>
            <table class="recap">
                <thead><tr><th>#</th><th>Jeu</th><th>Zone</th><th>Traces qui y mènent</th><th>Grelot</th><th>Mini-jeu dans l'appli</th></tr></thead>
                <tbody>
                    ${NOEL_CHAPITRES.map((chapter, index) => {
                        const ids = chapter.lutin === 'tous' ? PRINT_LUTINS : [chapter.lutin];
                        return `
                            <tr>
                                <td class="recap-num">${index + 1}</td>
                                <td><strong>${printEscape(chapter.titre)}</strong><br><small>${printEscape(chapter.mission)}</small></td>
                                <td>${printEscape(chapter.zone)}<br><small>${printEscape(chapter.cachette)}</small></td>
                                <td>${ids.map(id => `<span class="recap-dot" style="background:${NOEL_LUTINS[id].couleur}"></span>${printEscape(NOEL_LUTINS[id].nom)}`).join('<br>')}</td>
                                <td class="recap-emoji">${NOEL_SYMBOLES[chapter.symbole].emoji}</td>
                                <td><small>${printEscape(NOEL_INTERACTIONS[chapter.interaction] || '')}</small></td>
                            </tr>`;
                    }).join('')}
                </tbody>
            </table>
            <ul class="recap-notes">
                <li>Entre deux jeux, scotcher 5 à 8 empreintes de la couleur du lutin du jeu suivant (pour « Le parcours du lutin », alterner les trois couleurs).</li>
                <li>Cacher dans chaque zone une réserve de grelots du bon dessin : chaque enfant en prend un pour valider l'étape dans l'appli, et le garde.</li>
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
                        <span>🔔 7 bêtises à réparer, 7 grelots à retrouver</span>
                    </div>
                </div>
            </div>
            <div class="xmas-ground"></div>
            <div class="xmas-ground-trees"><span>🎄</span><span>⛄</span><span>🎁</span><span>🎄</span></div>
        </section>`;
}

const PRINT_DOCS = {
    empreintes: docEmpreintes,
    grelots: docGrelots,
    affiches: docAffiches,
    'affiche-appli': docAfficheAppli,
    'affiche-noel': docAfficheNoel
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
