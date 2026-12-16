# afsunnym.github.io

Personal portfolio, built with [Quarto](https://quarto.org) and published to GitHub Pages.

## Local preview

```sh
quarto preview
```

## Publish

Pushing to `main` triggers the Quarto publish workflow; the site appears at
https://afsunnym.github.io/.

## Adding a project

1. Create `projects/<slug>/index.qmd` with `title`, `description`, `categories` and `date` in the front matter.
2. Drop any assets (images, HTML exports, PDFs) in the same folder and reference them relatively.
3. The listing on `projects.qmd` picks it up automatically.