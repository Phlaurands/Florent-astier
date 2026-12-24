// three.js, chargé seulement quand la page est animée
export let THREE;
export const chargeTrois = async () => (THREE = await import("./trois-morceaux.js"));
