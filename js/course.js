// Règles du plan de course. Fonctions pures, testées dans tests/course.test.mjs.
import{legere,ecart,fr}from'./logique.js';
export const semaineDe=(debut,jour)=>Math.floor(ecart(debut,jour)/7)+1;
// Toutes les sorties, de la plus ancienne à la plus récente
export const liste=o=>Object.entries(o).map(([k,v])=>({...v,k,jour:k.slice(2,12)})).sort((a,b)=>a.k<b.k?-1:1);
export const deLaSemaine=(L,debut,w)=>L.filter(r=>semaineDe(debut,r.jour)===w);
export const mmss=s=>{s=Math.round(s);const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=String(s%60).padStart(2,'0');return h?`${h}:${String(m).padStart(2,'0')}:${x}`:`${m}:${x}`};
export const allure=(km,sec)=>km>0&&sec>0?sec/km:null;               // secondes par kilomètre
export const vitesse=a=>a>0?3600/a:null;                               // km/h
export const txtAllure=a=>a==null?'':`${mmss(a)} /km`;
export const txtVitesse=v=>`${fr(Math.round(v*10)/10)} km/h`;
// Allure pendant la course, sans la marche si elle est connue
export const allureCourse=r=>r.lieu==='velo'?null:r.lieu==='tapis'?(r.vit>0?3600/r.vit:null):(r.allure>0?r.allure:allure(r.km,r.sec));
export const dureeTxt=s=>s%60?`${Math.floor(s/60)?Math.floor(s/60)+' min ':''}${s%60}${s<60?' s':''}`:`${s/60} min`;
// Une sortie notée : ok, refaire, dur, douleur, ou null si elle ne compte pas pour le plan
export function juge(r){if(r.lieu==='velo')return null;if(r.douleur>=4)return'douleur';if(r.effort==null)return null;if(r.effort>=8)return'dur';if(r.effort===7||r.douleur>=2||r.fini===false)return'refaire';return'ok'}
// Palier de la semaine w. Il ne change jamais en cours de semaine.
// Au-delà de la semaine en cours, c'est une prévision : on suppose que tout se passe bien.
export function palier(p,L,debut,w,courante){const max=p.course.paliers.length;let n=1,ok=0,vides=0,commence=false;
 for(let k=1;k<w;k++){const S=deLaSemaine(L,debut,k).filter(r=>r.lieu!=='velo'),J=S.map(juge),mal=J.includes('douleur')||J.filter(x=>x==='dur').length>1;
  if(mal){n=Math.max(1,n-1);ok=0;vides=0;commence=true;continue}
  if(legere(p,k)){if(S.length)vides=0;continue}
  if(k>=courante){n=Math.min(max,n+1);ok=0;continue}
  if(!S.length){if(commence&&++vides>=2)n=Math.max(1,n-1);continue}
  commence=true;vides=0;ok+=J.filter(x=>x==='ok').length;if(ok>=2){n=Math.min(max,n+1);ok=0}}
 return n}
// Les sorties prévues : la principale, puis la facile. Une seule, raccourcie, en semaine légère.
export function prevues(p,n,w){const c=p.course,[r,s,m]=c.paliers[n-1],continu=r===1;const X=(nom,r,s,m)=>{const suite=[{sec:c.marcheAvant,g:'marche',t:'Marche, échauffement'}];for(let i=0;i<r;i++){suite.push({sec:s,g:'cours',t:r>1?`Cours, ${i+1} sur ${r}`:'Cours, tranquille'});if(i<r-1)suite.push({sec:m,g:'marche',t:'Marche'})}suite.push({sec:c.marcheApres,g:'marche',t:'Marche, retour au calme'});return{...nom,r,s,m,suite,total:suite.reduce((a,x)=>a+x.sec,0),couru:r*s}};
 const[A,B]=c.jours;if(legere(p,w))return[continu?X(A,1,1200,0):X(A,Math.ceil(r*.6),s,m)];
 return[X(A,r,s,m),continu?X(B,1,n>12?1800:1500,0):X(B,r,s,m)]}
export const titre=x=>x.r>1?`${x.r} × ${dureeTxt(x.s)} de course`:`${dureeTxt(x.s)} de course`;
export const objectifMinutes=(p,n,w)=>Math.round(prevues(p,n,w).reduce((a,x)=>a+x.total,0)/60);
// La plus longue sortie des 30 jours avant celle-ci
export function plusLongue(L,r){const v=L.filter(x=>x.k!==r.k&&x.lieu!=='velo'&&x.km>0&&ecart(x.jour,r.jour)>=0&&ecart(x.jour,r.jour)<=30).map(x=>x.km);return v.length?Math.max(...v):null}
export function conseil(p,L,r){if(r.lieu==='velo')return{ton:'calme',txt:'Bien pour récupérer. Le plan de course reste au même palier.'};
 if(r.douleur>=4)return{ton:'baisse',txt:'Douleur : pas de course tant que marcher fait mal. Fais du vélo à la place. Si ça dure plus d\'une semaine, consulte.'};
 const m=plusLongue(L,r);if(m>=3&&r.km>1.1*m&&(!r.prevu||r.sec>1.1*r.prevu))return{ton:'baisse',txt:`Plus longue que prévu. Reste sous ${fr(Math.floor(m*11)/10)} km la prochaine fois, le temps que tes jambes s'habituent.`};
 if(r.effort==null)return{ton:'calme',txt:'Note ton effort : il décide de la suite du plan.'};
 if(r.effort>=8)return{ton:'baisse',txt:'Trop dur : cours 0,5 à 1 km/h moins vite la prochaine fois.'};
 if(r.douleur>=2)return{ton:'calme',txt:'Gêne légère : refais la même séance, plus lentement. Arrête si ça augmente.'};
 if(r.effort===7)return{ton:'calme',txt:'Un peu dur : refais cette séance, un peu moins vite.'};
 if(r.fini===false)return{ton:'calme',txt:'Séance incomplète : refais la même la prochaine fois.'};
 if(r.palier>=p.course.paliers.length&&r.effort<=4)return{ton:'hausse',txt:'Facile : tu peux ajouter 0,2 à 0,5 km/h la prochaine fois.'};
 return{ton:'hausse',txt:'Bien : continue le plan, à la même vitesse.'}}
// Vitesse proposée : la dernière sur tapis, corrigée si c'était trop dur
export function vitesseConseillee(p,L){const r=L.filter(x=>x.lieu==='tapis'&&x.vit>0).at(-1);if(!r)return p.course.vitesse;return r.effort>=7?Math.max(5,r.vit-.5):r.vit}
export function resume(r){const a=allure(r.km,r.sec);return[r.km>0?`${fr(r.km)} km en ${mmss(r.sec)}`:mmss(r.sec),a&&r.lieu!=='velo'?txtAllure(a):''].filter(Boolean).join(', ')}
// Contrôle d'une saisie avant de l'enregistrer : renvoie un message, ou null si tout va bien
export function verifie(r,jour,auj){if(!/^\d{4}-\d\d-\d\d$/.test(jour||''))return'Choisis une date.';if(jour>auj)return'Cette date est dans le futur.';if(!(r.sec>0))return'Note la durée de ta sortie.';if(r.sec>6*3600)return'Vérifie la durée : elle dépasse 6 heures.';if(r.km>100)return'Vérifie la distance.';if(r.lieu!=='velo'){const a=allure(r.km,r.sec);if(a!=null&&a<150)return'Vérifie la distance et la durée : l\'allure est trop rapide.';if(a!=null&&a>1800)return'Vérifie la distance et la durée : l\'allure est trop lente.';if(r.vit>25)return'Vérifie la vitesse.';if(r.allure&&(r.allure<150||r.allure>1200))return'Vérifie l\'allure en courant.'}return null}
