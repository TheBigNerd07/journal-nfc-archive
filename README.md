# Journal NFC Archive

A self-hosted, mobile-friendly catalog for physical journals. Every journal has
a stable address such as `/j/J01` that can be stored on an NFC tag. The same
page also displays a QR code as a backup.

## Features

- Dashboard with journal status and archive statistics
- Journal create, read, update, and delete flows
- Stable NFC routes such as `/j/J01`
- Copyable NFC URL and locally generated QR code
- Optional no-login NFC quick view using an unguessable public URL
- Per-journal controls for exactly which fields appear in the public view
- Standard and field-journal classification
- Installable PWA with an offline fallback and device-local form drafts
- Camera/photo/PDF uploads stored in `/data/uploads`
- Public-link preview, revoke, rotation, page visibility, and access logging
- Important-page index with page number, title, description, and tags
- Search across journal metadata, topics, and important pages
- Case-insensitive relevance-ranked search with status and topic filters
- Dashboard status shortcuts, expanded statistics, and pagination
- Suggested next journal ID and warnings before changing an NFC-linked ID
- Reorderable important-page entries with saved display order
- Single-user password protection with a secure HTTP-only session cookie
- SQLite database with Prisma migrations and example seed data
- Responsive archival interface designed for iPhone-sized screens
- Docker and Docker Compose deployment

## Quick start with Docker

1. Install Docker Desktop or Docker Engine with Compose.
2. Copy the environment template:

   ```sh
   cp .env.example .env
   ```

3. Change `APP_PASSWORD` and `SESSION_SECRET` in `.env`. Use a long random
   value for `SESSION_SECRET`.
4. Start the app:

   ```sh
   docker compose up --build -d
   ```

5. Open [http://localhost:3000](http://localhost:3000) and sign in with the
   configured `APP_USERNAME` and `APP_PASSWORD`.

The SQLite database is persisted at `./data/journal.db`. Camera photos, images,
and PDF uploads are persisted in `./data/uploads`.

The startup script applies database migrations and safely runs the idempotent
seed. The sample journal `J01` is created only when it does not already exist.

## Local development

Prerequisites: Node.js 20 or newer and npm.

```sh
cp .env.example .env
npm install
npx prisma migrate dev
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The example environment
uses username `archive` and password `change-this-password`; change both before
putting the app on a network.

Useful commands:

```sh
npm run dev          # Development server
npm run build        # Production build
npm start            # Start a built app
npm run db:migrate   # Create/apply a development migration
npm run db:seed      # Add the example journal
npx prisma studio    # Inspect the SQLite database
```

## Adding a journal

1. Sign in and select **Add journal**.
2. Enter a unique ID in the form `J01`, `J02`, `J03`, and so on.
3. Add the journal dates, shelf location, topics, notes, and important pages.
4. Select **Create journal**.
5. The app opens the permanent journal page at `/j/[ID]`.

Changing descriptive fields later does not change the NFC address. Changing the
journal ID does change the address, so rewrite the tag if you edit an ID.

## Writing the NFC tag

1. Open the journal detail page from the public hostname you want the tag to
   use, for example `https://journals.example.com/j/J01`.
2. Select **Copy URL** in the NFC address panel.
3. Open an NFC-writing app on the iPhone, such as NFC Tools.
4. Create a URL/URI record, paste the copied address, and write it to the tag.
5. Lock the tag only after testing it. Locking is usually permanent.
6. Tap the tag with the phone and confirm the journal page opens.

The QR code on the detail page uses the same browser-visible address. This is
important behind Cloudflare Tunnel or a reverse proxy: open the app through the
public hostname before copying or scanning the URL.

The **Full archive view** NFC URL requires authentication; once signed in, the
session lasts 30 days on that browser. If the journal's public NFC view is
enabled, use the **Quick public view** URL to open selected fields without
signing in. Treat that URL like a private share link: anyone who has it can view
the enabled information.

## Reverse proxy and Cloudflare Tunnel

Proxy HTTPS traffic to port `3000`. No special path rewriting is required.
Set `NEXT_PUBLIC_APP_URL` to the public origin for documentation and future
integrations, although the current copy and QR controls intentionally use the
origin visible in the browser.

Recommended controls:

- Use a strong app password and session secret.
- Terminate TLS at Cloudflare or your reverse proxy.
- Restrict access with Cloudflare Access or a private network when practical.
- Back up `./data/journal.db`.

## Data model

- `Journal`: identity, dates, status, location, description, notes, and links
- `ImportantPage`: page number, title, and description belonging to a journal
- `Tag`: reusable topics/tags
- `JournalTag` and `ImportantPageTag`: explicit many-to-many relationships

The initial migration is in `prisma/migrations`. Seed data is defined in
`prisma/seed.mjs`.

## Backup and restore

Stop writes or stop the container before copying the database:

```sh
docker compose stop
cp data/journal.db data/journal-backup.db
docker compose start
```

To restore, stop the container and replace `data/journal.db` with a known-good
backup.
