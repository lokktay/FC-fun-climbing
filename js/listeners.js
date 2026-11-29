'use strict';
// Écoutes Firestore temps réel (remise des cadeaux, observations admin).

function getActiveRewardReceptionEntries() {
    const archivedClaimIds = new Set(rewardReceptionSessions.flatMap(session =>
        Array.isArray(session.claimIds) ? session.claimIds : []
    ));
    return allUsersData.flatMap(user => getEarnedMonthlyRewardEntries(user.completedDefis || {})
        .filter(entry =>
            !archivedClaimIds.has(`${user.id}:${entry.claimKey}`)
        )
        .map(entry => ({
            playerId: user.id,
            pseudo: user.pseudo || 'Anonyme',
            rewardId: entry.reward.id,
            rewardTitle: entry.reward.title,
            points: entry.reward.points,
            monthKey: entry.monthKey,
            rewardClaimKey: entry.claimKey,
            claimId: `${user.id}:${entry.claimKey}`,
            lastUpdated: Number(user.lastUpdated) || 0
        }))
    ).sort((first, second) =>
        second.lastUpdated - first.lastUpdated
        || second.monthKey.localeCompare(first.monthKey)
        || first.pseudo.localeCompare(second.pseudo, 'fr')
    );
}

function stopRewardReceptionListeners() {
    if (rewardReceptionDayUnsubscribe) rewardReceptionDayUnsubscribe();
    if (rewardReceptionSessionsUnsubscribe) rewardReceptionSessionsUnsubscribe();
    rewardReceptionDayUnsubscribe = null;
    rewardReceptionSessionsUnsubscribe = null;
    rewardReceptionDayKey = '';
    rewardReceptionState = { currentSessionId: 1 };
    rewardReceptionSessions = [];
}

function syncRewardReceptionListeners() {
    if (!adminAuthorized || currentTab !== 'admin' || adminTab !== 'retraits') {
        stopRewardReceptionListeners();
        return;
    }
    const dayKey = getCurrentRewardDayKey();
    if (dayKey === rewardReceptionDayKey && rewardReceptionDayUnsubscribe) return;
    stopRewardReceptionListeners();
    rewardReceptionDayKey = dayKey;
    rewardReceptionError = '';
    const dayRef = doc(db, "rewardReceptionDays", dayKey);
    rewardReceptionDayUnsubscribe = onSnapshot(dayRef, snapshot => {
        rewardReceptionState = snapshot.exists()
            ? { currentSessionId: Math.max(1, Number(snapshot.data().currentSessionId) || 1) }
            : { currentSessionId: 1 };
        if (currentTab === 'admin' && adminTab === 'retraits') render();
    }, error => {
        console.error("Lecture des séances de retrait impossible :", error);
        rewardReceptionError = "Les séances de retrait ne sont pas accessibles. Vérifie les règles Firestore.";
        if (currentTab === 'admin' && adminTab === 'retraits') render();
    });
    rewardReceptionSessionsUnsubscribe = onSnapshot(
        collection(db, "rewardReceptionDays", dayKey, "sessions"),
        snapshot => {
            rewardReceptionSessions = snapshot.docs
                .map(sessionDoc => ({ id: sessionDoc.id, ...sessionDoc.data() }))
                .sort((first, second) => Number(first.sessionId) - Number(second.sessionId));
            if (currentTab === 'admin' && adminTab === 'retraits') render();
        },
        error => {
            console.error("Lecture de l'historique des séances impossible :", error);
            rewardReceptionError = "L'historique des séances n'est pas accessible. Vérifie les règles Firestore.";
            if (currentTab === 'admin' && adminTab === 'retraits') render();
        }
    );
}

function syncAdminObservationsListener() {
    if (!adminAuthorized || currentTab !== 'admin' || adminTab !== 'gestion') {
        if (adminObservationsUnsubscribe) adminObservationsUnsubscribe();
        adminObservationsUnsubscribe = null;
        return;
    }
    if (!adminObservationsUnsubscribe) {
        adminObservationsError = '';
        adminObservationsUnsubscribe = onSnapshot(collection(db, "adminObservations"), snapshot => {
            adminObservations = snapshot.docs
                .map(observationDoc => ({ id: observationDoc.id, ...observationDoc.data() }))
                .filter(observation => Number.isFinite(Number(observation.occurredAt))
                    && typeof observation.text === 'string')
                .sort((first, second) => Number(second.occurredAt) - Number(first.occurredAt));
            if (currentTab === 'admin' && adminTab === 'gestion') render();
        }, error => {
            console.error("Lecture des observations de salle impossible :", error);
            adminObservationsError = "Les observations de salle ne sont pas accessibles. Vérifie les règles Firestore admin.";
            if (currentTab === 'admin' && adminTab === 'gestion') render();
        });
    }
}
