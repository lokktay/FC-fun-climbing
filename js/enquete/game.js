'use strict';
// Moteur de l'enquête « Le sabotage du traîneau » : état, écrans, carnet des suspects.
// Les textes sont dans js/enquete/story.js, les mini-jeux dans js/enquete/jeux.js.
// La progression reste sur le téléphone de l'équipe (localStorage) : pas de compte, pas de réseau.

const ENQ_STORAGE_KEY = 'climbup_noel_enquete_v1';
const ENQ_SCREENS = ['intro', 'equipe', 'regles', 'carte', 'lieu', 'grimpe', 'jeu', 'indice', 'carnet', 'accusation', 'motdepasse', 'fin'];

let enqState = null;

function enqLieu(id) {
    return ENQ_LIEUX.find(lieu => lieu.id === id);
}

function enqSuspect(id) {
    return ENQ_SUSPECTS.find(suspect => suspect.id === id);
}

function enqNiveau() {
    return ENQ_NIVEAUX[enqState.equipe.niveau] ? enqState.equipe.niveau : 'apprentis';
}

function enqIndiceTexte(lieu) {
    return enqTexte(lieu.indice[enqNiveau()] || lieu.indice.apprentis);
}

function enqLettre(lieu) {
    return ENQ_MOT_DE_PASSE[ENQ_LIEUX.indexOf(lieu)] || '?';
}

function enqProgres(id) {
    enqState.progres[id] = enqState.progres[id] || { jeu: false, fini: false };
    return enqState.progres[id];
}

function enqFinis() {
    return ENQ_LIEUX.filter(lieu => enqState.progres[lieu.id] && enqState.progres[lieu.id].fini);
}

// Jeu en solo : un seul enquêteur, qui grimpe à chaque lieu d'escalade.
function enqSolo() {
    return Boolean(enqState.equipe.solo);
}

// « Équipe Les Super Lutins » ou, en solo, « Dossier de Léa ».
function enqNomEquipe() {
    return enqSolo() ? `Dossier de ${enqState.equipe.nom}` : `Équipe ${enqState.equipe.nom}`;
}

// Texte de règle selon le mode (voir ENQ_REGLES).
function enqRegle(regle) {
    return enqSolo() && regle.solo ? regle.solo : regle.texte;
}

// Consigne de grimpe : celle de l'atelier (champ « grimpe ») ou la consigne générale.
function enqGrimpeTexte(lieu, cle) {
    return (lieu.grimpe && lieu.grimpe[cle]) || ENQ_GRIMPE[cle];
}

// Les grimpes d'un atelier : une seule, ou une par partie (ex. une par piste d'empreintes).
function enqParties(lieu) {
    return (lieu.grimpe && lieu.grimpe.parties) || [];
}

// Prénom de l'équipier qui grimpe au prochain lieu d'escalade (à tour de rôle).
// « decalage » : pour un atelier à plusieurs grimpes, le 2e, le 3e grimpeur…
function enqGrimpeur(decalage = 0) {
    const membres = enqState.equipe.membres;
    if (!membres.length) return 'Un équipier';
    return membres[(enqState.grimpeur + decalage) % membres.length];
}

// --- Sauvegarde ---
function enqNewState() {
    return {
        screen: 'intro',
        equipe: { nom: '', membres: [], niveau: 'apprentis', solo: false },
        lieu: null,
        progres: {},
        ordreFini: [],
        rayes: [],
        grimpeur: 0,
        retour: 'carte',
        erreur: null,
        // Ordre de suggestion propre à l'équipe, pour que les équipes se répartissent.
        melange: enqShuffle(ENQ_LIEUX.map(lieu => lieu.id))
    };
}

function enqLoadState() {
    try {
        const saved = JSON.parse(localStorage.getItem(ENQ_STORAGE_KEY) || 'null');
        const valid = saved
            && ENQ_SCREENS.includes(saved.screen)
            && saved.equipe && Array.isArray(saved.equipe.membres)
            && saved.progres && typeof saved.progres === 'object'
            && Array.isArray(saved.rayes)
            && Array.isArray(saved.melange) && saved.melange.length === ENQ_LIEUX.length && saved.melange.every(id => enqLieu(id))
            && (!saved.lieu || enqLieu(saved.lieu));
        if (valid) return { ...enqNewState(), ...saved };
    } catch (error) {
        console.warn('Progression de l’enquête illisible :', error);
    }
    return enqNewState();
}

function enqSaveState() {
    try {
        localStorage.setItem(ENQ_STORAGE_KEY, JSON.stringify(enqState));
    } catch (error) {
        console.warn('Sauvegarde de l’enquête impossible :', error);
    }
}

// --- Navigation ---
function enqGo(screen) {
    enqState.screen = screen;
    enqSaveState();
    enqRender();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Lieu conseillé : le premier non fait de l'ordre de l'équipe, en alternant mur et sol.
function enqConseil() {
    const restants = enqState.melange.map(enqLieu).filter(lieu => !enqProgres(lieu.id).fini);
    if (!restants.length) return null;
    const dernier = enqLieu(enqState.ordreFini[enqState.ordreFini.length - 1]);
    return (dernier && restants.find(lieu => lieu.type !== dernier.type)) || restants[0];
}

// Suspects que l'indice permet de rayer (aide du niveau Apprentis).
function enqARayer(lieu) {
    const indice = lieu.indice;
    if (indice.type === 'alibi') return indice.innocente || [];
    if (indice.type === 'preuve' && indice.critere) {
        return ENQ_SUSPECTS.filter(suspect => Object.entries(indice.critere).some(([key, value]) => suspect[key] !== value)).map(suspect => suspect.id);
    }
    return [];
}

function enqTerminerLieu(lieu) {
    const progres = enqProgres(lieu.id);
    if (progres.fini) return;
    progres.fini = true;
    enqState.ordreFini.push(lieu.id);
    if (lieu.type === 'mur') enqState.grimpeur += Math.max(1, enqParties(lieu).length);
    enqSfx('clue');
    enqGo('indice');
}

window.enqActions = {
    commencer() {
        enqGo(enqState.equipe.nom ? 'carte' : 'equipe');
    },
    // Choix « Seul » ou « En équipe » en haut du formulaire.
    mode(solo) {
        enqState.equipe.solo = Boolean(solo);
        enqSaveState();
        enqRender();
    },
    setEquipe(event) {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const niveau = form.get('niveau') === 'agents' ? 'agents' : 'apprentis';
        if (enqSolo()) {
            const prenom = String(form.get('prenom') || '').trim().slice(0, 20);
            if (!prenom) return;
            enqState.equipe = { nom: prenom, membres: [prenom], niveau, solo: true };
        } else {
            const nom = String(form.get('nom') || '').trim().slice(0, 30);
            const membres = form.getAll('membre').map(value => String(value).trim().slice(0, 20)).filter(Boolean);
            if (!nom) return;
            enqState.equipe = { nom, membres, niveau, solo: false };
        }
        enqGo('regles');
    },
    carte() {
        enqGo('carte');
    },
    ouvrir(id) {
        if (!enqLieu(id)) return;
        enqState.lieu = id;
        enqGo(enqProgres(id).fini ? 'indice' : 'lieu');
    },
    arrive() {
        const lieu = enqLieu(enqState.lieu);
        const progres = enqProgres(lieu.id);
        if (lieu.type === 'mur') {
            enqGo('grimpe');
            return;
        }
        enqGo(progres.jeu ? 'indice' : 'jeu');
    },
    grimpeurSuivant() {
        enqState.grimpeur += 1;
        enqSaveState();
        enqRender();
    },
    // Le grimpeur est redescendu avec ce qu'il a trouvé sur le mur : place à l'énigme.
    grimpeParti() {
        enqGo('jeu');
    },
    jeuGagne() {
        const lieu = enqLieu(enqState.lieu);
        enqProgres(lieu.id).jeu = true;
        enqTerminerLieu(lieu);
    },
    carnet() {
        if (enqState.screen !== 'carnet') enqState.retour = enqState.screen;
        enqGo('carnet');
    },
    retourCarnet() {
        enqGo(ENQ_SCREENS.includes(enqState.retour) && enqState.retour !== 'carnet' ? enqState.retour : 'carte');
    },
    rayer(id) {
        const index = enqState.rayes.indexOf(id);
        if (index >= 0) enqState.rayes.splice(index, 1);
        else enqState.rayes.push(id);
        enqSfx('tap');
        enqSaveState();
        enqRender();
    },
    rayerIndice() {
        const lieu = enqLieu(enqState.lieu);
        enqARayer(lieu).forEach(id => {
            if (!enqState.rayes.includes(id)) enqState.rayes.push(id);
        });
        enqSfx('tap');
        enqSaveState();
        enqRender();
    },
    accusation() {
        enqState.erreur = null;
        enqGo('accusation');
    },
    accuser(id) {
        if (id === ENQ_COUPABLE) {
            enqState.erreur = null;
            enqSfx('success');
            enqGo('motdepasse');
            return;
        }
        enqState.erreur = id;
        enqSfx('wrong');
        enqVibrate(200);
        enqSaveState();
        enqRender();
    },
    motDePasse(event) {
        event.preventDefault();
        const normalise = value => String(value).toUpperCase().normalize('NFD').replace(/[^A-Z]/g, '');
        const answer = normalise(new FormData(event.currentTarget).get('mot'));
        if (answer === normalise(ENQ_MOT_DE_PASSE)) {
            enqSfx('success');
            enqGo('fin');
            return;
        }
        enqSfx('wrong');
        enqVibrate(200);
        const oops = document.getElementById('enq-mdp-oops');
        if (oops) oops.hidden = false;
    },
    recommencer() {
        if (!window.confirm('Effacer cette enquête et recommencer (nouvel enquêteur ou nouvelle équipe) ?')) return;
        enqState = enqNewState();
        enqGo('intro');
    }
};

// --- Morceaux d'écran ---
function enqTemoinArt(id, className) {
    return `<div class="enq-art">${enqTemoinSvg(id, className)}</div>`;
}

function enqLettres() {
    return `
        <div class="enq-letters" aria-label="Lettres du mot de passe">
            ${ENQ_LIEUX.map((lieu, index) => {
                const fini = enqProgres(lieu.id).fini;
                return `<span class="${fini ? 'is-on' : ''}"><b>${fini ? enqLettre(lieu) : '?'}</b><i>${index + 1}</i></span>`;
            }).join('')}
        </div>`;
}

function enqBoutonsBas() {
    return `
        <div class="enq-bottom">
            <button type="button" class="enq-btn enq-btn--light" onclick="enqActions.carte()">🗺️ Carte</button>
            <button type="button" class="enq-btn enq-btn--light" onclick="enqActions.carnet()">📒 Carnet</button>
        </div>`;
}

function enqAccessoires(suspect) {
    const tete = ENQ_ACCESSOIRES.tete[suspect.tete];
    const badge = ENQ_ACCESSOIRES.badge[suspect.badge];
    return `<span class="enq-tags"><span title="${enqEscape(tete.nom)}">${tete.emoji} ${enqEscape(tete.court)}</span><span title="${enqEscape(badge.nom)}">${badge.emoji} ${enqEscape(badge.court)}</span></span>`;
}

function enqConfetti() {
    return `<div class="enq-confetti" aria-hidden="true">${['⭐', '✨', '❄️', '💎', '⭐', '✨', '❄️', '💎'].map((item, index) => `<span style="left:${6 + index * 12}%;animation-delay:${-index * 0.35}s">${item}</span>`).join('')}</div>`;
}

// --- Écrans ---
function enqScreenIntro() {
    return `
        <section class="enq-card text-center">
            <p class="enq-kicker">Goûter de Noël · Enquête pour les 6 – 13 ans</p>
            <h1 class="enq-title">${enqEscape(ENQ_INTRO.titre)}</h1>
            <div class="enq-sleigh">${xmasSleighSvg('enq-sleigh-art')}<span class="enq-sleigh-tape">🚧 Scène du crime 🚧</span></div>
            ${ENQ_INTRO.texte.map(paragraph => `<p class="enq-story mt-3">${enqEscape(enqTexte(paragraph))}</p>`).join('')}
            <div class="enq-cast">
                ${['pepin', 'grelot', 'paillette'].map(id => `<figure>${noelLutinSvg(id, 'enq-cast-art')}<figcaption>${enqEscape(ENQ_TEMOINS[id].nom)}</figcaption></figure>`).join('')}
            </div>
            <p class="enq-help">Les lutins ont tout vu… mais ils ne parleront pas sans un petit coup de main !</p>
            <button type="button" class="enq-btn mt-5" onclick="enqActions.commencer()">${enqState.equipe.nom ? 'Reprendre l’enquête' : 'Ouvrir l’enquête'} 🔎</button>
        </section>`;
}

function enqScreenEquipe() {
    const equipe = enqState.equipe;
    const solo = enqSolo();
    return `
        <section class="enq-card">
            <p class="enq-kicker">Dossier n° 24-12</p>
            <h1 class="enq-title">${solo ? 'Ton dossier' : 'Votre équipe'}</h1>
            <div class="enq-modes" role="group" aria-label="Seul ou en équipe">
                <button type="button" class="${solo ? 'is-on' : ''}" aria-pressed="${solo}" onclick="enqActions.mode(true)">🕵️ Seul</button>
                <button type="button" class="${solo ? '' : 'is-on'}" aria-pressed="${!solo}" onclick="enqActions.mode(false)">👥 En équipe</button>
            </div>
            <form onsubmit="enqActions.setEquipe(event)" class="mt-4 space-y-4">
                ${solo ? `
                    <label class="enq-label">Ton prénom
                        <input name="prenom" maxlength="20" autocomplete="off" required placeholder="Prénom" value="${enqEscape(equipe.membres[0] || '')}" class="enq-input" />
                    </label>
                ` : `
                    <label class="enq-label">Nom de l’équipe
                        <input name="nom" maxlength="30" autocomplete="off" required placeholder="Les Super Lutins" value="${enqEscape(equipe.solo ? '' : equipe.nom)}" class="enq-input" />
                    </label>
                    <fieldset>
                        <legend class="enq-label">Prénoms des enquêteurs</legend>
                        <div class="enq-members">
                            ${[0, 1, 2, 3].map(index => `<input name="membre" maxlength="20" autocomplete="off" placeholder="Enquêteur ${index + 1}${index > 1 ? ' (facultatif)' : ''}" value="${enqEscape(equipe.membres[index] || '')}" class="enq-input enq-input--small" />`).join('')}
                        </div>
                    </fieldset>
                `}
                <fieldset>
                    <legend class="enq-label">${solo ? 'Ton niveau' : 'Votre niveau'}</legend>
                    <div class="enq-levels">
                        ${Object.entries(ENQ_NIVEAUX).map(([id, niveau]) => `
                            <label class="enq-level">
                                <input type="radio" name="niveau" value="${id}" ${enqNiveau() === id ? 'checked' : ''} />
                                <span><b>${niveau.emoji} ${enqEscape(niveau.nom)}</b><i>${enqEscape(niveau.ages)}</i><small>${enqEscape(niveau.texte)}</small></span>
                            </label>`).join('')}
                    </div>
                </fieldset>
                <button type="submit" class="enq-btn">${solo ? 'Je mène l’enquête ! ✨' : 'C’est notre équipe ! ✨'}</button>
            </form>
        </section>`;
}

function enqScreenRegles() {
    return `
        <section class="enq-card">
            <p class="enq-kicker">${enqEscape(enqNomEquipe())}</p>
            <h1 class="enq-title">Les règles des enquêteurs</h1>
            <ul class="enq-rules">
                ${ENQ_REGLES.filter(regle => !regle.niveau || regle.niveau === enqNiveau()).map(regle => `<li><span>${regle.emoji}</span><p>${enqEscape(enqRegle(regle))}</p></li>`).join('')}
            </ul>
            <div class="enq-goal">
                ${enqSolo() ? `
                    <p><b>🎯 Ta mission :</b> visite les ${ENQ_LIEUX.length} lieux de l’enquête. Chacun te donne un indice et une lettre du mot de passe.</p>
                    <p class="mt-2">Raye les innocents dans ton carnet, puis démasque le coupable !</p>
                ` : `
                    <p><b>🎯 Votre mission :</b> visitez les ${ENQ_LIEUX.length} lieux de l’enquête. Chacun vous donne un indice et une lettre du mot de passe.</p>
                    <p class="mt-2">Rayez les innocents dans votre carnet, puis démasquez le coupable !</p>
                `}
            </div>
            <button type="button" class="enq-btn mt-5" onclick="enqActions.carte()">Compris ! Voir la carte 🗺️</button>
        </section>`;
}

function enqScreenCarte() {
    const conseil = enqConseil();
    const finis = enqFinis().length;
    const tout = finis === ENQ_LIEUX.length;
    return `
        ${enqLettres()}
        <section class="enq-card">
            <p class="enq-kicker">${enqEscape(enqNomEquipe())} · ${enqEscape(ENQ_NIVEAUX[enqNiveau()].nom)}</p>
            <h1 class="enq-title">${tout ? 'Enquête terminée !' : 'Où enquêter ?'}</h1>
            <p class="enq-help">${tout
                ? 'Vous avez tous les indices. Relisez votre carnet… puis démasquez le coupable !'
                : `${finis} lieu${finis > 1 ? 'x' : ''} sur ${ENQ_LIEUX.length}. Une voie est occupée ? Choisissez un autre lieu, l’ordre n’a pas d’importance.`}</p>
            ${tout ? `<button type="button" class="enq-btn enq-btn--red mt-4" onclick="enqActions.accusation()">🕵️ Démasquer le coupable</button>` : ''}
            <div class="enq-map">
                ${ENQ_LIEUX.map(lieu => {
                    const fini = enqProgres(lieu.id).fini;
                    const conseille = conseil && conseil.id === lieu.id;
                    return `
                        <button type="button" class="enq-place ${fini ? 'is-done' : ''} ${conseille ? 'is-advised' : ''}" onclick="enqActions.ouvrir('${lieu.id}')">
                            <span class="enq-place-icon">${fini ? '✅' : lieu.icone}</span>
                            <span class="enq-place-text">
                                <b>${enqEscape(lieu.titre)}</b>
                                <small>${lieu.type === 'mur' ? '🧗 Escalade' : '🔎 Au sol'}${fini ? ` · lettre ${enqEscape(enqLettre(lieu))}` : ''}</small>
                            </span>
                            ${conseille ? '<span class="enq-place-flag">Conseillé</span>' : ''}
                        </button>`;
                }).join('')}
            </div>
            <button type="button" class="enq-btn enq-btn--light mt-4" onclick="enqActions.carnet()">📒 Ouvrir le carnet des suspects</button>
            <button type="button" class="enq-link mt-6" onclick="enqActions.recommencer()">Recommencer une nouvelle enquête</button>
        </section>`;
}

function enqScreenLieu() {
    const lieu = enqLieu(enqState.lieu);
    const parties = enqParties(lieu);
    const quoi = parties.length ? `grimper ${parties.length} fois pour trouver les indices sur le mur` : 'grimper chercher les indices sur le mur';
    return `
        <section class="enq-card">
            <p class="enq-kicker">${lieu.icone} Lieu de l’enquête · témoin : ${enqEscape(ENQ_TEMOINS[lieu.temoin].nom)}</p>
            <h1 class="enq-title">${enqEscape(lieu.titre)}</h1>
            ${enqTemoinArt(lieu.temoin, 'enq-temoin')}
            <p class="enq-story">${enqEscape(enqTexte(lieu.accroche))}</p>
            ${lieu.type === 'mur' ? `<div class="enq-note">🧗 ${enqSolo()
                ? `Ici, tu vas ${quoi}.`
                : parties.length ? `Ici, il va falloir ${quoi}, chacun son tour.` : `Ici, <b>${enqEscape(enqGrimpeur())}</b> va ${quoi}.`}</div>` : ''}
            <button type="button" class="enq-btn mt-5" onclick="enqActions.arrive()">📍 On y est !</button>
            <button type="button" class="enq-link mt-4" onclick="enqActions.carte()">← Lieu occupé ? Retour à la carte</button>
        </section>`;
}

// L'escalade : qui grimpe et ce qu'il faut aller chercher sur le mur.
function enqScreenGrimpe() {
    const lieu = enqLieu(enqState.lieu);
    const membres = enqState.equipe.membres;
    const parties = enqParties(lieu);
    const solo = enqSolo();
    const qui = parties.length && !solo
        ? `<ul class="enq-climbers">${parties.map((partie, index) => `<li><b>${enqEscape(enqGrimpeur(index))}</b> grimpe ${enqEscape(partie)}</li>`).join('')}</ul>`
        : `<h1 class="enq-title enq-title--big">🧗 ${enqEscape(enqGrimpeur())}</h1>`;
    const retour = solo
        ? 'Je suis de retour au sol ! 🧗'
        : parties.length ? 'Tout le monde est redescendu ! →' : `${enqEscape(enqGrimpeur())} est de retour ! →`;
    return `
        <section class="enq-card text-center">
            <p class="enq-kicker">${lieu.icone} ${enqEscape(lieu.titre)}</p>
            <p class="enq-help">${solo ? 'À toi de grimper…' : parties.length ? 'Chacun son tour :' : 'C’est au tour de…'}</p>
            ${qui}
            ${membres.length > 1 && !solo ? `<button type="button" class="enq-link" onclick="enqActions.grimpeurSuivant()">Changer de grimpeur</button>` : ''}
            <p class="enq-story mt-4">${enqEscape(enqGrimpeTexte(lieu, 'consigne'))}</p>
            <p class="enq-help mt-4">${enqEscape(enqGrimpeTexte(lieu, solo ? 'soloApres' : 'pendant'))}</p>
            <button type="button" class="enq-btn mt-4" onclick="enqActions.grimpeParti()">${retour}</button>
        </section>`;
}

// La question de l'énigme pour le niveau de l'équipe.
function enqQuestion(lieu) {
    return lieu.enigme[enqNiveau()] || lieu.enigme.apprentis;
}

// L'énigme : ce qu'il faut faire en vrai, puis la réponse à entrer.
function enqScreenJeu() {
    const lieu = enqLieu(enqState.lieu);
    const enigme = lieu.enigme;
    const question = enqQuestion(lieu);
    return `
        <section class="enq-card text-center">
            <p class="enq-kicker">${lieu.icone} ${enqEscape(lieu.titre)}</p>
            <h1 class="enq-title">${enqEscape(enigme.titre)}</h1>
            <div class="enq-mission">
                <p class="enq-mission-label">🔎 ${enqSolo() ? 'Ta mission, en vrai' : 'Votre mission, en vrai'}</p>
                <p>${enqEscape(enqTexte(enigme.enVrai))}</p>
            </div>
            <h2 class="enq-question">${enqEscape(enqTexte(question.question))}</h2>
            <div id="enq-jeu" class="enq-game"></div>
            ${question.aide ? `
                <details class="enq-hint">
                    <summary>💡 Un coup de pouce ?</summary>
                    <p>${enqEscape(enqTexte(question.aide))}</p>
                </details>` : ''}
            ${lieu.type === 'mur' ? `<button type="button" class="enq-link mt-5" onclick="enqActions.arrive()">🧗 Il faut regrimper ?</button><br>` : ''}
            <button type="button" class="enq-link mt-3" onclick="enqActions.carte()">← Revenir plus tard (carte)</button>
        </section>`;
}


function enqScreenIndice() {
    const lieu = enqLieu(enqState.lieu);
    const type = lieu.indice.type;
    const labels = { alibi: '🛡️ Alibi', preuve: '🔍 Preuve', mobile: '💭 Mobile' };
    const aRayer = enqARayer(lieu).filter(id => !enqState.rayes.includes(id));
    const apprentis = enqNiveau() === 'apprentis';
    return `
        ${enqLettres()}
        <section class="enq-card text-center">
            ${enqConfetti()}
            <p class="enq-kicker">${lieu.icone} ${enqEscape(lieu.titre)} · indice trouvé !</p>
            <span class="enq-clue-type enq-clue-type--${type}">${labels[type] || 'Indice'}</span>
            ${enqTemoinArt(lieu.temoin, 'enq-temoin enq-temoin--small')}
            <blockquote class="enq-clue">${enqEscape(enqIndiceTexte(lieu))}</blockquote>
            <div class="enq-letter-won">Lettre n° ${ENQ_LIEUX.indexOf(lieu) + 1} du mot de passe : <b>${enqEscape(enqLettre(lieu))}</b></div>
            ${apprentis && aRayer.length ? `<button type="button" class="enq-btn enq-btn--red mt-4" onclick="enqActions.rayerIndice()">✏️ Rayer ${aRayer.length} suspect${aRayer.length > 1 ? 's' : ''} dans le carnet</button>` : ''}
            ${!apprentis && type !== 'mobile' ? `<p class="enq-help mt-4">🕵️ ${enqSolo() ? 'Agent : à toi de rayer' : 'Agents : à vous de rayer'} les bons suspects dans le carnet !</p>` : ''}
            ${enqBoutonsBas()}
        </section>`;
}

function enqScreenCarnet() {
    const indices = enqState.ordreFini.map(enqLieu).filter(Boolean);
    const restants = ENQ_SUSPECTS.filter(suspect => !enqState.rayes.includes(suspect.id)).length;
    return `
        <section class="enq-card">
            <p class="enq-kicker">Crime commis à ${enqEscape(ENQ_HEURE_CRIME)}</p>
            <h1 class="enq-title">Le carnet des suspects</h1>
            <p class="enq-help">Touchez un suspect pour le rayer (ou le dé-rayer). Encore <b>${restants}</b> suspect${restants > 1 ? 's' : ''}.</p>
            <div class="enq-suspects">
                ${ENQ_SUSPECTS.map(suspect => {
                    const raye = enqState.rayes.includes(suspect.id);
                    return `
                        <button type="button" class="enq-suspect ${raye ? 'is-crossed' : ''}" onclick="enqActions.rayer('${suspect.id}')" aria-pressed="${raye}">
                            ${enqSuspectSvg(suspect, 'enq-suspect-art')}
                            <b>${enqEscape(suspect.nom)}</b>
                            ${enqAccessoires(suspect)}
                            ${suspect.manie ? `<small>${enqEscape(suspect.manie)}</small>` : ''}
                        </button>`;
                }).join('')}
            </div>
            <h2 class="enq-question">Indices récoltés (${indices.length}/${ENQ_LIEUX.length})</h2>
            ${indices.length ? `<ol class="enq-clues">${indices.map(lieu => `<li><b>${lieu.icone} ${enqEscape(lieu.titre)}</b><p>${enqEscape(enqIndiceTexte(lieu))}</p></li>`).join('')}</ol>` : '<p class="enq-help">Aucun indice pour l’instant. Allez enquêter !</p>'}
            <button type="button" class="enq-btn mt-5" onclick="enqActions.retourCarnet()">← Retour</button>
        </section>`;
}

function enqScreenAccusation() {
    const erreur = enqState.erreur ? enqSuspect(enqState.erreur) : null;
    return `
        <section class="enq-card text-center">
            <p class="enq-kicker">Le moment de vérité</p>
            <h1 class="enq-title">${enqEscape(ENQ_FIN.accusation)}</h1>
            ${erreur ? `<p class="enq-oops" role="alert">${enqEscape((enqSolo() ? ENQ_FIN.erreurSolo : ENQ_FIN.erreur).replace('{nom}', erreur.nom))}</p>` : `<p class="enq-help">${enqSolo() ? 'Touche le coupable. Prends ton temps et relis bien ton carnet !' : 'Touchez le coupable. Prenez votre temps et discutez-en en équipe !'}</p>`}
            <div class="enq-suspects mt-4">
                ${ENQ_SUSPECTS.map(suspect => `
                    <button type="button" class="enq-suspect ${enqState.rayes.includes(suspect.id) ? 'is-dim' : ''} ${erreur && erreur.id === suspect.id ? 'shake-error' : ''}" onclick="enqActions.accuser('${suspect.id}')">
                        ${enqSuspectSvg(suspect, 'enq-suspect-art')}
                        <b>${enqEscape(suspect.nom)}</b>
                        ${enqAccessoires(suspect)}
                    </button>`).join('')}
            </div>
            <button type="button" class="enq-btn enq-btn--light mt-5" onclick="enqActions.carnet()">📒 Relire le carnet</button>
        </section>`;
}

function enqScreenMotDePasse() {
    const coupable = enqSuspect(ENQ_COUPABLE);
    const apprentis = enqNiveau() === 'apprentis';
    // Les lettres sont montrées dans l'ordre où l'équipe les a trouvées : il faut les remettre en ordre.
    const lettres = enqState.ordreFini.map(enqLieu).filter(Boolean);
    return `
        <section class="enq-card text-center">
            ${enqConfetti()}
            <p class="enq-kicker">Coupable démasqué !</p>
            <h1 class="enq-title">C’était ${enqEscape(coupable.nom)} !</h1>
            <div class="enq-culprit">${enqSuspectSvg(coupable, 'enq-culprit-art')}</div>
            <p class="enq-story">${enqEscape(ENQ_FIN.motDePasse)}</p>
            <div class="enq-scramble">
                ${lettres.map(lieu => `<span><b>${enqEscape(enqLettre(lieu))}</b>${apprentis ? `<i>n° ${ENQ_LIEUX.indexOf(lieu) + 1}</i>` : ''}</span>`).join('')}
            </div>
            ${apprentis ? '<p class="enq-help">Astuce : rangez les lettres selon leur numéro !</p>' : '<p class="enq-help">Astuce : c’est un objet que tout grimpeur connaît…</p>'}
            <form onsubmit="enqActions.motDePasse(event)" class="mt-4 enq-answer">
                <input name="mot" maxlength="20" autocomplete="off" autocapitalize="characters" class="enq-input" placeholder="Le mot de passe" />
                <button type="submit" class="enq-btn">Valider 🔓</button>
            </form>
            <p id="enq-mdp-oops" class="enq-oops" hidden>Ce n’est pas le bon mot… Essayez un autre ordre !</p>
        </section>`;
}

function enqScreenFin() {
    const coupable = enqSuspect(ENQ_COUPABLE);
    return `
        <section class="enq-card text-center">
            ${enqConfetti()}
            <div class="enq-sleigh enq-sleigh--fly">${xmasSleighSvg('enq-sleigh-art')}</div>
            <p class="enq-kicker">Affaire résolue · ${enqEscape(enqNomEquipe())}</p>
            <h1 class="enq-title">Le traîneau peut s’envoler !</h1>
            ${ENQ_FIN.aveux.map(paragraph => `<p class="enq-story mt-3">${enqEscape(paragraph.replace(/\{nom\}/g, coupable.nom))}</p>`).join('')}
            <div class="enq-reward">💎 ${enqEscape(ENQ_FIN.accueil)}</div>
            <div class="enq-secret">🤫 ${enqEscape(ENQ_FIN.secret)}</div>
            <button type="button" class="enq-link mt-6" onclick="enqActions.recommencer()">Recommencer une nouvelle enquête</button>
        </section>`;
}

// --- Page des moniteurs : noel-enquete.html?moniteurs ---
// Vérifie que l'enquête n'a qu'une solution et rassemble toutes les réponses.
function enqVerifier() {
    const problemes = [];
    const ids = new Set(ENQ_SUSPECTS.map(suspect => suspect.id));
    if (!ids.has(ENQ_COUPABLE)) problemes.push(`Le coupable « ${ENQ_COUPABLE} » n’est pas dans la liste des suspects.`);
    if (ENQ_MOT_DE_PASSE.length !== ENQ_LIEUX.length) problemes.push(`Le mot de passe a ${ENQ_MOT_DE_PASSE.length} lettres pour ${ENQ_LIEUX.length} lieux : il en faut autant.`);
    ENQ_SUSPECTS.forEach(suspect => {
        if (!ENQ_ACCESSOIRES.tete[suspect.tete]) problemes.push(`${suspect.nom} : accessoire de tête inconnu (« ${suspect.tete} »).`);
        if (!ENQ_ACCESSOIRES.badge[suspect.badge]) problemes.push(`${suspect.nom} : badge inconnu (« ${suspect.badge} »).`);
    });
    const innocentes = new Set();
    let criteres = {};
    ENQ_LIEUX.forEach(lieu => {
        if (!ENQ_TEMOINS[lieu.temoin]) problemes.push(`${lieu.titre} : témoin inconnu (« ${lieu.temoin} »).`);
        const symbolesEnigme = [];
        ['apprentis', 'agents'].forEach(niveau => {
            const question = lieu.enigme && lieu.enigme[niveau];
            if (!question) {
                problemes.push(`${lieu.titre} : il manque la question du niveau ${niveau}.`);
                return;
            }
            if (!['mot', 'nombre', 'choix', 'symboles'].includes(question.type)) problemes.push(`${lieu.titre} (${niveau}) : type de réponse inconnu (« ${question.type} »).`);
            if (question.type === 'choix' && !(question.choix || []).includes(question.reponse)) problemes.push(`${lieu.titre} (${niveau}) : la bonne réponse n’est pas dans les choix.`);
            if (question.type === 'symboles') symbolesEnigme.push(...question.reponse);
        });
        symbolesEnigme.forEach(symbole => {
            if (!ENQ_SYMBOLES[symbole]) problemes.push(`${lieu.titre} : dessin inconnu dans la réponse (« ${symbole} »).`);
        });
        (lieu.indice.innocente || []).forEach(id => {
            if (!ids.has(id)) problemes.push(`${lieu.titre} : suspect inconnu dans l’alibi (« ${id} »).`);
            innocentes.add(id);
        });
        if (lieu.indice.critere) criteres = { ...criteres, ...lieu.indice.critere };
    });
    const solutions = ENQ_SUSPECTS.filter(suspect => !innocentes.has(suspect.id)
        && Object.entries(criteres).every(([key, value]) => suspect[key] === value));
    if (solutions.length !== 1 || solutions[0].id !== ENQ_COUPABLE) {
        problemes.push(`Avec les indices, les suspects possibles sont : ${solutions.map(suspect => suspect.nom).join(', ') || 'personne'}. Il faudrait que ce soit seulement ${enqSuspect(ENQ_COUPABLE) ? enqSuspect(ENQ_COUPABLE).nom : ENQ_COUPABLE}.`);
    }
    if (innocentes.has(ENQ_COUPABLE)) problemes.push('Un alibi innocente le coupable !');
    return problemes;
}

function enqScreenMoniteurs() {
    const problemes = enqVerifier();
    const symboles = code => (code || []).map(id => ENQ_SYMBOLES[id] ? ENQ_SYMBOLES[id].emoji : '❓').join(' ');
    const reponse = question => (question.type === 'symboles' ? symboles(question.reponse) : enqTexte(question.reponse));
    const coupable = enqSuspect(ENQ_COUPABLE);
    return `
        <section class="enq-card">
            <p class="enq-kicker">Réservé aux moniteurs</p>
            <h1 class="enq-title">Fiche des solutions</h1>
            <div class="${problemes.length ? 'enq-check enq-check--ko' : 'enq-check'}">
                ${problemes.length ? `<b>⚠️ À corriger dans js/enquete/story.js :</b><ul>${problemes.map(item => `<li>${enqEscape(item)}</li>`).join('')}</ul>` : '<b>✅ L’enquête est cohérente : une seule solution possible.</b>'}
            </div>
            <p class="enq-story mt-4">Coupable : <b>${enqEscape(coupable ? coupable.nom : ENQ_COUPABLE)}</b> · mot de passe : <b>${enqEscape(ENQ_MOT_DE_PASSE)}</b> · heure du crime : ${enqEscape(ENQ_HEURE_CRIME)}</p>
            <table class="enq-register mt-4">
                <thead><tr><th>#</th><th>Lieu</th><th>Type</th><th>Énigme</th><th>Indice</th><th>Lettre</th></tr></thead>
                <tbody>
                    ${ENQ_LIEUX.map((lieu, index) => `
                        <tr>
                            <td>${index + 1}</td>
                            <td><b>${lieu.icone} ${enqEscape(lieu.titre)}</b></td>
                            <td>${lieu.type === 'mur' ? '🧗 Escalade' : '🔎 Au sol'}</td>
                            <td>${enqEscape(lieu.enigme.titre)}<br><small>Apprentis : <b>${enqEscape(reponse(lieu.enigme.apprentis))}</b><br>Agents : <b>${enqEscape(reponse(lieu.enigme.agents))}</b></small></td>
                            <td>${enqEscape(lieu.indice.type)}${lieu.indice.innocente ? `<br><small>${enqEscape(lieu.indice.innocente.map(id => (enqSuspect(id) || { nom: id }).nom).join(', '))}</small>` : ''}${lieu.indice.critere ? `<br><small>${enqEscape(Object.values(lieu.indice.critere).join(', '))}</small>` : ''}</td>
                            <td><b>${enqEscape(enqLettre(lieu))}</b></td>
                        </tr>`).join('')}
                </tbody>
            </table>
            <h2 class="enq-question">Accessoires du jour J</h2>
            <div class="enq-suspects">
                ${ENQ_SUSPECTS.map(suspect => `<div class="enq-suspect ${suspect.id === ENQ_COUPABLE ? 'is-culprit' : ''}">${enqSuspectSvg(suspect, 'enq-suspect-art')}<b>${enqEscape(suspect.nom)}</b>${enqAccessoires(suspect)}</div>`).join('')}
            </div>
        </section>`;
}

// --- Rendu ---
function enqRender() {
    const screens = {
        intro: enqScreenIntro,
        equipe: enqScreenEquipe,
        regles: enqScreenRegles,
        carte: enqScreenCarte,
        lieu: enqScreenLieu,
        grimpe: enqScreenGrimpe,
        jeu: enqScreenJeu,
        indice: enqScreenIndice,
        carnet: enqScreenCarnet,
        accusation: enqScreenAccusation,
        motdepasse: enqScreenMotDePasse,
        fin: enqScreenFin
    };
    const moniteurs = new URLSearchParams(location.search).has('moniteurs');
    // Un écran qui a besoin d'un lieu sans lieu choisi (sauvegarde abîmée) : retour à la carte.
    if (['lieu', 'grimpe', 'jeu', 'indice'].includes(enqState.screen) && !enqLieu(enqState.lieu)) enqState.screen = 'carte';
    document.getElementById('enq-main').innerHTML = moniteurs ? enqScreenMoniteurs() : screens[enqState.screen]();
    document.getElementById('enq-count').textContent = `🔎 ${enqFinis().length}/${ENQ_LIEUX.length}`;
    if (moniteurs) return;
    const lieu = enqLieu(enqState.lieu);
    const jeu = document.getElementById('enq-jeu');
    if (jeu && lieu) enqReponse(jeu, enqQuestion(lieu), () => {
        enqSfx('success');
        enqActions.jeuGagne();
    });
}

function enqInit() {
    enqState = enqLoadState();
    document.getElementById('enq-decor').innerHTML = getSeasonalDecor('christmas');
    document.getElementById('enq-garland').outerHTML = getFestGarland();
    enqRender();
    const problemes = enqVerifier();
    if (problemes.length) console.warn('Enquête incohérente (voir noel-enquete.html?moniteurs) :', problemes);
}

enqInit();
