# afsunmehmani.com

Portfolio of Afsun Mehmani: a pre-rendered SvelteKit 3 static site styled with Tailwind CSS v4.

## Development

The toolchain (Node 24 and the Playwright browsers) comes from the Nix `devenv` environment:

```sh
direnv allow
npm ci
npm run dev
```

## Gates

```sh
npm run format        # write Prettier formatting
npm run format:check  # verify formatting
npm run check         # svelte-check type checking
npm run test:unit     # node:test checks for the browserless report assessment
npm run build         # build/ static output
npm run test:responsive   # Playwright overflow/broken-image scan of build/ at 7 widths (run npm run build first)
```

`npm run check:responsive` runs the same scan through the Browserless worker, which must be able to reach the site; both URLs are required:

```sh
SITE_URL=https://afsunmehmani.com BROWSERLESS_URL=https://browser.llm.giugl.io npm run check:responsive
```

## Layout

- `src/routes/` pages: `/`, `/work`, `/work/[slug]`, `/cv`, `/about`, `/contact`.
- `src/lib/data/projects.ts` project records driving the work pages.
- `static/projects/` per-project page scans, PDFs and the 15-min-city model.
- `reference/` archived Quarto portfolio and design mockups used as source material.

## Pipeline

Gitea (`peperunas/afsun`) is the source of truth; pull requests run the `ci` workflow. `main` is mirrored to the public GitHub repository `afsunnym/afsunnym.github.io`, where `.github/workflows/pages.yml` builds the site and deploys it to GitHub Pages at https://afsunmehmani.com/.
