'use strict';
// NE JAMAIS MODIFIER CE FICHIER : les QR codes déjà créés deviendraient illisibles.
// Instantané des textes de départ, qui sert de dictionnaire de compression aux liens des
// parties personnalisées. Les textes du jeu se changent dans js/perso/base-*.js.
const PERSO_DICO = {
l: `un ne change pas l
le lutin gourmand
Hi hi hi ! Pépin s’est enfui ! Vite, suis ses traces vertes !
Pépin a caché un grelot magique par ici… Cherche-le bien !
le lutin maladroit
Ding ding ! Grelot s’est enfui ! Vite, suis ses traces rouges !
Ding ding ! Grelot a caché un grelot magique par ici… Cherche-le bien !
la lutine coquine
Hi hi ! Paillette s’est enfuie ! Vite, suis ses traces violettes !
Paillette a caché un grelot magique par ici… Cherche-le bien !
Les trois lutins
Pépin, Grelot et Paillette
Oh ! Les trois lutins se sont enfuis ! Vite, suis leurs traces !
Les trois lutins ont caché un grelot magique par ici… Cherche-le bien !
enfant touche le même dessin dans l
le bonhomme de neige
le Père Noël
le sucre d’orge
La mission des lutins farceurs
Cette nuit, le Père Noël a prêté la salle Climb Up à ses trois lutins, pour qu’ils s’entraînent à grimper… dans les cheminées !
Mais Pépin, Grelot et Paillette ont fait plein de bêtises. Et le pire : ils ont caché les {nombre} grelots magiques du traîneau ! Sans eux, le traîneau ne pourra pas voler.
Tu veux bien nous aider à tout réparer ?
enfuit, puis l
Chut… J’entends un lutin qui ricane, pas loin d’ici !
Le grelot rejoint le traîneau du Père Noël…
Le voilà ! Regarde la bêtise qu’il est en train de faire…
Le lutin s’est caché derrière la porte ! Toque 3 fois pour qu’elle s’ouvre.
Le lutin s’est endormi ! Secoue le téléphone (ou touche-le) pour le réveiller.
Le lutin s’est caché dans un cadeau ! Touche les cadeaux pour le trouver.
La fenêtre est toute gelée ! Frotte l’écran avec ton doigt pour voir le lutin.
Oh ! Il fait tout noir ! Promène ton doigt sur l’écran pour éclairer et trouver le lutin.
Le lutin joue à cache-cache ! Touche-le vite quand il sort la tête.
Le lutin s’est caché sous la neige ! Attrape 5 flocons pour la faire fondre.
Le lutin est tombé dans la cheminée ! Tire la corde vers le bas pour le remonter.
ordre de ce tableau est l
action que fait l
Les chaussons dépareillés
Pépin a voulu essayer tous les chaussons d’escalade… et il les a tous mélangés !
Retrouvez les paires de chaussons dans le tas et rangez-les deux par deux.
Le grelot est caché dans un chausson.
Merci ! Pépin promet de ranger ses chaussons… enfin, il va essayer.
Les prises mélangées
Pépin a joué au jongleur avec les prises… et maintenant elles sont toutes mélangées !
Rangez chaque prise dans le cerceau de la même couleur.
Le grelot est caché sous une prise.
Toutes les couleurs sont rangées, quel travail !
La corde emmêlée
Ding ding ! Grelot s’est pris les pieds dans la corde… et l’a laissée traîner par terre comme un serpent !
Marchez sur la corde comme un funambule, d’un bout à l’autre, sans tomber dans la neige.
Le grelot est caché au bout de la corde.
Quel équilibre ! Même Grelot n’y arrive pas.
La rivière de neige
En courant, Grelot a renversé un énorme sac de neige ! Il y en a partout… Pour traverser la rivière, il faut passer par le chemin magique des lutins.
Traversez la rivière en suivant le parcours, du début jusqu’à la fin, sans mettre les pieds dans la neige : on marche en équilibre, on enjambe, on saute d’un îlot à l’autre…
Le grelot attend de l’autre côté de la rivière.
Tu as traversé sans te mouiller les pieds !
La montagne dévissée
Ding ding ! Grelot a voulu jouer au bricoleur avec un tournevis… et il a dévissé toutes les prises de la montagne ! Elles roulent partout.
Revissez les prises sur la montagne (le volume) : on pose une prise sur un trou, puis on tourne, on tourne… jusqu’à ce qu’elle tienne bien.
Le grelot est caché derrière la montagne.
La montagne a retrouvé toutes ses prises ! Tu es un vrai lutin bricoleur.
Les boules de neige
Paillette a fait une grande bataille de boules de neige… et elle n’a rien rangé !
Lancez toutes les boules de neige dans la hotte du Père Noël.
Le grelot est caché au fond de la hotte.
En plein dans la hotte ! Tu es un champion du lancer.
L’entraînement des lutins
Pour passer dans les cheminées, il faut être costaud ! Les trois lutins ont construit un parcours d’entraînement géant… et ils ont caché un grelot tout au bout.
Faites tout le parcours du combattant, du départ jusqu’à l’arrivée : on rampe, on saute, on grimpe… comme à l’entraînement des lutins du Père Noël !
Le grelot est caché à l’arrivée du parcours.
Quel champion ! Tu es prêt à passer dans toutes les cheminées.
Les étoiles volées
Paillette a décroché toutes les étoiles du sapin… et les a collées sur le mur d’escalade !
Allez chercher les étoiles en bas du mur (les pieds au sol ou sur la première prise) et rapportez-les au sapin.
Le grelot est caché derrière la dernière étoile.
Le sapin brille à nouveau !
Les {nombre} grelots sont revenus !
Le traîneau peut s’envoler…
Merci {prenom}, tu es un vrai lutin grimpeur !
Les lutins promettent d’être sages… jusqu’à l’année prochaine.
Va vite montrer cet écran à l’accueil !
Les {nombre} grelots sont revenus ! Le traîneau peut s’envoler ! Merci, tu es un vrai lutin grimpeur ! Les lutins promettent d’être sages… jusqu’à l’année prochaine. Va vite montrer cet écran à l’accueil !
{"j":"l","salle":"Climb Up ","titre":"Les ","intro":"","recompense":"","etapes":["chaussons","prises","corde","riviere","montagne","boules","parcours","etoiles"],"d":{"chaussons":{"titre":"","mission":"","histoire":"","cachette":"Le grelot est ","bravo":"","lutin":"pepin","fixe":1}`,
e: `un ne change pas l
écharpe ni de guirlande autour du cou : ça peut se prendre dans le système d
un bonnet de Père Noël
un serre-tête de renne
rien sur la tête
un badge étoile
un badge sapin
un badge flocon
, portrait: 
Le Père Noël
le chef de l’enquête
le bonhomme de neige
le sucre d’orge
la chaussette
Des énigmes pour débuter. Le carnet vous aide à rayer les suspects. Un adulte avec vous, c’est conseillé !
Agents spéciaux
Des énigmes plus corsées et des indices piégés. À vous de tout déduire !
Le sabotage du traîneau
Cette nuit, à {heure}, quelqu’un s’est glissé dans le hangar et a volé les {nombre} cristaux d’étoile qui font voler le traîneau du Père Noël !
L’horloge du tableau de bord s’est arrêtée pile à cette heure-là. Et cette nuit, il n’y avait que les moniteurs de Climb Up dans la salle…
Le Père Noël vous nomme enquêteurs officiels. Interrogez les lutins, grimpez chercher les indices, et démasquez le coupable !
Pour les 6 – 9 ans, un adulte (parent, grand frère ou grande sœur) accompagne l’équipe, c’est conseillé : il aide à lire les documents, mais ce sont les enfants qui cherchent !
Pour les 6 – 9 ans, un adulte (parent, grand frère ou grande sœur) t’accompagne, c’est conseillé : il aide à lire les documents, mais c’est toi qui cherches !
Faites les lieux dans l’ordre que vous voulez. Une voie est occupée ? Allez à un autre lieu et revenez plus tard.
Fais les lieux dans l’ordre que tu veux. Une voie est occupée ? Va à un autre lieu et reviens plus tard.
Les indices sont dans la salle, pas dans le téléphone : fouillez, lisez, déchiffrez ! Le téléphone vous guide et vérifie vos réponses.
Les indices sont dans la salle, pas dans le téléphone : fouille, lis, déchiffre ! Le téléphone te guide et vérifie tes réponses.
Aux ateliers d’escalade, un équipier grimpe chercher sur le mur ce dont l’équipe a besoin pour l’énigme. L’appli dit qui, à tour de rôle : tout le monde grimpera.
Aux ateliers d’escalade, tu grimpes chercher sur le mur ce dont tu as besoin, puis tu résous l’énigme au sol.
Grimpe chercher sur le mur ce dont l’équipe a besoin, puis redescends.
Pendant ce temps, préparez-vous pour l’énigme.
De retour au sol, tu résoudras l’énigme avec ce que tu as rapporté.
un ours en peluche
une lampe frontale
des chaussons d’escalade
un baudrier rose
un puzzle de 1000 pièces
un sac à magnésie
une corde à sauter
un livre de blagues
une boule à neige
Nuit du 23 au 24 décembre
Nuit du 19 au 20 décembre
Contrôle de la corde
Corde changée
Corde rangée
Nuit du 20 au 21 décembre
Voie violette
Voie blanche
Nuit du 21 au 22 décembre
Début du contrôle
Fin du contrôle
Nuit du 22 au 23 décembre
indice donné quand le défi d
Pépin s’entraînait à descendre dans les cheminées… et il est resté coincé tout en haut ! Il y a laissé un message codé : allez le chercher, puis déchiffrez-le.
Au relais, une enveloppe contient le message codé de Pépin. Prends-en UN exemplaire, range-le dans ta poche et redescends.
Pendant ce temps, trouvez la grille de l’alphabet lutin affichée près de la voie.
De retour au sol, déchiffre le message avec la grille de l’alphabet lutin affichée près de la voie.
Le message codé de Pépin
Le message rapporté du relais est écrit en alphabet lutin : chaque dessin est une lettre. Déchiffrez-le avec la grille affichée près de la voie !
Au relais des deux voies : une enveloppe avec des exemplaires du message codé (un par équipe). Près des voies, hors de la zone de réception : la grille de l’alphabet lutin.
Que cache le message VERT ?
Cherchez chaque dessin dans la grille et notez la lettre écrite à côté.
Que cache le message ROUGE ?
BOULES DE NEIGE
Cherchez chaque dessin dans la grille. S’il y a plusieurs mots, un espace les sépare.
Pépin : « De ma cheminée, je voyais une bataille de boules de neige devant la salle, à {heure} pile. Les boules venaient de {qui} ! Alibi confirmé ! »
Pépin : « Coincé dans le conduit, j’entendais une bataille de boules de neige. Elle a commencé à 23 h 15… et elle ne s’est arrêtée qu’à minuit, à cause d’une plaque de verglas. La voix qui comptait les points, je l’ai reconnue : c’était {qui}, sans hésiter. »
Pépin : « À {heure} pile, je faisais une bataille de boules de neige devant la salle, avec {qui}. Alibi confirmé ! »
L’atelier des grelots
Grelot était à l’atelier toute la nuit, mais il ne se souvient plus de qui était avec lui. Heureusement, chaque cadeau emballé porte une étiquette…
Les étiquettes des cadeaux
Sur la table de l’atelier, des paquets cadeaux attendent. Chacun porte une étiquette : retournez les paquets, lisez les étiquettes et comparez les heures !
Attacher les 12 étiquettes à de vrais paquets cadeaux (boîtes vides emballées) posés sur la table.
Trouvez l’étiquette du cadeau emballé à {heure}. Quelle est la signature ?
], reponse: 
Regardez l’heure écrite en bas de chaque étiquette.
Entre 23 h 30 et minuit, combien d’étiquettes sont signées « {qui} » ?
Vérifiez bien la signature ET l’heure de chaque étiquette.
Grelot : « Ça me revient ! À {heure}, j’emballais des cadeaux à l’atelier avec {qui}. Personne n’est sorti de la nuit. Alibi confirmé ! »
Grelot : « Les étiquettes le prouvent : de 23 h 35 à 23 h 55, les cadeaux sont signés {qui}. Impossible d’emballer aussi vite et d’être au hangar à {heure} ! »
Grelot : « À {heure}, j’emballais des cadeaux à l’atelier avec {qui}. Alibi confirmé ! »
Le grand sapin
Paillette a décoré le grand sapin en corde accroché au mur… puis elle a remarqué quelque chose de brillant ! Pour qu’elle vous raconte, retrouvez les lettres cachées sur les boules.
Grimpe le long du sapin en corde. Sur chaque boule, il y a une lettre et un numéro : retiens-les (ou dis-les à ton équipe), puis redescends.
Aidez le grimpeur à repérer les boules et notez les lettres.
De retour au sol, tu entreras le mot formé par les lettres dans l’appli.
Les boules du sapin
Des boules de Noël ({lettres} en tout) sont accrochées au sapin en corde, sur le mur. Chacune porte une lettre et un numéro : le grimpeur les lit en montant, et depuis le sol, l’équipe l’aide à les repérer.
Fixer le sapin en corde sur le mur, le long des deux voies, et y accrocher les {lettres} boules plastifiées à des hauteurs différentes. Les boules et la corde du sapin ne doivent gêner ni les prises ni la corde d’assurage : installation à valider par le moniteur de la voie.
Rangez les lettres dans l’ordre des numéros. Quel mot trouvez-vous ?
Il y a {lettres} boules. Notez chaque lettre sous son numéro, de 1 à {lettres}.
Paillette : « Au pied du traîneau, j’ai trouvé une paillette dorée en forme d’étoile. Elle est tombée d’un badge étoile ⭐ ! Le voleur porte un badge étoile. »
Paillette : « Près du traîneau, j’ai ramassé des paillettes dorées à cinq branches. Ce ne sont pas les miennes : les miennes sont violettes ! Elles ont exactement la forme d’un des badges des moniteurs… »
La piste des empreintes
Cette nuit, Paillette a vu le voleur escalader le mur… Il a laissé des traces de mains et de pieds ! Trois pistes mènent chacune à un morceau du code secret.
Pose tes mains et tes pieds sur les empreintes de TA couleur et suis la piste jusqu’au dessin. Retiens-le, puis redescends.
Notez le dessin rapporté par chaque grimpeur, dans l’ordre des pistes.
Grimpe les 3 pistes l’une après l’autre (rouge, verte, puis bleue) et note chaque dessin.
la piste rouge
la piste verte
la piste bleue
Les trois pistes
Sur le mur, trois pistes d’empreintes (rouge, verte, bleue) mènent chacune à un dessin. Il faut grimper les trois pistes et rapporter les trois dessins, dans l’ordre : rouge, verte, bleue.
Avec le moniteur de la voie : coller sur le mur 3 pistes d’empreintes (mains et pieds, une couleur par piste) à côté des prises à utiliser, sans les masquer. Au bout de chaque piste, la carte avec son dessin.
Quels sont les 3 dessins, dans l’ordre des pistes (rouge, verte, bleue) ?
, reponse: [
Chaque carte indique sa couleur de piste et son numéro (1, 2 ou 3).
Paillette : « Les traces passaient devant la machine à chocolat chaud, en panne. À {heure}, j’y ai vu {qui}, en pleine réparation, avec du chocolat partout ! Alibi confirmé ! »
Paillette : « La machine à chocolat chaud est tombée en panne à 23 h 20, et elle a refait son premier chocolat à 23 h 55. Entre les deux, il fallait tenir les tuyaux sans les lâcher une seconde. La fiche de réparation est signée {qui}. »
Paillette : « À {heure}, je réparais la machine à chocolat chaud avec {qui}. Alibi confirmé ! »
Le toit des rennes
Cette nuit, le Père Noël entraînait les rennes à atterrir sur le toit. Il a laissé là-haut un télégramme… en code morse !
Au relais, une enveloppe contient le télégramme du Père Noël. Prends-en UN exemplaire, range-le dans ta poche et redescends.
Pendant ce temps, trouvez le tableau du code morse affiché près de la voie.
De retour au sol, déchiffre le télégramme avec le tableau du code morse affiché près de la voie.
Le télégramme du Père Noël
Le télégramme rapporté du toit est écrit en morse : un point (•) est un son court, un trait (—) un son long. Retrouvez chaque lettre avec le tableau affiché près de la voie.
Au relais des deux voies : une enveloppe avec des exemplaires du télégramme (un par équipe). Près des voies, hors de la zone de réception : le tableau du code morse.
Quel mot dit le télégramme VERT ?
Les lettres sont séparées par un grand espace. Cherchez chaque groupe de points et de traits dans le tableau.
Quel mot dit le télégramme ROUGE ?
Attention : • — et — • ne sont pas la même lettre !
Le Père Noël : « À {heure}, j’étais sur le toit avec {qui} : il fallait tenir les lampes de la piste d’atterrissage. Alibi confirmé. Ho ho ho ! »
Le Père Noël : « Les rennes ont atterri sur le toit à 23 h 30, à 23 h 40 et à 23 h 50. À chaque atterrissage, qui tenait les lampes de la piste ? Toujours {qui}. Sans cette aide, Tornade se serait posé dans la cheminée ! »
Le Père Noël : « À {heure}, j’étais sur le toit avec {qui}, pour faire atterrir les rennes. Alibi confirmé. Ho ho ho ! »
La grotte de glace
Un message a été gravé sur la paroi de la grotte… mais il est écrit à l’envers ! Pour le lire, il va falloir ruser.
Le message en miroir
Trouvez le message gravé dans la grotte. Il est écrit en miroir : lisez-le dans un miroir… ou avec la caméra selfie du téléphone !
Afficher la feuille « message en miroir » dans le coin sombre. Si possible, poser un petit miroir à côté.
À 23 h 35, la porte de la grotte s’est refermée sur {qui}, en pleine fabrication de neige de Noël. Elle ne s’ouvre que de l’extérieur ! Je suis venu l’ouvrir à minuit. Signé : Grelot.
Qui était dans la grotte à {heure} ?
La caméra selfie du téléphone fait comme un miroir : filmez le message !
À quelle heure Grelot a-t-il ouvert la porte de la grotte ?
Lisez le message jusqu’au bout, juste avant la signature.
Grelot : « À {heure}, la porte de la grotte était fermée, avec {qui} à l’intérieur. Impossible d’être au hangar. Alibi confirmé ! »
La porte de la grotte s’est refermée à 23 h 35 sur {qui}, et Grelot ne l’a ouverte qu’à minuit. Impossible d’être au hangar à {heure} !
Grelot : « À {heure}, je fabriquais de la neige dans la grotte avec {qui}. Alibi confirmé ! »
La boîte aux lettres du ciel
Une lettre bizarre a été déposée cette nuit dans la boîte aux lettres du Père Noël… mais le vent l’a déchirée et les morceaux se sont envolés sur le mur !
Les morceaux de la lettre sont accrochés sur le mur, dans des pochettes. En montant, prends UN morceau dans chaque pochette (il y en a 7), puis redescends.
Comptez les pochettes avec le grimpeur pour qu’il n’en oublie aucune.
De retour au sol, remets les morceaux dans l’ordre sur la table.
La lettre déchirée
Sur la table près de la voie, remettez les 7 morceaux rapportés dans le bon ordre, puis lisez les lettres écrites en rouge, de haut en bas.
Sur le mur, le long des deux voies : 7 pochettes (une par morceau de lettre), avec un exemplaire du morceau par équipe. Une table à l’écart des voies pour reconstituer la lettre.
Quel mot forment les lettres rouges ?
Commencez par « Cher Père Noël », c’est forcément le haut de la lettre.
Cher Père Noël,
cette année, je ne veux pas de cadeau.
Je rêve depuis tout petit
de conduire ton traîneau
au-dessus des montagnes,
une seule fois…
Je te le rendrai avant le matin, promis !
Voilà le mobile ! Le voleur ne voulait pas faire de mal : il rêvait de conduire le traîneau. La lettre n’est pas signée… mais elle sent le chocolat chaud et la magnésie.
Voilà le mobile : le voleur voulait juste conduire le traîneau. La lettre n’est pas signée, mais elle a été écrite par quelqu’un de la salle : elle sent la magnésie. Ce mobile ne désigne personne… croisez-le avec les preuves !
Le Père Noël : « J’ai reçu une lettre sans signature : quelqu’un de la salle rêve de conduire mon traîneau. Voilà pourquoi les cristaux ont été volés ! Reste à savoir qui… »
Le hangar du traîneau
En réparant le moteur du traîneau, Pépin a trouvé quelque chose de bizarre. Il a écrit un message en bas du mur… mais il l’a écrit la tête en bas, comme un lutin farceur !
La tête à l’envers
Le message en bas du mur est écrit à l’envers. Posez vos mains sur les empreintes de mains au sol, dos au mur, et regardez entre vos jambes : la tête en bas, le message se lit à l’endroit !
Scotcher le message (imprimé à l’envers) en bas du mur, hors des voies. Coller les 2 empreintes de mains au sol, à environ 1,5 mètre du mur, sur un tapis si possible.
Coincé dans le moteur du traîneau, j’ai trouvé un gros POMPON blanc tout doux… et quelques poils de fausse fourrure ROUGE. Signé : Pépin.
Qu’est-ce que Pépin a trouvé dans le moteur ? (un mot écrit en grand)
Mains sur les empreintes, regardez entre vos jambes : le mot est écrit en grosses lettres.
De quelle couleur étaient les poils de fausse fourrure ?
Pépin : « Un gros pompon blanc tout doux… Il vient d’un bonnet de Père Noël 🎅 ! Le voleur porte un bonnet. »
Pépin : « Une boule blanche toute douce et des poils de fausse fourrure rouge… Aucun renne n’a de fourrure rouge. Qu’est-ce qui peut perdre ça, d’après vous ? »
Pépin : « Dans le moteur du traîneau, j’ai trouvé un gros pompon blanc tout doux. Il vient d’un bonnet de Père Noël 🎅 ! »
Le registre des cordes
Chaque nuit, les moniteurs vérifient les cordes et notent tout dans le registre. Mais le voleur a arraché les pages et les a scotchées en bas du mur !
Un équipier fait la traversée
Fais la traversée en bas du mur. Les pages du registre sont scotchées le long du mur : lis-les en traversant pour trouver la bonne nuit.
Les autres attendent leur tour. Chacun peut faire la traversée à son tour pour relire une page.
De retour au sol, réponds à la question. Tu peux refaire la traversée pour relire une page.
Les pages du registre sont scotchées en bas du mur, dans le désordre : on les lit pendant la traversée. Trouvez la bonne nuit, celle du vol ({nuit}), et lisez-la attentivement.
Scotcher la couverture puis les 5 pages des nuits, dans le désordre, en bas du mur le long d’une traversée. Hauteur et zone de la traversée (pieds près du sol, tapis) à valider par le moniteur.
La nuit du vol, quelle signature trouve-t-on à {heure} ?
Attention, plusieurs nuits ont une ligne à {heure} ! Prenez la page de la nuit du vol.
La nuit du vol, combien de minutes a duré le contrôle de la voie bleue ?
Cherchez « Début du contrôle » et « Fin du contrôle » sur la page de la bonne nuit.
Le Père Noël : « Exact ! Un nœud a été refait sur la voie bleue à {heure}, et la ligne est signée {qui}. Alibi confirmé ! »
Le Père Noël : « Bien vu ! Le contrôle de la voie bleue a duré de 23 h 25 à 23 h 55, sans pause, et il est signé {qui}. Impossible d’être au hangar à {heure} ! »
Le Père Noël : « À {heure}, je vérifiais les cordes de la voie bleue avec {qui}. Alibi confirmé ! »
Qui a volé les cristaux d’étoile ?
Hmm… cet indice ne colle pas avec {nom}. Relisez bien votre carnet, enquêteurs !
Hmm… cet indice ne colle pas avec {nom}. Relis bien ton carnet !
Le coupable a caché les cristaux. Pour savoir où, remettez dans l’ordre les lettres trouvées à chaque lieu.
« D’accord, d’accord… c’est moi ! », avoue {nom} en rougissant sous son bonnet.
« Je voulais juste conduire le traîneau, une seule fois. J’ai caché les cristaux {cachette} pour que personne ne les trouve avant demain… »
Le Père Noël éclate de rire : « Ho ho ho ! Il suffisait de demander ! Cette nuit, tu viendras faire la tournée avec moi. »
Courez à l’accueil (sans courir !) et demandez à regarder {cachette}…
Chut ! Vous faites maintenant partie de la brigade du Père Noël. Ne révélez rien aux autres équipes !
{"j":"e","salle":"Climb Up ","titre":"","intro":"","mdp":"","astuce":"","cachette":"dans ","equipe":[["Alex",0,0,0],["Marie",1,1,1],["Thomas",2,2,0]],"coupable":0,"lieux":["cheminee","atelier","sapin","empreintes","toit","grotte","boite","hangar","registre"],"libres":["registre"],"d":{"cheminee":{"titre":"","accroche":"","consigne":"","materiel":"","indice":""}},"l":{"sapin":{"titre":"Le ","accroche":"","mission":"","materiel":"","q1":"Combien ","r1":"","w1":"","q2":"Quel ","r2":"","w2":"","aide":"","indice":"","type":"sol"}`
};
