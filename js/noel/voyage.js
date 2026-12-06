'use strict';
// Le voyage entre deux bêtises (écran « voyage ») :
//   1. le grelot retrouvé rejoint le traîneau, qui traverse la neige (sauf au tout début) ;
//   2. le lutin de la bêtise suivante ricane et s'enfuit en laissant des traces de pas ;
//   3. l'enfant le retrouve avec une petite action, différente à chaque étape
//      (toquer, secouer, cadeaux, frotter, lampe de poche, cache-cache, flocons,
//      tirer la corde de la cheminée) ;
//   4. « Le voilà ! » puis l'écran de mission, où l'on voit la bêtise en train de se faire.
// Le bouton « Passer » va directement à la mission.

const NOEL_VOYAGE_TIMING = { traineau: 2800, fuite: 2700, trouve: 1500 };

const noelVoyage = {
    token: 0,
    cleanup: null,

    // Appelé par noelRender quand l'écran « voyage » vient d'être affiché.
    start() {
        this.stop();
        const token = this.token;
        const withSleigh = noelState.found.length > 0;
        if (withSleigh) {
            this.stageTraineau();
            this.later(token, NOEL_VOYAGE_TIMING.traineau, () => this.stageFuite(token));
        } else {
            this.stageFuite(token);
        }
    },

    stop() {
        this.token += 1;
        if (this.cleanup) this.cleanup();
        this.cleanup = null;
    },

    later(token, delay, callback) {
        window.setTimeout(() => {
            if (token === this.token) callback();
        }, delay);
    },

    skip() {
        this.stop();
        noelGo('mission');
    },

    finish(token) {
        if (token !== this.token) return;
        if (this.cleanup) this.cleanup();
        this.cleanup = null;
        const chapter = noelCurrentChapter();
        noelSfx('success');
        noelVibrate([40, 40, 80]);
        this.setText(NOEL_VOYAGE.trouve);
        this.setStage(`
            <div class="noel-stage-ground"></div>
            <div class="noel-found-lutin">${noelLutinArt(chapter.lutin, 'noel-voyage-lutin')}</div>
            <div class="noel-sparkles">${'<span>✨</span>'.repeat(6)}</div>`);
        noelPlayVoice(0, 'voyage-trouve');
        this.later(token, NOEL_VOYAGE_TIMING.trouve, () => {
            this.stop();
            noelGo('mission');
        });
    },

    setStage(html) {
        const stage = document.getElementById('noel-stage');
        if (stage) stage.innerHTML = html;
        return stage;
    },

    setText(text) {
        const element = document.getElementById('noel-voyage-text');
        if (element) element.innerHTML = noelEscape(text);
    },

    // --- 1. Le traîneau ---
    stageTraineau() {
        const count = noelState.found.length;
        const lastSymbol = NOEL_SYMBOLES[noelChapter(noelState.found[count - 1]).symbole].emoji;
        this.setText(`${NOEL_VOYAGE.traineau} 🔔 ${count}/${NOEL_CHAPITRES.length}`);
        this.setStage(`
            <div class="noel-parallax noel-parallax--far"></div>
            <div class="noel-parallax noel-parallax--near"></div>
            <div class="noel-flying-bell">🔔<span>${lastSymbol}</span></div>
            <div class="noel-voyage-sleigh">${xmasSleighSvg('noel-voyage-sleigh-art')}</div>`);
        noelSfx('whoosh');
        noelPlayVoice(0, 'voyage-traineau');
    },

    // --- 2. Le lutin s'enfuit ---
    stageFuite(token) {
        const chapter = noelCurrentChapter();
        const lutin = NOEL_LUTINS[chapter.lutin];
        const ids = chapter.lutin === 'tous' ? ['pepin', 'grelot', 'paillette'] : [chapter.lutin];
        const steps = 7;
        this.setText(lutin.fuiteTexte);
        this.setStage(`
            <div class="noel-stage-ground"></div>
            <div class="noel-hideout">${xmasGiftsSvg('noel-hideout-gifts')}</div>
            <div class="noel-runners">
                ${ids.map((id, index) => `<div class="noel-runner" style="animation-delay:${index * 0.18}s">${noelLutinSvg(id, 'noel-runner-art')}</div>`).join('')}
            </div>
            <div class="noel-footprints">
                ${Array.from({ length: steps }, (_, index) => {
                    const color = NOEL_LUTINS[ids[index % ids.length]].couleur;
                    return `<span style="left:${30 + index * 9.5}%;bottom:${index % 2 ? 14 : 26}px;animation-delay:${0.9 + index * 0.17}s;color:${color}">${noelFootSvg(index % 2 === 1)}</span>`;
                }).join('')}
            </div>`);
        noelSfx('giggle');
        noelPlayVoice(0, `fuite-${chapter.lutin}`);
        // On laisse le temps de suivre les traces dans la salle : on continue quand on est arrivé.
        this.later(token, NOEL_VOYAGE_TIMING.fuite, () => {
            this.setActions(`<button type="button" class="noel-btn noel-btn--red mt-4" onclick="noelVoyage.arrived()">👣 On a suivi les traces !</button>`);
        });
    },

    arrived() {
        this.setActions('');
        this.stageAction(this.token);
    },

    setActions(html) {
        const element = document.getElementById('noel-voyage-actions');
        if (element) element.innerHTML = html;
    },

    // --- 3. L'enfant retrouve le lutin ---
    stageAction(token) {
        const chapter = noelCurrentChapter();
        const type = NOEL_INTERACTIONS[chapter.interaction] ? chapter.interaction : 'toc';
        this.setText(NOEL_INTERACTIONS[type]);
        noelPlayVoice(0, `action-${type}`);
        const actions = {
            toc: this.actionToc,
            secoue: this.actionSecoue,
            cadeaux: this.actionCadeaux,
            frotte: this.actionFrotte,
            lampe: this.actionLampe,
            cachecache: this.actionCacheCache,
            flocons: this.actionFlocons,
            cheminee: this.actionCheminee
        };
        // Les mini-jeux n'ont de place que pour un lutin : quand la bêtise est faite par
        // les trois, un seul (au hasard) se cache.
        const hider = chapter.lutin === 'tous'
            ? ['pepin', 'grelot', 'paillette'][Math.floor(Math.random() * 3)]
            : chapter.lutin;
        actions[type].call(this, token, { ...chapter, lutin: hider });
    },

    actionToc(token, chapter) {
        const stage = this.setStage(`
            <div class="noel-stage-ground"></div>
            <div class="noel-door-wrap">
                <div class="noel-door-behind">${noelLutinArt(chapter.lutin, 'noel-voyage-lutin')}</div>
                <button type="button" class="noel-door" aria-label="Toquer à la porte">${noelDoorSvg()}</button>
            </div>
            <div class="noel-dots">${'<span></span>'.repeat(3)}</div>`);
        let knocks = 0;
        const door = stage.querySelector('.noel-door');
        const dots = stage.querySelectorAll('.noel-dots span');
        door.addEventListener('click', () => {
            if (knocks >= 3 || token !== this.token) return;
            knocks += 1;
            dots[knocks - 1].classList.add('is-on');
            door.classList.remove('is-knocked');
            void door.offsetWidth;
            door.classList.add('is-knocked');
            noelSfx('toc');
            noelVibrate(30);
            if (knocks === 3) {
                door.classList.add('is-open');
                this.later(token, 700, () => this.finish(token));
            }
        });
    },

    actionSecoue(token, chapter) {
        const stage = this.setStage(`
            <div class="noel-stage-ground"></div>
            <button type="button" class="noel-sleeper" aria-label="Réveiller le lutin">
                ${noelLutinArt(chapter.lutin, 'noel-voyage-lutin')}
            </button>
            <span class="noel-zzz" aria-hidden="true"><i>z</i><i>z</i><i>Z</i></span>
            <div class="noel-dots">${'<span></span>'.repeat(3)}</div>`);
        let shakes = 0;
        let lastShake = 0;
        const sleeper = stage.querySelector('.noel-sleeper');
        const dots = stage.querySelectorAll('.noel-dots span');
        const wake = () => {
            const now = Date.now();
            if (shakes >= 3 || token !== this.token || now - lastShake < 350) return;
            lastShake = now;
            shakes += 1;
            dots[shakes - 1].classList.add('is-on');
            sleeper.classList.remove('is-shaken');
            void sleeper.offsetWidth;
            sleeper.classList.add('is-shaken');
            noelSfx('toc');
            noelVibrate(60);
            if (shakes === 3) {
                sleeper.classList.add('is-awake');
                stage.querySelector('.noel-zzz').remove();
                this.later(token, 500, () => this.finish(token));
            }
        };
        let lastAcceleration = null;
        const onMotion = event => {
            const a = event.accelerationIncludingGravity;
            if (!a || a.x === null) return;
            if (lastAcceleration) {
                const delta = Math.abs(a.x - lastAcceleration.x) + Math.abs(a.y - lastAcceleration.y) + Math.abs(a.z - lastAcceleration.z);
                if (delta > 22) wake();
            }
            lastAcceleration = { x: a.x, y: a.y, z: a.z };
        };
        // iPhone : l'accès au mouvement doit être demandé lors d'un toucher.
        let motionAsked = false;
        const askMotion = () => {
            if (motionAsked) return;
            motionAsked = true;
            if (window.DeviceMotionEvent && typeof DeviceMotionEvent.requestPermission === 'function') {
                DeviceMotionEvent.requestPermission().catch(() => {});
            }
        };
        sleeper.addEventListener('click', () => {
            askMotion();
            wake();
        });
        window.addEventListener('devicemotion', onMotion);
        this.cleanup = () => window.removeEventListener('devicemotion', onMotion);
    },

    actionCadeaux(token, chapter) {
        const colors = [['#E3262E', '#FFC93C'], ['#12A150', '#fff'], ['#2563EB', '#FFC93C']];
        const winner = Math.floor(Math.random() * colors.length);
        const stage = this.setStage(`
            <div class="noel-stage-ground"></div>
            <div class="noel-gifts">
                ${colors.map(([box, ribbon], index) => `
                    <button type="button" class="noel-gift" data-index="${index}" aria-label="Ouvrir le cadeau ${index + 1}" style="--box:${box};--ribbon:${ribbon}">
                        <span class="noel-gift-inside">${index === winner ? noelLutinArt(chapter.lutin, 'noel-gift-lutin') : '<span class="noel-gift-empty">💨</span>'}</span>
                        <span class="noel-gift-lid"></span>
                        <span class="noel-gift-box"></span>
                    </button>`).join('')}
            </div>`);
        stage.querySelectorAll('.noel-gift').forEach(gift => {
            gift.addEventListener('click', () => {
                if (token !== this.token || gift.classList.contains('is-open')) return;
                gift.classList.add('is-open');
                if (Number(gift.dataset.index) === winner) {
                    this.later(token, 600, () => this.finish(token));
                } else {
                    noelSfx('wrong');
                    noelVibrate(30);
                }
            });
        });
    },

    actionFrotte(token, chapter) {
        const stage = this.setStage(`
            <div class="noel-window">
                <div class="noel-window-scene">${noelLutinArt(chapter.lutin, 'noel-voyage-lutin')}</div>
                <canvas class="noel-frost" aria-label="Fenêtre gelée : frotte pour voir à travers"></canvas>
                <div class="noel-window-frame"></div>
            </div>`);
        const canvas = stage.querySelector('.noel-frost');
        const ratio = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        canvas.width = Math.max(1, Math.round(rect.width * ratio));
        canvas.height = Math.max(1, Math.round(rect.height * ratio));
        const ctx = canvas.getContext('2d');
        ctx.scale(ratio, ratio);
        const gradient = ctx.createLinearGradient(0, 0, rect.width, rect.height);
        gradient.addColorStop(0, '#EAF6FD');
        gradient.addColorStop(1, '#C9E6F6');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, rect.width, rect.height);
        ctx.fillStyle = 'rgba(255, 255, 255, .85)';
        for (let index = 0; index < 90; index += 1) {
            ctx.beginPath();
            ctx.arc(Math.random() * rect.width, Math.random() * rect.height, Math.random() * 3 + 0.6, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.font = '28px serif';
        ['❄', '❄', '❄', '❄'].forEach((flake, index) => ctx.fillText(flake, 20 + index * (rect.width / 4), 40 + (index % 2) * (rect.height / 2)));
        ctx.globalCompositeOperation = 'destination-out';
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 46;

        let last = null;
        let strokes = 0;
        let done = false;
        const point = event => {
            const bounds = canvas.getBoundingClientRect();
            return { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
        };
        const clearedRatio = () => {
            const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
            let clear = 0;
            let total = 0;
            for (let index = 3; index < data.length; index += 4 * 16) {
                total += 1;
                if (data[index] < 40) clear += 1;
            }
            return clear / total;
        };
        const rub = event => {
            if (done || token !== this.token) return;
            event.preventDefault();
            const current = point(event);
            ctx.beginPath();
            ctx.moveTo((last || current).x, (last || current).y);
            ctx.lineTo(current.x, current.y);
            ctx.stroke();
            last = current;
            strokes += 1;
            if (strokes % 12 === 0 && clearedRatio() > 0.5) {
                done = true;
                canvas.classList.add('is-cleared');
                this.later(token, 500, () => this.finish(token));
            }
        };
        canvas.addEventListener('pointerdown', event => {
            last = point(event);
            canvas.setPointerCapture(event.pointerId);
            rub(event);
        });
        canvas.addEventListener('pointermove', event => {
            if (event.buttons || event.pointerType === 'touch') rub(event);
        });
        canvas.addEventListener('pointerup', () => { last = null; });
    },

    // Pièce dans le noir : le doigt promène un rond de lumière jusqu'au lutin.
    actionLampe(token, chapter) {
        const lutinLeft = 12 + Math.random() * 56;
        const stage = this.setStage(`
            <div class="noel-stage-ground"></div>
            <div class="noel-lamp-decor noel-lamp-decor--tree">${xmasTreeSvg()}</div>
            <div class="noel-lamp-decor noel-lamp-decor--gifts">${xmasGiftsSvg()}</div>
            <div class="noel-lamp-lutin" style="left:${lutinLeft}%">${noelLutinArt(chapter.lutin, 'noel-voyage-lutin')}</div>
            <div class="noel-dark" style="--x:-200px;--y:-200px"></div>
            <div class="noel-lamp-hint" aria-hidden="true">👆</div>`);
        const dark = stage.querySelector('.noel-dark');
        const lutin = stage.querySelector('.noel-lamp-lutin');
        const hint = stage.querySelector('.noel-lamp-hint');
        let found = false;
        const light = event => {
            if (found || token !== this.token) return;
            event.preventDefault();
            hint.classList.add('is-hidden');
            const bounds = stage.getBoundingClientRect();
            const x = event.clientX - bounds.left;
            const y = event.clientY - bounds.top;
            dark.style.setProperty('--x', `${x}px`);
            dark.style.setProperty('--y', `${y}px`);
            const target = lutin.getBoundingClientRect();
            const distance = Math.hypot(event.clientX - (target.left + target.width / 2), event.clientY - (target.top + target.height / 2));
            if (distance < 60) {
                found = true;
                dark.classList.add('is-lit');
                this.later(token, 500, () => this.finish(token));
            }
        };
        dark.addEventListener('pointerdown', event => {
            dark.setPointerCapture(event.pointerId);
            light(event);
        });
        dark.addEventListener('pointermove', light);
    },

    // Le lutin sort la tête derrière le sapin, le bonhomme ou le cadeau : il faut le toucher 2 fois.
    actionCacheCache(token, chapter) {
        const spots = [12, 41, 70];
        const stage = this.setStage(`
            <div class="noel-stage-ground"></div>
            <button type="button" class="noel-peeker" aria-label="Attraper le lutin">${noelLutinArt(chapter.lutin, 'noel-voyage-lutin')}</button>
            <div class="noel-hide-spot" style="left:${spots[0]}%">${xmasTreeSvg()}</div>
            <div class="noel-hide-spot" style="left:${spots[1]}%">${xmasSnowmanSvg()}</div>
            <div class="noel-hide-spot noel-hide-spot--gifts" style="left:${spots[2]}%">${xmasGiftsSvg()}</div>
            <div class="noel-dots">${'<span></span>'.repeat(2)}</div>`);
        const peeker = stage.querySelector('.noel-peeker');
        const dots = stage.querySelectorAll('.noel-dots span');
        let caught = 0;
        let spot = -1;
        const peek = () => {
            if (token !== this.token || caught >= 2) return;
            spot = (spot + 1 + Math.floor(Math.random() * 2)) % spots.length;
            peeker.classList.remove('is-up', 'is-caught');
            peeker.style.left = `${spots[spot]}%`;
            this.later(token, 120, () => peeker.classList.add('is-up'));
            this.later(token, 1500, () => peeker.classList.remove('is-up'));
            this.later(token, 1900, peek);
        };
        peeker.addEventListener('click', () => {
            if (token !== this.token || !peeker.classList.contains('is-up') || peeker.classList.contains('is-caught')) return;
            caught += 1;
            dots[caught - 1].classList.add('is-on');
            peeker.classList.add('is-caught');
            noelSfx('giggle');
            noelVibrate(40);
            if (caught === 2) this.later(token, 500, () => this.finish(token));
        });
        peek();
    },

    // Des flocons tombent : en attraper 5 fait fondre le tas de neige qui cache le lutin.
    actionFlocons(token, chapter) {
        const needed = 5;
        const stage = this.setStage(`
            <div class="noel-stage-ground"></div>
            <div class="noel-snowpile-lutin">${noelLutinArt(chapter.lutin, 'noel-voyage-lutin')}</div>
            <div class="noel-snowpile" style="--melt:0"></div>
            <div class="noel-flakes"></div>
            <div class="noel-dots">${'<span></span>'.repeat(needed)}</div>`);
        const pile = stage.querySelector('.noel-snowpile');
        const layer = stage.querySelector('.noel-flakes');
        const dots = stage.querySelectorAll('.noel-dots span');
        let caught = 0;
        const spawn = () => {
            if (token !== this.token || caught >= needed) return;
            const flake = document.createElement('button');
            flake.type = 'button';
            flake.className = 'noel-flake';
            flake.setAttribute('aria-label', 'Attraper le flocon');
            flake.textContent = '❄️';
            flake.style.left = `${6 + Math.random() * 78}%`;
            flake.style.animationDuration = `${3.6 + Math.random() * 1.6}s`;
            flake.addEventListener('pointerdown', () => {
                if (token !== this.token || flake.classList.contains('is-caught') || caught >= needed) return;
                caught += 1;
                flake.classList.add('is-caught');
                dots[caught - 1].classList.add('is-on');
                pile.style.setProperty('--melt', caught / needed);
                noelSfx('toc');
                noelVibrate(25);
                if (caught === needed) this.later(token, 500, () => this.finish(token));
            });
            flake.addEventListener('animationend', () => flake.remove());
            layer.appendChild(flake);
            this.later(token, 650, spawn);
        };
        spawn();
    },

    // Le lutin est tombé dans la cheminée : on tire la corde vers le bas pour le hisser,
    // comme on assure un grimpeur. La poignée suit le doigt et remonte quand on lâche ;
    // il faut environ 3 grands coups. Un simple toucher le fait monter un peu aussi.
    actionCheminee(token, chapter) {
        const maxPull = 95;
        const fullLift = 285;
        const stage = this.setStage(`
            <div class="noel-hoist-scene" style="--lift:0">
                <div class="noel-stage-ground"></div>
                <div class="noel-hoist-beam"></div>
                <div class="noel-hoist-line"></div>
                <div class="noel-chimney-shaft"><div class="noel-chimney-lutin">${noelLutinArt(chapter.lutin, 'noel-voyage-lutin')}</div></div>
                <div class="noel-chimney">${noelChimneySvg()}</div>
                <button type="button" class="noel-hoist" aria-label="Tirer la corde" style="--pull:0px">
                    <span class="noel-hoist-rope"></span>
                    <span class="noel-hoist-handle"></span>
                </button>
                <div class="noel-hoist-hint" aria-hidden="true">👇</div>
            </div>`);
        const scene = stage.querySelector('.noel-hoist-scene');
        const hoist = stage.querySelector('.noel-hoist');
        const hint = stage.querySelector('.noel-hoist-hint');
        let lifted = 0;
        let nextSound = 0.25;
        let done = false;
        let startY = null;
        let pull = 0;
        let moved = 0;
        const raise = amount => {
            if (done || token !== this.token) return;
            lifted = Math.min(fullLift, lifted + amount);
            const ratio = lifted / fullLift;
            scene.style.setProperty('--lift', ratio.toFixed(3));
            if (ratio >= nextSound) {
                nextSound += 0.25;
                noelSfx('pull');
                noelVibrate(25);
            }
            if (ratio >= 1) {
                done = true;
                this.later(token, 600, () => this.finish(token));
            }
        };
        hoist.addEventListener('pointerdown', event => {
            if (done || token !== this.token) return;
            hoist.setPointerCapture(event.pointerId);
            hint.classList.add('is-hidden');
            hoist.classList.add('is-pulling');
            startY = event.clientY;
            pull = 0;
            moved = 0;
        });
        hoist.addEventListener('pointermove', event => {
            if (startY === null) return;
            const offset = event.clientY - startY;
            const next = Math.max(0, Math.min(maxPull, offset));
            moved = Math.max(moved, Math.abs(offset));
            if (next > pull) raise(next - pull);
            pull = next;
            hoist.style.setProperty('--pull', `${pull}px`);
        });
        const release = () => {
            if (startY === null) return;
            if (moved < 8) raise(fullLift / 6);
            startY = null;
            hoist.classList.remove('is-pulling');
            hoist.style.setProperty('--pull', '0px');
        };
        hoist.addEventListener('pointerup', release);
        hoist.addEventListener('pointercancel', release);
    }
};

function noelVibrate(pattern) {
    try {
        if (navigator.vibrate) navigator.vibrate(pattern);
    } catch (error) {
        // Vibration non disponible : sans importance.
    }
}

function noelFootSvg(mirror) {
    return `<svg viewBox="0 0 24 34" aria-hidden="true" style="transform:rotate(90deg)${mirror ? ' scaleX(-1)' : ''}"><ellipse cx="12" cy="22" rx="8" ry="11" fill="currentColor"/><circle cx="5" cy="7" r="3" fill="currentColor"/><circle cx="11" cy="4" r="3.2" fill="currentColor"/><circle cx="17.5" cy="6" r="2.8" fill="currentColor"/></svg>`;
}

// Cheminée en briques avec de la neige sur le dessus (le lutin passe derrière).
function noelChimneySvg() {
    return `
        <svg viewBox="0 0 110 92" aria-hidden="true">
            <rect x="10" y="16" width="90" height="76" fill="#B4472F"/>
            <path d="M10 34H100M10 52H100M10 70H100M40 16V34M70 16V34M25 34V52M55 34V52M85 34V52M40 52V70M70 52V70M25 70V92M55 70V92M85 70V92" stroke="#7A2A1B" stroke-width="2.5"/>
            <rect x="2" y="8" width="106" height="16" rx="3" fill="#8E3523"/>
            <path d="M0 11Q8 1 22 6Q34 -1 48 5Q62 -2 76 5Q92 -1 110 8V15H0Z" fill="#fff"/>
        </svg>`;
}

function noelDoorSvg() {
    return `
        <svg viewBox="0 0 120 170" aria-hidden="true">
            <rect x="4" y="4" width="112" height="162" rx="8" fill="#A86A32"/>
            <rect x="16" y="16" width="38" height="58" rx="4" fill="#94592A"/><rect x="66" y="16" width="38" height="58" rx="4" fill="#94592A"/>
            <rect x="16" y="88" width="38" height="66" rx="4" fill="#94592A"/><rect x="66" y="88" width="38" height="66" rx="4" fill="#94592A"/>
            <circle cx="60" cy="58" r="22" fill="none" stroke="#12A150" stroke-width="9"/>
            <circle cx="46" cy="48" r="3" fill="#E3262E"/><circle cx="74" cy="66" r="3" fill="#E3262E"/><circle cx="72" cy="44" r="3" fill="#E3262E"/>
            <path d="M60 78l-9 8 9-3 9 3z" fill="#E3262E"/><circle cx="60" cy="80" r="3.5" fill="#B3121B"/>
            <circle cx="100" cy="96" r="6" fill="#FFC93C"/>
        </svg>`;
}
