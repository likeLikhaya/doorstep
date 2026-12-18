# Doorstep: building video reviews

A mobile-first web app where renters browse short video reviews of apartment buildings, filter them, see them on a map and post their own review.

It is a portfolio project built with **Next.js (App Router), React 19, TypeScript, Tailwind CSS 4, Leaflet, Recharts, Vitest and React Testing Library**. All buildings, people and reviews are made up, and the video clips are generated placeholders.

**Live demo:** _add your Vercel link here_

## What you can do

- **Browse a feed** of buildings as cards, with rating, rent and number of video reviews.
- **Search and filter** by text, area and minimum rating, and sort by rating, review count or rent. The search box waits until you stop typing before it calls the API (debouncing).
- **Switch between list and map** on a phone. On a laptop the list and map sit side by side.
- **Open a building page** with facts, amenities, a rating breakdown chart and its video reviews.
- **Watch a review** in a modal that works with a keyboard and a screen reader.
- **Write a review** in a form with validation and an optional video file. Reviews are kept in the browser tab only.

## Loading, empty and error states

The feed reads from a small mock API at `/api/buildings`, which waits half a second so the states are easy to see:

| State   | How to see it                                         |
| ------- | ----------------------------------------------------- |
| Loading | Load the home page: skeleton cards appear first.      |
| Empty   | Search for something that doesn't exist, like `xyz`.  |
| Error   | Open `/?fail=1`, then press **Try again** to recover. |

## Accessibility

- Every form control has a visible label. Errors are linked to their field with `aria-describedby`, the field is marked `aria-invalid`, and focus moves to the first problem.
- The modal moves focus inside when it opens, keeps Tab inside, closes on Escape and returns focus to the button that opened it.
- Star ratings read as "4.5 out of 5 stars" instead of five icons.
- The result count is announced with `aria-live` after each search.
- The rating chart has a hidden table with the same numbers for screen readers.
- A "Skip to content" link, 44px tap targets and visible focus outlines throughout.

## Project structure

```
src/
  app/
    page.tsx                 Home page with the feed
    buildings/[id]/page.tsx  Building page, built statically for each building
    api/buildings/route.ts   Mock API with filtering, sorting and a forced error
  components/
    ui/                      Shared pieces: Button, Field inputs, Modal, RatingStars, Skeleton, StateMessage
    BuildingFeed.tsx         Filters, list/map switch and the three feed states
    BuildingCard.tsx         One building in the feed
    BuildingsMap.tsx         Leaflet map (browser only)
    ReviewSection.tsx        Review list, video modal and "Write a review"
    ReviewForm.tsx           Form with validation
    RatingChart.tsx          Recharts bar chart of the rating breakdown
  hooks/
    useBuildings.ts          Fetches from the API and returns loading / error / success
    useDebouncedValue.ts     Delays the search text
  lib/
    buildings.ts             Pure helpers: average rating, filtering, sorting, formatting
    types.ts                 Shared TypeScript types
  data/buildings.ts          Mock data
```

## Run it locally

You need Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Scripts

| Command                | What it does                                 |
| ---------------------- | -------------------------------------------- |
| `npm run dev`          | Start the development server                 |
| `npm run build`        | Production build                             |
| `npm test`             | Run the unit and component tests once        |
| `npm run test:watch`   | Run tests again on every save                |
| `npm run typecheck`    | Check types with TypeScript                  |
| `npm run lint`         | Lint with ESLint                             |
| `npm run format:check` | Check formatting with Prettier               |
| `npm run check`        | Types, lint, formatting and tests in one run |

GitHub Actions runs the same checks and a production build on every push and pull request (`.github/workflows/ci.yml`).

## Tests

16 tests across 5 files, written with Vitest and React Testing Library:

- `lib/buildings.test.ts`: average rating, rating breakdown, search, area and rating filters, sorting without changing the original list.
- `components/BuildingFeed.test.tsx`: loading then results, the empty state, the error state with a working **Try again**, and that the chosen area is sent to the API. `fetch` is mocked.
- `components/ui/Modal.test.tsx`: focus moves in, Tab wraps around, Escape closes, focus returns to the trigger.
- `components/ReviewForm.test.tsx`: errors are shown, linked and focused; a valid review is submitted.
- `components/ui/RatingStars.test.tsx`: the screen reader label.

## Deploy to Vercel (free)

1. Push this repository to GitHub.
2. Sign in at [vercel.com](https://vercel.com) with GitHub and choose **Add New → Project**.
3. Import the repository. Vercel detects Next.js, so keep the default settings and press **Deploy**.

No environment variables or API keys are needed. The map uses free OpenStreetMap tiles.

## Choices I made

- **Leaflet instead of Google Maps** so the demo runs without an API key or billing account. The map component is isolated, so swapping in Google Maps would only change `BuildingsMap.tsx`.
- **A hand-built modal** instead of a library, to show how focus management works.
- **A mock API route** rather than importing the data straight into the page, so the feed handles real network states (loading, errors, cancelled requests).
- **Static building pages** with `generateStaticParams`, because the data doesn't change between deploys.

## Next steps

- Keep filters in the URL so a search can be shared.
- Upload videos to storage and save reviews in a database.
- Add Playwright end-to-end tests for the main flows.
