// Stockage local d'abord. Chaque élément : {v: valeur ou null, t: heure de saisie}. La saisie la plus récente gagne.
const cleStockage=c=>`duo:${c}`;
export function creeMagasin(stock,maintenant=Date.now){
 let compte=stock.getItem('duo:dernier')||'local',etat=charge(compte);const ecoute=new Set();
 function charge(c){try{const x=JSON.parse(stock.getItem(cleStockage(c)));if(x&&x.items)return{items:x.items,dirty:x.dirty||{},vu:x.vu||0}}catch{}return{items:{},dirty:{},vu:0}}
 let pleine=false;
 function ecrit(){try{stock.setItem(cleStockage(compte),JSON.stringify(etat));pleine=false}catch(e){pleine=true}}
 // Un autre onglet a pu écrire entre-temps : on repart toujours de ce qui est enregistré.
 const frais=()=>{if(!pleine)etat=charge(compte)};
 const signale=(k,src)=>ecoute.forEach(f=>f(k,src));
 return{
  get compte(){return compte},get enErreur(){return pleine},
  lit:k=>etat.items[k]?.v??null,
  prefixe(p){const o={};for(const k in etat.items)if(k.startsWith(p)&&etat.items[k].v!=null)o[k]=etat.items[k].v;return o},
  ecrit(k,v){frais();const a=etat.items[k];if(a&&JSON.stringify(a.v)===JSON.stringify(v))return;etat.items[k]={v,t:Math.max(maintenant(),(a?.t||0)+1)};etat.dirty[k]=1;ecrit();signale(k,'ici')},
  // Élément venu du serveur. Ne remplace jamais une saisie locale plus récente.
  recoit(k,v,t){frais();const a=etat.items[k];if(a&&a.t>t)return false;if(a&&a.t===t&&JSON.stringify(a.v)===JSON.stringify(v)){if(etat.dirty[k]){delete etat.dirty[k];ecrit()}return false}etat.items[k]={v,t};delete etat.dirty[k];ecrit();signale(k,'serveur');return true},
  aEnvoyer:()=>Object.keys(etat.dirty).map(k=>({k,...etat.items[k]})),
  confirme(k,t){frais();if(etat.items[k]?.t===t&&etat.dirty[k]){delete etat.dirty[k];ecrit()}},
  get vu(){return etat.vu},set vu(x){if(x>etat.vu){etat.vu=x;ecrit()}},
  // Passage à un compte : les saisies faites sans compte y sont ajoutées, une seule fois.
  ouvre(c){if(c===compte)return 0;let n=0;const avant=compte==='local'?etat:null;
   // Déconnexion : la copie locale part si tout est déjà en ligne, sinon elle attend la prochaine connexion.
   if(c==='local'&&!Object.keys(etat.dirty).length)stock.removeItem(cleStockage(compte));
   compte=c;try{stock.setItem('duo:dernier',c)}catch{}etat=charge(c);
   if(avant&&c!=='local'){for(const[k,x]of Object.entries(avant.items)){const a=etat.items[k];if(!a||a.t<x.t){etat.items[k]=x;etat.dirty[k]=1;n++}}ecrit();if(!pleine)stock.removeItem(cleStockage('local'))}signale(null,'compte');return n},
  relit(){etat=charge(compte);signale(null,'onglet')},
  exporte:()=>({app:'duo',format:1,items:Object.fromEntries(Object.entries(etat.items).filter(([,x])=>x.v!=null).map(([k,x])=>[k,x.v]))}),
  importe(o){if(o?.app!=='duo'||o.format!==1||typeof o.items!=='object')throw Error('format');let n=0;for(const[k,v]of Object.entries(o.items)){if(!/^(reglages|(s|c)\/\d+\/[\wÀ-ÿ ]+|p\/\d{4}-\d\d-\d\d|b\/\d+|m\/\d+|e\/\d+|r\/\d{4}-\d\d-\d\d(-\d+)?)$/.test(k)||v==null||typeof v!=='object'&&typeof v!=='number')continue;this.ecrit(k,v);n++}return n},
  vide(){for(const k in etat.items)if(etat.items[k].v!=null){etat.items[k]={v:null,t:Math.max(maintenant(),etat.items[k].t+1)};etat.dirty[k]=1}ecrit();signale(null,'ici')},
  ecoute(f){ecoute.add(f);return()=>ecoute.delete(f)},
  cleStockage:()=>cleStockage(compte)}}
