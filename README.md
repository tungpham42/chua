# Bodhisara
1. `cp .env.example .env.local` and fill in Firebase (web + Admin service account) keys. Cloudinary keys are only needed to delete photos from older comments.
2. In Firebase Auth, enable the **Anonymous** and **Email/Password** sign-in providers, and create a Firestore database.
3. In Firebase Auth → Users, add the admin account `hai@mommy.com` with a strong password. **Do this as soon as Email/Password is enabled:** until the account exists, anyone could register that address and become the admin.
4. `npm install && npm run dev`

The browser never reads Firestore directly (everything goes through the API routes), so `firestore.rules` denies all client access. Deploy it with `npx firebase-tools deploy --only firestore:rules --project YOUR_PROJECT_ID`, or paste it into Firestore → Rules in the Firebase console.

## Features
- **Prayer hall** (`#pray`): statues of Phật Thích Ca, Phật A Di Đà and Phật Bà, with incense, name recitation and public prayers.
- **Comments and prayers** are chosen from sample sentences, so visitors cannot write their own. Each reader sees them in their own language. No account is needed: visitors are signed in anonymously when they first post.
- **Admin panel** (`/vi/admin`): sign in as `hai@mommy.com` to add sample sentences (in every site language), choose which ones are offered, and delete added samples, comments and prayers. Built-in samples (`src/lib/samples.ts`) can only be switched off.

The site is in Vietnamese (`/vi`) by default, and in English (`/en`) for visitors who choose it with the language switcher. All interface text lives in `src/i18n/dictionaries.ts`.
