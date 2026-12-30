// Règles d'entraînement. Fonctions pures, testées contre les suivis vérifiés.
export const bloc=(p,w)=>Math.floor((w-1)/p.bloc);
export const legere=(p,w)=>p.legeres.includes(w);
export const nbSeries=(p,e,w)=>{const n=e.sets[bloc(p,w)];return legere(p,w)?Math.max(1,Math.floor((n+1)/2)):n};
export const plage=(p,e,w)=>e.reps[bloc(p,w)];
export const reserve=(p,e,w)=>p.rirSemaine?p.rirSemaine[w-1]:(legere(p,w)||(w<=2&&e.jambes))?[3,4]:e.rir;
export const txtPlage=r=>r[0]===r[1]?`${r[0]}`:`${r[0]}-${r[1]}`;
export const fr=n=>String(Math.round(n*100)/100).replace('.',',');
const prec=(p,w)=>legere(p,w-1)?w-2:w-1;
export const cle=(w,id)=>`s/${w}/${id}`;
const reps=l=>(l?.r||[]).filter(x=>x>0);
export const rempli=l=>l&&l.kg!=null&&reps(l).length>0;
// Dernière séance notée avant la semaine w (les semaines légères ne comptent pas)
export function derniere(p,logs,e,w){for(let k=w;k>1;){k=prec(p,k);const l=logs[cle(k,e.id)];if(rempli(l))return{...l,w:k}}return null}
export function charge(e,kg){if(kg===0)return e.pdc?'poids du corps':'sans charge';return(e.pdc?'+':'')+fr(kg)+' kg'}
export const resume=(e,l)=>`${charge(e,l.kg)} × ${reps(l).join('/')}${e.temps?' s':''}`;
export function conseil(p,e,w,l){
 if(!rempli(l))return null;const n=nbSeries(p,e,w),[lo,hi]=plage(p,e,w),rmin=reserve(p,e,w)[0],r=reps(l),faits=r.length;
 if(faits<n&&l.rir==null)return null;
 if(legere(p,w))return{ton:'calme',txt:'Semaine légère : ne force pas'};
 const lourd=e.temps?'Trop dur : mets les genoux au sol':'Trop lourd : baisse un peu',marge=e.temps?'Tiens moins longtemps, garde de la marge':'Même charge, plus de réserve';
 if(Math.min(...r)<lo)return{ton:'baisse',txt:lourd};
 if(faits<n)return l.rir!=null&&l.rir<rmin?{ton:'baisse',txt:lourd}:{ton:'calme',txt:'Même charge, finis tes séries'};
 if(l.rir!=null&&l.rir<rmin)return{ton:'calme',txt:marge};
 if(Math.min(...r)<hi)return{ton:'calme',txt:e.temps?'Continue, vise 5 s de plus':'Même charge, vise +1 rép.'};
 if(l.rir==null)return{ton:'calme',txt:'Note ta réserve (RIR)'};
 return{ton:'hausse',txt:e.temps?'Bravo : passe à une planche plus dure':e.id==='abd2'?'Plus dur : jambes tendues ou lest':`Augmente : +${e.inc}`}}
// Charge proposée pour la séance de la semaine w
export function propose(p,logs,e,w){const d=derniere(p,logs,e,w);if(!d)return null;const c=conseil(p,e,d.w,d);
 if(c?.ton==='hausse'&&!e.temps&&e.id!=='abd2'&&!legere(p,w))return d.kg+e.pas;if(c?.ton==='baisse'&&!e.temps)return Math.max(0,d.kg-e.pas);return d.kg}
export function echauffement(p,logs,s,w){const c=p.chauffe[s.id];if(c.fixe)return c.fixe+'.';const e=s.ex.find(x=>x.id===c.ex);let k=null;for(let x=w;x>1&&k==null;){x=prec(p,x);const l=logs[cle(x,e.id)];if(l&&l.kg>0)k=l.kg}k??=c.base;
 if(k==null)return c.avant+c.vague+c.apres+'.';return c.avant+c.series.map(([a,n])=>`${fr(Math.max(c.pas===1?1:0,Math.round(k*a/c.pas)*c.pas))}${c.unite||' kg'} × ${n}`).join(', ')+c.apres+'.'}
export function force(e,l,poids){if(!rempli(l)||(!e.pdc&&l.kg===0)||e.temps)return null;return Math.round(((e.pdc?poids:0)+l.kg)*(1+Math.max(...reps(l))/30)*10)/10}
// Le programme tel qu'il était la semaine w : une séance modifiée garde ses anciens exercices pour les semaines déjà faites.
export function auProgramme(p,w){p=p.base||p;if(!p.seances.some(s=>s.avant&&w<=s.avant.jusqua))return p;return{...p,base:p,seances:p.seances.map(s=>s.avant&&w<=s.avant.jusqua?{...s,ex:s.avant.ex}:s)}}
export const tous=p=>p.seances.flatMap(s=>s.ex);
export function volume(p,logs,w){p=auProgramme(p,w);const v=Object.fromEntries(p.muscles.map(m=>[m,{fait:0,prevu:0}]));for(const e of tous(p)){v[e.muscle].prevu+=nbSeries(p,e,w);v[e.muscle].fait+=reps(logs[cle(w,e.id)]).length}return v}
export const seancesFaites=(p,logs,w)=>auProgramme(p,w).seances.filter(s=>s.ex.some(e=>reps(logs[cle(w,e.id)]).length)).map(s=>s.id);
export function reperesEnBaisse(p,logs,w,poids){if(w===1||legere(p,w))return 0;const v=prec(p,w);return p.cles.filter(id=>{const e=tous(p).find(x=>x.id===id),a=force(e,logs[cle(w,id)],poids),b=force(e,logs[cle(v,id)],poids);return a!=null&&b!=null&&a<.98*b}).length}
// Dates : calcul en jours locaux, jamais en UTC
export const jour=(d,n=0)=>{const x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return`${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`};
export const ecart=(a,b)=>Math.round((new Date(b+'T12:00:00')-new Date(a+'T12:00:00'))/864e5);
export const semaine=(p,debut,auj)=>Math.min(p.semaines,Math.max(1,Math.floor(ecart(debut,auj)/7)+1));
export function moyenne(poids,debut,w){const v=[];for(let i=0;i<7;i++){const x=poids[jour(debut,(w-1)*7+i)];if(x>0)v.push(x)}return v.length?v.reduce((a,b)=>a+b)/v.length:null}
export function tendance(poids,debut,w){if(w<4)return null;const a=moyenne(poids,debut,w),b=moyenne(poids,debut,w-3);return a==null||b==null?null:(a-b)/3}
export function conseilPoids(p,t){if(t==null)return null;if(p.sens>0)return t>p.vise[1]+.05?'Trop rapide : mange un peu moins':t<p.vise[0]-.05?'Lent : mange un peu plus si tes charges stagnent':'Dans la zone, ne change rien';
 return t<-.8?'Trop rapide : mange un peu plus':t>-.1?'Stable : réduis un peu grignotage ou féculents':'Bon rythme, ne change rien'}
export function decision(p,logs,w,b,poids){const n=seancesFaites(p,logs,w).length;if(!n)return null;if(legere(p,w))return{ton:'calme',txt:'Semaine légère, puis on repart'};b=b||{};
 if(b.douleur>=4)return{ton:'baisse',txt:"Douleur : remplace l'exercice, consulte si ça dure"};
 if(reperesEnBaisse(p,logs,w,poids)>=3||(b.energie!=null&&b.energie<=2&&b.courbatures>=4))return{ton:'baisse',txt:'Avance la semaine légère'};
 if(n<(p.id==='force24'?3:2))return{ton:'calme',txt:'Reprends au même niveau'};
 if([b.energie,b.courbatures,b.douleur].some(x=>x==null))return{ton:'calme',txt:'Complète ton bilan'};
 const monte=p.id==='force24'?(legere(p,w+1)&&w<23):w===4;return{ton:'hausse',txt:monte?(p.id==='force24'?'OK : augmente le volume au prochain bloc':'OK : passe au bloc suivant'):'Continue le plan'}}
export function objectifPas(base,w){if(w===1)return null;if(!(base>0))return null;return Math.max(base,Math.min(8000,Math.round(base/500)*500+1000*Math.floor(w/2)))}
export function objectifCardio(p,w){return legere(p,w)?30:p.seances.reduce((a,s)=>a+s.cardio.blocs[bloc(p,w)][0],0)}
export function repos(s,e){const i=s.ex.indexOf(e),a=e.lab.endsWith('a'),b=e.lab.endsWith('b');if(a)return{sec:0,puis:s.ex[i+1].lab};if(b)return{sec:Math.max(e.rest,s.ex[i-1].rest),puis:null};return{sec:e.rest,puis:null}}
