# multiple-stopwatches

Multiple stopwatches in one page. Runs entirely in the browser, no backend, no persistence.

## Features

- Start / stop / reset a single stopwatch or all of them at once
- 1 to 10 stopwatches, added and removed individually
- Toggle tenths (0.1s) precision on or off
- Compare any stopwatch live against another one
- Drift-free timing: elapsed time is computed from timestamps, not tick counting

## Stack

React + Vite on Cloudflare Workers (static assets). All state is in-memory.

## Development

```sh
npm install
npm run dev      # http://localhost:5173
npm test         # timer math self-check
npm run build
npm run deploy   # wrangler deploy
```

## License

MIT
