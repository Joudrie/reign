# Notes for Claude

- **Trailers and demo animations:** follow `docs/demo/README.md`. It covers recording the live app in a
  phone on an animated stage with Playwright, leading with the Compare timeline and the animated Fates
  charts, pre-loading portraits, and encoding at 60 fps with motion interpolation. The owner liked this
  approach; reuse it.
- Build and publish: `scripts/build-site.py` builds the site. `node tests/smoke.mjs` runs the end-to-end
  checks against it. The published site lives on the gh-pages branch at https://joudrie.github.io/reign/.
- The cards are drafts: every card still needs a human fact-check.
