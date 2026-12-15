// Popcorn & Maltesers. Écrans communs à la vraie appli et à la démo (voir supa.js et demo.js).
const ENV={rire:"Rire",emotion:"Pleurer un peu",frissons:"Avoir peur",evasion:"Partir loin"};
const $=s=>document.querySelector(s),esc=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const hasard=l=>l[Math.floor(Math.random()*l.length)];

// ---------- Les vannes : tout est ici, facile à changer ----------
const NOTES=["","Remboursez !","J'ai préféré le générique.","Le canapé, lui, était bien.","J'ai fait semblant de suivre.","Bof, mais un bof poli.","Ça passe, avec du pop-corn.","Franchement pas mal.","On va en reparler demain.","J'ai pas pleuré, c'était une poussière.","On le remet. Tout de suite."];
const verdict=d=>d===0?"Même note. Un seul cerveau pour deux, ça fait peur.":d===1?"Presque pareil. Vous vous êtes copiés dessus ?":d<=3?"Débat autorisé, dix minutes maximum.":d<=5?"Vous étiez devant le même film ?":"Quelqu'un dort sur le canapé ce soir.";
const ORACLE=["Le seau a parlé.","C'est scientifique, ne discutez pas.","Le destin a du goût. Ou pas.","Le seau assume totalement.","Celui qui râle fait la vaisselle."];
const RETIRE=["Encore ? Bon.","Le seau commence à se vexer.","Vous savez que le but, c'est de choisir ?","À ce rythme, le film sera fini avant d'avoir commencé.","OK, vous allez finir devant une série déjà vue."];
const VIDES={voir:"Plus rien à voir. Soit vous avez tout regardé, soit quelqu'un n'a pas fait ses devoirs.",filtre:"Rien ici. Même pas un navet.",vus:"Aucun film vu ensemble pour l'instant. Vous faites quoi de vos soirées ? Non, ne répondez pas."};
const AJOUTE=["Ajouté. Plus moyen de faire semblant de ne pas connaître.","Ajouté. On en reparle dans trois ans.","Ajouté. Belle pioche, ou gros dossier.","Ajouté. Les Maltesers ne sont pas inclus."];
const ATTENTE=n=>hasard([`${n} a déjà noté et te regarde fixement.`,`${n} a déjà noté. Pas de pression.`,`${n} attend ta note en mangeant tes Maltesers.`]);

// ---------- État ----------
let S={moi:"g",noms:{g:"",l:""},items:[]},vue="voir",fk="tous",env="",temps=0,tire=null,tirages=0,phrase="",tt,nt=null,sur=false,attentes={};
const autre=()=>S.moi==="g"?"l":"g",it=id=>S.items.find(i=>i.id===id),nom=q=>esc(S.noms[q]),revele=f=>f.a.g&&f.a.l;
const duree=f=>f.m?(f.k==="série"?f.m+" min par épisode":f.m<60?f.m+" min":Math.floor(f.m/60)+" h "+String(f.m%60).padStart(2,"0")):"Durée mystère";
const PAL=[["#1f46c7","#ffd23f","#ff9db4"],["#ffd23f","#b80f3a","#34081a"],["#0f7c86","#ffe3e9","#ffd23f"],["#34081a","#ff6b5e","#ffd23f"],["#ff9db4","#8c0729","#fff"],["#ff6b5e","#34081a","#ffe3e9"]],ENC=["#fff","#34081a","#fff","#fff","#34081a","#34081a"];
const DES=[(b,c)=>`<circle cx="100" cy="205" r="72" fill="${b}"/><path d="M0 235q50-40 100 0t100 0v65H0z" fill="${c}"/>`,
(b,c)=>`<path d="M100 130 235 300H-35z" fill="${b}"/><circle cx="150" cy="140" r="24" fill="${c}"/>`,
(b,c)=>[0,1,2,3].map(i=>`<circle cx="100" cy="300" r="${165-i*40}" fill="${i%2?c:b}"/>`).join(""),
(b,c)=>`<path d="M0 300V250h50v-40h50v-40h50v-40h50v170z" fill="${b}"/><circle cx="48" cy="170" r="22" fill="${c}"/>`,
(b,c)=>`<path d="M100 130a85 85 0 1 0 85 85 64 64 0 0 1-85-85z" fill="${b}"/><circle cx="150" cy="150" r="9" fill="${c}"/><circle cx="178" cy="185" r="5" fill="${c}"/>`];
function aff(f,x=""){
 if(f.p)return`<span class="aff"><img src="https://image.tmdb.org/t/p/w342${esc(f.p)}" alt="" loading="lazy">${x}</span>`;
 let h=0;for(const c of f.t)h=(h*31+c.charCodeAt(0))>>>0;const p=PAL[h%6];
 return`<span class="aff" style="background:${p[0]}"><svg viewBox="0 0 200 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${DES[(h>>>7)%5](p[1],p[2])}</svg><i style="color:${ENC[h%6]}" aria-hidden="true">${esc(f.t)}</i>${x}</span>`}
const puce=(a,v,l,on)=>`<button class="puce" data-a="${a}" data-v="${v}" aria-pressed="${on}">${l}</button>`;
const pastille=(q,n)=>`<span class="note ${n==null?"x":q}" aria-label="${nom(q)} : ${n??"pas encore noté"}">${n??"?"}</span>`;
const BAC=`<svg class="bac" viewBox="0 0 220 230" role="img" aria-label="Un seau de pop-corn avec des billes au chocolat"><g fill="#fff6d6" stroke="#e9b93a" stroke-width="3">${[[60,72],[92,50],[128,46],[160,70],[78,86],[112,78],[146,88],[110,28]].map(([x,y])=>`<path d="M${x-20} ${y}a14 14 0 0 1 12-19 15 15 0 0 1 25 2 14 14 0 0 1 5 24 15 15 0 0 1-24 9 14 14 0 0 1-18-16z"/>`).join("")}</g>${[[84,62],[137,66],[58,84],[172,84],[118,48]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="13" fill="#6b3418"/><circle cx="${x-4}" cy="${y-5}" r="4" fill="#b06c43"/>`).join("")}<path d="M38 92h144l-20 130H58z" fill="#fff"/><path d="M38 92h29l7 130H58zM96 92h28l-3 130H99zM153 92h29l-20 130h-16z" fill="#e0204f"/><path d="M34 84h152v14H34z" fill="#8c0729"/></svg>`;
const choix=()=>S.items.filter(f=>!f.seen&&(!env||f.mo.includes(env))&&(!temps||(f.m&&f.m<temps)));

// ---------- Écrans ----------
const VUES={
voir(){
 const l=S.items.filter(i=>!i.seen),r=l.filter(i=>fk==="tous"||i.k===fk||i.by===fk);
 return`<div class="tete"><h2>À voir</h2><button class="btn" data-a="ajout">Ajouter</button></div>
 <div class="filtres">${[["tous","Tout ("+l.length+")"],["film","Films"],["série","Séries"],["g","Idées de "+nom("g")],["l","Idées de "+nom("l")]].map(([v,t])=>puce("fk",v,t,fk===v)).join("")}</div>
 ${r.length?`<div class="grille">${r.map(f=>`<button class="film" data-a="fiche" data-v="${f.id}">${aff(f,`<span class="par ${f.by}" title="Proposé par ${nom(f.by)}">${esc(S.noms[f.by][0])}</span>`)}<b>${esc(f.t)}</b><span>${duree(f)}</span></button>`).join("")}</div>`:`<div class="vide"><p>${l.length?VIDES.filtre:VIDES.voir}</p><button class="btn" data-a="ajout">Ajouter un titre</button></div>`}`},
soir(){
 const f=tire&&it(tire),n=choix().length;
 return`<div class="soir"><h2>On regarde quoi ce soir ?</h2>
 ${f?`<p><b>${phrase}</b></p><div class="pop">${aff(f)}</div><div><h3 style="margin:0 0 4px;font-size:26px">${esc(f.t)}</h3><p class="gris">${duree(f)}. Si c'est nul, c'est la faute de ${nom(f.by)}.</p></div><div class="row"><button class="btn" data-a="fiche" data-v="${f.id}">Vendu !</button><button class="btn v" data-a="tirer">Non, un autre</button></div>`:`${BAC}<button class="btn j" data-a="tirer" ${n?"":"disabled"}>${n?"Plonger la main dans le seau":"Le seau est vide, soyez moins difficiles"}</button>`}
 <fieldset><legend>Une envie ?</legend><div class="filtres">${puce("env","","Peu importe, t'façon",!env)}${Object.entries(ENV).map(([k,v])=>puce("env",k,v,env===k)).join("")}</div></fieldset>
 <fieldset><legend>Combien de temps avant que quelqu'un s'endorme ?</legend><div class="filtres">${[[0,"On tient la nuit"],[120,"Moins de 2 h"],[60,"Moins d'1 h"]].map(([v,t])=>puce("temps",v,t,temps===v)).join("")}</div></fieldset>
 <p class="gris">${n} titre${n>1?"s":""} dans le seau</p></div>`},
vus(){
 const l=S.items.filter(i=>i.seen).sort((a,b)=>b.seen-a.seen),a=l.filter(i=>!i.a[S.moi]),b=l.filter(i=>i.a[S.moi]),o=autre();
 const li=f=>`<button class="vu" data-a="${f.a[S.moi]?"fiche":"noter"}" data-v="${f.id}">${aff(f)}<span><b>${esc(f.t)}</b><span class="gris">${!f.a[S.moi]?(f.a[o]?(attentes[f.id]??=ATTENTE(nom(o))):"Personne n'a noté. Bande de lâches."):revele(f)?"Vu le "+new Date(f.seen).toLocaleDateString("fr-FR",{day:"numeric",month:"long"}):`${nom(o)} n'a pas encore noté. Fais du bruit.`}</span></span><span class="notes">${revele(f)?pastille("g",f.n.g)+pastille("l",f.n.l):pastille(S.moi,f.n[S.moi])}</span></button>`;
 return`<div class="tete"><h2>Vus</h2></div>${a.length?`<h3 style="margin-top:0">À noter</h3>${a.map(li).join("")}${b.length?"<h3>Affaires classées</h3>":""}`:""}${b.map(li).join("")||(a.length?"":`<div class="vide"><p>${VIDES.vus}</p></div>`)}`},
nous(){
 const vus=S.items.filter(i=>i.seen),l=vus.filter(revele),d=f=>Math.abs(f.n.g-f.n.l),v=x=>x.toLocaleString("fr-FR",{maximumFractionDigits:1}),som=(a,fn)=>a.reduce((s,f)=>s+fn(f),0);
 const moy=q=>l.length?som(l,f=>f.n[q])/l.length:null,gout=q=>{const a=l.filter(f=>f.by===q);return a.length?som(a,f=>f.n.g+f.n.l)/a.length/2:null},ves=q=>som(l,f=>f.v[q]||0);
 const duo=(a,b,inv)=>a==null||b==null||Math.abs(a-b)<.05?null:((a>b)!==!!inv?"g":"l");
 const prix=(t,q,bon,nul)=>`<li><span>${t}</span><b>${q?nom(q):nul}</b><span class="gris">${q?bon(q):""}</span></li>`;
 const mg=moy("g"),ml=moy("l"),gg=gout("g"),gl=gout("l"),vg=ves("g"),vl=ves("l");
 const duel=f=>`<div class="duel"><b>${esc(f.t)}</b>${["g","l"].map(q=>`<p><span>${nom(q)}</span><span><u class="${q}" style="width:${f.n[q]*10}%"></u></span><b>${f.n[q]}</b></p>`).join("")}<em>${verdict(d(f))}</em></div>`;
 const co=l.filter(f=>f.n.g>=8&&f.n.l>=8).sort((a,b)=>b.n.g+b.n.l-a.n.g-a.n.l).slice(0,5),de=l.filter(f=>d(f)>=2).sort((a,b)=>d(b)-d(a)).slice(0,3);
 return`<div class="tete"><h2>Nous deux</h2></div><div class="chif"><div><strong>${vus.length}</strong>titre${vus.length>1?"s":""} vu${vus.length>1?"s":""} à deux</div><div><strong>${l.length?v(som(l,d)/l.length):"–"}</strong>points d'écart en moyenne</div></div>
 <h3>La cérémonie des Maltesers d'or</h3><ul class="prix">
 ${prix("Meilleurs choix de films",duo(gg,gl),q=>`Ses idées récoltent ${v(q==="g"?gg:gl)} de moyenne.`,"Suspense")}
 ${prix("Critique la plus sévère",duo(mg,ml,1),q=>`${v(q==="g"?mg:ml)} de moyenne. Détends-toi.`,"Suspense")}
 ${prix("Plus belle veste retournée",duo(vg,vl),q=>`${q==="g"?vg:vl} note${(q==="g"?vg:vl)>1?"s changées":" changée"} après avoir vu celle de l'autre.`,vg?"Égalité, bravo":"Personne, pour l'instant")}</ul>
 <h3>Coups de cœur communs</h3>${co.map(duel).join("")||"<p class=gris>Il faut un titre noté 8 ou plus par vous deux. Faites un effort.</p>"}
 <h3>Dossiers sensibles</h3>${de.map(duel).join("")||"<p class=gris>Aucun désaccord. C'est louche.</p>"}
 <div class="pied">${D.pied()}</div>`}
};
const IC={voir:'<path d="M6 3h12v18l-6-5-6 5z"/>',soir:'<path d="M5 9h14l-2 12H7zM7 9a3 3 0 0 1 2-5 4 4 0 0 1 6 0 3 3 0 0 1 2 5"/>',vus:'<path d="m12 3 2.700 5.900 6.300.7-4.700 4.300 1.300 6.300L12 17l-5.600 3.200 1.300-6.300L3 9.600l6.300-.7z"/>',nous:'<path d="M12 20S4 15 4 9a4 4 0 0 1 8-1.500A4 4 0 0 1 20 9c0 6-8 11-8 11z"/>'};
function rendu(haut){
 $("#tel").innerHTML=D.entete();$("#nav").hidden=false;
 $("#nav").innerHTML=[["voir","À voir"],["soir","Ce soir"],["vus","Vus"],["nous","Nous deux"]].map(([v,t])=>`<button data-a="vue" data-v="${v}" ${vue===v?'aria-current="page"':""}><svg viewBox="0 0 24 24" aria-hidden="true">${IC[v]}</svg>${t}</button>`).join("");
 $("#main").innerHTML=VUES[vue]();if(haut)$("#main").scrollTop=0}
const dlg=$("#dlg"),ouvre=h=>{dlg.innerHTML=`<div class="in">${h}</div>`;if(!dlg.open)dlg.showModal();dlg.scrollTop=0},ferme=()=>{if(dlg.open)dlg.close()};
const entete=t=>`<div class="entete"><h2>${t}</h2><button class="fer" data-a="fermer">Fermer</button></div>`;
function toast(t,undo){const e=$("#toast");e.innerHTML=`<span>${esc(t)}</span>${undo?"<button>Annuler</button>":""}`;(dlg.open?dlg:$("#app")).append(e);e.hidden=false;clearTimeout(tt);tt=setTimeout(()=>e.hidden=true,6000);if(undo)e.querySelector("button").onclick=()=>{e.hidden=true;tente(undo)}}
dlg.addEventListener("close",()=>$("#app").append($("#toast")));
// Toute écriture passe ici : en cas de panne, on le dit et on ne fait pas semblant
async function tente(fn){try{await fn();await recharge();return true}catch(e){console.error(e);toast(e.vanne||"Raté, le projectionniste ne répond pas. Vérifie ta connexion.");return false}}
async function recharge(){S=await D.lire();rendu()}

function fiche(id){const f=it(id);if(!f)return;sur=false;const ok=revele(f);ouvre(`${entete(esc(f.t))}<div class="fiche">${aff(f)}<div><p class="gris">${f.k==="film"?"Film":"Série"}${f.y?", "+f.y:""}<br>${duree(f)}<br>Proposé par ${nom(f.by)}</p></div></div>${f.s?`<p>${esc(f.s)}</p>`:""}
 ${f.seen?(ok?`<p class="verdict pop">${verdict(Math.abs(f.n.g-f.n.l))}</p>`+["g","l"].map(q=>`<div class="avis">${pastille(q,f.n[q])}<p><b>${nom(q)}</b>${f.v[q]?` <span class="gris">(a retourné sa veste${f.v[q]>1?" "+f.v[q]+" fois":""})</span>`:""}<br>${esc(f.c[q]||NOTES[f.n[q]])}</p></div>`).join(""):`<p>Ta note est au coffre. Tout se dévoile dès que ${nom(autre())} aura voté.</p>`)+`<div class="row"><button class="btn" data-a="noter" data-v="${id}">${ok?"Retourner ma veste":"Changer ma note"}</button><button class="btn v" data-a="revoir" data-v="${id}">Remettre à voir</button></div>`
 :`<div class="row"><button class="btn" data-a="vu" data-v="${id}">Ça y est, on l'a vu</button><button class="btn v" data-a="suppr" data-v="${id}">Retirer de la liste</button></div>`}`)}
function noter(id){const f=it(id);if(!f)return;nt=f.n[S.moi];ouvre(`${entete("Ta note")}<p><b>${esc(f.t)}</b><br><span class="gris">${revele(f)?"Attention, ce sera écrit que tu as changé d'avis.":`Top secret : ${nom(autre())} ne verra rien avant d'avoir voté aussi.`}</span></p><div class="dix" role="group" aria-label="Note sur 10">${[...Array(10)].map((_,i)=>`<button data-a="n" data-v="${i+1}" aria-pressed="${nt===i+1}">${i+1}</button>`).join("")}</div><p id="dit" role="status"><b>${nt?NOTES[nt]:"Alors ? Sois honnête."}</b></p><label>Ta critique de grand professionnel (facultatif)<input id="com" maxlength="140" value="${esc(f.c[S.moi])}"></label><button class="btn" id="okn" data-a="valider" data-v="${id}" ${nt==null?"disabled":""}>C'est mon dernier mot</button>`)}
let trouves=[],appel=0,minuteur;
function ajout(){ouvre(`${entete("Ajouter")}<label>Titre du film ou de la série<input id="q" type="search" autocomplete="off" enterkeyhint="search" placeholder="${D.demo?"Essaie « coco » ou « arcane »":"Le truc avec l'acteur, là…"}"></label><div id="res"></div>`);$("#q").oninput=()=>{clearTimeout(minuteur);minuteur=setTimeout(cherche,D.demo?0:350)};cherche();$("#q").focus()}
async function cherche(){const q=$("#q")?.value.trim()??"",n=++appel;let info="";
 if(q&&!D.demo)$("#res").innerHTML='<p class="gris">On fouille sous les sièges…</p>';
 try{const r=await D.chercher(q);if(n!==appel||!$("#res"))return;trouves=r.titres;info=r.info||""}catch(e){if(n!==appel||!$("#res"))return;trouves=[];info="La recherche est en panne. Tu peux quand même l'ajouter à la main."}
 const deja=f=>S.items.find(i=>f.tm&&i.tm?i.tm===f.tm&&i.k===f.k:i.t===f.t&&i.k===f.k);
 $("#res").innerHTML=(info?`<p class="gris">${esc(info)}</p>`:"")+trouves.map((f,i)=>{const d=deja(f);return`<div class="res">${aff(f)}<span><b>${esc(f.t)}</b><br><span class="gris">${f.k==="film"?"Film":"Série"}${f.y?", "+f.y:""}</span></span>${d?`<span class="gris">${d.seen?"Déjà vu":"Dans la liste"}</span>`:`<button class="btn" data-a="plus" data-v="${i}" aria-label="Ajouter ${esc(f.t)}">Ajouter</button>`}</div>`}).join("")+(q?`<div class="res" style="grid-template-columns:1fr"><b>Ajouter « ${esc(q)} » à la main</b><span class="row"><button class="btn v" data-a="main" data-v="film">C'est un film</button><button class="btn v" data-a="main" data-v="série">C'est une série</button></span></div>`:"")}
async function nouveau(f){if(await tente(()=>D.ajouter(f))){ferme();vue="voir";fk="tous";rendu(1);toast(hasard(AJOUTE))}}
const A={
 vue(v){$("#toast").hidden=true;vue=v;tire=null;tirages=0;rendu(1)},fk(v){fk=v;rendu()},env(v){env=v;tire=null;rendu()},temps(v){temps=+v;tire=null;rendu()},
 ajout,fiche,noter,fermer:ferme,moi(v){D.changer(v);attentes={};recharge()},
 plus(v){return nouveau(trouves[v])},main(v){const t=$("#q").value.trim();if(t)return nouveau({t,y:null,m:null,k:v,mo:[],s:"",p:null,tm:null})},
 tirer(){let l=choix();if(l.length>1)l=l.filter(f=>f.id!==tire);if(!l.length)return;phrase=tirages?RETIRE[Math.min(tirages-1,RETIRE.length-1)]:hasard(ORACLE);tirages++;tire=hasard(l).id;rendu(1)},
 async vu(v){if(await tente(()=>D.vu(v,true))){tire=null;vue="vus";rendu(1);noter(v)}},
 async revoir(v,b){if(!sur){sur=true;b.textContent="Sûr ? Les notes partent à la poubelle";return}if(await tente(()=>D.vu(v,false))){ferme();toast("De retour dans la liste. Deuxième chance.")}},
 async suppr(v){const t=it(v).t;if(await tente(()=>D.retirer(v,true))){tire=null;ferme();toast(t+" : recalé à l'entrée.",()=>D.retirer(v,false))}},
 n(v){nt=+v;dlg.querySelectorAll(".dix button").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.v===nt));$("#dit").innerHTML=`<b>${NOTES[nt]}</b>`;$("#okn").disabled=false},
 async valider(v){const c=$("#com").value.trim();if(!await tente(()=>D.noter(v,nt,c)))return;const f=it(v);if(f&&revele(f)){$("#toast").hidden=true;fiche(v)}else{ferme();toast("Note au coffre. Pas un mot à "+S.noms[autre()]+".")}},
 raz(){D.raz();attentes={};recharge()},sortir(){return D.sortir()}
};
let occupe=false;
document.addEventListener("click",async e=>{if(e.target===dlg)return ferme();const b=e.target.closest("[data-a]");if(!b||b.disabled||occupe)return;occupe=true;try{await A[b.dataset.a]?.(b.dataset.v,b)}finally{occupe=false}});

// Liaison avec Supabase. La clé ci-dessous est publique par nature : ce sont les règles de la base qui protègent les données.
const sb=supabase.createClient("https://gjtkswsetudfemhlogsc.supabase.co","sb_publishable_sxL1xSejuYuCrOD4Y2O8Sw_knLBP-2C");
const ok=({data,error})=>{if(error){if(error.code==="23505")error.vanne="Il est déjà dans la liste. Quelqu'un a eu l'idée avant toi.";throw error}return data};
const CACHE="pm.cache.v1";let moiId=null,canal=null,places=null;
const D={
 demo:false,
 entete:()=>`<span class="qui ${S.moi}">${nom(S.moi)}</span>`,
 pied:()=>`<button class="btn v" data-a="sortir">Changer de personne</button><p class="gris">Films, séries et affiches : TMDB. Ce produit utilise l'API TMDB mais n'est ni approuvé ni certifié par TMDB.</p>`,
 async lire(){
  if(!places)places=ok(await sb.from("places").select("*"));
  const [t,v]=(await Promise.all([sb.from("titres").select("*").is("retire_le",null).order("ajoute_le",{ascending:false}),sb.from("votes").select("*")])).map(ok);
  const moi=places.find(p=>p.user_id===moiId).qui,noms=Object.fromEntries(places.map(p=>[p.qui,p.nom]));
  const items=t.map(r=>{const f={id:r.id,tm:r.tmdb_id,t:r.titre,y:r.annee,m:r.minutes,k:r.genre,mo:r.envies,s:r.resume,p:r.affiche,by:r.par,seen:r.vu_le?Date.parse(r.vu_le):null,a:{g:r.vote_g,l:r.vote_l},n:{g:null,l:null},c:{g:"",l:""},v:{g:0,l:0}};
   for(const x of v)if(x.titre_id===r.id){f.n[x.qui]=x.note;f.c[x.qui]=x.mot;f.v[x.qui]=x.vestes}
   // Les deux lectures ne sont pas simultanées : on ne dévoile que si les deux notes sont là
   for(const q of ["g","l"])if(q===moi||f.n[q]!=null)f.a[q]=f.n[q]!=null;
   if(f.a.g&&f.a.l&&(f.n.g==null||f.n.l==null))f.a[moi]=false;
   return f});
  const s={moi,noms,items};try{localStorage.setItem(CACHE,JSON.stringify(s))}catch{}return s},
 async chercher(q){
  if(!q)return{titres:[]};
  const r=ok(await sb.functions.invoke("films",{body:{action:"chercher",q}}));
  if(r.erreur==="cle_absente")return{titres:[],info:"La recherche automatique n'est pas encore branchée. En attendant, ajoute le titre à la main."};
  if(r.erreur)throw new Error(r.erreur);
  return{titres:r.titres,info:r.titres.length?"":"Rien trouvé. Film très indépendant, ou faute de frappe ?"}},
 async ajouter(f){
  let m=f.m;if(f.tm&&!m)try{m=ok(await sb.functions.invoke("films",{body:{action:"duree",tm:f.tm,k:f.k}})).m||null}catch{}
  ok(await sb.from("titres").insert({titre:f.t.slice(0,200),annee:f.y,minutes:m,genre:f.k,envies:f.mo,resume:(f.s||"").slice(0,3000),affiche:f.p,tmdb_id:f.tm}))},
 async vu(id,oui){ok(await sb.from("titres").update({vu_le:oui?new Date().toISOString():null}).eq("id",id))},
 async retirer(id,oui){ok(await sb.from("titres").update({retire_le:oui?new Date().toISOString():null}).eq("id",id))},
 async noter(id,note,mot){
  if(it(id).a[S.moi])ok(await sb.from("votes").update({note,mot}).eq("titre_id",id).eq("qui",S.moi));
  else ok(await sb.from("votes").insert({titre_id:id,note,mot}))},
 async sortir(){await sb.auth.signOut({scope:"local"});try{localStorage.removeItem(CACHE)}catch{}location.reload()}
};
function accueil(html){ferme();$("#nav").hidden=true;$("#tel").innerHTML="";$("#main").innerHTML=`<div class="soir">${BAC}${html}</div>`}
// Entrée : le code commun une seule fois par téléphone, puis on choisit qui on est. Ensuite le téléphone s'en souvient.
const REFUS={code:"Mauvais code. Bien tenté.",trop:"Trop d'essais ratés. Le videur vous attend dans une heure.",code_absent:"Le code de la salle n'est pas encore réglé dans Supabase.",compte:"Aucun compte libre pour cette place."};
async function demande(corps){const r=ok(await sb.functions.invoke("guichet",{body:corps}));if(r.erreur)throw Object.assign(new Error(r.erreur),{vanne:REFUS[r.erreur]});return r}
const PANNE="Le guichet ne répond pas. Vérifie ta connexion et réessaie.";
function guichet(){
 accueil(`<h2>Le mot de passe de la salle ?</h2><p class="gris">Une seule fois sur ce téléphone. Après, c'est entrée libre.</p><form id="login"><label>Code secret<input id="code" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" required></label><p id="err" role="alert"></p><button class="btn">Laissez-moi entrer</button></form><button class="fer" id="mailv">Entrer avec mon e-mail</button>`);
 $("#mailv").onclick=()=>guichetMail();
 $("#login").onsubmit=async e=>{e.preventDefault();const b=e.target.querySelector("button"),code=$("#code").value;b.disabled=true;
  try{quiEsTu(code,(await demande({code})).places)}catch(x){b.disabled=false;$("#err").textContent=x.vanne||PANNE}}}
function quiEsTu(code,l){
 accueil(`<h2>Tu es qui, toi ?</h2><p class="gris">Sois honnête, l'autre le saura.</p><div class="duo">${l.map(x=>`<button class="btn ${x.qui}" data-q="${esc(x.qui)}">${esc(x.nom)}</button>`).join("")}</div><p id="err" role="alert"></p>`);
 const bs=[...$("#main").querySelectorAll("[data-q]")];
 bs.forEach(b=>b.onclick=async()=>{bs.forEach(x=>x.disabled=true);
  try{const{ticket}=await demande({code,qui:b.dataset.q});const{error}=await sb.auth.verifyOtp({token_hash:ticket,type:"email"});if(error)throw error;await entrer()}
  catch(x){console.error(x);bs.forEach(y=>y.disabled=false);const p=$("#err");if(p)p.textContent=x.vanne||PANNE}})}
function guichetMail(){
 accueil(`<h2>Vos tickets, s'il vous plaît</h2><form id="login"><label>E-mail<input id="mail" type="email" autocomplete="username" required></label><label>Mot de passe<input id="mdp" type="password" autocomplete="current-password" required></label><p id="err" role="alert"></p><button class="btn">Entrer dans la salle</button></form><button class="fer" id="codev">Entrer avec le code</button>`);
 $("#codev").onclick=()=>guichet();
 $("#login").onsubmit=async e=>{e.preventDefault();const b=e.target.querySelector("button");b.disabled=true;
  const{error}=await sb.auth.signInWithPassword({email:$("#mail").value.trim(),password:$("#mdp").value});
  if(error){b.disabled=false;$("#err").textContent=error.status===400?"Ticket refusé. E-mail ou mot de passe incorrect.":PANNE}else entrer()}}
async function entrer(){
 const{data:{session}}=await sb.auth.getSession();if(!session)return guichet();moiId=session.user.id;places=null;
 try{const c=JSON.parse(localStorage.getItem(CACHE));if(c){S=c;rendu()}}catch{}
 let p;try{p=ok(await sb.from("places").select("*"))}catch(e){console.error(e);if(S.items.length)return toast("Pas de réseau. Tu vois la dernière version connue.");return accueil(`<h2>Panne de projecteur</h2><p>Impossible de joindre la base. Vérifie ta connexion.</p><button class="btn" onclick="location.reload()">Réessayer</button>`)}
 if(!p.some(x=>x.user_id===moiId)){
  const libres=p.filter(x=>!x.user_id);
  if(!libres.length)return accueil(`<h2>Salle complète</h2><p>Les deux places sont prises. C'est une soirée privée, désolé.</p><button class="btn v" data-a="sortir">Sortir</button>`);
  accueil(`<h2>Tu es qui, toi ?</h2><p>Réponds bien : c'est définitif.</p><div class="row">${libres.map(x=>`<button class="btn" data-q="${esc(x.qui)}">${esc(x.nom)}</button>`).join("")}</div>`);
  $("#main").querySelectorAll("[data-q]").forEach(b=>b.onclick=async()=>{const{error}=await sb.from("places").update({user_id:moiId}).eq("qui",b.dataset.q).is("user_id",null);if(error)toast("Raté. Réessaie.");else entrer()});return}
 places=null;await recharge();
 if(canal)sb.removeChannel(canal);let w;const maj=()=>{clearTimeout(w);w=setTimeout(()=>recharge().catch(()=>{}),250)};
 canal=sb.channel("salle").on("postgres_changes",{event:"*",schema:"public",table:"titres"},maj).on("postgres_changes",{event:"*",schema:"public",table:"votes"},maj).subscribe()}
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&places)recharge().catch(()=>{})});
entrer().catch(e=>{console.error(e);toast("Le film a sauté. Recharge la page.")});
if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
