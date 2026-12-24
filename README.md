# Steve Zhong’s engineering portfolio

Astro and TypeScript generate a static homepage, a skill explorer and an HTML page for each project and experience. The site serves its own fonts, icons and illustrations.

## Local preview

Run these commands in PowerShell from the repository with Node.js and npm installed. Tested with Node 26.13.0.

```powershell
npm ci
npm run dev -- --host 127.0.0.1
```

Open [the local site](http://127.0.0.1:4321/). Press Ctrl+C to stop. Development includes labeled sample skills and levels from `src/data/demo.ts`. To preview just the real records, set `$env:PUBLIC_DEMO = 'false'` before starting the server. Use `Remove-Item Env:PUBLIC_DEMO` to restore the default.

## Edit content

- Set `featured: true` in a project's Markdown file to show it on the homepage. The full collection at `projects.html` includes every published project.
- Add earned certifications to `profile.certifications` in `src/data/profile.ts`. The skill name links the credential to projects that use that skill.

- Update the downloadable public résumé at `public/Steve-Zhong-Resume.pdf`. Keep the full copy with private contact details outside the repository.
- To connect a project to one or more roles, add `roles: [frc]` or another list of role IDs to the project's Markdown frontmatter. The role and project pages link to one another automatically.
- The timeline uses `YYYY-MM` or `YYYY-MM-DD` dates in `src/data/profile.ts`. Leave a role’s end date empty for an ongoing position. A future end date draws a dashed segment.

- Put a headshot in `public/images/` and set `portrait` in `src/data/profile.ts` to a path such as `images/steve.jpg`. Leave it empty to display initials. That file also holds the intro, contact links, experience and interests.
- Use `media: []` for a text-only project. The lamp viewer uses the first two media entries for the prototype photo and perspective sketch. The remaining entries appear in the design notebook. The numbered callouts in `src/components/Lamp.astro` use the coordinates of the original SOLIDWORKS export in `public/images/lotus/assembly.png`.
- Edit or duplicate a Markdown file in `src/projects/`. Keep each ID unique and stable. Use a quoted date for sorting, an optional display period, existing skill names and interest IDs. The first media entry is the cover. Use a landscape image with an 8∶5 crop and update its caption. Add more entries for a gallery. Set `draft: true` to omit a project. Everything in `public/` is copied to the build, so keep private files outside it.
- Update terms and classes in `src/data/courses.ts`. Add `true` after a course title to include it in Relevant coursework. All courses includes every entry.
- Edit disciplines, branches and optional self-ratings in `src/data/skills.ts`. When some skills have ratings, hollow nodes indicate unrated skills. Without ratings, nodes of the same depth have equal size and the Bars view counts linked projects and roles. The example ratings never ship.
- Change colors and fonts in `src/styles/theme.css`. Graph category colors live in `src/data/skills.ts`.

## Check and build

```powershell
npm run check
npm run build
npm run preview -- --host 127.0.0.1
```

The publication folder is `dist/`. The default base is `/` for SteveZhong08.github.io. To preview a subpath, set `$env:SITE_BASE = '/portfolio/'` before both build and preview. Run `Remove-Item Env:SITE_BASE` and rebuild to return to the root. Rebuild to refresh the timeline’s Today marker.
