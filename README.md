# watchreel

[![Netlify Status](https://api.netlify.com/api/v1/badges/2401602c-35fe-4bff-adcf-78cb4898e4a9/deploy-status)](https://app.netlify.com/sites/watchreel/deploys)

## Project setup
```
npm install
```

Copy `.env.example` to `.env` and add a TMDB API read access token.

| Variable | What it does |
|---|---|
| `NUXT_TMDB_TOKEN` | TMDB API read access token. Only the server uses it. `VUE_APP_TMDB_API_TOKEN` and `NUXT_PUBLIC_API_TOKEN` also work. |
| `NUXT_PUBLIC_GA_ID` | Google Analytics 4 ID (`G-...`). Analytics is off without one, and loads only after a visitor agrees. |

In Google Analytics, turn off "Page changes based on browser history events" under Enhanced measurement. The site sends its own page views, without the query, because shared links list someone's movies.

### Compiles and hot-reloads for development
```
npm run dev
```

### Compiles and minifies for production
```
npm run build
```

### Runs the unit tests
```
npm test
```
