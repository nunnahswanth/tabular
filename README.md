# Tabular

[Open Tabular ↗](https://tabular-haswanth.vercel.app)

Explore a CSV with grouped bar charts, row search and downloadable JSON summaries.

In the sample, grouping revenue by market combines two Singapore rows into **11,760**.

## Try it

Choose a file with a header row. Select a group and a numeric measure or row count. Search narrows the source rows before aggregation.

## Run locally

Open `index.html` in a modern browser or serve the repository root with Python 3.

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

Visit [localhost:8080](http://localhost:8080). No install or API keys required. To run the logic tests with Node 22 or later, use `node --test test.js`.

## Limits

UTF-8 comma-separated files up to 2 MB, 20,000 rows and 100 columns. The chart shows up to ten groups by value. Bar lengths use absolute values and negative amounts appear red. Export includes every matching group.

**Status** · Working browser app. Inputs stay in this tab.

**License** · All rights reserved.
