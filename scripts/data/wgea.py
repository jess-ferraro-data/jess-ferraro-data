import json
txt=open('data-src/wgea.txt').read().strip().split('\nE\n')
divs=[]; 
for l in txt[0].split('\n')[1:]:
    f=l.split('|'); n=[int(x) for x in f[1:]]
    divs.append(dict(name=f[0],employers=n[0],tW=n[1],tM=n[2],mW=n[3],mM=n[4],sW=n[5],sM=n[6]))
emps=[]
def tidy(s):
    s=s.replace('The Trustee For ','').replace('The Trustee for ','')
    return s if not s.isupper() else s.title()
for l in txt[1].split('\n'):
    f=l.split('|'); n=[int(x) for x in f[2:]]
    emps.append(dict(name=tidy(f[0]),div=int(f[1]),tW=n[0],tM=n[1],mW=n[2],mM=n[3],sW=n[4],sM=n[5]))
tot={k:sum(d[k] for d in divs) for k in ['tW','tM','mW','mM','sW','sM']}
pct=lambda w,m: round(100*w/(w+m),1) if w+m else None
print('overall', pct(tot['tW'],tot['tM']), pct(tot['mW'],tot['mM']), pct(tot['sW'],tot['sM']), sum(d['employers'] for d in divs))
for d in sorted(divs,key=lambda d:-pct(d['sW'],d['sM'])): print(f"{d['name'][:30]:30} staff {pct(d['sW'],d['sM'])} mgr {pct(d['mW'],d['mM'])} top {pct(d['tW'],d['tM'])}")
json.dump(dict(divs=divs,emps=emps,total=tot,meta=dict(year='2024-25',employers=sum(d['employers'] for d in divs),listed=len(emps))),open('public/data/wgea.json','w'),separators=(',',':'))
