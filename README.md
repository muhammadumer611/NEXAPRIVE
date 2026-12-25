# NEXAPRIVE

The portfolio of Muhammad Umar, with an admin area for editing it. Built with Next.js, React, TypeScript, Tailwind CSS, Prisma and PostgreSQL.

## Run it on your computer

You need Node.js 22 or later. You do not need to install PostgreSQL.

First time only:

1. `npm install`
2. Copy `.env.example` to `.env`. Choose a database password inside `DATABASE_URL`, and set `BETTER_AUTH_SECRET`. The file shows a command that makes one.
3. `npm run db`, and leave it running. It starts PostgreSQL and keeps its data in `.data/`.
4. In a second terminal: `npm run db:migrate`, then `npm run db:seed`, then `npm run owner`

`npm run owner` asks for your email and a password. The site has one owner, and nobody can sign up.

Every time after that, use two terminals: `npm run db` in one and `npm run dev` in the other. Then open http://localhost:3000. If pages show an error, check that `npm run db` is still running.

## Edit the content

Sign in at `/admin`. Saved changes appear on the site at once.

| Section | What you can do |
| --- | --- |
| Projects | Add, edit and delete projects, upload screenshots, choose the featured ones, or keep one as a draft |
| Messages | Read, archive and delete contact form messages |
| Websites | Manage the Digital Experiences page |
| Notebooks | Add Kaggle or GitHub notebooks by hand |
| Research | Edit each research section and mark it done, ongoing or planned |
| Technologies, Categories | Manage skills, filters and the expertise pages |
| Site text | Edit the home introduction, the About text and the Kaggle profile link |

A project fact, such as an accuracy figure, is saved only with a link that proves it. The form and the database both check this.

Messages are stored in the database. The site does not send email alerts, so check `/admin/messages`.

## Environment variables

| Name | Needed | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `BETTER_AUTH_SECRET` | Yes | Signs admin sessions. Use 32 or more random characters, and a different value in production |
| `SITE_URL` | In production | The public address, such as `https://example.com`. Sign-in, the sitemap and share links depend on it |
| `GITHUB_TOKEN` | No | Raises GitHub's limit from 60 to 5,000 requests an hour. Create it with no extra permissions |

The site refuses to start if a required value is missing. Never commit `.env`.

## Put it on Vercel

1. Create a PostgreSQL database with a provider such as Neon. Copy both connection strings: **direct** and **pooled**.
2. From your computer, prepare that database. In PowerShell:

   ```powershell
   $env:DATABASE_URL = "the direct connection string"
   $env:BETTER_AUTH_SECRET = "your production secret"
   npm run db:migrate
   npm run db:seed
   npm run owner
   ```

   Close that terminal afterwards. Do this before step 4, because the build reads the database.
3. Push this folder to a **private** GitHub repository, and import it in Vercel.
4. In Vercel, add `DATABASE_URL` (the pooled string), `BETTER_AUTH_SECRET` (the same value as above), `SITE_URL` and, if you have one, `GITHUB_TOKEN`. Then deploy.
5. When you add your own domain, change `SITE_URL` to it and deploy again.

Use the production secret and address only in Vercel's Production environment. Preview deployments have other addresses, so admin sign-in does not work there.

If you host the site elsewhere, put it behind a proxy that sets `x-forwarded-for` itself. The sign-in and contact limits use that header, and visitors could fake it otherwise.

## Look after the database

- **Backups:** turn on your provider's automatic backups, or run `pg_dump "connection string" > backup.sql`. Uploaded images are in the database, so one backup covers everything. Never commit a backup: it contains visitors' messages.
- **Schema changes:** edit `prisma/schema.prisma`, run `npx prisma migrate dev --name what-changed`, then run `npm run db:migrate` against production before you deploy.
- **Forgotten password:** run `npm run owner` again with the same email. This also signs out every device.

## Check your changes

`npm run typecheck`, `npm test` and `npm run build`. The build needs the database running.

## Where things are

- `src/app/(site)`: public pages
- `src/app/admin`: admin pages and their server actions
- `src/components`: interface parts. `backdrop.tsx` is the 3D background
- `public/umar.webp`: your photo with its background removed, shown on Home and About. Replace the file to change it
- `src/server`: database, sign-in, GitHub and rate limits
- `src/content`: starting content, used only by `npm run db:seed`
- `src/server/github.ts`: also lists the repositories the site must never link to
