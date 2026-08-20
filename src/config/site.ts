/**
 * Source unique de vérité du site.
 * Header, contact, JSON-LD et Open Graph lisent tous ici : un seul endroit à modifier.
 */

export const site = {
  name: 'Florent Astier',
  role: 'Création de sites vitrine',
  url: 'https://florentastier.com',
  locale: 'fr_FR',
  lang: 'fr',

  title: 'Création de site vitrine à Nîmes et dans le Gard | Florent Astier',
  description:
    'Je crée le site internet des commerces et indépendants du Gard : restaurants, coiffeurs, artisans. Livré en 7 jours, prix annoncé d’avance, un seul interlocuteur.',

  contact: {
    email: 'florenttier@gmail.com',
    /** Objet pré-rempli des liens mailto, pour trier les demandes. */
    sujet: 'Demande pour un site',
    /**
     * Pas de téléphone public : choix de Florent, qui ne décroche pas aux
     * numéros inconnus.
     *
     * ⚠️ Non conforme au sens strict : la LCEN (art. 6-III-1) exige le numéro
     * de téléphone de l'éditeur professionnel, au même titre que l'adresse.
     * Le risque de sanction est théorique, mais la non-conformité affaiblit sa
     * position en cas de litige avec un client.
     *
     * Solution recommandée : une seconde ligne dédiée au professionnel (appli
     * type OnOff ou SIM prépayée, 5 à 10 €/mois, moins cher qu'une
     * domiciliation). Elle règle aussi la réticence d'origine, puisqu'un appel
     * sur cette ligne est forcément un prospect.
     *
     * Renseigner ici suffit : le numéro apparaît alors dans le footer et dans
     * les données structurées, sans devenir le bouton principal.
     */
    phone: null as string | null,
  },

  /**
   * Mentions légales, obligatoires (LCEN art. 6-III-1) : nom, domicile,
   * téléphone, et numéro d'identification pour une activité professionnelle.
   *
   * L'adresse est celle du domicile, faute de local : c'est le cas de la
   * plupart des micro-entreprises. À noter qu'elle est déjà diffusée par
   * défaut dans la base SIRENE (annuaire-entreprises.data.gouv.fr), donc la
   * publier ici n'ajoute pas d'exposition.
   */
  legal: {
    statut: 'Micro-entreprise',
    siret: '90523239300017',
    adresse: '84 chemin des Pins',
    codePostal: '30730',
    ville: 'Saint-Mamert-du-Gard',
    pays: 'France',
    /** Franchise en base : régime par défaut de la micro-entreprise. */
    tva: 'TVA non applicable, article 293 B du CGI',
    /**
     * TODO : à confirmer une fois le déploiement arrêté. Vercel convient mieux
     * que Railway pour un site statique (CDN, gratuit, pas de service à faire
     * tourner).
     */
    hebergeur: {
      nom: 'Vercel Inc.',
      adresse: '440 N Barranca Ave #4133, Covina, CA 91723, États-Unis',
      site: 'https://vercel.com',
    },
  },

  /** Zone couverte : sert au SEO local et au schéma LocalBusiness. */
  area: {
    city: 'Nîmes',
    region: 'Gard',
    regionCode: 'FR-30',
    country: 'FR',
    /**
     * Classées par éloignement depuis Saint-Mamert, la plus proche d'abord.
     * L'ordre est signifiant : la section Zone en tire la hiérarchie
     * typographique, et Experience reprend les trois premières dans son texte.
     */
    served: [
      'Nîmes',
      'Sommières',
      'Uzès',
      'Alès',
      'Marguerittes',
      'Vauvert',
      'Saint-Gilles',
      'Beaucaire',
      'Le Vigan',
      'Bagnols-sur-Cèze',
      'Pont-Saint-Esprit',
    ],
  },

  /** Image Open Graph, 1200x630. TODO : remplacer le placeholder. */
  ogImage: '/media/og-default.png',
} as const;

/** Lien de contact des boutons d'appel à l'action. */
export const lienContact = `mailto:${site.contact.email}?subject=${encodeURIComponent(site.contact.sujet)}`;
