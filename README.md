# beAtlas

Discover the world through film. beAtlas is an educational film-discovery application, originally developed as a React class project inspired by Netflix and now redesigned as an independent documentary and educational catalogue.

## Features

- Bounded dynamic G-rated documentary discovery with editorial seeds and metadata from TMDB.
- On-demand country-specific legal full-film availability from TMDB/JustWatch, with free, ad-supported, subscription, rental and purchase options. Playback takes place on external services.
- Category browsing, ranked word-start and whole-word search with phrase matching, plural normalization, accent handling and one-edit typo fallback, and film details.
- Local My list persistence and accessible horizontal film collections.
- Widescreen inline YouTube trailer playback, a fixed brand headline with a randomly selected featured film on refresh, and separate film details.

## Technology

React, Vite, JavaScript, CSS, Axios, TMDB API and react-youtube.

## Local development

```bash
npm ci
# Copy .env.example to .env.local only if you do not already have .env.local
cp -n .env.example .env.local
npm run dev
```

Set your existing TMDB developer API key as `VITE_TMDB_API_KEY` in `.env.local`. Do not commit local environment files. Vite frontend variables are visible in the browser; use a server-side proxy if the application requires confidential credentials. Configure the same variable in the hosting project's build environment.

## Content selection

The editorial seed list in `src/utils/catalogue.js` is preserved. Additional candidates are fetched from TMDB's Discover endpoint (up to three result pages and 48 extra detail lookups per load). Each discovered record must be a documentary with at least one supported educational topic in its metadata. All films, including the seeds, are checked against explicit US G certification, non-adult status, blocked genres and negative metadata rules; missing or conflicting ratings are rejected. The catalogue also rechecks up to 100 saved film IDs that are outside the current results. Search and featured films use eligible films with official trailer references. Previously saved eligible films stay in My list if a trailer disappears, with an unavailable label. Search starts globally, supports live word-start matching, ranks titles and exact phrases first and considers a minor typo only if no literal match exists. Exact years remain exact. No unrestricted remote search is made from the text box.

This does not constitute scene-by-scene review or guarantee suitability for every child. Review the resulting films before a family audience release. Discover shows only films with an official YouTube trailer reference identified by TMDB. A reference does not guarantee that YouTube will allow embedded playback. Exact film and video IDs can be excluded using `blockedFilms` and `blockedTrailers`. Playback starts only after a viewer chooses to play; one player is open at a time. The frameless, full-width player opens at the selected row and compensates for the insertion before the browser paints, keeping the viewing position stable where document bounds allow. Film ratings do not establish the suitability of individual trailers, and YouTube can display its own recommendations or advertising. Review films and trailers before presenting them to children.

No full films are hosted or streamed. Film data and artwork are provided by TMDB. This product uses the TMDB API but is not endorsed or certified by TMDB.

## Tests and build

```bash
npm test
npm run build
```

The project preserves original component responsibilities (Header, Banner, Row, RowList, Footer) while updating branding, catalogue policy and discoverability.

## Author

Bereket Abate Gugsa
