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

export type Project = {
  name: string;
  kind: string;
  text: string;
  stack: string[];
  visual: "ideas" | "tools" | "motion" | "ia";
};

export const projects: Project[] = [
  {
    name: "Stratégie de contenu social",
    kind: "Marketing créatif · TikTok",
    text: "Des concepts vidéo en continu pour Ghosted, une app de rencontre : trouver l'angle, écrire le hook, adapter l'idée à chaque créateur, analyser les performances et doubler sur ce qui fonctionne.",
    stack: ["Concepts", "Hooks & scripts", "Direction créateurs"],
    visual: "ideas",
  },
  {
    name: "Outils internes",
    kind: "Analytics · tracking · scheduling",
    text: "Les outils qui font tourner une équipe de contenu : suivi des performances sur TikTok, YouTube et Instagram, tracking de la production, planning des publications, récaps qui s'écrivent seuls.",
    stack: ["Next.js", "Supabase", "Playwright", "Agents IA"],
    visual: "tools",
  },
  {
    name: "Motion design en code",
    kind: "Vidéos de présentation d'app",
    text: "Des vidéos écrites en React et rendues en 1080×1920 à 60 fps. Fidèles à la direction artistique de la marque, et déclinables en changeant un paramètre.",
    stack: ["Remotion", "React", "TypeScript"],
    visual: "motion",
  },
  {
    name: "Personas IA",
    kind: "Image et vidéo générative",
    text: "Des personnages et des vidéos générés par IA, qui ont l'air d'avoir été pris au téléphone. Le visage, la lumière, le cadrage : tout doit passer pour vrai.",
    stack: ["Image générative", "Vidéo générative", "Direction photo"],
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
