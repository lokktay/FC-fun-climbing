'use strict';
// Admin : renommage et suppression des joueurs.

window.renameAdminPlayer = async function(button) {
    if (!adminAuthorized) return;
    const row = button.closest('[data-player-row]');
    const playerId = row && row.dataset.playerId;
    const input = row && row.querySelector('input[name="playerPseudo"]');
    const nextPseudo = input ? input.value.trim() : '';
    if (!playerId || !nextPseudo || nextPseudo.length > 30) {
        adminError = "Le pseudo doit contenir de 1 à 30 caractères.";
        adminMessage = '';
        render();
        return;
    }
    try {
        await updateDoc(doc(db, "users", playerId), {
            pseudo: nextPseudo,
            lastUpdated: Date.now()
        });
        if (playerId === userId) {
            pseudo = nextPseudo;
            localStorage.setItem('climbup_pseudo', pseudo);
        }
        adminMessage = "Le pseudo du joueur a été modifié.";
        adminError = '';
    } catch (error) {
        console.error("Modification du pseudo impossible :", error);
        adminError = "Modification impossible. Vérifie les règles Firestore admin.";
        adminMessage = '';
    }
    render();
};

window.deleteAdminPlayer = async function(button) {
    if (!adminAuthorized) return;
    const row = button.closest('[data-player-row]');
    const playerId = row && row.dataset.playerId;
    const player = allUsersData.find(item => item.id === playerId);
    if (!playerId || !player) return;
    if (!window.confirm(`Forcer la suppression définitive du profil « ${player.pseudo || 'Anonyme'} » ? Cette action ignore les règles de conservation, retire aussi son record du top permanent et est irréversible.`)) return;
    delete adminPlayerErrors[playerId];
    try {
        await forceDeleteAdminPlayerProfile(playerId);
        allUsersData = allUsersData.filter(item => item.id !== playerId);
        allTimeLeaderboard = allTimeLeaderboard.filter(entry => entry.userId !== playerId);
        delete adminPlayerErrors[playerId];
        if (playerId === userId) {
            pseudo = '';
            hasPseudo = false;
            completedDefis = {};
            openedMonthlyRewards = [];
            profileCreatedAt = Date.now();
            localStorage.removeItem('climbup_pseudo');
            localStorage.removeItem('climbup_defis');
            localStorage.removeItem(openedMonthlyRewardsStorageKey);
            localStorage.setItem(profileCreatedAtStorageKey, String(profileCreatedAt));
        }
        adminMessage = "Profil supprimé définitivement, règles de conservation ignorées et record permanent retiré.";
        adminError = '';
    } catch (error) {
        console.error("Suppression du profil impossible :", error);
        adminPlayerErrors[playerId] = error.code === 'permission-denied'
            ? "Suppression refusée par Firestore : vérifie que les règles publiées autorisent la suppression admin et que ton compte a le rôle admin."
            : `Suppression impossible (${error.code || 'erreur inconnue'}). Vérifie la connexion et réessaie.`;
    }
    render();
};
