'use strict';
// Chargé par partie-lutins.html, partie-enquete.html et impressions/partie.html, juste après
// partie.js : lit la partie dans l'adresse et l'applique avant le démarrage du moteur.
// Les moteurs (js/noel/game.js, js/enquete/game.js, impressions/imprimer.js) ne sont pas
// modifiés : les quelques mots écrits en dur dans leurs écrans sont adaptés ici, à l'affichage.

const PERSO_CODE = location.hash.slice(1);
const PERSO_PARTIE = persoDecoder(PERSO_CODE);
// 'l' ou 'e' sur les pages de jeu, vide sur la page d'impression.
const PERSO_PAGE_JEU = document.documentElement.dataset.jeu || '';
const PERSO_OK = Boolean(PERSO_PARTIE)
    && (!PERSO_PAGE_JEU || PERSO_PARTIE.j === PERSO_PAGE_JEU)
    && !persoErreurs(PERSO_PARTIE).length;

if (PERSO_OK) persoAppliquer(PERSO_PARTIE);

// Chaque partie a sa propre sauvegarde : deux jeux différents ouverts sur le même téléphone
// (ou le jeu d'origine de la salle) ne se mélangent pas.
if (PERSO_PAGE_JEU) {
    let empreinte = 5381;
    for (const chiffre of PERSO_CODE) empreinte = (empreinte * 33 + chiffre.charCodeAt(0)) >>> 0;
    const suffixe = `_partie_${empreinte.toString(36)}${PERSO_CODE.length.toString(36)}`;
    ['getItem', 'setItem', 'removeItem'].forEach(methode => {
        const origine = Storage.prototype[methode];
        Storage.prototype[methode] = function persoStockage(cle, ...reste) {
            return origine.call(this, `${cle}${suffixe}`, ...reste);
        };
    });
}

// Sigle sur le tee-shirt des suspects (« FC » dans le jeu d'origine).
function persoInitiales(salle) {
    const mots = persoMajuscules(salle).split(/[^A-Z0-9]+/).filter(Boolean);
    return mots.length > 1 ? mots.slice(0, 3).map(mot => mot[0]).join('') : (mots[0] || '').slice(0, 3);
}

// Enveloppe une fonction globale du moteur pour adapter le HTML qu'elle renvoie.
function persoAdapter(nom, transforme) {
    const origine = window[nom];
    if (typeof origine === 'function') window[nom] = (...args) => transforme(origine(...args));
}

function persoLienAbime() {
    (document.querySelector('main') || document.body).innerHTML = `
        <section style="max-width:30rem;margin:2rem auto;padding:2rem 1.25rem;border-radius:1.5rem;background:#fff;color:#1B1B1B;text-align:center;font-family:sans-serif">
            <p style="font-size:3rem">🧩</p>
            <h1 style="font-size:1.5rem;font-weight:900">Ce lien est incomplet</h1>
            <p style="margin-top:.75rem">Scannez à nouveau le QR code en entier, ou demandez le lien complet à l’équipe de la salle.</p>
        </section>`;
}

document.addEventListener('DOMContentLoaded', () => {
    window.addEventListener('hashchange', () => location.reload());
    if (!PERSO_OK) {
        if (PERSO_PAGE_JEU === 'l') noelVoyage.stop();
        persoLienAbime();
        return;
    }
    const sigle = persoInitiales(PERSO_PARTIE.salle);
    persoAdapter('enqSuspectSvg', svg => svg.replace('>FC</text>', () => `>${sigle}</text>`));
    if (!PERSO_PAGE_JEU) return;

    const titre = PERSO_PARTIE.titre || PERSO_JEUX[PERSO_PARTIE.j].titre;
    document.title = `${titre} · ${PERSO_PARTIE.salle}`;
    document.querySelector('.fest-logo').textContent = `${PERSO_PARTIE.j === 'l' ? '🎄' : '🕵️'} ${titre}`;
    if (PERSO_PAGE_JEU === 'l') {
        const scene = window.noelSceneHtml;
        window.noelSceneHtml = etape => scene(etape.sansScene ? { ...etape, id: '' } : etape);
        noelVoyage.stop();
        noelRender();
        return;
    }
    persoAdapter('enqScreenIntro', html => html.replace('6 – 13 ans', '6 – 18 ans'));
    persoAdapter('enqScreenMotDePasse', html => html.replace('c’est un objet que tout grimpeur connaît…', () => enqEscape(PERSO_PARTIE.astuce || PERSO_ASTUCE)));
    enqRender();
});
