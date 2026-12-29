// Connexion Google et synchronisation Firestore. Chargé seulement si une configuration existe.
export async function creeSynchro(magasin,config,emulateur){
 const F=await import('../vendor/firebase.js');const app=F.initializeApp(config),auth=F.getAuth(app),db=F.initializeFirestore(app,{ignoreUndefinedProperties:true});
 if(emulateur){F.connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});F.connectFirestoreEmulator(db,'127.0.0.1',8080)}
 auth.languageCode='fr';const etat={utilisateur:null,statut:'deconnecte',partage:[]},ecoute=new Set(),dit=()=>ecoute.forEach(f=>f(etat));let arret=[],pret=false,encours=new Map(),minuterie;
 const id=k=>k.replaceAll('/','~'),ref=k=>F.doc(db,'users',etat.utilisateur.uid,'d',id(k));
 const maj=()=>{if(!etat.utilisateur||etat.statut==='averifier')return;const s=!navigator.onLine?'horsligne':magasin.aEnvoyer().length?'envoi':'ajour';if(s!==etat.statut&&etat.statut!=='refuse'){etat.statut=s;dit()}};
 async function envoie(){if(!etat.utilisateur||!pret)return;const uid=etat.utilisateur.uid;for(const{k,v,t}of magasin.aEnvoyer()){if(encours.get(k)===t)continue;encours.set(k,t);
   F.setDoc(ref(k),{k,v,t,s:F.serverTimestamp()}).then(()=>{if(etat.utilisateur?.uid===uid)magasin.confirme(k,t)},async e=>{
     // Refus : soit une version plus récente existe déjà sur le serveur, soit l'adresse n'est pas autorisée.
     if(e.code==='permission-denied'&&etat.utilisateur?.uid===uid)try{const q=await F.getDocs(F.query(F.collection(db,'users',uid,'d'),F.where('k','==',k)));q.forEach(d=>recu(d))}catch{refuse()}
   }).finally(()=>{if(encours.get(k)===t)encours.delete(k);maj()})}maj()}
 const refuse=()=>{etat.statut='refuse';dit()};
 const recu=d=>{const x=d.data();if(typeof x.k==='string'&&typeof x.t==='number')magasin.recoit(x.k,x.v??null,x.t);const s=x.s?.toMillis?.();if(s)magasin.vu=s};
 const demarre=u=>{etat.lu=false;arret.forEach(f=>f());arret=[];pret=false;encours=new Map();etat.partage=[];
  if(!u){etat.utilisateur=null;etat.statut='deconnecte';magasin.ouvre('local');dit();return}
  etat.utilisateur={uid:u.uid,nom:u.displayName||'',email:u.email||''};etat.statut=u.emailVerified?'envoi':'averifier';magasin.ouvre(u.uid);dit();
  // Adresse à confirmer : tout reste sur l'appareil en attendant.
  if(!u.emailVerified)return;
  // On ne relit que ce qui a changé depuis la dernière fois, avec une minute de marge.
  const q=F.query(F.collection(db,'users',u.uid,'d'),F.where('s','>',F.Timestamp.fromMillis(Math.max(0,magasin.vu-60000))));
  arret.push(F.onSnapshot(q,{includeMetadataChanges:true},s=>{s.docChanges().forEach(c=>{if(c.type!=='removed'&&!c.doc.metadata.hasPendingWrites)recu(c.doc)});if(!s.metadata.fromCache&&!pret){pret=true;etat.lu=true;envoie();dit()}maj()},refuse));
  arret.push(F.onSnapshot(F.collection(db,'partage'),s=>{etat.partage=s.docs.filter(d=>d.id!==u.uid).map(d=>d.data());dit()},()=>{}))};
 F.onAuthStateChanged(auth,demarre);
 async function verifie(){const u=auth.currentUser;if(!u||etat.statut!=='averifier')return true;await u.reload();if(!auth.currentUser?.emailVerified)return false;await auth.currentUser.getIdToken(true);demarre(auth.currentUser);return true}
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)verifie().catch(()=>{})});
 magasin.ecoute((k,src)=>{if(src!=='ici')return;clearTimeout(minuterie);minuterie=setTimeout(envoie,400);maj()});
 addEventListener('online',()=>{envoie();maj()});addEventListener('offline',maj);
 return{etat,ecoute:f=>{ecoute.add(f)},
  connecte:()=>F.signInWithPopup(auth,new F.GoogleAuthProvider()),
  verifie,
  async cree(m,p){const c=await F.createUserWithEmailAndPassword(auth,m,p);await F.sendEmailVerification(c.user)},
  entreMdp:(m,p)=>F.signInWithEmailAndPassword(auth,m,p),
  renvoie:()=>F.sendEmailVerification(auth.currentUser),
  oubli:m=>F.sendPasswordResetEmail(auth,m),
  connecteTest:(sub,email)=>F.signInWithCredential(auth,F.GoogleAuthProvider.credential(JSON.stringify({sub,email,email_verified:true}))),
  deconnecte:()=>F.signOut(auth),
  partage:x=>etat.utilisateur&&(x?F.setDoc(F.doc(db,'partage',etat.utilisateur.uid),x):F.deleteDoc(F.doc(db,'partage',etat.utilisateur.uid))).catch(()=>{})}}
