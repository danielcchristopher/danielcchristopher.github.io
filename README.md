# Daniel Christopher Portfolio

A statically exported Next.js portfolio configured for GitHub Pages.

## Local development

```bash
npm install
npm run dev
```

Run the full validation before pushing:

```bash
npm run check
```

## GitHub Pages deployment

1. Push the project to the repository's `main` branch.
2. In GitHub, open **Settings → Pages**.
3. Set **Source** to **GitHub Actions**.

The included workflow deploys automatically. It uses `/` for a user-site
repository such as `danielcchristopher.github.io`, and automatically adds the
repository name as the base path for a project site.

## Current presentation

The shared portfolio shell, cover framing and interaction styles live in
`app/portfolio.css`. The homepage composition uses `app/plain-home.css`.
The blue gradient theme, pointer light and scroll progress line are part of
the portfolio’s visual identity. Barlow Semi Condensed sets shared headings,
with IBM Plex Sans for body text and navigation. The pointer light follows the visitor’s
motion and pointer preferences.

### Project cover standard

- Give each cover one job. A visitor should be able to see what was made,
  what was found or what decision the work supported before opening the case.
- Lead with the most relevant visual. Use a real photograph or a readable
  piece of the working project when available. For analysis, draw the finding
  or method from documented evidence and use only the labels needed to read it.
- Name the source and scope in the caption. Label generated concept art,
  reconstructed figures, simulated data and coursework. Keep original
  evidence available in the case wherever it can be published. Route planner
  assessment records stay private.
- Reuse `ProjectVisual` and `EvidenceFrame` across the homepage, project grid
  and case openings. Check that the visual reads at 390px, fits at 320px and
  works in both themes. Make interactive previews respond to touch and
  keyboard input.

The review and verification record is in
`docs/portfolio-audit-2026-11-07.md`.
The subsequent visual direction and verification are recorded in
`docs/portfolio-art-direction-2026-11-07.md`.
