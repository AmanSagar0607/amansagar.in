<p align="center">
  <img src="./public/images/readme-banner.png" alt="Aman Sagar portfolio banner" />
</p>

# amansagar.in

<p align="center">
  <a href="#readme">README</a> ·
  <a href="#code-of-conduct">Code of conduct</a> ·
  <a href="#mit-license">MIT license</a>
</p>

<p align="center">
  <a href="https://amansagar.in">Live site</a> ·
  <a href="https://github.com/AmanSagar0607/amansagar.in">GitHub repository</a>
</p>

<p align="center">
  <a href="https://github.com/sponsors/AmanSagar0607">
    <img
      src="https://img.shields.io/badge/Sponsor-GitHub%20Sponsors-30363D?style=flat-square&logo=githubsponsors&logoColor=EA4AAA"
      alt="Sponsor on GitHub Sponsors"
    />
  </a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/next.js-15.5-black?logo=nextdotjs" alt="Next.js" />
  <img src="https://img.shields.io/badge/typescript-5.x-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/mdx-enabled-000000?logo=mdx" alt="MDX" />
  <img src="https://img.shields.io/badge/tailwindcss-v4-38B2AC?logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/shadcn-ui-111827?logo=shadcnui&logoColor=white" alt="shadcn/ui" />
</p>

<p align="center">
  <img src="https://img.shields.io/github/stars/AmanSagar0607/amansagar.in?style=flat&label=Stars" alt="GitHub stars" />
  <img src="https://img.shields.io/github/forks/AmanSagar0607/amansagar.in?style=flat&label=Forks" alt="GitHub forks" />
  <img src="https://img.shields.io/github/last-commit/AmanSagar0607/amansagar.in?style=flat&label=Last%20commit" alt="Last commit" />
</p>

![Repobeats analytics image](https://repobeats.axiom.co/api/embed/8fb16e60f10775eadf113e3bb515849e2cc60449.svg "Repobeats analytics image")

The portfolio of Aman Sagar, a design and product engineer. Built with Next.js, TypeScript, Tailwind CSS and MDX, with an admin area for editing content.

Use it as a reference, a fork, or a starting point for your own portfolio.

## What's inside

- **Work wall:** products, design work, writing and photos in one grid, with a tab for each. The first tab shows every product and a few of the rest.
- **Product and design engineering:** two entry points in the intro that open the matching tab.
- **Two layouts:** the wall, or a single column of plain lists (press `L`).
- **Themes:** system, light, dark and sky (press `D`), plus optional snow.
- **Plain-text view** and `llms.txt` for AI agents and text-only reading.
- **Content:** MDX writing, projects, skills, apps, a learning journal at `/journey` and `/achievements`.
- **Admin area** at `/admin` for settings and content.
- **Two designs:** `studio` (default) and `classic`. Switch in admin Settings, or set `SITE_DESIGN` locally.

## Tech stack

- Next.js (App Router), React, TypeScript
- Tailwind CSS, shadcn/ui, Radix UI, Motion
- MDX and Tiptap for writing
- Supabase for content, Upstash Redis, Cloudflare R2 and Cloudinary for media
- Jest and Testing Library

## Getting started

```bash
git clone https://github.com/AmanSagar0607/amansagar.in.git
cd amansagar.in
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Fill in `.env.local` for the services you want to use; `.env.example` lists the variables.

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build for production |
| `npm run lint` | Lint `src` |
| `npm run typecheck` | Check types |
| `npm test` | Run the tests |

## Make it yours

Replace the profile details, links, images and projects with your own, mostly through the admin area. The studio intro defaults live in `src/lib/studio-copy.ts`, the studio components in `src/components/studio/`, and writing in `src/content/posts/`.

## Docs

- [Journey architecture and publishing guide](docs/journey-implementation.md)
- [Spotify setup](docs/spotify.md)

## Contribute

Contributions are welcome if you want to improve the template, fix bugs, or polish the UI.

If you use this project as a base for your own site, a credit link back to the original repository is appreciated.

## Support

- Sponsor the project through [GitHub Sponsors](https://github.com/sponsors/AmanSagar0607)
- Share feedback through issues or pull requests

## Contributors

- [Aman Sagar](https://github.com/AmanSagar0607)

## License

Released under the MIT License. See [`LICENSE`](LICENSE).

## Code of conduct

Be respectful, constructive, and helpful. Keep feedback focused on the work, and avoid harassment, hate, or abusive behavior. See [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md).
