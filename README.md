# NExRT Store: Frontend

Starter frontend for the e-commerce use case: product catalog, search/filter,
cart drawer with quantity controls, and loading / empty / error states.
Backend integration is mocked for this task.

## Tech stack

- React 18+ with TypeScript, built with Vite
- Tailwind CSS (via `@tailwindcss/vite`)
- Zustand: cart state
- TanStack Query: data fetching and loading/error state
- Vitest + Testing Library: tests

## Requirements

- Node.js 18 or newer (`node -v`)

## Local setup

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually http://localhost:5173).

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Type-check and create a production build in `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run typecheck` | Run the TypeScript compiler without emitting files |
| `npm test` | Run Vitest in watch mode |
| `npm run test:run` | Run all tests once (use this in CI) |

## Trying the different states

The product API is mocked in `src/api/products.ts` (700 ms delay).
Add a query string to see other states:

- `http://localhost:5173/?mock=error` shows the error state with a retry button
- `http://localhost:5173/?mock=empty` shows the empty catalog state
- No query string shows the normal catalog (after a loading skeleton)

## Project structure

```
src/
├── api/products.ts        # Mocked API (swap for fetch() later)
├── components/            # Header, SearchFilters, ProductCard, CartDrawer, States
├── data/products.ts       # Dummy product data
├── store/cartStore.ts     # Zustand cart store
├── types.ts               # Shared TypeScript types
├── App.tsx                # Page composition and filtering
└── *.test.ts(x)           # Tests
```

## Accessibility notes

- Semantic elements: `header`, `main`, `search` form, `article`, `aside`, lists
- All controls are real `button` / `input` / `select` elements with labels
- Icon-style buttons have descriptive `aria-label`s (e.g. "Increase quantity of Backpack")
- Loading uses `role="status"`, errors use `role="alert"`
- Cart drawer: focus moves into it on open, Escape closes it and focus returns to the Cart button
- Visible focus outlines on all interactive elements

## Out of scope

Authentication, payments and backend checkout are intentionally not implemented.
