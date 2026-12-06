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

## What else the schema switches on
Running `supabase/schema.sql` (all of it, again if you ran an earlier copy) also sets up:
- **Photos**: a private `photos` bucket. Each person's photos go in their own folder; nobody else can read them.
- **Passports people add** (from a care label) travel with their wardrobe.
- **Claiming and passing on**: `pieces` records who owns each physical garment; `claim_piece`, `start_handover` and `accept_handover` are the only ways ownership changes, and `piece_history` keeps the chain.
- **Brands**: `brands`, `brand_members` and `items` (published passports, readable by anyone).

## Giving a brand access to the portal
The brand portal is at `wornwith.care/en?mode=brand`. To let a brand publish:
1. They sign in once on the site with their work email (wardrobe page → Sign in).
2. In Supabase → SQL Editor, run (with their details):
   ```sql
   insert into brands (name) values ('Atelier Example') returning id;
   insert into brand_members (brand_id, user_id)
   select '<id from the line above>', id from auth.users where email = 'them@brand.com';
   ```
3. On the portal they upload their spreadsheet, check the passports, publish, and print tags.

## Studio photos
"Make a studio photo" uses the `GEMINI_API_KEY` already set in Vercel, with Google's
image model (about 4 US cents an image on the paid tier; the free tier allows a few a
day). To switch models, set `GEMINI_IMAGE_MODEL`.
