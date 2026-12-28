"""Exporte les deux programmes vérifiés vers data/programmes.js, sans aucune donnée personnelle."""
import sys,json,re,ast
B=sys.argv[1]; sys.path.insert(0,B)
import program as H, program_f as F
sh=open(B+"/build_sheets2.py").read(); sf=open(B+"/build_f2.py").read()
def lit(s,a,op,cl):
    i=s.index(a)+len(a)-1; d=0
    for j in range(i,len(s)):
        if s[j]==op: d+=1
        if s[j]==cl:
            d-=1
            if d==0: return ast.literal_eval(s[i:j+1])
ST=lit(sh,'ST={"dch"',"{","}") if False else ast.literal_eval(re.search(r'ST=(\{"dch".*?"abd2":"[^"]*"\})',sh,re.S).group(1))
CT=ast.literal_eval(re.search(r"CT=(\{'hip'.*?'tri':'[^']*'\})",sf).group(1))
def aide(s): return ast.literal_eval(re.search(r'AIDE=(\[.*?\)\])\n',s,re.S).group(1))
ST["bic1"]="ta charge habituelle, moins 2 kg"
def pas(inc):
    if "par haltère" in inc: return 2 if inc.startswith("2") else 1
    m=re.match(r"(\d+(?:,\d+)?)",inc); 
    if "plaque" in inc or not m: return 2.5
    return float(m.group(1).replace(",","."))
def ex(e,court,reps,blocs,extra):
    d=dict(id=e["id"],nom=e["nom"],muscle=e["muscle"],sec=e["sec"],sets=e["sets"],reps=reps,rest=e["rest"],inc=e["inc"],pas=pas(e["inc"]),depart=court,tech=e["tech"],erreur=e["erreur"],alt=e["alt"],uni=bool(e["uni"]),
           haltere="haltère" in e["inc"] or "haltère" in e["nom"].lower())
    d.update(extra); return d
def sess(P,S,f):
    out=[]
    for s in S:
        n=0;prev=None;L=[]
        for e in s["ex"]:
            if e["pair"] and prev==e["pair"]: lab=f"{n}b"
            else: n+=1; lab=f"{n}a" if e["pair"] else str(n)
            prev=e["pair"]; d=f(e); d["lab"]=lab; L.append(d)
        out.append((s,L))
    return out
LEG=["pre","lcu","lex","mol1","rdl","bul","hip","mol2"]
h=dict(id="force24",nom="Prise de muscle, 24 semaines",semaines=24,legeres=[6,12,18,24],bloc=6,seances=[],cles=H.KEY,muscles=H.MUSCLES,sens=1,vise=[0.1,0.2],figure="h",priorite=["Pectoraux","Épaules côté"],
 aide=[[t,l] for t,l in aide(sh)],
 chauffe={"Lundi":dict(ex="dch",base=34,pas=2,avant="Vélo ou rameur 5 min, puis développé couché : ",series=[[.45,10],[.7,6],[.88,3]],apres=", et 1 série facile de tirage vertical"),
  "Mercredi":dict(ex="pre",base=None,pas=5,avant="Vélo ou rameur 5 min, puis presse à cuisses : ",series=[[.4,12],[.6,8],[.8,4]],apres="",vague="3 séries de plus en plus lourdes, 12, 8 puis 4 rép"),
  "Vendredi":dict(ex="dep",base=55,pas=2.5,avant="Vélo ou rameur 5 min, puis développé guidé : ",series=[[.45,10],[.7,6],[.88,3]],apres=""),
  "Samedi":dict(ex="rdl",base=45,pas=2.5,avant="Vélo ou rameur 5 min, puis roumain : barre vide × 10, ",series=[[.6,8],[.8,5]],apres="")},
 cardio=[dict(de=1,a=6,jours=["Dimanche"],min=30),dict(de=7,a=12,jours=["Jeudi","Dimanche"],min=30),dict(de=13,a=24,jours=["Jeudi","Dimanche"],min=40)])
fh=lambda e: ex(e,ST[e["id"]],[list(e["reps"])]*4,4,dict(rir=list(e["rir"]),jambes=e["id"] in LEG,pdc=bool(e["bw"]),temps=False))
for (s,L) in sess(H,H.SESSIONS,fh): h["seances"].append(dict(id=s["id"],titre=s["titre"],but=s["but"],jour=s["off"],ex=L))
f=dict(id="forme12",nom="Forme et perte de poids, 12 semaines",semaines=12,legeres=[8],bloc=4,seances=[],cles=F.KEY,muscles=F.MUSCLES,sens=-1,vise=[0.25,0.4],figure="f",priorite=["Quadriceps","Ischio-jambiers","Fessiers"],
 aide=[[t,l] for t,l in aide(sf)],
 chauffe={"Séance 1":dict(ex="pre",base=None,pas=5,avant="Marche rapide 5 min, puis presse à cuisses : ",series=[[.5,12],[.75,8]],apres="",vague="2 séries légères, 12 puis 8 rép"),
  "Séance 2":dict(ex="rdl",base=7,pas=1,avant="Vélo 5 min, puis roumain : sans charge × 10, ",series=[[.5,8]],apres="",unite=" kg par haltère"),
  "Séance 3":dict(fixe="Marche rapide 5 min, puis 1 série facile de montées sur une marche basse")},cardio=None,rirSemaine=[list(F.rir(w)) for w in range(1,13)])
ff=lambda e: ex(e,CT.get(e["id"],e["court"]),[list(r) for r in e["reps"]],3,dict(rir=None,jambes=False,pdc=False,temps=bool(e["temps"])))
for (s,L) in sess(F,F.SESSIONS,ff):
    f["seances"].append(dict(id=s["id"],titre=s["titre"],but=s["but"],jour=None,ex=L,cardio=dict(nom=s["cardio"]["nom"],blocs=[[m,t] for m,t in s["cardio"]["b"]])))
t="// Généré par tools/export.py. Ne pas modifier à la main.\nexport const PROGRAMMES="+json.dumps({"force24":h,"forme12":f},ensure_ascii=False,separators=(",",":"))+";\n"
open("data/programmes.js","w").write(t); print(len(t))
