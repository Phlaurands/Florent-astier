/**
 * Formules et abonnement.
 *
 * Grille arbitrée par Florent sur sa connaissance du marché local, en dessous
 * du calcul théorique (une page = un jour = 500 €) parce qu'un petit commerce
 * du Gard ne sort pas 2500 € de trésorerie d'un coup.
 *   · Essentiel  1 jour   →   500 €   soit 500 €/jour
 *   · Vitrine    2 à 3 j  →   900 €   soit 300 à 450 €/jour
 *   · Complet    5 j      →  1900 €   soit 380 €/jour
 *
 * ⚠️ C'est un plancher, pas un point de départ pour négocier plus bas. Si une
 * formule dépasse le temps prévu, réduis le périmètre plutôt que le prix.
 *
 * Le nombre de séries de modifications est annoncé dans chaque formule : sans
 * cette borne, un prix fixe face à des allers-retours illimités transforme
 * n'importe quelle marge en perte. C'est le vrai risque du modèle, pas le tarif.
 */

export interface Offre {
  id: string;
  nom: string;
  /** Prix plancher en euros, affiché « à partir de X € ». null = à trancher. */
  prix: number | null;
  /** Délai annoncé, tel qu'il sera engagé auprès du client. */
  delai: string;
  /** Une phrase : à qui s'adresse cette formule. */
  pour: string;
  /** Ce qui est inclus. TODO : à confirmer formule par formule. */
  inclus: string[];
  /** Met la carte en avant visuellement. Une seule à la fois. */
  miseEnAvant?: boolean;
}

export const OFFRES: Offre[] = [
  {
    id: 'essentiel',
    nom: 'Essentiel',
    prix: 500,
    delai: 'Livré en 7 jours',
    pour: 'Vous n’avez rien, ou seulement une page Facebook. Il vous faut une adresse à vous, trouvable, que l’on puisse donner sans rougir.',
    inclus: [
      'Une page complète, pensée pour le téléphone',
      'Vos horaires, votre adresse, votre téléphone',
      'Votre fiche Google mise en cohérence',
      'Nom de domaine et mise en ligne compris',
      'Deux séries de modifications comprises',
    ],
  },
  {
    id: 'vitrine',
    nom: 'Vitrine',
    prix: 900,
    delai: 'Livré en 7 jours',
    pour: 'Vous avez plusieurs choses à montrer (une carte, des prestations, des réalisations) et vous voulez remonter sur les recherches de votre secteur.',
    inclus: [
      'Quatre à six pages selon votre activité',
      'Vos photos retravaillées et optimisées',
      'Formulaire de contact ou de devis',
      'Référencement local sur vos communes',
      'Vous pouvez modifier vos contenus vous-même',
      'Deux séries de modifications comprises',
    ],
    miseEnAvant: true,
  },
  {
    id: 'complet',
    nom: 'Complet',
    prix: 1900,
    delai: 'Délai annoncé au premier rendez-vous',
    pour: 'Votre site doit faire quelque chose : prendre des rendez-vous, envoyer des devis, afficher un planning. On construit sur mesure.',
    inclus: [
      'Tout ce que contient la formule Vitrine',
      'Réservation, prise de rendez-vous ou devis en ligne',
      'Rédaction des textes avec vous',
      'Trois séries de modifications comprises',
      'Suivi pendant les trois mois qui suivent',
    ],
  },
];

/**
 * Remplace l'ancienne ligne d'abonnement.
 *
 * Décision de Florent : pas d'abonnement mensuel sur cette activité. Les
 * agences locales en imposent un, donc ne pas en avoir devient un argument
 * plutôt qu'un manque à gagner.
 */
export const SANS_ABONNEMENT = {
  titre: 'Pas d’abonnement, et payable en deux fois',
  description:
    'Le site et le nom de domaine vous appartiennent. Vous payez une fois, pas un loyer tous les mois pour garder votre propre site en ligne. Et vous réglez en deux fois : 30 % au démarrage, le reste à la mise en ligne, une fois que vous avez vu le résultat.',
};
