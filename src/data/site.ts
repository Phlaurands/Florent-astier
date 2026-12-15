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
    text: "Les outils internes qui font tourner une équipe de contenu : planning, validation, dashboards de performance, agents qui récupèrent les stats et écrivent les récaps.",
  },
];

export type Project = {
  name: string;
  kind: string;
  text: string;
  stack: string[];
  visual: "studio" | "ideas" | "motion" | "dashboard";
};

export const projects: Project[] = [
  {
    name: "Stratégie de contenu social",
    kind: "Marketing créatif · TikTok",
    text: "Des centaines de concepts vidéo pour une app grand public : trouver l'angle, écrire le hook, adapter l'idée à chaque créateur, analyser les performances et doubler sur ce qui fonctionne.",
    stack: ["Concepts", "Hooks & scripts", "Direction créateurs", "Analyse"],
    visual: "ideas",
  },
  {
    name: "Plateforme créateurs",
    kind: "App interne",
    text: "Un espace qui remplace les groupes WhatsApp : les idées du jour planifiées pour chaque créateur, les ressources dans la bonne version, la validation des vidéos avant publication.",
    stack: ["Next.js", "TypeScript", "Supabase", "Tailwind"],
    visual: "studio",
  },
  {
    name: "Motion design en code",
    kind: "Vidéos de présentation d'app",
    text: "Des vidéos écrites en React et rendues en 1080×1920 à 60 fps. Fidèles à la direction artistique de la marque, et déclinables en changeant un paramètre.",
    stack: ["Remotion", "React", "Zod"],
    visual: "motion",
  },
  {
    name: "Analytics social",
    kind: "Dashboard multi-plateformes",
    text: "Suivi de la performance organique sur TikTok, YouTube Shorts et Instagram Reels. Un agent récupère les chiffres chaque jour, le dashboard les met en forme, le récap hebdo s'écrit tout seul.",
    stack: ["Node.js", "Playwright", "Next.js", "Supabase"],
    visual: "dashboard",
  },
];

export const archives = [
  {
    name: "SailSession",
    year: "2021",
    text: "App type Airbnb pour réserver des sorties sportives en mer, en équipe de 4 au Wagon Marseille.",
    stack: "Ruby on Rails",
    img: "/images/sailsession/sailSession-1.jpg",
  },
  {
    name: "Averal Group",
    year: "2024",
    text: "Site vitrine professionnel, simple à maintenir pour le client.",
    stack: "WordPress",
    img: "/images/averalgroup/Capture1.PNG",
  },
  {
    name: "Order From China",
    year: "2024",
    text: "Site de contenu SEO pour promouvoir une application mobile.",
    stack: "SEO · Contenu",
    img: "/images/orderfromchina/Capture1.PNG",
  },
];

export const stack = [
  { group: "Créa & marketing", items: ["Concepts TikTok", "Hooks & scripts", "Figma", "IA générative (image & vidéo)"] },
  { group: "Front", items: ["TypeScript", "React", "Next.js", "Astro", "Tailwind"] },
  { group: "Back & data", items: ["Node.js", "Supabase", "PostgreSQL", "Ruby on Rails"] },
  { group: "Motion & automatisation", items: ["Remotion", "Playwright", "Agents IA", "Vercel"] },
];
