'use strict';
// Admin : connexion, réglages, ateliers, images et événements saisonniers.

async function savePublicConfiguration(patch) {
    if (!adminAuthorized || !adminUser) {
        throw new Error("Accès administrateur requis.");
    }
    const payload = { ...getAppSettingsPayload(), ...patch };
    await setDoc(doc(db, "appConfig", "main"), payload, { merge: true });
    applyAppConfiguration(payload);
}

window.openAdmin = function() {
    currentTab = 'admin';
    adminError = '';
    adminMessage = '';
    syncRewardReceptionListeners();
    syncAdminObservationsListener();
    render();
};
window.openAdminGate = function() {
    const now = Date.now();
    adminGateTapCount = now - adminGateLastTap <= 2000 ? adminGateTapCount + 1 : 1;
    adminGateLastTap = now;
    if (adminGateTapCount >= 5) {
        adminGateTapCount = 0;
        window.openAdmin();
    }
};

window.adminLogin = async function(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    adminError = '';
    adminMessage = '';
    try {
        const credential = await signInWithEmailAndPassword(auth, String(formData.get('email')).trim(), String(formData.get('password')));
        const token = await credential.user.getIdTokenResult(true);
        if (token.claims.admin !== true) {
            await signOut(auth);
            adminError = "Ce compte n'a pas le rôle administrateur.";
            adminAuthorized = false;
            adminUser = null;
        }
    } catch (error) {
        console.error("Connexion admin échouée :", error);
        adminError = "Connexion impossible. Vérifie l'adresse et le mot de passe.";
    }
    render();
};

window.adminLogout = async function() {
    try {
        await signOut(auth);
        currentTab = hasPseudo ? 'carte' : 'admin';
        adminMessage = '';
        adminError = '';
    } catch (error) {
        console.error("Déconnexion admin échouée :", error);
        adminError = "La déconnexion n'a pas abouti. Réessaie.";
    }
    render();
};

window.saveAdminSettings = async function(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const mode = String(formData.get('mode'));
    const skin = String(formData.get('skin'));
    if (!VALID_MODES.includes(mode) || !VALID_SKINS.includes(skin)) {
        adminError = "Choisis un mode et un skin valides.";
        render();
        return;
    }
    try {
        await savePublicConfiguration({
            mode,
            skin,
            challengeEnabled: formData.get('challengeEnabled') === 'on'
        });
        adminMessage = "Les paramètres de l'application ont été publiés.";
        adminError = '';
    } catch (error) {
        console.error("Enregistrement des paramètres impossible :", error);
        adminError = "Enregistrement impossible. Vérifie les règles Firestore admin.";
        adminMessage = '';
    }
    render();
};

window.selectAdminWorkshop = function(workshopId) {
    if (ATELIERS.some(atelier => atelier.id === workshopId)) {
        syncAdminWorkshopDraftFromForm();
        adminSelectedWorkshop = workshopId;
        const workshop = ATELIERS.find(atelier => atelier.id === workshopId);
        adminWorkshopDraft = JSON.parse(JSON.stringify(workshop));
        render();
    }
};

window.addAdminWorkshop = async function() {
    if (!adminAuthorized || ATELIERS.length >= 100) {
        adminError = "Impossible d'ajouter un atelier (limite maximale atteinte ou accès admin manquant).";
        render();
        return;
    }
    const id = `atelier_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    const defiId = `defi_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    const atelier = {
        id,
        name: 'Nouvel atelier',
        defis: [{ id: defiId, text: 'Nouveau défi', points: 5, color: 'lavender', rewardType: 'points', rewardText: '' }],
        preview: '<div class="absolute inset-0 flex items-center justify-center bg-slate-200"><span class="text-4xl">🧗</span></div>'
    };
    ATELIERS.push(atelier);
    adminSelectedWorkshop = id;
    adminWorkshopDraft = JSON.parse(JSON.stringify(atelier));
    try {
        await savePublicConfiguration({
            workshopIds: ATELIERS.map(item => item.id),
            workshops: getWorkshopSettings()
        });
        adminMessage = "Atelier créé. Tu peux modifier son nom, ses défis et sa photo.";
        adminError = '';
    } catch (error) {
        const failedIndex = ATELIERS.findIndex(item => item.id === id);
        if (failedIndex >= 0) ATELIERS.splice(failedIndex, 1);
        adminSelectedWorkshop = ATELIERS[0].id;
        adminWorkshopDraft = JSON.parse(JSON.stringify(ATELIERS[0]));
        console.error("Création de l'atelier impossible :", error);
        adminError = "Création impossible. Vérifie les règles Firestore admin.";
    }
    render();
};

window.deleteAdminWorkshop = async function() {
    const atelier = ATELIERS.find(item => item.id === adminSelectedWorkshop);
    if (!atelier) return;
    if (ATELIERS.length <= 1) {
        adminError = "L'application doit conserver au moins un atelier.";
        render();
        return;
    }
    const confirmed = window.confirm(`Supprimer « ${atelier.name} » et ses défis ? Les validations liées ne compteront plus dans les scores, et ses énigmes saisonnières seront retirées.`);
    if (!confirmed) return;
    adminError = '';
    adminMessage = '';
    try {
        const workshops = getWorkshopSettings();
        delete workshops[atelier.id];
        const events = JSON.parse(JSON.stringify(appSettings.events));
        Object.values(events).forEach(event => {
            LEVEL_KEYS.forEach(level => {
                event.levels[level] = event.levels[level].filter(entry => entry.atelierId !== atelier.id);
            });
        });
        const workshopIds = ATELIERS.filter(item => item.id !== atelier.id).map(item => item.id);
        await savePublicConfiguration({ workshops, workshopIds, events });
        try {
            await deleteDoc(doc(db, "workshopImages", atelier.id));
            delete workshopImages[atelier.id];
        } catch (imageError) {
            console.error("Suppression de la miniature impossible :", imageError);
            adminError = "Atelier supprimé, mais sa miniature n'a pas pu être effacée.";
        }
        adminSelectedWorkshop = ATELIERS[0].id;
        adminWorkshopDraft = JSON.parse(JSON.stringify(ATELIERS[0]));
        if (!adminError) adminMessage = "Atelier supprimé. Les anciennes validations de ses défis ne sont plus comptées.";
    } catch (error) {
        console.error("Suppression de l'atelier impossible :", error);
        adminError = "Suppression impossible. Vérifie les règles Firestore admin.";
        adminMessage = '';
    }
    render();
};

async function compressWorkshopImage(file) {
    if (!file || !file.type.startsWith('image/')) {
        throw new Error("Choisis un fichier image valide.");
    }
    if (file.size > 20 * 1024 * 1024) {
        throw new Error("L'image d'origine doit faire moins de 20 Mo.");
    }
    const bitmap = await createImageBitmap(file);
    try {
        for (const maxDimension of [800, 640, 480, 360]) {
            const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(bitmap.width * scale));
            canvas.height = Math.max(1, Math.round(bitmap.height * scale));
            const context = canvas.getContext('2d');
            if (!context) throw new Error("Le navigateur ne peut pas compresser cette image.");
            context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
            for (const quality of [0.72, 0.56, 0.4]) {
                const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', quality));
                if (!blob) throw new Error("La compression de l'image a échoué.");
                if (blob.size > 200000) continue;
                const dataUrl = await new Promise((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onload = () => resolve(reader.result);
                    reader.onerror = () => reject(new Error("La lecture de l'image compressée a échoué."));
                    reader.readAsDataURL(blob);
                });
                return dataUrl;
            }
        }
    } finally {
        bitmap.close();
    }
    throw new Error("Cette image reste trop volumineuse après compression. Essaie une image plus petite.");
}

window.uploadWorkshopImage = async function(input) {
    const file = input.files && input.files[0];
    if (!file) return;
    input.disabled = true;
    try {
        if (!adminAuthorized) throw new Error("Connexion administrateur requise.");
        const atelierId = adminSelectedWorkshop;
        const imageDataUrl = await compressWorkshopImage(file);
        if (!ATELIERS.some(atelier => atelier.id === atelierId)) {
            throw new Error("Cet atelier a été supprimé pendant l'import de l'image.");
        }
        await setDoc(doc(db, "workshopImages", atelierId), {
            imageDataUrl,
            updatedAt: Date.now()
        });
        workshopImages[atelierId] = imageDataUrl;
        adminMessage = "Miniature compressée et enregistrée.";
        adminError = '';
    } catch (error) {
        console.error("Import de la miniature impossible :", error);
        adminError = error.message || "Import de la miniature impossible. Vérifie les règles Firestore.";
        adminMessage = '';
    }
    render();
};

window.removeWorkshopImage = async function() {
    if (!adminAuthorized) return;
    const atelierId = adminSelectedWorkshop;
    try {
        await deleteDoc(doc(db, "workshopImages", atelierId));
        delete workshopImages[atelierId];
        adminMessage = "La miniature personnalisée a été supprimée.";
        adminError = '';
    } catch (error) {
        console.error("Suppression de la miniature impossible :", error);
        adminError = "Suppression impossible. Vérifie les règles Firestore admin.";
        adminMessage = '';
    }
    render();
};

function syncAdminWorkshopDraftFromForm() {
    const form = document.querySelector('[data-admin-workshop-form]');
    if (!form) return;
    const formData = new FormData(form);
    const workshop = ATELIERS.find(atelier => atelier.id === String(formData.get('workshopId')));
    if (!workshop) return;
    const draftDefis = Array.from(form.querySelectorAll('input[name^="text_"]')).map(textInput => {
        const id = textInput.name.slice('text_'.length);
        const pointsInput = form.querySelector(`[name="points_${id}"]`);
        const colorInput = form.querySelector(`[name="color_${id}"]`);
        const rewardTypeInput = form.querySelector(`[name="rewardType_${id}"]`);
        const rewardTextInput = form.querySelector(`[name="rewardText_${id}"]`);
        return {
            id,
            text: textInput.value,
            points: pointsInput ? Number(pointsInput.value) : NaN,
            color: colorInput ? colorInput.value : 'lavender',
            rewardType: rewardTypeInput ? rewardTypeInput.value : 'points',
            rewardText: rewardTextInput ? rewardTextInput.value : ''
        };
    });
    adminWorkshopDraft = {
        id: workshop.id,
        name: String(formData.get('workshopName')),
        defis: draftDefis
    };
}

window.addAdminWorkshopChallenge = function() {
    syncAdminWorkshopDraftFromForm();
    if (adminWorkshopDraft.defis.length >= 10) {
        adminError = "Un atelier ne peut pas avoir plus de 10 défis.";
        render();
        return;
    }
    const id = `${adminWorkshopDraft.id}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
    adminWorkshopDraft.defis.push({ id, text: '', points: 5, color: 'lavender', rewardType: 'points', rewardText: '' });
    adminError = '';
    render();
};

window.removeAdminWorkshopChallenge = function(defiId) {
    syncAdminWorkshopDraftFromForm();
    if (adminWorkshopDraft.defis.length <= 1) {
        adminError = "Un atelier doit conserver au moins un défi.";
        render();
        return;
    }
    adminWorkshopDraft.defis = adminWorkshopDraft.defis.filter(defi => defi.id !== defiId);
    adminError = '';
    render();
};

window.toggleAdminRewardFields = function(defiId, rewardType) {
    const row = document.querySelector(`[data-admin-defi="${defiId}"]`);
    if (!row) return;
    const pointsField = row.querySelector('[data-reward-field="points"]');
    const giftField = row.querySelector('[data-reward-field="gift"]');
    if (!pointsField || !giftField) return;
    const isGift = rewardType === 'gift';
    pointsField.classList.toggle('hidden', isGift);
    pointsField.classList.toggle('block', !isGift);
    giftField.classList.toggle('hidden', !isGift);
    giftField.classList.toggle('block', isGift);
    pointsField.querySelector('input').disabled = isGift;
    pointsField.querySelector('input').required = !isGift;
    giftField.querySelector('input').disabled = !isGift;
    giftField.querySelector('input').required = isGift;
};

window.saveAdminWorkshop = async function(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    syncAdminWorkshopDraftFromForm();
    const workshop = ATELIERS.find(atelier => atelier.id === String(formData.get('workshopId')));
    if (!workshop) return;
    const name = String(formData.get('workshopName')).trim();
    if (!name || name.length > 80) {
        adminError = "Le nom de l'atelier doit contenir entre 1 et 80 caractères.";
        render();
        return;
    }
    try {
        const updated = getWorkshopSettings();
        updated[workshop.id] = {
            name,
            defis: adminWorkshopDraft.defis.map(defi => {
                const text = String(formData.get(`text_${defi.id}`)).trim();
                const rewardType = String(formData.get(`rewardType_${defi.id}`));
                const points = Number(formData.get(`points_${defi.id}`));
                const color = String(formData.get(`color_${defi.id}`));
                const rewardText = String(formData.get(`rewardText_${defi.id}`) || '').trim();
                if (!text || text.length > 160) {
                    throw new Error("Le texte de chaque défi doit contenir entre 1 et 160 caractères.");
                }
                if (rewardType === 'points' && (!Number.isInteger(points) || points < 1 || points > 100)) {
                    throw new Error("Les points doivent être un nombre entier entre 1 et 100.");
                }
                if (rewardType === 'gift' && (!rewardText || rewardText.length > 80)) {
                    throw new Error("La récompense cadeau doit contenir entre 1 et 80 caractères.");
                }
                if (!['points', 'gift'].includes(rewardType) || !Object.prototype.hasOwnProperty.call(CHALLENGE_COLORS, color)) {
                    throw new Error("Choisis un type de récompense et une couleur valides.");
                }
                return { id: defi.id, text, points: rewardType === 'gift' ? 0 : points, color, rewardType, rewardText };
            })
        };
        if (!updated[workshop.id].defis.length || updated[workshop.id].defis.length > 10) {
            throw new Error("Un atelier doit comporter entre 1 et 10 défis.");
        }
        await savePublicConfiguration({ workshops: updated });
        adminMessage = "L'atelier et ses défis ont été mis à jour.";
        adminError = '';
    } catch (error) {
        console.error("Enregistrement de l'atelier impossible :", error);
        adminError = error.message || "Enregistrement de l'atelier impossible.";
        adminMessage = '';
    }
    render();
};

window.selectAdminSeason = function(season) {
    if (!EVENT_INFO[season]) return;
    adminSelectedSeason = season;
    adminEventDraft = JSON.parse(JSON.stringify(appSettings.events[season]));
    render();
};

window.addAdminEventChallenge = function(level) {
    if (!LEVEL_KEYS.includes(level) || !adminEventDraft) return;
    if (adminEventDraft.levels[level].length >= 30) {
        adminError = "Limite de 30 énigmes par niveau atteinte.";
        render();
        return;
    }
    syncAdminEventDraftFromForm();
    adminEventDraft.levels[level].push({ atelierId: ATELIERS[0].id, answer: 0 });
    render();
};

window.removeAdminEventChallenge = function(level, index) {
    if (!LEVEL_KEYS.includes(level) || !adminEventDraft) return;
    syncAdminEventDraftFromForm();
    adminEventDraft.levels[level].splice(index, 1);
    render();
};

function syncAdminEventDraftFromForm() {
    const titleInput = document.querySelector('[name="eventTitle"]');
    const descriptionInput = document.querySelector('[name="eventDescription"]');
    if (titleInput) adminEventDraft.title = titleInput.value;
    if (descriptionInput) adminEventDraft.description = descriptionInput.value;
    LEVEL_KEYS.forEach(level => {
        adminEventDraft.levels[level] = adminEventDraft.levels[level].map((entry, index) => {
            const atelierInput = document.querySelector(`[name="atelier_${level}_${index}"]`);
            const answerInput = document.querySelector(`[name="answer_${level}_${index}"]`);
            return {
                atelierId: atelierInput ? atelierInput.value : entry.atelierId,
                answer: answerInput ? Number(answerInput.value) : entry.answer
            };
        });
    });
}

window.saveAdminEvent = async function(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    syncAdminEventDraftFromForm();
    const title = String(formData.get('eventTitle')).trim();
    const description = String(formData.get('eventDescription')).trim();
    adminEventDraft.title = title;
    adminEventDraft.description = description;
    if (!title || title.length > 100 || description.length > 300) {
        adminError = "Le titre (1 à 100 caractères) et la description (300 caractères maximum) sont requis.";
        render();
        return;
    }
    const levels = {};
    for (const level of LEVEL_KEYS) {
        const existingEntries = adminEventDraft.levels[level];
        levels[level] = [];
        const seenWorkshops = new Set();
        for (let index = 0; index < existingEntries.length; index += 1) {
            const atelierId = String(formData.get(`atelier_${level}_${index}`));
            const answer = Number(formData.get(`answer_${level}_${index}`));
            if (!ATELIERS.some(atelier => atelier.id === atelierId) || !Number.isFinite(answer)) {
                adminError = "Chaque énigme doit être associée à un atelier et à une réponse numérique.";
                render();
                return;
            }
            if (seenWorkshops.has(atelierId)) {
                adminError = "Un même atelier ne peut apparaître qu'une fois par niveau.";
                render();
                return;
            }
            seenWorkshops.add(atelierId);
            levels[level].push({ atelierId, answer });
        }
    }
    try {
        const events = {
            ...appSettings.events,
            [adminSelectedSeason]: { title, description, levels }
        };
        await savePublicConfiguration({ events });
        adminMessage = `Le défi ${EVENT_INFO[adminSelectedSeason].label} a été publié.`;
        adminError = '';
    } catch (error) {
        console.error("Enregistrement du défi saisonnier impossible :", error);
        adminError = "Enregistrement impossible. Vérifie les règles Firestore admin.";
        adminMessage = '';
    }
    render();
};
