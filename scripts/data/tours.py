import json, statistics as st
CAP={'S':'Sydney','M':'Melbourne','B':'Brisbane','P':'Perth','A':'Adelaide','C':'Canberra','H':'Hobart','D':'Darwin'}
FIX_NOT_AUS={'Beetlejuice the musical'}
prods=[]
for line in open('data-src/tours.txt'):
    name,aus,start,cities,reg=line.rstrip('\n').split('|')
    if name in FIX_NOT_AUS: aus='0'
    y,m=int(start[:4]),int(start[4:])
    arr={}
    for tok in cities.split():
        arr[tok[0]]=int(tok[1:])
    prods.append(dict(t=name,a=int(aus),y=y,m=m,c=arr,r=int(reg)))
# waits per city (excluding opening city)
waits={k:[] for k in CAP}
opens={k:0 for k in CAP}
for p in prods:
    for c,o in p['c'].items():
        if o==0: opens[c]+=1
        else: waits[c].append(o)
summary={k:dict(name=CAP[k],opens=opens[k],arrivals=len(waits[k]),median=(st.median(waits[k]) if waits[k] else None)) for k in CAP}
# share of touring productions reaching each city
n=len(prods)
for k in CAP: summary[k]['reach']=round(sum(1 for p in prods if k in p['c'])/n,3)
# east-coast only (S/M/B/C only)
east=sum(1 for p in prods if set(p['c'])<=set('SMBC'))
single={'S':328,'M':251,'A':107,'B':56,'P':38,'C':19,'H':9,'D':2}
aus=[p for p in prods if p['a']]; imp=[p for p in prods if not p['a']]
def med_n(ps): return st.median(len(p['c']) for p in ps)
out=dict(prods=prods,summary=summary,meta=dict(touring=n,eastOnly=east,singleCity=single,ausTouring=len(aus),impTouring=len(imp),ausMedCities=med_n(aus),impMedCities=med_n(imp),
  raw=3426,cancelled=13,notMusical=186+7,overseas=296,noMonth=78,rawTitles=1079,titles=883,venues=1019,places=537,productions=1204))
json.dump(out,open('public/data/tours.json','w'),separators=(',',':'))
for k,v in summary.items(): print(k,v)
print(out['meta'])
