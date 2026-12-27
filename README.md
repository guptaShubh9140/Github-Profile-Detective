# GitHub Profile Detective

A responsive developer analytics dashboard that turns public GitHub profiles into actionable repository, language and activity insights. Search any GitHub account, explore its open-source projects and compare developers in one interface.

[![Live Demo](https://img.shields.io/badge/Live_Demo-GitHub_Pages-146f5a?style=for-the-badge&logo=github&logoColor=white)](https://guptashubh9140.github.io/Github-Profile-Detective/)
[![Quality checks](https://github.com/guptaShubh9140/Github-Profile-Detective/actions/workflows/ci.yml/badge.svg?branch=master)](https://github.com/guptaShubh9140/Github-Profile-Detective/actions/workflows/ci.yml)
[![Deployment](https://github.com/guptaShubh9140/Github-Profile-Detective/actions/workflows/deploy.yml/badge.svg?branch=master)](https://github.com/guptaShubh9140/Github-Profile-Detective/actions/workflows/deploy.yml)

[![React 19](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Vite 7](https://img.shields.io/badge/Vite-7-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES_Modules-F7DF1E?style=flat-square&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![CSS](https://img.shields.io/badge/CSS-Responsive-1572B6?style=flat-square&logo=css&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/CSS)
[![GitHub REST API](https://img.shields.io/badge/GitHub-REST_API-181717?style=flat-square&logo=github)](https://docs.github.com/en/rest)
[![Node.js 22](https://img.shields.io/badge/Node.js-22-339933?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![ESLint](https://img.shields.io/badge/ESLint-Code_Quality-4B32C3?style=flat-square&logo=eslint)](https://eslint.org/)
[![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-CI%2FCD-2088FF?style=flat-square&logo=githubactions&logoColor=white)](https://github.com/features/actions)

**[Launch the live dashboard](https://guptashubh9140.github.io/Github-Profile-Detective/)** · [Features](#features) · [Screenshots](#screenshots) · [Getting started](#getting-started) · [Architecture](#architecture) · [Deployment](#deployment)

[![GitHub Profile Detective search interface with dark theme](docs/screenshots/home.jpg)](https://guptashubh9140.github.io/Github-Profile-Detective/)

## About the project

GitHub Profile Detective provides a single workspace for understanding a developer's public open-source footprint. It fetches public account information, repositories and activity through the GitHub REST API, processes those records in the browser and presents them through interactive charts, repository cards and a comparison table.

The application works without an account, API token or backend server. It is designed for developers, recruiters, students and anyone exploring public GitHub profiles.

## Features

| Feature | Description |
| --- | --- |
| **Profile investigation** | Search by username, @handle or GitHub profile URL. View the bio, account age, location, company and public links when available. |
| **Developer analytics** | Inspect public repository and follower counts, sampled stars earned and forks received. |
| **Language breakdown** | Visualize the primary programming languages of sampled original repositories. |
| **Activity insights** | See a 28-day UTC public-event chart and the latest returned public events. |
| **Repository explorer** | Search by repository name, description or topic, filter by language, exclude forks, sort by stars, forks, recent pushes or name, and load additional results. |
| **Profile comparison** | Compare public statistics for two GitHub accounts in a side-by-side table. |
| **Bookmarks and history** | Save profiles for later investigation and revisit or clear recent searches. |
| **Report export** | Download a timestamped JSON report containing the fetched public data and calculated summary. |
| **Responsive themes** | Switch between light and dark themes and use the dashboard on desktop or mobile. |
| **Reliable API access** | Validate input, reuse cached responses, cancel pending searches, refresh data manually and show clear errors or partial results. |

## Screenshots

These captures are from the deployed application using real public GitHub data.

### Profile analytics

Account details, repository metrics, language distribution and recent public activity.

![GitHub profile analytics showing account metrics, language distribution and a public activity chart](docs/screenshots/analytics.jpg)

### Repository explorer

Original repositories sorted by stars, with interactive search, language and sort controls.

![Repository explorer showing original repositories ranked by stars, with language and sorting controls](docs/screenshots/repositories.jpg)

### Developer comparison

Public account and sample repository metrics presented side by side.

![Comparison table for torvalds and octocat showing repositories, followers, stars and forks](docs/screenshots/comparison.jpg)

## Technology stack

| Technology | Purpose |
| --- | --- |
| React 19 | Component-based user interface and UI state |
| Vite 7 | Development server and optimized production build |
| JavaScript ES modules | Data fetching, validation, analytics and storage |
| CSS and CSS custom properties | Responsive layouts, charts and light/dark themes |
| React Icons | Consistent interface icons |
| GitHub REST API | Public profile, repository and event data |
| Fetch API and AbortController | HTTP data retrieval and cancellation |
| localStorage and in-memory cache | Device preferences, bookmarks, history and short-lived response reuse |
| Node.js test runner and ESLint | Automated logic tests and code quality checks |
| GitHub Actions and GitHub Pages | Continuous integration, static build and public hosting |

## Getting started

### Prerequisites

- Node.js 22.12 or later in the Node.js 22 series
- npm
- Git

### Run locally

```bash
git clone https://github.com/guptaShubh9140/Github-Profile-Detective.git
cd Github-Profile-Detective
npm ci
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`). No environment variables or GitHub token are required.

### Available commands

| Command | Description |
| --- | --- |
| `npm ci` | Install exact dependencies from the lockfile |
| `npm run dev` | Start the Vite development server |
| `npm run lint` | Run ESLint checks |
| `npm test` | Run the native Node.js test suite |
| `npm run build` | Generate production assets in `dist/` |
| `npm run preview` | Preview the compiled site locally after building |

## How to use

1. Enter a GitHub username, an @handle or a profile URL and select **Investigate**.
2. Review public profile details, account metrics, programming languages and recent event activity.
3. Use the repository explorer to filter by keyword or language and sort results by popularity or freshness.
4. Enter another username under **Compare developers** to inspect metrics side by side.
5. Select the bookmark icon to save a profile, or use **JSON report** to export the investigation.
6. Select **Refresh** to request current data or use the theme control to switch appearance.

## Architecture

GitHub Profile Detective is a client-side React application. The API layer retrieves and validates public records, the analytics layer transforms them into display-ready summaries, and UI components render the dashboard.

```mermaid
flowchart LR
    U[User search] --> R[React dashboard]
    R --> A[GitHub API client]
    A <--> G[GitHub REST API]
    A <--> C[In-memory cache]
    A --> M[Analytics functions]
    M --> R
    R <--> S[Browser localStorage]
    R --> J[JSON report]
```

### Project structure

```text
Github-Profile-Detective/
├── .github/
│   └── workflows/
│       ├── ci.yml                 # Lint, tests and production build
│       └── deploy.yml             # GitHub Pages deployment
├── docs/
│   └── screenshots/              # Live application screenshots
├── src/
│   ├── components/
│   │   └── GithubSearch.jsx        # Dashboard, profile, charts and comparison UI
│   ├── lib/
│   │   ├── github.js               # API client, validation and response caching
│   │   ├── analytics.js            # Aggregation, filters and date-based activity
│   │   └── storage.js              # Browser storage helpers
│   ├── App.jsx                     # Root component
│   ├── index.css                   # Styling and responsive design
│   └── main.jsx                    # React entry point
├── tests/
│   ├── analytics.test.js           # Data and aggregation tests
│   └── github.test.js              # API client tests
├── index.html
├── package.json
├── package-lock.json
└── vite.config.js
```

### GitHub API integration

All endpoints use `https://api.github.com`. Each uncached successful investigation requests the profile, then loads the repositories and public events in parallel.

| Endpoint | Data |
| --- | --- |
| `GET /users/{username}` | Public profile and account statistics |
| `GET /users/{username}/repos` | Up to 100 recently pushed public owned repositories |
| `GET /users/{username}/events/public` | Up to 100 returned public events |

Fully successful responses are cached in memory for five minutes, with a maximum of 30 cached profiles. Manual refresh bypasses the cache. If repository or event loading fails, the dashboard displays the available profile data and communicates which analytics are unavailable.

Bookmarks, preferences and recent search history are persisted locally. JSON exports include public API records, a derived summary and timestamps.

## Data scope and privacy

- Repository-derived stars, forks and language percentages describe the sampled original public repositories (excluding forks).
- Language percentages are based on primary repository language counts, not source-code volume.
- Activity covers the previous 28 UTC days using the latest public events returned by GitHub. Events may be delayed or incomplete, so the chart is not a GitHub contribution calendar.
- Unauthenticated requests are subject to GitHub API rate limits. The app displays an error and retry time when available if access is restricted.
- All investigations use public data. Bookmarks, local history and the selected theme remain in browser storage on the current device.

## Testing and continuous integration

The built-in Node.js test runner verifies username normalization, repository filtering and sorting, language aggregation, 28-day activity grouping, caching, refresh and handling API failures.

Run the quality checks locally before making changes:

```bash
npm run lint
npm test
npm run build
```

The [quality-check workflow](https://github.com/guptaShubh9140/Github-Profile-Detective/actions/workflows/ci.yml) runs automatically on pushes and pull requests.

## Deployment

The project is hosted on [GitHub Pages](https://guptashubh9140.github.io/Github-Profile-Detective/).

The [deployment workflow](https://github.com/guptaShubh9140/Github-Profile-Detective/actions/workflows/deploy.yml) runs when changes are merged into the `master` branch. It installs locked dependencies, runs linting and tests, resolves the Pages base path, builds optimized static assets and deploys the resulting artifact.

## Author

**Shubham Gupta** · [GitHub profile](https://github.com/guptaShubh9140)

Explore the project, try the live demo or [open an issue](https://github.com/guptaShubh9140/Github-Profile-Detective/issues) to report a problem or propose an improvement.
