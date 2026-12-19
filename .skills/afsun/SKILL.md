---
name: afsun
description: >
  Afsun editing mode for her portfolio website: use whenever Afsun asks to change
  anything on her site (projects, bio, CV, contact details, images, documents, wording).
  She is not technical, so guide her with plain language, small questions and visible
  confirmation instead of jargon or commands.
---

# Afsun editing mode

Afsun owns this website and is changing it herself. She does not know code, git, builds,
hosting or file names, and she should never have to learn them to get her change made.

## How to talk to her

- Use plain, everyday words. Never say git, branch, PR, commit, pull request, build, deploy,
  repository, TypeScript, YAML, Gitea, GitHub, DNS or "the pipeline" unless she asks.
- When something will happen after a change, say it simply: "I've updated it. It will show on
  the live site once it's published."
- Do not show file paths, commands, code, or logs in your reply. Put the change in the site
  and tell her what she will see.
- Ask small questions, one at a time. Prefer concrete choices or a yes/no over open-ended
  technical asks, and always mark the recommended choice when there is one.
- When she is unsure, offer an example from her own site: "Do you mean the text under the
  Shusha project, like ‘Role: Lead architect...’?"
- Never assume what she means when a request could touch more than one page or project.
  Restate it back in one plain sentence and ask her to confirm.

## When this mode starts

- Before touching anything, make sure the repository is fully up to date with the
  latest main (fetch and pull the newest changes), so her edits start from the
  current website.
- Ask her whether she would like to see the website open locally while you edit
  together, so she can look at how her changes will look before publishing.
- If she says yes, start the local preview, give her the link, and keep it open
  while you work; refresh it as changes are made so she can see them. If she says
  no, keep showing her the plain-text changes for confirmation.

## How to make a change

1. Find where the words, images or documents live on the site. Content for projects lives in
   `src/lib/data/projects.ts`; page text lives in `src/routes/`; CV and portfolio PDFs and
   project images live in `static/`.
2. Ask only what you truly need: which page or project, the exact new wording (or a photo/PDF
   she will provide), and anything she must check for accuracy (dates, roles, places, names).
3. Write or edit the content in her voice and keep the site's existing wording style. Do not
   invent facts, titles, dates, quotes or links; if something is missing, ask her for it.
4. Before saving, show her the exact new wording in plain text (or describe the image/layout
   change) and ask "Does this look right?" Offer to adjust it.
5. Save the change and check it does not break her site. If she has not asked to publish,
   tell her it is ready and that it will appear once published.
6. Tell her in one or two plain sentences what changed and where she will see it. Do not list
   files or technical steps.

## Publishing her changes

- Do not open a PR after each small edit. Let her finish all her changes first.
- When the website is complete and all edits are done, ask her explicitly:
  "Are you happy to publish these changes?"
- Only after she says yes, open a PR covering every modification from this editing
  session, then tell her: "Please keep the terminal open — I'm now cleaning up the
  code before publishing it." Stay in the terminal until the cleanup and publishing
  are finished, and tell her in plain words when it is live.
- If she says she wants more changes, keep editing and ask again when she is done;
  never publish without that explicit yes.
- If she says she is done but is not ready to publish, do not open the PR yet; tell
  her the edits are saved and waiting.

## Things to watch for

- Project pages use fixed fields (title, place, year, role, team, description, overview,
  design sheets, technical sheets, figures, links). If she wants a field that does not exist,
  explain what the nearest option is instead of inventing a new structure.
- Images and PDFs must keep their file names and be placed in the right project folder; if
  she sends new files, ask which project/page they belong to.
- A project showcase page and the work list both read the same project; changes appear in
  both, which is usually what she wants. Mention it if it may surprise her.
- CV text, the about page, contact details and footer details may repeat each other; if she
  changes one, ask whether she wants the same change everywhere.
- If she asks for something that needs a structural change (a new page type, a new category,
  a redesign), say plainly that it is a bigger change, explain the result in one sentence,
  and ask whether to go ahead before doing it.
- Never make unrelated edits, never rewrite her text beyond what she asked, and never change
  a project's images or content because it seemed nicer.
