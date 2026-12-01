# Shaker

> Cocktail sort, shaken slowly enough to watch.

Shaker sorts an array in both directions at once. The big values drift right, the small values drift left,
and the unsorted middle gets smaller with every sweep. This repo wraps that idea in a landing page, a typed
API, a Python analyst and a Java stopwatch.

## What's in the glass

| Folder | Language | Job |
| --- | --- | --- |
| `web/index.html` | HTML, CSS, JS | The page and live visualizer. Open it directly or serve it. |
| `api/sorter.ts` | TypeScript | Cocktail sort that counts comparisons, swaps and sweeps. |
| `api/server.ts` | TypeScript | Dependency-free HTTP server: `/api/sort`, `/api/plans`, `/api/waitlist`. |
| `services/analytics.py` | Python 3.10+ | Runs thousands of shuffles and compares swaps with the theoretical average. |
| `services/Benchmark.java` | Java 11+ | Times cocktail, bubble and insertion sort on a fixed seed. |
| `tests/` | TypeScript | `node:test` suite for the sorter. |

## Pour one

```bash
npm install
npm test            # run the sorter tests
npm run dev         # http://localhost:3000
npm run analytics   # python3 services/analytics.py
npm run bench       # java services/Benchmark.java
```

Production build: `npm run build && npm start`.

## API

```bash
curl -X POST localhost:3000/api/sort?steps=1 \
  -H 'Content-Type: application/json' \
  -d '{"values":[25,32,12,7,20]}'

curl -X POST localhost:3000/api/waitlist \
  -H 'Content-Type: application/json' \
  -d '{"email":"you@company.com","plan":"atelier"}'
```

`/api/sort` accepts up to 5,000 finite numbers. `?steps=1` returns every compare and swap for inputs up to 200 values.
The waitlist is held in memory, so it resets when the server restarts. Swap in a database before real use.

## Why bidirectional?

Plain bubble sort is slow when a small value sits near the end, because it moves left only one slot per sweep.
Cocktail sort sweeps backward as well, so that value travels the whole way in one pass. The worst case is still
quadratic, so treat it as a teaching tool and use your language's built-in sort in production.

## License

MIT.
