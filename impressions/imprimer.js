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

const PRINT_DOCS = { empreintes: docEmpreintes, grelots: docGrelots, affiches: docAffiches };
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
