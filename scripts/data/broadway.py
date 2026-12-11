import pandas as pd, json, numpy as np
g=pd.read_csv('data-src/raw/grosses.csv',parse_dates=['week_ending'])
cpi=pd.read_csv('data-src/raw/cpi.csv',parse_dates=['year_month'])
cpi['ym']=cpi.year_month.dt.to_period('M'); base=cpi.cpi.iloc[-1]
g['ym']=g.week_ending.dt.to_period('M')
g=g.merge(cpi[['ym','cpi']],on='ym',how='left'); g['cpi']=g.cpi.ffill()
g['gross_real']=g.weekly_gross*base/g.cpi
# season totals (calendar year), real
yr=g.groupby(g.week_ending.dt.year).agg(gross=('weekly_gross','sum'),real=('gross_real','sum'),seats=('seats_sold','sum'),shows=('show','nunique'),weeks=('week_ending','nunique'))
yr=yr[yr.weeks>=50]
# weekly totals for hero
wk=g.groupby('week_ending').agg(gross=('weekly_gross','sum'),real=('gross_real','sum')).reset_index()
wk['r13']=wk.real.rolling(13,min_periods=1).mean()
hero=[[d.strftime('%Y-%m-%d'),round(v/1e6,2)] for d,v in zip(wk.week_ending[::2],wk.r13[::2])]
# per-show run stats
pre=pd.read_csv('data-src/raw/pre-1985-starts.csv')
sh=g.sort_values('week_ending').groupby('show')
rows=[]
for name,d in sh:
    d=d[d.performances+d.previews>0]
    if len(d)==0: continue
    first8=d.head(8)
    rows.append(dict(show=name,start=d.week_ending.min().strftime('%Y-%m-%d'),end=d.week_ending.max().strftime('%Y-%m-%d'),weeks=int(len(d)),
      cap8=round(float(first8.pct_capacity.mean()),3),price8=round(float((first8.avg_ticket_price*base/first8.cpi).mean()),1),
      seats=int(d.seats_in_theatre.median()),gross=int(d.weekly_gross.sum()),open=bool(d.week_ending.max()>=pd.Timestamp('2020-03-01'))))
runs=pd.DataFrame(rows)
runs=runs[~runs.show.isin(pre.show)]  # started in data window
# capacity band vs survival
closed=runs[(~runs.open)&(runs.start>='1986')]
closed['band']=pd.cut(closed.cap8,[0,.6,.75,.9,2],labels=['Under 60%','60–75%','75–90%','90%+'])
bands=closed.groupby('band',observed=True).weeks.agg(['median','count',lambda s:(s>=52).mean()]).reset_index()
bands.columns=['band','median_weeks','n','share_year']
print(bands)
print('median run',closed.weeks.median(), 'n closed',len(closed), 'share under 26w',(closed.weeks<26).mean())
# per show monthly series (shows with >=4 weeks)
series={}
for name,d in sh:
    if len(d)<8: continue
    m=d.groupby('ym').agg(gross=('gross_real','sum'),cap=('pct_capacity','mean'),price=('avg_ticket_price','mean'),w=('week_ending','count'))
    series[name]=dict(m=[str(p) for p in m.index], g=[round(x/1e3) for x in (m.gross/m.w)], c=[round(x*100) for x in m.cap], p=[round(x) for x in m.price])
out=dict(hero=hero, years=[[int(y),round(r.real/1e6),round(r.gross/1e6),int(r.seats),int(r.shows)] for y,r in yr.iterrows()],
 bands=bands.assign(share_year=lambda b:b.share_year.round(3)).to_dict('records'),

 meta=dict(rows=int(len(g)),shows=int(g.show.nunique()),first=str(g.week_ending.min().date()),last=str(g.week_ending.max().date()),cpi_base=str(cpi.year_month.iloc[-1].date()),
   na_potential=int(g.potential_gross.isna().sum()),na_top=int(g.top_ticket_price.isna().sum()),zero_cap=int((g.pct_capacity==0).sum()),over_cap=int((g.pct_capacity>1).sum()),zero_price=int((g.avg_ticket_price==0).sum())))
json.dump(out,open('public/data/broadway-summary.json','w'),separators=(',',':'))
json.dump(series,open('public/data/broadway-shows.json','w'),separators=(',',':'))
print(out['meta'])
