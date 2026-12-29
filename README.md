# time-i-gram Application Gallery

[Open the interactive gallery](https://jku-vds-lab.at/application-gallery-t-i-g/)

A single-page Astro gallery with 30 interactive examples. Six usage cases showcase the paper figures and eleven additional examples include the full LifeLines2 and Event-Aligned Time Series views. The 13 timeline examples cover 10 designs from [Brehmer et al.](https://timelinesrevisited.github.io/), including three additional concentric-ring variants.

## Run locally

Use Node.js 22.23.4 or newer and install the locked dependencies with `npm ci`.

```sh
npm run dev -- --background
npm run dev -- status
npm run dev -- stop
```

Open the URL printed by Astro. Build with `npm run build` and serve the generated `dist/` directory over HTTP. The production preview is available with `npm run preview`.

## GitHub Pages

The [deployment workflow](.github/workflows/pages.yml) publishes the Astro build on pushes to `main` or via **Actions → Deploy gallery to GitHub Pages → Run workflow**.

The workflow obtains the site origin and base path from GitHub Pages. To test a project subpath locally, use the same URL for both commands and visit the path printed by Astro.

```sh
PAGES_URL=https://jku-vds-lab.at/application-gallery-t-i-g/ npm run build
PAGES_URL=https://jku-vds-lab.at/application-gallery-t-i-g/ npm run preview
```

With no `PAGES_URL`, local development and builds use the site root.

## Using the gallery

Select a thumbnail to open its JSON and visualization. Use Run (Cmd/Ctrl + Enter) to apply edits or Reset to restore the original. Copy JSON and Download JSON use the current editor contents. Edits are temporary. Each original example has a direct link, such as `/#who-flu-period`.

The gallery serves fonts, thumbnails, the renderer and JSON locally. The Beijing and novelists examples use [local CSVs](public/data/SOURCES.md). The editor resolves their paths against the specification URL so copied and downloaded JSON contains absolute URLs. Charts that fetch external datasets require network access. The renderer runs in a separate frame so changing examples releases the previous chart.

### Influenza comparisons

- Open `/#influenza-coordinates` to compare weekly detections by calendar date, by ISO week within a season and by weeks from each seasonal peak.
- Open `/#influenza-layouts` to compare absolute and periodic time in linear and circular layouts.

Both examples use three complete U.S. seasons from 2011/12 to 2013/14. Each starts in ISO week 40. Data from WHO FluNet, with acknowledgement to the U.S. National Influenza Centre. The JSON files reference the same pinned CSV as the contribution example.

### Sunspot Activity

Open `/#sunspots` and choose 5 months, 5 years or 15 years. Each button edits just the interval in the x domain. The full daily series is in the collapsible values array. The specification averages observations by week, month or year at thresholds of 1 and 10 years.

Clette & Lefèvre (2015), [SILSO Sunspot Number V2.0](https://doi.org/10.24414/qnza-ac80), WDC-SILSO, Royal Observatory of Belgium, Brussels. The 2010–2024 daily extract is covered by [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/).

## Maintaining the examples

- Register each example in `src/gallery.ts`. Its identifier matches the file stem in `public/specs/` and `src/assets/charts/`.
- Original exports come from the time-i-gram project's `docs/examples-export/` (scenarios, other, timeviz), `docs/paper-figures/fig4a/`, `examples/contribution/` (stacked layout) and `examples/influenza/` (combined specs and renders).
- The timeline filenames encode representation, scale and layout. The corresponding pictograms are in `src/components/Classification.astro`.
- Charts use [time-i-gram](https://github.com/vanessastoiber/time-i-gram), built on [Gosling](https://gosling-lang.org/). See `public/time-i-gram-LICENSE.txt`. Data sources retain their respective attribution and usage terms.
