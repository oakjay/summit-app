# SummitLog

A real, multi-device summit tracker: React + Supabase (Postgres, Auth, Storage).

## 1. Set up Supabase

1. Create a new project at [supabase.com](https://supabase.com) (or use an existing one).
2. Go to **SQL Editor** → New query → paste the contents of `supabase-schema.sql` → Run.
   This creates the `profiles` and `summits` tables, locks them down with Row Level
   Security so users can only ever see their own data, and sets up the photo storage buckets.
3. Go to **Project Settings → API** and copy your **Project URL** and **anon public key**.
4. In **Authentication → Providers → Email**, email/password is enabled by default — no changes needed.
   Optional: turn off "Confirm email" if you want friends to sign in immediately without
   checking their inbox first.

## 2. Configure the app locally

```bash
cp .env.example .env
```

Fill in `.env` with the URL and anon key from step 1.3.

```bash
npm install
npm run dev
```

## 3. Deploy

Push this folder to a GitHub repo, then connect it to Cloudflare Pages or Netlify:

- **Build command:** `npm run build`
- **Output directory:** `dist`
- **Environment variables:** add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
  in the hosting provider's dashboard (same values as your `.env`).

That's it — every friend who visits the URL gets their own account, and their data
lives in Supabase rather than their browser, so it works the same across all their devices.

## Notes on security

- Passwords are handled entirely by Supabase Auth (hashed, never touches your own code).
- Row Level Security policies on `summits` and `profiles` mean the *database* enforces
  that users can only read/write their own rows — not just the app's UI.
- Photos are stored in Supabase Storage (not embedded as base64 in the database), with
  storage policies that only let each user upload into their own folder.
- The anon key in `.env` is safe to expose in a public frontend — it's designed for
  that, and Row Level Security is what actually protects the data behind it.
