'use strict';
// Jeu « La mission des lutins farceurs » (goûter de Noël de l'école d'escalade).
// TOUS LES TEXTES DU JEU SONT ICI : on peut les modifier librement.
// Dans les textes, utiliser l'apostrophe typographique ’ (pas besoin d'échappement).
// L'appli ne dit jamais où est le jeu suivant : les familles suivent les traces des lutins.
// - cachette    : indice pour le parent sur l'endroit où le grelot est caché
// - symbole     : dessin collé sur le grelot caché (voir NOEL_SYMBOLES)
// - interaction : l'action qui fait retrouver le lutin (voir NOEL_INTERACTIONS)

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
    renne: { emoji: '🦌', nom: 'le renne' },
    nounours: { emoji: '🧸', nom: 'le nounours' }
};

const NOEL_INTRO = {
    titre: 'La mission des lutins farceurs',
    texte: [
        'Cette nuit, le Père Noël a prêté la salle Climb Up à ses trois lutins, pour qu’ils s’entraînent à grimper… dans les cheminées !',
        'Mais Pépin, Grelot et Paillette ont fait plein de bêtises. Et le pire : ils ont caché les 8 grelots magiques du traîneau ! Sans eux, le traîneau ne pourra pas voler.',
        'Tu veux bien nous aider à tout réparer ?'
    ]
};

// Le voyage entre deux bêtises : le grelot rejoint le traîneau, le lutin suivant
// s'enfuit, puis l'enfant le retrouve grâce à une petite action (champ « interaction »
// de chaque étape : 'toc', 'secoue', 'cadeaux', 'frotte', 'lampe', 'cachecache',
// 'flocons' ou 'cheminee'). Idéalement, une action différente par étape.
const NOEL_VOYAGE = {
    // Écran « Bravo », juste avant de partir sur les traces du lutin suivant.
    annonce: 'Chut… J’entends un lutin qui ricane, pas loin d’ici !',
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
    flocons: 'Le lutin s’est caché sous la neige ! Attrape 5 flocons pour la faire fondre.',
    cheminee: 'Le lutin est tombé dans la cheminée ! Tire la corde vers le bas pour le remonter.'
};

// L'ordre de ce tableau est l'ordre de l'histoire : toutes les familles font les jeux
// dans cet ordre, du premier au dernier, en suivant les traces des lutins.
// « interaction » : l'action que fait l'enfant pour retrouver le lutin avant cette bêtise.
const NOEL_CHAPITRES = [
    {
        id: 'chaussons',
        lutin: 'pepin',
        titre: 'Les chaussons dépareillés',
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
        histoire: 'En courant, Grelot a renversé un énorme sac de neige ! Il y en a partout… Pour traverser la rivière, il faut passer par le chemin magique des lutins.',
        mission: 'Traversez la rivière en suivant le parcours, du début jusqu’à la fin, sans mettre les pieds dans la neige : on marche en équilibre, on enjambe, on saute d’un îlot à l’autre…',
        cachette: 'Le grelot attend de l’autre côté de la rivière.',
        symbole: 'cadeau',
        interaction: 'frotte',
        bravo: 'Tu as traversé sans te mouiller les pieds !'
    },
    {
        id: 'montagne',
        lutin: 'grelot',
        titre: 'La montagne dévissée',
        histoire: 'Ding ding ! Grelot a voulu jouer au bricoleur avec un tournevis… et il a dévissé toutes les prises de la montagne ! Elles roulent partout.',
        mission: 'Revissez les prises sur la montagne (le volume) : on pose une prise sur un trou, puis on tourne, on tourne… jusqu’à ce qu’elle tienne bien.',
        cachette: 'Le grelot est caché derrière la montagne.',
        symbole: 'nounours',
        interaction: 'cheminee',
        bravo: 'La montagne a retrouvé toutes ses prises ! Tu es un vrai lutin bricoleur.'
    },
    {
        id: 'boules',
        lutin: 'paillette',
        titre: 'Les boules de neige',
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
        titre: 'L’entraînement des lutins',
        histoire: 'Pour passer dans les cheminées, il faut être costaud ! Les trois lutins ont construit un parcours d’entraînement géant… et ils ont caché un grelot tout au bout.',
        mission: 'Faites tout le parcours du combattant, du départ jusqu’à l’arrivée : on rampe, on saute, on grimpe… comme à l’entraînement des lutins du Père Noël !',
        cachette: 'Le grelot est caché à l’arrivée du parcours.',
        symbole: 'sucre',
        interaction: 'cachecache',
        bravo: 'Quel champion ! Tu es prêt à passer dans toutes les cheminées.'
    },
    {
        id: 'etoiles',
        lutin: 'paillette',
        titre: 'Les étoiles volées',
        histoire: 'Paillette a décroché toutes les étoiles du sapin… et les a collées sur le mur d’escalade !',
        mission: 'Allez chercher les étoiles en bas du mur (les pieds au sol ou sur la première prise) et rapportez-les au sapin.',
        cachette: 'Le grelot est caché derrière la dernière étoile.',
        symbole: 'renne',
        interaction: 'flocons',
        bravo: 'Le sapin brille à nouveau !'
    }
];

const NOEL_FIN = {
    titre: 'Les 8 grelots sont revenus !',
    // « {prenom} » est remplacé par le prénom de l'enfant.
    texte: [
        'Le traîneau peut s’envoler…',
        'Merci {prenom}, tu es un vrai lutin grimpeur !',
        'Les lutins promettent d’être sages… jusqu’à l’année prochaine.'
    ],
    accueil: 'Va vite montrer cet écran à l’accueil !',
    // Texte de l'enregistrement de fin (la voix ne peut pas dire le prénom).
    voix: 'Les 8 grelots sont revenus ! Le traîneau peut s’envoler ! Merci, tu es un vrai lutin grimpeur ! Les lutins promettent d’être sages… jusqu’à l’année prochaine. Va vite montrer cet écran à l’accueil !'
};

// Voix enregistrée : mettre « active: true » quand les fichiers sont dans le dossier.
// La liste des fichiers à enregistrer et leurs textes s'affiche avec noel.html?script
const NOEL_VOIX = {
    active: false,
    dossier: 'noel/audio/',
    extension: '.mp3'
};
