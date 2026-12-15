export const site = {
  name: "Florent Astier",
  role: "Creative Technologist",
  city: "Nîmes",
  title: "Florent Astier — Creative Technologist · idées marketing, motion design & IA",
  description:
    "Florent Astier, Creative Technologist basé à Nîmes. Je trouve les idées de contenu et je code ce qu'il faut pour les sortir : concepts marketing pour les réseaux sociaux, motion design, outils pour créateurs, IA générative et automatisation.",
  github: "https://github.com/Phlaurands",
  formspree: "https://formspree.io/f/myzyavye",
};

export const pillars = [
  {
    n: "01",
    title: "Idées & concepts de contenu",
    text: "Des concepts marketing pour TikTok et les réseaux : hooks, formats, séries, scripts. Je pense l'idée, je la briefe aux créateurs, je regarde ce qui marche et j'itère.",
  },
  {
    n: "02",
    title: "Motion & IA générative",
    text: "Des vidéos motion design écrites en code, des visuels et des prompts d'images IA, des prototypes qu'on peut filmer. L'idée prend forme vite, et se décline facilement.",
  },
  {
    n: "03",
    title: "Outils & automatisation",
    text: "Les outils internes qui font tourner une équipe de contenu : analytics, tracking, scheduling, et des agents qui récupèrent les stats et écrivent les récaps.",
  },
];

export type Project = {
  name: string;
  kind: string;
  text: string;
  stack: string[];
  visual: "ideas" | "tools" | "motion";
};

export const projects: Project[] = [
  {
    name: "Stratégie de contenu social",
    kind: "Marketing créatif · TikTok",
    text: "Des concepts vidéo en continu pour une app grand public : trouver l'angle, écrire le hook, adapter l'idée à chaque créateur, analyser les performances et doubler sur ce qui fonctionne.",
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
];

export const archives = [
  { name: "SailSession", year: "2021", text: "App de réservation de sorties en mer, projet de fin de formation au Wagon Marseille", stack: "Ruby on Rails" },
  { name: "Averal Group", year: "2024", text: "Site vitrine d'entreprise", stack: "WordPress" },
  { name: "Order From China", year: "2024", text: "Site de contenu SEO pour une app mobile", stack: "SEO" },
];

export const stack = [
  { group: "Créa & marketing", items: ["Concepts TikTok", "Hooks & scripts", "Figma", "IA générative (image & vidéo)"] },
  { group: "Front", items: ["TypeScript", "React", "Next.js", "Astro", "Tailwind"] },
  { group: "Back & data", items: ["Node.js", "Supabase", "PostgreSQL", "Ruby on Rails"] },
  { group: "Motion & automatisation", items: ["Remotion", "Playwright", "Agents IA", "Vercel"] },
];
