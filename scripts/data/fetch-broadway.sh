#!/bin/sh
# Downloads the TidyTuesday 2020-04-28 Broadway grosses files into data-src/raw/
set -e
mkdir -p data-src/raw
base=https://raw.githubusercontent.com/rfordatascience/tidytuesday/master/data/2020/2020-04-28
for f in grosses.csv cpi.csv pre-1985-starts.csv; do curl -sSL -o "data-src/raw/$f" "$base/$f"; done
