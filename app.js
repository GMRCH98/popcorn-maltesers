// Popcorn & Maltesers. Écrans communs à la vraie appli et à la démo (voir supa.js et demo.js).
const ENV={rire:"Rire",emotion:"Pleurer un peu",frissons:"Avoir peur",evasion:"Partir loin"};
const $=s=>document.querySelector(s),esc=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const hasard=l=>l[Math.floor(Math.random()*l.length)];

// ---------- Les vannes : tout est ici, facile à changer ----------
const NOTES=["","Remboursez !","J'ai préféré le générique.","Le canapé, lui, était bien.","J'ai fait semblant de suivre.","Bof, mais un bof poli.","Ça passe, avec du pop-corn.","Franchement pas mal.","On va en reparler demain.","J'ai pas pleuré, c'était une poussière.","On le remet. Tout de suite."];
const verdict=d=>d===0?"Même note. Un seul cerveau pour deux, ça fait peur.":d===1?"Presque pareil. Vous vous êtes copiés dessus ?":d<=3?"Débat autorisé, dix minutes maximum.":d<=5?"Vous étiez devant le même film ?":"Quelqu'un dort sur le canapé ce soir.";
const PLAT={netflix:"Netflix",canal:"Canal+",disney:"Disney+",prime:"Prime Video",autre:"Autre streaming"};
const TRAITRE=(n,k)=>[`${n} a ${k} épisode${k>1?"s":""} d'avance. Ça s'appelle une trahison.`,`${n} a regardé ${k} épisode${k>1?"s":""} en douce. Le couple s'en remettra. Peut-être.`,`${k} épisode${k>1?"s":""} d'avance pour ${n}. Et ça dort tranquille la nuit.`][k%3];
const ORACLE=["Le seau a parlé.","C'est scientifique, ne discutez pas.","Le destin a du goût. Ou pas.","Le seau assume totalement.","Celui qui râle fait la vaisselle."];
const VIDES={voir:"Plus rien à voir. Soit vous avez tout regardé, soit quelqu'un n'a pas fait ses devoirs.",filtre:"Rien ici. Même pas un navet.",vus:"Aucun film vu ensemble pour l'instant. Vous faites quoi de vos soirées ? Non, ne répondez pas."};
const AJOUTE=["Ajouté. Plus moyen de faire semblant de ne pas connaître.","Ajouté. On en reparle dans trois ans.","Ajouté. Belle pioche, ou gros dossier.","Ajouté. Les Maltesers ne sont pas inclus."];
const ATTENTE=n=>hasard([`${n} a déjà noté et te regarde fixement.`,`${n} a déjà noté. Pas de pression.`,`${n} attend ta note en mangeant tes Maltesers.`]);

// ---------- État ----------
let S={moi:"g",noms:{g:"",l:""},items:[],soir:{id:null,par:null,ref:[]},jok:[],abos:{g:[],l:[]},pile:null},vue="voir",fk="tous",env="",temps=0,plats=new Set(),tt,nt=null,sur=false,attentes={};
const autre=()=>S.moi==="g"?"l":"g",it=id=>S.items.find(i=>i.id===id),nom=q=>esc(S.noms[q]),revele=f=>f.a.g&&f.a.l;
try{plats=new Set((JSON.parse(localStorage.getItem("pm.plats"))||[]).filter(x=>PLAT[x]))}catch{}
const ou=f=>f.ou.length?f.ou.map(x=>x==="autre"&&f.lx?f.lx:PLAT[x]).join(", "):f.lx||(f.lm?"Nulle part en streaming":"");
const AB=["netflix","canal","disney","prime"],tousAbos=()=>AB.filter(a=>S.abos.g.includes(a)||S.abos.l.includes(a));
const ORI={match:"Un match de vous deux",seau:"Imposé par le seau",surprise:"Une surprise du seau"},par=f=>f.or?ORI[f.or]:"Proposé par "+nom(f.by),faute=f=>f.or==="match"?"votre faute à tous les deux":f.or?"la faute du seau":"la faute de "+nom(f.by);
// Séries : une position = [saison, épisode] du dernier épisode vu
const pos=x=>x?x[0]*1e4+x[1]:0,lib=x=>x?`S${x[0]} É${x[1]}`:"pas commencé",enCours=f=>f.k==="série"&&!f.seen&&(f.pr.g||f.pr.l);
function suivant(sa,x){if(!x)return[1,1];const[a,e]=x;if(!sa[a-1]||e<sa[a-1])return[a,e+1];return a<sa.length?[a+1,1]:null}
const rang=(sa,x)=>x?sa.slice(0,x[0]-1).reduce((t,n)=>t+n,0)+x[1]:0,fini=f=>f.sa.length>0&&!!f.pr.g&&!!f.pr.l&&!suivant(f.sa,f.pr.g)&&!suivant(f.sa,f.pr.l);
const avance=f=>{const d=rang(f.sa,f.pr.g)-rang(f.sa,f.pr.l);return d?TRAITRE(nom(d>0?"g":"l"),Math.abs(d)):""};
const paris=()=>new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Paris"}),mois=()=>paris().format(new Date()).slice(0,7),grille=q=>S.jok.some(j=>j.q===q&&j.mois===mois());
// Paris : on compare à la première note, pas à une veste retournée
const rate=(f,q)=>f.pa[q]==null?null:Math.abs(f.pa[q]-f.p1[q==="g"?"l":"g"]);
const gagnant=f=>{const a=rate(f,"g"),b=rate(f,"l");return a==null||b==null||a===b?null:a<b?"g":"l"};
function resultatPari(f){const a=rate(f,"g"),b=rate(f,"l");if(a==null&&b==null)return"";
 const l=["g","l"].filter(q=>f.pa[q]!=null).map(q=>`${nom(q)} avait parié ${f.pa[q]} pour ${nom(q==="g"?"l":"g")} (${rate(f,q)===0?"pile dessus":"raté de "+rate(f,q)})`).join(", ");
 const w=gagnant(f);return`<p class="pari"><b>${w?`${nom(w)} gagne le pari. ${nom(w==="g"?"l":"g")} fait le pop-corn.`:a!=null&&b!=null?"Égalité aux paris. Deux bols de pop-corn.":"Un seul pari, zéro adversaire."}</b><br><span class="gris">${l}.</span></p>`}
const blocPari=f=>f.a[S.moi]?"":`<label>Ton pari : combien va mettre ${nom(autre())} ?<select id="pari" data-v="${f.id}">${f.pa[S.moi]==null?'<option value="">Je ne parie pas, je suis un lâche</option>':""}${[...Array(10)].map((_,i)=>`<option ${f.pa[S.moi]===i+1?"selected":""}>${i+1}</option>`).join("")}</select></label>`;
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
const choix=()=>S.items.filter(f=>!f.seen&&(!env||f.mo.includes(env))&&(!temps||(f.m&&f.m<temps))&&(!plats.size||f.ou.some(x=>plats.has(x)))&&!S.soir.ref.includes(f.id));

// ---------- Écrans ----------
const VUES={
voir(){
 const l=S.items.filter(i=>!i.seen),ec=l.filter(enCours),r=l.filter(i=>fk==="tous"||i.k===fk||i.by===fk);
 return`<div class="tete"><h2>À voir</h2><button class="btn" data-a="ajout">Ajouter</button></div>
 <div class="filtres">${[["tous","Tout ("+l.length+")"],["film","Films"],["série","Séries"],["g","Idées de "+nom("g")],["l","Idées de "+nom("l")]].map(([v,t])=>puce("fk",v,t,fk===v)).join("")}</div>
 ${banniere()}${l.length&&l.length<3?`<button class="ban" data-a="dating"><b>Plus que ${l.length} titre${l.length>1?"s":""}</b><span>Après, il faudra se parler. Touche ici pour refaire le plein.</span></button>`:""}${ec.length&&(fk==="tous"||fk==="série")?`<h3 style="margin-top:0">Séries en cours</h3>${ec.map(f=>`<div class="vu ser"><button class="nu" data-a="fiche" data-v="${f.id}" aria-label="${esc(f.t)}">${aff(f)}</button><span><b>${esc(f.t)}</b><span class="gris">${nom("g")} ${lib(f.pr.g)}, ${nom("l")} ${lib(f.pr.l)}${avance(f)?"<br>"+avance(f):""}</span></span>${fini(f)?`<button class="btn" data-a="vu" data-v="${f.id}">Noter</button>`:`<button class="btn" data-a="duo" data-v="${f.id}" aria-label="Épisode suivant vu ensemble">+1 à deux</button>`}</div>`).join("")}<h3>Toute la liste</h3>`:""}
 ${r.length?`<div class="grille">${r.map(f=>`<button class="film" data-a="fiche" data-v="${f.id}">${aff(f,`<span class="par ${f.by||"m"}" title="${par(f)}">${f.or==="match"?"♥":f.or?"?":esc(S.noms[f.by][0])}</span>`)}<b>${esc(f.t)}</b><span>${duree(f)}${ou(f)?"<br>"+esc(ou(f)):""}</span></button>`).join("")}</div>`:`<div class="vide"><p>${l.length?VIDES.filtre:VIDES.voir}</p><button class="btn" data-a="ajout">Ajouter un titre</button>${l.length?"":`<button class="btn j" data-a="dating">Trouver des idées à deux</button>`}</div>`}`},
soir(){
 let f=S.soir.id&&it(S.soir.id);if(f&&f.seen)f=null;const n=choix().length,jk=q=>`${nom(q)} : ${grille(q)?"joker grillé":"joker en poche"}`;
 if(f){let h=0;for(const c of f.id)h+=c.charCodeAt(0);return`<div class="soir"><h2>Ce soir, c'est décidé</h2><p><b>${ORACLE[h%ORACLE.length]}</b></p><div class="pop">${aff(f)}</div><div><h3 style="margin:0 0 4px;font-size:26px">${esc(f.t)}</h3><p class="gris">${duree(f)}${ou(f)?". "+esc(ou(f)):""}<br>Tiré par ${nom(S.soir.par)}. Si c'est nul, c'est ${faute(f)}.</p></div>
  <div class="row"><button class="btn" data-a="fiche" data-v="${f.id}">Vendu !</button>${grille(S.moi)?`<button class="btn v" disabled>Joker grillé jusqu'au 1er</button>`:`<button class="btn j" data-a="joker" data-v="${f.id}">Jouer mon joker</button>`}</div>
  <button class="fer" data-a="accord">On change d'avis tous les deux</button><p class="gris">${jk("g")}. ${jk("l")}.<br>Un joker chacun par mois. Sans joker, on subit.</p></div>`}
 return`<div class="soir"><h2>On regarde quoi ce soir ?</h2>${S.soir.ref.length?`<p><b>Veto ! ${S.soir.ref.length>1?"Vous êtes pénibles, tous les deux.":"Le seau encaisse et propose autre chose."}</b></p>`:""}${BAC}<button class="btn j" data-a="tirer" ${n?"":"disabled"}>${n?"Plonger la main dans le seau":"Le seau est vide"}</button>
 <p class="gris">${n} titre${n>1?"s":""} dans le seau. Le tirage s'affiche sur vos deux téléphones, et il est définitif. Enfin, sauf joker.</p>
 ${panne()}
 <fieldset><legend>Sur quoi ?</legend><div class="filtres">${puce("plat","","Partout",!plats.size)}${Object.entries(PLAT).map(([k,v])=>puce("plat",k,v,plats.has(k))).join("")}</div></fieldset>
 <fieldset><legend>Une envie ?</legend><div class="filtres">${puce("env","","Peu importe, t'façon",!env)}${Object.entries(ENV).map(([k,v])=>puce("env",k,v,env===k)).join("")}</div></fieldset>
 <fieldset><legend>Combien de temps avant que quelqu'un s'endorme ?</legend><div class="filtres">${[[0,"On tient la nuit"],[120,"Moins de 2 h"],[60,"Moins d'1 h"]].map(([v,t])=>puce("temps",v,t,temps===v)).join("")}</div></fieldset>
 </div>`},
vus(){
 const l=S.items.filter(i=>i.seen).sort((a,b)=>b.seen-a.seen),a=l.filter(i=>!i.a[S.moi]),b=l.filter(i=>i.a[S.moi]),o=autre();
 const li=f=>`<button class="vu" data-a="${f.a[S.moi]?"fiche":"noter"}" data-v="${f.id}">${aff(f)}<span><b>${esc(f.t)}</b><span class="gris">${!f.a[S.moi]?(f.a[o]?(attentes[f.id]??=ATTENTE(nom(o))):"Personne n'a noté. Bande de lâches."):revele(f)?"Vu le "+new Date(f.seen).toLocaleDateString("fr-FR",{day:"numeric",month:"long"}):`${nom(o)} n'a pas encore noté. Fais du bruit.`}</span></span><span class="notes">${revele(f)?pastille("g",f.n.g)+pastille("l",f.n.l):pastille(S.moi,f.n[S.moi])}</span></button>`;
 return`<div class="tete"><h2>Vus</h2></div>${a.length?`<h3 style="margin-top:0">À noter</h3>${a.map(li).join("")}${b.length?"<h3>Affaires classées</h3>":""}`:""}${b.map(li).join("")||(a.length?"":`<div class="vide"><p>${VIDES.vus}</p></div>`)}`},
nous(){
 const vus=S.items.filter(i=>i.seen),l=vus.filter(revele),d=f=>Math.abs(f.n.g-f.n.l),v=x=>x.toLocaleString("fr-FR",{maximumFractionDigits:1}),som=(a,fn)=>a.reduce((s,f)=>s+fn(f),0);
 const moy=q=>l.length?som(l,f=>f.n[q])/l.length:null,gout=q=>{const a=l.filter(f=>f.by===q);return a.length?som(a,f=>f.n.g+f.n.l)/a.length/2:null},ves=q=>som(l,f=>f.v[q]||0);
 const duo=(a,b,inv)=>a==null||b==null||Math.abs(a-b)<.05?null:((a>b)!==!!inv?"g":"l");
 const prix=(t,q,bon,nul)=>`<li><span>${t}</span><b>${q?nom(q):nul}</b><span class="gris">${q?bon(q):""}</span></li>`;
 const irma=q=>l.filter(f=>gagnant(f)===q).length,ig=irma("g"),il=irma("l"),mg=moy("g"),ml=moy("l"),gg=gout("g"),gl=gout("l"),vg=ves("g"),vl=ves("l");
 const duel=f=>`<div class="duel"><b>${esc(f.t)}</b>${["g","l"].map(q=>`<p><span>${nom(q)}</span><span><u class="${q}" style="width:${f.n[q]*10}%"></u></span><b>${f.n[q]}</b></p>`).join("")}<em>${verdict(d(f))}</em></div>`;
 const co=l.filter(f=>f.n.g>=8&&f.n.l>=8).sort((a,b)=>b.n.g+b.n.l-a.n.g-a.n.l).slice(0,5),de=l.filter(f=>d(f)>=2).sort((a,b)=>d(b)-d(a)).slice(0,3);
 return`<div class="tete"><h2>Nous deux</h2></div><div class="chif"><div><strong>${vus.length}</strong>titre${vus.length>1?"s":""} vu${vus.length>1?"s":""} à deux</div><div><strong>${l.length?v(som(l,d)/l.length):"–"}</strong>points d'écart en moyenne</div></div><p style="margin-top:14px"><button class="btn j" data-a="bilan" data-v="${anneeBilan()}">${enFete()?`Le bilan ${anneeBilan()} est servi`:`Bilan ${anneeBilan()}, version provisoire`}</button></p>
 <h3>La cérémonie des Maltesers d'or</h3><ul class="prix">
 ${prix("Meilleurs choix de films",duo(gg,gl),q=>`Ses idées récoltent ${v(q==="g"?gg:gl)} de moyenne.`,"Suspense")}
 ${prix("Critique la plus sévère",duo(mg,ml,1),q=>`${v(q==="g"?mg:ml)} de moyenne. Détends-toi.`,"Suspense")}
 ${prix("Plus belle veste retournée",duo(vg,vl),q=>`${q==="g"?vg:vl} note${(q==="g"?vg:vl)>1?"s changées":" changée"} après avoir vu celle de l'autre.`,vg?"Égalité, bravo":"Personne, pour l'instant")}
 ${prix("Madame Irma des paris",ig===il?null:ig>il?"g":"l",q=>`${q==="g"?ig:il} pari${(q==="g"?ig:il)>1?"s gagnés":" gagné"}. Sait ce que l'autre pense. Flippant.`,ig?"Égalité":"Pariez, bande de lâches")}</ul>
 <h3>Coups de cœur communs</h3>${co.map(duel).join("")||"<p class=gris>Il faut un titre noté 8 ou plus par vous deux. Faites un effort.</p>"}
 <h3>Dossiers sensibles</h3>${de.map(duel).join("")||"<p class=gris>Aucun désaccord. C'est louche.</p>"}
 <div class="pied">${D.pied()}</div>`}
};
const IC={voir:'<path d="M6 3h12v18l-6-5-6 5z"/>',soir:'<path d="M5 9h14l-2 12H7zM7 9a3 3 0 0 1 2-5 4 4 0 0 1 6 0 3 3 0 0 1 2 5"/>',vus:'<path d="m12 3 2.700 5.900 6.300.7-4.700 4.300 1.300 6.300L12 17l-5.600 3.200 1.300-6.300L3 9.600l6.300-.7z"/>',nous:'<path d="M12 20S4 15 4 9a4 4 0 0 1 8-1.500A4 4 0 0 1 20 9c0 6-8 11-8 11z"/>'};
function rendu(haut){
 $("#tel").innerHTML=D.entete();$("#nav").hidden=false;
 $("#nav").innerHTML=[["voir","À voir"],["soir","Ce soir"],["vus","Vus"],["nous","Nous deux"]].map(([v,t])=>`<button data-a="vue" data-v="${v}" ${vue===v?'aria-current="page"':""}><svg viewBox="0 0 24 24" aria-hidden="true">${IC[v]}</svg>${t}</button>`).join("");
 $("#main").innerHTML=VUES[vue]();if(haut)$("#main").scrollTop=0}
const dlg=$("#dlg"),ouvre=h=>{const t=$("#toast");if(dlg.contains(t))$("#app").append(t);dlg.innerHTML=`<div class="in">${h}</div>`;if(dlg.open&&!t.hidden)dlg.append(t);if(!dlg.open)dlg.showModal();dlg.scrollTop=0},ferme=()=>{if(dlg.open)dlg.close()};
const entete=t=>`<div class="entete"><h2>${t}</h2><button class="fer" data-a="fermer">Fermer</button></div>`;
function toast(t,undo){const e=$("#toast");e.innerHTML=`<span>${esc(t)}</span>${undo?"<button>Annuler</button>":""}`;(dlg.open?dlg:$("#app")).append(e);e.hidden=false;clearTimeout(tt);tt=setTimeout(()=>e.hidden=true,6000);if(undo)e.querySelector("button").onclick=()=>{e.hidden=true;tente(undo)}}
dlg.addEventListener("close",()=>{enDate=false;$("#app").append($("#toast"))});
// Toute écriture passe ici : en cas de panne, on le dit et on ne fait pas semblant
async function tente(fn){try{await fn();await recharge();return true}catch(e){console.error(e);toast(e.vanne||"Raté, le projectionniste ne répond pas. Vérifie ta connexion.");return false}}
async function recharge(){const av=S;S=await D.lire();rendu();
 // L'autre vient de dire oui : le match s'annonce aussi ici
 const m=av.pile&&S.pile&&av.pile.id===S.pile.id&&S.pile.idees.find(i=>i.match&&i.avis==="oui"&&!fetes.has(i.id)&&it(i.match)&&!av.pile.idees.find(x=>x.id===i.id)?.match&&av.pile.idees.find(x=>x.id===i.id)?.avis==="oui");
 if(m){if(enDate&&dlg.open&&!aJuger().length)dater();else{fete(m.id);toast(`Match ! ${S.noms[autre()]} veut aussi voir « ${m.t} ».`)}}
 else if(enDate&&dlg.open&&S.pile&&!aJuger().length&&av.pile&&reste(autre())!==av.pile.reste[autre()])dater()}

function fiche(id){const f=it(id);if(!f)return;sur=false;const ok=revele(f);ouvre(`${entete(esc(f.t))}<div class="fiche">${aff(f)}<div><p class="gris">${f.k==="film"?"Film":"Série"}${f.y?", "+f.y:""}<br>${duree(f)}<br>${par(f)}</p>${ou(f)?`<p><b>Où le voir</b><br>${esc(ou(f))}</p>`:""}</div></div>${f.s?`<p>${esc(f.s)}</p>`:""}
 ${f.seen?(ok?`<p class="verdict pop">${verdict(Math.abs(f.n.g-f.n.l))}</p>`+["g","l"].map(q=>`<div class="avis">${pastille(q,f.n[q])}<p><b>${nom(q)}</b>${f.v[q]?` <span class="gris">(a retourné sa veste${f.v[q]>1?" "+f.v[q]+" fois":""})</span>`:""}<br>${esc(f.c[q]||NOTES[f.n[q]])}</p></div>`).join("")+resultatPari(f):`<p>Ta note est au coffre. Tout se dévoile dès que ${nom(autre())} aura voté.</p>`)+`<div class="row"><button class="btn" data-a="noter" data-v="${id}">${ok?"Retourner ma veste":"Changer ma note"}</button><button class="btn v" data-a="revoir" data-v="${id}">Remettre à voir</button></div>`
 :`${f.k==="série"?blocSerie(f):""}${blocPari(f)}<details id="corr"><summary>Corriger où le voir</summary><div class="filtres">${Object.entries(PLAT).map(([k,v])=>puce("lieu",f.id+"|"+k,v,f.ou.includes(k))).join("")}</div></details><div class="row"><button class="btn" data-a="vu" data-v="${id}">Ça y est, on l'a vu</button><button class="btn v" data-a="suppr" data-v="${id}">Retirer de la liste</button></div>`}`)}
// ---------- Panne d'inspiration : speed dating et surprise ----------
const reste=q=>S.pile?S.pile.reste[q]:0,aJuger=()=>S.pile?S.pile.idees.filter(i=>!i.avis&&!i.ferme):[];
const panne=()=>`<section class="serie panne"><h3>Rien ne vous tente ?</h3><p class="gris">${S.pile&&aJuger().length?`Il te reste ${aJuger().length} film${aJuger().length>1?"s":""} à juger. ${reste(autre())?"":nom(autre())+" a fini et s'impatiente."}`:"Faites défiler des idées chacun sur votre téléphone. Deux oui, et c'est un match."}</p><div class="row"><button class="btn" data-a="dating">${S.pile&&aJuger().length?"Continuer le speed dating":"Speed dating ciné"}</button><button class="btn v" data-a="surprise">Surprends-nous</button></div></section>`;
let datK="film",enDate=false,fetes=new Set();try{fetes=new Set(JSON.parse(localStorage.getItem("pm.fetes"))||[])}catch{}
const fete=id=>{fetes.add(id);try{localStorage.setItem("pm.fetes",JSON.stringify([...fetes].slice(-60)))}catch{}};
const abosHtml=()=>`<p><b>Mes abonnements</b><br><span class="gris">${S.abos[autre()].length?`Ceux de ${nom(autre())} comptent aussi : ${S.abos[autre()].map(a=>PLAT[a]).join(", ")}.`:`${nom(autre())} cochera les siens sur son téléphone.`}</span></p><div class="filtres">${AB.map(a=>puce("abo",a,PLAT[a],S.abos[S.moi].includes(a))).join("")}</div>`;
function preparer(){enDate=false;ouvre(`${entete("Speed dating ciné")}<p>Dix inconnus, trois réponses possibles, aucune pitié. Vos choix restent secrets jusqu'au match.</p>
 <div class="filtres">${[["film","Des films"],["série","Des séries"]].map(([v,t])=>puce("datk",v,t,datK===v)).join("")}</div>
 <div class="filtres">${puce("date","","Peu importe",!env)}${Object.entries(ENV).map(([k,v])=>puce("date",k,v,env===k)).join("")}</div>${abosHtml()}
 <button class="btn" data-a="lancer">Faites entrer les candidats</button>`)}
function dater(){
 const p=S.pile;if(!p)return preparer();enDate=true;
 const m=p.idees.find(i=>i.match&&i.avis==="oui"&&!fetes.has(i.id)&&it(i.match));
 if(m){fete(m.id);return ouvre(`${entete("C'est un match !")}<div class="soir"><div class="pop">${aff(m)}</div><h3 style="margin:0">${esc(m.t)}</h3><p>${hasard(["Vous êtes d'accord. Notez la date, ça n'arrivera pas souvent.","Deux oui. Le maire est prévenu.","Enfin un point commun."])}</p><div class="row"><button class="btn" data-a="cesoir" data-v="${m.match}">On le regarde ce soir</button><button class="btn v" data-a="dating">Garder pour plus tard</button></div></div>`)}
 const l=aJuger(),i=l[0],faits=p.idees.filter(x=>x.avis||x.ferme).length;
 if(i)return ouvre(`${entete(`Candidat ${faits+1} sur ${p.idees.length}`)}<div class="fiche">${aff(i)}<div><h3 style="margin:0">${esc(i.t)}</h3><p class="gris">${i.y||""}<br>${duree(i)}<br>${esc(ou(i))}</p></div></div><p class="syn">${esc(i.s)}</p><div class="avis3"><button class="btn v" data-a="avis" data-v="non">Plutôt mourir</button><button class="btn v" data-a="avis" data-v="vu">Déjà vu</button><button class="btn" data-a="avis" data-v="oui">Oui !</button></div>`);
 const ms=p.idees.filter(x=>x.match&&x.or!=="seau"&&it(x.match)),liste=ms.length?`<p><b>${ms.length} match${ms.length>1?"s":""}</b> : ${ms.map(x=>esc(x.t)).join(", ")}.</p>`:"";
 if(reste(autre()))return ouvre(`${entete("Tu as fini")}${liste}<p>${nom(autre())} a encore ${reste(autre())} candidat${reste(autre())>1?"s":""} à juger. Va lui tenir le téléphone.</p><button class="btn v" data-a="fermer">J'attends</button>`);
 ouvre(`${entete(ms.length?"Les jeux sont faits":"Zéro match")}${liste||`<p>${hasard(["Dix candidats, aucun terrain d'entente. Impressionnant.","Même le seau est gêné."])}</p>`}${ms.length?`<button class="btn" data-a="versoir">Tirer le film de ce soir</button>`:`<button class="btn j" data-a="trancher">Que le seau tranche</button>`}<button class="btn v" data-a="preparer">Dix autres candidats</button>`)}
async function proposer(n){
 const l=S.items.filter(f=>revele(f)&&f.n.g>=8&&f.n.l>=8&&f.tm&&f.k===datK),g=[];while(l.length&&g.length<3)g.push(l.splice(Math.floor(Math.random()*l.length),1)[0].tm);
 const r=await D.idees({k:datK,envie:env,temps,abos:tousAbos(),graines:g,n});
 if(!r.length)throw Object.assign(new Error("vide"),{vanne:"Personne ne s'est présenté au casting. Change d'envie ou de durée."});return r}
function blocSerie(f){const x=f.pr[S.moi],t=avance(f);return`<section class="serie"><b>Où on en est</b><p>${["g","l"].map(q=>`${nom(q)} : <b>${lib(f.pr[q])}</b>`).join("<br>")}</p>${t?`<p class="verdict">${t}</p>`:""}${fini(f)?"<p>Terminée tous les deux. À vos notes !</p>":`<div class="row"><button class="btn" data-a="duo" data-v="${f.id}">+1 vu ensemble</button>${suivant(f.sa,x)?`<button class="btn v" data-a="solo" data-v="${f.id}">+1 sans l'autre (j'avoue)</button>`:""}</div>`}
 <details><summary>Corriger ma position</summary><div class="posi"><label>Saison<input id="sai" type="number" inputmode="numeric" min="1" max="100" value="${x?x[0]:1}"></label><label>Épisode<input id="epi" type="number" inputmode="numeric" min="0" max="5000" value="${x?x[1]:0}"></label><button class="btn v" data-a="posi" data-v="${f.id}">OK</button></div></details></section>`}
function noter(id){const f=it(id);if(!f)return;nt=f.n[S.moi];ouvre(`${entete("Ta note")}<p><b>${esc(f.t)}</b><br><span class="gris">${revele(f)?"Attention, ce sera écrit que tu as changé d'avis.":`Top secret : ${nom(autre())} ne verra rien avant d'avoir voté aussi.`}</span></p><div class="dix" role="group" aria-label="Note sur 10">${[...Array(10)].map((_,i)=>`<button data-a="n" data-v="${i+1}" aria-pressed="${nt===i+1}">${i+1}</button>`).join("")}</div><p id="dit" role="status"><b>${nt?NOTES[nt]:"Alors ? Sois honnête."}</b></p>${blocPari(f)}<label>Ta critique de grand professionnel (facultatif)<input id="com" maxlength="140" value="${esc(f.c[S.moi])}"></label><button class="btn" id="okn" data-a="valider" data-v="${id}" ${nt==null?"disabled":""}>C'est mon dernier mot</button>`)}
let trouves=[],appel=0,minuteur;
function ajout(){ouvre(`${entete("Ajouter")}<label>Titre du film ou de la série<input id="q" type="search" autocomplete="off" enterkeyhint="search" placeholder="${D.demo?"Essaie « coco » ou « arcane »":"Le truc avec l'acteur, là…"}"></label><div id="res"></div>`);$("#q").oninput=()=>{clearTimeout(minuteur);minuteur=setTimeout(cherche,D.demo?0:350)};cherche();$("#q").focus()}
async function cherche(){const q=$("#q")?.value.trim()??"",n=++appel;let info="";
 if(q&&!D.demo)$("#res").innerHTML='<p class="gris">On fouille sous les sièges…</p>';
 try{const r=await D.chercher(q);if(n!==appel||!$("#res"))return;trouves=r.titres;info=r.info||""}catch(e){if(n!==appel||!$("#res"))return;trouves=[];info="La recherche est en panne. Tu peux quand même l'ajouter à la main."}
 const deja=f=>S.items.find(i=>f.tm&&i.tm?i.tm===f.tm&&i.k===f.k:i.t===f.t&&i.k===f.k);
 $("#res").innerHTML=(info?`<p class="gris">${esc(info)}</p>`:"")+trouves.map((f,i)=>{const d=deja(f);return`<div class="res">${aff(f)}<span><b>${esc(f.t)}</b><br><span class="gris">${f.k==="film"?"Film":"Série"}${f.y?", "+f.y:""}</span></span>${d?`<span class="gris">${d.seen?"Déjà vu":"Dans la liste"}</span>`:`<button class="btn" data-a="plus" data-v="${i}" aria-label="Ajouter ${esc(f.t)}">Ajouter</button>`}</div>`}).join("")+(q?`<div class="res" style="grid-template-columns:1fr"><b>Ajouter « ${esc(q)} » à la main</b><span class="row"><button class="btn v" data-a="main" data-v="film">C'est un film</button><button class="btn v" data-a="main" data-v="série">C'est une série</button></span></div>`:"")}
async function nouveau(f){if(await tente(()=>D.ajouter(f))){ferme();vue="voir";fk="tous";rendu(1);toast(hasard(AJOUTE))}}
const A={
 vue(v){$("#toast").hidden=true;vue=v;rendu(1)},fk(v){fk=v;rendu()},env(v){env=v;rendu()},temps(v){temps=+v;rendu()},
 plat(v){if(!v)plats.clear();else plats.has(v)?plats.delete(v):plats.add(v);try{localStorage.setItem("pm.plats",JSON.stringify([...plats]))}catch{}rendu()},
 async lieu(v){const[id,k]=v.split("|"),f=it(id),l=f.ou.includes(k)?f.ou.filter(x=>x!==k):[...f.ou,k];if(await tente(()=>D.lieux(id,l))){fiche(id);$("#corr").open=true}},
 async duo(v){const f=it(v),b=pos(f.pr.g)<pos(f.pr.l)?f.pr.g:f.pr.l,n=suivant(f.sa,b);if(!n)return;const q=["g","l"].filter(x=>pos(f.pr[x])<pos(n));await avancer(v,q,n)},
 async solo(v){const f=it(v),n=suivant(f.sa,f.pr[S.moi]);if(n&&await avancer(v,[S.moi],n))toast(hasard(["C'est noté. Et c'est moche.","Lâche, mais honnête.","Les preuves sont conservées."]))},
 async posi(v){const a=Math.trunc(+$("#sai").value),e=Math.trunc(+$("#epi").value);if(!(a>=1&&a<=100&&e>=0&&e<=5000))return toast("Cette saison n'existe que dans ta tête.");await avancer(v,[S.moi],e?[a,e]:a>1?[a-1,it(v).sa[a-2]||1]:null)},
 async joker(v,b){if(b.dataset.sur!=="1"){b.dataset.sur="1";b.textContent="Sûr ? Il n'y en a qu'un par mois";return}if(await tente(()=>D.joker(v)))toast("JOKER ! Ce film ne passera pas ce soir.")},
 async accord(v,b){if(b.dataset.sur!=="1"){b.dataset.sur="1";b.textContent=`Juré, ${S.noms[autre()]} est d'accord ?`;return}await tente(()=>D.tirer(null))},
 dating(){return S.pile?dater():preparer()},preparer,
 datk(v){datK=v;preparer()},date(v){env=v;preparer();rendu()},
 async abo(v){const l=S.abos[S.moi],n=l.includes(v)?l.filter(x=>x!==v):[...l,v];if(await tente(()=>D.abonner(n)))preparer()},
 async lancer(v,b){b.disabled=true;b.textContent="Casting en cours…";const ok=await tente(async()=>{const l=await proposer(10);await D.empiler(l)});if(ok)dater();else{b.disabled=false;b.textContent="Faites entrer les candidats"}},
 async avis(v){const i=aJuger()[0];if(i&&await tente(()=>D.juger(i.id,v)))dater()},
 async trancher(){let t;if(await tente(async()=>{t=await D.trancher(S.pile.id)})){if(!t)return toast("Pas un seul oui. Vous êtes impossibles. Dix autres candidats ?");enDate=false;ferme();vue="soir";rendu(1)}},
 async cesoir(v){if(await tente(()=>D.tirer(v))){enDate=false;ferme();vue="soir";rendu(1)}},
 versoir(){enDate=false;ferme();vue="soir";rendu(1)},
 async surprise(v,b){if(!tousAbos().length)return preparer();b.disabled=true;b.textContent="Le seau réfléchit…";if(await tente(async()=>{const[f]=await proposer(1);await D.tirer(await D.ajouter({...f,or:"surprise"}))})){vue="soir";rendu(1);toast("Le seau a choisi. Ne discutez pas.")}else rendu()},
 bilan,async sauver(){await D.sauver()},
 ajout,fiche,noter,fermer:ferme,moi(v){D.changer(v);fetes=new Set();attentes={};recharge()},
 plus(v){return nouveau(trouves[v])},main(v){const t=$("#q").value.trim();if(t)return nouveau({t,y:null,m:null,k:v,mo:[],s:"",p:null,tm:null})},
 async tirer(){const l=choix();if(l.length){await tente(()=>D.tirer(hasard(l).id));await recharge().catch(()=>{});$("#main").scrollTop=0}},
 async vu(v){if(await tente(()=>D.vu(v,true))){vue="vus";rendu(1);noter(v)}},
 async revoir(v,b){if(!sur){sur=true;b.textContent="Sûr ? Les notes partent à la poubelle";return}if(await tente(()=>D.vu(v,false))){ferme();toast("De retour dans la liste. Deuxième chance.")}},
 async suppr(v){const t=it(v).t;if(await tente(()=>D.retirer(v,true))){ferme();toast(t+" : recalé à l'entrée.",()=>D.retirer(v,false))}},
 n(v){nt=+v;dlg.querySelectorAll(".dix button").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.v===nt));$("#dit").innerHTML=`<b>${NOTES[nt]}</b>`;$("#okn").disabled=false},
 async valider(v){const c=$("#com").value.trim(),p=+$("#pari")?.value||0;if(!await tente(async()=>{if(p&&p!==it(v).pa[S.moi])await D.parier(v,p);await D.noter(v,nt,c)}))return;const f=it(v);if(f&&revele(f)){$("#toast").hidden=true;fiche(v)}else{ferme();toast("Note au coffre. Pas un mot à "+S.noms[autre()]+".")}},
 raz(){D.raz();attentes={};recharge()},sortir(){return D.sortir()}
};
async function avancer(id,qs,x){const ouvert=dlg.open,ok=await tente(()=>D.avancer(id,qs,x));if(ok&&ouvert)fiche(id);return ok}
document.addEventListener("change",async e=>{if(e.target.id!=="pari"||$("#okn")||!e.target.value)return;const id=e.target.dataset.v,n=+e.target.value;if(await tente(()=>D.parier(id,n)))toast(`Pari enregistré : ${n}. ${S.noms[autre()]} ne se doute de rien.`)});
let occupe=false;
document.addEventListener("click",async e=>{if(e.target===dlg)return ferme();const b=e.target.closest("[data-a]");if(!b||b.disabled||occupe)return;occupe=true;try{await A[b.dataset.a]?.(b.dataset.v,b)}finally{occupe=false}});

// ---------- Le bilan de l'année ----------
const enFete=()=>{const d=paris().format(new Date()).slice(5);return d>="12-15"||d<"01-16"};
const anneeBilan=()=>{const d=paris().format(new Date());return d.slice(5)<"01-16"?d.slice(0,4)-1:+d.slice(0,4)};
const anVu=f=>f.seen&&+paris().format(new Date(f.seen)).slice(0,4),notesDe=an=>S.items.filter(f=>anVu(f)===an&&revele(f));
const banniere=()=>enFete()&&notesDe(anneeBilan()).length>=3?`<button class="ban" data-a="bilan" data-v="${anneeBilan()}"><b>Le bilan ${anneeBilan()} est servi</b><span>Le meilleur, le pire, et les vestes retournées.</span></button>`:"";
let pages=[],page=0;
function bilan(v){const an=+v,vus=S.items.filter(f=>anVu(f)===an),l=notesDe(an);
 if(l.length<3)return ouvre(`${entete("Bilan "+an)}<p>Il faut au moins 3 titres notés à deux pour faire un bilan. Vous en êtes à ${l.length}. Au boulot, le canapé vous attend.</p>`);
 const som=f=>f.n.g+f.n.l,tri=[...l].sort((a,b)=>som(b)-som(a)),top=tri[0],bas=tri.at(-1),ecart=f=>Math.abs(f.p1.g-f.p1.l),cl=[...l].sort((a,b)=>ecart(b)-ecart(a))[0];
 const min=vus.reduce((t,f)=>t+(f.k==="film"?f.m||0:(f.m||0)*f.sa.reduce((a,b)=>a+b,0)),0),h=Math.round(min/60),nf=vus.filter(f=>f.k==="film").length,ns=vus.length-nf,pl=(n,m)=>`${n} ${m}${n>1?"s":""}`;
 const ve=l.flatMap(f=>["g","l"].filter(q=>f.v[q]&&f.n[q]!==f.p1[q]).map(q=>({f,q,d:Math.abs(f.n[q]-f.p1[q])}))).sort((a,b)=>b.d-a.d)[0];
 const gout=q=>{const a=l.filter(f=>f.by===q);return a.length?a.reduce((t,f)=>t+som(f)/2,0)/a.length:null},gg=gout("g"),gl=gout("l"),ir=q=>l.filter(f=>gagnant(f)===q).length,ig=ir("g"),il=ir("l"),jk=S.jok.filter(j=>+j.mois.slice(0,4)===an);
 const hu={};l.forEach(f=>f.mo.forEach(m=>hu[m]=(hu[m]||0)+1));const hm=Object.entries(hu).sort((a,b)=>b[1]-a[1])[0]?.[0],HU={rire:"Vous êtes là pour rire",emotion:"Vous êtes là pour pleurer",frissons:"Vous aimez vous faire peur",evasion:"Vous voulez être ailleurs"};
 const moy=l.reduce((t,f)=>t+ecart(f),0)/l.length,fr=x=>x.toLocaleString("fr-FR",{maximumFractionDigits:1});
 pages=[{g:an,t:"Votre année ciné",p:`${nom("g")} et ${nom("l")}, une année de pop-corn, de Maltesers et de mauvaise foi.`,i:BAC},
  {g:vus.length,t:vus.length>1?"titres vus ensemble":"titre vu ensemble",p:`${[nf&&pl(nf,"film"),ns&&pl(ns,"série")].filter(Boolean).join(" et ")}.${h?` Environ ${h} h à fixer un écran plutôt que de se regarder dans les yeux.`:""}`},
  {t:"Le chef-d'œuvre",f:top,g:`${fr(som(top)/2)}/10`,p:top.or?`${par(top)}. Vous allez en parler jusqu'en ${an+1}.`:`Proposé par ${nom(top.by)}, qui va en parler jusqu'en ${an+1}.`},
  {t:"Le navet",f:bas,g:`${fr(som(bas)/2)}/10`,p:`${par(bas)}. On ne juge pas. Enfin si, justement.`},
  ecart(cl)>1&&{t:"La plus grosse dispute",f:cl,g:`${cl.p1.g} contre ${cl.p1.l}`,p:verdict(ecart(cl))},
  ve&&{t:"La veste de l'année",f:ve.f,g:`${ve.f.p1[ve.q]} → ${ve.f.n[ve.q]}`,p:`${nom(ve.q)} a changé d'avis. Aucun rapport avec la note de l'autre, évidemment.`},
  hm&&{g:HU[hm],t:"Votre profil psychologique",p:`${hu[hm]} titre${hu[hm]>1?"s":""} sur ${l.length} dans cette humeur. Le docteur est confiant.`},
  gg!=null&&gl!=null&&Math.abs(gg-gl)>=.05&&{g:nom(gg>gl?"g":"l"),t:"Le meilleur goût de l'année",p:`${fr(Math.max(gg,gl))} de moyenne pour ses idées, contre ${fr(Math.min(gg,gl))} en face. Voilà, c'est dit.`},
  (ig||il)&&{g:ig===il?"Égalité":nom(ig>il?"g":"l"),t:"Madame Irma des paris",p:`${nom("g")} : ${pl(ig,"pari")} gagné${ig>1?"s":""}. ${nom("l")} : ${pl(il,"pari")} gagné${il>1?"s":""}.`},
  jk.length&&{g:jk.length,t:jk.length>1?"jokers grillés":"joker grillé",p:jk.slice(0,4).map(j=>`${nom(j.q)} a refusé ${it(j.id)?"« "+esc(it(j.id).t)+" »":"un film disparu depuis"}`).join(". ")+"."},
  {t:moy<1.5?"Verdict : âmes sœurs":moy<3?"Verdict : compatibles, sous surveillance":"Verdict : deux canapés recommandés",g:`${fr(moy)} pt`,p:`d'écart moyen entre vos notes. On remet ça en ${an+1} ?`,i:BAC}].filter(Boolean);
 page=0;planche()}
function planche(){const x=pages[page],d=$("#bil");d.className="c"+page%4;d.innerHTML=`<div class="barres" aria-hidden="true">${pages.map((_,i)=>`<i class="${i<=page?"on":""}"></i>`).join("")}</div><button class="fer" data-b="x">Fermer</button><div class="planche pop" role="status">${x.i||""}${x.f?aff(x.f):""}<p class="tt">${x.t}</p>${x.f?`<p class="nt">${esc(x.f.t)}</p>`:""}<p class="gg">${x.g}</p><p>${x.p}</p></div><div class="nav2"><button class="btn v" data-b="-1" ${page?"":"disabled"}>Retour</button><button class="btn j" data-b="1">${page<pages.length-1?"Suite":"Générique de fin"}</button></div>`;if(!d.open)d.showModal();d.querySelector('[data-b="1"]').focus()}
$("#bil").addEventListener("click",e=>{const b=e.target.closest("[data-b]");if(!b||b.disabled)return;const n=page+ +b.dataset.b;if(b.dataset.b==="x"||n>=pages.length)return $("#bil").close();page=n;planche()});

// Liaison avec Supabase. La clé ci-dessous est publique par nature : ce sont les règles de la base qui protègent les données.
const sb=supabase.createClient("https://gjtkswsetudfemhlogsc.supabase.co","sb_publishable_sxL1xSejuYuCrOD4Y2O8Sw_knLBP-2C");
const ok=({data,error})=>{if(error){if(error.code==="23505")error.vanne="Il est déjà dans la liste. Quelqu'un a eu l'idée avant toi.";throw error}return data};
const CACHE="pm.cache.v3";let moiId=null,canal=null,places=null;
const D={
 demo:false,
 entete:()=>`<span class="qui ${S.moi}">${nom(S.moi)}</span>`,
 pied:()=>`<button class="btn v" data-a="sortir">Me déconnecter</button><button class="btn v" data-a="sauver">Télécharger une sauvegarde</button><p class="gris">Une copie complète est aussi faite chaque nuit dans votre base.</p><p class="gris">Films, séries et affiches : TMDB. Plateformes : JustWatch. Ce produit utilise l'API TMDB mais n'est ni approuvé ni certifié par TMDB.</p>`,
 async lire(){
  const [t,v,pr,pa,so,jo,pi,pc]=(await Promise.all([sb.from("titres").select("*").is("retire_le",null).order("ajoute_le",{ascending:false}),sb.from("votes").select("*"),sb.from("progres").select("*"),sb.from("paris").select("*"),sb.from("soirees").select("*").eq("jour",soiree()),sb.from("jokers").select("*"),sb.from("piles").select("*,idees(*,avis(avis))").gt("le",new Date(Date.now()-2592e5).toISOString()).order("le",{ascending:false}).limit(1),sb.from("places").select("*")])).map(ok);
  places=pc;const moi=places.find(p=>p.user_id===moiId).qui,noms=Object.fromEntries(places.map(p=>[p.qui,p.nom]));
  const items=t.map(r=>{const f={id:r.id,tm:r.tmdb_id,t:r.titre,y:r.annee,m:r.minutes,k:r.genre,mo:r.envies,s:r.resume,p:r.affiche,by:r.origine?null:r.par,or:r.origine,seen:r.vu_le?Date.parse(r.vu_le):null,a:{g:r.vote_g,l:r.vote_l},n:{g:null,l:null},c:{g:"",l:""},v:{g:0,l:0},p1:{g:null,l:null},pr:{g:null,l:null},pa:{g:null,l:null},ou:r.plateformes,lx:r.lieux,lm:r.lieux_maj?Date.parse(r.lieux_maj):null,man:r.lieux_main,sa:r.saisons};
   for(const x of v)if(x.titre_id===r.id){f.n[x.qui]=x.note;f.c[x.qui]=x.mot;f.v[x.qui]=x.vestes;f.p1[x.qui]=x.premiere??x.note}
   for(const x of pr)if(x.titre_id===r.id)f.pr[x.qui]=[x.saison,x.episode];for(const x of pa)if(x.titre_id===r.id)f.pa[x.qui]=x.pari;
   // Les deux lectures ne sont pas simultanées : on ne dévoile que si les deux notes sont là
   for(const q of ["g","l"])if(q===moi||f.n[q]!=null)f.a[q]=f.n[q]!=null;
   if(f.a.g&&f.a.l&&(f.n.g==null||f.n.l==null))f.a[moi]=false;
   return f});
  const s={moi,noms,items,soir:so[0]?{existe:true,id:so[0].titre_id,par:so[0].par,ref:so[0].refuses}:{existe:false,id:null,par:null,ref:[]},jok:jo.map(j=>({q:j.qui,mois:j.mois.slice(0,7),id:j.titre_id})),abos:Object.fromEntries(places.map(p=>[p.qui,p.abos])),pile:pi[0]?{id:pi[0].id,reste:{g:pi[0].reste_g,l:pi[0].reste_l},idees:pi[0].idees.sort((a,b)=>a.rang-b.rang).map(i=>({id:i.id,tm:i.tmdb_id,t:i.titre,y:i.annee,m:i.minutes,k:i.genre,s:i.resume,p:i.affiche,ou:i.plateformes,lx:i.lieux,lm:1,ferme:i.ferme,match:i.titre_id,or:t.find(x=>x.id===i.titre_id)?.origine,avis:i.avis[0]?.avis??null}))}:null};try{localStorage.setItem(CACHE,JSON.stringify(s))}catch{}return s},
 async chercher(q){
  if(!q)return{titres:[]};
  const r=ok(await sb.functions.invoke("films",{body:{action:"chercher",q}}));
  if(r.erreur==="cle_absente")return{titres:[],info:"La recherche automatique n'est pas encore branchée. En attendant, ajoute le titre à la main."};
  if(r.erreur)throw new Error(r.erreur);
  return{titres:r.titres,info:r.titres.length?"":"Rien trouvé. Film très indépendant, ou faute de frappe ?"}},
 async ajouter(f){
  const d=f.ou?f:f.tm?await details(f):null;
  const l=ok(await sb.from("titres").insert({titre:f.t.slice(0,200),annee:f.y,minutes:d?.m??f.m,genre:f.k,envies:f.mo,resume:(f.s||"").slice(0,3000),affiche:f.p,tmdb_id:f.tm,...(d?{plateformes:d.ou,lieux:d.lieux,saisons:d.sa,lieux_maj:new Date().toISOString()}:{}),...(f.or?{origine:f.or}:{})}).select("id"));return l[0].id},
 async abonner(l){ok(await sb.from("places").update({abos:l}).eq("user_id",moiId))},
 async idees(b){const r=ok(await sb.functions.invoke("films",{body:{action:"idees",...b}}));if(!r.titres)throw new Error(r.erreur);return r.titres},
 async empiler(l){const id=crypto.randomUUID();ok(await sb.from("piles").insert({id}));ok(await sb.from("idees").insert(l.map((f,i)=>({pile:id,rang:i,titre:f.t.slice(0,200),annee:f.y,minutes:f.m,genre:f.k,envies:f.mo,resume:(f.s||"").slice(0,3000),affiche:f.p,tmdb_id:f.tm,plateformes:f.ou,lieux:f.lieux,saisons:f.sa}))))},
 async juger(id,avis){ok(await sb.from("avis").insert({idee_id:id,avis}))},
 async trancher(p){return ok(await sb.rpc("trancher",{p}))},
 async lieux(id,l){ok(await sb.from("titres").update({plateformes:l,lieux:null,lieux_main:true,lieux_maj:new Date().toISOString()}).eq("id",id))},
 async avancer(id,qs,x){for(const q of qs){
  if(!x)ok(await sb.from("progres").delete().eq("titre_id",id).eq("qui",q));
  else if(it(id).pr[q])ok(await sb.from("progres").update({saison:x[0],episode:x[1]}).eq("titre_id",id).eq("qui",q));
  else ok(await sb.from("progres").insert({titre_id:id,qui:q,saison:x[0],episode:x[1]}))}},
 async parier(id,n){if(it(id).pa[S.moi]!=null)ok(await sb.from("paris").update({pari:n}).eq("titre_id",id).eq("qui",S.moi));else ok(await sb.from("paris").insert({titre_id:id,pari:n}))},
 async tirer(id){const r=S.soir.existe?await sb.from("soirees").update({titre_id:id}).eq("jour",soiree()):await sb.from("soirees").insert({titre_id:id});
  if(r.error?.code==="23505"){r.error.vanne="Trop tard, "+S.noms[autre()]+" a plongé la main en premier.";throw r.error}ok(r)},
 async joker(id){const{error}=await sb.from("jokers").insert({titre_id:id});if(error){error.vanne=error.code==="23505"?"Joker déjà grillé ce mois-ci. Bien tenté.":"Le joker n'est pas passé. Recharge et réessaie.";throw error}},
 async sauver(){
  const t={};for(const n of ["places","titres","votes","progres","paris","soirees","jokers","piles","idees","avis"])t[n]=ok(await sb.from(n).select("*"));
  for(const x of t.places)delete x.user_id;
  const nomf="popcorn-maltesers-"+paris().format(new Date())+".json",f=new File([JSON.stringify({le:new Date().toISOString(),...t},null,1)],nomf,{type:"application/json"});
  const iOS=/iPhone|iPad/.test(navigator.userAgent);
  if(iOS&&navigator.canShare?.({files:[f]}))try{await navigator.share({files:[f]});return}catch(e){if(e.name==="AbortError")return}
  const a=document.createElement("a");a.href=URL.createObjectURL(f);a.download=nomf;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);toast("Sauvegarde téléchargée. Vos vannes sont en sécurité.")},
 async vu(id,oui){ok(await sb.from("titres").update({vu_le:oui?new Date().toISOString():null}).eq("id",id))},
 async retirer(id,oui){ok(await sb.from("titres").update({retire_le:oui?new Date().toISOString():null}).eq("id",id))},
 async noter(id,note,mot){
  if(it(id).a[S.moi])ok(await sb.from("votes").update({note,mot}).eq("titre_id",id).eq("qui",S.moi));
  else ok(await sb.from("votes").insert({titre_id:id,note,mot}))},
 async sortir(){await sb.auth.signOut({scope:"local"});try{localStorage.removeItem(CACHE)}catch{}location.reload()}
};
const soiree=()=>paris().format(new Date(Date.now()-5*36e5));
async function details(f){try{const r=ok(await sb.functions.invoke("films",{body:{action:"duree",tm:f.tm,k:f.k}}));return Array.isArray(r?.ou)?r:null}catch{return null}}
// Les films changent de plateforme : on revérifie chaque titre à voir une fois par semaine
async function rafraichir(){
 const l=S.items.filter(f=>!f.seen&&f.tm&&(!f.lm||Date.now()-f.lm>6048e5)).slice(0,20);let n=0;
 for(const f of l){const d=await details(f);if(!d)break;const{error}=await sb.from("titres").update({minutes:d.m??f.m,saisons:d.sa,lieux_maj:new Date().toISOString(),...(f.man?{}:{plateformes:d.ou,lieux:d.lieux})}).eq("id",f.id);if(error)break;n++}
 if(n)await recharge()}
function accueil(html){ferme();$("#nav").hidden=true;$("#tel").innerHTML="";$("#main").innerHTML=`<div class="soir">${BAC}${html}</div>`}
function guichet(msg=""){
 accueil(`<h2>Vos tickets, s'il vous plaît</h2><p class="gris">Salle privée, deux places, zéro pub.</p><form id="login"><label>E-mail<input id="mail" type="email" autocomplete="username" required></label><label>Mot de passe<input id="mdp" type="password" autocomplete="current-password" required></label><p id="err" role="alert">${esc(msg)}</p><button class="btn">Entrer dans la salle</button></form>`);
 $("#login").onsubmit=async e=>{e.preventDefault();const b=e.target.querySelector("button");b.disabled=true;
  const{error}=await sb.auth.signInWithPassword({email:$("#mail").value.trim(),password:$("#mdp").value});
  if(error){b.disabled=false;$("#err").textContent=error.status===400?"Ticket refusé. E-mail ou mot de passe incorrect.":"Le guichet ne répond pas. Vérifie ta connexion et réessaie."}else entrer()}}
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
 canal=sb.channel("salle").on("postgres_changes",{event:"*",schema:"public",table:"titres"},maj).on("postgres_changes",{event:"*",schema:"public",table:"votes"},maj).on("postgres_changes",{event:"*",schema:"public",table:"progres"},maj).on("postgres_changes",{event:"*",schema:"public",table:"soirees"},maj).on("postgres_changes",{event:"*",schema:"public",table:"jokers"},maj).on("postgres_changes",{event:"*",schema:"public",table:"piles"},maj).subscribe();
 rafraichir().catch(console.error)}
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&places)recharge().catch(()=>{})});
entrer().catch(e=>{console.error(e);toast("Le film a sauté. Recharge la page.")});
if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
