# mark-babatunde-website

This is a [Next.js](https://nextjs.org) project bootstrapped with [v0](https://v0.app).

## Built with v0

This repository is linked to a [v0](https://v0.app) project. You can continue developing by visiting the link below -- start new chats to make changes, and v0 will push commits directly to this repo. Every merge to `main` will automatically deploy.

[Continue working on v0 →](https://v0.app/chat/projects/prj_QnfLsRYJepowR6lUPGM0FeNxISId)

## Getting Started

Create a local environment file from the template and add the public Supabase
URL and publishable key from your Supabase project:

```bash
cp .env.example .env.local
```

`.env.local` is excluded from Git. Do not put service-role keys, database
passwords, JWT secrets, or other privileged credentials in `NEXT_PUBLIC_*`
variables. The app only needs the URL and publishable key for normal use.

For local development with automatic hot reload, run:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Source and style changes
will appear automatically. Use `npm run start` when you specifically want to
test the production build; it builds the app first and does not hot-reload.

## Writing

Create and edit posts from `/admin/posts`. The editor supports Markdown with a
live preview, code fences, links, images, and animated GIFs. Upload an image or
GIF from the editor to insert it into the post. Image uploads require the
`BLOB_READ_WRITE_TOKEN` for a Vercel Blob store.

Example code block:

````md
```tsx
export function Hello() {
  return <p>Hello, world!</p>
}
```
````

Posts already saved in Markdown continue to render in the blog.

## Learn More

To learn more, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.
- [v0 Documentation](https://v0.app/docs) - learn about v0 and how to use it.

<a href="https://v0.app/chat/api/kiro/clone/mbabatunde/mark-babatunde-website" alt="Open in Kiro"><img src="https://pdgvvgmkdvyeydso.public.blob.vercel-storage.com/open%20in%20kiro.svg?sanitize=true" /></a>
