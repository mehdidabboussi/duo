// Mannequin articulé et machines, dessinés par calcul. Scène de 640 x 480.
// Mannequin articulé + machines. Repère de scène : 640 × 480, sol à y = 440.
const C={bg:'#F2F6F7',sol:'#D5DFE3',metal:'#93A1AC',metalF:'#6F7E8A',pad:'#2B3A44',poids:'#46545F',tenu:'#1F6FE0',muscle:'#F2552C',peau:'#CDB3A0',peauF:'#A98F7D',haut:'#4B9A94',hautF:'#35706C',bas:'#4A5F72',basF:'#33434F',cheveux:'#3B2D2A',chaussure:'#F7F9FA',chaussureF:'#B9C4CB',encre:'#1E2A33',gris:'#5B6770',cable:'#28343D'};
let g;const L={th:100,ti:98,ua:68,fa:62,to:120};
const R=Math.PI/180,lerp=(a,b,p)=>a+(b-a)*p,mix=(a,b,p)=>[lerp(a[0],b[0],p),lerp(a[1],b[1],p)],cl=x=>Math.max(0,Math.min(1,x));
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],len=a=>Math.hypot(a[0],a[1]),nor=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l]},pol=(o,r,deg)=>[o[0]+r*Math.cos(deg*R),o[1]+r*Math.sin(deg*R)];
function ik(a,b,l1,l2,s){let d=sub(b,a),D=len(d);const m=l1+l2-.5;if(D>m){b=add(a,nor(d),m);d=sub(b,a);D=m}const x=(D*D+l1*l1-l2*l2)/(2*D),h=Math.sqrt(Math.max(0,l1*l1-x*x)),u=nor(d);return[[a[0]+u[0]*x-u[1]*h*s,a[1]+u[1]*x+u[0]*h*s],b]}
function line(pts,w,c,dash){g.beginPath();g.lineCap='round';g.lineJoin='round';g.lineWidth=w;g.strokeStyle=c;g.setLineDash(dash||[]);pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke();g.setLineDash([])}
function disc(p,r,c,st,sw=3){g.beginPath();g.arc(p[0],p[1],r,0,7);if(c){g.fillStyle=c;g.fill()}if(st){g.lineWidth=sw;g.strokeStyle=st;g.stroke()}}
function box(x,y,w,h,c,r=5){g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=c;g.fill()}
function txt(s,x,y,sz=18,c=C.gris,al='center',b=600){g.font=`${b} ${sz}px Archivo, Arial`;g.fillStyle=c;g.textAlign=al;g.fillText(s,x,y)}
// --- pièces de machine
const beam=(a,b,w=9,c=C.metal)=>line([a,b],w,c),padl=(a,b,w=17)=>line([a,b],w,C.pad),cable=(...p)=>line(p,3,C.cable);
function pile(x,y,p,h=170,w=56){box(x-w/2-6,y-h-22,w+12,h+30,'#DCE4E8',6);const n=8,e=15,up=Math.round(p*46);for(let i=0;i<n;i++){const haut=i>=n-4;box(x-w/2,y-8-e*(i+1)-(haut?up:0),w,e-3,haut?C.poids:'#A9B5BD',2)}line([[x,y-8-e*n-up],[x,y-h-20]],3,C.cable);return[x,y-h-20]}
const poulie=p=>{disc(p,11,'#fff',C.metalF,5);disc(p,3,C.metalF)};
const halt=(p)=>{disc(p,15,C.poids,C.encre,2);disc(p,6,C.tenu)};           // haltère vu par le bout
const haltF=(p)=>{line([add(p,[-13,0]),add(p,[13,0])],7,C.tenu);box(p[0]-26,p[1]-13,13,26,C.poids,3);box(p[0]+13,p[1]-13,13,26,C.poids,3)};
const poignee=(p,a=90,l=15)=>line([pol(p,l,a),pol(p,-l,a)],10,C.tenu);
// --- muscles : bande orange décalée du côté avant (+1) ou arrière (-1)
function bande(a,b,cote,off,w,k0,k1,al){const v=nor(sub(b,a)),f=[v[1]*cote*off,-v[0]*cote*off],p=add(add(a,sub(b,a),k0),f),q=add(add(a,sub(b,a),k1),f);g.globalAlpha=al;line([p,q],w,C.muscle);g.globalAlpha=1}
function jambe(hip,foot,ang,far,mus,al,kSign=-1){const[k,a]=ik(hip,foot,L.th,L.ti,kSign);const c=far?C.basF:C.bas;line([hip,k],31,c);line([k,a],23,c);
 const t=[Math.cos(ang*R),Math.sin(ang*R)],n=[-t[1],t[0]];line([add(add(a,t,-7),n,8),add(add(a,t,27),n,9)],14,far?C.chaussureF:C.chaussure);line([add(add(a,t,-9),n,16),add(add(a,t,31),n,16)],3,far?C.gris:C.encre);
 if(!far){if(mus.includes('quad'))bande(hip,k,1,7,13,.16,.82,al);if(mus.includes('isch'))bande(hip,k,-1,7,13,.2,.85,al);if(mus.includes('mol'))bande(k,a,-1,5,11,.08,.55,al)}return[k,a]}
function bras(sh,hand,far,mus,al,s=1){const[e,h]=ik(sh,hand,L.ua,L.fa,s);line([sh,add(sh,sub(e,sh),.45)],22,far?C.hautF:C.haut);line([add(sh,sub(e,sh),.4),e],18,far?C.peauF:C.peau);line([e,h],15,far?C.peauF:C.peau);disc(h,9,far?C.peauF:C.peau);
 if(!far){if(mus.includes('bic'))bande(sh,e,1,4,10,.3,.85,al);if(mus.includes('tri'))bande(sh,e,-1,4,10,.25,.88,al);if(mus.includes('epa')){g.globalAlpha=al;disc(sh,12,C.muscle);g.globalAlpha=1}}return[e,h]}
function corps(o,milieu){ // vue de côté, regard vers la droite
 const mus=o.mus||[],al=.55+.45*(o.act??1),fo=o.dec||[9,-3];
 jambe(add(o.hip,fo),o.pied2||add(o.pied,fo),o.ang2??o.ang??0,true,mus,al,o.genou);bras(add(o.sh,fo),o.main2||add(o.main,fo),true,mus,al,o.coude);
 const ct=o.rond?add(add(o.hip,sub(o.sh,o.hip),.55),(w=>[w[1],-w[0]])(nor(sub(o.sh,o.hip))),o.rond):null;const v=ct?nor(sub(o.sh,ct)):nor(sub(o.sh,o.hip)),f=[-v[1],v[0]],nk=(o.nuque||0)*R,hd=[v[0]*Math.cos(nk)-v[1]*Math.sin(nk),v[0]*Math.sin(nk)+v[1]*Math.cos(nk)],te=add(o.sh,hd,42),ff=[-hd[1],hd[0]];
 line([o.sh,add(o.sh,hd,24)],15,C.peau);
 if(!C.homme)line([add(te,ff,-20),add(add(te,ff,-33),hd,-20)],11,C.cheveux);disc(add(add(te,ff,-4),hd,C.homme?3:0),C.homme?21:23,C.cheveux);disc(add(te,ff,3),19,C.peau);g.beginPath();g.arc(te[0]-ff[0]*4+hd[0]*3,te[1]-ff[1]*4+hd[1]*3,21,Math.atan2(hd[1],hd[0])-1.7,Math.atan2(hd[1],hd[0])+.75);g.lineWidth=9;g.strokeStyle=C.cheveux;g.stroke();
 if(milieu)milieu();
 const Q=(a,b)=>{const P=[];for(let i=0;i<=16;i++){const t=lerp(a,b,i/16);P.push(add(mix(mix(o.hip,ct,t),mix(ct,o.sh,t),t),[0,0]))}return P};if(ct){line(Q(.05,.94),41,C.haut);line(Q(0,.05),37,C.bas);if(mus.includes('gai')){g.globalAlpha=al;line(Q(.2,.62).map((q,i,A)=>{const t=nor(sub(A[Math.min(i+1,16)],A[Math.max(i-1,0)]));return add(q,[-t[1],t[0]],12)}),13,C.muscle);g.globalAlpha=1}}else{line([add(o.hip,v,8),add(o.hip,v,42)],37,C.haut);line([add(o.hip,v,40),add(o.sh,v,-8)],43,C.haut);line([o.hip,add(o.hip,v,6)],37,C.bas)}
 if(mus.includes('dos'))bande(o.sh,o.hip,-1,13,14,.08,.6,al);if(mus.includes('pec'))bande(o.sh,o.hip,1,13,15,.1,.36,al);if(mus.includes('gai')&&!ct)bande(o.sh,o.hip,1,11,13,.45,.9,al);
 const J=jambe(o.hip,o.pied,o.ang??0,false,mus,al,o.genou);
 if(mus.includes('fes')){g.globalAlpha=al;const b=add(add(o.hip,f,-9),v,-4);disc(b,14,C.muscle);g.globalAlpha=1}
 const B=o.bras===false?null:bras(o.sh,o.main,false,mus,al,o.coude);return{J,B}}
function face(o){ // vue de face
 const m=o.mus||[],al=.55+.45*(o.act??1),x=o.cx,s=o.shY,h=o.hipY;
 for(const d of[-1,1]){const ec=o.ecart??46,hp=[x+d*17,h],k=o.assis?[x+d*ec,h+30]:[x+d*22,h+96],a=o.assis?[x+d*ec,424]:[x+d*24,h+190];line([hp,k],31,C.bas);line([k,a],23,C.bas);line([add(a,[0,6]),add(a,[d*5,12])],20,C.chaussure);line([[a[0]-12,a[1]+20],[a[0]+13+d*2,a[1]+20]],3,C.encre)}
 line([[x,s+14],[x,h-28]],62,C.haut);line([[x-38,s+6],[x+38,s+6]],24,C.haut);line([[x-14,h+2],[x+14,h+2]],34,C.bas);
 if(m.includes('gai')){g.globalAlpha=al;line([[x,s+68],[x,h-14]],30,C.muscle);g.globalAlpha=1}
 if(m.includes('fes')){g.globalAlpha=al;for(const d of[-1,1])disc([x+d*31,h-4],14,C.muscle);g.globalAlpha=1}
 line([[x,s-2],[x,s-20]],17,C.peau);disc([x,s-44],C.homme?23:25,C.cheveux);if(!o.dos){disc([x,s-40],20,C.peau);g.beginPath();g.arc(x,s-44,21,Math.PI*1.02,-.06);g.lineWidth=10;g.strokeStyle=C.cheveux;g.stroke()}if(m.includes('pec')){g.globalAlpha=al;line([[x-24,s+30],[x+24,s+30]],22,C.muscle);g.globalAlpha=1}
 for(const d of[-1,1]){const S=[x+d*46,s+6],M=d<0&&o.mainG?o.mainG:o.main,H=[x+d*M[0],M[1]],[e,q]=o.elb?[[x+d*o.elb[0],o.elb[1]],H]:ik(S,H,L.ua,L.fa,(o.coude??1)*d);line([S,add(S,sub(e,S),.45)],22,C.haut);line([add(S,sub(e,S),.4),e],18,C.peau);line([e,q],15,C.peau);disc(q,9*(o.gros||1),C.peau);if(m.includes('epa')&&!(o.unSeul&&d<0)){g.globalAlpha=al;disc(S,14,C.muscle);g.globalAlpha=1}if(o.tient&&!(o.unSeul&&d<0))o.tient(q,d,e)}}
const sol=()=>{box(0,447,640,33,C.sol,0)};
const surCercle=(o,r,a)=>[o[0]+r*Math.sin(a*R),o[1]+r*Math.cos(a*R)];
const dossier=(sh,hip,off=30,ext=10)=>{const v=nor(sub(sh,hip)),b=[v[1]*off,-v[0]*off];padl(add(add(hip,b),v,-4),add(add(sh,b),v,ext),19)};

const EX=[
{s:1,n:'1',nom:'Presse à cuisses',mus:'Avant des cuisses, fessiers',machine:'Siège incliné face à une grande plateforme sur rails.',desc:1,
 ph:['Jambes presque tendues','Descends en contrôle, inspire','Bas du dos collé au siège','Pousse avec tout le pied, souffle'],tr:p=>P1(p),
 f(p){const d=[.707,-.707],hip=[232,366],sh=[134,298],pi=P1(p),so=add(pi,d,18);beam([250,432],[520,162],8);beam([520,162],[520,440],9);beam([120,440],[250,440],9);beam([170,440],[160,350],9);dossier(sh,hip,31,14);padl([214,398],[266,398],17);
  const c=add(so,d,34),ra=add(add(so,d,24),[.707,.707],57);beam(add(so,d,24),ra,9,C.metalF);disc(ra,10,C.metalF);disc(ra,4,'#fff');beam(so,add(so,d,70),12,C.metalF);for(const k of[44,58])disc(add(so,d,k),30,C.poids,C.encre,2);line([add(so,[-.707,-.707],52),add(so,[.707,.707],34)],13,C.tenu);
  corps({hip,sh,pied:pi,ang:-135,main:[262,392],mus:['quad','fes'],act:p,nuque:12,dec:[7,-5]});poignee([262,392],0,10)}},
{s:1,n:'2',nom:'Hip thrust',mus:'Fessiers',machine:'Un dossier bas pour le haut du dos, un boudin ou une barre sur les hanches.',
 ph:['Haut du dos appuyé, menton rentré','Monte les hanches, souffle','Serre les fessiers 1 seconde','Redescends lentement, inspire'],tr:p=>add(HT(p),[4,-34]),
 f(p){const sh=[204,322],hip=HT(p);beam([140,440],[250,440],9);beam([176,440],[176,340],10);padl([178,352],[200,344],26);const b=add(hip,[4,-34]);disc(b,40,C.poids,C.encre,2);
  corps({hip,sh,pied:[404,424],main:add(hip,[-2,-40]),mus:['fes','isch'],act:p,nuque:lerp(38,22,p),dec:[8,-4]},()=>{});
  disc(b,17,C.tenu);disc(b,6,'#fff')}},
{s:1,n:'3a',nom:'Rowing assis à la machine',mus:'Dos, biceps',machine:'Un siège avec un appui pour la poitrine et deux poignées devant toi.',
 ph:['Poitrine contre l\'appui, bras allongés','Tire les coudes en arrière, souffle','Serre le haut du dos','Allonge les bras lentement, inspire'],tr:p=>RO(p),
 f(p){const hip=[238,336],sh=[246,217],h=RO(p),pv=[338,56];const st=pile(545,436,p);beam([440,440],[590,440],9);beam([440,440],[440,56],10);beam([440,56],pv,10);cable(st,[545,56],[440,56]);beam([238,440],[238,372],11);beam([200,440],[440,440],9);padl([206,366],[270,366],19);beam([440,262],[300,262],8);padl([296,226],[296,284],19);
  corps({hip,sh,pied:[352,418],ang:-12,main:h,mus:['dos','bic'],act:p});line([pv,h],8,C.metalF);disc(pv,8,C.metalF);poignee(h,90,14);beam([372,440],[392,414],9)}},
{s:1,n:'3b',nom:'Développé assis à la machine',mus:'Pectoraux, triceps',machine:'Un siège avec dossier et deux poignées à hauteur de poitrine.',
 ph:['Dos et épaules contre le dossier','Pousse devant toi, souffle','Bras presque tendus','Reviens en 2 à 3 secondes, inspire'],tr:p=>DV(p),
 f(p){const hip=[238,336],sh=[230,217],h=DV(p),pv=[316,52];const st=pile(92,436,p);beam([60,440],[380,440],9);beam([168,440],[168,52],10);beam([168,52],pv,10);cable(st,[92,52],[168,52]);beam([238,440],[238,372],11);padl([206,366],[270,366],19);dossier(sh,hip,33,6);
  corps({hip,sh,pied:[330,424],main:h,mus:['pec','tri'],act:p});line([pv,h],8,C.metalF);disc(pv,8,C.metalF);poignee(h,90,14)}},
{s:1,n:'4a',zoom:.93,nom:'Mollets debout',mus:'Mollets',machine:'Une marche pour l\'avant du pied et deux appuis sur les épaules.',
 ph:['Talons bas, étire 1 seconde','Monte sur l\'avant du pied, souffle','Le plus haut possible','Redescends lentement, inspire'],tr:p=>add(CA(p).a,[-34,0]),
 f(p){const{a,phi}=CA(p),hip=add(a,[0,-197.2]),sh=add(hip,[3,-119]);const st=pile(110,436,p*.7);beam([80,440],[420,440],9);beam([170,440],[170,60],10);cable(st,[110,60],[170,60]);box(304,424,110,16,C.metalF,4);line([[170,150],add(sh,[2,-24])],9,C.metalF);
  corps({hip,sh,pied:a,ang:phi,main:add(sh,[44,-12]),mus:['mol'],act:p,coude:1,dec:[7,-2]});padl(add(sh,[-14,-23]),add(sh,[20,-23]),17);line([add(sh,[20,-23]),add(sh,[46,-14])],7,C.tenu)}},
{s:1,n:'4b',nom:'Planche',mus:'Ventre, gainage',machine:'Pas de machine : un tapis au sol suffit.',tenir:1,
 ph:['Coudes sous les épaules','Corps droit, ventre serré','Respire normalement','Les fesses restent alignées'],
 f(p){const y=2*Math.sin(p*6.28);box(60,438,520,10,'#9CC5C0',4);const sh=[432,352+y],hip=[314,372+y];
  corps({hip,sh,pied:[117,405],ang:82,main:[494,424],mus:['gai'],act:.8,nuque:0,dec:[6,-5]});line([[104,366],[440,306]],4,C.tenu,[2,11]);txt('corps bien droit',262,318,18,C.tenu)}},
{s:2,n:'1',nom:'Soulevé de terre roumain',mus:'Arrière des cuisses, fessiers',machine:'Pas de machine : un haltère dans chaque main.',desc:1,
 ph:['Debout, genoux un peu fléchis','Recule les fesses, dos plat, inspire','Sens l\'étirement derrière les cuisses','Pousse les hanches devant, souffle'],tr:p=>RD(p).h,
 f(p){const o=RD(p);corps({hip:o.hip,sh:o.sh,pied:[300,424],main:o.h,mus:['isch','fes'],act:p,nuque:lerp(0,-14,p),dec:[8,-3]});halt(o.h)}},
{s:2,n:'2',nom:'Extension de hanche à la poulie',mus:'Fessiers',machine:'Une poulie réglée tout en bas, avec une sangle à la cheville.',
 ph:['Mains appuyées, buste penché','Pousse la jambe en arrière, souffle','Serre le fessier, dos immobile','Reviens lentement, inspire'],tr:p=>KI(p),
 f(p){const a=KI(p),hip=[290,230],sh=[330,117];const st=pile(560,436,p);beam([470,440],[600,440],9);beam([480,440],[480,60],11);cable(st,[560,60],[480,60],[480,412]);poulie([480,412]);beam([480,205],[448,205],8,C.tenu);
  corps({hip,sh,pied:a,ang:lerp(4,34,p),pied2:[300,424],ang2:0,main:[446,205],mus:['fes'],act:p,coude:1,dec:[7,-2]});cable([480,412],add(a,[3,-4]));line([add(a,[-9,-6]),add(a,[10,-3])],9,C.tenu)}},
{s:2,n:'3a',nom:'Développé épaules assis',mus:'Épaules, triceps',machine:'Un banc avec dossier et deux haltères. Vue de face.',
 ph:['Haltères à hauteur des oreilles','Pousse vers le haut, souffle','Bras presque tendus','Redescends en 2 à 3 secondes, inspire'],tr:p=>[320+lerp(94,62,p),lerp(158,68,p)],
 f(p){box(276,150,88,190,C.pad,14);beam([320,440],[320,350],12);beam([270,440],[370,440],9);box(262,336,116,24,C.pad,8);face({cx:320,shY:182,hipY:318,assis:1,main:[lerp(94,62,p),lerp(158,68,p)],mus:['epa'],act:p,tient:haltF})}},
{s:2,n:'3b',nom:'Tirage vertical',mus:'Dos, biceps',machine:'Une longue barre suspendue en hauteur et un boudin sur les cuisses.',
 ph:['Cuisses calées, bras allongés','Tire vers le haut de la poitrine, souffle','Épaules basses','Remonte lentement, inspire'],tr:p=>TI(p),
 f(p){const hip=[238,340],sh=[230,221],h=TI(p);const st=pile(500,436,p);beam([200,440],[540,440],9);beam([420,440],[420,30],11);beam([420,30],[270,30],10);cable(st,[500,30],[420,30]);beam([238,440],[238,376],11);padl([204,371],[272,371],19);beam([420,300],[318,300],8);cable([276,34],h);poulie([276,34]);
  corps({hip,sh,pied:[322,424],main:h,mus:['dos','bic'],act:p});disc([312,304],15,C.pad);line([add(h,[-12,3]),add(h,[14,-3])],11,C.tenu)}},
{s:2,n:'4a',nom:'Élévations latérales',mus:'Côté des épaules',machine:'Pas de machine : deux haltères légers. Vue de face.',
 ph:['Coudes un peu fléchis','Monte sur le côté, souffle','Stop à hauteur d\'épaule','Redescends lentement, inspire'],tr:p=>{const m=LA(p);return[320+m[0],m[1]]},
 f(p){const m=LA(p);face({cx:320,shY:112,hipY:236,main:m,mus:['epa'],act:p,coude:-1,tient:haltF})}},
{s:2,n:'4b',nom:'Pallof press à la poulie',mus:'Ventre, gainage',machine:'Une poulie à hauteur de poitrine. Place-toi de profil par rapport à elle.',
 ph:['Poignée contre la poitrine','Tends les bras devant toi, souffle','Ne laisse pas le buste tourner','Ramène les mains, inspire'],
 f(p){line([[322,20],[322,430]],2,'#C9D5DA');txt('Vue de face',165,30,19);txt('Vue du dessus',485,30,19);const c=[204,170];beam([34,440],[34,70],11);beam([14,440],[70,440],9);poulie([42,170]);
  face({cx:204,shY:122,hipY:246,main:[5,170],mus:['gai'],act:p,coude:-1,gros:1+.35*p});cable([52,170],[c[0]-8,170]);disc([204,170],lerp(9,13,p),C.tenu);
  const y=lerp(236,322,p),cx=508;box(338,y-26,24,52,C.metal,5);line([[362,y],[cx-8,y]],3,C.cable);line([[cx-46,205],[cx+46,205]],44,C.haut);for(const d of[-1,1]){const[e,h]=ik([cx+d*46,212],[cx+d*5,y],58,58,-d);line([[cx+d*46,212],e],18,C.peau);line([e,h],15,C.peau)}disc([cx,196],25,C.cheveux);disc([cx,203],14,C.peau);disc([cx,y],12,C.tenu);g.globalAlpha=.55+.45*p;line([[cx-20,224],[cx+20,224]],9,C.muscle);g.globalAlpha=1;txt('Les bras partent',cx,388,18);txt('tout droit devant',cx,411,18)}},
{s:3,n:'1',zoom:.88,nom:'Montée sur banc (step-up)',mus:'Avant des cuisses, fessiers',machine:'Un step ou une marche stable de 20 à 30 cm.',
 ph:['Pied entier sur le step','Pousse avec la jambe du haut, souffle','Tiens-toi droite en haut','Redescends en contrôle, inspire'],tr:p=>add(ST(p).hip,[-46,0]),
 f(p){const o=ST(p);box(334,382,124,58,C.metalF,6);box(326,374,140,14,C.tenu,5);corps({hip:o.hip,sh:o.sh,pied:[386,358],pied2:o.f2,ang2:o.a2,main:add(o.sh,[6,124]),main2:add(o.sh,[16,121]),mus:['quad','fes'],act:p,dec:[-4,-2]})}},
{s:3,n:'2',nom:'Leg curl assis',mus:'Arrière des cuisses',machine:'Un siège avec un boudin sous les chevilles et un appui sur les cuisses.',
 ph:['Jambes allongées, genoux alignés','Ramène les talons, souffle','Serre 1 seconde','Remonte en 2 à 3 secondes, inspire'],tr:p=>add(LC(p),[0,20]),
 f(p){const hip=[222,300],sh=[196,183],k=[322,297],a=LC(p);const st=pile(92,436,p);beam([60,440],[380,440],9);beam([240,440],[240,340],12);padl([190,334],[296,334],20);cable(st,[92,240],[136,240],[136,436]);dossier(sh,hip,33,8);const v=nor(sub(a,k)),n=[-v[1],v[0]];beam([322,440],[330,318],9);
  corps({hip,sh,pied:a,ang:lerp(-70,28,p),main:[262,312],mus:['isch'],act:p,dec:[7,-4]});line([k,add(a,n,18)],7,C.metalF);disc(k,11,C.metalF);disc(k,4,'#fff');disc(add(add(a,v,-8),n,24),14,C.tenu);beam([300,240],[300,262],7,C.metalF);disc([294,270],14,C.pad)}},
{s:3,n:'3a',nom:'Développé incliné',mus:'Haut des pectoraux, épaules',machine:'Un banc incliné à environ 30° et deux haltères.',
 ph:['Haltères sur les côtés de la poitrine','Pousse vers le haut, souffle','Bras presque tendus','Redescends lentement, inspire'],tr:p=>IN(p),
 f(p){const hip=[268,352],sh=[165,291],h=IN(p);beam([150,440],[320,440],9);beam([170,440],[180,345],10);beam([285,440],[285,392],10);dossier(sh,hip,32,42);padl([254,386],[306,386],18);corps({hip,sh,pied:[372,424],main:h,mus:['pec','epa'],act:p,dec:[8,-4],coude:1});halt(h)}},
{s:3,n:'3b',nom:'Rowing à la poulie basse',mus:'Dos, biceps',machine:'Un banc bas face à une poulie, avec deux appuis pour les pieds.',
 ph:['Dos droit, bras allongés','Tire vers le nombril, souffle','Serre le haut du dos','Reviens sans arrondir le dos, inspire'],tr:p=>RB(p),
 f(p){const hip=[196,342],sh=[lerp(206,194,p),223],h=RB(p);const st=pile(560,436,p);beam([120,440],[600,440],9);beam([470,440],[470,60],11);cable(st,[560,60],[470,60],[470,290]);beam([196,440],[196,376],11);padl([140,373],[262,373],19);cable([462,290],h);poulie([470,290]);line([[402,330],[416,414]],11,C.metalF);
  corps({hip,sh,pied:[378,372],ang:-78,main:h,mus:['dos','bic'],act:p,dec:[8,-4]});poignee(h,90,13)}},
{s:3,n:'4a',nom:'Curl biceps',mus:'Biceps',machine:'Pas de machine : deux haltères.',
 ph:['Coudes le long du corps','Monte sans balancer, souffle','Serre le biceps','Descends bras tendus, inspire'],tr:p=>CU(p),
 f(p){const h=CU(p);corps({hip:[300,227],sh:[300,107],pied:[300,424],main:h,mus:['bic'],act:p,dec:[8,-3]});halt(h)}},
{s:3,n:'4b',nom:'Triceps à la corde',mus:'Arrière des bras',machine:'Une poulie réglée en haut avec une corde.',
 ph:['Coudes collés au corps','Tends les bras vers le bas, souffle','Bras tendus, dos droit','Remonte à hauteur de poitrine, inspire'],tr:p=>TR(p),
 f(p){const h=TR(p),hip=[272,227],sh=[284,108];const st=pile(540,436,p);beam([430,440],[580,440],9);beam([450,440],[450,34],11);beam([450,34],[388,34],9);cable(st,[540,34],[450,34]);cable([388,44],add(h,[4,-26]));poulie([388,40]);corps({hip,sh,pied:[272,424],main:h,mus:['tri'],act:p,dec:[7,-3]});line([add(h,[4,-28]),add(h,[-3,10])],9,C.tenu)}},
];
const P1=p=>add([232,366],[.707,-.707],lerp(188,112,p)),HT=p=>pol([204,322],120,lerp(41,2,p)),RO=p=>surCercle([338,56],178,lerp(13,-17,p)),DV=p=>surCercle([316,52],178,lerp(-14,12,p));
const CA=p=>{const phi=lerp(-20,42,p);return{phi,a:add(pol([328,412],-26,phi),[0,-6])}};
const RD=p=>{const hip=mix([301,228.5],[242,262],p),sh=add(hip,[120*Math.sin(lerp(2,74,p)*R),-120*Math.cos(lerp(2,74,p)*R)]);return{hip,sh,h:mix([326,234],[331,352],p)}};
const KI=p=>pol([290,230],191,lerp(80,124,p)),TI=p=>mix([276,104],[284,212],p),LA=p=>{const a=lerp(9,86,p);return[46+127*Math.sin(a*R),118+127*Math.cos(a*R)]};
const ST=p=>{const hip=mix([296,234],[376,164],p),l=lerp(17,2,p)*R,q=cl((p-.2)/.8);return{hip,sh:add(hip,[120*Math.sin(l),-120*Math.cos(l)]),f2:[lerp(288,358,q),lerp(424,358,q)-20*Math.sin(Math.PI*q)],a2:lerp(0,0,q)+28*Math.sin(Math.PI*Math.min(1,q*1.2))}};
const LC=p=>pol([322,297],98,lerp(9,104,p)),IN=p=>mix([196,262],[172,166],p),RB=p=>mix([330,264],[236,296],p);
const CU=p=>pol([299,175],62,lerp(82,-52,p)),TR=p=>pol([284,176],62,lerp(-28,80,p));

const EASE=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2;
function temps(e,t){ // t en secondes dans une boucle de 6 s → [position, phase]
 if(e.tenir)return[t/6,Math.min(3,Math.floor(t/1.5))];
 const A=e.desc?2.3:1.4,B=e.desc?1.4:2.3,h0=1.2,h1=1.1;if(t<h0)return[0,0];t-=h0;if(t<A)return[EASE(t/A),1];t-=A;if(t<h1)return[1,2];t-=h1;return[1-EASE(Math.min(1,t/B)),3]}

const FEMME=EX.slice(),CF={...C};
Object.assign(C,{homme:1,haut:'#6E8F7A',hautF:'#4F6C5A',bas:'#46515C',basF:'#2F3840',cheveux:'#2A2220'});
const O=FEMME,D=(nom)=>{const e=O.find(x=>x.nom===nom);if(!e)throw Error(nom);return e};
const barre=(p,r=32)=>disc(p,r,C.poids,C.encre,2),prise=p=>{disc(p,12,C.tenu);disc(p,4,'#fff')};
const deux=()=>{line([[322,20],[322,430]],2,'#C9D5DA')};
// vue du dessus : a = angle du bras (0 = sur le côté, 90 = droit devant)
function dessus(cx,cy,a,mus,al,r=105){line([[cx-46,cy],[cx+46,cy]],44,C.haut);const H=[];for(const d of[-1,1]){const S=[cx+d*46,cy+4],h=[S[0]+d*r*Math.cos(a*R),S[1]+r*Math.sin(a*R)],[e,q]=ik(S,h,56,56,-d);line([S,e],18,C.peau);line([e,q],15,C.peau);g.globalAlpha=al;if(mus==='arr')line([[cx+d*50,cy-10],[cx+d*34,cy-14]],15,C.muscle);g.globalAlpha=1;H.push(q)}if(mus==='pec'){g.globalAlpha=al;line([[cx-32,cy+20],[cx+32,cy+20]],12,C.muscle);g.globalAlpha=1}disc([cx,cy-4],23,C.cheveux);disc([cx,cy+4],13,C.peau);return H}
const HC=p=>mix([228,258],[212,184],p),TS=p=>[lerp(312,296,p),lerp(118,18,p)],RW=p=>mix([374,342],[322,268],p),TO=p=>mix([322,86],[412,8],p),LX=p=>pol([322,297],98,lerp(98,6,p));
const CP=p=>{const t=lerp(8,50,p)*R,sh=add([262,330],[Math.sin(t),-Math.cos(t)],lerp(119,100,p)),k=lerp(3,40,p),c=add(add([262,330],sub(sh,[262,330]),.55),(w=>[w[1],-w[0]])(nor(sub(sh,[262,330]))),k),u=nor(sub(sh,c)),f=[-u[1],u[0]];return{sh,k,h:add(add(sh,u,30),f,34)}},EP=p=>[298,lerp(190,102,p)],CI=p=>pol([216,315],62,lerp(88,-50,p));
const BU=p=>{const hip=mix([286,236],[268,316],p),t=lerp(6,16,p)*R,sh=add(hip,[120*Math.sin(t),-120*Math.cos(t)]);return{hip,sh,h:add(sh,[4,125])}},RG=p=>add(mix([314,228],[326,224],p),mix([-6,190],[74,96],p));
const MP=p=>{const d=[.707,-.707],hip=[232,366],a=add(hip,d,195.8),ang=lerp(-150,-100,p),t=pol([0,0],1,ang),n=[-t[1],t[0]],ball=add(add(a,t,24),n,16);return{a,ang,ball}};
const J=[['Lundi','Haut A'],['Mercredi','Bas A'],['Vendredi','Haut B'],['Samedi','Bas B']];
const N=[
[0,'1',{nom:'Développé couché haltères',mus:'Pectoraux, triceps',machine:'Un banc plat et deux haltères.',ph:['Omoplates serrées, pieds au sol','Pousse vers le haut, souffle','Bras presque tendus','Descends en 2 à 3 secondes, inspire'],tr:HC,
 f(p){const h=HC(p);beam([170,440],[170,350],11);beam([345,440],[345,350],11);beam([145,440],[195,440],9);beam([320,440],[370,440],9);padl([138,343],[372,343],20);corps({hip:[332,312],sh:[212,312],pied:[418,424],main:h,mus:['pec','tri'],act:p,dec:[7,-4]});halt(h)}}],
[0,'2',{nom:'Tractions',zoom:.86,mus:'Dos, biceps',machine:'Une barre fixe. Prise un peu plus large que les épaules.',ph:['Bras tendus, épaules basses','Tire les coudes vers les côtes, souffle','Menton au-dessus de la barre','Redescends jusqu\'aux bras tendus, inspire'],tr:p=>add(TS(p),[-52,0]),
 f(p){const sh=TS(p),hip=add(sh,[-4,120]);beam([460,440],[460,-14],12);beam([400,440],[520,440],10);beam([460,-14],[318,-14],10);corps({hip,sh,pied:add(hip,[-74,128]),ang:62,main:[318,-6],mus:['dos','bic'],act:p,dec:[7,-2],nuque:-4});prise([318,-10])}}],
[0,'3a',{nom:'Pec deck',mus:'Pectoraux',machine:'Un siège avec dossier et deux poignées qui se referment devant toi.',ph:['Poignées à hauteur de poitrine, bras ouverts','Referme les bras, souffle','Serre les pectoraux','Ouvre lentement, inspire'],
 f(p){deux();txt('Vue de face',165,30,19);txt('Vue du dessus',485,30,19);const hx=lerp(126,16,p),hy=lerp(182,188,p);box(118,150,84,160,C.pad,12);beam([160,440],[160,340],12);beam([110,440],[210,440],9);box(104,326,112,22,C.pad,8);beam([90,72],[230,72],10);
  face({cx:160,shY:160,hipY:310,assis:1,main:[hx,hy],elb:[lerp(92,66,p),lerp(192,206,p)],mus:['pec'],act:p,tient:q=>{poignee(q,90,15)}});for(const d of[-1,1])line([[160+d*40,72],[160+d*hx,100],[160+d*hx,hy-18]],7,C.metalF);
  const H=dessus(480,190,lerp(-4,112,p),'pec',.55+.45*p);box(444,146,72,12,C.pad,5);H.forEach(q=>disc(q,11,C.tenu));txt('Les coudes restent',485,378,18);txt('légèrement pliés',485,401,18)}}],
[0,'3b',{nom:'Pec deck inversé',mus:'Arrière des épaules',machine:'La même machine que le pec deck, mais assis face au dossier.',ph:['Poitrine contre le dossier','Ouvre les bras, souffle','Bras à hauteur d\'épaule','Reviens lentement, inspire'],
 f(p){deux();txt('Vue de dos',165,30,19);txt('Vue du dessus',485,30,19);const hx=lerp(16,128,p),hy=lerp(176,170,p);beam([160,440],[160,340],12);beam([110,440],[210,440],9);box(104,326,112,22,C.pad,8);beam([90,72],[230,72],10);for(const d of[-1,1])line([[160+d*40,72],[160+d*hx,96],[160+d*hx,hy-18]],7,C.metalF);
  face({cx:160,shY:160,hipY:310,assis:1,dos:1,main:[hx,hy],elb:[lerp(64,94,p),lerp(186,176,p)],mus:['epa'],act:p,tient:q=>poignee(q,90,15)});
  const H=dessus(480,180,lerp(108,-4,p),'arr',.55+.45*p);box(444,214,72,12,C.pad,5);H.forEach(q=>disc(q,11,C.tenu));txt('Ouvre sur les côtés,',485,378,18);txt('sans serrer le dos',485,401,18)}}],
[0,'4',{nom:'Rowing haltère un bras',mus:'Dos, biceps',machine:'Un banc plat et un haltère.',ph:['Main et genou sur le banc, dos plat','Tire le coude vers la hanche, souffle','Serre le dos','Laisse l\'épaule descendre, inspire'],tr:RW,
 f(p){const h=RW(p);beam([205,440],[205,358],11);beam([405,440],[405,358],11);beam([180,440],[230,440],9);beam([380,440],[430,440],9);padl([176,350],[434,350],19);corps({hip:[255,232],sh:[374,216],pied:[244,424],pied2:[200,330],ang2:172,main:h,main2:[396,334],mus:['dos','bic'],act:p,nuque:-10,dec:[7,-3]});halt(h)}}],
[0,'5a',{nom:'Élévations latérales à la poulie',mus:'Côté des épaules',machine:'Une poulie réglée tout en bas et une poignée. Un bras à la fois.',ph:['Bras le long du corps, coude souple','Monte sur le côté, souffle','Stop à hauteur d\'épaule','Redescends en 2 à 3 secondes, inspire'],tr:p=>{const m=LA(p);return[350+m[0],m[1]]},
 f(p){const m=LA(p);const st=pile(60,436,p);beam([30,440],[180,440],9);beam([130,440],[130,60],11);cable(st,[60,60],[130,60],[130,408]);poulie([130,408]);cable([140,408],[350+m[0],m[1]]);face({cx:350,shY:112,hipY:236,main:m,mainG:[70,228],unSeul:1,mus:['epa'],act:p,coude:-1,tient:q=>disc(q,12,C.tenu)})}}],
[0,'5b',{nom:'Triceps corde au-dessus de la tête',zoom:.84,mus:'Triceps',machine:'Une poulie derrière toi, avec une corde. Dos à la machine.',ph:['Mains derrière la tête, coudes devant','Tends les bras, souffle','Coudes immobiles','Reviens derrière la tête, inspire'],tr:TO,
 f(p){const h=TO(p);const st=pile(60,436,p);beam([30,440],[200,440],9);beam([140,440],[140,40],11);cable(st,[60,40],[140,40],[140,150]);cable([150,150],h);poulie([140,150]);corps({hip:[330,232],sh:[347,113],pied:[376,424],pied2:[286,424],main:h,mus:['tri'],act:p,dec:[7,-3],nuque:6});line([add(h,[-15,8]),add(h,[8,-4])],10,C.tenu)}}],
[1,'1',{...D('Presse à cuisses')}],[1,'2',{...D('Leg curl assis')}],
[1,'3',{nom:'Leg extension',mus:'Avant des cuisses',machine:'Un siège avec un boudin devant les chevilles.',ph:['Genoux alignés avec l\'axe de la machine','Tends les jambes, souffle','Tiens 1 seconde en haut','Redescends lentement, inspire'],tr:p=>add(LX(p),[22,-10]),
 f(p){const hip=[222,300],sh=[196,183],k=[322,297],a=LX(p);const st=pile(92,436,p);beam([60,440],[380,440],9);beam([240,440],[240,340],12);padl([190,334],[296,334],20);cable(st,[92,240],[136,240],[136,436]);dossier(sh,hip,33,8);const v=nor(sub(a,k)),n=[-v[1],v[0]];beam([300,440],[326,318],9);
  corps({hip,sh,pied:a,ang:lerp(6,-62,p),main:[258,322],mus:['quad'],act:p,dec:[7,-4]});line([k,add(a,n,-16)],7,C.metalF);disc(k,11,C.metalF);disc(k,4,'#fff');disc(add(add(a,v,-14),n,-24),14,C.tenu)}}],
[1,'4a',{...D('Mollets debout')}],
[1,'4b',{nom:'Crunch à la poulie',mus:'Abdos',machine:'Une poulie en haut avec une corde. À genoux face à elle.',ph:['À genoux, corde près des tempes','Enroule le dos, souffle','Côtes vers le bassin','Remonte lentement, inspire'],tr:p=>CP(p).h,
 f(p){const o=CP(p);const st=pile(570,436,p);beam([470,440],[610,440],9);beam([490,440],[490,40],11);beam([490,40],[412,40],9);cable(st,[570,40],[490,40]);box(140,432,220,9,'#9CC5C0',4);cable([412,50],o.h);poulie([412,46]);corps({hip:[262,330],sh:o.sh,pied:[182,424],ang:168,main:o.h,mus:['gai'],act:p,rond:o.k,nuque:lerp(4,16,p),dec:[7,-3]});line([add(o.h,[-4,-14]),add(o.h,[3,13])],10,C.tenu)}}],
[1,'5a',{...D('Développé assis à la machine'),nom:'Développé machine convergente'}],[1,'5b',{...D('Élévations latérales'),nom:'Élévations latérales haltères'}],
[2,'1',{nom:'Développé épaules barre guidée',mus:'Avant des épaules, triceps',machine:'Une barre sur rails et un banc réglé presque droit (75 à 80°).',ph:['Barre au niveau du menton','Pousse vers le haut, souffle','Bras presque tendus','Descends devant le visage, inspire'],tr:p=>add(EP(p),[34,0]),
 f(p){const hip=[270,338],sh=[252,220],h=EP(p);beam([298,440],[298,36],8,'#C3CDD4');beam([258,440],[340,440],9);beam([298,36],[430,36],9);beam([430,36],[430,440],9);beam([270,440],[270,374],11);padl([238,368],[302,368],19);dossier(sh,hip,33,8);barre(h,27);corps({hip,sh,pied:[362,424],main:h,mus:['epa','tri'],act:p,dec:[7,-4]});prise(h)}}],
[2,'2',{...D('Développé incliné'),nom:'Développé incliné haltères'}],[2,'3',{...D('Rowing assis à la machine'),nom:'Rowing machine, poitrine appuyée'}],[2,'4',{...D('Tirage vertical'),nom:'Tirage vertical prise neutre',machine:'Une poulie haute avec une poignée où les paumes se font face, et un boudin sur les cuisses.'}],
[2,'5a',{nom:'Machine à élévations latérales',mus:'Côté des épaules',machine:'Un siège avec deux boudins contre l\'extérieur des bras. Vue de face.',ph:['Boudins contre les coudes','Pousse avec les coudes, souffle','Stop à hauteur d\'épaule','Retiens la descente, inspire'],tr:p=>{const a=lerp(12,88,p);return[366+96*Math.sin(a*R),188+96*Math.cos(a*R)]},
 f(p){const a=lerp(12,88,p),E=[46+66*Math.sin(a*R),188+66*Math.cos(a*R)],H=[E[0]+lerp(4,26,p),E[1]+lerp(34,20,p)];box(276,150,88,190,C.pad,14);beam([320,440],[320,350],12);beam([260,440],[380,440],9);beam([320,150],[320,60],12);beam([250,120],[390,120],10);box(262,336,116,24,C.pad,8);
  face({cx:320,shY:182,hipY:318,assis:1,main:H,elb:E,mus:['epa'],act:p});for(const d of[-1,1]){const q=[320+d*(E[0]+15*Math.cos(a*R)),E[1]-15*Math.sin(a*R)];line([[320+d*70,120],[320+d*(E[0]+24*Math.cos(a*R)),E[1]-24*Math.sin(a*R)]],7,C.metalF);disc(q,15,C.tenu)}}}],
[2,'5b',{nom:'Oiseau à la poulie',mus:'Arrière des épaules',machine:'Deux poulies à hauteur d\'épaule. Chaque main prend le câble opposé.',ph:['Mains croisées devant toi','Ouvre les bras en arc, souffle','Bras à hauteur d\'épaule','Reviens lentement, inspire'],
 f(p){deux();txt('Vue de face',165,30,19);txt('Vue du dessus',485,30,19);for(const x of[14,306]){beam([x,440],[x,70],9);poulie([x,142])}const hx=lerp(-14,122,p),hy=lerp(158,140,p);
  face({cx:160,shY:122,hipY:246,main:[hx,hy],elb:[lerp(50,88,p),lerp(166,146,p)],mus:['epa'],act:p});cable([24,142],[160+hx,hy]);cable([296,142],[160-hx,hy]);for(const d of[-1,1])disc([160+d*hx,hy],11,C.tenu);
  const H=dessus(480,180,lerp(122,0,p),'arr',.55+.45*p);const[a,b]=H;box(336,222,16,30,C.metal,4);box(618,222,16,30,C.metal,4);cable([352,237],b);cable([618,237],a);H.forEach(q=>disc(q,11,C.tenu));txt('Coudes presque',485,378,18);txt('tendus',485,401,18)}}],
[2,'6',{nom:'Curl sur banc incliné',mus:'Biceps',machine:'Un banc incliné à 45-60° et deux haltères.',ph:['Bras qui pendent derrière le buste','Monte sans avancer les coudes, souffle','Serre le biceps','Descends bras tendus, inspire'],tr:CI,
 f(p){const hip=[285,345],sh=[216,247],h=CI(p);beam([200,440],[340,440],9);beam([215,440],[200,330],10);beam([300,440],[300,384],10);dossier(sh,hip,32,40);padl([270,379],[326,379],18);corps({hip,sh,pied:[388,424],main:h,mus:['bic'],act:p,dec:[8,-4]});halt(h)}}],
[3,'1',{...D('Soulevé de terre roumain'),machine:'Une barre chargée, tenue contre les cuisses.',f(p){const o=RD(p);barre(o.h,32);corps({hip:o.hip,sh:o.sh,pied:[300,424],main:o.h,mus:['isch','fes'],act:p,nuque:lerp(0,-14,p),dec:[8,-3]});prise(o.h)}}],
[3,'2',{nom:'Squat bulgare',desc:1,mus:'Avant des cuisses, fessiers',machine:'Un banc derrière toi et deux haltères.',ph:['Pied arrière sur le banc','Descends droit, inspire','Cuisse presque parallèle au sol','Pousse avec le pied avant, souffle'],tr:p=>add(BU(p).hip,[-60,0]),
 f(p){const o=BU(p);beam([130,440],[130,364],10);beam([205,440],[205,364],10);padl([112,358],[222,358],19);corps({hip:o.hip,sh:o.sh,pied:[346,424],pied2:[186,334],ang2:158,main:o.h,main2:add(o.h,[12,-3]),mus:['quad','fes'],act:p,dec:[-3,-2]});halt(o.h)}}],
[3,'3',{...D('Hip thrust')}],
[3,'4a',{nom:'Mollets à la presse',mus:'Mollets',machine:'La presse à cuisses, avec l\'avant du pied en bas du plateau.',ph:['Orteils vers toi, étire 1 à 2 secondes','Pousse avec l\'avant du pied, souffle','Le plus loin possible','Reviens lentement, inspire'],
 f(p){const d=[.707,-.707],w=[.707,.707],hip=[232,366],sh=[134,298],o=MP(p),b=o.ball;beam([250,432],[520,162],8);beam([520,162],[520,440],9);beam([120,440],[250,440],9);beam([170,440],[160,350],9);dossier(sh,hip,31,14);padl([214,398],[266,398],17);const m=add(b,w,-34),t=(250-m[0])*w[0]+(432-m[1])*w[1],ra=add(add(m,d,20),w,t);beam(add(m,d,20),ra,9,C.metalF);disc(ra,10,C.metalF);disc(ra,4,'#fff');beam(m,add(m,d,56),12,C.metalF);for(const k of[36,50])disc(add(m,d,k),28,C.poids,C.encre,2);line([add(b,w,-78),add(b,w,4)],13,C.tenu);
  corps({hip,sh,pied:o.a,ang:o.ang,main:[262,392],mus:['mol'],act:p,nuque:12,dec:[7,-5]});poignee([262,392],0,10)}}],
[3,'4b',{nom:'Élévations latérales assis',mus:'Côté des épaules',machine:'Un banc et deux haltères légers. Vue de face.',ph:['Assis, dos droit','Monte sur le côté, souffle','Stop à hauteur d\'épaule','Redescends en 2 à 3 secondes, inspire'],tr:p=>{const m=LA(p);return[320+m[0],m[1]+70]},
 f(p){const m=LA(p);beam([320,440],[320,350],12);beam([270,440],[370,440],9);box(258,336,124,24,C.pad,8);face({cx:320,shY:182,hipY:318,assis:1,main:[m[0],m[1]+70],mus:['epa'],act:p,coude:-1,tient:haltF})}}],
[3,'5a',{nom:'Curl à la poulie',mus:'Biceps',machine:'Une poulie réglée tout en bas avec une barre.',ph:['Coudes fixes le long du corps','Monte sans reculer le buste, souffle','Serre le biceps','Descends bras tendus, inspire'],tr:CU,
 f(p){const h=CU(p);const st=pile(570,436,p);beam([450,440],[610,440],9);beam([480,440],[480,60],11);cable(st,[570,60],[480,60],[480,408]);poulie([480,408]);cable([470,406],h);corps({hip:[300,227],sh:[300,107],pied:[300,424],main:h,mus:['bic'],act:p,dec:[8,-3]});prise(h)}}],
[3,'5b',{...D('Triceps à la corde')}],
[3,'6',{nom:'Relevé de genoux suspendu',zoom:.86,mus:'Abdos',machine:'Une barre fixe ou une chaise romaine.',ph:['Suspendu, corps immobile','Monte les genoux, souffle','Enroule le bassin','Redescends lentement, inspire'],tr:p=>add(RG(p),[18,0]),
 f(p){const hip=mix([314,228],[326,224],p);beam([460,440],[460,-24],12);beam([400,440],[520,440],10);beam([460,-24],[318,-24],10);corps({hip,sh:[312,108],pied:RG(p),ang:lerp(38,22,p),main:[318,-16],mus:['gai'],act:p,rond:lerp(2,15,p),dec:[7,-2]});prise([318,-20])}}],
];

const HOMME=N.map(([,,e])=>e),CH={...C};
const FID=['pre','hip','row1','dvm','mol','pla','rdl','kic','dep','tir','lat','pal','stp','lcu','dih','row2','bic','tri'];
const HID=['dch','tra','pec','oa1','row1','lat1','tri1','pre','lcu','lex','mol1','abd1','dvm','lat2','dep','dih','row2','tir','lat3','oa2','bic1','rdl','bul','hip','mol2','lat4','bic2','tri2','abd2'];
const MOUV={f:Object.fromEntries(FID.map((k,i)=>[k,FEMME[i]])),h:Object.fromEntries(HID.map((k,i)=>[k,HOMME[i]]))};
const AB=p=>lerp(26,84,p),AM=p=>{const t=lerp(2,40,p)*R,hip=[250,326],sh=add(hip,[Math.sin(t),-Math.cos(t)],lerp(119,102,p)),k=lerp(3,36,p),c=add(add(hip,sub(sh,hip),.55),(w=>[w[1],-w[0]])(nor(sub(sh,hip))),k),u=nor(sub(sh,c)),f=[-u[1],u[0]];return{hip,sh,k,h:add(add(sh,u,14),f,46)}};
// Machines ajoutées au programme « Forme » : simples, assises, un exercice à la fois
Object.assign(MOUV.f,{lcs:MOUV.f.lcu,dvs:MOUV.f.dvm,lam:MOUV.h.lat3,bip:MOUV.h.bic2,
 abm:{nom:'Machine à abduction',mus:'Fessiers, côté des hanches',machine:'Un siège avec un coussin à l\'extérieur de chaque genou. Vue de face.',ph:['Dos calé, genoux rapprochés','Écarte les genoux, souffle','Tiens 1 seconde','Reviens lentement, inspire'],tr:p=>[320+AB(p)+30,346],
  f(p){const e=AB(p);box(276,126,88,200,C.pad,14);beam([320,440],[320,350],12);beam([240,440],[400,440],9);box(258,324,124,24,C.pad,8);for(const d of[-1,1])line([[320+d*20,404],[320+d*(e+34),404],[320+d*(e+34),350]],8,C.metalF);
   face({cx:320,shY:168,hipY:306,assis:1,ecart:e,main:[66,300],mus:['fes'],act:p});for(const d of[-1,1]){box(320+d*(e+26)-9,316,18,56,C.tenu,8);poignee([320+d*66,306],90,12)}}},
 dpm:{nom:'Développé épaules à la machine',mus:'Épaules, triceps',machine:'Un siège avec dossier et deux poignées à hauteur des épaules. Vue de face.',ph:['Dos collé, poignées aux épaules','Pousse vers le haut, souffle','Bras presque tendus','Redescends en 2 à 3 secondes, inspire'],tr:p=>[320+lerp(94,70,p)+22,lerp(160,72,p)],
  f(p){const m=[lerp(94,70,p),lerp(160,72,p)];box(276,150,88,190,C.pad,14);beam([320,440],[320,350],12);beam([210,440],[430,440],9);for(const d of[-1,1]){beam([320+d*140,440],[320+d*140,250],10);line([[320+d*140,250],[320+d*(m[0]+34),m[1]],[320+d*m[0],m[1]]],8,C.metalF);disc([320+d*140,250],9,C.metalF)}box(262,336,116,24,C.pad,8);
   face({cx:320,shY:182,hipY:318,assis:1,main:m,mus:['epa'],act:p,tient:q=>poignee(q,0,16)})}},
 crm:{nom:'Machine à abdominaux',mus:'Abdos',machine:'Un siège avec dossier et deux poignées à hauteur des épaules.',ph:['Dos calé, mains sur les poignées','Enroule le buste, souffle','Côtes vers le bassin','Reviens lentement, inspire'],tr:p=>add(AM(p).h,[16,0]),
  f(p){const o=AM(p),st=pile(100,436,p);beam([70,440],[380,440],9);beam([252,440],[252,370],12);padl([222,364],[306,364],20);beam([190,440],[190,190],11);cable(st,[100,244],[190,244]);poulie([190,244]);padl([208,330],[208,214],17);line([[190,214],[o.h[0]-6,o.h[1]-34],o.h],8,C.metalF);
   corps({hip:o.hip,sh:o.sh,pied:[350,424],main:o.h,mus:['gai'],act:p,rond:o.k,nuque:lerp(2,14,p),dec:[7,-3]});poignee(o.h,80,15)}}});
// Mollets sur une jambe : une marche, un haltère, un appui
Object.assign(MOUV.h,{mol3:{zoom:.93,nom:'Mollets debout, une jambe',mus:'Mollets',machine:'Une marche ou un step stable, un haltère, et un appui pour l\'équilibre.',ph:['Talon bas, étire 1 à 2 secondes','Monte sur l\'avant du pied, souffle','Le plus haut possible','Redescends lentement, inspire'],tr:p=>add(CA(p).a,[-34,0]),
 f(p){const{a,phi}=CA(p),hip=add(a,[0,-197.2]),sh=add(hip,[3,-119]);box(304,424,120,16,C.metalF,4);beam([428,440],[428,206],10);beam([400,440],[456,440],9);beam([366,210],[440,210],9);
  corps({hip,sh,pied:a,ang:phi,pied2:add(hip,[-66,132]),ang2:62,main:add(sh,[-4,124]),main2:[372,204],mus:['mol'],act:p,coude:1,dec:[7,-2]});halt(add(sh,[-4,130]))}}});
MOUV.h.abd1=MOUV.f.crm;MOUV.f.mop=MOUV.h.mol2;
export const DUREE=6;
export const mouvement=(figure,id)=>MOUV[figure][id];
// Dessine l'instant t (0 à 6 s) dans un cadre 640 x 480 et renvoie la phase en cours (0 à 3)
export function dessine(ctx,figure,id,t,fond){g=ctx;Object.assign(C,figure==='h'?CH:{homme:0,...CF});if(fond){C.bg=fond.bg;C.sol=fond.sol}const e=MOUV[figure][id],[p,ph]=temps(e,t);
 g.save();g.fillStyle=C.bg;g.fillRect(0,0,640,480);g.beginPath();g.rect(0,0,640,480);g.clip();sol();if(e.zoom){g.translate(320,440);g.scale(e.zoom,e.zoom);g.translate(-320,-440)}e.f(p);
 if(e.tr){const N=24,pts=[];for(let i=0;i<=N;i++)pts.push(e.tr(i/N));g.globalAlpha=.5;line(pts,4,C.tenu,[2,10]);g.globalAlpha=1;const dir=ph<=1?1:-1,b=dir>0?pts[N]:pts[0],a=dir>0?pts[N-3]:pts[3],v=nor(sub(b,a)),n=[-v[1],v[0]],q=add(b,v,10);g.beginPath();g.moveTo(...add(q,v,9));g.lineTo(...add(add(q,v,-9),n,10));g.lineTo(...add(add(q,v,-9),n,-10));g.closePath();g.fillStyle=C.tenu;g.fill()}
 if(e.tenir)txt('Tiens 20 à 40 secondes',320,60,26,C.encre);g.restore();return ph}
