/**
 * Contenu des onglets d'audience.
 *
 * L'`id` sert de valeur au paramètre d'URL `?metier=` : le changer casse les
 * liens déjà partagés.
 *
 * Chaque panneau vise une requête que le commerçant se pose vraiment, et
 * emploie le vocabulaire qu'il utiliserait lui-même, ce qui fait à la
 * fois le SEO et la lecture.
 */

/** Nom du paramètre d'URL portant l'onglet actif. */
export const AUDIENCE_PARAM = 'metier';

/**
 * Onglet affiché par défaut.
 *
 * Volontairement un littéral, et non `AUDIENCES[0].id` : le script client
 * importe cette constante, et la faire dépendre du tableau y embarquerait tout
 * le contenu des panneaux, déjà présent dans le HTML. La cohérence est
 * vérifiée au build par le composant.
 */
export const DEFAULT_AUDIENCE = 'restaurant';

export interface Audience {
  id: string;
  /** Libellé de l'onglet, court : il doit tenir sur une ligne. */
  label: string;
  /** Phrase d'ouverture du panneau. */
  headline: string;
  /** Trois arguments, pas plus : au-delà, plus personne ne lit. */
  points: Array<{ title: string; body: string }>;
}

export const AUDIENCES: Audience[] = [
  {
    id: 'restaurant',
    label: 'Restaurant',
    headline:
      'Avant de pousser votre porte, on regarde votre carte. Sur un téléphone, dans la rue, à 20 h, avec une barre de réseau.',
    points: [
      {
        title: 'Votre carte lisible sur téléphone',
        body: 'Fini le PDF qui met dix secondes à s’ouvrir et qu’on lit à la loupe. Votre carte s’affiche instantanément, se modifie en deux minutes quand le plat du jour change, et donne faim avant même la réservation.',
      },
      {
        title: 'Vos horaires sans avoir à appeler',
        body: 'Ouvert ce midi ? Fermé le lundi ? C’est la question la plus posée, et elle doit trouver sa réponse en un coup d’œil. Sinon le client appelle le restaurant d’à côté, ou n’appelle personne.',
      },
      {
        title: 'Trouvé sur « restaurant + votre ville »',
        body: 'Votre site et votre fiche Google se répondent : mêmes horaires, même adresse, mêmes photos. C’est précisément ce que Google vérifie pour décider qui remonte dans les résultats du coin.',
      },
    ],
  },
  {
    id: 'beaute',
    label: 'Coiffeur & esthétique',
    headline:
      'On prend rendez-vous le soir, depuis son canapé, quand votre salon est fermé et que personne ne peut décrocher.',
    points: [
      {
        title: 'La prise de rendez-vous en ligne',
        body: 'Un site qui prend les rendez-vous travaille pendant que vous coupez, pendant que vous fermez, pendant que vous dormez. Vous récupérez le temps passé au téléphone entre deux clients.',
      },
      {
        title: 'Vos prestations et vos tarifs, sans flou',
        body: 'Un client qui ne trouve pas le prix d’une couleur imagine le pire et va voir ailleurs. Afficher clairement vos prestations écarte les mauvaises surprises, des deux côtés.',
      },
      {
        title: 'Vos réalisations en photo',
        body: 'Dans votre métier, on achète ce qu’on voit. Une galerie propre, qui charge vite et rend justice à votre travail, convainc mieux que n’importe quel argument écrit.',
      },
    ],
  },
  {
    id: 'artisan',
    label: 'Artisan',
    headline:
      'Avant de vous confier ses travaux, un particulier veut voir ce que vous avez déjà fait, et vérifier que vous intervenez chez lui.',
    points: [
      {
        title: 'Vos chantiers parlent pour vous',
        body: 'Des photos avant/après valent tous les diplômes. Elles rassurent sur la qualité du travail et sur le sérieux, avant même le premier appel.',
      },
      {
        title: 'Votre zone d’intervention, noir sur blanc',
        body: 'Nommer les communes que vous couvrez évite les appels inutiles, et vous fait remonter sur les recherches de ces communes précises. Deux bénéfices pour une seule page.',
      },
      {
        title: 'Une demande de devis en trois champs',
        body: 'Nom, téléphone, besoin. Un formulaire long fait fuir ; un formulaire court vous met en relation. Vous rappelez, et la conversation commence là où elle est utile.',
      },
    ],
  },
  {
    id: 'sport',
    label: 'Salle de sport',
    headline:
      'Quelqu’un qui hésite à s’inscrire cherche trois choses : combien ça coûte, quand c’est ouvert, et à quoi ça ressemble vraiment.',
    points: [
      {
        title: 'Vos formules, sans ambiguïté',
        body: 'Engagement, sans engagement, accès libre, cours compris : présenté clairement, ce qui ressemble à un labyrinthe devient une décision simple à prendre.',
      },
      {
        title: 'Le planning toujours à jour',
        body: 'Un planning faux est pire que pas de planning : il envoie quelqu’un devant une porte fermée. Le vôtre se met à jour en quelques clics, sans m’appeler.',
      },
      {
        title: 'La première visite',
        body: 'Séance d’essai, visite libre, premier rendez-vous : dites ce qui se passe concrètement quand on franchit la porte. C’est ce qui débloque les hésitants.',
      },
    ],
  },
  {
    id: 'autre',
    label: 'Autre',
    headline:
      'Cabinet, boutique, garage, école de musique, thérapeute : la logique ne change pas.',
    points: [
      {
        title: 'Être trouvé par les gens d’ici',
        body: 'La plupart des recherches qui comptent pour vous se terminent par un nom de ville. Un site construit autour de votre activité et de votre secteur vous place devant ces recherches-là.',
      },
      {
        title: 'Répondre aux questions qu’on vous pose',
        body: 'Vous connaissez déjà les cinq questions que l’on vous pose au téléphone toute la journée. Elles font le contenu du site, et vous rendent une partie de vos journées.',
      },
      {
        title: 'Donner envie de vous contacter',
        body: 'Un site n’a pas à tout dire. Il doit donner assez confiance pour qu’on décroche son téléphone. C’est à ça qu’il sert, et à rien d’autre.',
      },
    ],
  },
];
