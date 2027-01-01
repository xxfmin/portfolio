# Performance harness

Compares two production builds under mobile throttling and checks that they look and behave the same. It has its own dependencies, so the site's `package.json` stays clean.

Run `npm install` here, and `npm run build` in each checkout you want to compare. Chromium comes from the Playwright cache. Set `CHROME_PATH` to use another build.

| Command | What it does |
|---|---|
| `node ab.mjs <old> <new> [--n 8] [--routes /,/about]` | Alternating cold loads, with median, range and rank-sum p for each metric |
| `node inp.mjs <old> <new>` | Scripted interactions at 4x CPU throttling |
| `node lh.mjs <out.json> <dir> [dir]` | Mobile Lighthouse with applied throttling |
| `node ratio.mjs <dir>` | Fails when an image or video declares the wrong aspect ratio |
| `node parity.mjs capture <dir> out/<name>` | Screenshots, entrance frames, hover states and interaction results |
| `node parity.mjs compare out/<a> out/<b>` | Fails on any differing pixel or interaction |

Run timing commands one at a time on an idle machine. `baseline.json` was recorded at 1e465e6, before any change.
