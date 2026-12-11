"""Build data for 'What should we put on next?'.

Input:  data-src/community-musicals.txt  (musicals in Stage Whispers' Community Theatre Seasons, 2017-2026)
        public/data/broadway-shows.json   (for each title's longest Broadway run, if any)
Output: drafts/what-should-we-put-on-next/community.json
"""
import json, re, unicodedata

REGIONS = [('CC', 'Central Coast'), ('SY', 'Sydney'), ('NH', 'Newcastle & Hunter'), ('SC', 'NSW South Coast'),
           ('NC', 'NSW North Coast'), ('RN', 'Regional NSW'), ('ACT', 'ACT'), ('MEL', 'Melbourne'), ('RV', 'Regional Vic'),
           ('QLD', 'Queensland'), ('SA', 'South Australia'), ('TAS', 'Tasmania'), ('WA', 'Western Australia')]
RI = {c: i for i, (c, _) in enumerate(REGIONS)}
Y0 = 2017

titles, stagings = {}, {}
for ln in open('data-src/community-musicals.txt', encoding='utf-8'):
    if ln.startswith('M '):
        i, t = ln[2:].rstrip('\n').split('|', 1)
        titles[i] = t
    elif ln.startswith('S '):
        i, body = ln[2:].strip().split(':')
        out = []
        for x in body.split(','):
            m = re.fullmatch(r'(\d\d)([A-Z]+)(?:\*(\d+))?', x)
            out.append([int(m.group(1)) + 2000 - Y0, RI[m.group(2)], int(m.group(3) or 1)])
        stagings[i] = out

# longest Broadway run per title (weeks with grosses), matched on a simplified name
def key(s):
    s = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode().lower()
    s = re.sub(r'\(\d{4}\)$', '', s)
    s = re.sub(r"^(disney's |the )", '', s.strip())
    return re.sub(r'[^a-z0-9]', '', s)
def lookup(k):
    for c in (k, k + 'themusical', k + 'musical'):
        if c in bw:
            return bw[c]
    return None
bw = {}
shows = json.load(open('public/data/broadway-shows.json'))
for name, s in shows.items():
    k = key(name)
    bw[k] = max(bw.get(k, 0), len(s['m']))  # months with grosses
rows = []
for i, t in titles.items():
    st = stagings.get(i, [])
    months = lookup(key(t))
    rows.append(dict(t=t, n=sum(x[2] for x in st), s=st, bw=round(months / 12, 1) if months else None))
rows.sort(key=lambda r: -r['n'])
print('titles', len(rows), 'stagings', sum(r['n'] for r in rows), 'with Broadway match', sum(1 for r in rows if r['bw']))
by_region = [0] * len(REGIONS)
for r in rows:
    for y, g, n in r['s']:
        by_region[g] += n
print(dict(zip([c for c, _ in REGIONS], by_region)))
json.dump(dict(y0=Y0, y1=2026, regions=[n for _, n in REGIONS], shows=rows), open('drafts/what-should-we-put-on-next/community.json', 'w', encoding='utf-8'),
          ensure_ascii=False, separators=(',', ':'))
