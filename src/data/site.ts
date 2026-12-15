export const site = {
  name: "Florent Astier",
  role: "Creative Technologist",
  city: "Nîmes",
  title: "Florent Astier — Creative Technologist · IA, motion design & outils créateurs",
  description:
    "Florent Astier, Creative Technologist basé à Nîmes. Je conçois les outils, les écrans interactifs, les vidéos en motion design et les pipelines IA qui font tourner le contenu d'une app : Next.js, React, Remotion, Supabase, automatisation.",
  github: "https://github.com/Phlaurands",
  formspree: "https://formspree.io/f/myzyavye",
};

export const pillars = [
  {
    n: "01",
    title: "Outils pour créateurs",
    text: "Des apps internes pensées pour l'équipe qui tourne le contenu : planning des idées, assets prêts à filmer, validation des vidéos. Moins de WhatsApp, plus de vidéos publiées.",
  },
  {
    n: "02",
    title: "Motion & écrans interactifs",
    text: "Des vidéos motion design générées en code avec Remotion, et des maquettes d'app interactives qu'on manipule à la main devant la caméra.",
  },
  {
    n: "03",
    title: "Data, IA & automatisation",
    text: "Des agents qui récupèrent les stats TikTok, YouTube et Instagram, des rapports qui s'écrivent seuls, des prompts et pipelines d'images IA.",
  },
];

export type Project = {
  name: string;
  kind: string;
  text: string;
  stack: string[];
  visual: "studio" | "assets" | "motion" | "dashboard";
};

export const projects: Project[] = [
  {
    name: "Ghosted Studio",
    kind: "App interne · espace des créateurs",
    text: "L'endroit où la squad de créateurs reçoit ses idées du jour, récupère l'asset dans sa version et fait valider ses vidéos. Un planning côté chef de squad, une page par créateur, connexion par lien magique.",
    stack: ["Next.js", "TypeScript", "Supabase", "Tailwind"],
    visual: "studio",
  },
  {
    name: "Ghosted Assets",
    kind: "Écrans interactifs pour tournages TikTok",
    text: "Une mini app qui reproduit l'interface de Ghosted : feed, match, conversations, écran verrouillé. Le créateur la manipule téléphone en main pendant qu'on filme, chaque écran se règle selon le scénario.",
    stack: ["React", "Vite", "TypeScript", "CSS Modules"],
    visual: "assets",
  },
  {
    name: "Ghosted Motion",
    kind: "Motion design en code",
    text: "Les vidéos de présentation de l'app, écrites en React et rendues en 1080×1920 à 60 fps. Direction artistique de la marque, animations au cordeau, déclinaisons en un paramètre.",
    stack: ["Remotion", "React", "Zod"],
    visual: "motion",
  },
  {
    name: "Ghosted Dashboard",
    kind: "Analytics des comptes ambassadeurs",
    text: "Suivi de la performance organique sur TikTok, YouTube Shorts et Instagram Reels. Un agent récupère les chiffres chaque jour, le dashboard les met en forme et un récap hebdo part tout seul dans Notion.",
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
  { group: "Front", items: ["TypeScript", "React", "Next.js", "Astro", "Tailwind", "Angular"] },
  { group: "Back & data", items: ["Node.js", "Supabase", "PostgreSQL", "Ruby on Rails", "Firebase"] },
  { group: "Motion & créa", items: ["Remotion", "Figma", "IA générative (image & vidéo)"] },
  { group: "Automatisation", items: ["Playwright", "Agents IA", "APIs YouTube / Notion", "Vercel"] },
];
