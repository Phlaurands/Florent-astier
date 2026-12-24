// Le mot du visiteur : son idée, puis son email, puis l'envoi. L'affiche garde son idée sous les yeux pendant tout ce temps.
// Sans JavaScript, c'est un formulaire normal avec ses deux champs.
import { $ } from "./page.js";

const form = $(".fin-bloc"),
  idee = $("#idee"),
  email = $("#email"),
  bouton = form.querySelector(".bouton"),
  mot = form.querySelector(".mot");
export const contact = { idee, merci: "", change: () => {} }; // change : appelé quand l'affiche doit se redessiner
let recu = 0;

function etape(nom, libelle) {
  form.dataset.etape = nom;
  bouton.textContent = libelle;
  contact.change();
}
function revenir() {
  etape("idee", "Me l’envoyer");
  idee.focus();
}

form.noValidate = true; // chaque étape vérifie son propre champ
etape("idee", "Me l’envoyer");
idee.addEventListener("input", () => contact.change());
email.addEventListener("input", () => email.setCustomValidity(""));
form.querySelector(".retour").addEventListener("click", revenir);
form.addEventListener("keydown", (e) => e.key === "Escape" && form.dataset.etape === "email" && revenir());

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const ou = form.dataset.etape;
  if (ou === "idee") {
    idee.value = idee.value.trim();
    if (!idee.value) return idee.focus();
    etape("email", "Envoyer");
    return email.focus();
  }
  if (ou === "recu") {
    if (performance.now() - recu < 900) return; // un double appui sur Entrée n'efface pas le merci
    contact.merci = idee.value = "";
    return revenir();
  }
  email.setCustomValidity("");
  if (ou !== "email" || !email.reportValidity()) return;

  etape("part", "Envoi…");
  const r = await fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } }).catch(
    () => null,
  );
  if (r?.ok) {
    contact.merci = "Bien reçu, merci !";
    mot.textContent = `Je te réponds à ${email.value}`;
    recu = performance.now();
    etape("recu", "Une autre idée ?");
  } else if (r) {
    form.submit(); // Formspree veut vérifier quelque chose : sa propre page prend le relais, le message n'est pas perdu
  } else {
    etape("email", "Envoyer");
    email.setCustomValidity("Ça n’est pas parti. Vérifie ta connexion, puis réessaie.");
    email.reportValidity();
  }
});
