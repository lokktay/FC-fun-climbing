'use strict';
// Outils communs de l'enquête (texte, sons, vibrations) et saisie des réponses.
// Le téléphone n'est qu'un guide : les énigmes se font en vrai dans la salle,
// l'appli vérifie seulement la réponse (mot, nombre, choix ou dessins).

// Échappe le texte et colle « ! ? : ; » au mot précédent (espace insécable).
function enqEscape(value) {
    return String(value)
        .replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]))
        .replace(/ ([!?:;»])/g, '&nbsp;$1')
        .replace(/« /g, '«&nbsp;')
        .replace(/(\d) h (\d)/g, '$1&nbsp;h&nbsp;$2');
}

// Remplace {heure}, {nombre} et {nuit} dans les textes de story.js.
// (Les heures « 23 h 40 » sont rendues insécables par enqEscape.)
function enqTexte(value) {
    return String(value)
        .replace(/\{heure\}/g, ENQ_HEURE_CRIME)
        .replace(/\{nombre\}/g, ENQ_LIEUX.length)
        .replace(/\{nuit\}/g, ENQ_REGISTRE_NUIT_CRIME.replace(/^Nuit/, 'nuit'));
}

function enqShuffle(list) {
    const copy = [...list];
    for (let index = copy.length - 1; index > 0; index -= 1) {
        const other = Math.floor(Math.random() * (index + 1));
        [copy[index], copy[other]] = [copy[other], copy[index]];
    }
    return copy;
}

function enqVibrate(pattern) {
    try {
        if (navigator.vibrate) navigator.vibrate(pattern);
    } catch (error) {
        // Vibration non disponible : sans importance.
    }
}

// --- Sons générés par le navigateur (aucun fichier nécessaire) ---
let enqAudioContext = null;

function enqAudio() {
    try {
        enqAudioContext = enqAudioContext || new (window.AudioContext || window.webkitAudioContext)();
        if (enqAudioContext.state === 'suspended') enqAudioContext.resume();
        return enqAudioContext;
    } catch (error) {
        return null;
    }
}

function enqTone({ frequency, to = frequency, type = 'sine', delay = 0, length = 0.2, volume = 0.2 }) {
    const ctx = enqAudio();
    if (!ctx) return;
    const start = ctx.currentTime + delay;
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

// Un grelot : une note et son harmonique.
function enqBell(frequency, delay = 0, length = 0.5) {
    enqTone({ frequency, delay, length, volume: 0.22 });
    enqTone({ frequency: frequency * 2.01, delay, length: length * 0.6, volume: 0.06 });
}

function enqSfx(kind) {
    if (kind === 'success') {
        [1318.5, 1568, 2093, 2637].forEach((frequency, index) => enqBell(frequency, index * 0.09, 0.6));
    } else if (kind === 'wrong') {
        [330, 247].forEach((frequency, index) => enqTone({ frequency, type: 'triangle', delay: index * 0.14, length: 0.25, volume: 0.15 }));
    } else if (kind === 'tap') {
        enqTone({ frequency: 520, to: 420, type: 'triangle', length: 0.06, volume: 0.12 });
    } else if (kind === 'clue') {
        [523, 659, 784, 1046].forEach((frequency, index) => enqBell(frequency, index * 0.12, 0.5));
    }
}

// --- Cadenas à dessins (réponses de type « symboles », ex. les pistes d'empreintes) ---
function enqCodePad(container, code, onWin) {
    const keys = Object.keys(ENQ_SYMBOLES);
    let entry = [];
    container.innerHTML = `
        <div class="enq-slots">${code.map(() => '<span></span>').join('')}</div>
        <div class="enq-keypad">
            ${keys.map(id => `<button type="button" data-key="${id}" aria-label="${enqEscape(ENQ_SYMBOLES[id].nom)}">${ENQ_SYMBOLES[id].emoji}</button>`).join('')}
        </div>
        <button type="button" class="enq-link mt-3" data-action="effacer">⌫ Effacer</button>
        <p class="enq-oops" hidden>Ce n’est pas le bon code… Vérifiez l’ordre des dessins !</p>`;
    const slots = container.querySelectorAll('.enq-slots span');
    const oops = container.querySelector('.enq-oops');
    const paint = () => slots.forEach((slot, index) => {
        slot.textContent = entry[index] ? ENQ_SYMBOLES[entry[index]].emoji : '';
        slot.classList.toggle('is-filled', Boolean(entry[index]));
    });
    container.querySelector('[data-action="effacer"]').addEventListener('click', () => {
        entry = entry.slice(0, -1);
        paint();
    });
    container.querySelectorAll('[data-key]').forEach(button => button.addEventListener('click', () => {
        if (entry.length >= code.length) return;
        entry.push(button.dataset.key);
        enqSfx('tap');
        oops.hidden = true;
        paint();
        if (entry.length < code.length) return;
        if (entry.every((id, index) => id === code[index])) {
            container.querySelector('.enq-slots').classList.add('is-ok');
            enqVibrate([40, 40, 80]);
            window.setTimeout(onWin, 500);
            return;
        }
        enqSfx('wrong');
        enqVibrate(200);
        oops.hidden = false;
        const row = container.querySelector('.enq-slots');
        row.classList.remove('shake-error');
        void row.offsetWidth;
        row.classList.add('shake-error');
        window.setTimeout(() => {
            entry = [];
            paint();
        }, 700);
    }));
}

// Compare deux réponses sans tenir compte des majuscules, des accents ni des espaces.
function enqNormalise(value) {
    return String(value).toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Z0-9]/g, '');
}

// Saisie de la réponse d'une énigme (config : { type, reponse, choix }).
function enqReponse(container, config, onWin) {
    if (config.type === 'symboles') {
        enqCodePad(container, config.reponse, onWin);
        return;
    }
    if (config.type === 'choix') {
        container.innerHTML = `
            <div class="enq-choices">
                ${config.choix.map(choice => `<button type="button" class="enq-choice" data-choice="${enqEscape(choice)}">${enqEscape(enqTexte(choice))}</button>`).join('')}
            </div>
            <p class="enq-oops" hidden>Non, ce n’est pas ça… Retournez vérifier !</p>`;
        const oops = container.querySelector('.enq-oops');
        container.querySelectorAll('.enq-choice').forEach(button => button.addEventListener('click', () => {
            if (button.dataset.choice === config.reponse) {
                button.classList.add('is-ok');
                enqVibrate([40, 40, 80]);
                window.setTimeout(onWin, 400);
                return;
            }
            enqSfx('wrong');
            enqVibrate(200);
            button.disabled = true;
            button.classList.add('is-wrong');
            oops.hidden = false;
        }));
        return;
    }
    const nombre = config.type === 'nombre';
    container.innerHTML = `
        <form class="enq-answer">
            <input name="reponse" maxlength="30" autocomplete="off" ${nombre ? 'inputmode="numeric"' : 'autocapitalize="characters"'} class="enq-input" placeholder="${nombre ? 'Un nombre' : 'Votre réponse'}" />
            <button type="submit" class="enq-btn">Vérifier</button>
        </form>
        <p class="enq-oops" hidden>Ce n’est pas ça… Retournez vérifier !</p>`;
    const oops = container.querySelector('.enq-oops');
    container.querySelector('form').addEventListener('submit', event => {
        event.preventDefault();
        const answer = enqNormalise(new FormData(event.currentTarget).get('reponse'));
        if (answer && answer === enqNormalise(config.reponse)) {
            enqVibrate([40, 40, 80]);
            onWin();
            return;
        }
        enqSfx('wrong');
        enqVibrate(200);
        oops.hidden = false;
        const input = event.currentTarget.querySelector('input');
        input.classList.remove('shake-error');
        void input.offsetWidth;
        input.classList.add('shake-error');
    });
}
