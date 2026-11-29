'use strict';
// Dates, statistiques admin, calcul des scores et classement général.

// --- CALCUL DES SCORES VIA TIMESTAMP ---
function getStartOfDay() {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
}
function getStartOfWeek() {
    const now = new Date();
    const day = now.getDay();
    const diff = now.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(now.getFullYear(), now.getMonth(), diff, 0, 0, 0).getTime();
}
function getStartOfMonth() {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1).getTime();
}
function getCurrentRewardMonthKey() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}
function getCurrentRewardDayKey() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}
function formatLocalDateInput(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
function getDefaultAnalyticsRange(period, now = new Date()) {
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const start = new Date(end);
    if (period === 'day') start.setDate(start.getDate() - 29);
    else if (period === 'week') {
        const daysSinceMonday = (start.getDay() + 6) % 7;
        start.setDate(start.getDate() - daysSinceMonday - 77);
    } else if (period === 'month') start.setMonth(start.getMonth() - 11, 1);
    else start.setFullYear(start.getFullYear() - 4, 0, 1);
    return { from: formatLocalDateInput(start), to: formatLocalDateInput(end) };
}
function parseLocalDateInput(value) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || '');
    if (!match) return null;
    const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    return date.getFullYear() === Number(match[1])
        && date.getMonth() === Number(match[2]) - 1
        && date.getDate() === Number(match[3])
        ? date : null;
}
function getAnalyticsBucket(date, period) {
    const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    if (period === 'week') start.setDate(start.getDate() - (start.getDay() + 6) % 7);
    else if (period === 'month') start.setDate(1);
    else if (period === 'year') start.setMonth(0, 1);
    const key = period === 'year'
        ? String(start.getFullYear())
        : period === 'month'
            ? `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, '0')}`
            : formatLocalDateInput(start);
    const label = period === 'year'
        ? String(start.getFullYear())
        : period === 'month'
            ? start.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })
            : period === 'week'
                ? `Semaine du ${start.toLocaleDateString('fr-FR')}`
                : start.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
    return { key, label, start };
}
function countAnalyticsBuckets(fromDate, toDate, period, limit = 366) {
    const lastBucket = getAnalyticsBucket(toDate, period).start;
    let current = getAnalyticsBucket(fromDate, period).start;
    let count = 0;
    while (current <= lastBucket && count <= limit) {
        count += 1;
        if (period === 'day') current.setDate(current.getDate() + 1);
        else if (period === 'week') current.setDate(current.getDate() + 7);
        else if (period === 'month') current = new Date(current.getFullYear(), current.getMonth() + 1, 1);
        else current = new Date(current.getFullYear() + 1, 0, 1);
    }
    return count;
}
function getAdminAnalytics(users, period, fromDate, toDate) {
    const start = new Date(fromDate.getFullYear(), fromDate.getMonth(), fromDate.getDate()).getTime();
    const end = new Date(toDate.getFullYear(), toDate.getMonth(), toDate.getDate() + 1).getTime();
    const buckets = new Map();
    const activePlayers = new Set();
    let validations = 0;
    let points = 0;

    let currentBucket = getAnalyticsBucket(fromDate, period).start;
    const lastBucket = getAnalyticsBucket(toDate, period).start;
    while (currentBucket <= lastBucket) {
        const bucket = getAnalyticsBucket(currentBucket, period);
        buckets.set(bucket.key, {
            ...bucket,
            validations: 0,
            points: 0,
            players: new Set()
        });
        if (period === 'day') currentBucket.setDate(currentBucket.getDate() + 1);
        else if (period === 'week') currentBucket.setDate(currentBucket.getDate() + 7);
        else if (period === 'month') currentBucket = new Date(currentBucket.getFullYear(), currentBucket.getMonth() + 1, 1);
        else currentBucket = new Date(currentBucket.getFullYear() + 1, 0, 1);
    }

    users.forEach(user => {
        ATELIERS.forEach(atelier => atelier.defis.forEach(defi => {
            const timestamp = Number((user.completedDefis || {})[defi.id]);
            if (!Number.isFinite(timestamp) || timestamp < start || timestamp >= end) return;
            const date = new Date(timestamp);
            if (Number.isNaN(date.getTime())) return;
            const bucket = getAnalyticsBucket(date, period);
            if (!buckets.has(bucket.key)) {
                buckets.set(bucket.key, {
                    ...bucket,
                    validations: 0,
                    points: 0,
                    players: new Set()
                });
            }
            const row = buckets.get(bucket.key);
            const earnedPoints = defi.rewardType === 'gift' ? 0 : defi.points;
            row.validations += 1;
            row.points += earnedPoints;
            row.players.add(user.id);
            validations += 1;
            points += earnedPoints;
            activePlayers.add(user.id);
        }));
    });

    return {
        points,
        validations,
        activePlayers: activePlayers.size,
        buckets: [...buckets.values()]
            .sort((first, second) => first.start - second.start)
            .map(row => ({ ...row, players: row.players.size }))
    };
}
function getMonthlyRewardClaimKey(rewardId, monthKey = getCurrentRewardMonthKey()) {
    return `${monthKey}_${rewardId}`;
}
function calculateUserScores(defis) {
    let total = 0, daily = 0, weekly = 0, monthly = 0;
    const startOfDay = getStartOfDay();
    const startOfWeek = getStartOfWeek();
    const startOfMonth = getStartOfMonth();

    if (!defis) return { total: 0, daily: 0, weekly: 0, monthly: 0 };

    ATELIERS.forEach(atelier => {
        atelier.defis.forEach(defi => {
            const timestamp = Number(defis[defi.id]);
            if (Number.isFinite(timestamp) && timestamp > 0) {
                const points = defi.rewardType === 'gift' ? 0 : defi.points;
                total += points;
                if (timestamp >= startOfDay) daily += points;
                if (timestamp >= startOfWeek) weekly += points;
                if (timestamp >= startOfMonth) monthly += points;
            }
        });
    });
    return { total, daily, weekly, monthly };
}

function normalizeAllTimeLeaderboardEntries(entries) {
    if (!Array.isArray(entries)) return [];
    return entries
        .filter(entry => entry
            && typeof entry.userId === 'string'
            && entry.userId.length <= 128
            && typeof entry.pseudo === 'string'
            && entry.pseudo.length <= 100
            && Number.isFinite(Number(entry.score))
            && Number(entry.score) > 0)
        .map(entry => ({
            userId: entry.userId,
            pseudo: entry.pseudo,
            score: Number(entry.score)
        }))
        .sort((first, second) => second.score - first.score
            || first.userId.localeCompare(second.userId))
        .slice(0, 5);
}

async function updateAllTimeLeaderboard(users) {
    const candidates = users.map(user => ({
        userId: user.id,
        pseudo: typeof user.pseudo === 'string' && user.pseudo
            ? user.pseudo.slice(0, 100)
            : 'Anonyme',
        score: calculateUserScores(user.completedDefis || {}).total
    })).filter(entry => entry.score > 0 && !adminDeletedPlayerIds.has(entry.userId));
    if (!candidates.length) return true;

    const leaderboardRef = doc(db, "leaderboards", "allTime");
    try {
        await runTransaction(db, async transaction => {
            const snapshot = await transaction.get(leaderboardRef);
            const existingEntries = normalizeAllTimeLeaderboardEntries(
                snapshot.exists() ? snapshot.data().entries : []
            ).filter(entry => !adminDeletedPlayerIds.has(entry.userId));
            const entriesByUser = new Map();
            existingEntries.forEach(entry => entriesByUser.set(entry.userId, entry));
            candidates.forEach(candidate => {
                if (adminDeletedPlayerIds.has(candidate.userId)) return;
                const previous = entriesByUser.get(candidate.userId);
                entriesByUser.set(candidate.userId, {
                    userId: candidate.userId,
                    pseudo: candidate.pseudo,
                    score: Math.max(previous ? previous.score : 0, candidate.score)
                });
            });
            const entries = [...entriesByUser.values()]
                .sort((first, second) => second.score - first.score
                    || first.userId.localeCompare(second.userId))
                .slice(0, 5);
            if (JSON.stringify(entries) === JSON.stringify(existingEntries)) return;
            transaction.set(leaderboardRef, { entries });
        });
        allTimeLeaderboardError = '';
        return true;
    } catch (error) {
        console.error("Mise à jour du classement historique impossible :", error);
        allTimeLeaderboardError = "Le classement historique n'a pas pu être enregistré. Vérifie les règles Firestore.";
        if (currentTab === 'classement') render();
        return false;
    }
}

function calculateMonthlyScoreForKey(defis, monthKey) {
    const [year, month] = monthKey.split('-').map(Number);
    const monthStart = new Date(year, month - 1, 1).getTime();
    const nextMonthStart = new Date(year, month, 1).getTime();
    let score = 0;
    ATELIERS.forEach(atelier => atelier.defis.forEach(defi => {
        const timestamp = Number((defis || {})[defi.id]);
        if (timestamp >= monthStart && timestamp < nextMonthStart) {
            score += defi.rewardType === 'gift' ? 0 : defi.points;
        }
    }));
    return score;
}

function getEarnedMonthlyRewardEntries(defis, rewards = appSettings.monthlyRewards) {
    const months = new Set();
    Object.values(defis || {}).forEach(value => {
        const date = new Date(Number(value));
        if (!Number.isNaN(date.getTime())) {
            months.add(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`);
        }
    });
    return [...months].flatMap(monthKey => rewards
        .filter(reward => calculateMonthlyScoreForKey(defis, monthKey) >= reward.points)
        .map(reward => ({ reward, monthKey, claimKey: getMonthlyRewardClaimKey(reward.id, monthKey) }))
    ).sort((first, second) =>
        second.monthKey.localeCompare(first.monthKey)
        || Number(first.reward.points) - Number(second.reward.points)
    );
}
