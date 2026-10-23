# Dev Rajput — Portfolio

A responsive, single-page portfolio for Dev Rajput, a first-semester B.Tech Computer Science and Engineering (AI) student. Built with React, Vite, JavaScript, and Tailwind CSS, with custom CSS for the editorial layout and motion.

## Run locally

Use Node.js 18 or newer, then run:

```sh
npm install
npm run dev
```

Vite prints the local URL in the terminal. To make a production build:

```sh
npm run build
npm run preview
```

## Update the content

- Edit `src/data/portfolio.js` for the name, education, links, skills, and project content.
- The GitHub contact link points to `https://github.com/rajputdev90`.
- PocketTrack links to its source at `https://github.com/rajputdev90/PocketTrack` and live site at `https://pocket-track-nu.vercel.app/`.
- No portrait is currently shown. Add a real photo later if Dev wants one.
- The three numbered future cards are concepts and are intentionally labeled as not built.
- Replace the title and Open Graph metadata in `index.html` if the portfolio is published at a custom domain.

## Deploy

The site deploys to GitHub Pages through the workflow in `.github/workflows/deploy.yml`. Push to `main` to publish updates. The site URL will be `https://rajputdev90.github.io/dev-rajput-portfolio/` once GitHub Pages is enabled for the repository. No environment variables or backend are needed for the portfolio itself.

For local development, Vite uses `/` as its base path. GitHub Actions switches to the repository path automatically when it builds the Pages version.
