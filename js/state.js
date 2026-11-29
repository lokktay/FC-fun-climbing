'use strict';
// Identité du joueur, progression locale et état global de l'application.

// --- GESTION DE L'IDENTITÉ & ÉTATS ---
let pseudo = localStorage.getItem('climbup_pseudo') || '';
let hasPseudo = !!pseudo;

let userId = localStorage.getItem('climbup_userid');
if (!userId) {
    userId = 'user_' + Date.now().toString(36) + Math.random().toString(36).substring(2);
    localStorage.setItem('climbup_userid', userId);
}

function loadCompletedDefis() {
    try {
        const storedDefis = JSON.parse(localStorage.getItem('climbup_defis') || '{}');
        if (!storedDefis || typeof storedDefis !== 'object' || Array.isArray(storedDefis)) {
            console.warn("Scores enregistrés illisibles : format inattendu.");
            return {};
        }
        return Object.fromEntries(Object.entries(storedDefis)
            .filter(([, timestamp]) => Number.isFinite(timestamp) && timestamp > 0));
    } catch (error) {
        console.warn("Scores enregistrés illisibles :", error);
        return {};
    }
}

let completedDefis = loadCompletedDefis();
const PROFILE_REWARD_ACCESS_MS = 31 * 24 * 60 * 60 * 1000;
const profileCreatedAtStorageKey = `climbup_profile_created_at_${userId}`;
const savedProfileCreatedAt = Number(localStorage.getItem(profileCreatedAtStorageKey));
const earliestLocalScoreAt = Object.values(completedDefis)
    .filter(timestamp => Number.isFinite(timestamp) && timestamp > 0)
    .reduce((earliest, timestamp) => Math.min(earliest, timestamp), Infinity);
let profileCreatedAt = Number.isFinite(savedProfileCreatedAt) && savedProfileCreatedAt > 0
    ? savedProfileCreatedAt
    : Number.isFinite(earliestLocalScoreAt) ? earliestLocalScoreAt : Date.now();
localStorage.setItem(profileCreatedAtStorageKey, String(profileCreatedAt));
const openedMonthlyRewardsStorageKey = `climbup_opened_monthly_rewards_${userId}`;
let openedMonthlyRewards = [];
try {
    const storedOpenedRewards = JSON.parse(localStorage.getItem(openedMonthlyRewardsStorageKey) || '[]');
    openedMonthlyRewards = Array.isArray(storedOpenedRewards) ? storedOpenedRewards.filter(item => typeof item === 'string') : [];
} catch (error) {
    console.warn("Récompenses mensuelles enregistrées illisibles :", error);
}
const halloweenStorageKey = `climbup_halloween_progress_${userId}`;

function getEventProgressStorageKey(mode) {
    return mode === 'halloween' ? halloweenStorageKey : `climbup_${mode}_progress_${userId}`;
}

function loadHalloweenProgress(storageKey = halloweenStorageKey) {
    const storedProgress = localStorage.getItem(storageKey);
    if (!storedProgress) return { activeLevel: null, levels: {} };

    try {
        const parsed = JSON.parse(storedProgress);
        const levels = parsed && parsed.levels && typeof parsed.levels === 'object' ? parsed.levels : {};
        Object.keys(levels).forEach(level => {
            if (!LEVEL_KEYS.includes(level)) {
                delete levels[level];
                return;
            }
            const progress = levels[level];
            if (!progress || typeof progress !== 'object') {
                delete levels[level];
                return;
            }
            progress.inputs = progress.inputs && typeof progress.inputs === 'object' ? progress.inputs : {};
            progress.status = progress.status && typeof progress.status === 'object' ? progress.status : {};
            progress.submitted = !!progress.submitted;
        });
        return {
            activeLevel: LEVEL_KEYS.includes(parsed.activeLevel) ? parsed.activeLevel : null,
            levels
        };
    } catch (error) {
        console.warn("Progression Halloween enregistrée illisible :", error);
        return { activeLevel: null, levels: {} };
    }
}

// Dernière configuration reçue de Firestore, gardée sur l'appareil pour afficher
// tout de suite le bon skin au prochain chargement (sans attendre le réseau).
const APP_CONFIG_CACHE_KEY = 'climbup_app_config_cache';

function loadCachedAppConfiguration() {
    try {
        const cached = JSON.parse(localStorage.getItem(APP_CONFIG_CACHE_KEY) || 'null');
        return cached && typeof cached === 'object' ? cached : null;
    } catch (error) {
        return null;
    }
}

function saveCachedAppConfiguration(rawConfiguration) {
    try {
        localStorage.setItem(APP_CONFIG_CACHE_KEY, JSON.stringify(rawConfiguration));
    } catch (error) {
        console.warn("Mise en cache de la configuration impossible :", error);
    }
}

let currentTab = 'carte'; 
let leaderboardTab = 'jour';
let selectedAtelierId = null;
let allUsersData = [];
let allTimeLeaderboard = [];
let allTimeLeaderboardError = '';
const adminDeletedPlayerIds = new Set();
let usersSnapshotReady = false;
let profileMaintenanceInProgress = false;
let lastProfileMaintenanceDay = '';
let lastProfileMaintenanceAttemptAt = 0;
let workshopImages = {};
let workshopImagesReady = false;
let workshopImagesLoadTimeout = null;
let rewardImages = {};
let appSettings = normalizeAppSettings(loadCachedAppConfiguration() || DEFAULT_APP_SETTINGS);
let appConfigError = '';
let adminUser = null;
let adminAuthorized = false;
let adminError = '';
let adminMessage = '';
let adminPlayerErrors = {};
let adminTab = 'gestion';
let adminCategoryOpen = { analytics: true };
let adminAnalyticsPeriod = 'month';
let adminAnalyticsFrom = '';
let adminAnalyticsTo = '';
let adminObservations = [];
let adminObservationsError = '';
let adminObservationsUnsubscribe = null;
let rewardError = '';
const openingMonthlyRewards = new Set();
const claimingMonthlyRewards = new Set();
let rewardReceptionDayKey = '';
let rewardReceptionState = { currentSessionId: 1 };
let rewardReceptionSessions = [];
let rewardReceptionError = '';
let rewardReceptionDayUnsubscribe = null;
let rewardReceptionSessionsUnsubscribe = null;
let advancingRewardReceptionSession = false;
let adminSelectedWorkshop = ATELIERS[0].id;
let adminWorkshopDraft = JSON.parse(JSON.stringify(ATELIERS[0]));
let adminRewardDraft = JSON.parse(JSON.stringify(appSettings.monthlyRewards));
let selectedRewardId = null;
let adminSelectedSeason = 'christmas';
let adminEventDraft = JSON.parse(JSON.stringify(appSettings.events[adminSelectedSeason]));
let adminGateTapCount = 0;
let adminGateLastTap = 0;

const savedHalloweenProgress = loadHalloweenProgress(getEventProgressStorageKey(appSettings.mode));
let halloweenLevel = savedHalloweenProgress.activeLevel;
let halloweenProgressByLevel = savedHalloweenProgress.levels;
let halloweenInputs = halloweenLevel && halloweenProgressByLevel[halloweenLevel] ? halloweenProgressByLevel[halloweenLevel].inputs : {};
let halloweenSubmitted = halloweenLevel && halloweenProgressByLevel[halloweenLevel] ? halloweenProgressByLevel[halloweenLevel].submitted : false;
let halloweenStatus = halloweenLevel && halloweenProgressByLevel[halloweenLevel] ? halloweenProgressByLevel[halloweenLevel].status : {};

function saveHalloweenProgress() {
    if (halloweenLevel) {
        halloweenProgressByLevel[halloweenLevel] = {
            inputs: halloweenInputs,
            status: halloweenStatus,
            submitted: halloweenSubmitted
        };
    }
    localStorage.setItem(getEventProgressStorageKey(appSettings.mode), JSON.stringify({
        activeLevel: halloweenLevel,
        levels: halloweenProgressByLevel
    }));
}

function applyAppConfiguration(rawConfiguration) {
    const previousMode = appSettings.mode;
    const nextMode = rawConfiguration && VALID_MODES.includes(rawConfiguration.mode) ? rawConfiguration.mode : previousMode;
    if (previousMode !== nextMode) saveHalloweenProgress();
    appSettings = normalizeAppSettings(rawConfiguration);
    saveCachedAppConfiguration(rawConfiguration);
    if (!ATELIERS.some(atelier => atelier.id === adminSelectedWorkshop)) {
        adminSelectedWorkshop = ATELIERS[0].id;
    }
    const selectedWorkshop = ATELIERS.find(atelier => atelier.id === adminSelectedWorkshop) || ATELIERS[0];
    adminWorkshopDraft = JSON.parse(JSON.stringify(selectedWorkshop));
    adminEventDraft = JSON.parse(JSON.stringify(appSettings.events[adminSelectedSeason]));
    adminRewardDraft = JSON.parse(JSON.stringify(appSettings.monthlyRewards));
    appConfigError = '';
    if (!appSettings.challengeEnabled || appSettings.mode === 'classic') {
        if (currentTab === 'defi_mois') currentTab = 'carte';
    }
    if (!appSettings.monthlyRewardsEnabled || !appSettings.monthlyRewards.length) {
        if (currentTab === 'recompenses') currentTab = 'carte';
    }
    if (previousMode !== appSettings.mode) {
        const eventProgress = loadHalloweenProgress(getEventProgressStorageKey(appSettings.mode));
        halloweenLevel = eventProgress.activeLevel;
        halloweenProgressByLevel = eventProgress.levels;
        const levelProgress = halloweenLevel && halloweenProgressByLevel[halloweenLevel];
        halloweenInputs = levelProgress ? levelProgress.inputs : {};
        halloweenStatus = levelProgress ? levelProgress.status : {};
        halloweenSubmitted = levelProgress ? levelProgress.submitted : false;
    }
}

function getCurrentEvent() {
    return EVENT_INFO[appSettings.mode] ? appSettings.events[appSettings.mode] : null;
}

function getCurrentEventEntries() {
    const event = getCurrentEvent();
    return halloweenLevel && event ? event.levels[halloweenLevel] || [] : [];
}
