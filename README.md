# Ida 廚房 (Ida's Kitchen)

A standalone, installable menu app for Ida and Gary — Gary orders the
week's dish 1 / dish 2 picks, Ida runs the kitchen from a ticket view.

This is a separate, independent copy of your own app — different data,
different Supabase project, different Vercel deployment. Nothing here is
shared with your household's app.

---

## 1. Create your database (Supabase)

1. Go to [supabase.com](https://supabase.com) and sign up (free tier is plenty).
2. Create a new project. Pick any name/region; set a database password (you
   won't need it day-to-day).
3. Once the project is ready, open the **SQL Editor** (left sidebar) → **New query**.
4. Paste in the contents of `supabase-setup.sql` (included in this folder) and click **Run**.
   This creates the one table the app needs.
5. Go to **Project Settings → API**. You'll need two values from this page in a moment:
   - **Project URL**
   - **anon public** key

## 2. Configure the app

1. In this project folder, copy `.env.example` to a new file named `.env`.
2. Paste in your Project URL and anon key from step 1:
   ```
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-public-key
   ```
3. Never commit `.env` to a public GitHub repo — it's already in `.gitignore`.

## 3. Run it locally (optional, to test)

Requires [Node.js](https://nodejs.org) installed.

```bash
npm install
npm run dev
```

Open the local URL it prints. Try adding a recipe with a photo, ordering a
dish — confirm it saves (refresh the page and it should still be there).

## 4. Deploy it for real (Vercel)

1. Push this folder to a new GitHub repository (private is fine).
2. Go to [vercel.com](https://vercel.com), sign up with your GitHub account.
3. Click **Add New → Project**, pick this repo.
4. Vercel auto-detects Vite — leave the build settings as default.
5. Before deploying, add your environment variables (same two from step 2)
   under **Environment Variables** in the Vercel project settings.
6. Click **Deploy**. In about a minute you'll get a live URL like
   `casa-menu.vercel.app`.

## 5. Install it on your phones

1. Open the Vercel URL on your phone, in Safari (iPhone) or Chrome (Android).
2. Safari: tap Share → **Add to Home Screen**.
   Chrome: tap the menu (⋮) → **Add to Home Screen** / **Install app**.
3. You'll get a proper app icon that opens full-screen, no browser bar.

Send Kevin the same URL to install it on his phone too — you'll both be
reading and writing the same shared data.

---

## Notes

- **No login screen.** This is built for just the two of you, so anyone with
  the app URL and Supabase keys could read or edit the data. Don't post the
  URL or keys publicly. If you ever want real login/auth, Supabase supports
  it and I can help wire it in later.
- **Photos** are stored as compressed base64 text in the database — fine at
  this scale (a dozen recipes with photos), but if the recipe list grows
  large over time, moving photos to Supabase Storage (its file-hosting
  feature) would be a cleaner next step.
- **Updating the app later:** edit the code, `git push`, and Vercel
  redeploys automatically. If you come back to Claude to ask for changes,
  I'll hand you updated files to copy back into this project.
