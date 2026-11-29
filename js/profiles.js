'use strict';
// Profils joueurs : enregistrement, suppression et nettoyage des profils expirés.

function getProfileCreatedAtTimestamp(profile) {
    const storedCreatedAt = Number(profile.createdAt);
    if (Number.isFinite(storedCreatedAt) && storedCreatedAt > 0) return storedCreatedAt;
    const scoreTimestamps = Object.values(profile.completedDefis || {})
        .map(Number)
        .filter(timestamp => Number.isFinite(timestamp) && timestamp > 0);
    if (scoreTimestamps.length) return Math.min(...scoreTimestamps);
    const lastUpdated = Number(profile.lastUpdated);
    return Number.isFinite(lastUpdated) && lastUpdated > 0 ? lastUpdated : Date.now();
}

function getUserRetentionReason(profile, playerId, leaderboardEntries = allTimeLeaderboard) {
    const scores = calculateUserScores(profile.completedDefis || {});
    if (scores.daily > 0) return "score présent dans le classement du jour";
    if (scores.weekly > 0) return "score présent dans le classement de la semaine";
    if (scores.monthly > 0) return "score présent dans le classement du mois";
    if (leaderboardEntries.some(entry => entry.userId === playerId)) {
        return "record présent dans le top 5 permanent";
    }
    const createdAt = getProfileCreatedAtTimestamp(profile);
    const rewardAccessEndsAt = createdAt + PROFILE_REWARD_ACCESS_MS;
    if (Date.now() < rewardAccessEndsAt) {
        return `accès aux cadeaux jusqu'au ${new Date(rewardAccessEndsAt).toLocaleDateString('fr-FR')}`;
    }
    return '';
}

function hasRewardAccess(createdAt = profileCreatedAt) {
    return Date.now() < Number(createdAt) + PROFILE_REWARD_ACCESS_MS;
}

async function savePlayerProfile(profileData) {
    const profileRef = doc(db, "users", userId);
    return runTransaction(db, async transaction => {
        const profileSnapshot = await transaction.get(profileRef);
        const existingProfile = profileSnapshot.exists() ? profileSnapshot.data() : {};
        const createdAt = Number(existingProfile.createdAt) > 0
            ? Number(existingProfile.createdAt)
            : profileCreatedAt;
        transaction.set(profileRef, {
            ...profileData,
            createdAt,
            lastUpdated: Date.now()
        }, { merge: true });
        return createdAt;
    });
}

async function deleteExpiredUserProfile(playerId) {
    if (!adminAuthorized || !playerId) throw new Error("Accès administrateur requis.");
    const profileRef = doc(db, "users", playerId);
    const leaderboardRef = doc(db, "leaderboards", "allTime");
    return runTransaction(db, async transaction => {
        const profileSnapshot = await transaction.get(profileRef);
        const leaderboardSnapshot = await transaction.get(leaderboardRef);
        if (!profileSnapshot.exists()) return { deleted: false, retentionReason: '' };
        const profile = profileSnapshot.data();
        const createdAt = getProfileCreatedAtTimestamp(profile);
        const profileWithCreatedAt = { ...profile, createdAt };
        const leaderboardEntries = normalizeAllTimeLeaderboardEntries(
            leaderboardSnapshot.exists() ? leaderboardSnapshot.data().entries : []
        );
        const retentionReason = getUserRetentionReason(profileWithCreatedAt, playerId, leaderboardEntries);
        if (retentionReason) {
            return { deleted: false, retentionReason };
        }
        transaction.delete(profileRef);
        return { deleted: true, retentionReason: '' };
    });
}

async function forceDeleteAdminPlayerProfile(playerId) {
    if (!adminAuthorized || !playerId) throw new Error("Accès administrateur requis.");
    adminDeletedPlayerIds.add(playerId);
    const profileRef = doc(db, "users", playerId);
    const leaderboardRef = doc(db, "leaderboards", "allTime");
    try {
        return await runTransaction(db, async transaction => {
            const profileSnapshot = await transaction.get(profileRef);
            const leaderboardSnapshot = await transaction.get(leaderboardRef);
            const entries = normalizeAllTimeLeaderboardEntries(
                leaderboardSnapshot.exists() ? leaderboardSnapshot.data().entries : []
            ).filter(entry => entry.userId !== playerId);
            if (profileSnapshot.exists()) transaction.delete(profileRef);
            if (leaderboardSnapshot.exists()
                && entries.length !== normalizeAllTimeLeaderboardEntries(leaderboardSnapshot.data().entries).length) {
                transaction.set(leaderboardRef, { entries });
            }
            return { deleted: profileSnapshot.exists(), entries };
        });
    } catch (error) {
        adminDeletedPlayerIds.delete(playerId);
        throw error;
    }
}

async function removeExpiredArchivedProfiles() {
    const snapshot = await getDocs(collection(db, "archivedUsers"));
    const leaderboardRef = doc(db, "leaderboards", "allTime");
    let deletedCount = 0;
    let restoredCount = 0;
    let failedCount = 0;
    const archives = snapshot.docs;
    for (let index = 0; index < archives.length; index += 5) {
        const batch = archives.slice(index, index + 5);
        const results = await Promise.all(batch.map(async archiveDocument => {
            try {
                return await runTransaction(db, async transaction => {
                    const archiveRef = doc(db, "archivedUsers", archiveDocument.id);
                    const profileRef = doc(db, "users", archiveDocument.id);
                    const archiveSnapshot = await transaction.get(archiveRef);
                    const profileSnapshot = await transaction.get(profileRef);
                    const leaderboardSnapshot = await transaction.get(leaderboardRef);
                    if (!archiveSnapshot.exists()) return 'unchanged';
                    if (profileSnapshot.exists()) {
                        transaction.delete(archiveRef);
                        return 'deleted';
                    }

                    const archivedProfile = archiveSnapshot.data();
                    const createdAt = getProfileCreatedAtTimestamp(archivedProfile);
                    const leaderboardEntries = normalizeAllTimeLeaderboardEntries(
                        leaderboardSnapshot.exists() ? leaderboardSnapshot.data().entries : []
                    );
                    const shouldKeep = !!getUserRetentionReason(
                        { ...archivedProfile, createdAt },
                        archiveDocument.id,
                        leaderboardEntries
                    );
                    if (shouldKeep) {
                        delete archivedProfile.archivedAt;
                        delete archivedProfile.archiveReason;
                        archivedProfile.createdAt = createdAt;
                        transaction.set(profileRef, archivedProfile);
                    }
                    transaction.delete(archiveRef);
                    return shouldKeep ? 'restored' : 'deleted';
                });
            } catch (error) {
                failedCount += 1;
                console.error(`Nettoyage de l'ancienne archive ${archiveDocument.id} impossible :`, error);
                return 'failed';
            }
        }));
        deletedCount += results.filter(result => result === 'deleted').length;
        restoredCount += results.filter(result => result === 'restored').length;
    }
    return { deletedCount, restoredCount, failedCount };
}

async function removeOrphanedAllTimeLeaderboardEntries(users = allUsersData) {
    if (!adminAuthorized || !usersSnapshotReady) return;
    const activeUserIds = new Set(users.map(user => user.id));
    const leaderboardRef = doc(db, "leaderboards", "allTime");
    const entries = await runTransaction(db, async transaction => {
        const snapshot = await transaction.get(leaderboardRef);
        const existingEntries = normalizeAllTimeLeaderboardEntries(
            snapshot.exists() ? snapshot.data().entries : []
        );
        const activeEntries = existingEntries.filter(entry => activeUserIds.has(entry.userId));
        if (activeEntries.length !== existingEntries.length) {
            transaction.set(leaderboardRef, { entries: activeEntries });
        }
        return activeEntries;
    });
    allTimeLeaderboard = entries;
}

async function removeExpiredProfiles(users = allUsersData) {
    const today = getCurrentRewardDayKey();
    if (!adminAuthorized || !usersSnapshotReady || profileMaintenanceInProgress
        || lastProfileMaintenanceDay === today
        || Date.now() - lastProfileMaintenanceAttemptAt < 5 * 60 * 1000) return;
    profileMaintenanceInProgress = true;
    lastProfileMaintenanceAttemptAt = Date.now();
    let deletedCount = 0;
    let restoredCount = 0;
    let failedCount = 0;
    try {
        const candidates = users.filter(user =>
            !Number.isFinite(Number(user.createdAt))
            || !getUserRetentionReason(user, user.id, allTimeLeaderboard)
        );
        for (let index = 0; index < candidates.length; index += 5) {
            const batch = candidates.slice(index, index + 5);
            const results = await Promise.all(batch.map(async user => {
                try {
                    return await deleteExpiredUserProfile(user.id);
                } catch (error) {
                    failedCount += 1;
                    console.error(`Suppression du profil ${user.id} impossible :`, error);
                    return { deleted: false, retentionReason: '' };
                }
            }));
            deletedCount += results.filter(result => result.deleted).length;
        }
        try {
            const archiveCleanup = await removeExpiredArchivedProfiles();
            deletedCount += archiveCleanup.deletedCount;
            restoredCount += archiveCleanup.restoredCount;
            failedCount += archiveCleanup.failedCount;
        } catch (error) {
            failedCount += 1;
            console.error("Nettoyage des anciennes archives impossible :", error);
        }
        if (!failedCount) lastProfileMaintenanceDay = today;
        if (deletedCount || restoredCount) {
            adminError = '';
            adminMessage = `${deletedCount} profil(s) supprimé(s) définitivement après 31 jours ; ${restoredCount} ancienne(s) archive(s) encore dans le délai cadeau ont été remises dans les profils actifs.`;
        }
        if (failedCount) {
            adminError = `${failedCount} profil(s) n'ont pas pu être traités. Vérifie la connexion et les règles Firestore, puis réessaie.`;
            adminMessage = '';
        }
    } finally {
        profileMaintenanceInProgress = false;
    }
    if (currentTab === 'admin' && adminTab === 'gestion' && (deletedCount || failedCount)) render();
}

async function synchronizeAndRemoveExpiredProfiles() {
    if (!adminAuthorized || !usersSnapshotReady) return;
    const leaderboardSynchronized = await updateAllTimeLeaderboard(allUsersData);
    if (!leaderboardSynchronized) return;
    await removeOrphanedAllTimeLeaderboardEntries(allUsersData);
    await removeExpiredProfiles(allUsersData);
}
