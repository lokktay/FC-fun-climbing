'use strict';
// Adapte les documents de imprimer.js à une partie personnalisée : QR code vers la partie,
// nom de la salle, titre du jeu. imprimer.js n'est pas modifié ; on refait son rendu ici.

function persoEchapper(texte) {
    return String(texte).replace(/&/g, '&amp;');
}

document.addEventListener('DOMContentLoaded', () => {
    if (!PERSO_OK) return;
    const { j } = PERSO_PARTIE;
    const titre = persoEchapper(PERSO_PARTIE.titre || PERSO_JEUX[j].titre);
    const salle = persoEchapper(PERSO_PARTIE.salle);
    const cachette = persoEchapper(PERSO_PARTIE.cachette || PERSO_CACHETTE);

    const qr = persoQr(persoLien(new URL('../', location.href), j, PERSO_CODE));
    window.qrSvg = (adresse, couleur) => (qr ? persoQrSvg(qr, couleur) : '<p>Lien trop long pour un QR code.</p>');

    // Les textes écrits en dur dans imprimer.js. Le titre passe avant le nom de la salle.
    const remplacements = [
        ['Le sabotage<br>du traîneau', titre],
        ['La mission des<br>lutins farceurs', titre],
        ['Le sabotage du traîneau', titre],
        ['La mission des lutins farceurs', titre],
        ['École d\'escalade', salle],
        ['dans le bac des chaussons', cachette],
        ['6 – 13 ans', '6 – 18 ans'],
        ['imprimer.html?doc=enquete-badges', 'document « Badges »'],
        ['noel-enquete.html?moniteurs', 'bouton « Solutions » de la page de création'],
        [' Sur le mur : enveloppes au relais, sapin en corde, pistes d’empreintes, pochettes de la lettre et pages du registre, installés sans gêner', ' Tout ce qui est sur le mur est installé sans gêner'],
        ['Climb Up', salle]
    ];
    const pages = document.getElementById('pages');
    // Un document de l'autre jeu n'aurait pas de sens pour cette partie.
    const permis = j === 'l' ? !printDoc.includes('enquete') : printDoc.includes('enquete');
    const rendu = PRINT_DOCS[permis && printDoc in PRINT_DOCS ? printDoc : j === 'l' ? 'affiche-noel' : 'affiche-enquete'];
    pages.innerHTML = remplacements.reduce((html, [avant, apres]) => html.split(avant).join(apres), rendu());
    if (!pages.innerHTML) pages.innerHTML = '<section class="page page--dossier"><h1 class="dossier-title">Rien à imprimer ici</h1><p class="dossier-intro">Tous les défis de cette partie sont des défis libres : le matériel à préparer est sur la fiche des moniteurs.</p></section>';
    document.body.classList.toggle('qr-dense', Boolean(qr) && qr.taille > 69);
    document.body.classList.toggle('grande-equipe', j === 'e' && PERSO_PARTIE.equipe.length > 12);
});
