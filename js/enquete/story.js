'use strict';
// Jeu « Le sabotage du traîneau » (goûter de Noël, jeunes de 6 à 13 ans).
// TOUS LES TEXTES ET RÉGLAGES DE L'ENQUÊTE SONT ICI : on peut les modifier librement.
// Dans les textes, utiliser l'apostrophe typographique ’ (pas besoin d'échappement).
// Après une modification, ouvrir noel-enquete.html?moniteurs : la page vérifie que
// l'enquête a toujours une seule solution et affiche tous les codes.

const ENQ_HEURE_CRIME = '23 h 40';

// Le mot de passe final : une lettre par lieu, dans l'ordre du tableau ENQ_LIEUX
// (il faut donc autant de lettres que de lieux). C'est là que sont cachés les cristaux.
const ENQ_MOT_DE_PASSE = 'CHAUSSONS';

// Le coupable (id d'un suspect). Il doit être présent le jour J, idéalement à l'accueil.
// Ses accessoires doivent correspondre aux preuves (champ « critere » des lieux),
// et aucun alibi ne doit l'innocenter : la page ?moniteurs le vérifie.
const ENQ_COUPABLE = 'pierrek';

// Accessoires portés par les moniteurs le jour J.
// Pas d'écharpe ni de guirlande autour du cou : ça peut se prendre dans le système d'assurage.
const ENQ_ACCESSOIRES = {
    tete: {
        bonnet: { nom: 'un bonnet rouge de Père Noël', court: 'Bonnet rouge', emoji: '🎅' },
        lutin: { nom: 'un bonnet vert de lutin', court: 'Bonnet vert', emoji: '🧝' },
        aucun: { nom: 'rien sur la tête', court: 'Tête nue', emoji: '🙂' }
    },
    badge: {
        etoile: { nom: 'un badge étoile', court: 'Étoile', emoji: '⭐' },
        sapin: { nom: 'un badge sapin', court: 'Sapin', emoji: '🎄' },
        flocon: { nom: 'un badge flocon', court: 'Flocon', emoji: '❄️' }
    }
};

// Les suspects : l'équipe des moniteurs.
// - tete / badge : accessoires du jour J (voir ENQ_ACCESSOIRES)
// - photo        : (facultatif) photo du moniteur, par exemple 'img/moniteurs/alex.jpg'. Elle
//                  remplace le portrait dessiné ; le badge est ajouté dessus tout seul. Ce que
//                  le moniteur porte sur la tête en photo doit correspondre à « tete ».
// - manie        : petite phrase rigolote affichée sur la fiche ('' = rien)
// - look         : le portrait dessiné (peau, cheveux, coiffure : court, long, chignon,
//                  boucles, rase, queue), à ajuster pour que chacun se reconnaisse.
const ENQ_SUSPECTS = [
    { id: 'alex', nom: 'Alex', tete: 'bonnet', badge: 'sapin', photo: 'img/moniteurs/alex.jpg', manie: '', look: { peau: '#F2C9A0', cheveux: '#3B2A1E', coiffure: 'court' } },
    { id: 'antoine', nom: 'Antoine', tete: 'bonnet', badge: 'etoile', photo: 'img/moniteurs/antoine.jpg', manie: '', look: { peau: '#E8B48A', cheveux: '#6B4423', coiffure: 'boucles' } },
    { id: 'arthur', nom: 'Arthur', tete: 'aucun', badge: 'etoile', photo: 'img/moniteurs/arthur.jpg', manie: '', look: { peau: '#F5D0B0', cheveux: '#C8923A', coiffure: 'court' } },
    { id: 'cassandra', nom: 'Cassandra', tete: 'lutin', badge: 'etoile', photo: 'img/moniteurs/cassandra.jpg', manie: '', look: { peau: '#C98E63', cheveux: '#2A1B12', coiffure: 'long' } },
    { id: 'francky', nom: 'Francky', tete: 'aucun', badge: 'sapin', photo: 'img/moniteurs/francky.jpg', manie: '', look: { peau: '#F2C9A0', cheveux: '#4A4A4A', coiffure: 'rase' } },
    { id: 'gaspard', nom: 'Gaspard', tete: 'lutin', badge: 'sapin', photo: 'img/moniteurs/gaspard.jpg', manie: '', look: { peau: '#F5D0B0', cheveux: '#8B5A2B', coiffure: 'boucles' } },
    { id: 'josephine', nom: 'Joséphine', tete: 'bonnet', badge: 'etoile', photo: 'img/moniteurs/josephine.jpg', manie: '', look: { peau: '#EBC09A', cheveux: '#A0522D', coiffure: 'chignon' } },
    { id: 'matthieu', nom: 'Matthieu', tete: 'aucun', badge: 'flocon', photo: 'img/moniteurs/matthieu.jpg', manie: '', look: { peau: '#F2C9A0', cheveux: '#2A1B12', coiffure: 'court' } },
    { id: 'pierret', nom: 'Pierre T', tete: 'aucun', badge: 'flocon', photo: 'img/moniteurs/pierret.jpg', manie: '', look: { peau: '#E8B48A', cheveux: '#5B3A1E', coiffure: 'queue' } },
    { id: 'pierrek', nom: 'Pierre K', tete: 'bonnet', badge: 'etoile', photo: 'img/moniteurs/pierrek.jpg', manie: '', look: { peau: '#F5D0B0', cheveux: '#3B2A1E', coiffure: 'court' } },
    { id: 'tommee', nom: 'Tommee', tete: 'lutin', badge: 'flocon', photo: 'img/moniteurs/tommee.jpg', manie: '', look: { peau: '#D9A57A', cheveux: '#E2B659', coiffure: 'long' } }
];

// Les témoins qui racontent ce qu'ils ont vu (dessins de js/noel/art.js).
const ENQ_TEMOINS = {
    pepin: { nom: 'Pépin', portrait: 'le lutin gourmand' },
    grelot: { nom: 'Grelot', portrait: 'le lutin maladroit' },
    paillette: { nom: 'Paillette', portrait: 'la lutine coquine' },
    perenoel: { nom: 'Le Père Noël', portrait: 'le chef de l’enquête' }
};

// Dessins des cartes au bout des pistes d'empreintes (réponse de type « symboles »).
const ENQ_SYMBOLES = {
    etoile: { emoji: '⭐', nom: 'l’étoile' },
    sapin: { emoji: '🎄', nom: 'le sapin' },
    cadeau: { emoji: '🎁', nom: 'le cadeau' },
    renne: { emoji: '🦌', nom: 'le renne' },
    bonhomme: { emoji: '⛄', nom: 'le bonhomme de neige' },
    sucre: { emoji: '🍭', nom: 'le sucre d’orge' },
    cloche: { emoji: '🔔', nom: 'la cloche' },
    chaussette: { emoji: '🧦', nom: 'la chaussette' }
};

const ENQ_NIVEAUX = {
    apprentis: { nom: 'Apprentis', ages: '6 – 9 ans', emoji: '🔎', texte: 'Des énigmes pour débuter. Le carnet vous aide à rayer les suspects. Un adulte avec vous, c’est conseillé !' },
    agents: { nom: 'Agents spéciaux', ages: '10 – 13 ans', emoji: '🕵️', texte: 'Des énigmes plus corsées et des indices piégés. À vous de tout déduire !' }
};

const ENQ_INTRO = {
    titre: 'Le sabotage du traîneau',
    texte: [
        'Cette nuit, à {heure}, quelqu’un s’est glissé dans le hangar et a volé les {nombre} cristaux d’étoile qui font voler le traîneau du Père Noël !',
        'L’horloge du tableau de bord s’est arrêtée pile à cette heure-là. Et cette nuit, il n’y avait que les moniteurs de Climb Up dans la salle…',
        'Le Père Noël vous nomme enquêteurs officiels. Interrogez les lutins, grimpez chercher les indices, et démasquez le coupable !'
    ]
};

// Rappels affichés avant le départ.
// - solo   : texte pour ceux qui jouent seuls (sans « solo », le même texte sert aux deux)
// - niveau : règle affichée seulement pour ce niveau (« apprentis » ou « agents »)
const ENQ_REGLES = [
    {
        emoji: '🧑‍🧒',
        niveau: 'apprentis',
        texte: 'Pour les 6 – 9 ans, un adulte (parent, grand frère ou grande sœur) accompagne l’équipe, c’est conseillé : il aide à lire les documents, mais ce sont les enfants qui cherchent !',
        solo: 'Pour les 6 – 9 ans, un adulte (parent, grand frère ou grande sœur) t’accompagne, c’est conseillé : il aide à lire les documents, mais c’est toi qui cherches !'
    },
    {
        emoji: '🗺️',
        texte: 'Faites les lieux dans l’ordre que vous voulez. Une voie est occupée ? Allez à un autre lieu et revenez plus tard.',
        solo: 'Fais les lieux dans l’ordre que tu veux. Une voie est occupée ? Va à un autre lieu et reviens plus tard.'
    },
    {
        emoji: '🔎',
        texte: 'Les indices sont dans la salle, pas dans le téléphone : fouillez, lisez, déchiffrez ! Le téléphone vous guide et vérifie vos réponses.',
        solo: 'Les indices sont dans la salle, pas dans le téléphone : fouille, lis, déchiffre ! Le téléphone te guide et vérifie tes réponses.'
    },
    {
        emoji: '🧗',
        texte: 'Aux ateliers d’escalade, un équipier grimpe chercher sur le mur ce dont l’équipe a besoin pour l’énigme. L’appli dit qui, à tour de rôle : tout le monde grimpera.',
        solo: 'Aux ateliers d’escalade, tu grimpes chercher sur le mur ce dont tu as besoin, puis tu résous l’énigme au sol.'
    }
];

const ENQ_GRIMPE = {
    consigne: 'Grimpe chercher sur le mur ce dont l’équipe a besoin, puis redescends.',
    pendant: 'Pendant ce temps, préparez-vous pour l’énigme.',
    // En solo : on grimpe, puis on résout l'énigme au sol.
    soloApres: 'De retour au sol, tu résoudras l’énigme avec ce que tu as rapporté.'
};

// Alphabet lutin : chaque lettre est remplacée par un dessin (message codé de la cheminée).
const ENQ_ALPHABET_LUTIN = {
    A: '🍪', B: '🎄', C: '⭐', D: '🎁', E: '🦌', F: '⛄', G: '🔔', H: '🧦', I: '🍭',
    J: '❄️', K: '🕯️', L: '🎅', M: '🧤', N: '🧣', O: '🛷', P: '🍬', Q: '🎀', R: '🌟',
    S: '🎿', T: '🧸', U: '🍄', V: '🍊', W: '🥕', X: '🎶', Y: '🌙', Z: '🐧'
};

const ENQ_MORSE = {
    A: '•—', B: '—•••', C: '—•—•', D: '—••', E: '•', F: '••—•', G: '——•', H: '••••', I: '••',
    J: '•———', K: '—•—', L: '•—••', M: '——', N: '—•', O: '———', P: '•——•', Q: '——•—', R: '•—•',
    S: '•••', T: '—', U: '••—', V: '•••—', W: '•——', X: '—••—', Y: '—•——', Z: '——••'
};

// Étiquettes de cadeaux de l'atelier (imprimées, découpées et éparpillées sur la table).
// Les réponses de l'atelier en dépendent : si vous changez ces étiquettes, vérifiez-les.
const ENQ_ETIQUETTES = [
    { pour: 'Lucas', cadeau: 'une luge', par: 'Alex', heure: '22 h 10' },
    { pour: 'Emma', cadeau: 'un ours en peluche', par: 'Matthieu', heure: '22 h 45' },
    { pour: 'Hugo', cadeau: 'une lampe frontale', par: 'Gaspard', heure: '21 h 50' },
    { pour: 'Noah', cadeau: 'des chaussons d’escalade', par: 'Tommee', heure: '23 h 05' },
    { pour: 'Jade', cadeau: 'un baudrier rose', par: 'Matthieu', heure: '23 h 20' },
    { pour: 'Lina', cadeau: 'un puzzle de 1000 pièces', par: 'Matthieu et Tommee', heure: '23 h 35' },
    { pour: 'Malo', cadeau: 'un sac à magnésie', par: 'Matthieu et Tommee', heure: '23 h 40' },
    { pour: 'Zoé', cadeau: 'une corde à sauter', par: 'Matthieu et Tommee', heure: '23 h 50' },
    { pour: 'Tom', cadeau: 'un livre de blagues', par: 'Arthur', heure: '20 h 30' },
    { pour: 'Inès', cadeau: 'une boule à neige', par: 'Matthieu et Tommee', heure: '23 h 55' },
    { pour: 'Léo', cadeau: 'un casque', par: 'Tommee', heure: '0 h 20' },
    { pour: 'Rose', cadeau: 'des gants', par: 'Matthieu', heure: '0 h 45' }
];

// Le registre des cordes : plusieurs nuits, à imprimer sur plusieurs pages et à fouiller.
// La nuit du crime est la dernière. Les réponses du registre en dépendent.
const ENQ_REGISTRE_NUIT_CRIME = 'Nuit du 23 au 24 décembre';
const ENQ_REGISTRE = [
    {
        nuit: 'Nuit du 19 au 20 décembre',
        lignes: [
            ['21 h 30', 'Voie jaune', 'Contrôle de la corde', 'Cassandra'],
            ['22 h 05', 'Voie rouge', 'Corde changée', 'Antoine'],
            ['22 h 40', 'Voie verte', 'Nœud refait', 'Joséphine'],
            ['23 h 10', 'Voie bleue', 'Contrôle de la corde', 'Francky'],
            ['23 h 40', 'Voie noire', 'Corde rangée', 'Joséphine'],
            ['0 h 20', 'Voie orange', 'Contrôle de la corde', 'Arthur']
        ]
    },
    {
        nuit: 'Nuit du 20 au 21 décembre',
        lignes: [
            ['21 h 15', 'Voie violette', 'Corde changée', 'Pierre T'],
            ['21 h 50', 'Voie blanche', 'Contrôle de la corde', 'Alex'],
            ['22 h 30', 'Voie jaune', 'Nœud refait', 'Tommee'],
            ['23 h 00', 'Voie rouge', 'Contrôle de la corde', 'Pierre K'],
            ['23 h 40', 'Voie bleue', 'Contrôle de la corde', 'Gaspard'],
            ['0 h 10', 'Voie verte', 'Corde rangée', 'Matthieu'],
            ['0 h 50', 'Voie noire', 'Contrôle de la corde', 'Cassandra']
        ]
    },
    {
        nuit: 'Nuit du 21 au 22 décembre',
        lignes: [
            ['21 h 40', 'Voie orange', 'Corde changée', 'Francky'],
            ['22 h 15', 'Voie bleue', 'Début du contrôle', 'Joséphine'],
            ['22 h 45', 'Voie bleue', 'Fin du contrôle', 'Joséphine'],
            ['23 h 20', 'Voie jaune', 'Contrôle de la corde', 'Antoine'],
            ['23 h 40', 'Voie rouge', 'Nœud refait', 'Alex'],
            ['0 h 30', 'Voie violette', 'Corde rangée', 'Arthur']
        ]
    },
    {
        nuit: 'Nuit du 22 au 23 décembre',
        lignes: [
            ['21 h 05', 'Voie blanche', 'Contrôle de la corde', 'Matthieu'],
            ['21 h 55', 'Voie noire', 'Corde changée', 'Pierre K'],
            ['22 h 35', 'Voie verte', 'Contrôle de la corde', 'Tommee'],
            ['23 h 15', 'Voie orange', 'Nœud refait', 'Pierre T'],
            ['23 h 40', 'Voie jaune', 'Contrôle de la corde', 'Cassandra'],
            ['0 h 05', 'Voie bleue', 'Corde rangée', 'Gaspard']
        ]
    },
    {
        nuit: 'Nuit du 23 au 24 décembre',
        lignes: [
            ['21 h 20', 'Voie verte', 'Contrôle de la corde', 'Francky'],
            ['22 h 30', 'Voie rouge', 'Corde rangée', 'Pierre K'],
            ['22 h 50', 'Voie jaune', 'Corde changée', 'Gaspard'],
            ['23 h 25', 'Voie bleue', 'Début du contrôle', 'Joséphine'],
            ['23 h 40', 'Voie bleue', 'Nœud refait', 'Joséphine'],
            ['23 h 55', 'Voie bleue', 'Fin du contrôle', 'Joséphine'],
            ['0 h 15', 'Voie noire', 'Corde rangée', 'Alex']
        ]
    }
];

// Les lieux de l'enquête. L'ordre du tableau donne l'ordre des lettres du mot de passe
// (pas l'ordre de visite : les équipes choisissent leur chemin sur la carte).
// Le téléphone n'est qu'un guide : à chaque lieu, il y a quelque chose à faire EN VRAI
// (grimper, fouiller, lire, déchiffrer). L'appli donne la mission et vérifie la réponse.
// - type     : 'mur' (un équipier grimpe chercher sur le mur ce qu'il faut pour l'énigme) ou 'sol'
// - temoin   : qui raconte (voir ENQ_TEMOINS)
// - grimpe   : pour 'mur', les consignes de l'escalade
//     - consigne (pour le grimpeur), pendant (pour les autres), soloApres (en solo)
//     - parties : facultatif, plusieurs grimpes à tour de rôle (ex. une par piste)
//     - titre   : facultatif, titre de l'étape sur le panneau (« Un équipier grimpe » par défaut)
// - enigme   : l'énigme à résoudre
//     - titre, enVrai (ce qu'il faut faire), materiel (pour les moniteurs : quoi installer)
//     - support  : le document imprimé (imprimer.html?doc=enquete-dossiers) : message,
//                  etiquettes, boules, pistes, telegramme, miroir, lettre, envers, registre
//     - apprentis / agents : la question posée dans l'appli, par niveau
//         type : 'mot', 'nombre', 'choix' (avec « choix ») ou 'symboles' (dessins de ENQ_SYMBOLES)
//         reponse, aide (coup de pouce affiché sur demande)
// - indice   : 'alibi' (innocente les suspects listés), 'preuve' (le coupable a l'accessoire
//              du « critere ») ou 'mobile' (pourquoi il l'a fait). Un texte par niveau.
const ENQ_LIEUX = [
    {
        id: 'cheminee',
        type: 'mur',
        icone: '🧱',
        titre: 'La cheminée',
        temoin: 'pepin',
        accroche: 'Pépin s’entraînait à descendre dans les cheminées… et il est resté coincé tout en haut ! Il y a laissé un message codé : allez le chercher, puis déchiffrez-le.',
        grimpe: {
            consigne: 'Au relais, une enveloppe contient le message codé de Pépin. Prends-en UN exemplaire, range-le dans ta poche et redescends.',
            pendant: 'Pendant ce temps, trouvez la grille de l’alphabet lutin affichée près de la voie.',
            soloApres: 'De retour au sol, déchiffre le message avec la grille de l’alphabet lutin affichée près de la voie.'
        },
        enigme: {
            titre: 'Le message codé de Pépin',
            support: 'message',
            enVrai: 'Le message rapporté du relais est écrit en alphabet lutin : chaque dessin est une lettre. Déchiffrez-le avec la grille affichée près de la voie !',
            materiel: 'Au relais des deux voies : une enveloppe avec des exemplaires du message codé (un par équipe). Près des voies, hors de la zone de réception : la grille de l’alphabet lutin.',
            apprentis: { question: 'Quel mot cache le message VERT ?', type: 'mot', reponse: 'NEIGE', aide: 'Cherchez chaque dessin dans la grille et notez la lettre écrite à côté.' },
            agents: { question: 'Quels mots cache le message ROUGE ?', type: 'mot', reponse: 'BOULES DE NEIGE', aide: 'Trois mots. Les espaces entre les groupes de dessins séparent les mots.' }
        },
        indice: {
            type: 'alibi',
            innocente: ['alex', 'gaspard'],
            apprentis: 'Pépin : « De ma cheminée, je voyais Alex et Gaspard faire une bataille de boules de neige devant la salle, à {heure} pile. Ce n’est pas eux ! »',
            agents: 'Pépin : « Coincé dans le conduit, j’entendais Alex et Gaspard compter les points de leur bataille de boules de neige. Ils ont commencé à 23 h 15… et ils ne se sont arrêtés qu’à minuit, quand Gaspard a glissé sur une plaque de verglas. »'
        }
    },
    {
        id: 'atelier',
        type: 'sol',
        icone: '🔔',
        titre: 'L’atelier des grelots',
        temoin: 'grelot',
        accroche: 'Grelot était à l’atelier toute la nuit, mais il ne se souvient plus de qui était avec lui. Heureusement, chaque cadeau emballé porte une étiquette…',
        enigme: {
            titre: 'Les étiquettes des cadeaux',
            support: 'etiquettes',
            enVrai: 'Sur la table de l’atelier, des paquets cadeaux attendent. Chacun porte une étiquette : retournez les paquets, lisez les étiquettes et comparez les heures !',
            materiel: 'Attacher les 12 étiquettes à de vrais paquets cadeaux (boîtes vides emballées) posés sur la table.',
            apprentis: { question: 'Trouvez l’étiquette du cadeau emballé à {heure}. Qui l’a emballé ?', type: 'choix', choix: ['Alex', 'Matthieu et Tommee', 'Gaspard', 'Arthur'], reponse: 'Matthieu et Tommee', aide: 'Regardez l’heure écrite en bas de chaque étiquette.' },
            agents: { question: 'Combien de cadeaux Matthieu et Tommee ont-ils emballés ENSEMBLE entre 23 h 30 et minuit ?', type: 'nombre', reponse: '4', aide: 'Ne comptez que les étiquettes signées par les deux, et vérifiez bien les heures.' }
        },
        indice: {
            type: 'alibi',
            innocente: ['matthieu', 'tommee'],
            apprentis: 'Grelot : « Ça me revient ! Matthieu et Tommee emballaient des cadeaux avec moi à l’atelier à {heure}. Ils ne sont pas sortis de la nuit. »',
            agents: 'Grelot : « Les étiquettes le prouvent : Matthieu et Tommee ont emballé des cadeaux ensemble de 23 h 35 à 23 h 55, sans s’arrêter. Ils ne pouvaient pas être au hangar à {heure}. »'
        }
    },
    {
        id: 'sapin',
        type: 'mur',
        icone: '🎄',
        titre: 'Le grand sapin',
        temoin: 'paillette',
        accroche: 'Paillette a décoré le grand sapin en corde accroché au mur… puis elle a remarqué quelque chose de brillant ! Pour qu’elle vous raconte, retrouvez les lettres cachées sur les boules.',
        grimpe: {
            consigne: 'Grimpe le long du sapin en corde. Sur chaque boule, il y a une lettre et un numéro : retiens-les (ou dis-les à ton équipe), puis redescends.',
            pendant: 'Aidez le grimpeur à repérer les boules et notez les lettres.',
            soloApres: 'De retour au sol, tu entreras le mot formé par les lettres dans l’appli.'
        },
        enigme: {
            titre: 'Les boules du sapin',
            support: 'boules',
            enVrai: 'Six boules de Noël sont accrochées au sapin en corde, sur le mur. Chacune porte une lettre et un numéro : le grimpeur les lit en montant, et depuis le sol, l’équipe l’aide à les repérer.',
            materiel: 'Fixer le sapin en corde sur le mur, le long des deux voies, et y accrocher les 6 boules plastifiées à des hauteurs différentes. Les boules et la corde du sapin ne doivent gêner ni les prises ni la corde d’assurage : installation à valider par le moniteur de la voie.',
            apprentis: { question: 'Rangez les lettres dans l’ordre des numéros. Quel mot trouvez-vous ?', type: 'mot', reponse: 'ETOILE', aide: 'Il y a 6 boules. Notez chaque lettre sous son numéro, de 1 à 6.' },
            agents: { question: 'Rangez les lettres dans l’ordre des numéros. Quel mot trouvez-vous ?', type: 'mot', reponse: 'ETOILE', aide: 'Il y a 6 boules. Notez chaque lettre sous son numéro, de 1 à 6.' }
        },
        indice: {
            type: 'preuve',
            critere: { badge: 'etoile' },
            apprentis: 'Paillette : « Au pied du traîneau, j’ai trouvé une paillette dorée en forme d’étoile. Elle est tombée d’un badge étoile ⭐ ! Le voleur porte un badge étoile. »',
            agents: 'Paillette : « Près du traîneau, j’ai ramassé des paillettes dorées à cinq branches. Ce ne sont pas les miennes : les miennes sont violettes ! Elles ont exactement la forme d’un des badges des moniteurs… »'
        }
    },
    {
        id: 'empreintes',
        type: 'mur',
        icone: '👣',
        titre: 'La piste des empreintes',
        temoin: 'paillette',
        accroche: 'Cette nuit, Paillette a vu le voleur escalader le mur… Il a laissé des traces de mains et de pieds ! Trois pistes mènent chacune à un morceau du code secret.',
        grimpe: {
            consigne: 'Pose tes mains et tes pieds sur les empreintes de TA couleur et suis la piste jusqu’au dessin. Retiens-le, puis redescends.',
            pendant: 'Notez le dessin rapporté par chaque grimpeur, dans l’ordre des pistes.',
            soloApres: 'Grimpe les 3 pistes l’une après l’autre (rouge, verte, puis bleue) et note chaque dessin.',
            parties: ['la piste rouge', 'la piste verte', 'la piste bleue']
        },
        enigme: {
            titre: 'Les trois pistes',
            support: 'pistes',
            enVrai: 'Sur le mur, trois pistes d’empreintes (rouge, verte, bleue) mènent chacune à un dessin. Il faut grimper les trois pistes et rapporter les trois dessins, dans l’ordre : rouge, verte, bleue.',
            materiel: 'Avec le moniteur de la voie : coller sur le mur 3 pistes d’empreintes (mains et pieds, une couleur par piste) à côté des prises à utiliser, sans les masquer. Au bout de chaque piste, la carte avec son dessin.',
            apprentis: { question: 'Quels sont les 3 dessins, dans l’ordre des pistes (rouge, verte, bleue) ?', type: 'symboles', reponse: ['chaussette', 'renne', 'cloche'], aide: 'Chaque carte indique sa couleur de piste et son numéro (1, 2 ou 3).' },
            agents: { question: 'Quels sont les 3 dessins, dans l’ordre des pistes (rouge, verte, bleue) ?', type: 'symboles', reponse: ['chaussette', 'renne', 'cloche'], aide: 'Chaque carte indique sa couleur de piste et son numéro (1, 2 ou 3).' }
        },
        indice: {
            type: 'alibi',
            innocente: ['francky', 'pierret'],
            apprentis: 'Paillette : « Les traces menaient aussi à la machine à chocolat chaud. Francky et Pierre T étaient en train de la réparer à {heure}. Ils étaient couverts de chocolat ! »',
            agents: 'Paillette : « La machine à chocolat chaud est tombée en panne à 23 h 20. Francky et Pierre T l’ont réparée… et elle a refait son premier chocolat à 23 h 55. Ils ne l’ont pas quittée une seconde : il fallait tenir les deux tuyaux en même temps. »'
        }
    },
    {
        id: 'toit',
        type: 'mur',
        icone: '🏠',
        titre: 'Le toit des rennes',
        temoin: 'perenoel',
        accroche: 'Cette nuit, le Père Noël entraînait les rennes à atterrir sur le toit. Il a laissé là-haut un télégramme… en code morse !',
        grimpe: {
            consigne: 'Au relais, une enveloppe contient le télégramme du Père Noël. Prends-en UN exemplaire, range-le dans ta poche et redescends.',
            pendant: 'Pendant ce temps, trouvez le tableau du code morse affiché près de la voie.',
            soloApres: 'De retour au sol, déchiffre le télégramme avec le tableau du code morse affiché près de la voie.'
        },
        enigme: {
            titre: 'Le télégramme du Père Noël',
            support: 'telegramme',
            enVrai: 'Le télégramme rapporté du toit est écrit en morse : un point (•) est un son court, un trait (—) un son long. Retrouvez chaque lettre avec le tableau affiché près de la voie.',
            materiel: 'Au relais des deux voies : une enveloppe avec des exemplaires du télégramme (un par équipe). Près des voies, hors de la zone de réception : le tableau du code morse.',
            apprentis: { question: 'Quel mot dit le télégramme VERT ?', type: 'mot', reponse: 'LUGE', aide: 'Les lettres sont séparées par un grand espace. Cherchez chaque groupe de points et de traits dans le tableau.' },
            agents: { question: 'Quel mot dit le télégramme ROUGE ?', type: 'mot', reponse: 'ATTERRIR', aide: 'Huit lettres, c’est ce que font les rennes sur le toit. Attention : • — et — • ne sont pas la même lettre !' }
        },
        indice: {
            type: 'alibi',
            innocente: ['cassandra', 'arthur'],
            apprentis: 'Le Père Noël : « Cassandra et Arthur tenaient les lampes de la piste d’atterrissage sur le toit, avec moi, à {heure}. Ce n’est pas eux. Ho ho ho ! »',
            agents: 'Le Père Noël : « Les rennes ont atterri sur le toit à 23 h 30, à 23 h 40 et à 23 h 50. À chaque atterrissage, Cassandra et Arthur tenaient les lampes de la piste. Sans eux, Tornade se serait posé dans la cheminée ! »'
        }
    },
    {
        id: 'grotte',
        type: 'sol',
        icone: '🧊',
        titre: 'La grotte de glace',
        temoin: 'grelot',
        accroche: 'Un message a été gravé sur la paroi de la grotte… mais il est écrit à l’envers ! Pour le lire, il va falloir ruser.',
        enigme: {
            titre: 'Le message en miroir',
            support: 'miroir',
            enVrai: 'Trouvez le message gravé dans la grotte. Il est écrit en miroir : lisez-le dans un miroir… ou avec la caméra selfie du téléphone !',
            materiel: 'Afficher la feuille « message en miroir » dans le coin sombre. Si possible, poser un petit miroir à côté.',
            message: 'À 23 h 35, Antoine est entré dans la grotte pour fabriquer la neige de Noël. La porte s’est refermée derrière lui : elle ne s’ouvre que de l’extérieur ! Je l’ai libéré à minuit. Signé : Grelot.',
            apprentis: { question: 'Qui était enfermé dans la grotte à {heure} ?', type: 'choix', choix: ['Joséphine', 'Antoine', 'Francky', 'Tommee'], reponse: 'Antoine', aide: 'La caméra selfie du téléphone fait comme un miroir : filmez le message !' },
            agents: { question: 'À quelle heure Grelot a-t-il ouvert la porte de la grotte ?', type: 'choix', choix: ['23 h 35', '23 h 40', 'Minuit', '1 h'], reponse: 'Minuit', aide: 'Lisez le message jusqu’au bout, juste avant la signature.' }
        },
        indice: {
            type: 'alibi',
            innocente: ['antoine'],
            apprentis: 'Le message de Grelot : Antoine était enfermé dans la grotte à {heure}. Il ne pouvait pas être au hangar. Ce n’est pas lui !',
            agents: 'Antoine est entré dans la grotte à 23 h 35 et n’a pu en sortir qu’à minuit, quand Grelot lui a ouvert. À {heure}, il était enfermé : il est innocent.'
        }
    },
    {
        id: 'boite',
        type: 'mur',
        icone: '✉️',
        titre: 'La boîte aux lettres du ciel',
        temoin: 'perenoel',
        accroche: 'Une lettre bizarre a été déposée cette nuit dans la boîte aux lettres du Père Noël… mais le vent l’a déchirée et les morceaux se sont envolés sur le mur !',
        grimpe: {
            consigne: 'Les morceaux de la lettre sont accrochés sur le mur, dans des pochettes. En montant, prends UN morceau dans chaque pochette (il y en a 7), puis redescends.',
            pendant: 'Comptez les pochettes avec le grimpeur pour qu’il n’en oublie aucune.',
            soloApres: 'De retour au sol, remets les morceaux dans l’ordre sur la table.'
        },
        enigme: {
            titre: 'La lettre déchirée',
            support: 'lettre',
            enVrai: 'Sur la table près de la voie, remettez les 7 morceaux rapportés dans le bon ordre, puis lisez les lettres écrites en rouge, de haut en bas.',
            materiel: 'Sur le mur, le long des deux voies : 7 pochettes (une par morceau de lettre), avec un exemplaire du morceau par équipe. Une table à l’écart des voies pour reconstituer la lettre.',
            apprentis: { question: 'Quel mot forment les lettres rouges ?', type: 'mot', reponse: 'TRAINEAU', aide: 'Commencez par « Cher Père Noël », c’est forcément le haut de la lettre.' },
            agents: { question: 'Quel mot forment les lettres rouges ?', type: 'mot', reponse: 'TRAINEAU', aide: 'Commencez par « Cher Père Noël », c’est forcément le haut de la lettre.' }
        },
        lettre: [
            'Cher Père Noël,',
            'cette année, je ne veux pas de cadeau.',
            'Je rêve depuis tout petit',
            'de conduire ton traîneau',
            'au-dessus des montagnes,',
            'une seule fois…',
            'Je te le rendrai avant le matin, promis !'
        ],
        indice: {
            type: 'mobile',
            apprentis: 'Voilà le mobile ! Le voleur ne voulait pas faire de mal : il rêvait de conduire le traîneau. La lettre n’est pas signée… mais elle sent le chocolat chaud et la magnésie.',
            agents: 'Voilà le mobile : le voleur voulait juste conduire le traîneau. La lettre n’est pas signée, mais elle a été écrite par quelqu’un de la salle : elle sent la magnésie. Ce mobile ne désigne personne… croisez-le avec les preuves !'
        }
    },
    {
        id: 'hangar',
        type: 'sol',
        icone: '🛷',
        titre: 'Le hangar du traîneau',
        temoin: 'pepin',
        accroche: 'En réparant le moteur du traîneau, Pépin a trouvé quelque chose de bizarre. Il a écrit un message en bas du mur… mais il l’a écrit la tête en bas, comme un lutin farceur !',
        enigme: {
            titre: 'La tête à l’envers',
            support: 'envers',
            enVrai: 'Le message en bas du mur est écrit à l’envers. Posez vos mains sur les empreintes de mains au sol, dos au mur, et regardez entre vos jambes : la tête en bas, le message se lit à l’endroit !',
            materiel: 'Scotcher le message (imprimé à l’envers) en bas du mur, hors des voies. Coller les 2 empreintes de mains au sol, à environ 1 mètre du mur, sur un tapis si possible.',
            message: 'Coincé dans le moteur du traîneau, j’ai trouvé un gros POMPON blanc tout doux… et quelques poils de fausse fourrure ROUGE. Signé : Pépin.',
            apprentis: { question: 'Qu’est-ce que Pépin a trouvé dans le moteur ? (un mot écrit en grand)', type: 'mot', reponse: 'POMPON', aide: 'Mains sur les empreintes, regardez entre vos jambes : le mot est écrit en grosses lettres.' },
            agents: { question: 'De quelle couleur étaient les poils de fausse fourrure ?', type: 'choix', choix: ['Blancs', 'Rouges', 'Marron', 'Verts'], reponse: 'Rouges', aide: 'Lisez le message jusqu’au bout, juste avant la signature.' }
        },
        indice: {
            type: 'preuve',
            critere: { tete: 'bonnet' },
            apprentis: 'Pépin : « Un gros pompon blanc tout doux… Et des poils rouges : il vient d’un bonnet de Père Noël 🎅, pas d’un bonnet vert de lutin ! Le voleur porte un bonnet rouge. »',
            agents: 'Pépin : « Une boule blanche toute douce et des poils de fausse fourrure rouge… Mon bonnet de lutin à moi est vert, ça ne vient donc pas de là. Qu’est-ce qui peut perdre ça, d’après vous ? »'
        }
    },
    {
        id: 'registre',
        type: 'mur',
        icone: '📋',
        titre: 'Le registre des cordes',
        temoin: 'perenoel',
        accroche: 'Chaque nuit, les moniteurs vérifient les cordes et notent tout dans le registre. Mais le voleur a arraché les pages et les a scotchées en bas du mur !',
        grimpe: {
            titre: 'Un équipier fait la traversée',
            consigne: 'Fais la traversée en bas du mur. Les pages du registre sont scotchées le long du mur : lis-les en traversant pour trouver la bonne nuit.',
            pendant: 'Les autres attendent leur tour. Chacun peut faire la traversée à son tour pour relire une page.',
            soloApres: 'De retour au sol, réponds à la question. Tu peux refaire la traversée pour relire une page.'
        },
        enigme: {
            titre: 'Le registre',
            support: 'registre',
            enVrai: 'Les pages du registre sont scotchées en bas du mur, dans le désordre : on les lit pendant la traversée. Trouvez la bonne nuit, celle du vol ({nuit}), et lisez-la attentivement.',
            materiel: 'Scotcher la couverture puis les 5 pages des nuits, dans le désordre, en bas du mur le long d’une traversée. Hauteur et zone de la traversée (pieds près du sol, tapis) à valider par le moniteur.',
            apprentis: { question: 'La nuit du vol, qui travaillait sur une corde à {heure} ?', type: 'choix', choix: ['Gaspard', 'Joséphine', 'Alex', 'Cassandra'], reponse: 'Joséphine', aide: 'Attention, plusieurs nuits ont une ligne à {heure} ! Prenez la page de la nuit du vol.' },
            agents: { question: 'La nuit du vol, combien de minutes a duré le contrôle de la voie bleue ?', type: 'nombre', reponse: '30', aide: 'Cherchez « Début du contrôle » et « Fin du contrôle » sur la page de la bonne nuit.' }
        },
        indice: {
            type: 'alibi',
            innocente: ['josephine'],
            apprentis: 'Le Père Noël : « Exact ! Joséphine refaisait un nœud sur la voie bleue à {heure}. Ce n’est pas elle. »',
            agents: 'Le Père Noël : « Bien vu ! Joséphine a contrôlé la voie bleue de 23 h 25 à 23 h 55, sans s’arrêter : elle ne pouvait pas être au hangar à {heure}. »'
        }
    }
];

const ENQ_FIN = {
    accusation: 'Qui a volé les cristaux d’étoile ?',
    erreur: 'Hmm… cet indice ne colle pas avec {nom}. Relisez bien votre carnet, enquêteurs !',
    erreurSolo: 'Hmm… cet indice ne colle pas avec {nom}. Relis bien ton carnet !',
    motDePasse: 'Le coupable a caché les cristaux. Pour savoir où, remettez dans l’ordre les lettres trouvées à chaque lieu.',
    aveux: [
        '« D’accord, d’accord… c’est moi ! », avoue {nom} en rougissant sous son bonnet.',
        '« Je voulais juste conduire le traîneau, une seule fois. J’ai caché les cristaux dans le bac des chaussons pour que personne ne les trouve avant demain… »',
        'Le Père Noël éclate de rire : « Ho ho ho ! Il suffisait de demander ! Cette nuit, tu viendras faire la tournée avec moi. »'
    ],
    accueil: 'Courez à l’accueil (sans courir !) et demandez à voir le bac des chaussons…',
    secret: 'Chut ! Vous faites maintenant partie de la brigade du Père Noël. Ne révélez rien aux autres équipes !'
};
