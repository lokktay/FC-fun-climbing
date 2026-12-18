'use strict';
// QR code d'une partie personnalisée (creer.html et impressions/partie.html).

// Au-delà de ces tailles (nombre de carrés par côté), le QR code devient difficile à scanner.
const PERSO_QR_FACILE = 97;
const PERSO_QR_MOYEN = 137;

// « racine » : adresse du dossier du site. Renvoie le lien que les joueurs ouvrent.
function persoLien(racine, jeu, code) {
    return `${new URL(PERSO_JEUX[jeu].page, racine).href}#${code}`;
}

// Renvoie { taille, sombre(ligne, colonne) }, ou null si le lien est trop long pour un QR code.
// Le code est écrit en mode « chiffres », bien plus compact que le texte.
function persoQr(lien) {
    const coupe = lien.indexOf('#') + 1;
    const essayer = niveau => {
        try {
            const qr = qrcode(0, niveau);
            qr.addData(lien.slice(0, coupe), 'Byte');
            qr.addData(lien.slice(coupe), 'Numeric');
            qr.make();
            return { taille: qr.getModuleCount(), sombre: (ligne, colonne) => qr.isDark(ligne, colonne) };
        } catch (error) {
            return null;
        }
    };
    // Niveau M : résiste mieux aux taches. Pour les gros codes, L donne des carrés plus grands.
    const solide = essayer('M');
    return solide && solide.taille <= PERSO_QR_FACILE ? solide : essayer('L');
}

function persoQrSvg(qr, couleur = '#1B1B1B') {
    const marge = 4;
    let trace = '';
    for (let ligne = 0; ligne < qr.taille; ligne += 1) {
        for (let colonne = 0; colonne < qr.taille; colonne += 1) {
            if (qr.sombre(ligne, colonne)) trace += `M${colonne} ${ligne}h1v1h-1z`;
        }
    }
    const cote = qr.taille + marge * 2;
    return `<svg class="qr" role="img" aria-label="QR code du jeu" viewBox="${-marge} ${-marge} ${cote} ${cote}" shape-rendering="crispEdges"><rect x="${-marge}" y="${-marge}" width="${cote}" height="${cote}" fill="#fff"/><path d="${trace}" fill="${couleur}"/></svg>`;
}

// Image PNG (data URL), pour coller le QR code dans un document ou une affiche.
function persoQrPng(qr) {
    const marge = 4;
    const pas = Math.max(8, Math.ceil(1200 / (qr.taille + marge * 2)));
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = (qr.taille + marge * 2) * pas;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#000';
    for (let ligne = 0; ligne < qr.taille; ligne += 1) {
        for (let colonne = 0; colonne < qr.taille; colonne += 1) {
            if (qr.sombre(ligne, colonne)) ctx.fillRect((colonne + marge) * pas, (ligne + marge) * pas, pas, pas);
        }
    }
    return canvas.toDataURL('image/png');
}
