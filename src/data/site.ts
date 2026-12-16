export const site = {
  name: "Florent Astier",
  role: "Creative Technologist",
  city: "Nîmes",
  title: "Florent Astier · vidéos TikTok, créateurs, code et IA pour Ghosted",
  description:
    "Florent Astier, basé à Nîmes. Je fais grandir Ghosted, une app de rencontre, avec des vidéos TikTok : je trouve les idées, je fais les visuels, je dirige les créateurs, je lis les chiffres et je refais mieux. Et je code les outils qui vont avec.",
  github: "https://github.com/Phlaurands",
  formspree: "https://formspree.io/f/myzyavye",
};

export type Tool = {
  kicker: string;
  name: string;
  text: string;
  visual: "analyse" | "distribution" | "motion" | "ia";
};

export const tools: Tool[] = [
  {
    kicker: "Analyse",
    name: "Les chiffres, chaque jour",
    text: "Chaque vidéo de chaque créateur est suivie jour après jour. Ce qui perce se voit tout de suite.",
    visual: "analyse",
  },
  {
    kicker: "Distribution",
    name: "La recette maison",
    text: "Comment une idée passe de ma tête aux écrans de toute la squad. C'est la partie que je garde pour moi. On peut en parler de vive voix.",
    visual: "distribution",
  },
  {
    kicker: "Motion",
    name: "Des vidéos écrites en code",
    text: "Des vidéos de présentation écrites en React. Le film en haut de cette page est fait comme ça.",
    visual: "motion",
  },
  {
    kicker: "IA générative",
    name: "Des visages qui n'existent pas",
    text: "Des visages et des vidéos générés par IA, qui ont l'air d'avoir été pris au téléphone.",
    visual: "ia",
  },
];

// Le générique : le même nom revient à chaque ligne
export const roles = ["Idées de vidéos", "Direction des créateurs", "Développement", "Motion design et IA"];

export const path = [
  { when: "Formation", what: "Le Wagon Marseille, Ruby on Rails" },
  { when: "Ensuite", what: "Sites WordPress et SEO" },
  { when: "Puis", what: "React et Next.js" },
  { when: "Aujourd'hui", what: "Entre marketing, code et IA" },
];

export const archives = [
  { name: "SailSession", year: "2021", text: "Réservation de sorties en mer, projet de fin du Wagon" },
  { name: "Averal Group", year: "2024", text: "Site vitrine d'entreprise" },
  { name: "Order From China", year: "2024", text: "Site de contenu SEO pour une app mobile" },
];

export const stack = [
  { group: "Créa", items: "Idées TikTok, scripts, Figma, IA générative" },
  { group: "Front", items: "TypeScript, React, Next.js, Astro, Tailwind" },
  { group: "Back et data", items: "Node.js, Supabase, PostgreSQL, Ruby on Rails" },
  { group: "Motion et automatisation", items: "Remotion, Playwright, agents IA, Vercel" },
];
