'use strict';
// Moteur du jeu de Noël : état, écrans, voix et bruitages.
// Les textes sont dans js/noel/story.js, les dessins dans js/noel/art.js.
// La progression reste sur le téléphone (localStorage) : pas de compte, pas de réseau.

const NOEL_STORAGE_KEY = 'climbup_noel_lutins_v1';
const NOEL_SCREENS = ['intro', 'prenom', 'voyage', 'mission', 'grelot', 'bravo', 'fin'];

let noelState = null;
let noelAudio = null;
let noelAudioContext = null;

// Échappe le texte et colle « ! ? : ; » au mot précédent (espace insécable),
// pour qu'un point d'exclamation ne se retrouve jamais seul en début de ligne.
function noelEscape(value) {
    return String(value)
        .replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]))
        .replace(/ ([!?:;])/g, '&nbsp;$1');
}

function noelChapter(id) {
    return NOEL_CHAPITRES.find(chapter => chapter.id === id);
}

function noelCurrentChapter() {
    return noelChapter(noelState.order[noelState.step]);
}

// --- Ordre des étapes et sauvegarde ---
function noelBuildOrder(startNumber) {
    const ids = NOEL_CHAPITRES.map(chapter => chapter.id);
    const start = Math.min(Math.max(startNumber, 1), ids.length) - 1;
    return [...ids.slice(start), ...ids.slice(0, start)];
}

function noelPickStart() {
    const forced = Number(new URLSearchParams(location.search).get('depart'));
    if (Number.isInteger(forced) && forced >= 1 && forced <= NOEL_CHAPITRES.length) return forced;
    return NOEL_DEPARTS[Math.floor(Math.random() * NOEL_DEPARTS.length)];
}

function noelNewState() {
    return { screen: 'intro', prenom: '', order: noelBuildOrder(noelPickStart()), step: 0, found: [], choices: [], wrong: [] };
}

function noelLoadState() {
    try {
        const saved = JSON.parse(localStorage.getItem(NOEL_STORAGE_KEY) || 'null');
        const valid = saved
            && NOEL_SCREENS.includes(saved.screen)
            && Array.isArray(saved.order)
            && saved.order.length === NOEL_CHAPITRES.length
            && saved.order.every(id => noelChapter(id))
            && Number.isInteger(saved.step) && saved.step >= 0 && saved.step < saved.order.length
            && Array.isArray(saved.found);
        if (valid) return { choices: [], wrong: [], prenom: '', ...saved };
    } catch (error) {
        console.warn('Progression du jeu de Noël illisible :', error);
    }
    return noelNewState();
}

function noelSaveState() {
    try {
        localStorage.setItem(NOEL_STORAGE_KEY, JSON.stringify(noelState));
    } catch (error) {
        console.warn('Sauvegarde du jeu de Noël impossible :', error);
    }
}

// --- Voix enregistrée et bruitages ---
function noelVoiceKey() {
    const chapter = noelCurrentChapter();
    switch (noelState.screen) {
        case 'intro': return 'intro';
        case 'mission': return `${chapter.id}-histoire`;
        case 'grelot': return `grelot-${chapter.lutin}`;
        case 'bravo': return `${chapter.id}-bravo`;
        case 'fin': return 'fin';
        default: return null;
    }
}

function noelStopVoice() {
    if (noelAudio) {
        noelAudio.pause();
        noelAudio = null;
    }
}

function noelPlayVoice(delay = 0, key = noelVoiceKey()) {
    noelStopVoice();
    if (!NOEL_VOIX.active || !key) return;
    const audio = new Audio(`${NOEL_VOIX.dossier}${key}${NOEL_VOIX.extension}`);
    noelAudio = audio;
    window.setTimeout(() => {
        if (noelAudio === audio) audio.play().catch(() => {});
    }, delay);
}

// Petits sons générés par le navigateur (aucun fichier nécessaire).
function noelTone(ctx, { frequency, to = frequency, type = 'sine', start, length, volume = 0.2 }) {
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    oscillator.frequency.exponentialRampToValueAtTime(to, start + length);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    oscillator.connect(gain).connect(ctx.destination);
    oscillator.start(start);
    oscillator.stop(start + length + 0.05);
}

function noelSfx(kind) {
    try {
        noelAudioContext = noelAudioContext || new (window.AudioContext || window.webkitAudioContext)();
        const ctx = noelAudioContext;
        const now = ctx.currentTime;
        if (kind === 'toc') {
            noelTone(ctx, { frequency: 180, to: 90, type: 'triangle', start: now, length: 0.12, volume: 0.4 });
            return;
        }
        if (kind === 'giggle') {
            [880, 1046, 932, 1175, 988].forEach((frequency, index) => noelTone(ctx, { frequency, to: frequency * 1.15, type: 'square', start: now + index * 0.09, length: 0.08, volume: 0.05 }));
            return;
        }
        if (kind === 'whoosh') {
            noelTone(ctx, { frequency: 300, to: 1400, type: 'sawtooth', start: now, length: 0.5, volume: 0.04 });
            [1568, 2093, 2637].forEach((frequency, index) => noelTone(ctx, { frequency, start: now + 0.35 + index * 0.12, length: 0.5, volume: 0.12 }));
            return;
        }
        const success = kind === 'success';
        const notes = success ? [1318.5, 1568, 2093, 2637] : [330, 247];
        notes.forEach((frequency, index) => {
            const start = ctx.currentTime + index * (success ? 0.09 : 0.14);
            const length = success ? 0.7 : 0.25;
            const oscillator = ctx.createOscillator();
            const gain = ctx.createGain();
            oscillator.type = success ? 'sine' : 'triangle';
            oscillator.frequency.value = frequency;
            gain.gain.setValueAtTime(0.0001, start);
            gain.gain.exponentialRampToValueAtTime(success ? 0.22 : 0.15, start + 0.01);
            gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
            oscillator.connect(gain).connect(ctx.destination);
            oscillator.start(start);
            oscillator.stop(start + length + 0.05);
        });
    } catch (error) {
        // Le son est un bonus : on ignore les navigateurs qui le refusent.
    }
}

// --- Navigation ---
function noelGo(screen, voiceDelay = 0) {
    noelVoyage.stop();
    noelState.screen = screen;
    noelSaveState();
    noelRender();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    noelPlayVoice(voiceDelay);
}

function noelMakeChoices(correct) {
    const others = Object.keys(NOEL_SYMBOLES).filter(id => id !== correct)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);
    return [correct, ...others].sort(() => Math.random() - 0.5);
}

window.noelActions = {
    start() {
        noelGo(noelState.prenom ? 'mission' : 'prenom');
    },
    setPrenom(event) {
        event.preventDefault();
        const prenom = String(new FormData(event.currentTarget).get('prenom') || '').trim().slice(0, 30);
        if (!prenom) return;
        noelState.prenom = prenom;
        noelGo('voyage');
    },
    repaired() {
        const chapter = noelCurrentChapter();
        noelState.choices = noelMakeChoices(chapter.symbole);
        noelState.wrong = [];
        noelGo('grelot');
    },
    backToMission() {
        noelGo('mission');
    },
    pick(symbolId) {
        const chapter = noelCurrentChapter();
        if (symbolId === chapter.symbole) {
            if (!noelState.found.includes(chapter.id)) noelState.found.push(chapter.id);
            noelSfx('success');
            noelGo('bravo', 700);
            return;
        }
        if (!noelState.wrong.includes(symbolId)) noelState.wrong.push(symbolId);
        noelSfx('wrong');
        noelSaveState();
        noelRender();
    },
    next() {
        if (noelState.step + 1 >= noelState.order.length) {
            noelSfx('success');
            noelGo('fin', 700);
            return;
        }
        noelState.step += 1;
        noelGo('voyage');
    },
    replay() {
        noelPlayVoice();
    },
    restart() {
        if (!window.confirm('Recommencer la mission depuis le début (par exemple pour un autre enfant) ?')) return;
        noelStopVoice();
        noelState = noelNewState();
        noelGo('intro');
    }
};

// --- Morceaux d'écran ---
function noelVoiceButton() {
    if (!NOEL_VOIX.active || !noelVoiceKey()) return '';
    return `<button type="button" class="noel-voice-btn" onclick="noelActions.replay()">🔊 Réécouter</button>`;
}

function noelProgress() {
    return `
        <div class="noel-progress" aria-label="${noelState.found.length} grelots retrouvés sur ${NOEL_CHAPITRES.length}">
            ${noelState.order.map(id => {
                const found = noelState.found.includes(id);
                return `<span class="${found ? 'is-found' : ''}">${found ? NOEL_SYMBOLES[noelChapter(id).symbole].emoji : '🔔'}</span>`;
            }).join('')}
        </div>`;
}

function noelZone(chapter, label) {
    return `
        <div class="noel-zone">
            <p class="noel-zone-label">${label}</p>
            <p class="noel-zone-name">📍 ${noelEscape(chapter.zone)}</p>
            ${chapter.photo ? `<img class="noel-zone-photo" src="${noelEscape(chapter.photo)}" alt="${noelEscape(chapter.zone)}" />` : ''}
        </div>`;
}

function noelParents(text, label = 'Pour les parents') {
    return `<div class="noel-parents"><strong>👨‍👩‍👧 ${label} :</strong> ${noelEscape(text)}</div>`;
}

// --- Écrans ---
function noelScreenIntro() {
    return `
        <section class="noel-card text-center">
            ${noelPereNoelSvg('noel-santa')}
            <h1 class="noel-title">${noelEscape(NOEL_INTRO.titre)}</h1>
            ${NOEL_INTRO.texte.map(paragraph => `<p class="noel-story mt-3">${noelEscape(paragraph)}</p>`).join('')}
            <div class="noel-cast">
                ${['pepin', 'grelot', 'paillette'].map(id => `
                    <figure>
                        ${noelLutinSvg(id, 'noel-cast-art')}
                        <figcaption><strong>${NOEL_LUTINS[id].nom}</strong><span>${NOEL_LUTINS[id].portrait}</span></figcaption>
                    </figure>`).join('')}
            </div>
            ${noelVoiceButton()}
            <button type="button" class="noel-btn mt-5" onclick="noelActions.start()">${noelState.prenom ? 'On continue !' : "C’est parti !"} 🚀</button>
        </section>`;
}

function noelScreenPrenom() {
    return `
        <section class="noel-card text-center">
            ${noelTroisLutinsSvg('noel-lutins-group')}
            <h1 class="noel-title mt-2">Comment t’appelles-tu ?</h1>
            <p class="noel-help">Parents : écrivez le prénom de l’enfant.</p>
            <form onsubmit="noelActions.setPrenom(event)" class="mt-4 space-y-4">
                <input name="prenom" maxlength="30" autocomplete="off" required placeholder="Prénom" class="noel-input" />
                <button type="submit" class="noel-btn">Valider ✨</button>
            </form>
        </section>`;
}

// Le contenu de la scène est animé par js/noel/voyage.js (noelVoyage.start).
function noelScreenVoyage() {
    return `
        ${noelProgress()}
        <section class="noel-card noel-voyage text-center">
            <p class="noel-kicker">En route vers la bêtise ${noelState.step + 1} sur ${noelState.order.length}</p>
            <div id="noel-stage" class="noel-stage"></div>
            <p id="noel-voyage-text" class="noel-story mt-4"></p>
            <div id="noel-voyage-actions"></div>
            <button type="button" class="noel-link mt-4" onclick="noelVoyage.skip()">Passer ⏭</button>
        </section>`;
}

function noelScreenMission() {
    const chapter = noelCurrentChapter();
    const lutin = NOEL_LUTINS[chapter.lutin];
    return `
        ${noelProgress()}
        <section class="noel-card">
            <p class="noel-kicker">Étape ${noelState.step + 1} sur ${noelState.order.length} · ${noelEscape(lutin.nom)}</p>
            <h1 class="noel-title">${noelEscape(chapter.titre)}</h1>
            ${noelSceneHtml(chapter)}
            <p class="noel-story">${noelEscape(chapter.histoire)}</p>
            ${noelVoiceButton()}
            ${noelZone(chapter, 'Où aller ?')}
            ${noelParents(chapter.mission, 'La mission')}
            <button type="button" class="noel-btn mt-5" onclick="noelActions.repaired()">✅ Bêtise réparée !</button>
        </section>`;
}

function noelScreenGrelot() {
    const chapter = noelCurrentChapter();
    const lutin = NOEL_LUTINS[chapter.lutin];
    if (!noelState.choices.includes(chapter.symbole)) noelState.choices = noelMakeChoices(chapter.symbole);
    const lastWrong = noelState.wrong[noelState.wrong.length - 1];
    return `
        ${noelProgress()}
        <section class="noel-card text-center">
            <p class="noel-kicker">Étape ${noelState.step + 1} sur ${noelState.order.length} · le grelot magique</p>
            <div class="noel-art-wrap noel-art-wrap--small">${noelLutinArt(chapter.lutin, 'noel-lutin')}</div>
            <p class="noel-story">${noelEscape(lutin.grelotTexte)}</p>
            ${noelVoiceButton()}
            ${noelParents(chapter.cachette, 'Indice')}
            <h2 class="noel-question">Quel dessin est sur le grelot ?</h2>
            <div class="noel-symbols">
                ${noelState.choices.map(id => {
                    const wrong = noelState.wrong.includes(id);
                    return `<button type="button" class="noel-symbol ${wrong ? 'noel-symbol--wrong' : ''} ${id === lastWrong ? 'shake-error' : ''}" ${wrong ? 'disabled' : ''} aria-label="${NOEL_SYMBOLES[id].nom}" onclick="noelActions.pick('${id}')">${NOEL_SYMBOLES[id].emoji}</button>`;
                }).join('')}
            </div>
            ${lastWrong ? `<p class="noel-oops" role="alert">Oups ! Ce n’est pas ce dessin-là. Regarde bien le grelot 🔍</p>` : ''}
            <button type="button" class="noel-link mt-4" onclick="noelActions.backToMission()">← Revoir la mission</button>
        </section>`;
}

function noelScreenBravo() {
    const chapter = noelCurrentChapter();
    const symbol = NOEL_SYMBOLES[chapter.symbole];
    const nextId = noelState.order[noelState.step + 1];
    const next = nextId ? noelChapter(nextId) : null;
    const count = noelState.found.length;
    return `
        ${noelProgress()}
        <section class="noel-card text-center">
            <div class="noel-confetti" aria-hidden="true">${['⭐', '✨', '❄️', '🔔', '⭐', '✨', '❄️', '🔔'].map((item, index) => `<span style="left:${6 + index * 12}%;animation-delay:${-index * 0.35}s">${item}</span>`).join('')}</div>
            <div class="noel-found-bell">🔔<span>${symbol.emoji}</span></div>
            <h1 class="noel-title">Bravo ${noelEscape(noelState.prenom)} !</h1>
            <p class="noel-story">${noelEscape(chapter.bravo)}</p>
            <p class="noel-count">Tu as retrouvé <strong>${count} grelot${count > 1 ? 's' : ''}</strong> sur ${noelState.order.length}.</p>
            ${noelVoiceButton()}
            ${next ? `
                <p class="noel-story mt-4">Oh ! J’entends un bruit près de…</p>
                ${noelZone(next, 'Prochaine bêtise')}
                <button type="button" class="noel-btn mt-5" onclick="noelActions.next()">On y va ! 👣</button>
            ` : `
                <button type="button" class="noel-btn noel-btn--red mt-5" onclick="noelActions.next()">Voir la surprise ! 🎁</button>
            `}
        </section>`;
}

function noelScreenFin() {
    return `
        ${noelProgress()}
        <section class="noel-card text-center">
            <div class="noel-confetti" aria-hidden="true">${['⭐', '✨', '❄️', '🔔', '⭐', '✨', '❄️', '🔔'].map((item, index) => `<span style="left:${6 + index * 12}%;animation-delay:${-index * 0.35}s">${item}</span>`).join('')}</div>
            <div class="noel-sleigh-wrap">${xmasSleighSvg('noel-sleigh')}</div>
            <h1 class="noel-title">${noelEscape(NOEL_FIN.titre)}</h1>
            ${NOEL_FIN.texte.map(paragraph => `<p class="noel-story mt-2">${noelEscape(paragraph.replace('{prenom}', noelState.prenom))}</p>`).join('')}
            ${noelVoiceButton()}
            <div class="noel-reward">🎁 ${noelEscape(NOEL_FIN.accueil)}</div>
            <button type="button" class="noel-link mt-6" onclick="noelActions.restart()">Recommencer avec un autre enfant</button>
        </section>`;
}

// Page de travail pour l'enregistrement de la voix : noel.html?script
function noelScreenScript() {
    const lines = [
        { key: 'intro', text: NOEL_INTRO.texte.join(' ') },
        ...NOEL_CHAPITRES.map(chapter => ({ key: `${chapter.id}-histoire`, text: chapter.histoire })),
        ...[...new Set(NOEL_CHAPITRES.map(chapter => chapter.lutin))].map(id => ({ key: `grelot-${id}`, text: NOEL_LUTINS[id].grelotTexte })),
        ...NOEL_CHAPITRES.map(chapter => ({ key: `${chapter.id}-bravo`, text: chapter.bravo })),
        { key: 'voyage-traineau', text: NOEL_VOYAGE.traineau },
        ...[...new Set(NOEL_CHAPITRES.map(chapter => chapter.lutin))].map(id => ({ key: `fuite-${id}`, text: NOEL_LUTINS[id].fuiteTexte })),
        ...Object.entries(NOEL_INTERACTIONS).map(([type, text]) => ({ key: `action-${type}`, text })),
        { key: 'voyage-trouve', text: NOEL_VOYAGE.trouve },
        { key: 'fin', text: NOEL_FIN.voix }
    ];
    return `
        <section class="noel-card">
            <h1 class="noel-title">Script de la voix</h1>
            <p class="noel-help">Enregistrez chaque texte dans un fichier séparé, nommé comme indiqué, et déposez-les dans le dossier <code>${noelEscape(NOEL_VOIX.dossier)}</code>. Puis passez <code>active</code> à <code>true</code> dans <code>js/noel/story.js</code>.</p>
            <ol class="noel-script">
                ${lines.map(line => `<li><code>${noelEscape(line.key + NOEL_VOIX.extension)}</code><p>${noelEscape(line.text)}</p></li>`).join('')}
            </ol>
        </section>`;
}

// --- Rendu ---
function noelRender() {
    const screens = {
        intro: noelScreenIntro,
        prenom: noelScreenPrenom,
        voyage: noelScreenVoyage,
        mission: noelScreenMission,
        grelot: noelScreenGrelot,
        bravo: noelScreenBravo,
        fin: noelScreenFin
    };
    const isScript = new URLSearchParams(location.search).has('script');
    document.getElementById('noel-main').innerHTML = isScript ? noelScreenScript() : screens[noelState.screen]();
    document.getElementById('noel-count').textContent = `🔔 ${noelState.found.length}/${noelState.order.length}`;
    if (!isScript && noelState.screen === 'voyage') noelVoyage.start();
}

function noelInit() {
    noelState = noelLoadState();
    document.getElementById('noel-decor').innerHTML = getSeasonalDecor('christmas');
    document.getElementById('noel-garland').outerHTML = getFestGarland();
    noelRender();
}

noelInit();
