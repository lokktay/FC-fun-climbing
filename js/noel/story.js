'use strict';
// Jeu « La mission des lutins farceurs » (goûter de Noël de l'école d'escalade).
// TOUS LES TEXTES DU JEU SONT ICI : on peut les modifier librement.
// Dans les textes, utiliser l'apostrophe typographique ’ (pas besoin d'échappement).
// - zone     : où se trouve le jeu dans la salle (affiché au parent pour s'y rendre)
// - photo    : chemin d'une photo de la zone (ex. 'noel/photos/chaussons.jpg'), ou null
// - cachette : indice pour le parent sur l'endroit où le grelot est caché
// - symbole  : dessin collé sur le grelot caché (voir NOEL_SYMBOLES)

const NOEL_LUTINS = {
    pepin: {
        nom: 'Pépin',
        portrait: 'le lutin gourmand',
        couleur: '#12A150',
        fuiteTexte: 'Hi hi hi ! Pépin s’est enfui ! Vite, suis ses traces vertes !',
        grelotTexte: 'Pépin a caché un grelot magique par ici… Cherche-le bien !'
    },
    grelot: {
        nom: 'Grelot',
        portrait: 'le lutin maladroit',
        couleur: '#E3262E',
        fuiteTexte: 'Ding ding ! Grelot s’est enfui ! Vite, suis ses traces rouges !',
        grelotTexte: 'Ding ding ! Grelot a caché un grelot magique par ici… Cherche-le bien !'
    },
    paillette: {
        nom: 'Paillette',
        portrait: 'la lutine coquine',
        couleur: '#8B5CF6',
        fuiteTexte: 'Hi hi ! Paillette s’est enfuie ! Vite, suis ses traces violettes !',
        grelotTexte: 'Paillette a caché un grelot magique par ici… Cherche-le bien !'
    },
    tous: {
        nom: 'Les trois lutins',
        portrait: 'Pépin, Grelot et Paillette',
        couleur: '#F59E0B',
        fuiteTexte: 'Oh ! Les trois lutins se sont enfuis ! Vite, suis leurs traces !',
        grelotTexte: 'Les trois lutins ont caché un grelot magique par ici… Cherche-le bien !'
    }
};

// Dessins collés sur les grelots. L'enfant touche le même dessin dans l'appli.
const NOEL_SYMBOLES = {
    etoile: { emoji: '⭐', nom: 'l’étoile' },
    sapin: { emoji: '🎄', nom: 'le sapin' },
    bonhomme: { emoji: '⛄', nom: 'le bonhomme de neige' },
    cadeau: { emoji: '🎁', nom: 'le cadeau' },
    bonnet: { emoji: '🎅', nom: 'le Père Noël' },
    sucre: { emoji: '🍭', nom: 'le sucre d’orge' },
    renne: { emoji: '🦌', nom: 'le renne' }
};

const NOEL_INTRO = {
    titre: 'La mission des lutins farceurs',
    texte: [
        'Cette nuit, le Père Noël a prêté la salle Fun Climbing à ses trois lutins, pour qu’ils s’entraînent à grimper… dans les cheminées !',
        'Mais Pépin, Grelot et Paillette ont fait plein de bêtises. Et le pire : ils ont caché les 7 grelots magiques du traîneau ! Sans eux, le traîneau ne pourra pas voler.',
        'Tu veux bien nous aider à tout réparer ?'
    ]
};

// Le voyage entre deux bêtises : le grelot rejoint le traîneau, le lutin suivant
// s'enfuit, puis l'enfant le retrouve grâce à une petite action (champ « interaction »
// de chaque étape : 'toc', 'secoue', 'cadeaux', 'frotte', 'lampe', 'cachecache' ou 'flocons').
// Idéalement, une action différente par étape.
const NOEL_VOYAGE = {
    traineau: 'Le grelot rejoint le traîneau du Père Noël…',
    trouve: 'Le voilà ! Regarde la bêtise qu’il est en train de faire…'
};

const NOEL_INTERACTIONS = {
    toc: 'Le lutin s’est caché derrière la porte ! Toque 3 fois pour qu’elle s’ouvre.',
    secoue: 'Le lutin s’est endormi ! Secoue le téléphone (ou touche-le) pour le réveiller.',
    cadeaux: 'Le lutin s’est caché dans un cadeau ! Touche les cadeaux pour le trouver.',
    frotte: 'La fenêtre est toute gelée ! Frotte l’écran avec ton doigt pour voir le lutin.',
    lampe: 'Oh ! Il fait tout noir ! Promène ton doigt sur l’écran pour éclairer et trouver le lutin.',
    cachecache: 'Le lutin joue à cache-cache ! Touche-le vite quand il sort la tête.',
    flocons: 'Le lutin s’est caché sous la neige ! Attrape 5 flocons pour la faire fondre.'
};

// L'ordre de ce tableau est l'ordre de l'histoire.
// « interaction » : l'action que fait l'enfant pour retrouver le lutin avant cette bêtise.
const NOEL_CHAPITRES = [
    {
        id: 'chaussons',
        lutin: 'pepin',
        titre: 'Les chaussons dépareillés',
        zone: 'Le coin des chaussons',
        photo: null,
        histoire: 'Pépin a voulu essayer tous les chaussons d’escalade… et il les a tous mélangés !',
        mission: 'Retrouvez les paires de chaussons dans le tas et rangez-les deux par deux.',
        cachette: 'Le grelot est caché dans un chausson.',
        symbole: 'etoile',
        interaction: 'toc',
        bravo: 'Merci ! Pépin promet de ranger ses chaussons… enfin, il va essayer.'
    },
    {
        id: 'prises',
        lutin: 'pepin',
        titre: 'Les prises mélangées',
        zone: 'Les cerceaux de couleur',
        photo: null,
        histoire: 'Pépin a joué au jongleur avec les prises… et maintenant elles sont toutes mélangées !',
        mission: 'Rangez chaque prise dans le cerceau de la même couleur.',
        cachette: 'Le grelot est caché sous une prise.',
        symbole: 'sapin',
        interaction: 'cadeaux',
        bravo: 'Toutes les couleurs sont rangées, quel travail !'
    },
    {
        id: 'corde',
        lutin: 'grelot',
        titre: 'La corde emmêlée',
        zone: 'La corde du funambule',
        photo: null,
        histoire: 'Ding ding ! Grelot s’est pris les pieds dans la corde… et l’a laissée traîner par terre comme un serpent !',
        mission: 'Marchez sur la corde comme un funambule, d’un bout à l’autre, sans tomber dans la neige.',
        cachette: 'Le grelot est caché au bout de la corde.',
        symbole: 'bonhomme',
        interaction: 'secoue',
        bravo: 'Quel équilibre ! Même Grelot n’y arrive pas.'
    },
    {
        id: 'riviere',
        lutin: 'grelot',
        titre: 'La rivière de neige',
        zone: 'La rivière de neige',
        photo: null,
        histoire: 'En courant, Grelot a renversé un énorme sac de neige ! Il y en a partout.',
        mission: 'Traversez la rivière en marchant seulement sur les prises géantes (tapis, cerceaux), sans toucher la neige.',
        cachette: 'Le grelot attend de l’autre côté de la rivière.',
        symbole: 'cadeau',
        interaction: 'frotte',
        bravo: 'Tu as traversé sans te mouiller les pieds !'
    },
    {
        id: 'boules',
        lutin: 'paillette',
        titre: 'Les boules de neige',
        zone: 'La hotte du Père Noël',
        photo: null,
        histoire: 'Paillette a fait une grande bataille de boules de neige… et elle n’a rien rangé !',
        mission: 'Lancez toutes les boules de neige dans la hotte du Père Noël.',
        cachette: 'Le grelot est caché au fond de la hotte.',
        symbole: 'bonnet',
        interaction: 'lampe',
        bravo: 'En plein dans la hotte ! Tu es un champion du lancer.'
    },
    {
        id: 'parcours',
        lutin: 'tous',
        titre: 'Le parcours du lutin',
        zone: 'Le parcours du lutin',
        photo: null,
        histoire: 'Les trois lutins ont transformé la salle en terrain de jeu géant. Montre-leur que toi aussi, tu es un vrai lutin !',
        mission: 'Rampez sous la corde, sautez dans les cerceaux, puis grimpez sur le gros tapis.',
        cachette: 'Le grelot est caché à l’arrivée du parcours.',
        symbole: 'sucre',
        interaction: 'cachecache',
        bravo: 'Tu bouges comme un vrai lutin grimpeur !'
    },
    {
        id: 'etoiles',
        lutin: 'paillette',
        titre: 'Les étoiles volées',
        zone: 'Le mur aux étoiles',
        photo: null,
        histoire: 'Paillette a décroché toutes les étoiles du sapin… et les a collées sur le mur d’escalade !',
        mission: 'Allez chercher les étoiles en bas du mur (les pieds au sol ou sur la première prise) et rapportez-les au sapin.',
        cachette: 'Le grelot est caché derrière la dernière étoile.',
        symbole: 'renne',
        interaction: 'flocons',
        bravo: 'Le sapin brille à nouveau !'
    }
];

const NOEL_FIN = {
    titre: 'Les 7 grelots sont revenus !',
    // « {prenom} » est remplacé par le prénom de l'enfant.
    texte: [
        'Le traîneau peut s’envoler…',
        'Merci {prenom}, tu es un vrai lutin grimpeur !',
        'Les lutins promettent d’être sages… jusqu’à l’année prochaine.'
    ],
    accueil: 'Va vite montrer cet écran à l’accueil !',
    // Texte de l'enregistrement de fin (la voix ne peut pas dire le prénom).
    voix: 'Les 7 grelots sont revenus ! Le traîneau peut s’envoler ! Merci, tu es un vrai lutin grimpeur ! Les lutins promettent d’être sages… jusqu’à l’année prochaine. Va vite montrer cet écran à l’accueil !'
};

// Numéros des étapes par lesquelles une famille peut commencer (tirage au hasard),
// pour éviter que tout le monde se retrouve au même jeu. L'histoire continue ensuite
// dans l'ordre et revient au début. On peut aussi forcer le départ avec l'adresse
// noel.html?depart=4 (pratique pour imprimer deux QR codes différents).
const NOEL_DEPARTS = [1, 4];

// Voix enregistrée : mettre « active: true » quand les fichiers sont dans le dossier.
// La liste des fichiers à enregistrer et leurs textes s'affiche avec noel.html?script
const NOEL_VOIX = {
    active: false,
    dossier: 'noel/audio/',
    extension: '.mp3'
};
