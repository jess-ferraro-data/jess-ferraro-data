# jessferraro.com

Interactive data stories by Jess Ferraro. Next.js (static export), D3 for charts, hosted on Cloudflare Pages.

## Run it

```sh
npm install
npm run dev      # http://localhost:3000
npm run build    # static site in out/
```

## Where things live

- `app/` pages: home, `stories/`, `writing/data-quality/`, `about/`
- `app/stories/<story>/` each story's page and its chart components
- `components/`, `lib/` shared pieces (nav, footer, "Behind the data", data hooks)
- `public/data/` the cleaned data the charts load
- `scripts/` how that data was made

## Data

| Story | Source | Licence |
|---|---|---|
| Who gets the tour? | [AusStage](https://www.ausstage.edu.au/) event search, professional events tagged "Musical", 1950–2026 | CC BY-NC-SA 4.0 |
| What keeps a show running? | Broadway weekly grosses via [TidyTuesday 2020-04-28](https://github.com/rfordatascience/tidytuesday/tree/main/data/2020/2020-04-28) to Mar 2020, then [Playbill](https://playbill.com/grosses) to Dec 2026 (figures from The Broadway League); US CPI-U from BLS via [datasets/cpi-us](https://github.com/datasets/cpi-us) | as published; CPI public domain |
| What should we put on next? | [Stage Whispers, Community Theatre Seasons](https://www.stagewhispers.com.au/community-theatre/community-theatre-seasons-2026), 2017–2026 | as published |
| Mind the gap | [WGEA 2025 public data file](https://data.gov.au/data/dataset/wgea-dataset), data.gov.au | CC BY 3.0 AU |

Rebuild the processed files:

```sh
scripts/data/fetch-broadway.sh
python3 scripts/data/broadway.py  # needs data-src/raw/{grosses,pre-1985-starts,cpiai}.csv + data-src/playbill.txt
python3 scripts/data/community.py # from data-src/community-musicals.txt (run after broadway.py)
python3 scripts/data/tours.py     # from data-src/tours.txt
python3 scripts/data/wgea.py      # from data-src/wgea.txt
node scripts/build-map.mjs        # Australia outline (Natural Earth, public domain)
```

`data-src/tours.txt`, `data-src/wgea.txt`, `data-src/playbill.txt` and `data-src/community-musicals.txt` are the cleaned extracts. Playbill pages were read one week at a time in a browser with `scripts/data/playbill-collect.js` and summarised to monthly figures per production. Stage Whispers' season pages were read once per year; show titles are the italic text under each company, matched against a list of musicals (junior editions and New Zealand companies left out). AusStage records were collected through the site's own search in a browser, a year at a time, and cleaned with the rules in `scripts/ausstage-clean.js`. The WGEA extract aggregates the 2025 workforce composition file to three levels per employer (published for employers with 5,000+ staff) and per industry.
