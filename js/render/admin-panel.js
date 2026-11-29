'use strict';
// Rendu du panneau d'administration.

function renderAdminPanel() {
    const notice = adminError
        ? `<div role="alert" class="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 font-bold text-red-700">${escapeHtml(adminError)}</div>`
        : adminMessage
            ? `<div role="status" class="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 font-bold text-emerald-700">${escapeHtml(adminMessage)}</div>`
            : '';

    if (!adminUser || !adminAuthorized) {
        return `
            <section class="mx-auto max-w-lg p-4 py-10">
                <div class="rounded-3xl bg-white p-8 shadow-lg">
                    <div class="mb-4 flex items-center justify-center"><i data-lucide="shield" class="h-10 w-10 text-purple-600"></i></div>
                    <h1 class="mb-2 text-center text-2xl font-black">Espace administrateur</h1>
                    <p class="mb-6 text-center text-gray-500">La connexion admin est séparée de l'accès rapide des joueurs.</p>
                    ${notice}
                    <form onsubmit="adminLogin(event)" class="space-y-4">
                        <label class="block text-sm font-bold text-gray-600">Adresse e-mail
                            <input name="email" type="email" autocomplete="username" required class="mt-1 w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-purple-500" />
                        </label>
                        <label class="block text-sm font-bold text-gray-600">Mot de passe
                            <input name="password" type="password" autocomplete="current-password" required class="mt-1 w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-purple-500" />
                        </label>
                        <button type="submit" class="w-full rounded-xl bg-purple-600 px-4 py-3 font-black text-white hover:bg-purple-700">Se connecter</button>
                    </form>
                    <p class="mt-4 text-center text-xs text-gray-400">Les joueurs n'ont pas besoin de compte pour utiliser l'application.</p>
                </div>
            </section>
        `;
    }

    const adminSectionNav = `
        <nav class="flex flex-wrap gap-2 rounded-2xl bg-white p-2 shadow-sm" aria-label="Sections d'administration">
            <button type="button" onclick="changeAdminTab('gestion')" class="rounded-xl px-4 py-3 font-black transition ${adminTab === 'gestion' ? 'bg-purple-600 text-white' : 'bg-gray-50 text-gray-600 hover:bg-purple-50'}">Gestion et statistiques</button>
            <button type="button" onclick="changeAdminTab('retraits')" class="rounded-xl px-4 py-3 font-black transition ${adminTab === 'retraits' ? 'bg-purple-600 text-white' : 'bg-gray-50 text-gray-600 hover:bg-purple-50'}">Retraits de cadeaux</button>
        </nav>
    `;

    if (adminTab === 'retraits') {
        const activeEntries = getActiveRewardReceptionEntries();
        const activeByPlayer = new Map();
        activeEntries.forEach(entry => {
            if (!activeByPlayer.has(entry.playerId)) activeByPlayer.set(entry.playerId, []);
            activeByPlayer.get(entry.playerId).push(entry);
        });
        const pendingRewardCount = activeEntries.filter(entry => {
            const player = allUsersData.find(item => item.id === entry.playerId);
            return !(player && Array.isArray(player.redeemedRewards) && player.redeemedRewards.includes(entry.rewardClaimKey));
        }).length;
        const activeRows = [...activeByPlayer.entries()].map(([playerId, entries]) => `
            <div class="border-b border-gray-100 py-4 last:border-0">
                <p class="font-black text-gray-900">${escapeHtml(entries[0].pseudo)}</p>
                <div class="mt-3 flex flex-wrap gap-2">
                    ${entries.map(entry => {
                        const player = allUsersData.find(item => item.id === playerId);
                        const redeemed = player && Array.isArray(player.redeemedRewards)
                            && player.redeemedRewards.includes(entry.rewardClaimKey);
                        return `
                            <button type="button" data-player-row data-player-id="${escapeHtml(playerId)}" data-reward-id="${escapeHtml(entry.rewardId)}" data-month-key="${escapeHtml(entry.monthKey)}" onclick="markMonthlyRewardRedeemed(this)" aria-label="${escapeHtml(entries[0].pseudo)} · ${escapeHtml(entry.rewardTitle)} · ${redeemed ? 'récupéré' : 'à récupérer'}" ${redeemed ? 'disabled' : ''} class="rounded-xl px-4 py-3 text-left text-sm font-black text-white transition ${redeemed ? 'cursor-default bg-emerald-600' : 'bg-red-600 hover:bg-red-700'}">
                                🎁 ${escapeHtml(entry.rewardTitle)} · ${entry.points} pts
                            </button>
                        `;
                    }).join('')}
                </div>
                <p class="mt-2 text-xs text-gray-500">${entries.map(entry => entry.monthKey).filter((value, index, list) => list.indexOf(value) === index).join(', ')}</p>
            </div>
        `).join('');
        const archivedSessions = rewardReceptionSessions.slice().reverse().map(session => {
            const entries = Array.isArray(session.entries) ? session.entries : [];
            const archivedByPlayer = new Map();
            entries.forEach(entry => {
                if (!archivedByPlayer.has(entry.playerId)) archivedByPlayer.set(entry.playerId, []);
                archivedByPlayer.get(entry.playerId).push(entry);
            });
            const archivedRows = [...archivedByPlayer.entries()].map(([playerId, playerEntries]) => `
                <div class="border-t border-gray-100 py-3 first:border-0">
                    <p class="font-black text-gray-800">${escapeHtml(playerEntries[0].pseudo)}</p>
                    <div class="mt-2 flex flex-wrap gap-2">
                        ${playerEntries.map(entry => {
                            const player = allUsersData.find(user => user.id === playerId);
                            const redeemed = player && Array.isArray(player.redeemedRewards)
                                && player.redeemedRewards.includes(entry.rewardClaimKey);
                            return `
                                <button type="button" data-player-row data-player-id="${escapeHtml(playerId)}" data-reward-id="${escapeHtml(entry.rewardId)}" data-month-key="${escapeHtml(entry.monthKey)}" onclick="markMonthlyRewardRedeemed(this)" aria-label="${escapeHtml(playerEntries[0].pseudo)} · ${escapeHtml(entry.rewardTitle)} · ${redeemed ? 'récupéré' : 'à récupérer'}" ${redeemed ? 'disabled' : ''} class="rounded-lg px-3 py-2 text-xs font-black text-white ${redeemed ? 'cursor-default bg-emerald-600' : 'bg-red-600 hover:bg-red-700'}">
                                    🎁 ${escapeHtml(entry.rewardTitle)} · ${entry.points} pts
                                </button>
                            `;
                        }).join('')}
                    </div>
                </div>
            `).join('');
            const endedAt = Number(session.endedAt);
            return `
                <details class="rounded-xl border border-gray-200 bg-white p-4">
                    <summary class="cursor-pointer font-black text-gray-800">Séance ${Number(session.sessionId) || ''} · ${entries.length} cadeau(x) · ${Number.isFinite(endedAt) ? new Date(endedAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : ''}</summary>
                    <div class="mt-3">${archivedRows || '<p class="border-t border-gray-100 pt-3 text-sm text-gray-400">Aucun cadeau dans cette séance.</p>'}</div>
                </details>
            `;
        }).join('');
        return `
            <section class="space-y-5 p-4 pb-10">
                <div class="flex flex-wrap items-center justify-between gap-3">
                    <div><h1 class="text-3xl font-black">Retraits de cadeaux</h1><p class="text-sm text-gray-500">${escapeHtml(adminUser.email || '')}</p></div>
                    <button onclick="adminLogout()" class="rounded-xl border border-gray-200 bg-white px-4 py-2 font-bold text-gray-700">Déconnexion admin</button>
                </div>
                ${notice}
                ${adminSectionNav}
                ${rewardReceptionError ? `<div role="alert" class="rounded-xl border border-red-200 bg-red-50 p-4 font-bold text-red-700">${escapeHtml(rewardReceptionError)}</div>` : ''}
                ${appConfigError ? `<div role="alert" class="rounded-xl border border-amber-200 bg-amber-50 p-4 font-bold text-amber-800">${escapeHtml(appConfigError)}</div>` : ''}
                <section class="space-y-4 rounded-2xl bg-white p-5 shadow-sm">
                    <div class="flex flex-wrap items-start justify-between gap-3">
                        <div>
                            <p class="text-xs font-black uppercase tracking-wider text-purple-600">${new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
                            <h2 class="mt-1 text-2xl font-black">Séance ${rewardReceptionState.currentSessionId} · ${pendingRewardCount} cadeau(x) à traiter</h2>
                            <p class="mt-1 max-w-2xl text-sm text-gray-500">Les cadeaux gagnés et pas encore récupérés sont listés ici. « Séance suivante » archive la liste actuelle et ouvre une liste vierge pour la suite de la journée.</p>
                        </div>
                        <button type="button" onclick="startNextRewardReceptionSession()" class="shrink-0 rounded-xl bg-purple-600 px-5 py-3 font-black text-white shadow hover:bg-purple-700">Séance suivante</button>
                    </div>
                    <div class="max-h-[32rem] overflow-y-auto">
                        ${activeRows || '<p class="py-8 text-center text-sm font-bold text-gray-400">Aucun nouveau cadeau à traiter dans cette séance.</p>'}
                    </div>
                </section>
                <section class="space-y-3 rounded-2xl bg-gray-50 p-5">
                    <div>
                        <h2 class="text-xl font-black">Séances précédentes aujourd’hui</h2>
                        <p class="text-sm text-gray-500">Les archives du jour restent consultables jusqu’à minuit.</p>
                    </div>
                    ${archivedSessions || '<p class="text-sm text-gray-400">Aucune séance archivée aujourd’hui.</p>'}
                </section>
            </section>
        `;
    }

    if (!['day', 'week', 'month', 'year'].includes(adminAnalyticsPeriod)) adminAnalyticsPeriod = 'month';
    if (!adminAnalyticsFrom || !adminAnalyticsTo) {
        const defaultRange = getDefaultAnalyticsRange(adminAnalyticsPeriod);
        adminAnalyticsFrom = defaultRange.from;
        adminAnalyticsTo = defaultRange.to;
    }
    let analyticsFromDate = parseLocalDateInput(adminAnalyticsFrom);
    let analyticsToDate = parseLocalDateInput(adminAnalyticsTo);
    if (!analyticsFromDate || !analyticsToDate || analyticsFromDate > analyticsToDate) {
        const defaultRange = getDefaultAnalyticsRange(adminAnalyticsPeriod);
        adminAnalyticsFrom = defaultRange.from;
        adminAnalyticsTo = defaultRange.to;
        analyticsFromDate = parseLocalDateInput(adminAnalyticsFrom);
        analyticsToDate = parseLocalDateInput(adminAnalyticsTo);
    }
    const analyticsData = getAdminAnalytics(
        allUsersData,
        adminAnalyticsPeriod,
        parseLocalDateInput(adminAnalyticsFrom),
        parseLocalDateInput(adminAnalyticsTo)
    );
    const participantCount = allUsersData.length;
    const scores = allUsersData.map(user => calculateUserScores(user.completedDefis || {}).total);
    const averageScore = scores.length ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) : 0;
    const totalDefis = ATELIERS.reduce((total, atelier) => total + atelier.defis.length, 0);
    const completions = allUsersData.reduce((total, user) => {
        const done = user.completedDefis || {};
        return total + ATELIERS.reduce((count, atelier) => count + atelier.defis.filter(defi => !!done[defi.id]).length, 0);
    }, 0);
    const completionRate = participantCount && totalDefis
        ? Math.round(completions / (participantCount * totalDefis) * 100)
        : 0;
    const selectedWorkshop = adminWorkshopDraft.id === adminSelectedWorkshop
        ? adminWorkshopDraft
        : ATELIERS.find(atelier => atelier.id === adminSelectedWorkshop) || ATELIERS[0];
    const selectedEvent = appSettings.events[adminSelectedSeason];
    const eventOptions = Object.keys(EVENT_INFO).map(key =>
        `<option value="${key}" ${key === adminSelectedSeason ? 'selected' : ''}>${EVENT_INFO[key].label}</option>`
    ).join('');
    const workshopOptions = ATELIERS.map(atelier =>
        `<option value="${atelier.id}" ${atelier.id === selectedWorkshop.id ? 'selected' : ''}>${escapeHtml(atelier.name)}</option>`
    ).join('');
    const modeOptions = VALID_MODES.map(mode => {
        const label = mode === 'classic' ? 'Classique (sans défi saisonnier)' : EVENT_INFO[mode].label;
        return `<option value="${mode}" ${appSettings.mode === mode ? 'selected' : ''}>${label}</option>`;
    }).join('');
    const skinOptions = VALID_SKINS.map(skin => {
        const label = skin === 'classic' ? 'Classique' : EVENT_INFO[skin].label;
        return `<option value="${skin}" ${appSettings.skin === skin ? 'selected' : ''}>${label}</option>`;
    }).join('');
    const challengeStats = ATELIERS.flatMap(atelier => atelier.defis.map(defi => {
        const completedCount = allUsersData.filter(user => !!(user.completedDefis || {})[defi.id]).length;
        const rate = participantCount ? Math.round(completedCount / participantCount * 100) : 0;
        return `
            <div class="flex items-center gap-3 border-b border-gray-100 py-3 last:border-0">
                <div class="min-w-0 flex-1">
                    <p class="truncate font-bold text-gray-800">${escapeHtml(atelier.name)} · ${escapeHtml(defi.text)}</p>
                    <p class="text-xs text-gray-500">${completedCount} validation(s) / ${participantCount} profil(s)</p>
                </div>
                <div class="font-black text-purple-700">${rate}%</div>
            </div>
        `;
    })).join('');
    const maxAnalyticsPoints = Math.max(1, ...analyticsData.buckets.map(bucket => bucket.points));
    const analyticsRows = analyticsData.buckets.slice().reverse().map(bucket => `
        <tr class="border-t border-gray-100">
            <th scope="row" class="whitespace-nowrap px-3 py-3 text-left font-bold text-gray-800">${escapeHtml(bucket.label)}</th>
            <td class="px-3 py-3 text-right font-bold text-purple-700">${bucket.points} pts</td>
            <td class="px-3 py-3 text-right text-gray-700">${bucket.validations}</td>
            <td class="px-3 py-3 text-right text-gray-700">${bucket.players}</td>
            <td class="min-w-24 px-3 py-3">
                <div role="progressbar" aria-label="${escapeHtml(bucket.label)} · ${bucket.points} points" aria-valuemin="0" aria-valuemax="${maxAnalyticsPoints}" aria-valuenow="${bucket.points}" class="h-2 overflow-hidden rounded-full bg-purple-100">
                    <div class="h-full rounded-full bg-purple-500" style="width:${Math.round(bucket.points / maxAnalyticsPoints * 100)}%"></div>
                </div>
            </td>
        </tr>
    `).join('');
    const analyticsPeriodLabels = {
        day: 'par jour',
        week: 'par semaine',
        month: 'par mois',
        year: 'par année'
    };
    const analyticsObservationRows = adminObservations.slice(0, 30).map(observation => `
        <article class="flex flex-col gap-2 rounded-xl border border-amber-100 bg-amber-50/60 p-4 sm:flex-row sm:items-start sm:justify-between">
            <div class="min-w-0">
                <p class="text-xs font-black uppercase tracking-wide text-amber-800">${new Date(Number(observation.occurredAt)).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                <p class="mt-1 whitespace-pre-wrap break-words text-sm text-gray-700">${escapeHtml(observation.text)}</p>
            </div>
            <button type="button" data-observation-id="${escapeHtml(observation.id)}" onclick="deleteAdminObservation(this)" class="self-start rounded-lg px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-50">Supprimer</button>
        </article>
    `).join('');
    const currentMonthlyRewards = appSettings.monthlyRewards
        .slice()
        .sort((first, second) => Number(first.points) - Number(second.points));
    const allEarnedRewardEntries = allUsersData.flatMap(user =>
        getEarnedMonthlyRewardEntries(user.completedDefis || {}).map(entry => ({ ...entry, user }))
    );
    const monthlyRewardStats = currentMonthlyRewards.map(reward => {
        const rewardEntries = allEarnedRewardEntries.filter(entry => entry.reward.id === reward.id);
        const redeemedCount = rewardEntries.filter(entry =>
            Array.isArray(entry.user.redeemedRewards) && entry.user.redeemedRewards.includes(entry.claimKey)
        ).length;
        return `
            <div class="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-gray-100 py-3 last:border-0">
                <div class="min-w-0">
                    <p class="truncate font-bold text-gray-800">${escapeHtml(reward.title)}</p>
                    <p class="text-xs text-gray-500">Objectif : ${reward.points} pts · ${rewardEntries.length} gagné(s) · ${redeemedCount} récupéré(s)</p>
                </div>
                <span class="rounded-full bg-purple-50 px-3 py-1 text-sm font-black text-purple-700">${rewardEntries.length - redeemedCount} à récupérer</span>
            </div>
        `;
    }).join('');
    const playerRows = [...allUsersData]
        .sort((first, second) => String(first.pseudo || '').localeCompare(String(second.pseudo || ''), 'fr'))
        .map(user => {
            const retentionReason = getUserRetentionReason(user, user.id);
            return `
                <div data-player-row data-player-id="${escapeHtml(user.id)}" class="grid gap-3 border-b border-gray-100 py-3 last:border-0 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                    <div class="min-w-0">
                        <label class="sr-only" for="player-pseudo-${escapeHtml(user.id)}">Pseudo du joueur</label>
                        <input id="player-pseudo-${escapeHtml(user.id)}" name="playerPseudo" maxlength="30" value="${escapeHtml(user.pseudo || '')}" class="w-full rounded-lg border border-gray-200 px-3 py-2 font-bold text-gray-800" />
                        <p class="mt-1 text-xs text-gray-500">${calculateUserScores(user.completedDefis || {}).total} pts · profil ${escapeHtml(String(user.id).slice(0, 14))}</p>
                        ${retentionReason ? `<p class="mt-1 text-xs font-semibold text-amber-700">Nettoyage automatique suspendu : ${escapeHtml(retentionReason)}. L'admin peut forcer la suppression.</p>` : ''}
                        ${adminPlayerErrors[user.id] ? `<p role="alert" class="mt-1 text-xs font-semibold text-red-700">${escapeHtml(adminPlayerErrors[user.id])}</p>` : ''}
                    </div>
                    <div class="flex gap-2">
                        <button type="button" onclick="renameAdminPlayer(this)" class="flex-1 rounded-lg bg-purple-50 px-3 py-2 text-sm font-bold text-purple-700 sm:flex-none">Renommer</button>
                        <button type="button" onclick="deleteAdminPlayer(this)" class="flex-1 rounded-lg bg-red-50 px-3 py-2 text-sm font-bold text-red-700 sm:flex-none">Forcer la suppression</button>
                    </div>
                </div>
            `;
        }).join('');
    const rewardEditorRows = adminRewardDraft
        .slice()
        .sort((first, second) => Number(first.points) - Number(second.points))
        .map(reward => `
            <article class="grid gap-4 rounded-2xl border border-purple-100 bg-purple-50/40 p-4 lg:grid-cols-[minmax(0,1fr)_180px]">
                <div class="space-y-3">
                    <div class="grid gap-3 sm:grid-cols-2">
                        <label class="text-sm font-bold text-gray-600">Objectif en points
                            <input name="rewardPoints_${escapeHtml(reward.id)}" type="number" min="1" max="100000" step="1" required value="${escapeHtml(reward.points)}" class="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2" />
                        </label>
                        <label class="text-sm font-bold text-gray-600">Nom du cadeau
                            <input name="rewardTitle_${escapeHtml(reward.id)}" maxlength="80" required value="${escapeHtml(reward.title)}" class="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2" />
                        </label>
                    </div>
                    <label class="block text-sm font-bold text-gray-600">Message affiché à l'ouverture
                        <textarea name="rewardDescription_${escapeHtml(reward.id)}" maxlength="240" rows="2" class="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2">${escapeHtml(reward.description || '')}</textarea>
                    </label>
                    <button type="button" data-reward-id="${escapeHtml(reward.id)}" onclick="removeAdminMonthlyReward(this)" class="rounded-lg bg-red-50 px-3 py-2 text-sm font-bold text-red-700">Supprimer cet objectif</button>
                </div>
                <div class="space-y-2">
                    <div class="flex h-32 items-center justify-center overflow-hidden rounded-xl border border-white bg-white">
                        ${rewardImages[reward.id] ? `<img src="${escapeHtml(rewardImages[reward.id])}" alt="Visuel du cadeau ${escapeHtml(reward.title)}" class="h-full w-full object-cover" />` : '<span class="text-5xl" aria-hidden="true">🎁</span>'}
                    </div>
                    <label class="block text-xs font-bold text-gray-600">Visuel à révéler
                        <input data-reward-id="${escapeHtml(reward.id)}" type="file" accept="image/*" onchange="uploadMonthlyRewardImage(this)" class="mt-1 block w-full text-xs file:mr-2 file:rounded-lg file:border-0 file:bg-purple-100 file:px-2 file:py-2 file:font-bold file:text-purple-700" />
                    </label>
                    ${rewardImages[reward.id] ? `<button type="button" data-reward-id="${escapeHtml(reward.id)}" onclick="removeMonthlyRewardImage(this)" class="text-xs font-bold text-red-700 underline">Retirer le visuel</button>` : ''}
                    <p class="text-[11px] text-gray-500">JPEG compressé, conservé dans Firestore.</p>
                </div>
            </article>
        `).join('');
    const eventChallengeRows = LEVEL_KEYS.map(level => {
        const entries = adminEventDraft.levels[level] || [];
        return `
            <section class="rounded-2xl border border-gray-200 p-4">
                <div class="mb-3 flex items-center justify-between">
                    <h3 class="font-black capitalize">${level}</h3>
                    <button type="button" onclick="addAdminEventChallenge('${level}')" class="rounded-lg bg-purple-50 px-3 py-2 text-sm font-bold text-purple-700">+ Ajouter une énigme</button>
                </div>
                ${entries.length ? entries.map((entry, index) => `
                    <div class="mb-2 grid grid-cols-1 gap-2 sm:grid-cols-[1fr_140px_auto]">
                        <select name="atelier_${level}_${index}" class="min-w-0 rounded-lg border border-gray-200 px-3 py-2">
                            ${ATELIERS.map(atelier => `<option value="${atelier.id}" ${entry.atelierId === atelier.id ? 'selected' : ''}>${escapeHtml(atelier.name)}</option>`).join('')}
                        </select>
                        <input name="answer_${level}_${index}" type="number" step="any" value="${escapeHtml(entry.answer)}" required aria-label="Réponse attendue" class="rounded-lg border border-gray-200 px-3 py-2" />
                        <button type="button" onclick="removeAdminEventChallenge('${level}', ${index})" aria-label="Supprimer l'énigme" class="rounded-lg bg-red-50 px-3 py-2 font-bold text-red-700">Supprimer</button>
                    </div>
                `).join('') : '<p class="text-sm text-gray-400">Aucune énigme configurée pour ce niveau.</p>'}
            </section>
        `;
    }).join('');

    return `
        <section class="space-y-6 p-4 pb-10">
            <div class="flex flex-wrap items-center justify-between gap-3">
                <div><h1 class="text-3xl font-black">Administration</h1><p class="text-sm text-gray-500">${escapeHtml(adminUser.email || '')}</p></div>
                <button onclick="adminLogout()" class="rounded-xl border border-gray-200 bg-white px-4 py-2 font-bold text-gray-700">Déconnexion admin</button>
            </div>
            ${notice}
            ${appConfigError ? `<div role="alert" class="rounded-xl border border-amber-200 bg-amber-50 p-4 font-bold text-amber-800">${escapeHtml(appConfigError)}</div>` : ''}
            ${adminSectionNav}

            <details data-admin-category="analytics" ontoggle="setAdminCategoryOpen('analytics', this.open)" ${adminCategoryOpen.analytics ? 'open' : ''} class="admin-category rounded-2xl border border-purple-100 bg-white shadow-sm">
                <summary class="cursor-pointer list-none rounded-2xl px-5 py-4 font-black text-gray-900 marker:hidden">
                    <span class="flex items-center justify-between gap-3"><span>📊 Données et évolution</span><span class="text-sm font-bold text-purple-600">${analyticsData.validations} validation(s) sur la période</span></span>
                </summary>
                <div class="space-y-5 border-t border-gray-100 p-5">
            <div class="grid gap-4 sm:grid-cols-3">
                <article class="rounded-2xl bg-white p-5 shadow-sm"><p class="text-sm font-bold text-gray-500">Profils participants</p><p class="mt-2 text-3xl font-black">${participantCount}</p></article>
                <article class="rounded-2xl bg-white p-5 shadow-sm"><p class="text-sm font-bold text-gray-500">Score moyen</p><p class="mt-2 text-3xl font-black">${averageScore} pts</p></article>
                <article class="rounded-2xl bg-white p-5 shadow-sm"><p class="text-sm font-bold text-gray-500">Défis validés / possibilités</p><p class="mt-2 text-3xl font-black">${completionRate}%</p></article>
            </div>
            <p class="text-xs text-gray-500">Les statistiques comptent les profils enregistrés dans Firestore ; un même joueur peut avoir plusieurs profils sur différents appareils.</p>
            <section class="space-y-4 rounded-xl border border-gray-100 p-4" aria-label="Évolution des scores">
                <div>
                    <h2 class="text-lg font-black">Évolution des validations</h2>
                    <p class="mt-1 text-sm text-gray-500">Choisis un pas de temps et une période pour comparer les points et l'activité de la salle.</p>
                </div>
                <form onsubmit="applyAdminAnalyticsFilter(event)" class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:items-end">
                    <label class="text-sm font-bold text-gray-600">Afficher
                        <select name="period" onchange="changeAdminAnalyticsPeriod(this.value)" class="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2">
                            <option value="day" ${adminAnalyticsPeriod === 'day' ? 'selected' : ''}>Par jour</option>
                            <option value="week" ${adminAnalyticsPeriod === 'week' ? 'selected' : ''}>Par semaine</option>
                            <option value="month" ${adminAnalyticsPeriod === 'month' ? 'selected' : ''}>Par mois</option>
                            <option value="year" ${adminAnalyticsPeriod === 'year' ? 'selected' : ''}>Par année</option>
                        </select>
                    </label>
                    <label class="text-sm font-bold text-gray-600">Du
                        <input name="from" type="date" required value="${escapeHtml(adminAnalyticsFrom)}" class="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2" />
                    </label>
                    <label class="text-sm font-bold text-gray-600">Au
                        <input name="to" type="date" required value="${escapeHtml(adminAnalyticsTo)}" class="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2" />
                    </label>
                    <button type="submit" class="rounded-lg bg-purple-600 px-4 py-2 font-black text-white hover:bg-purple-700">Actualiser</button>
                </form>
                <div class="grid gap-3 sm:grid-cols-3">
                    <p class="rounded-lg bg-gray-50 p-3 text-sm"><span class="block text-xs font-bold uppercase text-gray-500">Points cumulés</span><strong class="mt-1 block text-xl">${analyticsData.points} pts</strong></p>
                    <p class="rounded-lg bg-gray-50 p-3 text-sm"><span class="block text-xs font-bold uppercase text-gray-500">Défis validés</span><strong class="mt-1 block text-xl">${analyticsData.validations}</strong></p>
                    <p class="rounded-lg bg-gray-50 p-3 text-sm"><span class="block text-xs font-bold uppercase text-gray-500">Profils actifs</span><strong class="mt-1 block text-xl">${analyticsData.activePlayers}</strong></p>
                </div>
                <p class="text-xs text-gray-500">Résultats ${analyticsPeriodLabels[adminAnalyticsPeriod]}, du ${analyticsFromDate.toLocaleDateString('fr-FR')} au ${analyticsToDate.toLocaleDateString('fr-FR')}. Les périodes sans validation restent visibles à zéro.</p>
                <div class="overflow-x-auto rounded-lg border border-gray-100">
                    <table class="w-full min-w-[36rem] text-sm">
                        <thead class="bg-gray-50 text-xs uppercase text-gray-500"><tr><th scope="col" class="px-3 py-3 text-left">Période</th><th scope="col" class="px-3 py-3 text-right">Points</th><th scope="col" class="px-3 py-3 text-right">Défis</th><th scope="col" class="px-3 py-3 text-right">Profils actifs</th><th scope="col" class="px-3 py-3">Activité</th></tr></thead>
                        <tbody>${analyticsRows || '<tr><td colspan="5" class="px-3 py-8 text-center text-gray-400">Aucune validation enregistrée sur cette période.</td></tr>'}</tbody>
                    </table>
                </div>
                <p class="rounded-lg bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">À savoir : les dates correspondent aux validations encore présentes dans les profils. Si un défi est décoché, sa date disparaît ; ces données ne constituent pas un journal historique complet.</p>
            </section>
            <section class="space-y-3 rounded-xl border border-gray-100 p-4" aria-label="Observations de la salle">
                <div>
                    <h2 class="text-lg font-black">Observations de la salle</h2>
                    <p class="mt-1 text-sm text-gray-500">Note les changements d'application, séances ou observations utiles pour mettre les évolutions en contexte.</p>
                </div>
                <form onsubmit="saveAdminObservation(event)" class="grid gap-3 sm:grid-cols-[180px_minmax(0,1fr)_auto] sm:items-end">
                    <label class="text-sm font-bold text-gray-600">Date
                        <input name="date" type="date" required value="${formatLocalDateInput(new Date())}" class="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2" />
                    </label>
                    <label class="text-sm font-bold text-gray-600">Évolution, séance ou changement effectué
                        <textarea name="text" maxlength="500" rows="2" required placeholder="Ex. nouvelle version de l'application, changement des ateliers, observation après la séance…" class="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2"></textarea>
                    </label>
                    <button type="submit" class="rounded-lg bg-amber-500 px-4 py-2 font-black text-white hover:bg-amber-600">Ajouter une note</button>
                </form>
                ${adminObservationsError ? `<p role="alert" class="text-sm font-bold text-red-700">${escapeHtml(adminObservationsError)}</p>` : ''}
                <div class="max-h-96 space-y-2 overflow-y-auto">
                    ${analyticsObservationRows || '<p class="rounded-lg bg-gray-50 p-4 text-sm text-gray-500">Aucune observation enregistrée.</p>'}
                </div>
                ${adminObservations.length > 30 ? `<p class="text-xs text-gray-500">Les 30 observations les plus récentes sont affichées (${adminObservations.length} au total).</p>` : ''}
            </section>
                </div>
            </details>
            <details data-admin-category="rewardStats" ontoggle="setAdminCategoryOpen('rewardStats', this.open)" ${adminCategoryOpen.rewardStats ? 'open' : ''} class="admin-category rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                <summary class="cursor-pointer list-none font-black text-gray-900 marker:hidden">🎁 Historique des cadeaux</summary>
                <div class="mt-4 space-y-4">
            <section class="rounded-2xl bg-white p-5 shadow-sm" aria-label="Statistiques des cadeaux">
                <div class="mb-2">
                    <h2 class="text-xl font-black">Historique des cadeaux</h2>
                    <p class="text-sm text-gray-500">Les statistiques comptent le nombre total de cadeaux débloqués et récupérés. Les cadeaux restent réclamables après le changement de mois.</p>
                </div>
                <div class="max-h-72 overflow-y-auto">
                    ${monthlyRewardStats || '<p class="py-4 text-sm text-gray-400">Aucun palier cadeau configuré.</p>'}
                </div>
            </section>
                </div>
            </details>

            <details data-admin-category="settings" ontoggle="setAdminCategoryOpen('settings', this.open)" ${adminCategoryOpen.settings ? 'open' : ''} class="admin-category rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                <summary class="cursor-pointer list-none font-black text-gray-900 marker:hidden">⚙️ Mode et apparence</summary>
            <form onsubmit="saveAdminSettings(event)" class="mt-4 space-y-4 rounded-2xl bg-white p-5 shadow-sm">
                <div class="grid gap-4 sm:grid-cols-2">
                    <label class="text-sm font-bold text-gray-600">Mode de l'application
                        <select name="mode" class="mt-1 w-full rounded-xl border border-gray-200 px-3 py-3">${modeOptions}</select>
                    </label>
                    <label class="text-sm font-bold text-gray-600">Skin visuel
                        <select name="skin" class="mt-1 w-full rounded-xl border border-gray-200 px-3 py-3">${skinOptions}</select>
                    </label>
                </div>
                <label class="flex items-center gap-3 font-bold"><input name="challengeEnabled" type="checkbox" ${appSettings.challengeEnabled ? 'checked' : ''} class="h-5 w-5 accent-purple-600" /> Activer le défi saisonnier</label>
                <button class="rounded-xl bg-purple-600 px-5 py-3 font-black text-white">Publier les paramètres</button>
            </form>
            </details>

            <details data-admin-category="rewards" ontoggle="setAdminCategoryOpen('rewards', this.open)" ${adminCategoryOpen.rewards ? 'open' : ''} class="admin-category rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                <summary class="cursor-pointer list-none font-black text-gray-900 marker:hidden">🎁 Progression et cadeaux mensuels</summary>
                <div class="mt-4 space-y-4">
            <section class="space-y-4 rounded-2xl bg-white p-5 shadow-sm">
                <div>
                    <h2 class="text-xl font-black">Progression et cadeaux mensuels</h2>
                    <p class="text-sm text-gray-500">Chaque joueur repart à zéro au début du mois. Un cadeau gagné peut être ouvert dans l'application, puis présenté à l'accueil.</p>
                </div>
                <form data-monthly-rewards-form onsubmit="saveAdminMonthlyRewards(event)" class="space-y-4">
                    <label class="flex items-center gap-3 font-bold text-gray-700">
                        <input name="monthlyRewardsEnabled" type="checkbox" ${appSettings.monthlyRewardsEnabled ? 'checked' : ''} class="h-5 w-5 accent-purple-600" />
                        Afficher la progression et les cadeaux aux joueurs
                    </label>
                    <div class="space-y-3">
                        ${rewardEditorRows || '<p class="rounded-xl bg-gray-50 p-4 text-sm text-gray-500">Aucun palier cadeau. Ajoute un objectif pour commencer.</p>'}
                    </div>
                    <div class="flex flex-wrap gap-3">
                        <button type="button" onclick="addAdminMonthlyReward()" class="rounded-xl border border-purple-200 bg-purple-50 px-4 py-3 font-bold text-purple-700">+ Ajouter un palier cadeau (${adminRewardDraft.length}/20)</button>
                        <button type="submit" class="rounded-xl bg-purple-600 px-5 py-3 font-black text-white">Enregistrer la progression</button>
                    </div>
                </form>
            </section>
                </div>
            </details>

            <details data-admin-category="players" ontoggle="setAdminCategoryOpen('players', this.open)" ${adminCategoryOpen.players ? 'open' : ''} class="admin-category rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                <summary class="cursor-pointer list-none font-black text-gray-900 marker:hidden">👥 Gestion des joueurs · ${participantCount} profil(s)</summary>
            <section class="mt-4 rounded-2xl bg-white p-5 shadow-sm">
                <div class="mb-3">
                    <h2 class="text-xl font-black">Gestion des joueurs</h2>
                    <p class="text-sm text-gray-500">Le nettoyage automatique conserve les profils présents dans un classement ou âgés de moins de 31 jours. L'administrateur peut toutefois forcer leur suppression définitive, y compris en cas de triche.</p>
                </div>
                <div id="admin-player-list" class="max-h-[32rem] overflow-y-auto">
                    ${playerRows || '<p class="py-4 text-sm text-gray-400">Aucun profil joueur enregistré.</p>'}
                </div>
            </section>
            </details>

            <div class="grid gap-4">
                <details data-admin-category="workshops" ontoggle="setAdminCategoryOpen('workshops', this.open)" ${adminCategoryOpen.workshops ? 'open' : ''} class="admin-category rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                    <summary class="cursor-pointer list-none font-black text-gray-900 marker:hidden">🧗 Ateliers et défis · ${ATELIERS.length} atelier(s)</summary>
                <div class="mt-4 space-y-4">
                    <div class="flex flex-wrap items-start justify-between gap-3">
                        <div><h2 class="text-xl font-black">Personnaliser un atelier</h2><p class="text-sm text-gray-500">Les identifiants restent fixes pour conserver les validations. Modifier les points recalcule aussi les scores déjà enregistrés. Supprimer un défi retire ses validations des scores.</p></div>
                        <button type="button" onclick="addAdminWorkshop()" class="shrink-0 rounded-xl bg-purple-50 px-4 py-2 font-bold text-purple-700">+ Ajouter un atelier</button>
                    </div>
                    <label class="block text-sm font-bold text-gray-600">Atelier
                        <select onchange="selectAdminWorkshop(this.value)" class="mt-1 w-full rounded-xl border border-gray-200 px-3 py-3">${workshopOptions}</select>
                    </label>
                    <div class="overflow-hidden rounded-xl border border-gray-200">
                        <div class="relative h-36 bg-gray-100">${getAtelierPreview(selectedWorkshop)}</div>
                        <div class="space-y-3 p-3">
                            <label class="block text-sm font-bold text-gray-700">Image miniature
                                <input type="file" accept="image/*" onchange="uploadWorkshopImage(this)" class="mt-2 block w-full text-sm font-medium text-gray-600 file:mr-3 file:rounded-lg file:border-0 file:bg-purple-50 file:px-3 file:py-2 file:font-bold file:text-purple-700" />
                            </label>
                            <p class="text-xs text-gray-500">L'image est redimensionnée et compressée avant son enregistrement. Fichier d'origine : 20 Mo maximum.</p>
                            ${workshopImages[selectedWorkshop.id] ? '<button type="button" onclick="removeWorkshopImage()" class="rounded-lg bg-red-50 px-3 py-2 text-sm font-bold text-red-700">Supprimer la miniature personnalisée</button>' : ''}
                        </div>
                    </div>
                    <form data-admin-workshop-form onsubmit="saveAdminWorkshop(event)" class="space-y-3">
                        <input type="hidden" name="workshopId" value="${selectedWorkshop.id}" />
                        <label class="block text-sm font-bold text-gray-600">Nom
                            <input name="workshopName" maxlength="80" required value="${escapeHtml(selectedWorkshop.name)}" class="mt-1 w-full rounded-xl border border-gray-200 px-3 py-3" />
                        </label>
                        ${selectedWorkshop.defis.map(defi => `
                            <div data-admin-defi="${defi.id}" class="space-y-3 rounded-xl bg-gray-50 p-3">
                                <div class="flex items-start gap-2">
                                    <label class="min-w-0 flex-1 text-xs font-bold text-gray-500">Texte du défi
                                        <input name="text_${defi.id}" maxlength="160" required value="${escapeHtml(defi.text)}" class="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm" />
                                    </label>
                                    <button type="button" onclick="removeAdminWorkshopChallenge('${defi.id}')" aria-label="Supprimer le défi" class="mt-5 rounded-lg bg-red-50 px-3 py-2 text-sm font-bold text-red-700">Supprimer</button>
                                </div>
                                <div class="grid gap-3 sm:grid-cols-2">
                                    <fieldset class="text-xs font-bold text-gray-500">
                                        <legend>Couleur pastel</legend>
                                        <div class="mt-2 flex flex-wrap gap-3">
                                            ${Object.entries(CHALLENGE_COLORS).map(([colorKey, color]) => `
                                                <label class="challenge-color-option cursor-pointer" title="${color.label}">
                                                    <input class="sr-only" type="radio" name="color_${defi.id}" value="${colorKey}" aria-label="${color.label}" ${defi.color === colorKey ? 'checked' : ''} />
                                                    <span class="block h-7 w-7 rounded-full ${color.swatch} transition-transform"></span>
                                                </label>
                                            `).join('')}
                                        </div>
                                    </fieldset>
                                    <label class="text-xs font-bold text-gray-500">Récompense
                                        <select name="rewardType_${defi.id}" onchange="toggleAdminRewardFields('${defi.id}', this.value)" class="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm">
                                            <option value="points" ${defi.rewardType !== 'gift' ? 'selected' : ''}>Points</option>
                                            <option value="gift" ${defi.rewardType === 'gift' ? 'selected' : ''}>Cadeau (sans points)</option>
                                        </select>
                                    </label>
                                </div>
                                <label data-reward-field="points" class="${defi.rewardType === 'gift' ? 'hidden' : 'block'} text-xs font-bold text-gray-500">Points attribués
                                    <input name="points_${defi.id}" type="number" min="1" max="100" step="1" ${defi.rewardType === 'gift' ? 'disabled' : 'required'} value="${defi.points || 5}" class="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm" />
                                </label>
                                <label data-reward-field="gift" class="${defi.rewardType === 'gift' ? 'block' : 'hidden'} text-xs font-bold text-gray-500">Texte / emoji du cadeau
                                    <input name="rewardText_${defi.id}" maxlength="80" ${defi.rewardType === 'gift' ? 'required' : 'disabled'} value="${escapeHtml(defi.rewardText || '')}" placeholder="Ex. 🎁 Cadeau surprise" class="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm" />
                                </label>
                            </div>
                        `).join('')}
                        <button type="button" onclick="addAdminWorkshopChallenge()" class="rounded-xl border border-purple-200 bg-purple-50 px-4 py-3 font-bold text-purple-700">+ Ajouter un défi (${selectedWorkshop.defis.length}/10)</button>
                        <button class="rounded-xl bg-purple-600 px-5 py-3 font-black text-white">Enregistrer l'atelier</button>
                    </form>
                    <button type="button" onclick="deleteAdminWorkshop()" ${ATELIERS.length <= 1 ? 'disabled' : ''} class="rounded-xl border border-red-200 bg-white px-4 py-3 font-bold text-red-700 disabled:cursor-not-allowed disabled:opacity-40">Supprimer cet atelier</button>
                </div>
                </details>

                <details data-admin-category="events" ontoggle="setAdminCategoryOpen('events', this.open)" ${adminCategoryOpen.events ? 'open' : ''} class="admin-category rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                    <summary class="cursor-pointer list-none font-black text-gray-900 marker:hidden">🎃 Défis saisonniers</summary>
                <form onsubmit="saveAdminEvent(event)" class="mt-4 space-y-4">
                    <p class="text-sm text-gray-500">Configure les énigmes et leurs réponses attendues pour Noël, Pâques et Halloween.</p>
                    <label class="block text-sm font-bold text-gray-600">Événement
                        <select onchange="selectAdminSeason(this.value)" class="mt-1 w-full rounded-xl border border-gray-200 px-3 py-3">${eventOptions}</select>
                    </label>
                    <label class="block text-sm font-bold text-gray-600">Titre
                        <input name="eventTitle" maxlength="100" required value="${escapeHtml(adminEventDraft.title)}" class="mt-1 w-full rounded-xl border border-gray-200 px-3 py-3" />
                    </label>
                    <label class="block text-sm font-bold text-gray-600">Consigne
                        <textarea name="eventDescription" maxlength="300" rows="2" class="mt-1 w-full rounded-xl border border-gray-200 px-3 py-3">${escapeHtml(adminEventDraft.description)}</textarea>
                    </label>
                    ${eventChallengeRows}
                    <button class="rounded-xl bg-purple-600 px-5 py-3 font-black text-white">Enregistrer le défi ${EVENT_INFO[adminSelectedSeason].label}</button>
                </form>
                </details>
            </div>

            <details data-admin-category="challengeStats" ontoggle="setAdminCategoryOpen('challengeStats', this.open)" ${adminCategoryOpen.challengeStats ? 'open' : ''} class="admin-category rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                <summary class="cursor-pointer list-none font-black text-gray-900 marker:hidden">📈 Réussite des défis de la carte</summary>
            <section class="mt-4 rounded-2xl bg-white p-5 shadow-sm">
                <p class="mb-3 text-sm text-gray-500">Part des profils participants ayant validé chaque défi au moins une fois.</p>
                <div class="max-h-[32rem] overflow-y-auto">${challengeStats || '<p class="py-4 text-gray-400">Aucun défi configuré.</p>'}</div>
            </section>
            </details>
        </section>
    `;
}
