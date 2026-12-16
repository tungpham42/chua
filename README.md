# Bodhisara
1. `cp .env.example .env.local` and fill in Firebase (web + Admin service account) and Cloudinary keys.
2. Enable Google sign-in in Firebase Auth and create a Firestore database.
3. `npm install && npm run dev`

The site is available in Vietnamese (`/vi`) and English (`/en`). Visitors are sent to their saved choice or browser language, with Vietnamese as the fallback. All interface text lives in `src/i18n/dictionaries.ts`.
