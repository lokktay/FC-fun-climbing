'use strict';
// Cycle de vie : initialisation et écoutes Firebase.

// --- CYCLE DE VIE (INIT & ÉCOUTE FIREBASE) ---
async function initApp() {
    render(); 
    window.setInterval(() => {
        if (adminAuthorized && currentTab === 'admin' && adminTab === 'retraits'
            && getCurrentRewardDayKey() !== rewardReceptionDayKey) {
            syncRewardReceptionListeners();
        }
        if (adminAuthorized && usersSnapshotReady && lastProfileMaintenanceDay !== getCurrentRewardDayKey()) {
            synchronizeAndRemoveExpiredProfiles();
        }
    }, 60000);
    
    onSnapshot(collection(db, "users"), async (snapshot) => {
        allUsersData = [];
        let currentProfileChanged = false;
        snapshot.forEach((userDoc) => {
            if (adminDeletedPlayerIds.has(userDoc.id)) return;
            const userData = { ...userDoc.data(), id: userDoc.id };
            allUsersData.push(userData);
            if (userDoc.id === userId) {
                profileCreatedAt = getProfileCreatedAtTimestamp(userData);
                localStorage.setItem(profileCreatedAtStorageKey, String(profileCreatedAt));
                if (typeof userData.pseudo === 'string' && userData.pseudo && userData.pseudo !== pseudo) {
                    pseudo = userData.pseudo;
                    localStorage.setItem('climbup_pseudo', pseudo);
                    currentProfileChanged = true;
                }
                if (Array.isArray(userData.openedRewards)) {
                    const mergedOpenedRewards = [...new Set([...openedMonthlyRewards, ...userData.openedRewards.filter(item => typeof item === 'string')])];
                    if (mergedOpenedRewards.length !== openedMonthlyRewards.length) currentProfileChanged = true;
                    openedMonthlyRewards = mergedOpenedRewards;
                    localStorage.setItem(openedMonthlyRewardsStorageKey, JSON.stringify(openedMonthlyRewards));
                }
            }
        });
        usersSnapshotReady = true;
        await synchronizeAndRemoveExpiredProfiles();
        if (currentTab === 'classement' || currentTab === 'admin' || currentTab === 'recompenses' || currentProfileChanged) render();
    }, (error) => {
        console.error("Écoute des profils Firebase échouée :", error);
        if (currentTab === 'admin') {
            adminError = "Les profils et statistiques ne sont pas accessibles. Vérifie les règles Firestore.";
            render();
        }
    });

    onSnapshot(doc(db, "leaderboards", "allTime"), snapshot => {
        allTimeLeaderboard = normalizeAllTimeLeaderboardEntries(
            snapshot.exists() ? snapshot.data().entries : []
        );
        allTimeLeaderboardError = '';
        if (currentTab === 'classement') render();
    }, error => {
        console.error("Lecture du classement historique impossible :", error);
        allTimeLeaderboardError = "Le classement historique n'est pas accessible. Vérifie les règles Firestore.";
        if (currentTab === 'classement') render();
    });

    workshopImagesLoadTimeout = window.setTimeout(() => {
        if (workshopImagesReady) return;
        workshopImagesReady = true;
        if (currentTab === 'admin') {
            adminError = "Le chargement des miniatures prend trop de temps. Les visuels par défaut sont affichés en attendant Firestore.";
        }
        render();
    }, 8000);
    onSnapshot(collection(db, "workshopImages"), { includeMetadataChanges: true }, (snapshot) => {
        // Un cache vide (première visite) ne suffit pas : on attend alors le serveur.
        // Un cache rempli est affiché tout de suite, puis remplacé par la version serveur.
        if (snapshot.metadata.fromCache && snapshot.empty) return;
        const nextImages = {};
        snapshot.forEach(imageDoc => {
            const imageDataUrl = imageDoc.data().imageDataUrl;
            if (typeof imageDataUrl === 'string'
                && imageDataUrl.length <= 300000
                && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(imageDataUrl)) {
                nextImages[imageDoc.id] = imageDataUrl;
            }
        });
        const nextIds = Object.keys(nextImages);
        const imagesUnchanged = workshopImagesReady
            && nextIds.length === Object.keys(workshopImages).length
            && nextIds.every(id => workshopImages[id] === nextImages[id]);
        workshopImages = nextImages;
        workshopImagesReady = true;
        if (workshopImagesLoadTimeout !== null) {
            window.clearTimeout(workshopImagesLoadTimeout);
            workshopImagesLoadTimeout = null;
        }
        if (imagesUnchanged) return;
        if (currentTab === 'carte' || currentTab === 'admin' || selectedAtelierId) render();
    }, error => {
        console.error("Lecture des miniatures d'ateliers échouée :", error);
        workshopImagesReady = true;
        if (workshopImagesLoadTimeout !== null) {
            window.clearTimeout(workshopImagesLoadTimeout);
            workshopImagesLoadTimeout = null;
        }
        if (currentTab === 'admin') {
            adminError = "Les miniatures d'ateliers ne sont pas accessibles. Vérifie les règles Firestore.";
        }
        render();
    });

    onSnapshot(collection(db, "rewardImages"), (snapshot) => {
        const nextImages = {};
        snapshot.forEach(imageDoc => {
            const imageDataUrl = imageDoc.data().imageDataUrl;
            if (typeof imageDataUrl === 'string'
                && imageDataUrl.length <= 300000
                && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(imageDataUrl)) {
                nextImages[imageDoc.id] = imageDataUrl;
            }
        });
        rewardImages = nextImages;
        if (currentTab === 'admin' || (hasPseudo && appSettings.monthlyRewardsEnabled) || selectedRewardId) render();
    }, error => {
        console.error("Lecture des visuels cadeaux échouée :", error);
        if (currentTab === 'admin') {
            adminError = "Les visuels des cadeaux ne sont pas accessibles. Vérifie les règles Firestore.";
            render();
        }
    });

    onSnapshot(doc(db, "appConfig", "main"), (snapshot) => {
        if (snapshot.exists()) applyAppConfiguration(snapshot.data());
        if (currentTab !== 'admin' || snapshot.exists()) render();
    }, (error) => {
        console.error("Lecture de la configuration de l'application échouée :", error);
        appConfigError = "La configuration partagée n'a pas pu être lue. Vérifie les règles Firestore.";
        if (currentTab === 'admin') render();
    });

    onAuthStateChanged(auth, async user => {
        adminUser = user;
        adminAuthorized = false;
        if (user) {
            try {
                const token = await user.getIdTokenResult(true);
                adminAuthorized = token.claims.admin === true;
                if (!adminAuthorized && currentTab === 'admin') {
                    adminError = "Ce compte Firebase ne possède pas le rôle administrateur.";
                }
            } catch (error) {
                console.error("Vérification du rôle admin échouée :", error);
                adminError = "Impossible de vérifier les droits administrateur.";
            }
        }
        syncRewardReceptionListeners();
        syncAdminObservationsListener();
        if (adminAuthorized && usersSnapshotReady) await synchronizeAndRemoveExpiredProfiles();
        if (currentTab === 'admin') render();
    }, error => {
        console.error("Écoute de la session Firebase échouée :", error);
        if (currentTab === 'admin') {
            adminError = "La session administrateur n'a pas pu être vérifiée.";
            render();
        }
    });
}

initApp();
