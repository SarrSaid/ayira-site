/* Modifiez ici le nom, le slogan et les numéros : tout le site se met à jour. */
const CONFIG={nom:"A YI RA",slogan:"Penser loin, bâtir grand.",wa:["22366616705","22373919841"]};
const waLink=(msg,i=0)=>"https://wa.me/"+CONFIG.wa[i]+"?text="+encodeURIComponent(msg);
const fcfa=n=>Math.round(n).toLocaleString("fr-FR")+" FCFA";
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
document.addEventListener("DOMContentLoaded",()=>{
  $$("[data-nom]").forEach(e=>e.textContent=CONFIG.nom);
  $$("[data-slogan]").forEach(e=>e.textContent=CONFIG.slogan);
  $$("[data-wa]").forEach(a=>{a.href=waLink(a.dataset.wa,+a.dataset.n||0);a.target="_blank";a.rel="noopener"});
});
/* Fenêtre de démonstration : montre ce que recevrait le commerçant */
function apercu(titre,lignes){
  let d=$("#apercu");
  if(!d){d=document.createElement("dialog");d.id="apercu";d.innerHTML='<h3></h3><pre></pre><p class="note">Démonstration : rien n\'est envoyé. Sur votre vrai site, ce message arriverait sur votre WhatsApp.</p><button class="btn">Fermer</button>';document.body.append(d);$("button",d).onclick=()=>d.close()}
  $("h3",d).textContent=titre;$("pre",d).textContent=lignes.join("\n");d.showModal();
}
