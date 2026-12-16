# Bodhisara
1. `cp .env.example .env.local` and fill in Firebase (web + Admin service account) keys. Cloudinary keys are only needed to delete photos from older comments.
2. In Firebase Auth, enable the **Anonymous** and **Email/Password** sign-in providers, and create a Firestore database.
3. In Firebase Auth → Users, add the admin account `hai@mommy.com` with a strong password. **Do this as soon as Email/Password is enabled:** until the account exists, anyone could register that address and become the admin.
4. `npm install && npm run dev`

The browser never reads Firestore directly (everything goes through the API routes), so `firestore.rules` denies all client access. Deploy it with `npx firebase-tools deploy --only firestore:rules --project YOUR_PROJECT_ID`, or paste it into Firestore → Rules in the Firebase console.

## Features
- **A temple, not an app**: the page follows the plan of a Vietnamese temple. Gate (`#cong`, a one-tier curved-roof gate whose doors open), courtyard (`#san`, lotus pond, garden, stone path, bell tower), main hall (`#chanh-dien`, the Tam Bảo altar with Phật Thích Ca, Phật A Di Đà and Phật Bà, and a 108-bead rosary), sutra hall (`#kinh-duong`, wooden fish and verses, guestbook), meditation hall (`#thien-duong`, guided breathing) and remembrance corner (`#tuong-niem`, incense, candles and public prayers).
- **Novices (chú tiểu)** are 3D cartoon characters drawn with three.js (`src/components/TieuStage.tsx`, loaded only when a stage scrolls into view). Each one stands for a guest: the one with the golden ring is the visitor (click or tap a hall's floor and it walks there), the others carry the names of people who recently signed the guestbook.
- **Palette**: vàng kem, nâu gỗ, trắng ngà, xanh cây (see `@theme` in `src/app/globals.css`).
- **Comments and prayers** are chosen from sample sentences, so visitors cannot write their own. Each reader sees them in their own language. No account is needed: visitors are signed in anonymously when they first post.
- **Admin panel** (`/vi/admin`): sign in as `hai@mommy.com` to add sample sentences (in every site language), choose which ones are offered, and delete added samples, comments and prayers. Built-in samples (`src/lib/samples.ts`) can only be switched off.

The site is in Vietnamese (`/vi`) by default, and in English (`/en`) for visitors who choose it with the language switcher. All interface text lives in `src/i18n/dictionaries.ts`.
