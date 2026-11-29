'use strict';
// Rendu principal de l'application.

// --- RENDU ---
// Fiche d'atelier affichée au rendu précédent (pour ne pas rejouer son animation d'ouverture).
let lastRenderedAtelierModalId = null;

function render() {
    const app = document.getElementById('app');
    const existingPlayerList = document.getElementById('admin-player-list');
    const playerListScrollTop = existingPlayerList ? existingPlayerList.scrollTop : null;
    const activeEventInfo = EVENT_INFO[appSettings.mode];
    const challengeAvailable = appSettings.challengeEnabled && !!activeEventInfo;
    const isAdminView = currentTab === 'admin';
    const skin = isAdminView ? 'classic' : appSettings.skin;
    const isFestive = !isAdminView && isFestiveSkin(skin);
    const isSeasonal = !isAdminView && skin !== 'classic' && !!activeEventInfo;

    if (!hasPseudo && currentTab !== 'admin') {
        app.innerHTML = `
            <div class="app-shell theme-classic min-h-screen flex items-center justify-center p-4">
                <div class="relative w-full max-w-md overflow-hidden rounded-[2rem] border border-white/80 bg-white/90 p-8 text-center shadow-[0_24px_70px_rgba(76,29,149,0.16)] backdrop-blur-xl">
                    <div class="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-purple-600 to-teal-400 shadow-lg shadow-purple-200 ring-8 ring-purple-50">
                        <i data-lucide="mountain" class="text-white w-12 h-12"></i>
                    </div>
                    <h1 onclick="openAdminGate()" class="mb-2 bg-gradient-to-r from-purple-700 to-teal-500 bg-clip-text text-3xl font-black text-transparent">Climb Up</h1>
                    <p class="mb-4 font-medium text-gray-500">Fun Climbing <span class="mx-1 text-purple-300">•</span> Défis</p>
                    <p class="mb-6 text-sm text-gray-500">Pas de compte à créer ni de mot de passe : ton pseudo sert uniquement à afficher tes scores sur cet appareil.</p>
                    
                    <form onsubmit="handlePseudoSubmit(event)" class="space-y-4">
                        <div>
                            <input type="text" id="pseudoInput" maxlength="100" placeholder="Choisis ton pseudo..." class="w-full px-4 py-4 rounded-xl bg-gray-50 border-2 border-gray-100 focus:border-purple-500 focus:ring-0 transition-colors text-lg text-center font-bold text-gray-700 outline-none" required />
                        </div>
                        <button type="submit" class="w-full bg-gradient-to-r from-purple-600 to-teal-500 text-white font-bold py-4 rounded-xl shadow-lg transform transition active:scale-95 text-lg">
                            C'est parti !
                        </button>
                    </form>
                </div>
            </div>
        `;
    } else {
        const myScores = calculateUserScores(completedDefis);
        const totalScore = myScores.total;
        const theme = THEME_STYLES[skin] || THEME_STYLES.classic;
        const themeEventInfo = EVENT_INFO[skin];
        const eventTitle = themeEventInfo ? `${themeEventInfo.emoji} ${themeEventInfo.label}` : '';
        const seasonalDecor = getSeasonalDecor(skin);
        const eventUi = getEventUi(skin);
        if (isFestive) ensureFestFont(skin);
        const logoBadgeClass = isFestive ? 'fest-logo-badge' : 'bg-gradient-to-br from-purple-600 to-teal-500';
        const navClass = isActive => isFestive
            ? (isActive ? 'fest-nav fest-nav--active' : 'fest-nav')
            : (isActive ? 'bg-purple-600 text-white shadow-lg' : 'bg-white text-gray-600 shadow');
        const eventNavClass = isActive => isFestive
            ? (isActive ? 'fest-nav fest-nav--event fest-nav--active' : 'fest-nav fest-nav--event')
            : (isActive ? 'bg-orange-600 text-white shadow-lg shadow-orange-900/50' : 'bg-slate-800 text-orange-400 border border-orange-500/30 shadow');
        const mobileNavClass = isActive => isFestive
            ? (isActive ? 'fest-mobile-active' : 'fest-mobile-idle')
            : isActive ? ('text-purple-600') : 'text-gray-400';

        let html = `
            <div class="app-shell theme-${skin} relative min-h-screen ${theme.page} pb-24 md:pb-8">
                <div class="seasonal-decor" aria-hidden="true">${seasonalDecor}</div>
                <header class="app-header ${theme.header} px-4 py-3 flex justify-between items-center gap-3 transition-colors duration-500">
                    <div class="flex min-w-0 flex-1 items-center gap-2">
                        <div class="w-9 h-9 ${logoBadgeClass} rounded-full flex items-center justify-center shadow-md ring-2 ring-white/80">
                            <i data-lucide="${isSeasonal && themeEventInfo ? themeEventInfo.icon : theme.icon}" class="text-white w-[18px] h-[18px]"></i>
                        </div>
                        <span onclick="openAdminGate()" class="min-w-0 truncate font-black text-base sm:text-xl tracking-tight ${theme.logo}">Climb Up ${isSeasonal ? eventTitle : ''}</span>
                    </div>
                    <div class="flex shrink-0 items-center gap-2 sm:gap-4">
                        <div class="text-right hidden md:block">
                            <p class="text-xs ${isFestive ? 'text-white' : 'text-gray-500'} font-bold uppercase">${escapeHtml(pseudo)}</p>
                        </div>
                        <div class="${theme.badge} px-4 py-2 rounded-full shadow-sm flex items-center gap-2">
                            <span class="font-black text-lg">${totalScore}</span>
                            <span class="text-xs font-bold uppercase">pts</span>
                        </div>
                    </div>
                    ${isFestive ? getFestGarland() : ''}
                </header>
                
                <div class="app-desktop-nav hidden md:flex">
                    <button onclick="changeTab('carte')" class="px-4 lg:px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2 ${navClass(currentTab === 'carte')}">
                        <i data-lucide="map"></i> La Carte
                    </button>
                    ${challengeAvailable ? `<button onclick="changeTab('defi_mois')" class="px-4 lg:px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2 ${eventNavClass(currentTab === 'defi_mois')}">
                        <i data-lucide="${activeEventInfo.icon}"></i> Défi ${activeEventInfo.label} ${activeEventInfo.emoji}
                    </button>` : ''}
                    <button onclick="changeTab('classement')" class="px-4 lg:px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2 ${navClass(currentTab === 'classement')}">
                        <i data-lucide="medal"></i> Classement
                    </button>
                    ${appSettings.monthlyRewardsEnabled && appSettings.monthlyRewards.length ? `<button onclick="changeTab('recompenses')" class="px-4 lg:px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2 ${navClass(currentTab === 'recompenses')}">
                        <i data-lucide="gift"></i> Cadeaux
                    </button>` : ''}
                </div>
                
                <main class="app-main max-w-6xl mx-auto md:px-6">
                    ${isFestive ? getFestHero(skin) : ''}
        `;

        if (!isAdminView && appSettings.monthlyRewardsEnabled && appSettings.monthlyRewards.length) {
            const monthlyPoints = calculateUserScores(completedDefis).monthly;
            const monthKey = getCurrentRewardMonthKey();
            const sortedRewards = appSettings.monthlyRewards.slice().sort((first, second) => first.points - second.points);
            const nextReward = sortedRewards.find(reward => monthlyPoints < reward.points);
            const progressTarget = sortedRewards[sortedRewards.length - 1].points;
            const progressPercent = Math.min(100, Math.round(monthlyPoints / progressTarget * 100));
            const progressPanelClass = isFestive ? 'fest-panel' : 'border-purple-100 bg-white/95 text-slate-800';
            html += `
                <section class="mx-4 mt-4 rounded-3xl border p-5 shadow-lg ${progressPanelClass}" aria-label="Progression mensuelle vers les cadeaux">
                    <div class="mb-4 flex flex-wrap items-start justify-between gap-3">
                        <div>
                            <p class="text-xs font-black uppercase tracking-[0.18em] ${theme.accent}">Objectifs du mois · ${monthKey}</p>
                            <h2 class="mt-1 text-xl font-black">Ta progression cadeaux</h2>
                            <p class="mt-1 text-sm ${'text-gray-500'}">${monthlyPoints} / ${progressTarget} pts ce mois-ci${nextReward ? ` · prochain cadeau à ${nextReward.points} pts` : ' · tous les cadeaux débloqués'}</p>
                        </div>
                        <span class="rounded-full px-3 py-1 text-sm font-black ${isFestive ? 'fest-pill' : 'bg-purple-50 text-purple-700'}">${nextReward ? `${progressPercent}%` : 'Tous débloqués !'}</span>
                    </div>
                    <div class="relative mx-5 mb-4 mt-16">
                        ${sortedRewards.map(reward => {
                            const unlocked = monthlyPoints >= reward.points;
                            const opened = openedMonthlyRewards.includes(getMonthlyRewardClaimKey(reward.id, monthKey));
                            const position = Math.min(100, Math.max(0, reward.points / progressTarget * 100));
                            return `
                                <button type="button" aria-label="Cadeau à ${reward.points} points${opened ? ', déjà ouvert' : unlocked ? ', disponible à ouvrir' : ', verrouillé'}" title="${reward.points} points" onclick="openMonthlyReward('${escapeHtml(reward.id)}')" ${!unlocked || opened ? 'disabled' : ''} class="absolute -top-14 flex min-w-[64px] -translate-x-1/2 flex-col items-center gap-0.5 rounded-2xl border px-2 py-1 transition ${isFestive ? (unlocked && !opened ? 'fest-gift fest-gift--ready' : 'fest-gift opacity-75') : unlocked && !opened ? ('border-purple-200 bg-purple-50 hover:bg-purple-100') : ('border-gray-200 bg-gray-50 opacity-75')}" style="left:${position}%">
                                    <span class="text-xl leading-6" aria-hidden="true">🎁</span>
                                    <span class="text-[11px] font-black ${'text-gray-600'}">${reward.points} pts</span>
                                </button>
                            `;
                        }).join('')}
                        <div role="progressbar" aria-label="Progression mensuelle vers le dernier cadeau" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progressPercent}" class="h-3 overflow-hidden rounded-full ${isFestive ? 'fest-track' : 'bg-purple-100'}">
                            <div class="h-full rounded-full transition-[width] duration-700 ease-out ${isFestive ? 'fest-progress' : 'bg-gradient-to-r from-violet-600 to-teal-400'}" style="width:${progressPercent}%"></div>
                        </div>
                    </div>
                    ${rewardError ? `<p role="alert" class="mt-3 text-sm font-bold text-red-500">${escapeHtml(rewardError)}</p>` : ''}
                </section>
            `;
        }

        if (currentTab === 'admin') {
            html += renderAdminPanel();
        } else if (currentTab === 'carte') {
            html += `
                <section class="relative isolate overflow-hidden px-4 pb-4 pt-6 md:px-2 md:pt-8">
                    <img class="map-watermark" src="./Logo%20climb%20up.jpeg" alt="" aria-hidden="true" />
                    <div class="map-intro-panel mb-5 flex items-center justify-between gap-4">
                        <div>
                            <p class="mb-1 text-xs font-black uppercase tracking-[0.2em] ${theme.accent}">${isSeasonal ? escapeHtml(themeEventInfo.label) : 'Climb Up'}</p>
                            <h1 class="text-xl font-black tracking-tight sm:text-3xl">Ta carte des défis</h1>
                            <p class="mt-1 text-sm ${'text-gray-500'}">Choisis un atelier et fais grimper ton score.</p>
                        </div>
                        <div class="shrink-0 rounded-2xl border border-purple-100 bg-white/80 px-3 py-2 text-right shadow-sm sm:px-4">
                            <span class="block text-xl font-black ${theme.accent}">${ATELIERS.length}</span>
                            <span class="text-[10px] font-bold uppercase tracking-wider text-gray-500">ateliers</span>
                        </div>
                    </div>
                    <div class="relative z-10 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5">
            `;
            ATELIERS.forEach(atelier => {
                const totalDefis = atelier.defis.length;
                const completed = atelier.defis.filter(d => completedDefis[d.id]).length;
                const isAllCompleted = completed === totalDefis;
                
                html += `
                    <button onclick="openModal('${atelier.id}')" class="map-workshop-card relative aspect-square overflow-hidden rounded-3xl transform transition-all duration-300 active:scale-95 hover:scale-[1.02] ${isAllCompleted ? 'ring-4 ring-teal-400 ring-offset-2' : ''}">
                        ${getAtelierPreview(atelier)}
                        <div class="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/40 to-transparent flex flex-col justify-end p-3 sm:p-4">
                            <h3 class="text-white font-bold text-sm sm:text-base mb-2 drop-shadow-md text-left leading-tight">${escapeHtml(atelier.name)}</h3>
                            <div class="flex gap-1">
                                ${atelier.defis.map(d => `<div class="h-1.5 flex-1 rounded-full transition-colors ${completedDefis[d.id] ? getChallengeColor(d).completed : getChallengeColor(d).progress}"></div>`).join('')}
                            </div>
                        </div>
                        ${isAllCompleted ? `<div class="absolute top-2 right-2 bg-teal-400 text-white p-1 rounded-full shadow-lg"><i data-lucide="check" class="w-4 h-4 text-white"></i></div>` : ''}
                    </button>
                `;
            });
            html += `</div></section>`;
        } 
        else if (currentTab === 'defi_mois') {
            const eventConfig = getCurrentEvent();
            const emptyTitleClass = isFestive ? 'fest-display text-3xl' : 'text-2xl font-black';
            const emptyTextClass = isFestive ? 'fest-on-bg' : 'text-gray-500';
            if (!challengeAvailable || !eventConfig) {
                html += `<div class="mx-auto max-w-xl p-8 text-center"><h2 class="${emptyTitleClass}">Défi saisonnier désactivé</h2><p class="mt-2 ${emptyTextClass}">Le défi n'est pas activé dans le mode actuel.</p></div>`;
            } else if (LEVEL_KEYS.every(level => eventConfig.levels[level].length === 0)) {
                html += `<div class="mx-auto max-w-xl p-8 text-center"><h2 class="${emptyTitleClass}">${escapeHtml(eventConfig.title)}</h2><p class="mt-2 ${emptyTextClass}">Les énigmes de cet événement ne sont pas encore configurées.</p></div>`;
            } else if (!halloweenLevel) {
                html += `
                    <div class="p-6 flex flex-col items-center justify-center text-center py-12">
                        <div class="${eventUi.iconWrap}">
                            <i data-lucide="${activeEventInfo.icon}" class="${eventUi.icon}"></i>
                        </div>
                        <h2 class="${eventUi.heading}">Choisis ta difficulté</h2>
                        <p class="${eventUi.text}">Sélectionne le niveau du défi ${activeEventInfo.label} auquel tu souhaites participer :</p>
                        <div class="flex flex-col sm:flex-row gap-4 w-full max-w-md">
                            ${LEVEL_KEYS.map((level, index) => {
                                const disabled = eventConfig.levels[level].length === 0;
                                return `<button onclick="selectHalloweenLevel('${level}')" ${disabled ? 'disabled' : ''} class="${eventUi.level(index, disabled)}">${eventUi.levelMarks[index]} ${level.charAt(0).toUpperCase() + level.slice(1)}</button>`;
                            }).join('')}
                        </div>
                    </div>
                `;
            } else if (isCurrentEventCompleted()) {
                html += `
                    <div class="p-6 flex flex-col items-center justify-center text-center py-16 halloween-transition">
                        <div class="${eventUi.doneMedal}">
                            <i data-lucide="${isFestive ? 'star' : 'award'}" class="w-16 h-16 ${isFestive ? '' : 'text-white'}"></i>
                        </div>
                        <h1 class="${eventUi.doneTitle}">🏆 ${escapeHtml(eventConfig.title)} (${halloweenLevel.toUpperCase()}) ! ${activeEventInfo.emoji}</h1>
                        <p class="${eventUi.doneText}">
                            Félicitations <span class="${eventUi.doneName}">${escapeHtml(pseudo)}</span> ! Tu as résolu toutes les énigmes du niveau ${halloweenLevel} avec succès !
                        </p>
                        <div class="${eventUi.ticket}">
                            <p class="${eventUi.ticketLabel}">✨ Écran à présenter à l'accueil :</p>
                            <div class="${eventUi.ticketCode}">
                                [ VALIDÉ - ${activeEventInfo.label.toUpperCase()} ${halloweenLevel.toUpperCase()} ]
                            </div>
                        </div>
                        <button onclick="changeHalloweenLevel()" class="${eventUi.link}">Changer de niveau ou recommencer</button>
                    </div>
                `;
            } else {
                const currentAteliers = getActiveAteliersForLevel();
                const filled = areAllFilled();

                html += `
                    <div class="p-4">
                        <div class="flex justify-between items-center mb-6">
                            <button onclick="changeHalloweenLevel()" class="${eventUi.backBtn}">← Changer de difficulté (${halloweenLevel})</button>
                        </div>
                        <div class="${eventUi.banner}">
                            <h2 class="${eventUi.bannerTitle}">${activeEventInfo.emoji} ${escapeHtml(eventConfig.title)} (${halloweenLevel})</h2>
                            <p class="${eventUi.bannerText}">${escapeHtml(eventConfig.description)}</p>
                        </div>
                        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-8">
                `;

                currentAteliers.forEach(atelier => {
                    const val = halloweenInputs[atelier.id] !== undefined ? halloweenInputs[atelier.id] : '';
                    const status = halloweenStatus[atelier.id];
                    let borderClass = eventUi.cardIdle;
                    let shakeClass = '';

                    if (status === 'correct') { borderClass = eventUi.cardCorrect; }
                    else if (status === 'error') { borderClass = eventUi.cardError; shakeClass = 'shake-error'; }

                    html += `
                        <div class="${eventUi.card} ${borderClass} ${shakeClass}">
                            <div>
                                <div class="h-24 rounded-xl overflow-hidden relative mb-3">${getAtelierPreview(atelier)}<div class="absolute inset-0 ${isFestive ? 'bg-black/10' : 'bg-black/30'}"></div></div>
                                <h3 class="${eventUi.cardTitle}">${escapeHtml(atelier.name)}</h3>
                            </div>
                            <div class="flex items-center gap-2">
                                <input type="number" placeholder="Réponse..." value="${escapeHtml(val)}" oninput="handleHalloweenInput('${atelier.id}', this.value)" class="${eventUi.input}" />
                                ${status === 'correct' ? `<span class="${isFestive ? 'text-emerald-700' : 'text-emerald-400'} font-bold text-lg">✓</span>` : status === 'error' ? `<span class="${isFestive ? 'text-red-700' : 'text-red-500'} font-bold text-lg">✗</span>` : ''}
                            </div>
                        </div>
                    `;
                });

                html += `
                        </div>
                        <div class="flex justify-center pb-8">
                            <button id="verifyBtn" onclick="verifyHalloweenAnswers()" ${!filled ? 'disabled' : ''} class="${filled ? eventUi.verifyOn : eventUi.verifyOff}">
                                <i data-lucide="check-circle" class="w-6 h-6"></i> Vérifier mes réponses
                            </button>
                        </div>
                    </div>
                `;
            }
        } else if (currentTab === 'recompenses') {
            const currentProfile = allUsersData.find(user => user.id === userId);
            const redeemedRewards = Array.isArray(currentProfile && currentProfile.redeemedRewards)
                ? currentProfile.redeemedRewards
                : [];
            const rewardAccessActive = hasRewardAccess();
            const earnedRewards = rewardAccessActive ? getEarnedMonthlyRewardEntries(completedDefis) : [];
            html += `
                <section class="mx-4 mt-6 space-y-4 rounded-3xl border border-purple-100 bg-white/95 p-5 shadow-lg sm:p-7" aria-label="Mes cadeaux gagnés">
                    <div>
                        <p class="text-xs font-black uppercase tracking-[0.18em] text-purple-600">${escapeHtml(pseudo)} · Historique</p>
                        <h1 class="mt-1 text-2xl font-black text-slate-900">Mes cadeaux</h1>
                        <p class="mt-2 text-sm text-gray-600">${rewardAccessActive ? "Présente à l'accueil les cadeaux ouverts pour les récupérer. L'équipe les marquera comme récupérés." : "Le délai d'accès aux cadeaux de 31 jours après la création du profil est terminé."}</p>
                    </div>
                    ${earnedRewards.length ? `<div class="space-y-3">
                        ${earnedRewards.map(({ reward, monthKey, claimKey }) => {
                            const opened = openedMonthlyRewards.includes(claimKey);
                            const redeemed = redeemedRewards.includes(claimKey);
                            return `
                                <article class="flex flex-col gap-3 rounded-2xl border border-purple-100 bg-purple-50/60 p-4 sm:flex-row sm:items-center">
                                    <div class="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white shadow-sm">
                                        ${opened && rewardImages[reward.id]
                                            ? `<img src="${escapeHtml(rewardImages[reward.id])}" alt="${escapeHtml(reward.title)}" class="h-full w-full object-cover" />`
                                            : `<span class="text-4xl" aria-hidden="true">🎁</span>`}
                                    </div>
                                    <div class="min-w-0 flex-1">
                                        ${opened ? `<h2 class="font-black text-slate-900">${escapeHtml(reward.title)}</h2>` : '<h2 class="font-black text-slate-900">Cadeau à révéler</h2>'}
                                        <p class="mt-1 text-sm text-gray-600">${monthKey} · ${reward.points} pts · ${opened ? escapeHtml(reward.description || 'Cadeau obtenu') : 'Ouvre le cadeau pour découvrir ce que tu as gagné.'}</p>
                                        <p class="mt-2 text-xs font-black uppercase tracking-wide ${redeemed ? 'text-emerald-700' : 'text-amber-700'}">${redeemed ? 'Récupéré à l’accueil' : opened ? 'À présenter à l’accueil' : 'À révéler'}</p>
                                    </div>
                                    ${!opened ? `<button type="button" onclick="openMonthlyReward('${escapeHtml(reward.id)}', '${escapeHtml(monthKey)}')" class="rounded-xl bg-purple-600 px-4 py-3 text-sm font-black text-white hover:bg-purple-700">Ouvrir mon cadeau</button>` : ''}
                                </article>
                            `;
                        }).join('')}
                    </div>` : `<div class="rounded-2xl bg-gray-50 p-6 text-center text-sm font-bold text-gray-500">${rewardAccessActive ? 'Aucun cadeau gagné pour le moment. Continue à marquer des points pour débloquer le prochain !' : "Les cadeaux de ce profil ne sont plus accessibles après 31 jours."}</div>`}
                    ${rewardError ? `<p role="alert" class="text-sm font-bold text-red-600">${escapeHtml(rewardError)}</p>` : ''}
                </section>
            `;
        } else {
            const usersList = [...allUsersData];

            // SÉCURITÉ AJOUTÉE ICI : "u.pseudo || 'Anonyme'" empêche tout undefined
            const usersScores = usersList.map(u => {
                const scores = calculateUserScores(u.completedDefis || {});
                return { 
                    userId: u.id,
                    pseudo: u.pseudo || 'Anonyme', 
                    daily: scores.daily, 
                    weekly: scores.weekly, 
                    monthly: scores.monthly,
                    isCurrent: u.id === userId 
                };
            });

            const dbJour = usersScores.filter(u => u.daily > 0).sort((a,b) => b.daily - a.daily).map((u, i) => ({...u, rank: i+1, score: u.daily}));
            const dbSemaine = usersScores.filter(u => u.weekly > 0).sort((a,b) => b.weekly - a.weekly).map((u, i) => ({...u, rank: i+1, score: u.weekly}));
            const dbMois = usersScores.filter(u => u.monthly > 0).sort((a,b) => b.monthly - a.monthly).map((u, i) => ({...u, rank: i+1, score: u.monthly}));
            const activeUserIds = new Set(allUsersData.map(user => user.id));
            const dbAllTime = allTimeLeaderboard
                .filter(entry => activeUserIds.has(entry.userId))
                .map((entry, index) => ({
                ...entry,
                isCurrent: entry.userId === userId,
                rank: index + 1
            }));

            const buildTable = (data, title, subtitle, bgColor) => `
                <div class="flex-1 bg-white rounded-3xl shadow-sm overflow-hidden border border-gray-100">
                    <div class="${bgColor} p-6 text-white text-center">
                        <h2 class="text-2xl font-black mb-1">${title}</h2>
                        <p class="text-white/80 text-sm opacity-80">${subtitle}</p>
                    </div>
                    <div class="divide-y divide-gray-50">
                        ${data.length === 0 ? `<div class="p-8 text-center text-gray-400 font-bold">Aucun score pour le moment !</div>` : ''}
                        ${data.map(p => `
                            <div class="flex items-center p-4 ${p.isCurrent ? 'bg-purple-50' : 'hover:bg-gray-50'}">
                                <div class="w-8 font-black text-lg ${p.rank === 1 ? 'text-yellow-500' : p.rank === 2 ? 'text-gray-400' : p.rank === 3 ? 'text-orange-500' : 'text-gray-300'}">#${p.rank}</div>
                                <div class="flex-1 font-bold ${p.isCurrent ? 'text-purple-700' : 'text-gray-700'}">
                                    ${escapeHtml(p.pseudo)} ${p.isCurrent ? `<span class="ml-2 text-xs bg-purple-200 text-purple-700 px-2 py-0.5 rounded-full uppercase">Toi</span>` : ''}
                                </div>
                                <div class="font-black ${bgColor.includes('fest-head') ? 'fest-pill' : bgColor.includes('amber') ? 'text-amber-700 bg-amber-100' : bgColor.includes('purple') ? 'text-purple-600 bg-purple-100' : 'text-teal-600 bg-teal-100'} px-3 py-1 rounded-full text-sm">${p.score} pts</div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;

            html += `
                <div class="p-4 grid grid-cols-1 lg:grid-cols-4 gap-4">
                    <div class="flex bg-gray-200 rounded-xl p-1 lg:hidden mb-2 col-span-full">
                        <button onclick="changeLeaderboardTab('jour')" class="flex-1 py-2 text-xs font-bold rounded-lg transition-colors ${leaderboardTab === 'jour' ? 'bg-white text-gray-800 shadow' : 'text-gray-500'}">Jour</button>
                        <button onclick="changeLeaderboardTab('semaine')" class="flex-1 py-2 text-xs font-bold rounded-lg transition-colors ${leaderboardTab === 'semaine' ? 'bg-white text-gray-800 shadow' : 'text-gray-500'}">Semaine</button>
                        <button onclick="changeLeaderboardTab('mois')" class="flex-1 py-2 text-xs font-bold rounded-lg transition-colors ${leaderboardTab === 'mois' ? 'bg-white text-gray-800 shadow' : 'text-gray-500'}">Mois</button>
                        <button onclick="changeLeaderboardTab('allTime')" class="flex-1 py-2 text-xs font-bold rounded-lg transition-colors ${leaderboardTab === 'allTime' ? 'bg-white text-gray-800 shadow' : 'text-gray-500'}">Meilleurs scores</button>
                    </div>
                    <div class="${leaderboardTab !== 'jour' ? 'hidden lg:block' : ''}">${buildTable(dbJour, "Top du Jour", "Réinitialisation à minuit", isFestive ? "fest-head fest-head--1" : "bg-gradient-to-r from-purple-600 to-purple-500")}</div>
                    <div class="${leaderboardTab !== 'semaine' ? 'hidden lg:block' : ''}">${buildTable(dbSemaine, "Top de la Semaine", "Réinitialisation lundi à minuit", isFestive ? "fest-head fest-head--2" : "bg-gradient-to-r from-teal-500 to-teal-400")}</div>
                    <div class="${leaderboardTab !== 'mois' ? 'hidden lg:block' : ''}">${buildTable(dbMois, "Top du Mois", "Réinitialisation le 1er du mois", isFestive ? "fest-head fest-head--3" : "bg-gradient-to-r from-orange-500 to-orange-400")}</div>
                    <div class="${leaderboardTab !== 'allTime' ? 'hidden lg:block' : ''}">${buildTable(dbAllTime, "Meilleurs scores", "Top 5 permanent", isFestive ? "fest-head fest-head--4" : "bg-gradient-to-r from-amber-500 to-yellow-400")}</div>
                    ${allTimeLeaderboardError ? `<p role="alert" class="col-span-full rounded-xl bg-red-50 p-3 text-sm font-bold text-red-700">${escapeHtml(allTimeLeaderboardError)}</p>` : ''}
                </div>
            `;
        }

        html += `</main>`;

        html += `
            <nav class="app-mobile-nav md:hidden fixed bottom-0 left-0 right-0 ${isFestive ? 'fest-mobile-nav' : 'bg-white border-t border-gray-100'} flex shadow-[0_-4px_20px_rgba(0,0,0,0.05)] z-40">
                <button onclick="changeTab('carte')" class="flex-1 flex flex-col items-center justify-center px-1 py-2 gap-1 ${mobileNavClass(currentTab === 'carte')}">
                    <i data-lucide="map" class="w-6 h-6"></i><span class="text-[10px] font-bold uppercase tracking-wider">Carte</span>
                </button>
                ${challengeAvailable ? `<button onclick="changeTab('defi_mois')" class="flex-1 flex flex-col items-center justify-center px-1 py-2 gap-1 ${mobileNavClass(currentTab === 'defi_mois')}">
                    <i data-lucide="${activeEventInfo.icon}" class="w-6 h-6"></i><span class="text-[10px] font-bold uppercase tracking-wider">${activeEventInfo.label}</span>
                </button>` : ''}
                <button onclick="changeTab('classement')" class="flex-1 flex flex-col items-center justify-center px-1 py-2 gap-1 ${mobileNavClass(currentTab === 'classement')}">
                    <i data-lucide="medal" class="w-6 h-6"></i><span class="text-[10px] font-bold uppercase tracking-wider">Classement</span>
                </button>
                ${appSettings.monthlyRewardsEnabled && appSettings.monthlyRewards.length ? `<button onclick="changeTab('recompenses')" class="flex-1 flex flex-col items-center justify-center px-1 py-2 gap-1 ${mobileNavClass(currentTab === 'recompenses')}">
                    <i data-lucide="gift" class="w-6 h-6"></i><span class="text-[10px] font-bold uppercase tracking-wider">Cadeaux</span>
                </button>` : ''}
            </nav>
        `;

        if (selectedAtelierId && !ATELIERS.some(atelier => atelier.id === selectedAtelierId)) {
            selectedAtelierId = null;
        }
        // L'animation d'ouverture ne joue qu'à l'ouverture de la fiche, pas à chaque
        // nouveau rendu (par exemple quand on valide un défi).
        const animateAtelierModal = selectedAtelierId !== lastRenderedAtelierModalId;
        lastRenderedAtelierModalId = selectedAtelierId;
        if (selectedAtelierId) {
            const atelier = ATELIERS.find(a => a.id === selectedAtelierId);

            const pointDefis = atelier.defis.filter(defi => defi.rewardType !== 'gift');
            const atelierScore = pointDefis.reduce((acc, curr) => acc + (completedDefis[curr.id] ? curr.points : 0), 0);
            const maxScore = pointDefis.reduce((acc, curr) => acc + curr.points, 0);

            html += `
                <div class="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex flex-col justify-end md:justify-center md:items-center">
                    <div class="bg-gray-50 text-gray-800 w-full md:w-[450px] md:rounded-3xl rounded-t-3xl min-h-[60vh] md:min-h-0 flex flex-col overflow-hidden shadow-2xl ${animateAtelierModal ? 'modal-animate' : ''}">
                        <div class="relative h-40 w-full">
                            ${getAtelierPreview(atelier)}
                            <div class="absolute inset-0 bg-gradient-to-t from-gray-900 to-transparent"></div>
                            <button onclick="closeModal()" class="absolute top-4 right-4 bg-black/40 backdrop-blur-md text-white p-2 rounded-full hover:bg-black/60 transition">
                                <i data-lucide="x" class="w-5 h-5"></i>
                            </button>
                            <h2 class="absolute bottom-4 left-6 text-white text-3xl font-black drop-shadow-md">${escapeHtml(atelier.name)}</h2>
                        </div>
                        
                        <div class="p-6 space-y-3 flex-1 overflow-y-auto max-h-[50vh]">
                            <p class="text-gray-500 font-medium mb-4">Valide les défis pour obtenir les points ou cadeaux indiqués.</p>
                            ${atelier.defis.map(defi => {
                                const isDone = completedDefis[defi.id];
                                const color = getChallengeColor(defi);
                                return `
                                    <button onclick="toggleDefi('${defi.id}')" class="w-full flex items-center p-4 rounded-2xl border-2 text-left transition-all ${color.card} ${isDone ? 'shadow-sm' : 'opacity-85 hover:opacity-100'}">
                                        <div class="w-6 h-6 rounded-full border-2 flex items-center justify-center mr-4 flex-shrink-0 transition-colors ${isDone ? `${color.completed} border-white text-white` : 'border-current/30 bg-white/70'}">
                                            ${isDone ? `<i data-lucide="check" class="w-3.5 h-3.5"></i>` : ''}
                                        </div>
                                        <div class="flex-1"><p class="font-bold leading-tight">${escapeHtml(defi.text)}</p></div>
                                        <div class="ml-3 rounded-full px-3 py-1 text-xs font-black ${color.reward}">${defi.rewardType === 'gift' ? escapeHtml(getChallengeRewardLabel(defi)) : `+${defi.points} pts`}</div>
                                    </button>
                                `;
                            }).join('')}
                        </div>
                        
                        <div class="p-4 bg-white border-t border-gray-100 flex justify-between items-center pb-safe">
                            <div>
                                <div class="text-gray-500 font-bold">Points sur cet atelier</div>
                                ${atelier.defis.some(defi => defi.rewardType === 'gift') ? '<div class="mt-1 text-xs font-medium text-gray-500">Les cadeaux sont indiqués sur chaque défi.</div>' : ''}
                            </div>
                            <div class="text-right font-black text-purple-600">${maxScore ? `<span class="text-2xl">${atelierScore}</span> <span class="text-sm text-gray-400 font-bold ml-1">/ ${maxScore} pts</span>` : '<span class="text-sm text-gray-500">Cadeaux uniquement</span>'}</div>
                        </div>
                    </div>
                </div>
            `;
        }

        if (selectedRewardId) {
            const reward = appSettings.monthlyRewards.find(item => item.id === selectedRewardId);
            if (reward) {
                html += `
                    <div class="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md" role="dialog" aria-modal="true" aria-labelledby="monthly-reward-title">
                        <section class="reward-reveal relative w-full max-w-lg overflow-hidden rounded-[2rem] border border-white/30 bg-white text-center shadow-2xl">
                            <button type="button" onclick="closeMonthlyReward()" aria-label="Fermer le cadeau" class="absolute right-4 top-4 z-10 rounded-full bg-slate-950/70 p-2 text-white transition hover:bg-slate-950">
                                <i data-lucide="x" class="h-5 w-5"></i>
                            </button>
                            <div class="absolute inset-0 bg-gradient-to-br from-violet-600/10 via-transparent to-teal-400/20"></div>
                            <div class="relative p-6 sm:p-8">
                                <p class="mb-3 text-xs font-black uppercase tracking-[.25em] text-purple-700">Cadeau débloqué · ${reward.points} points</p>
                                <div class="mx-auto mb-5 flex aspect-[4/3] max-h-72 items-center justify-center overflow-hidden rounded-3xl bg-gradient-to-br from-purple-100 to-teal-100 shadow-inner">
                                    ${rewardImages[reward.id] ? `<img src="${escapeHtml(rewardImages[reward.id])}" alt="${escapeHtml(reward.title)}" class="h-full w-full object-contain" />` : '<span class="text-8xl" aria-hidden="true">🎁</span>'}
                                </div>
                                <h2 id="monthly-reward-title" class="text-3xl font-black text-slate-900">${escapeHtml(reward.title)}</h2>
                                ${reward.description ? `<p class="mt-3 text-base leading-relaxed text-slate-600">${escapeHtml(reward.description)}</p>` : ''}
                                <p class="mt-4 text-xs font-bold uppercase tracking-wider text-emerald-700">À présenter à l’accueil pour récupérer ton cadeau</p>
                                <button type="button" onclick="closeMonthlyReward()" class="mt-6 w-full rounded-2xl bg-gradient-to-r from-purple-600 to-teal-500 px-5 py-3 font-black text-white shadow-lg transition hover:brightness-105">Voir mes cadeaux</button>
                            </div>
                        </section>
                    </div>
                `;
            } else {
                selectedRewardId = null;
            }
        }

        html += `</div>`;
        app.innerHTML = html;
        if (playerListScrollTop !== null) {
            const playerList = document.getElementById('admin-player-list');
            if (playerList) playerList.scrollTop = playerListScrollTop;
        }
    }

    if (window.lucide) { lucide.createIcons(); }
}
