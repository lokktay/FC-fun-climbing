'use strict';
// Actions du joueur appelées depuis le HTML (pseudo, défis, onglets, énigmes).

// --- ACTIONS EXPORTÉES DANS WINDOW POUR HTML ---
window.handlePseudoSubmit = function(e) {
    e.preventDefault();
    const input = document.getElementById('pseudoInput');
    if (input.value.trim()) {
        pseudo = input.value.trim();
        localStorage.setItem('climbup_pseudo', pseudo);
        hasPseudo = true;
        
        savePlayerProfile({
            pseudo: pseudo,
            completedDefis: completedDefis
        })
            .then(() => updateAllTimeLeaderboard([
                ...allUsersData.filter(user => user.id !== userId),
                { id: userId, pseudo, completedDefis }
            ]))
            .catch(error => console.error("Enregistrement du profil Firebase impossible :", error));

        render();
    }
};

window.toggleDefi = function(defiId) {
    if (completedDefis[defiId]) {
        delete completedDefis[defiId];
    } else {
        completedDefis[defiId] = Date.now(); 
    }
    
    localStorage.setItem('climbup_defis', JSON.stringify(completedDefis));
    render();
    
    savePlayerProfile({
        pseudo: pseudo,
        completedDefis: completedDefis
    })
        .then(() => updateAllTimeLeaderboard([
            ...allUsersData.filter(user => user.id !== userId),
            { id: userId, pseudo, completedDefis }
        ]))
        .catch(error => console.error("Enregistrement du score Firebase impossible :", error));
};

window.openModal = id => { selectedAtelierId = id; render(); };
window.closeModal = () => { selectedAtelierId = null; render(); };
window.changeTab = tab => { 
    if (tab === 'defi_mois' && (!appSettings.challengeEnabled || appSettings.mode === 'classic')) return;
    if (tab === 'recompenses' && (!appSettings.monthlyRewardsEnabled || !appSettings.monthlyRewards.length)) return;
    currentTab = tab; 
    render(); 
};
window.changeAdminTab = tab => {
    if (!['gestion', 'retraits'].includes(tab)) return;
    adminTab = tab;
    syncRewardReceptionListeners();
    syncAdminObservationsListener();
    render();
};
window.setAdminCategoryOpen = (category, isOpen) => {
    if (['analytics', 'settings', 'rewardStats', 'rewards', 'players', 'workshops', 'events', 'challengeStats'].includes(category)) {
        adminCategoryOpen[category] = isOpen;
    }
};
window.changeAdminAnalyticsPeriod = period => {
    if (!['day', 'week', 'month', 'year'].includes(period)) return;
    adminAnalyticsPeriod = period;
    const range = getDefaultAnalyticsRange(period);
    adminAnalyticsFrom = range.from;
    adminAnalyticsTo = range.to;
    render();
};
window.applyAdminAnalyticsFilter = function(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const period = String(formData.get('period'));
    const from = String(formData.get('from'));
    const to = String(formData.get('to'));
    const startDate = parseLocalDateInput(from);
    const endDate = parseLocalDateInput(to);
    if (!['day', 'week', 'month', 'year'].includes(period) || !startDate || !endDate || startDate > endDate) {
        adminError = "Choisis une période et deux dates valides, avec une date de début antérieure à la date de fin.";
        render();
        return;
    }
    if (countAnalyticsBuckets(startDate, endDate, period) > 366) {
        adminError = "La période sélectionnée dépasse 366 unités d'affichage. Réduis la plage de dates pour garder un tableau lisible.";
        render();
        return;
    }
    adminAnalyticsPeriod = period;
    adminAnalyticsFrom = from;
    adminAnalyticsTo = to;
    adminError = '';
    render();
};
window.saveAdminObservation = async function(event) {
    event.preventDefault();
    if (!adminAuthorized || !adminUser) return;
    const formData = new FormData(event.currentTarget);
    const date = parseLocalDateInput(String(formData.get('date')));
    const text = String(formData.get('text') || '').trim();
    if (!date || !text || text.length > 500) {
        adminError = "Ajoute une date valide et une observation de 1 à 500 caractères.";
        render();
        return;
    }
    const occurredAt = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12).getTime();
    const observationId = `${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    try {
        await setDoc(doc(db, "adminObservations", observationId), {
            occurredAt,
            text,
            createdAt: Date.now()
        });
        adminError = '';
        adminMessage = "L'observation a été enregistrée.";
    } catch (error) {
        console.error("Enregistrement de l'observation de salle impossible :", error);
        adminError = "L'observation n'a pas pu être enregistrée. Vérifie ta connexion et les règles Firestore admin.";
        adminMessage = '';
    }
    render();
};
window.deleteAdminObservation = async function(button) {
    if (!adminAuthorized) return;
    const observationId = button.dataset.observationId;
    if (!observationId || !window.confirm("Supprimer cette observation de salle ?")) return;
    try {
        await deleteDoc(doc(db, "adminObservations", observationId));
        adminError = '';
        adminMessage = "L'observation a été supprimée.";
    } catch (error) {
        console.error("Suppression de l'observation de salle impossible :", error);
        adminError = "L'observation n'a pas pu être supprimée. Vérifie les règles Firestore admin.";
        adminMessage = '';
    }
    render();
};
window.changeLeaderboardTab = tab => {
    if (!['jour', 'semaine', 'mois', 'allTime'].includes(tab)) return;
    leaderboardTab = tab;
    render();
};

window.selectHalloweenLevel = lvl => {
    const event = getCurrentEvent();
    if (!LEVEL_KEYS.includes(lvl) || !event || !event.levels[lvl].length) return;
    halloweenLevel = lvl;
    const savedProgress = halloweenProgressByLevel[lvl];
    halloweenInputs = savedProgress ? savedProgress.inputs : {};
    halloweenStatus = savedProgress ? savedProgress.status : {};
    halloweenSubmitted = savedProgress ? savedProgress.submitted : false;
    saveHalloweenProgress();
    render();
};
window.changeHalloweenLevel = function() {
    saveHalloweenProgress();
    halloweenLevel = null;
    halloweenInputs = {};
    halloweenStatus = {};
    halloweenSubmitted = false;
    saveHalloweenProgress();
    render();
};

window.handleHalloweenInput = (atelierId, val) => {
    halloweenInputs[atelierId] = val;
    if (halloweenStatus[atelierId]) delete halloweenStatus[atelierId];
    saveHalloweenProgress();
    const btn = document.getElementById('verifyBtn');
    if (btn) {
        if (areAllFilled()) {
            btn.disabled = false;
            btn.className = getEventUi().verifyOn;
        } else {
            btn.disabled = true;
            btn.className = getEventUi().verifyOff;
        }
    }
};

function getActiveAteliersForLevel() {
    const activeEntries = getCurrentEventEntries();
    return ATELIERS.filter(atelier => activeEntries.some(entry => entry.atelierId === atelier.id));
}

function areAllFilled() {
    const currentAteliers = getActiveAteliersForLevel();
    if (currentAteliers.length === 0) return false;
    return currentAteliers.every(a => {
        const val = halloweenInputs[a.id];
        return val !== undefined && val !== '' && val !== null && String(val).trim() !== '';
    });
}

window.verifyHalloweenAnswers = function() {
    const entries = getCurrentEventEntries();
    halloweenStatus = {};

    entries.forEach(entry => {
        if (Number(halloweenInputs[entry.atelierId]) === entry.answer) {
            halloweenStatus[entry.atelierId] = 'correct';
        } else {
            halloweenStatus[entry.atelierId] = 'error';
        }
    });
    halloweenSubmitted = true;
    saveHalloweenProgress();
    render();
};

function isCurrentEventCompleted() {
    const entries = getCurrentEventEntries();
    if (!halloweenLevel || !halloweenSubmitted || entries.length === 0) return false;
    return entries.every(entry => Number(halloweenInputs[entry.atelierId]) === entry.answer);
}
