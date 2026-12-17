# Bodhisara
1. `cp .env.example .env.local` and fill in Firebase (web + Admin service account) keys. Cloudinary keys are only needed to delete photos from older comments.
2. In Firebase Auth, enable the **Anonymous** and **Email/Password** sign-in providers, and create a Firestore database.
3. In Firebase Auth → Users, add the admin account `hai@mommy.com` with a strong password. **Do this as soon as Email/Password is enabled:** until the account exists, anyone could register that address and become the admin.
4. Create a [Pusher Channels](https://dashboard.pusher.com) app and copy its keys into `.env.local` (and into your host's environment variables; the `NEXT_PUBLIC_` ones are read at build time). No dashboard settings need changing.
5. `npm install && npm run dev`

The browser never reads Firestore directly (everything goes through the API routes), so `firestore.rules` denies all client access. Deploy it with `npx firebase-tools deploy --only firestore:rules --project YOUR_PROJECT_ID`, or paste it into Firestore → Rules in the Firebase console.

## Features
- **A temple, not an app**: the home page (`/vi`) is the gate, a painting of the path up to the temple (`public/cong-chua.webp`). The doors, the three altar figures, the hanging banners and the carved stone are links, and the labels and menus over it are real text in the visitor's language. Every room has its own page and design: courtyard (`/san`), main hall (`/chanh-dien`), Three Jewels (`/tam-bao`), recitation (`/niem-phat`), sutra hall (`/kinh-duong`), meditation hall (`/thien-duong`), remembrance corner (`/tuong-niem`), bell tower (`/thinh-chuong`), library (`/thu-vien`), guestbook (`/luu-but`) and about page (`/gioi-thieu`). Lit incense, bead counts and the visitor's place in the courtyard carry over between pages (see `src/app/[lang]/(temple)/layout.tsx`).
- **Not open yet**: the gate also shows Q&A, Contact, search and notifications. Tapping them says "coming soon".
- **Novices (chú tiểu)** are 3D cartoon characters drawn with three.js (`src/components/TieuStage.tsx`, loaded only when a stage scrolls into view). The one with the golden ring is the visitor (click or tap a hall's floor and it walks there).
- **A shared courtyard**: stepping into the courtyard signs the visitor in anonymously (Firebase Auth) and gives them a name derived from their uid, such as "Sen 0482". The courtyard shows only the anonymous visitors who are there now (a Pusher presence channel, at most 100 at once). They can walk anywhere on the grounds, and everyone sees them move: the browser posts each destination to `/api/courtyard`, which verifies the Firebase token, saves it in the `courtyard` collection (for later arrivals) and broadcasts it through Pusher.
- **Palette**: vàng kem, nâu gỗ, trắng ngà, xanh cây (see `@theme` in `src/app/globals.css`).
- **Comments and prayers** are chosen from sample sentences, so visitors cannot write their own. Each reader sees them in their own language. No account is needed: visitors are signed in anonymously when they first post.
- **Admin panel** (`/vi/admin`): sign in as `hai@mommy.com` to add sample sentences (in every site language), choose which ones are offered, and delete added samples, comments and prayers. Built-in samples (`src/lib/samples.ts`) can only be switched off.

The site is in Vietnamese (`/vi`) by default, and in English (`/en`) for visitors who choose it with the language switcher. All interface text lives in `src/i18n/dictionaries.ts`.
