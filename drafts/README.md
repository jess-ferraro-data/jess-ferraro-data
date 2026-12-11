# Parked stories

Not built or linked from the site. Files outside `app/` are not routed by Next.js.

## What should we put on next? (parked Dec 2026)

Community theatre story built from Stage Whispers' Community Theatre Seasons pages, 2017–2026 (`data-src/community-musicals.txt`, `scripts/data/community.py`). Parked because the source misses some productions; revisit with more data sources.

To bring it back:

1. Move `drafts/what-should-we-put-on-next/` to `app/stories/what-should-we-put-on-next/`.
2. Move `community.json` from that folder to `public/data/`, and point the output path in `scripts/data/community.py` back to `public/data/community.json`.
3. Add the story entry back to `lib/stories.js` (label "Community theatre · Scraped data") and its source row to the main README.
