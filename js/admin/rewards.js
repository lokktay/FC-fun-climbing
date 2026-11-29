'use strict';
// Admin : objectifs cadeaux mensuels.

function syncAdminRewardDraftFromForm() {
    const form = document.querySelector('[data-monthly-rewards-form]');
    if (!form) return;
    const formData = new FormData(form);
    adminRewardDraft = adminRewardDraft.map(reward => ({
        id: reward.id,
        points: Number(formData.get(`rewardPoints_${reward.id}`)) || reward.points,
        title: String(formData.get(`rewardTitle_${reward.id}`) || reward.title).trim(),
        description: String(formData.get(`rewardDescription_${reward.id}`) || '')
    }));
}

window.addAdminMonthlyReward = function() {
    syncAdminRewardDraftFromForm();
    if (!adminAuthorized || adminRewardDraft.length >= 20) {
        adminError = "Impossible d'ajouter un objectif (limite maximale atteinte ou accès admin manquant).";
        render();
        return;
    }
    const id = `reward_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    adminRewardDraft.push({ id, points: 100, title: 'Nouveau cadeau', description: '' });
    adminError = '';
    render();
};

window.removeAdminMonthlyReward = function(button) {
    syncAdminRewardDraftFromForm();
    const rewardId = button.dataset.rewardId;
    adminRewardDraft = adminRewardDraft.filter(reward => reward.id !== rewardId);
    render();
};

window.uploadMonthlyRewardImage = async function(input) {
    const file = input.files && input.files[0];
    if (!file) return;
    const rewardId = input.dataset.rewardId;
    syncAdminRewardDraftFromForm();
    input.disabled = true;
    try {
        if (!adminAuthorized) throw new Error("Connexion administrateur requise.");
        if (!adminRewardDraft.some(reward => reward.id === rewardId)) throw new Error("Cet objectif n'existe plus.");
        const imageDataUrl = await compressWorkshopImage(file);
        await setDoc(doc(db, "rewardImages", rewardId), { imageDataUrl, updatedAt: Date.now() });
        rewardImages[rewardId] = imageDataUrl;
        adminMessage = "Le visuel du cadeau a été enregistré.";
        adminError = '';
    } catch (error) {
        console.error("Enregistrement du visuel du cadeau impossible :", error);
        adminError = error.message || "Enregistrement impossible. Vérifie les règles Firestore.";
        adminMessage = '';
    }
    render();
};

window.removeMonthlyRewardImage = async function(button) {
    if (!adminAuthorized) return;
    const rewardId = button.dataset.rewardId;
    try {
        await deleteDoc(doc(db, "rewardImages", rewardId));
        delete rewardImages[rewardId];
        adminMessage = "Le visuel du cadeau a été supprimé.";
        adminError = '';
    } catch (error) {
        console.error("Suppression du visuel du cadeau impossible :", error);
        adminError = "Suppression impossible. Vérifie les règles Firestore.";
        adminMessage = '';
    }
    render();
};

window.saveAdminMonthlyRewards = async function(event) {
    event.preventDefault();
    syncAdminRewardDraftFromForm();
    const formData = new FormData(event.currentTarget);
    const enabled = formData.get('monthlyRewardsEnabled') === 'on';
    const normalizedRewards = [];
    const seenIds = new Set();
    for (const reward of adminRewardDraft) {
        const points = Number(reward.points);
        const title = reward.title.trim();
        if (!Number.isInteger(points) || points < 1 || points > 100000 || !title || title.length > 80
            || seenIds.has(reward.id)) {
            adminError = "Vérifie chaque objectif : le seuil doit être entier (1 à 100 000) et le nom du cadeau est obligatoire.";
            adminMessage = '';
            render();
            return;
        }
        seenIds.add(reward.id);
        normalizedRewards.push({
            id: reward.id,
            points,
            title,
            description: reward.description.trim().slice(0, 240)
        });
    }
    normalizedRewards.sort((first, second) => first.points - second.points);
    try {
        const removedRewardIds = appSettings.monthlyRewards
            .filter(reward => !normalizedRewards.some(nextReward => nextReward.id === reward.id))
            .map(reward => reward.id);
        await savePublicConfiguration({
            monthlyRewardsEnabled: enabled,
            monthlyRewards: normalizedRewards
        });
        const failedImageDeletes = [];
        for (const rewardId of removedRewardIds) {
            try {
                await deleteDoc(doc(db, "rewardImages", rewardId));
                delete rewardImages[rewardId];
            } catch (error) {
                console.error(`Suppression de l'image du cadeau ${rewardId} impossible :`, error);
                failedImageDeletes.push(rewardId);
            }
        }
        adminRewardDraft = JSON.parse(JSON.stringify(appSettings.monthlyRewards));
        adminMessage = failedImageDeletes.length
            ? "Les objectifs sont enregistrés, mais certains visuels supprimés restent dans Firestore."
            : "La barre de progression et les objectifs cadeaux sont enregistrés.";
        adminError = '';
    } catch (error) {
        console.error("Enregistrement des objectifs cadeaux impossible :", error);
        adminError = "Enregistrement impossible. Vérifie les règles Firestore admin.";
        adminMessage = '';
    }
    render();
};
