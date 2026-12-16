# Session state — afsunnym.github.io portfolio

Resume point for the next session.

## Where things stand

- Site lives at `/Users/afsunmehmani/Documents/github portfolio/afsunnym.github.io`
  (Quarto 1.5.57, theme cosmo, renders clean with `quarto render`).
- GitHub: logged in as `afsunnym` via `gh auth login` (scopes now include `workflow`);
  repo `github.com/afsunnym/afsunnym.github.io` exists (public, created by `gh repo create`),
  remote `origin` set, local branch `main`.
- **Not pushed yet.** `git push` is default-denied by the git-guard: the user must type
  `/git-allow` first, then one push passes. Last attempt was blocked before any push landed.
- **GitHub Pages not enabled yet.** After the push: enable Pages with source = GitHub Actions
  (`gh api -X POST repos/afsunnym/afsunnym.github.io/pages -f build_type=workflow`),
  then verify the workflow `.github/workflows/quarto-publish.yml` goes green and the site
  serves at https://afsunnym.github.io/.

## Commits (local, in order)

- 905f0c1 add Quarto site: about, projects listing, 15-minute city page
- 7d229d1 add NetLogo 15-minute city HTML export (5.8 MB, needed /review-allow — over the
  1500-line review ceiling)
- 05df8e3 four category folders under `projects/`
- 19753aa seven project pages from the 2026 portfolio PDF
- 3e6fb3f render portfolio sheets as local image galleries
- 4cf8f6d swap image grids for facing-page flipbooks
- adf4ffc emit flipbook markup as raw HTML blocks

## Site structure

- `index.qmd` — about page, drafted from `CV 2025_AfsunMehmani.pdf`; buttons for CV and
  portfolio downloads.
- `projects.qmd` — grid listing, `contents: projects/**/*.qmd`, category filter.
- `projects/architectural-projects/` — upon-music-center, ministry-of-taxes,
  shusha-hotel-complex, zagulba-resort (each with `img/` page renders).
- `projects/urban-design-projects/` — amirjan-settlement, diriyah-gate-ii, azikh-village.
- `projects/spatial-data-science/15-min-city/` — the NetLogo model embedded in an iframe,
  plus `15-min-city_protocol.pdf` (ODD protocol).
- `assets/CV.pdf`, `assets/arch-portfolio-2026.pdf` (14 MB compressed copy; the 90 MB
  original is too big for GitHub).
- `include-in-header.html` — flipbook CSS + JS injected site-wide (control bar built at
  runtime so it exists in one place).

## Flipbook

- Sheets rendered from the compressed portfolio PDF at 144 DPI JPEG (40 images, 6.3 MB),
  paired even/odd as facing spreads, arrows + keyboard navigation.
- Markup must stay inside a fenced ```` ```{=html} ```` raw block — plain HTML tags get
  swallowed into `<pre><code>` by Pandoc.

## Outstanding

- Push + enable Pages (needs `/git-allow`).
- The user said they will supply more content per category folder later.
- Project descriptions are paraphrases of their own portfolio prose — they still owe a
  review of `projects/**/index.qmd`.
- Commit-review quirks seen this session: transient `verdict-missing` failures (retry works),
  a 1500-line per-commit ceiling (big files need `/review-allow`), Conventional Commits
  subjects required, and duplicative markup is rejected (rule 2).