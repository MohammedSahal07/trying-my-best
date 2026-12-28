# Trying My Best: guide for developers and coding assistants

An Expo (SDK 58), React Native and TypeScript app for iPhone, Android and the web. Read `AGENTS.md` for Expo's own rules. The owner is a beginner, so explain steps to them in simple English.

## Commands

| Command                              | What it does                                                                                                        |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| `npm run web`                        | Development website on port 8081                                                                                    |
| `npm run check`                      | Types, lint and unit tests. Run before every commit                                                                 |
| `npm run build:web`, `npm run serve` | Finished website in `dist/`, shown on port 8080                                                                     |
| `npm run build:android`              | `TryingMyBest.apk`. Needs the Android SDK                                                                           |
| `npm run build:data`                 | Rebuilds the food, exercise and icon files from `data/`                                                             |
| `python3 scripts/build-photos.py`    | Rebuilds the photos in `public/photos/` from `data/photos.json`. Needs `pip install Pillow opencv-python-headless`  |
| `npm run test:browser`               | Uses the app like a person, on phone and desktop sizes. `APP_URL` chooses the address, `ONLY="words"` runs one part |
| `npm run test:offline`               | Installing, offline use, backups and updates. Needs `dist/`                                                         |
| `npm run test:sync`                  | Two devices with a real Postgres, GoTrue and PostgREST. Needs Docker, see `tests/sync/run.sh`                       |

The browser tests need Playwright (`npm install --no-save playwright && npx playwright install chromium`).

Android notes: the build needs Java 17. `npm run build:android` starts from a clean `android/` folder on purpose, because Gradle does not notice when only the `EXPO_PUBLIC_*` values change. Never edit `android/` by hand, it is made from `app.config.ts`. Wrap new full-page layouts in `Screen`, `ListScreen` or `KeyboardSpace`, so the phone keyboard never covers a Save button.

## Where things are

- `src/app/` screens and routes. `(tabs)/deen`, `(tabs)/wellness`, `(tabs)/account`
- `src/core/` rules and arithmetic without any interface: dates, Qada, streaks, totals, calories. Covered by `tests/core.test.ts`
- `src/data/` saving, sync, backup. Screens use the functions in `actions.ts` and the `useTable` hook
- `src/library/` food and exercise lists. The JSON files are generated. Change `data/` and `scripts/`, not the JSON
- `src/ui/` buttons, rings, charts, sheets, colours (`theme.ts`)
- `src/features/` larger pieces shared by screens
- `supabase/migrations/` the online database. Add a new file for each change and keep it safe to run twice
- `scripts/`, `.github/workflows/` building and publishing

A file that ends in `.web.ts(x)` replaces the file of the same name in browsers. Do not give a JSON file the same base name as a TypeScript file next to it, because Metro mixes them up.

## How the app opens

- `/` (`src/app/index.tsx`) is the home screen: two large picture cards, My Deen and My Wellness, and nothing else. They are stacked when the window is higher than it is wide, otherwise side by side. No numbers, charts, records or links to sections belong there, and it has no side menu or bottom bar because it sits outside `(tabs)`.
- The owner supplied the two pictures. `assets/home/*.webp` holds them at their full size (1672 x 941, WebP quality 86). To change one, replace the file, keep the subject on the right and the lower left calm for the title, and update its tiny `preview` in `src/features/home/pictures.ts`. The app saves both for offline use.
- The opening animation (`src/features/home/Opening.tsx`) plays once for each launch and only on `/`. `src/features/home/launch.ts` remembers that it played: in the browser's session storage, so a refresh does not repeat it, and closing the app forgets it. A link or shortcut to another page opens that page directly.
- With "reduce motion" the name stands still for a moment and nothing moves. A tap skips the opening.
- The change between the home screen and a section is one movement of about half a second, both ways. All its times and curves are in `src/features/home/handover.ts`. The chosen photo comes closer (`Choice.tsx`) while the dashboard fades in and rises over it (`src/app/_layout.tsx`). Three things keep it free of empty frames:
  - The root navigator is the JavaScript stack (`expo-router/js-stack`), and `detachPreviousScreen: false` keeps the home screen drawn behind a section. The native stack has no animation in browsers.
  - `asyncRoutes` is off for the web in `app.config.ts`. With separate files for each page, the first visit to a section is blank for 0.3 seconds.
  - A page fades in by itself (`Screen.tsx`) only once its section is open, never during this movement.
- The screen that appears ignores taps for a moment (`GUARD`), so a double tap never opens something you could not see yet. After an edge swipe the phone has already shown the change, so nothing moves again (`swiped`). With "reduce motion" there is only a quick fade.
- The Home button in the bottom bar and the side menu uses `router.dismissTo('/')`, so the pages that were open are closed and Back then leaves the app.

## How photos work

- Every food and exercise shows a real photo of an object, through `<Photo art="name" />` (`src/ui/Photo.tsx`, and `Photo.web.tsx` in browsers).
- `data/photos.json` holds one line per photo: where the original is, who made it, and how it is cropped or cleaned. The name is lower case words with hyphens (for example `rice-white`). `scripts/build-photos.py` makes two WebP files from it: `public/photos/small/<name>.webp` (160 px, for lists) and `public/photos/large/<name>.webp` (480 px, for one item). It also writes the credits and the list for the phone apps.
- `data/food-photos.mjs` chooses the photo of each food with word rules. A `~` means that the photo shows a similar food, and the food's page then says so. Exercises get theirs in `scripts/build-exercises.mjs` and `data/activities.mjs`.
- To add or change a photo: edit `data/photos.json`, run `python3 scripts/build-photos.py <name>`, look at the result, then `npm run build:data` and `npm run check`.
- Saved records keep the name of their photo. Never remove or rename one without adding the old name to `src/library/photo-aliases.json`.
- In browsers a photo loads when it is about to be seen. The service worker saves all small photos for offline use, and a large one once it has been opened. Photos have their own cache, so an update of the app does not download them again.

## How saving works

- Every record is `{ id, kind, data, updatedAt, dirty }`. `data: null` means deleted and is kept so that the deletion can sync.
- Browsers use IndexedDB, phones use SQLite. In browsers a save starts the moment something is tapped and does not wait for the one before it, so nothing is lost when the page closes right after a tap. Each account has its own space on the device, and signing out removes that space.
- One record per day has an id made from its date (for example the Salah of one prayer on one day), so saving twice can never make a duplicate.
- Sync sends changed records with the `push_records` function and fetches everything after the last seen `seq`. If two devices changed the same record, the later edit is kept.
- Without the `EXPO_PUBLIC_SUPABASE_*` values there are no accounts, and the app says so.

## Rules that must not break

**My Deen**

- My Deen and My Wellness stay separate. Never combine worship and wellness in one score. No points, ranks, levels, streak rewards or guilt messages.
- No entry is "Not recorded". It is never shown as missed, avoided or zero, and averages use recorded days only. This also applies to food and exercise.
- Salah has exactly four answers: prayed alone, prayed in jama'ah, prayed as qada, didn't pray.
- The Qada total is **calculated**, never stored: missed daily prayers + past missed prayers − make-ups, for each prayer (`src/core/qada.ts`).
  - "Didn't pray" adds one, once, however often the day is opened or edited.
  - "Prayed as qada" in the daily record does not change the total. Only a make-up entry in the Qada section lowers it.
  - Correcting or deleting a mistaken "Didn't pray" takes the addition away and is shown in the history as a correction, not a make-up.
  - The total never goes below zero. A date range never counts the same day and prayer twice.
- Qur'an listening is separate from reading and never counts as reading.
- Dhikr and Du'a have no suggestions or preloaded items.
- The Qada calculator is a counting tool. Never present it as a ruling.

**My Wellness**

- The food list is halal only, and the app shows no halal switch or label. Leave out anything whose status cannot be checked: meat, restaurant food, branded products, rennet cheese.
- Never invent nutrition numbers. Missing values stay empty and are shown as "No data". Dishes and calories used are labelled as estimates.
- Pictures show food and objects only: no people, body parts, silhouettes, animals or any other living being, and no brands or logos. Food photos show no meat or alcohol, also not in the background.
- Do not claim that a library is complete.

**Privacy and cost**

- No passwords, keys or personal records in the code or in GitHub. Only `.env.example` without values is committed.
- Every table online has row level security. `tests/sync/sync.mjs` proves that one person cannot read or change another person's records. Keep that test.
- No analytics and no paid services without asking the owner and explaining the cost first.
- Only use data, pictures and libraries with a licence that allows it, and add them to `THIRD-PARTY.md` and `src/library/credits.ts`.

**Design**

- White background, black for important actions. Colours belong to sections, charts and labels: use `hue` in `theme.ts`.
- Every screen works at 320 px wide, and on tablet and desktop. Every control has a label for screen readers. Animations are short and follow the "reduce motion" setting.
- Every list has loading, empty and error states, and every delete can be undone or asks first.

## Prepared for later

These are not built yet: prayer-time reminders, Qibla, fasting, Islamic calendar, a private journal. To add one, add its record kind to `src/core/types.ts` (sync and backup then include it by themselves), a screen under `src/app/(tabs)/deen/`, and its tile on the My Deen dashboard. Reminders and Qibla also need `expo-notifications`, `expo-location` and a permission text in `app.config.ts`.
