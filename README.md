# markbabatunde.com

The personal site of **Mark Babatunde**, a design engineer in Atlanta, GA. I make
things for the web and write about the details that make software feel good to use.

**Live:** [markbabatunde.com](https://markbabatunde.com) ·
[GitHub](https://github.com/mbabatunde) ·
[LinkedIn](https://linkedin.com/in/markbabatunde) ·
[Apple Music](https://music.apple.com/profile/realbabs)

The site gathers my writing, projects, reading and listening in one place.
It's built to feel quiet and quick: one typeface, a narrow column, small
interactions that respond the moment you touch them, and pages that work
as well on a phone as on a desktop.

## What's on the site

| Page | What it shows | Where the content comes from |
| --- | --- | --- |
| [Home](https://markbabatunde.com) | Name and links, the latest projects and writing, and what I'm listening to and reading | Everything below |
| [Writing](https://markbabatunde.com/writing) | Posts, grouped by year | Markdown in `content/posts` and posts written in the admin editor |
| [Projects](https://markbabatunde.com/projects) | Things I've built and shipped | `lib/projects.ts` |
| [Books](https://markbabatunde.com/books) | What I'm reading and have read | `content/books.ts`, covers in `public/covers/books` |
| [Music](https://markbabatunde.com/music) | What I'm playing now and an album log | Apple Music, plus `content/albums.ts` with covers in `public/covers/albums` |
| [Photos](https://markbabatunde.com/photos) | Photos I've taken, with a lightbox | Supabase and Vercel Blob |
| [Activity](https://markbabatunde.com/activity) | Runs, rides and workouts | Strava |

### Projects featured

- [Soccer Stats Terminal](https://github.com/mbabatunde/soccer-stats-terminal): live European soccer in the terminal
- [Mechanical Keyboard Lab](https://keyboards-lab.vercel.app/): a 3D keyboard that lights up as you type
- [Market Watch](https://stock-tickers-info.vercel.app/): a live ticker board for US stocks
- [Learn Cursive](https://learn-cursive.vercel.app/): cursive, stroke by stroke, in 3D or 2D
- [Cassette Player](https://cassette-cases.vercel.app/): a mixtape shelf of 3D cassettes
- [Credit Card Design](https://credit-card-wallet-design.vercel.app/): a 3D viewer for card designs
- [NBA Swaps](https://nbaswaps.com/) and [Larry June Motivation](https://larryjunemotivation.com/)

## Design and interaction

- **Type:** Instrument Sans for everything: text, labels, dates and keyboard
  keys. Geist Mono is only for code, in posts and the admin editors. The Open
  Graph image is drawn in the same face.
- **Favicon:** the waving hand from the homepage (👋🏾), using Noto Emoji's artwork
  (© Google, Apache License 2.0) so it looks the same on every system.
- **Colour:** warm neutrals with one orange accent, written with
  `light-dark()` so a single set of tokens covers both themes. The theme
  follows the system until you pick one, and the browser bar follows it too.
- **Navigation:** a header that stays put between pages, with a pill that
  slides to the current page. On phones the links fold into a menu that grows
  into a panel. <kbd>⌘K</kbd> / <kbd>Ctrl+K</kbd> opens a command menu for pages,
  projects, links, the theme, and copying the current URL.
- **Projects:** pointing at a row dims the others. Opening one grows the row
  into a card with the full description.
- **Motion:** short and interruptible. Presses scale to 0.97 over 160ms on a
  strong ease-out curve, springs handle shared-layout moves, and everything
  stops under `prefers-reduced-motion`. Hover styles apply only to real
  pointers, so nothing sticks after a tap.
- **Mobile:** 44px tap targets on touch screens, 16px inputs so iOS doesn't
  zoom, no tap flash, and no sideways scrolling at 320px. Checked on iPhone SE,
  iPhone 13 and Pixel 7 sizes.
- **Accessibility:** a skip link, visible focus rings, Radix primitives for
  dialogs, menus and tooltips, and focus returned to whatever opened a dialog.

## Built with

- [Next.js 16](https://nextjs.org) (App Router, React 19 Server Components,
  incremental static regeneration every 60 seconds)
- [Tailwind CSS v4](https://tailwindcss.com), [shadcn/ui](https://ui.shadcn.com)
  and [Radix UI](https://www.radix-ui.com)
- [Motion](https://motion.dev) for layout animations, [cmdk](https://cmdk.paco.me)
  for the command menu, [Sonner](https://sonner.emilkowal.ski) for toasts
- [Supabase](https://supabase.com) for the database and admin sign-in
- [Vercel](https://vercel.com) for hosting, Blob storage for uploads, and Analytics
- Apple Music (MusicKit) and Strava APIs

## Project layout

```text
app/                 Routes: pages, the admin area, API routes, the OG image
  admin/             Signed-in editor for posts, photos and Apple Music
  api/               Uploads, deletes and the Strava OAuth flow
components/          Site components (header, sections, project list, command menu)
  ui/                shadcn/ui primitives
content/posts/       Markdown posts
content/albums.ts    The album log on the Music page
content/books.ts     Everything on the Books page
lib/                 Data loaders and API clients (Supabase, Apple Music, Strava, ...)
public/              Icons, project logos, album and book covers, static images
assets/fonts/        Font files used to draw the Open Graph image
scripts/             SQL migrations and the deploy check
proxy.ts             Refreshes the Supabase session, on /admin only
```

## Running it locally

You need Node.js 20.9 or later. The project uses [pnpm](https://pnpm.io) (the
lockfile Vercel installs from is `pnpm-lock.yaml`).

```bash
pnpm install
cp .env.example .env.local   # then fill in the values below
pnpm dev                     # http://localhost:3000, with hot reload
```

`pnpm build` and then `pnpm start` run the production build.

### Environment variables

Only the two Supabase values are needed for the site to run. Each integration
switches on when its keys are present, and its section falls back to a
placeholder when they aren't.

| Variable | Used for |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Content and admin sign-in (public; protect data with Row Level Security) |
| `APPLE_MUSIC_TEAM_ID`, `APPLE_MUSIC_KEY_ID`, `APPLE_MUSIC_PRIVATE_KEY` | Signing MusicKit requests (server only) |
| `APPLE_MUSIC_USER_TOKEN` | Recently played tracks; get it from `/admin/apple-music` |
| `STRAVA_CLIENT_ID`, `STRAVA_CLIENT_SECRET` | The Activity page |
| `BLOB_READ_WRITE_TOKEN` | Image and GIF uploads from the admin |

Never put service-role keys, database passwords or other privileged secrets
in `NEXT_PUBLIC_*` variables: those reach the browser.

### Database

Create the tables (`posts`, `photos`, `strava_tokens`) by running the SQL in
`scripts/` against your Supabase project, in order. The old `books` and
`albums` tables are no longer read: books and albums live in `content/`.

## Logging albums and books

Albums and books are plain TypeScript lists in the repo, so they're versioned
with the site and need no database or sign-in:

1. Save the cover as a JPEG in `public/covers/albums/` or `public/covers/books/`,
   named like the title in lower case with dashes (`a-morning-walk.jpg`).
2. Add an entry to `content/albums.ts` or `content/books.ts`. Each file explains
   its fields at the top; your editor autocompletes them and flags typos.
3. For albums, paste the album's page on Spotify, Apple Music, YouTube Music
   and SoundCloud under `links` (official releases only). Each shows as its
   app icon under the album's title; services left out aren't shown.
4. Commit and push. The build checks every entry and stops with a plain
   message on a missing cover, a rating above 5 or a date that isn't real.

## Writing posts

There are two ways to publish:

- **Markdown:** add a file to `content/posts/`. Its name becomes the URL slug.
- **The editor:** sign in at `/admin` and use `/admin/posts`. It has a live
  preview, code fences, links, images and GIFs (uploads go to Vercel Blob).

When both have the same slug, the Markdown file wins.

## Deploying

The site deploys through Vercel's Git integration:

- Pushing to `main` deploys to production at markbabatunde.com.
- Pushing any other branch creates a protected preview.
- If a build fails, the previous deploy keeps serving.

GitHub Actions (`.github/workflows/ci.yml`) checks the lockfile, types and
dependency audit on every push.

After pushing `main`, run this to wait for the production deploy and
smoke-test every public page:

```bash
scripts/vercel-status.sh
```

### Unlisted versions

Any commit can be published as its own version of the site at a subdomain,
for example to keep an old design around or to share an experiment. Nothing
links to a version and search engines are told not to index it, but anyone
with the address can open it.

```bash
scripts/site-version.sh create v2              # HEAD at v2-<random>.markbabatunde.com
scripts/site-version.sh create redesign abc123 # a specific commit, branch or tag
scripts/site-version.sh create v2 --exact      # exactly v2.markbabatunde.com
scripts/site-version.sh list                   # every version and its deployment
scripts/site-version.sh remove v2-k3f9qz       # take one offline
```

Each version is a frozen production build that is never promoted, so
markbabatunde.com is untouched. The random suffix keeps an address from being
guessed. New subdomains still appear in public certificate logs, so treat
versions as unlisted, not secret. Version names are not stored in this
(public) repo; `list` reads them from Vercel.

This needs the folder linked to Vercel (`vercel link`), and Deployment
Protection set to **Only Preview Deployments**, so production builds are
public while branch previews still need a Vercel login.

## Working with AI agents

`AGENTS.md` and the skills in `.claude/skills` guide coding agents in this repo.
They cover Web Interface Guidelines review, interaction and animation polish,
mobile behaviour, and the house rules for committing (`commit-push`) and
deploying (`vercel-deploy`).
