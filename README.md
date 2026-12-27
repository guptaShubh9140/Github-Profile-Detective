# GitHub Profile Detective

A responsive developer analytics dashboard for investigating public GitHub profiles using React 19, Vite, the GitHub REST API and native browser APIs.

## Live demo

[Open GitHub Profile Detective](https://guptashubh9140.github.io/Github-Profile-Detective/)

The site is hosted on GitHub Pages and automatically redeploys when changes are merged into `master`.

## Features

- Search a GitHub username, @handle or profile URL.
- Inspect account information, followers, public repositories and repository-derived stars and forks.
- Explore repositories by keyword, topic, language, popularity and recent updates.
- Visualize primary programming languages and recent public events across 28 UTC days.
- Compare public profiles side by side.
- Bookmark profiles and revisit recent searches with local storage.
- Export a timestamped JSON investigation and switch between light and dark themes.
- Five-minute bounded in-memory API caching, manual refresh, request cancellation and graceful partial-failure handling.

## Get started

Use Node.js 22 (22.12 or later).

```sh
npm ci
npm run dev
npm run lint
npm test
npm run build
```

Open the Vite URL printed in your terminal. No API key or sign-in is required.

## Data and privacy

The dashboard uses unauthenticated GitHub REST requests. GitHub limits public requests, so repeated searches may be temporarily restricted. The first 100 recently pushed public owned repositories and up to 100 public events are retrieved per profile. Stars, forks and language percentages describe sampled original repositories (excluding forks). Language percentages measure primary repository language counts, not lines of code. The activity chart covers public events returned by GitHub, which can be delayed or incomplete. It is not a contribution calendar.

Bookmarks, theme and recent searches are saved on the current device. Exported reports contain only public API data obtained during the investigation.

## Architecture

- `src/lib/github.js` — API validation, requests, cache and partial failure handling
- `src/lib/analytics.js` — pure functions for language aggregation, repository sorting and activity grouping
- `src/lib/storage.js` — resilient local persistence
- `src/components/GithubSearch.jsx` — profile, analytics, repository explorer and comparison UI
- `tests/` — Node.js native test runner for data and API logic
