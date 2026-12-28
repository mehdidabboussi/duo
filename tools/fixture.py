"""Remplit un suivi vierge au hasard, le recalcule dans LibreOffice, et sort les réponses du tableur."""
import sys,json,random,subprocess,glob,datetime as dt
from openpyxl import load_workbook
src,rows,fem,out=sys.argv[1],sys.argv[2],sys.argv[3]=="f",sys.argv[4]; random.seed(int(sys.argv[5]))
sys.path.insert(0,sys.argv[6]); P=__import__("program_f" if fem else "program")
J=json.load(open(rows)); R=J["row"]; wb=load_workbook(src); W=P.WEEKS; D0=dt.date(2027,1,4); wb["Accueil"]["B4"]=D0; wb["Accueil"]["B5"]=80
E={e["id"]:e for s in P.SESSIONS for e in s["ex"]}; logs={}; poids={}; bil={}
for k,(s,q) in R.items():
    i,w=k.split("|"); w=int(w); e=E[i]; ws=wb[s]
    if random.random()<.12: continue
    b=P.block(w); lo,hi=(e["reps"][b] if fem else e["reps"]); n=e["sets"][b]
    if w in P.DELOADS: n=P.deload_sets(n)
    kg=0 if e.get("temps") or (e.get("bw") and random.random()<.5) else random.choice([5,7.5,10,20,32,36,42.5,60,87.5])
    m=n if random.random()<.8 else random.randint(1,n); r=[random.choice([hi,hi,hi,random.randint(max(1,lo-2),hi+2)]) for _ in range(m)]
    rir=None if random.random()<.15 else random.randint(0,4)
    ws[f"B{q}"]=kg
    for c,x in zip("CDEF",r): ws[f"{c}{q}"]=x
    if rir is not None: ws[f"G{q}"]=rir
    logs[f"s/{w}/{i}"]=dict(kg=kg,r=r,rir=rir)
x=80.
for i in range(W*7):
    x+=random.uniform(-.25,.25)
    if random.random()<.5: v=round(x,1); wb["Poids"][f"B{3+i}"]=v; poids[(D0+dt.timedelta(i)).isoformat()]=v
B=wb["Bilan"]
for w in range(1,W+1):
    r=J["bilan"][str(w)]; v=dict(sommeil=7.5,energie=random.randint(1,5),courbatures=random.randint(1,5),motivation=3,douleur=random.choice([0,0,1,2,5]))
    if random.random()<.15: v["energie"]=None
    for k,t in enumerate(("sommeil","energie","courbatures","motivation","douleur"),2):
        if v[t] is not None: B[f"B{r+k}"]=v[t]
    if fem: v["pas"]=random.choice([4300,5200,6900,9000]); B[f"B{r+8}"]=v["pas"]
    bil[str(w)]=v
tmp=out+".xlsx"; wb.save(tmp); print(subprocess.run(["python3",glob.glob("/root/.claude/skills/synced/*/xlsx/scripts/recalc.py")[0],tmp,"100"],capture_output=True,text=True).stdout.replace("\n",""))
V=load_workbook(tmp,data_only=True); att={}; G=V["Progrès"]; col={k:"BCDEFG"[i] for i,k in enumerate(P.KEY)}
for k,(s,q) in R.items(): att[k]=dict(ligne=V[s][f"A{q+1}"].value,force=V[s][f"Q{q}"].value or None)
ch={}; H=dict(zip([s["id"] for s in P.SESSIONS],[s["ex"][0]["id"] for s in P.SESSIONS]))
for s,i in H.items():
    for w in range(1,W+1): ch[f"{s}|{w}"]=V[s][f"A{R[f'{i}|{w}'][1]-2}"].value
o=dict(sea=1,bai=8,poi=9,ten=10,dec=11,con=12) if not fem else dict(sea=1,obj=9,bai=10,poi=11,ten=12,dec=13,con=14)
bi={str(w):{k:V["Bilan"][f"B{J['bilan'][str(w)]+d}"].value for k,d in o.items()} for w in range(1,W+1)}
json.dump(dict(programme="forme12" if fem else "force24",debut=D0.isoformat(),poidsBase=80,logs=logs,poids=poids,bilans=bil,attendu=dict(lignes=att,chauffe=ch,bilans=bi)),open(out,"w"),ensure_ascii=False); print(len(logs),"séances d'exercice")
