# Album Markdown Files

Add albums by creating `.md` files in this directory. The sync script will fetch album covers and metadata from Discogs automatically.

## Format

```markdown
---
title: "Album Title"
artist: "Artist Name"
rating: 4
listenedAt: "2026-04-24"
notes: "Your thoughts on the album"
discogsId: "4142545"
discogsType: "master"
---
```

## Fields

| Field | Required | Description |
|-------|----------|-------------|
| `title` | Yes | Album title (used for Discogs search if no ID provided) |
| `artist` | Yes | Artist name (used for Discogs search if no ID provided) |
| `rating` | No | Your rating 1-5 |
| `listenedAt` | No | Date you listened (YYYY-MM-DD format) |
| `notes` | No | Your notes/review |
| `discogsId` | No | Discogs master or release ID for exact match |
| `discogsType` | No | "master" (default) or "release" |

## Finding Discogs IDs

1. Go to [Discogs](https://www.discogs.com)
2. Search for the album
3. The ID is in the URL:
   - Master: `discogs.com/master/4142545-...` → ID is `4142545`
   - Release: `discogs.com/release/36146542-...` → ID is `36146542`

## Syncing

Run the sync script:
```bash
node --env-file-if-exists=/vercel/share/.env.project scripts/sync-markdown-albums.ts
```

The script will:
1. Read all `.md` files in this directory
2. Fetch album data from Discogs (using ID or searching by title/artist)
3. Create or update albums in the database with the cover image
