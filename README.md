# Talal Halawi — portfolio

A first version of Talal's portfolio, built with React and Vite. Project content and media are intentionally separated from the templates. No 3D runtime is included; the homepage avatar area is a temporary placeholder and the site works without it.

## Run locally

Requires Node.js 20.19+ or 22.12+.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite (normally **http://127.0.0.1:5173/**) in Chrome. The site reloads when files change. To check a production build:

```sh
npm run build
npm run preview
```

Open the URL printed by the preview command in Chrome. Stop either server with `Ctrl+C`.

## Open with Live Server

The workspace configures Live Server to serve `dist/`, because browsers cannot run the React JSX source directly. Run `npm run build` once, then right-click the root `index.html` and choose **Open with Live Server** (or click **Go Live**). Restart Live Server if it was already running when the settings changed.

For updates while editing, run **Tasks: Run Task → Watch portfolio for Live Server** in VS Code, or `npm run build:watch` in a terminal. VS Code can also start that task when this folder opens if you allow automatic tasks. The watcher rebuilds `dist/`, and Live Server reloads the page. Live Server's `index.html` fallback supports direct project routes. `npm run dev` remains available for Vite's faster development preview.

## Update content

- `src/data/projects.js` holds the projects, lab entries, contact destinations and CV link. Reorder entries in `projectEntries` to change the project order; displayed numbers update automatically. Replace pending copy as details are confirmed.
- `src/data/practice.js` holds the homepage designer statement (two columns, each with two text blocks) and the About page's introduction, practice and background text.
- Set a project's `walkthrough` or `externalLink` to a real URL to display its link. Set contact values to real destinations; placeholders are displayed until then.
- Each project has a separate `coverImage` for its full-screen homepage and Work cover. Put an optimized image in `public/media/` and set, for example, `coverImage: '/media/the-pale-cover.jpg'`. These decorative covers crop to fill the screen; the case-study hero is configured separately via `media`. Each cover's composition is selected by its `visual` value, with styles in `src/styles.css`.
- Put optimized media in `public/media/` and set a project's or lab item's `media` to, for example, `{ type: 'image', src: '/media/project.jpg', alt: 'Description of the image' }` or `{ type: 'video', src: '/media/project.mp4', alt: 'Description of the video' }`. Videos have playback controls and do not play automatically. Use an external walkthrough link for longer videos. The existing large video files in the workspace are not automatically included in the site. Export web-optimized versions before adding them to `public/media/`.
- `src/components/Media.jsx` controls the shared project media presentation. The full-screen homepage avatar placeholder is the `avatar-stage` element in `src/App.jsx`; replace it with the real avatar video or scene when ready, keeping the name and navigation layers visible and readable. The current layout does not depend on a 3D library.
- `src/App.jsx` contains page templates and routes; shared navigation and project listings live in `src/components/`. Visual styling is in `src/styles.css`.

The site uses client-side routes. If deployed later, configure the host to serve `index.html` for unknown paths so direct project links work. No deployment is configured.
