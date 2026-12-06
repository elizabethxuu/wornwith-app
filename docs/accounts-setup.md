# Turning on accounts (wardrobe sync)

Accounts are built but switched off until the site has a Supabase project.
Until then nothing about sign-in appears anywhere. About 10 minutes, all in
your browser. You never need to share a key or password with anyone.

## 1. Create the project
1. Go to supabase.com, sign up (free plan is enough), **New project**.
2. Name it `wornwith`, pick a region close to you (e.g. East US), set a
   database password and keep it in your password manager.

## 2. Create the table
1. In the project: **SQL Editor → New query**.
2. Paste everything in `supabase/schema.sql` and press **Run**.

## 3. Sign-in emails and links
1. **Authentication → Sign In / Providers → Email**: keep Email on.
2. **Authentication → URL Configuration**:
   - Site URL: `https://wornwith.care`
   - Redirect URLs: add `https://wornwith.care/**` and `https://*-elizabeth-xu-s-projects.vercel.app/**` (previews).
3. Optional: **Authentication → Emails** to change the sign-in email's wording.
   The free plan sends a few emails an hour; for real users, connect your own
   email sender under **Authentication → Emails → SMTP**.

## 4. Give the keys to Vercel
1. In Supabase: **Project Settings → API**. Copy the **Project URL** and the
   **anon public** key. (The anon key is meant to be public; the row-level
   security from step 2 is what protects each wardrobe. Never use the
   `service_role` key in the site.)
2. In Vercel: project **wornwith-app → Settings → Environment Variables**, add
   for Production and Preview:
   - `VITE_SUPABASE_URL` = the Project URL
   - `VITE_SUPABASE_ANON_KEY` = the anon public key
3. Redeploy (Deployments → … → Redeploy). The wardrobe page now shows
   "Keep your wardrobe on every device".

## How sync behaves
- Signing in sends a link by email; no passwords.
- The whole wardrobe is one row per person. Each device remembers when it
  last synced; whichever side changed since wins, and if both changed the two
  lists are merged so nothing is lost.
- Signing out keeps the wardrobe on that device.
- To delete someone's data: Supabase → Authentication → Users → delete the
  user; their wardrobe row is removed with them.
