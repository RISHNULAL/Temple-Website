# Narayathiri Sree Bagavathi Temple

## Run locally

1. Install Node.js 20+.
2. In this folder, run `npm install` then `npm run dev` (on PowerShell systems that block scripts, use `npm.cmd install` and `npm.cmd run dev`).
3. Copy `.env.example` to `.env.local` and add the Supabase project URL and anon key.

## Supabase setup

1. Create a Supabase project and run `supabase/schema.sql` in its SQL Editor.
2. Create `suryaputhran2006@gmail.com` in Supabase Authentication.
3. Insert that user’s Auth UUID into `admin_profiles` using the final SQL comment in `schema.sql`.
4. Seed the `programs`, `vazhipadus`, and `program_vazhipadus` tables. The client-side `src/data.ts` is a safe initial display dataset; the database becomes the source of truth for production.

The browser only uses the public anon key. Booking creation is validated inside a database function; RLS protects all administrative and financial data.

## Content checklist before launch

- Add approved temple history, contact information, opening times, directions, etiquette and calendar events.
- Add optimised official gallery photos/videos.
- Configure the canonical domain, sitemap and social sharing image.
- Test booking and administrator permissions using a non-admin account.
