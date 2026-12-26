# Steve Zhong’s engineering portfolio

Astro and TypeScript generate a static homepage, a skill explorer and an HTML page for each project and experience. The site serves its own fonts, icons and illustrations.

## Local preview

Run these commands in PowerShell from the repository with Node.js and npm installed. Tested with Node 26.13.0.

```powershell
npm ci
npm run dev -- --host 127.0.0.1
```

Open [the local site](http://127.0.0.1:4321/). Press Ctrl+C to stop. Local previews use the same skills as the published site.


## Edit content

- Set `featured: true` in a project's Markdown file to show it on the homepage. Use `featuredOrder` to set its position, starting at 1. The full collection at `projects.html` includes every published project.
- For a featured project with a physical build, use the CAD image as the `cover` and set `hoverCover: true` on one prototype photo in `media`. The homepage swaps to that photo on hover or keyboard focus.
- Add earned certifications to `credentials` in `src/data/credentials.ts`. The skill name links the credential to projects that use that skill.

- Update the downloadable public résumé at `public/Steve-Zhong-Resume.pdf`. Keep the full copy with private contact details outside the repository.
- Project highlights in `src/data/projectHighlights.json` appear on the website and in the PDF. Edit the print layout and condensed project descriptions in `scripts/build_portfolio.py`. Each entry in `chapters` renders one page and supplies its title to the contents and the web preview. To regenerate the PDF on Windows with Segoe UI, run `npm ci` for the site's dependencies including Sharp, install `reportlab` and `Pillow` in your Python environment and put Poppler’s `pdftoppm` on your PATH. Run `python scripts/build_portfolio.py` before `npm run build`. Commit `public/Steve-Zhong-Portfolio.pdf`, `public/images/portfolio/` and `src/data/portfolioPages.json` together.
- To connect a project to one or more roles, add `roles: [frc]` or another list of role IDs to the project's Markdown frontmatter. The role and project pages link to one another automatically.
- The timeline uses `YYYY-MM` or `YYYY-MM-DD` dates in `src/data/profile.ts`. Leave a role’s end date empty for an ongoing position. A future end date draws a dashed segment.

- Put a headshot in `public/images/` and set `portrait` in `src/data/profile.ts` to a path such as `images/steve.jpg`. Leave it empty to display initials. That file also holds the intro, contact links, experience and interests.
- Use `media: []` for a text-only project. The lamp viewer uses the first two media entries for the prototype photo and perspective sketch. Use `group` on gallery entries to organize the design documentation tabs. The exploded view in `src/components/Lamp.astro` uses three aligned, 1920 × 1600 renders from the lamp GLB in `public/images/lotus/exploded-*.png`. Its numbered callouts use a 600 × 500 viewBox.
- Edit or duplicate a Markdown file in `src/projects/`. Keep each ID unique and stable. Use a quoted date for sorting, an optional display period, existing skill names and interest IDs. Set `draft: true` to omit a project. Everything in `public/` is copied to the build, so keep private files outside it.
- The first `media` entry supplies the card image unless a separate `cover` is given. TiMED uses `view` labels for its assembly tabs and an `architecture` section for the app and dispensing sequence. Keep the subject within a centered 1.45∶1 crop and add a caption. For an assembly animation, set `video` to an MP4 path relative to `public/` and include at least one image. The second image is the video poster when available. The first is the complete assembly view.
- For a 3D assembly, put a self-contained GLB in `public/models/`, add `model: models/launcher.glb` with the appropriate filename, and include a cover image. Three.js and the selected file load on demand. The current web copies use Meshopt compression. Keep the tread's “Motor Assembly” and “Inner Plate-1” node names when re-exporting so visitors can switch between the exposed track and full assembly. The lamp's opening view and material settings live in `src/scripts/cad.ts`.
- Update terms and classes in `src/data/courses.ts`. Add `true` after a course title to include it in Relevant coursework. All courses includes every entry.
- Edit disciplines and branches in `src/data/skills.ts`, add a matching description in `src/data/skillNotes.ts` and update self-ratings in `src/data/ratings.json`. When some skills have ratings, hollow nodes indicate unrated skills. Without ratings, nodes of the same depth have equal size and the Bars view counts linked projects and roles.
- Change colors and fonts in `src/styles/theme.css`. Graph category colors live in `src/data/skills.ts`.

## Check and build

```powershell
npm run check
npm run build
npm run preview -- --host 127.0.0.1
```

The publication folder is `dist/`. The default base is `/` for SteveZhong08.github.io. To preview a subpath, set `$env:SITE_BASE = '/portfolio/'` before both build and preview. Run `Remove-Item Env:SITE_BASE` and rebuild to return to the root. Rebuild to refresh the timeline’s Today marker.
