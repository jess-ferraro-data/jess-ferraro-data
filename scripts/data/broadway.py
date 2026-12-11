"""Build Broadway story data.

Inputs (data-src/raw, not committed):
  grosses.csv           TidyTuesday 2020-04-28 weekly grosses, Jun 1985 to 1 Mar 2020
  pre-1985-starts.csv   shows already running when the data starts
  cpiai.csv             US CPI-U, all items, not seasonally adjusted (BLS, via github.com/datasets/cpi-us)
Committed input:
  data-src/playbill.txt Playbill weekly grosses from 8 Mar 2020, summarised in the browser
                        by scripts/data/playbill-collect.js:
    P|id|title|theatre
    R|id|first week|last week|playing weeks|first-8-week capacity (x1000)
    G|id|YYMM:gross $k,capacity %,avg ticket $,weeks;...
    W|YYYYMMDD|total gross $k|seats sold

Revivals: a title is split into separate runs when it goes dark for more than
26 weeks (the 2020-21 shutdown doesn't count), and Playbill-era productions are
kept apart by Playbill's production id.
"""
import pandas as pd, json, numpy as np

RAW = 'data-src/raw/'
SHUT_FROM, SHUT_TO = pd.Timestamp('2020-03-15'), pd.Timestamp('2021-09-01')
GAP_DAYS = 182

cpi = pd.read_csv(RAW + 'cpiai.csv', parse_dates=['Date'])
cpi['ym'] = cpi.Date.dt.to_period('M')
cpi = cpi.set_index('ym').Index
BASE_YM, BASE = cpi.index[-1], cpi.iloc[-1]
def factor(ym):
    return BASE / cpi.reindex(pd.PeriodIndex(ym)).ffill().bfill().values

def gap_days(prev, cur):
    d = (cur - prev).days
    lo, hi = max(prev, SHUT_FROM), min(cur, SHUT_TO)
    return d - (hi - lo).days if hi > lo else d

# ---------- TidyTuesday era ----------
g = pd.read_csv(RAW + 'grosses.csv', parse_dates=['week_ending'])
g['ym'] = g.week_ending.dt.to_period('M')
tt_meta = dict(rows=int(len(g)), shows=int(g.show.nunique()), na_potential=int(g.potential_gross.isna().sum()),
               over_cap=int((g.pct_capacity > 1).sum()))
g = g.sort_values(['show', 'week_ending'])
rid, last = -1, (None, None)
ids = []
for show, wk in zip(g.show, g.week_ending):
    if show != last[0] or gap_days(last[1], wk) > GAP_DAYS:
        rid += 1
    ids.append(rid)
    last = (show, wk)
g['run'] = ids

pre = set(pd.read_csv(RAW + 'pre-1985-starts.csv').show)
FIRST = g.week_ending.min()
runs, series = {}, {}
for r, d in g.groupby('run'):
    p = d[d.performances + d.previews > 0]
    if not len(p):
        continue
    show = d.show.iloc[0]
    runs[('tt', r)] = dict(show=show, start=p.week_ending.min(), end=p.week_ending.max(), weeks=int(len(p)),
                           cap8=float(p.head(8).pct_capacity.mean()),
                           pre=bool(show in pre and p.week_ending.min() <= FIRST + pd.Timedelta(days=60)))
    m = d.groupby('ym').agg(gross=('weekly_gross', 'sum'), cap=('pct_capacity', 'mean'), price=('avg_ticket_price', 'mean'), w=('week_ending', 'count'))
    series[('tt', r)] = pd.DataFrame(dict(ym=m.index, gross=m.gross.values, cap=m.cap.values * 100, price=m.price.values, w=m.w.values))

# ---------- Playbill era ----------
P, R, G, W = {}, {}, {}, []
for ln in open('data-src/playbill.txt', encoding='utf-8'):
    f = ln.rstrip('\n').split('|')
    if f[0] == 'P':
        P[f[1]] = (f[2],)
    elif f[0] == 'R':
        R[f[1]] = dict(start=pd.Timestamp(f[2]), end=pd.Timestamp(f[3]), weeks=int(f[4]), cap8=int(f[5]) / 1000)
    elif f[0] == 'G':
        rows = []
        for part in f[2].split(';'):
            ym, v = part.split(':')
            gr, cap, pr, w = v.split(',')
            rows.append(dict(ym=pd.Period('20' + ym[:2] + '-' + ym[2:], 'M'), gross=float(gr) * 1000, cap=float(cap), price=float(pr), w=int(w)))
        G[f[1]] = pd.DataFrame(rows)
    elif f[0] == 'W':
        W.append(dict(week_ending=pd.Timestamp(f[1]), gross=float(f[2]) * 1000, seats=int(f[3])))
W = pd.DataFrame(W)

# link Playbill productions to TidyTuesday runs still playing at 1 Mar 2020,
# and Playbill productions that paused for the shutdown under a new id
tt_open = {v['show']: k for k, v in runs.items() if v['end'] >= pd.Timestamp('2020-02-01')}
# Playbill's current titles for shows that TidyTuesday spelled differently
PB_TO_TT = {'Ain\'t Too Proud—The Life and Times of the Temptations': 'Ain\'t Too Proud-The Life and Times of the Temptations',
            'Harry Potter and the Cursed Child': 'Harry Potter and the Cursed Child, Parts One and Two',
            'Moulin Rouge! The Musical': 'Moulin Rouge! The Musical!'}
pb_by_name = {}
for i in sorted(R, key=lambda i: R[i]['start']):
    name = PB_TO_TT.get(P[i][0], P[i][0])
    r = R[i]
    prev = pb_by_name.get(name)
    if prev is not None and runs[prev]['end'] <= SHUT_FROM and pd.Timestamp('2021-06-01') <= r['start'] <= pd.Timestamp('2022-01-31'):
        key = prev
    elif name in tt_open and r['start'] <= pd.Timestamp('2020-03-15'):
        key = tt_open[name]
    else:
        key = ('pb', i)
    if key in runs:
        runs[key]['end'] = max(runs[key]['end'], r['end'])
        runs[key]['weeks'] += r['weeks']
        series[key] = pd.concat([series[key], G[i]]) if i in G else series[key]
    else:
        runs[key] = dict(show=name, start=r['start'], end=r['end'], weeks=r['weeks'], cap8=r['cap8'], pre=False)
        if i in G:
            series[key] = G[i]
    pb_by_name[name] = key

LAST = W.week_ending.max()
rd = pd.DataFrame([dict(key=k, **v) for k, v in runs.items()])
rd['open'] = rd.end >= LAST - pd.Timedelta(days=14)
multi = rd.groupby('show').key.transform('count') > 1
rd['label'] = np.where(multi, rd.show + ' (' + rd.start.dt.year.astype(str) + ')', rd.show)
print('titles', rd.show.nunique(), 'runs', len(rd), 'titles with >1 run', rd[multi].show.nunique())

closed = rd[(~rd.open) & (~rd.pre) & (rd.start >= '1986-01-01')].copy()
closed['band'] = pd.cut(closed.cap8, [0, .6, .75, .9, 9], labels=['Under 60%', '60–75%', '75–90%', '90%+'])
bands = closed.groupby('band', observed=True).weeks.agg(['median', 'count', lambda s: (s >= 52).mean()]).reset_index()
bands.columns = ['band', 'median_weeks', 'n', 'share_year']
print(bands)
print('closed runs', len(closed), 'median weeks', closed.weeks.median(), 'share under 26w', round((closed.weeks < 26).mean(), 3))
pc = closed[closed.start >= SHUT_TO]
print('post-reopening closed runs', len(pc), 'median', pc.weeks.median(), 'under 26w', round((pc.weeks < 26).mean(), 3))
print('longest open runs', rd[rd.open].sort_values('weeks', ascending=False).head(6)[['label', 'weeks']].values.tolist())

# ---------- weekly totals, zero through the shutdown ----------
tw = g.groupby('week_ending').agg(gross=('weekly_gross', 'sum'), seats=('seats_sold', 'sum')).reset_index()
wk = pd.concat([tw, W]).groupby('week_ending').sum()
full = pd.date_range(wk.index.min(), LAST, freq='7D')
wk = wk.reindex(full.union(wk.index)).fillna(0)
wk['real'] = wk.gross * factor(wk.index.to_period('M'))
wk['r13'] = wk.real.rolling(13, min_periods=1).mean()
hero = [[d.strftime('%Y-%m-%d'), round(v / 1e6, 2)] for d, v in zip(wk.index[::2], wk.r13[::2])]
wk['year'] = wk.index.year
yr = wk[wk.gross > 0].groupby('year').agg(real=('real', 'sum'), gross=('gross', 'sum'), seats=('seats', 'sum'), weeks=('gross', 'count'))
shows_per_year = {}
for _, r in rd.iterrows():
    for y in range(r.start.year, r.end.year + 1):
        shows_per_year[y] = shows_per_year.get(y, 0) + 1
yr = yr[yr.weeks >= 50]
print(yr.assign(real=lambda y: (y.real / 1e6).round(), seats=lambda y: (y.seats / 1e6).round(2))[['real', 'seats']])

# ---------- monthly series per run ----------
out_series = {}
lab = rd.set_index('key').label
for k, s in series.items():
    if k not in lab.index or s.w.sum() < 8:
        continue
    s = s.groupby('ym').apply(lambda d: pd.Series(dict(gross=d.gross.sum(), cap=np.average(d.cap, weights=d.w), price=np.average(d.price, weights=d.w), w=d.w.sum())), include_groups=False).reset_index()
    real = s.gross * factor(s.ym)
    out_series[lab[k]] = dict(m=[str(x) for x in s.ym], g=[round(x / 1e3) for x in real / s.w], c=[round(x) for x in s.cap], p=[round(x) for x in s.price])

out = dict(hero=hero,
           years=[[int(y), round(r.real / 1e6), round(r.gross / 1e6), int(r.seats), shows_per_year.get(int(y), 0)] for y, r in yr.iterrows()],
           bands=bands.assign(share_year=lambda b: b.share_year.round(3), median_weeks=lambda b: b.median_weeks.astype(float)).to_dict('records'),
           meta=dict(tt=tt_meta, pb_prods=len(P), titles=int(rd.show.nunique()), runs=int(len(rd)), multi_titles=int(rd[multi].show.nunique()),
                     first=str(FIRST.date()), last=str(LAST.date()), cpi_base=str(BASE_YM), closed=int(len(closed)),
                     median_weeks=float(closed.weeks.median()), under26=round(float((closed.weeks < 26).mean()), 3),
                     post_closed=int(len(pc)), post_median=float(pc.weeks.median()) if len(pc) else None))
json.dump(out, open('public/data/broadway-summary.json', 'w'), separators=(',', ':'))
json.dump(out_series, open('public/data/broadway-shows.json', 'w'), separators=(',', ':'))
print(out['meta'])
