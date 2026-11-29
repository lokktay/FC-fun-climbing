'use strict';
// Cadeaux mensuels : ouverture, sessions de remise et validation.

window.openMonthlyReward = async function(rewardId, monthKey = getCurrentRewardMonthKey()) {
    const reward = appSettings.monthlyRewards.find(item => item.id === rewardId);
    const claimKey = reward && getMonthlyRewardClaimKey(reward.id, monthKey);
    const isEarned = reward && getEarnedMonthlyRewardEntries(completedDefis, [reward])
        .some(entry => entry.claimKey === claimKey);
    if (!reward || !appSettings.monthlyRewardsEnabled || !isEarned || openedMonthlyRewards.includes(claimKey)
        || openingMonthlyRewards.has(claimKey)) return;
    if (!hasRewardAccess()) {
        rewardError = "Le délai d'accès aux cadeaux est terminé (31 jours après la création du profil).";
        render();
        return;
    }
    openingMonthlyRewards.add(claimKey);
    rewardError = '';
    try {
        await runTransaction(db, async transaction => {
            const profileRef = doc(db, "users", userId);
            const profileSnapshot = await transaction.get(profileRef);
            const profile = profileSnapshot.exists() ? profileSnapshot.data() : {};
            const createdAt = Number(profile.createdAt) > 0
                ? Number(profile.createdAt)
                : profileCreatedAt;
            if (!hasRewardAccess(createdAt)) {
                throw new Error("Le délai d'accès aux cadeaux est terminé (31 jours après la création du profil).");
            }
            if (Array.isArray(profile.openedRewards) && profile.openedRewards.includes(claimKey)) {
                throw new Error("Ce cadeau a déjà été ouvert sur un autre appareil.");
            }
            transaction.set(profileRef, {
                pseudo,
                completedDefis,
                createdAt,
                openedRewards: arrayUnion(claimKey),
                lastUpdated: Date.now()
            }, { merge: true });
        });
        openedMonthlyRewards = [...new Set([...openedMonthlyRewards, claimKey])];
        localStorage.setItem(openedMonthlyRewardsStorageKey, JSON.stringify(openedMonthlyRewards));
        selectedRewardId = reward.id;
    } catch (error) {
        console.error("Ouverture du cadeau impossible :", error);
        if (error.message === "Ce cadeau a déjà été ouvert sur un autre appareil.") {
            openedMonthlyRewards = [...new Set([...openedMonthlyRewards, claimKey])];
            localStorage.setItem(openedMonthlyRewardsStorageKey, JSON.stringify(openedMonthlyRewards));
            rewardError = error.message;
        } else if (error.message === "Le délai d'accès aux cadeaux est terminé (31 jours après la création du profil).") {
            rewardError = error.message;
        } else {
            rewardError = "Le cadeau n'a pas pu être ouvert. Vérifie ta connexion et réessaie.";
        }
    } finally {
        openingMonthlyRewards.delete(claimKey);
    }
    render();
};

window.closeMonthlyReward = function() {
    selectedRewardId = null;
    render();
};

window.startNextRewardReceptionSession = async function() {
    if (!adminAuthorized || advancingRewardReceptionSession) return;
    const activeEntries = getActiveRewardReceptionEntries();
    if (!window.confirm(`Archiver la séance ${rewardReceptionState.currentSessionId} (${activeEntries.length} cadeau(x) restant(s)) et démarrer la suivante ?`)) return;
    advancingRewardReceptionSession = true;
    const dayKey = getCurrentRewardDayKey();
    const now = Date.now();
    try {
        await runTransaction(db, async transaction => {
            const dayRef = doc(db, "rewardReceptionDays", dayKey);
            const daySnapshot = await transaction.get(dayRef);
            const currentSessionId = daySnapshot.exists()
                ? Math.max(1, Number(daySnapshot.data().currentSessionId) || 1)
                : 1;
            const sessionRef = doc(db, "rewardReceptionDays", dayKey, "sessions", String(currentSessionId));
            transaction.set(sessionRef, {
                sessionId: currentSessionId,
                endedAt: now,
                entries: activeEntries,
                claimIds: activeEntries.map(entry => entry.claimId)
            });
            transaction.set(dayRef, {
                currentSessionId: currentSessionId + 1,
                updatedAt: now
            }, { merge: true });
        });
        adminMessage = `Séance ${rewardReceptionState.currentSessionId} archivée. La séance suivante est prête pour les nouveaux retraits.`;
        adminError = '';
    } catch (error) {
        console.error("Archivage de la séance de retrait impossible :", error);
        adminError = "Impossible d'archiver la séance et d'en créer une nouvelle. Vérifie les règles Firestore admin.";
        adminMessage = '';
    } finally {
        advancingRewardReceptionSession = false;
    }
    render();
};

window.markMonthlyRewardRedeemed = async function(button) {
    if (!adminAuthorized) return;
    const row = button.closest('[data-player-row]');
    const playerId = row && row.dataset.playerId;
    const rewardId = button.dataset.rewardId;
    const monthKey = button.dataset.monthKey;
    const player = allUsersData.find(item => item.id === playerId);
    const reward = appSettings.monthlyRewards.find(item => item.id === rewardId);
    const claimKey = reward && getMonthlyRewardClaimKey(reward.id, monthKey);
    if (!player || !reward || !claimKey
        || !getEarnedMonthlyRewardEntries(player.completedDefis || {}, [reward]).some(entry => entry.claimKey === claimKey)
        || (Array.isArray(player.redeemedRewards) && player.redeemedRewards.includes(claimKey))
        || claimingMonthlyRewards.has(claimKey)) return;

    claimingMonthlyRewards.add(claimKey);
    try {
        await updateDoc(doc(db, "users", playerId), {
            redeemedRewards: arrayUnion(claimKey),
            lastUpdated: Date.now()
        });
        const redeemedRewards = Array.isArray(player.redeemedRewards) ? player.redeemedRewards : [];
        player.redeemedRewards = [...new Set([...redeemedRewards, claimKey])];
        adminMessage = `Le cadeau « ${reward.title} » de ${player.pseudo || 'ce joueur'} a été marqué comme récupéré.`;
        adminError = '';
    } catch (error) {
        console.error("Validation du retrait de cadeau impossible :", error);
        adminError = "Le cadeau n'a pas pu être marqué comme récupéré. Vérifie les règles Firestore admin.";
        adminMessage = '';
    } finally {
        claimingMonthlyRewards.delete(claimKey);
    }
    render();
};
