export const site = {
  name: "Florent Astier",
  role: "Creative Technologist",
  city: "Nîmes",
  title: "Florent Astier · idées de vidéos, créateurs, motion design en code et IA",
  description:
    "Florent Astier, basé à Nîmes. Je fais grandir une app grand public avec des vidéos TikTok : je trouve les idées, je dirige les créateurs qui les tournent, je lis les chiffres et je refais mieux. Et je code les outils qui vont avec.",
  github: "https://github.com/Phlaurands",
  formspree: "https://formspree.io/f/myzyavye",
};

export type Tool = {
  name: string;
  text: string;
  stack: string;
  visual: "stats" | "app" | "nuit" | "motion" | "ia";
};

export const tools: Tool[] = [
  {
    name: "Le tableau des stats",
    text: "Chaque vidéo de chaque créateur, ses vues jour après jour, la pub mise à part. On voit vite quelle idée perce et laquelle s'essouffle.",
    stack: "Next.js · Supabase · Vercel",
    visual: "stats",
  },
  {
    name: "L'app des créateurs",
    text: "Chaque créateur y trouve ses idées de la semaine, les images à glisser dans ses vidéos et ses propres chiffres.",
    stack: "Next.js · Supabase",
    visual: "app",
  },
  {
    name: "Les agents de nuit",
    text: "Pendant la nuit, ils ouvrent les comptes, relèvent les chiffres et préparent le récap du lundi. Le matin, tout est là.",
    stack: "Playwright · Node.js · agents IA",
    visual: "nuit",
  },
  {
    name: "Le motion en code",
    text: "Des vidéos de présentation écrites en React, aux couleurs de la marque. Changer un texte ou une couleur, c'est changer un paramètre. Le film en haut de cette page est fait de la même façon.",
    stack: "Remotion · React · TypeScript",
    visual: "motion",
  },
  {
    name: "Les personas IA",
    text: "Des personnages et des vidéos générés par IA, pour la pub et pour tester une idée. Tout le travail est de les rendre vraisemblables.",
    stack: "Image et vidéo générative",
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
