'use strict';
// Page « Créer mon jeu de Noël » : formulaire, brouillon et QR code.
// La partie en cours (creaConfig) a le format décrit en haut de partie.js. Les données de
// départ (NOEL_*, ENQ_*) ne sont jamais modifiées ici : elles servent à pré-remplir les champs.

const CREA_CLE = 'climbup_creer_brouillon_';
const CREA_RACINE = new URL('.', location.href.split(/[?#]/)[0]);
const CREA_INDICES = {
    alibi: 'innocente des suspects',
    preuve: 'preuve contre le coupable',
    mobile: 'explique pourquoi'
};
const CREA_DOCS = {
    l: [
        ['affiche-noel', 'Affiche d’entrée', 'Avec le QR code, à accrocher à l’accueil.'],
        ['affiches', 'Affiches des défis et fiche d’installation', 'Une affiche par défi, plus la liste de ce qu’il faut installer.'],
        ['empreintes', 'Empreintes au sol', 'Les traces des lutins, à scotcher d’un défi à l’autre.'],
        ['grelots', 'Grelots', 'À découper et à cacher (recto verso).']
    ],
    e: [
        ['affiche-enquete', 'Affiche d’entrée', 'Avec le QR code, à accrocher à l’accueil.'],
        ['enquete-installation', 'Fiche des moniteurs (solutions)', 'Réponses, matériel et accessoires de chaque suspect. À ne pas afficher !'],
        ['enquete-panneaux', 'Panneaux des défis', 'Un panneau par défi, à poser pour les joueurs.'],
        ['enquete-dossiers', 'Matériel des défis', 'Messages codés, étiquettes, empreintes, registre…'],
        ['enquete-badges', 'Badges des moniteurs', 'Étoile, sapin et flocon, à découper.']
    ]
};

let creaConfig = null;
let creaVue = 'choix';
let creaErreurs = [];
let creaMinuterie = null;
const creaOuverts = new Set();

function creaEscape(value) {
    return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}

// --- Brouillon (sur cet appareil) ---
function creaLireBrouillon(jeu) {
    try {
        const brouillon = JSON.parse(localStorage.getItem(CREA_CLE + jeu) || 'null');
        return brouillon && brouillon.j === jeu ? persoNettoyer(brouillon) : null;
    } catch (error) {
        return null;
    }
}

function creaSauver() {
    try {
        localStorage.setItem(CREA_CLE + creaConfig.j, JSON.stringify(creaConfig));
    } catch (error) {
        console.warn('Brouillon non sauvegardé :', error);
    }
}

function creaNouvelle(jeu) {
    return persoNettoyer({
        j: jeu,
        equipe: [['', 0, 0, 0], ['', 2, 2, 1], ['', 1, 4, 3], ['', 3, 1, 2], ['', 0, 3, 5], ['', 1, 6, 4]]
    });
}

// --- Textes de départ et textes changés ---
function creaSalle(texte) {
    return creaConfig.salle.trim() ? texte.replace(/Climb Up/g, () => creaConfig.salle.trim()) : texte;
}

function creaElement(id) {
    return (creaConfig.j === 'l' ? NOEL_CHAPITRES : ENQ_LIEUX).find(element => element.id === id);
}

function creaEstLibre(id) {
    return creaConfig.j === 'e' && creaConfig.libres.includes(id);
}

function creaTextes(id) {
    return creaConfig[creaEstLibre(id) ? 'l' : 'd'][id] || {};
}

function creaChamps(id) {
    if (creaConfig.j === 'l') return PERSO_CHAMPS_ETAPE;
    return creaEstLibre(id) ? PERSO_CHAMPS_LIBRE : persoChampsLieu(creaElement(id));
}

// Le texte affiché quand rien n'a été changé ('' pour les champs d'un défi libre).
function creaDepart(id, champ) {
    const element = creaElement(id);
    if (creaEstLibre(id)) return champ.cle === 'indice' ? creaSalle(element.indiceLibre || element.indice.apprentis) : '';
    return creaSalle(persoLire(element, champ.chemin));
}

function creaModifierTexte(id, cle, valeur) {
    const groupe = creaConfig[creaEstLibre(id) ? 'l' : 'd'];
    const champ = creaChamps(id).find(item => item.cle === cle);
    const textes = groupe[id] || (groupe[id] = {});
    if (!valeur.trim() || (champ && valeur === creaDepart(id, champ))) delete textes[cle];
    else textes[cle] = valeur;
}

function creaDepartGeneral(cle) {
    const intro = creaConfig.j === 'l' ? NOEL_INTRO : ENQ_INTRO;
    if (cle === 'titre') return intro.titre;
    if (cle === 'intro') return creaSalle(intro.texte.join('\n'));
    if (cle === 'recompense') return NOEL_FIN.accueil;
    if (cle === 'cachette') return PERSO_CACHETTE;
    return '';
}

// --- Morceaux de formulaire ---
function creaGeneral(cle, nom, { max, long = false, aide = '', exemple = '' }) {
    const valeur = creaEscape(creaConfig[cle] || creaDepartGeneral(cle));
    const attributs = `data-general="${cle}" maxlength="${max}" placeholder="${creaEscape(exemple)}" autocomplete="off"`;
    return `
        <label class="crea-champ">${nom}
            ${long ? `<textarea ${attributs} rows="5">${valeur}</textarea>` : `<input ${attributs} value="${valeur}" />`}
            ${aide ? `<small>${aide}</small>` : ''}
        </label>`;
}

function creaChampDefi(id, champ) {
    const valeur = creaEscape(creaTextes(id)[champ.cle] || creaDepart(id, champ));
    const attributs = `data-defi="${id}" data-cle="${champ.cle}" maxlength="${champ.max}" placeholder="${creaEscape(champ.exemple || '')}" autocomplete="off"`;
    const alibi = champ.cle === 'indice' && creaElement(id).indice.type === 'alibi';
    return `
        <label class="crea-champ">${champ.nom}${champ.requis ? ' *' : ''}
            ${champ.long ? `<textarea ${attributs} rows="3">${valeur}</textarea>` : `<input ${attributs} value="${valeur}" />`}
            ${alibi ? '<small>Gardez {qui} : il sera remplacé par les prénoms des suspects innocentés ici.</small>' : ''}
        </label>`;
}

function creaCorpsEtape(id) {
    const textes = creaTextes(id);
    const lutin = textes.lutin || creaElement(id).lutin;
    return `
        ${PERSO_CHAMPS_ETAPE.map(champ => creaChampDefi(id, champ)).join('')}
        <label class="crea-champ">Le lutin farceur
            <select data-defi="${id}" data-cle="lutin">
                ${Object.entries(NOEL_LUTINS).map(([cle, infos]) => `<option value="${cle}" ${cle === lutin ? 'selected' : ''}>${creaEscape(infos.nom)}</option>`).join('')}
            </select>
            <small>Ses traces de pas mènent à ce défi.</small>
        </label>
        <label class="crea-champ">Le dessin animé
            <select data-defi="${id}" data-cle="fixe">
                <option value="">Garder l’animation d’origine</option>
                <option value="1" ${textes.fixe ? 'selected' : ''}>Montrer seulement le lutin (si votre défi est différent)</option>
            </select>
        </label>`;
}

function creaCorpsLieu(id) {
    const lieu = creaElement(id);
    const libre = creaEstLibre(id);
    const type = creaTextes(id).type || lieu.type;
    return `
        <div class="crea-modes" role="group" aria-label="Type de défi">
            <button type="button" class="${libre ? '' : 'is-on'}" aria-pressed="${!libre}" onclick="creaActions.libre('${id}', false)">Défi d’origine</button>
            <button type="button" class="${libre ? 'is-on' : ''}" aria-pressed="${libre}" onclick="creaActions.libre('${id}', true)">Mon propre défi</button>
        </div>
        <p class="crea-help">${libre
            ? 'Inventez ce que vous voulez : l’appli donne votre mission, pose votre question et vérifie la réponse.'
            : 'Changez les textes que vous voulez. Le matériel à imprimer s’adapte à vos réponses.'}</p>
        ${libre ? `
            <label class="crea-champ">Où se passe le défi ?
                <select data-defi="${id}" data-cle="type">
                    <option value="mur" ${type === 'mur' ? 'selected' : ''}>🧗 Sur le mur : un équipier grimpe</option>
                    <option value="sol" ${type === 'sol' ? 'selected' : ''}>🔎 Au sol</option>
                </select>
            </label>` : ''}
        ${creaChamps(id).map(champ => creaChampDefi(id, champ)).join('')}`;
}

function creaDefi(id, rang, total) {
    const lutins = creaConfig.j === 'l';
    const element = creaElement(id);
    const actif = creaConfig[lutins ? 'etapes' : 'lieux'].includes(id);
    const ouvert = actif && creaOuverts.has(id);
    const titre = creaTextes(id).titre || element.titre;
    const type = (creaEstLibre(id) && creaTextes(id).type) || element.type;
    const infos = lutins
        ? `${NOEL_SYMBOLES[element.symbole].emoji} ${NOEL_LUTINS[creaTextes(id).lutin || element.lutin].nom}`
        : `${type === 'mur' ? '🧗 Escalade' : '🔎 Au sol'} · ${CREA_INDICES[element.indice.type]}${creaEstLibre(id) ? ' · votre défi' : ''}`;
    return `
        <div class="crea-defi ${actif ? '' : 'est-off'} ${actif && creaErreurs.some(erreur => erreur.lieu === id) ? 'a-corriger' : ''}" data-carte="${id}">
            <div class="crea-defi-tete">
                <input type="checkbox" ${actif ? 'checked' : ''} aria-label="Garder le défi ${creaEscape(titre)}" onchange="creaActions.activer('${id}', this.checked)" />
                <button type="button" class="crea-defi-ouvrir" aria-expanded="${ouvert}" ${actif ? '' : 'disabled'} onclick="creaActions.ouvrir('${id}')">
                    <span class="crea-defi-icone">${lutins ? (actif ? rang + 1 : '–') : element.icone}</span>
                    <span><span class="crea-defi-titre">${creaEscape(titre)}</span><span class="crea-defi-infos">${creaEscape(infos)}</span></span>
                    ${actif ? `<span class="crea-defi-fleche">${ouvert ? 'Fermer ▲' : 'Modifier ▼'}</span>` : ''}
                </button>
                ${lutins && actif ? `
                    <span class="crea-ordre">
                        <button type="button" aria-label="Monter" ${rang === 0 ? 'disabled' : ''} onclick="creaActions.deplacer('${id}', -1)">↑</button>
                        <button type="button" aria-label="Descendre" ${rang === total - 1 ? 'disabled' : ''} onclick="creaActions.deplacer('${id}', 1)">↓</button>
                    </span>` : ''}
            </div>
            ${ouvert ? `<div class="crea-defi-corps">${lutins ? creaCorpsEtape(id) : creaCorpsLieu(id)}</div>` : ''}
        </div>`;
}

function creaPortrait([, peau, cheveux, coiffure], coupable) {
    return enqSuspectSvg({
        tete: coupable ? 'bonnet' : 'aucun',
        badge: coupable ? 'etoile' : 'flocon',
        look: { peau: PERSO_PEAUX[peau], cheveux: PERSO_CHEVEUX[cheveux], coiffure: PERSO_COIFFURES[coiffure] }
    }).replace('>FC</text>', '></text>');
}

function creaEquipe() {
    return `
        <section class="crea-card">
            <h2>🕵️ Les suspects</h2>
            <p class="crea-help">Votre équipe : de ${PERSO_EQUIPE_MIN} à ${PERSO_EQUIPE_MAX} personnes, l’idéal est 7 ou plus. Cochez le coupable : il doit être présent le jour du jeu. Les alibis et les accessoires sont répartis tout seuls.</p>
            <div class="crea-equipe">
                ${creaConfig.equipe.map((membre, index) => {
                    const coupable = index === creaConfig.coupable;
                    return `
                        <div class="crea-membre ${coupable ? 'est-coupable' : ''}">
                            ${creaPortrait(membre, coupable)}
                            <input data-membre="${index}" maxlength="20" autocomplete="off" placeholder="Prénom" aria-label="Prénom du suspect ${index + 1}" value="${creaEscape(membre[0])}" />
                            <button type="button" class="crea-suppr" aria-label="Supprimer ce suspect" onclick="creaActions.supprimer(${index})">✕</button>
                            <div class="crea-looks">
                                <button type="button" class="crea-puce" onclick="creaActions.look(${index}, 1)">Peau</button>
                                <button type="button" class="crea-puce" onclick="creaActions.look(${index}, 2)">Cheveux</button>
                                <button type="button" class="crea-puce" onclick="creaActions.look(${index}, 3)">Coiffure</button>
                                <label class="crea-coupable"><input type="radio" name="coupable" ${coupable ? 'checked' : ''} onchange="creaActions.coupable(${index})" /> Coupable</label>
                            </div>
                        </div>`;
                }).join('')}
            </div>
            ${creaConfig.equipe.length < PERSO_EQUIPE_MAX ? '<button type="button" class="crea-btn mt-4" onclick="creaActions.ajouter()">➕ Ajouter un suspect</button>' : ''}
        </section>`;
}

// --- Vues ---
function creaVueChoix() {
    return `
        <section class="crea-card">
            <h1>Un jeu de Noël pour votre salle</h1>
            <p class="crea-help">Choisissez un jeu, adaptez les défis, et repartez avec un QR code et tous les documents à imprimer. Sans compte : tout votre jeu tient dans le QR code.</p>
            <div class="crea-jeux">
                <button type="button" class="crea-jeu" onclick="creaActions.choisir('l')">
                    <span class="crea-jeu-art">${['pepin', 'grelot', 'paillette'].map(id => noelLutinSvg(id)).join('')}</span>
                    <b>3 – 5 ans</b>
                    <strong>La mission des lutins farceurs</strong>
                    <small>Avec un parent, l’enfant répare les bêtises des lutins et retrouve les grelots du traîneau.</small>
                </button>
                <button type="button" class="crea-jeu" onclick="creaActions.choisir('e')">
                    <span class="crea-jeu-art">${creaPortrait(['', 0, 0, 0], false)}${creaPortrait(['', 3, 1, 1], true)}${creaPortrait(['', 1, 4, 3], false)}</span>
                    <b>6 – 18 ans</b>
                    <strong>Le sabotage du traîneau</strong>
                    <small>Une enquête : des défis, des indices, et un coupable caché parmi votre équipe.</small>
                </button>
            </div>
            <form class="mt-5" onsubmit="creaActions.importer(event)">
                <label class="crea-champ">Modifier un jeu déjà créé
                    <input name="lien" autocomplete="off" placeholder="Collez ici le lien du jeu" />
                </label>
                <button type="submit" class="crea-btn mt-3">Ouvrir ce jeu</button>
                <p id="crea-import-ko" class="crea-note crea-note--ko" role="alert" hidden>Ce lien n’est pas reconnu. Copiez-le en entier, y compris les chiffres après le « # ».</p>
            </form>
        </section>`;
}

function creaVueEditeur() {
    const lutins = creaConfig.j === 'l';
    const tous = (lutins ? NOEL_CHAPITRES : ENQ_LIEUX).map(element => element.id);
    const actifs = lutins ? creaConfig.etapes : creaConfig.lieux;
    // Lutins : les défis gardés dans l'ordre du jeu, puis les autres. Enquête : ordre fixe.
    const liste = lutins ? [...actifs, ...tous.filter(id => !actifs.includes(id))] : tous;
    return `
        <section class="crea-card">
            <button type="button" class="crea-lien" style="margin-top:0" onclick="creaActions.retour()">← Choisir un autre jeu</button>
            <h1 class="mt-2">${lutins ? 'Le jeu des 3 – 5 ans' : 'L’enquête des 6 – 18 ans'}</h1>
            <p class="crea-help">Tout est déjà rempli : changez seulement ce que vous voulez. Votre brouillon est gardé sur cet appareil.</p>
            ${creaGeneral('salle', 'Nom de votre salle *', { max: 40, exemple: 'Ex. : Bloc & Co' })}
            ${creaGeneral('titre', 'Titre du jeu', { max: 50 })}
            ${creaGeneral('intro', 'L’histoire du début', { max: 1200, long: true, aide: `Un paragraphe par ligne. Les mots entre accolades se remplissent tout seuls : {nombre} = nombre de défis${lutins ? '' : ', {heure} = heure du vol'}.` })}
            ${lutins ? creaGeneral('recompense', 'Message de fin (où aller chercher la récompense)', { max: 200 }) : ''}
        </section>
        ${lutins ? '' : creaEquipe()}
        <section class="crea-card">
            <h2>${lutins ? '🔔 Les défis' : '🗺️ Les défis'}</h2>
            <p class="crea-help">${lutins
                ? 'Décochez ceux que vous ne voulez pas, et changez l’ordre avec les flèches : tout le monde les fait du premier au dernier.'
                : `Décochez ceux que vous ne voulez pas (gardez-en au moins ${PERSO_LIEUX_MIN}). Pour chacun : gardez le défi d’origine, ou inventez le vôtre.`}</p>
            <div class="crea-defis">${liste.map((id, index) => creaDefi(id, index, actifs.length)).join('')}</div>
        </section>
        ${lutins ? '' : `
            <section class="crea-card">
                <h2>🔓 La fin de l’enquête</h2>
                ${creaGeneral('mdp', `Mot de passe (${actifs.length} lettres : une par défi)`, { max: 20, exemple: PERSO_MOTS[actifs.length] || '', aide: PERSO_MOTS[actifs.length] ? `Laissez vide pour utiliser « ${PERSO_MOTS[actifs.length]} ».` : '' })}
                ${creaGeneral('astuce', 'Aide pour trouver le mot de passe', { max: 120, exemple: PERSO_ASTUCE })}
                ${creaGeneral('cachette', 'Où est cachée la récompense ?', { max: 80, aide: 'Complète la phrase « J’ai caché les cristaux… ».' })}
            </section>`}
        <section class="crea-card">
            <h2>✨ C’est prêt ?</h2>
            <p id="crea-taille" class="crea-help"></p>
            <div id="crea-erreurs">${creaHtmlErreurs()}</div>
            <button type="button" class="crea-btn crea-btn--grand" onclick="creaActions.creer()">Créer mon jeu 🎁</button>
            <button type="button" class="crea-lien" onclick="creaActions.effacer()">Tout effacer et recommencer</button>
        </section>`;
}

function creaHtmlErreurs() {
    if (!creaErreurs.length) return '';
    return `<div class="crea-note crea-note--ko" role="alert"><b>Encore quelques points à corriger :</b><ul>${creaErreurs.map(erreur => `<li>${creaEscape(erreur.texte)}</li>`).join('')}</ul></div>`;
}

function creaQrActuel() {
    const code = persoEncoder(creaConfig);
    const lien = persoLien(CREA_RACINE, creaConfig.j, code);
    return { code, lien, qr: persoQr(lien) };
}

function creaMessageTaille(qr) {
    if (!qr) return '🔴 Vos textes sont trop longs pour un QR code : raccourcissez-en quelques-uns. Le lien, lui, fonctionne toujours.';
    if (qr.taille <= PERSO_QR_FACILE) return '🟢 QR code facile à scanner.';
    if (qr.taille <= PERSO_QR_MOYEN) return '🟠 QR code dense : imprimez-le en grand, au moins 12 cm de côté.';
    return '🔴 QR code très dense, difficile à scanner pour certains téléphones. Raccourcissez des textes, ou partagez plutôt le lien.';
}

function creaVueResultat() {
    const { code, lien, qr } = creaQrActuel();
    const local = !/^https:$/.test(location.protocol);
    return `
        <section class="crea-card text-center">
            <h1>Votre jeu est prêt ! 🎉</h1>
            <p class="crea-help">${creaEscape(creaConfig.titre || creaDepartGeneral('titre'))} · ${creaEscape(creaConfig.salle)}</p>
            ${qr ? `<div class="crea-qr">${persoQrSvg(qr)}</div>` : ''}
            <p class="crea-help">${creaMessageTaille(qr)} Testez-le avec votre téléphone avant d’imprimer.</p>
            ${local ? '<p class="crea-note">⚠️ Cette page est ouverte depuis une adresse de test : ce QR code ne marchera pas sur les téléphones. Recréez-le depuis le site publié.</p>' : ''}
            <div class="crea-actions">
                <a class="crea-btn crea-btn--vert" href="${lien}" target="_blank" rel="noopener">▶️ Tester le jeu</a>
                <button type="button" class="crea-btn" data-copier="${lien}" onclick="creaActions.copier(this)">🔗 Copier le lien</button>
                ${qr ? `<a class="crea-btn" href="${persoQrPng(qr)}" download="qr-code-jeu-de-noel.png">⬇️ Image du QR code</a>` : ''}
                ${creaConfig.j === 'e' ? `<a class="crea-btn" href="${lien.replace('#', '?moniteurs#')}" target="_blank" rel="noopener">🗝️ Solutions</a>` : ''}
            </div>
        </section>
        <section class="crea-card">
            <h2>🖨️ À imprimer</h2>
            <div class="crea-docs">
                ${CREA_DOCS[creaConfig.j].map(([doc, nom, texte]) => `<a href="${new URL(`impressions/partie.html?doc=${doc}`, CREA_RACINE).href}#${code}" target="_blank" rel="noopener"><b>${nom}</b><span>${texte}</span></a>`).join('')}
            </div>
            <p class="crea-note">Si vous modifiez le jeu plus tard, le QR code change : il faudra le réimprimer. Gardez le lien, il permet de rouvrir votre jeu ici pour le modifier.</p>
            <button type="button" class="crea-btn mt-4" onclick="creaActions.modifier()">✏️ Modifier mon jeu</button>
        </section>`;
}

// --- Rendu ---
function creaRender() {
    const vues = { choix: creaVueChoix, editeur: creaVueEditeur, resultat: creaVueResultat };
    document.getElementById('crea-main').innerHTML = vues[creaVue]();
    if (creaVue === 'editeur') creaTaille();
}

function creaAller(vue) {
    creaVue = vue;
    creaRender();
    window.scrollTo({ top: 0 });
}

function creaTaille() {
    const zone = document.getElementById('crea-taille');
    if (zone) zone.textContent = creaMessageTaille(creaQrActuel().qr);
}

// Après une modification : brouillon tout de suite, taille du QR code quand la saisie s'arrête.
function creaChange() {
    creaSauver();
    window.clearTimeout(creaMinuterie);
    creaMinuterie = window.setTimeout(creaTaille, 400);
}

function creaChangeEtRender() {
    creaSauver();
    creaRender();
}

function creaOuvrirPartie(config) {
    creaConfig = config;
    creaErreurs = [];
    creaOuverts.clear();
    creaSauver();
    creaAller('editeur');
}

// Un lien collé ne remplace pas un brouillon sans prévenir.
function creaImporterCode(code) {
    const config = persoDecoder(code);
    if (!config) return false;
    if (creaLireBrouillon(config.j) && !window.confirm('Ouvrir ce jeu remplacera votre brouillon en cours. Continuer ?')) return true;
    creaOuvrirPartie(config);
    return true;
}

window.creaActions = {
    choisir(jeu) {
        creaOuvrirPartie(creaLireBrouillon(jeu) || creaNouvelle(jeu));
    },
    importer(event) {
        event.preventDefault();
        const lien = String(new FormData(event.currentTarget).get('lien') || '').trim();
        document.getElementById('crea-import-ko').hidden = creaImporterCode(lien.split('#').pop());
    },
    retour() {
        creaAller('choix');
    },
    modifier() {
        creaAller('editeur');
    },
    ouvrir(id) {
        if (!creaOuverts.delete(id)) creaOuverts.add(id);
        creaRender();
    },
    activer(id, actif) {
        const cle = creaConfig.j === 'l' ? 'etapes' : 'lieux';
        const restants = creaConfig[cle].filter(autre => autre !== id);
        if (actif) restants.push(id);
        creaConfig[cle] = creaConfig.j === 'l' ? restants : ENQ_LIEUX.map(lieu => lieu.id).filter(autre => restants.includes(autre));
        creaChangeEtRender();
    },
    deplacer(id, sens) {
        const etapes = creaConfig.etapes;
        const index = etapes.indexOf(id);
        [etapes[index], etapes[index + sens]] = [etapes[index + sens], etapes[index]];
        creaChangeEtRender();
    },
    libre(id, libre) {
        creaConfig.libres = creaConfig.libres.filter(autre => autre !== id);
        if (libre) creaConfig.libres.push(id);
        creaChangeEtRender();
    },
    ajouter() {
        const rang = creaConfig.equipe.length;
        creaConfig.equipe.push(['', rang % 4, rang % PERSO_CHEVEUX.length, rang % PERSO_COIFFURES.length]);
        creaChangeEtRender();
        document.querySelector(`[data-membre="${rang}"]`).focus();
    },
    supprimer(index) {
        creaConfig.equipe.splice(index, 1);
        if (creaConfig.coupable > index) creaConfig.coupable -= 1;
        else if (creaConfig.coupable === index) creaConfig.coupable = 0;
        creaChangeEtRender();
    },
    coupable(index) {
        creaConfig.coupable = index;
        creaChangeEtRender();
    },
    look(index, place) {
        const taille = [0, PERSO_PEAUX.length, PERSO_CHEVEUX.length, PERSO_COIFFURES.length][place];
        creaConfig.equipe[index][place] = (creaConfig.equipe[index][place] + 1) % taille;
        creaChangeEtRender();
    },
    creer() {
        creaErreurs = persoErreurs(creaConfig);
        if (!creaErreurs.length) {
            creaAller('resultat');
            return;
        }
        creaErreurs.filter(erreur => erreur.lieu).forEach(erreur => creaOuverts.add(erreur.lieu));
        creaRender();
        document.getElementById('crea-erreurs').scrollIntoView({ block: 'center' });
    },
    copier(bouton) {
        const texte = bouton.textContent;
        navigator.clipboard.writeText(bouton.dataset.copier).then(() => {
            bouton.textContent = '✅ Lien copié';
            window.setTimeout(() => { bouton.textContent = texte; }, 2000);
        }).catch(() => window.prompt('Copiez ce lien :', bouton.dataset.copier));
    },
    effacer() {
        if (!window.confirm('Effacer tous vos changements et repartir du jeu d’origine ?')) return;
        creaOuvrirPartie(creaNouvelle(creaConfig.j));
    }
};

// --- Saisie ---
function creaSaisie(event) {
    const { general, defi, cle, membre } = event.target.dataset;
    const valeur = event.target.value;
    if (general) creaConfig[general] = valeur === creaDepartGeneral(general) ? '' : valeur;
    else if (membre) creaConfig.equipe[Number(membre)][0] = valeur;
    else if (defi) creaModifierTexte(defi, cle, valeur);
    else return;
    creaChange();
}

// En quittant un champ : un champ vidé reprend son texte de départ, et le reste de la page
// (titres des défis, nom de la salle) se met à jour sans perdre le champ suivant.
function creaFinSaisie(event) {
    const { general, defi, cle } = event.target.dataset;
    if (general && !event.target.value.trim()) event.target.value = creaDepartGeneral(general);
    if (!defi) return;
    const champ = creaChamps(defi).find(item => item.cle === cle);
    if (champ && !event.target.value.trim()) event.target.value = creaDepart(defi, champ);
    if (cle === 'titre') document.querySelector(`[data-carte="${defi}"] .crea-defi-titre`).textContent = event.target.value || creaElement(defi).titre;
}

function creaInit() {
    document.getElementById('crea-decor').innerHTML = getSeasonalDecor('christmas');
    document.getElementById('crea-garland').outerHTML = getFestGarland();
    const main = document.getElementById('crea-main');
    main.addEventListener('input', creaSaisie);
    main.addEventListener('change', creaFinSaisie);
    creaRender();
    // creer.html#<chiffres> : rouvre une partie. L'adresse est ensuite nettoyée pour qu'un
    // rechargement reprenne le brouillon.
    if (location.hash.length > 1) {
        const code = location.hash.slice(1);
        history.replaceState(null, '', location.pathname);
        creaImporterCode(code);
    }
}

creaInit();
