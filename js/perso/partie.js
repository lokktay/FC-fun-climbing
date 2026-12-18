'use strict';
// Cœur des parties personnalisées : transforme les choix faits dans creer.html en un code
// de chiffres placé après le « # » de l'adresse (donc dans le QR code), et inversement.
// Rien n'est envoyé ni stocké sur un serveur : tout le jeu personnalisé est dans le lien.
//
// Une partie (« config ») :
// - lutins  : { j:'l', salle, titre, intro, recompense, etapes:[ids dans l'ordre], d:{id:{champ:texte}} }
// - enquête : { j:'e', salle, titre, intro, mdp, astuce, cachette,
//               equipe:[[nom, peau, cheveux, coiffure]], coupable:index,
//               lieux:[ids], libres:[ids], d:{id:{champ:texte}}, l:{id:{champ:texte}} }
//   « d » : textes changés des défis d'origine · « l » : textes des défis libres.
// Un champ vide ou absent garde le texte de départ (js/perso/base-*.js).

const PERSO_JEUX = {
    l: { prefixe: '1', page: 'partie-lutins.html', titre: 'La mission des lutins farceurs' },
    e: { prefixe: '2', page: 'partie-enquete.html', titre: 'Le sabotage du traîneau' }
};

// Couleurs des portraits. Le lien ne contient que leur numéro : ajouter à la fin, ne pas réordonner.
const PERSO_PEAUX = ['#F5D0B0', '#F2C9A0', '#E8B48A', '#C98E63', '#9A6240', '#6B4226'];
const PERSO_CHEVEUX = ['#3B2A1E', '#16110E', '#6B4423', '#A0522D', '#C8923A', '#E9CF7A', '#9CA3AF', '#D9480F'];
const PERSO_COIFFURES = ['court', 'long', 'chignon', 'boucles', 'rase', 'queue'];

const PERSO_EQUIPE_MIN = 3;
const PERSO_EQUIPE_MAX = 14;
const PERSO_LIEUX_MIN = 3;

// Mots de passe proposés selon le nombre de lieux.
const PERSO_MOTS = { 3: 'BAC', 4: 'MURS', 5: 'CORDE', 6: 'PRISES', 7: 'DEGAINE', 8: 'BAUDRIER', 9: 'CHAUSSONS' };
const PERSO_CACHETTE = 'dans le bac des chaussons';
const PERSO_ASTUCE = 'c’est un mot que tout grimpeur connaît…';

// --- Champs modifiables -------------------------------------------------------------
// chemin : où se trouve le texte dans les données du jeu. Sert à la fois à afficher le
// texte de départ dans l'éditeur et à appliquer celui de la partie.
const PERSO_CHAMPS_ETAPE = [
    { cle: 'titre', chemin: 'titre', nom: 'Titre du défi', max: 60 },
    { cle: 'mission', chemin: 'mission', nom: 'La mission (ce qu’il faut faire en vrai)', max: 400, long: true },
    { cle: 'histoire', chemin: 'histoire', nom: 'L’histoire (la bêtise du lutin)', max: 400, long: true },
    { cle: 'cachette', chemin: 'cachette', nom: 'Où est caché le grelot ?', max: 150 },
    { cle: 'bravo', chemin: 'bravo', nom: 'Message de bravo', max: 200 }
];

const PERSO_CHAMPS_LIEU = [
    { cle: 'titre', chemin: 'titre', nom: 'Titre du défi', max: 60 },
    { cle: 'accroche', chemin: 'accroche', nom: 'L’histoire', max: 500, long: true },
    { cle: 'consigne', chemin: 'grimpe.consigne', nom: 'Consigne pour le grimpeur', max: 400, long: true },
    { cle: 'mission', chemin: 'enigme.enVrai', nom: 'La mission (ce qu’il faut faire en vrai)', max: 500, long: true },
    { cle: 'r1', chemin: 'enigme.apprentis.reponse', nom: 'Réponse des 6 – 9 ans', max: 24, supports: ['message', 'telegramme'] },
    { cle: 'r2', chemin: 'enigme.agents.reponse', nom: 'Réponse des 10 ans et plus', max: 24, supports: ['message', 'telegramme'] },
    { cle: 'r', chemin: 'enigme.apprentis.reponse', nom: 'Mot caché sur les boules', max: 10, supports: ['boules'] },
    { cle: 'materiel', chemin: 'enigme.materiel', nom: 'Matériel à installer (pour les moniteurs)', max: 500, long: true },
    { cle: 'indice', chemin: 'indice.apprentis', nom: 'L’indice gagné', max: 500, long: true }
];

const PERSO_CHAMPS_LIBRE = [
    { cle: 'titre', nom: 'Titre du défi', max: 60, exemple: 'Ex. : Le pont de singe', requis: true },
    { cle: 'accroche', nom: 'L’histoire (facultatif)', max: 500, long: true, exemple: 'Ex. : Le voleur s’est enfui par le pont de singe…' },
    { cle: 'mission', nom: 'La mission (ce qu’il faut faire en vrai)', max: 500, long: true, exemple: 'Ex. : Traversez le pont et comptez les cloches accrochées dessous.', requis: true },
    { cle: 'materiel', nom: 'Matériel à installer (facultatif, pour les moniteurs)', max: 500, long: true },
    { cle: 'q1', nom: 'Question', max: 250, exemple: 'Ex. : Combien y a-t-il de cloches ?', requis: true },
    { cle: 'r1', nom: 'Bonne réponse', max: 30, exemple: 'Ex. : 12', requis: true },
    { cle: 'w1', nom: 'Mauvaises réponses, séparées par des virgules (facultatif : affiche un choix)', max: 150, exemple: 'Ex. : 8, 10, 15' },
    { cle: 'q2', nom: 'Question des 10 ans et plus (facultatif : sinon, la même)', max: 250 },
    { cle: 'r2', nom: 'Bonne réponse des 10 ans et plus', max: 30 },
    { cle: 'w2', nom: 'Mauvaises réponses des 10 ans et plus (facultatif)', max: 150 },
    { cle: 'aide', nom: 'Coup de pouce (facultatif)', max: 300 },
    { cle: 'indice', nom: 'L’indice gagné', max: 500, long: true }
];

function persoChampsLieu(lieu) {
    return PERSO_CHAMPS_LIEU.filter(champ => (!champ.supports || champ.supports.includes(lieu.enigme.support))
        && (champ.cle !== 'consigne' || lieu.type === 'mur'));
}

function persoLire(objet, chemin) {
    return chemin.split('.').reduce((valeur, cle) => (valeur ? valeur[cle] : undefined), objet) || '';
}

function persoEcrire(objet, chemin, valeur) {
    const cles = chemin.split('.');
    const derniere = cles.pop();
    cles.reduce((noeud, cle) => noeud[cle], objet)[derniere] = valeur;
}

// --- Nettoyage ------------------------------------------------------------------------
// Le lien peut avoir été fabriqué par n'importe qui : on ne garde que les champs connus,
// et aucun caractère qui permettrait d'insérer du HTML dans la page.
function persoTexte(valeur, max) {
    return String(valeur === undefined || valeur === null ? '' : valeur)
        .replace(/[<>`]/g, '')
        .replace(/"([^"]*)"/g, '« $1 »')
        .replace(/"/g, '')
        .replace(/'/g, '’')
        .slice(0, max);
}

function persoTextes(brut, champs) {
    const propre = {};
    champs.forEach(({ cle, max }) => {
        const texte = persoTexte(brut && brut[cle], max);
        if (texte.trim()) propre[cle] = texte;
    });
    return propre;
}

function persoIds(brut, permis) {
    return Array.isArray(brut) ? [...new Set(brut)].filter(id => permis.includes(id)) : null;
}

function persoIndex(valeur, taille) {
    return Number.isInteger(valeur) && valeur >= 0 && valeur < taille ? valeur : 0;
}

function persoNettoyer(brut) {
    const source = brut && typeof brut === 'object' ? brut : {};
    const commun = {
        salle: persoTexte(source.salle, 40),
        titre: persoTexte(source.titre, 50),
        intro: persoTexte(source.intro, 1200)
    };
    if (source.j === 'l') {
        const ids = NOEL_CHAPITRES.map(etape => etape.id);
        const d = {};
        ids.forEach(id => {
            const origine = (source.d && source.d[id]) || {};
            const textes = persoTextes(origine, PERSO_CHAMPS_ETAPE);
            if (Object.keys(NOEL_LUTINS).includes(origine.lutin)) textes.lutin = origine.lutin;
            if (origine.fixe) textes.fixe = 1;
            if (Object.keys(textes).length) d[id] = textes;
        });
        return { j: 'l', ...commun, recompense: persoTexte(source.recompense, 200), etapes: persoIds(source.etapes, ids) || ids, d };
    }
    const ids = ENQ_LIEUX.map(lieu => lieu.id);
    const lieux = persoIds(source.lieux, ids) || ids;
    const d = {};
    const l = {};
    ENQ_LIEUX.forEach(lieu => {
        const origine = persoTextes(source.d && source.d[lieu.id], persoChampsLieu(lieu));
        const brutLibre = (source.l && source.l[lieu.id]) || {};
        const libre = persoTextes(brutLibre, PERSO_CHAMPS_LIBRE);
        if (['mur', 'sol'].includes(brutLibre.type)) libre.type = brutLibre.type;
        if (Object.keys(origine).length) d[lieu.id] = origine;
        if (Object.keys(libre).length) l[lieu.id] = libre;
    });
    const equipe = (Array.isArray(source.equipe) ? source.equipe : []).slice(0, PERSO_EQUIPE_MAX).filter(Array.isArray)
        .map(([nom, peau, cheveux, coiffure]) => [
            persoTexte(nom, 20),
            persoIndex(peau, PERSO_PEAUX.length),
            persoIndex(cheveux, PERSO_CHEVEUX.length),
            persoIndex(coiffure, PERSO_COIFFURES.length)
        ]);
    return {
        j: 'e',
        ...commun,
        mdp: persoTexte(source.mdp, 20),
        astuce: persoTexte(source.astuce, 120),
        cachette: persoTexte(source.cachette, 80),
        equipe,
        coupable: persoIndex(source.coupable, equipe.length),
        lieux: ids.filter(id => lieux.includes(id)),
        libres: persoIds(source.libres, ids) || [],
        d,
        l
    };
}

// Ne garde que ce qui est utile au jeu, pour un QR code le plus petit possible.
function persoReduire(config) {
    const court = persoNettoyer(config);
    const actifs = court.j === 'l' ? court.etapes : court.lieux;
    const garder = (textes, filtre) => Object.fromEntries(Object.entries(textes).filter(([id]) => actifs.includes(id) && filtre(id)));
    if (court.j === 'l') {
        court.d = garder(court.d, () => true);
        if (actifs.join() === NOEL_CHAPITRES.map(etape => etape.id).join()) delete court.etapes;
    } else {
        court.libres = court.libres.filter(id => actifs.includes(id));
        court.d = garder(court.d, id => !court.libres.includes(id));
        court.l = garder(court.l, id => court.libres.includes(id));
        if (actifs.length === ENQ_LIEUX.length) delete court.lieux;
    }
    Object.keys(court).forEach(cle => {
        const valeur = court[cle];
        if (valeur === '' || (typeof valeur === 'object' && !Object.keys(valeur).length)) delete court[cle];
    });
    return court;
}

// --- Code du lien ---------------------------------------------------------------------
// Texte compressé, puis écrit en chiffres : c'est ce qui prend le moins de place dans un
// QR code. Le premier chiffre indique le jeu (1 : lutins, 2 : enquête).
function persoEncoder(config) {
    const court = persoReduire(config);
    const octets = fflate.deflateSync(fflate.strToU8(JSON.stringify(court)), { level: 9, dictionary: fflate.strToU8(PERSO_DICO[court.j]) });
    const hexa = Array.from(octets, octet => octet.toString(16).padStart(2, '0')).join('');
    return PERSO_JEUX[court.j].prefixe + BigInt(`0x1${hexa}`).toString();
}

// Renvoie null si le code est absent ou abîmé.
function persoDecoder(code) {
    try {
        const chiffres = String(code || '').replace(/^#/, '');
        const jeu = Object.keys(PERSO_JEUX).find(cle => PERSO_JEUX[cle].prefixe === chiffres[0]);
        if (!jeu || !/^\d{6,20000}$/.test(chiffres)) return null;
        const hexa = BigInt(chiffres.slice(1)).toString(16).slice(1);
        if (hexa.length % 2) return null;
        const octets = Uint8Array.from(hexa.match(/../g), paire => parseInt(paire, 16));
        const brut = JSON.parse(fflate.strFromU8(fflate.inflateSync(octets, { dictionary: fflate.strToU8(PERSO_DICO[jeu]) })));
        return brut.j === jeu ? persoNettoyer(brut) : null;
    } catch (error) {
        console.warn('Code de partie illisible :', error);
        return null;
    }
}

// --- Application aux données du jeu ---------------------------------------------------
function persoMajuscules(valeur) {
    return String(valeur).toUpperCase().replace(/Œ/g, 'OE').replace(/Æ/g, 'AE').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function persoLettres(valeur) {
    return persoMajuscules(valeur).replace(/[^A-Z]/g, '');
}

// Applique une fonction à tous les textes d'un objet (sur place).
function persoParcourir(objet, transforme) {
    Object.keys(objet).forEach(cle => {
        if (typeof objet[cle] === 'string') objet[cle] = transforme(objet[cle]);
        else if (objet[cle] && typeof objet[cle] === 'object') persoParcourir(objet[cle], transforme);
    });
    return objet;
}

// Remplace {cle} par sa valeur ; les mots inconnus ({heure}, {nom}…) sont laissés au moteur.
function persoRemplir(objet, valeurs) {
    return persoParcourir(objet, texte => texte.replace(/\{([a-z]+\d*)\}/g, (tout, cle) => (cle in valeurs ? valeurs[cle] : tout)));
}

function persoSalle(objet, salle) {
    return persoParcourir(objet, texte => texte.replace(/Climb Up/g, () => salle));
}

function persoParagraphes(texte) {
    return texte.split(/\n+/).map(ligne => ligne.trim()).filter(Boolean);
}

function persoAppliquerLutins(config) {
    const base = Object.fromEntries(NOEL_CHAPITRES.map(etape => [etape.id, etape]));
    NOEL_CHAPITRES = config.etapes.map(id => {
        const etape = base[id];
        const textes = config.d[id] || {};
        PERSO_CHAMPS_ETAPE.forEach(champ => {
            if (textes[champ.cle]) persoEcrire(etape, champ.chemin, textes[champ.cle]);
        });
        // La scène animée montre le lutin d'origine : si le lutin change, on affiche son portrait.
        if (textes.fixe || (textes.lutin && textes.lutin !== etape.lutin)) etape.sansScene = true;
        if (textes.lutin) etape.lutin = textes.lutin;
        return etape;
    });
    if (config.titre) NOEL_INTRO.titre = config.titre;
    if (config.intro) NOEL_INTRO.texte = persoParagraphes(config.intro);
    if (config.recompense) NOEL_FIN.accueil = config.recompense;
    [NOEL_INTRO, NOEL_FIN, NOEL_CHAPITRES].forEach(objet => {
        persoSalle(objet, config.salle);
        persoRemplir(objet, { nombre: String(NOEL_CHAPITRES.length) });
    });
    NOEL_VOIX.active = false;
}

function persoListe(noms) {
    return noms.length < 2 ? noms.join('') : `${noms.slice(0, -1).join(', ')} et ${noms[noms.length - 1]}`;
}

// Personnages ajoutés quand l'équipe est trop petite pour remplir tous les lieux.
const PERSO_FIGURANTS = ['le lutin Flocon', 'la lutine Cannelle', 'le lutin Biscuit', 'la lutine Guimauve', 'le lutin Tricot', 'la lutine Clochette'];

// Le coupable a toujours le bonnet et le badge étoile (les deux preuves du jeu).
const PERSO_TENUES = [
    ['bonnet', 'sapin'], ['renne', 'etoile'], ['aucun', 'flocon'], ['bonnet', 'etoile'], ['renne', 'sapin'],
    ['aucun', 'etoile'], ['bonnet', 'flocon'], ['renne', 'flocon'], ['aucun', 'sapin']
];

// Mêmes espaces insécables que enqEscape (js/enquete/jeux.js) : sans cela, une réponse à
// choix comme « 20 h 30 » ne serait pas reconnue par le moteur.
function persoInsecable(texte) {
    return texte.replace(/ ([!?:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/(\d) h (\d)/g, '$1\u00a0h\u00a0$2');
}

// Question d'un défi libre : choix s'il y a des mauvaises réponses, sinon nombre ou mot.
function persoQuestion(question, reponse, mauvaises, aide) {
    const bonne = reponse.trim();
    const choix = String(mauvaises || '').split(',').map(mot => mot.trim())
        .filter(mot => mot && mot.toLowerCase() !== bonne.toLowerCase());
    if (choix.length) {
        const tous = [...new Set([bonne, ...choix])].sort((a, b) => a.localeCompare(b, 'fr', { numeric: true }));
        return { question, type: 'choix', choix: tous, reponse: bonne, aide };
    }
    return { question, type: /^\d+$/.test(bonne) ? 'nombre' : 'mot', reponse: bonne, aide };
}

function persoDefiLibre(lieu, textes) {
    const titre = textes.titre || lieu.titre;
    const premiere = persoQuestion(textes.q1 || '', textes.r1 || '', textes.w1, textes.aide || '');
    const libre = {
        id: lieu.id,
        type: textes.type || lieu.type,
        icone: lieu.icone,
        titre,
        temoin: lieu.temoin,
        accroche: textes.accroche || 'Un indice se cache ici. Relevez le défi pour l’obtenir !',
        enigme: {
            titre,
            enVrai: textes.mission || '',
            materiel: textes.materiel || textes.mission || '',
            apprentis: premiere,
            agents: textes.q2 && textes.r2
                ? persoQuestion(textes.q2, textes.r2, textes.w2, textes.aide || '')
                : persoQuestion(textes.q1 || '', textes.r1 || '', textes.w1, textes.aide || '')
        },
        indice: { ...lieu.indice }
    };
    if (libre.type === 'mur') libre.grimpe = { ...ENQ_GRIMPE };
    if (lieu.indiceLibre) {
        libre.indice.apprentis = lieu.indiceLibre;
        libre.indice.agents = lieu.indiceLibre;
    }
    return libre;
}

function persoAppliquerEnquete(config) {
    ENQ_SUSPECTS = config.equipe.map(([nom, peau, cheveux, coiffure], index) => {
        const rang = index - (index > config.coupable ? 1 : 0);
        const [tete, badge] = index === config.coupable ? ['bonnet', 'etoile'] : PERSO_TENUES[rang % PERSO_TENUES.length];
        return {
            id: `m${index}`,
            nom: nom.trim(),
            tete,
            badge,
            manie: '',
            look: { peau: PERSO_PEAUX[peau], cheveux: PERSO_CHEVEUX[cheveux], coiffure: PERSO_COIFFURES[coiffure] }
        };
    });
    ENQ_COUPABLE = `m${config.coupable}`;
    ENQ_MOT_DE_PASSE = persoLettres(config.mdp.trim() || PERSO_MOTS[config.lieux.length]);

    ENQ_LIEUX = ENQ_LIEUX.filter(lieu => config.lieux.includes(lieu.id)).map(lieu => {
        const libre = config.libres.includes(lieu.id);
        const textes = (libre ? config.l[lieu.id] : config.d[lieu.id]) || {};
        const resultat = libre ? persoDefiLibre(lieu, textes) : lieu;
        if (!libre) {
            persoChampsLieu(lieu).forEach(champ => {
                if (textes[champ.cle]) persoEcrire(lieu, champ.chemin, textes[champ.cle]);
            });
            // Les boules portent un seul mot, le même pour les deux niveaux.
            if (textes.r) lieu.enigme.agents.reponse = textes.r;
        }
        if (textes.indice) {
            resultat.indice.apprentis = textes.indice;
            resultat.indice.agents = textes.indice;
        }
        return resultat;
    });

    // Chaque innocent reçoit exactement un alibi : il ne reste toujours que le coupable.
    const alibis = ENQ_LIEUX.filter(lieu => lieu.indice.type === 'alibi');
    alibis.forEach(lieu => { lieu.indice.innocente = []; });
    ENQ_SUSPECTS.filter(suspect => suspect.id !== ENQ_COUPABLE).forEach((suspect, index) => {
        alibis[index % alibis.length].indice.innocente.push(suspect.id);
    });

    const figurants = [...PERSO_FIGURANTS];
    const communs = { cachette: config.cachette.trim() || PERSO_CACHETTE };
    const noms = innocentes => {
        const presents = innocentes.length
            ? ENQ_SUSPECTS.filter(suspect => innocentes.includes(suspect.id)).map(suspect => suspect.nom)
            : [figurants.shift()];
        const absents = ENQ_SUSPECTS.filter(suspect => !innocentes.includes(suspect.id)).map(suspect => suspect.nom);
        const valeurs = { qui: persoListe(presents), un: presents[0] };
        [...absents, ...PERSO_FIGURANTS.slice(-3)].slice(0, 3).forEach((nom, index) => { valeurs[`autre${index + 1}`] = nom; });
        for (let index = 0; index < 11; index += 1) valeurs[`membre${index + 1}`] = absents[index % absents.length];
        return valeurs;
    };
    ENQ_LIEUX.forEach(lieu => {
        const valeurs = { ...communs, ...(lieu.indice.type === 'alibi' ? noms(lieu.indice.innocente) : {}) };
        if (lieu.enigme.support === 'boules') valeurs.lettres = String(persoLettres(lieu.enigme.apprentis.reponse).length);
        persoSalle(lieu, config.salle);
        persoRemplir(lieu, valeurs);
        if (lieu.enigme.support === 'etiquettes') persoRemplir(ENQ_ETIQUETTES, valeurs);
        if (lieu.enigme.support === 'registre') persoRemplir(ENQ_REGISTRE, valeurs);
        [lieu.enigme.apprentis, lieu.enigme.agents].filter(question => question.type === 'choix').forEach(question => {
            question.choix = question.choix.map(persoInsecable);
            question.reponse = persoInsecable(question.reponse);
        });
    });

    if (config.titre) ENQ_INTRO.titre = config.titre;
    if (config.intro) ENQ_INTRO.texte = persoParagraphes(config.intro);
    [ENQ_INTRO, ENQ_REGLES, ENQ_FIN].forEach(objet => {
        persoSalle(objet, config.salle);
        persoRemplir(objet, communs);
    });
}

function persoAppliquer(config) {
    if (config.j === 'l') persoAppliquerLutins(config);
    else persoAppliquerEnquete(config);
}

// --- Vérification ---------------------------------------------------------------------
// Liste de { texte, lieu } : ce qui empêcherait de jouer. Vide : la partie est jouable.
function persoErreurs(brut) {
    const config = persoNettoyer(brut);
    const erreurs = [];
    const signaler = (texte, lieu = '') => erreurs.push({ texte, lieu });
    if (!config.salle.trim()) signaler('Indiquez le nom de votre salle.');
    if (config.j === 'l') {
        if (!config.etapes.length) signaler('Gardez au moins un défi.');
        return erreurs;
    }
    const noms = config.equipe.map(([nom]) => nom.trim());
    if (noms.length < PERSO_EQUIPE_MIN) signaler(`Il faut au moins ${PERSO_EQUIPE_MIN} suspects.`);
    if (noms.some(nom => !nom)) signaler('Chaque suspect doit avoir un prénom (ou supprimez la ligne vide).');
    else if (new Set(noms.map(persoMajuscules)).size !== noms.length) signaler('Deux suspects ont le même prénom : ajoutez une initiale.');
    const lieux = ENQ_LIEUX.filter(lieu => config.lieux.includes(lieu.id));
    if (lieux.length < PERSO_LIEUX_MIN) signaler(`Gardez au moins ${PERSO_LIEUX_MIN} défis.`);
    if (!lieux.some(lieu => lieu.indice.type === 'alibi')) signaler('Gardez au moins un défi « alibi » : sans alibi, on ne peut innocenter personne.');
    const mdp = config.mdp.trim();
    if (mdp && persoLettres(mdp).length !== lieux.length) signaler(`Le mot de passe doit avoir ${lieux.length} lettres (une par défi) : « ${mdp} » en a ${persoLettres(mdp).length}.`);

    lieux.forEach(lieu => {
        const libre = config.libres.includes(lieu.id);
        const textes = (libre ? config.l[lieu.id] : config.d[lieu.id]) || {};
        const titre = textes.titre || lieu.titre;
        const probleme = texte => signaler(`${titre} : ${texte}`, lieu.id);
        if (textes.indice && lieu.indice.type === 'alibi' && !textes.indice.includes('{qui}')) probleme('l’indice doit contenir {qui}, qui sera remplacé par les prénoms des innocents.');
        if (!libre) {
            // Ces réponses sont imprimées lettre par lettre (dessins, morse ou boules).
            ['r1', 'r2', 'r'].filter(cle => textes[cle]).forEach(cle => {
                if (!/^[A-Z ]+$/.test(persoMajuscules(textes[cle])) || persoLettres(textes[cle]).length < 2) probleme(`la réponse « ${textes[cle]} » ne doit contenir que des lettres (2 au minimum).`);
            });
            return;
        }
        PERSO_CHAMPS_LIBRE.filter(champ => champ.requis && !textes[champ.cle]).forEach(champ => probleme(`remplissez « ${champ.nom} ».`));
        if (Boolean(textes.q2) !== Boolean(textes.r2)) probleme('pour les 10 ans et plus, il faut la question ET la réponse.');
        ['r1', 'r2'].filter(cle => textes[cle]).forEach(cle => {
            if (!/[A-Z0-9]/.test(persoMajuscules(textes[cle]))) probleme(`la réponse « ${textes[cle]} » doit contenir des lettres ou des chiffres.`);
        });
    });
    return erreurs;
}
