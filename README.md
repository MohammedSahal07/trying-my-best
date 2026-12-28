# Trying My Best

A private app for your daily Deen and your wellness. It has two separate sections:

- **My Deen**: Salah, Qada, Qur'an reading and listening, your own Dhikr and Du'a, and personal commitments.
- **My Wellness**: workouts and food.

The app opens with its name and then shows these two options as large picture cards. Inside a section, the **Home** button (a small house) brings you back to them.

It works in a browser on Windows, iPhone and Android. It can be installed like an app, it works without internet, and it can be built as an Android app (APK).

Your records stay on your device. If you turn on accounts (optional, free), they are also saved in your own private online database, so your phone and computer show the same records. Records are never saved in this code folder or on GitHub.

**What do you want to do?**

1. [Run the app on your computer](#1-run-the-app-on-your-computer)
2. [Put the website online for free](#2-put-the-website-online-for-free)
3. [Add it to an iPhone Home Screen](#3-add-it-to-an-iphone-home-screen)
4. [Install it on Windows](#4-install-it-on-windows)
5. [Get the Android app](#5-get-the-android-app)
6. [Turn on accounts and sync](#6-turn-on-accounts-and-sync)
7. [Keep your records safe](#7-keep-your-records-safe)

---

## 1. Run the app on your computer

You only do steps 1 to 3 once.

1. Install **Node.js** version 22 or newer from [nodejs.org](https://nodejs.org). Choose the button that says "LTS".
2. Open a terminal in this folder. On Windows: open the folder in File Explorer, right-click an empty space, and choose **Open in Terminal**.
3. Install the parts the app needs. This can take a few minutes:

```bash
npm install
```

4. Start the app:

```bash
npm run web
```

5. Your browser opens the app at `http://localhost:8081`. To stop it, press **Ctrl + C** in the terminal.

To try the finished website, with installing and offline use, run these two commands. Then open `http://localhost:8080`:

```bash
npm run build:web
```

```bash
npm run serve
```

## 2. Put the website online for free

To use the app on your phone, the website needs an address on the internet. GitHub Pages does this for free. On GitHub's free plan the repository must be **public**, which means that anyone can read the code. Your records are not in the code, so nobody can see them there.

1. Put this project in a GitHub repository that you own, with `main` as the main branch.
2. In the repository, open **Settings**, then **Pages**. Under **Source**, choose **GitHub Actions**.
3. Open the **Actions** tab, choose **Website**, then **Run workflow**.
4. After a few minutes your address appears there. It looks like `https://your-name.github.io/trying-my-best`.

After this, the website updates by itself each time you change the code. People who already use the app see "A new version of the app is ready" and can tap **Update**.

## 3. Add it to an iPhone Home Screen

1. Open your website address in **Safari**.
2. Tap the **Share** button (a square with an arrow pointing up).
3. Scroll down and tap **Add to Home Screen**, then **Add**.
4. Open the app from its new icon.

Use the icon from then on. Safari and the icon keep separate records, and iPhone can clear a website's records after about a week without a visit. An app on the Home Screen does not have that time limit. If you already made records in Safari, sign in to an account in both places, or save a backup in Safari and restore it in the installed app.

## 4. Install it on Windows

1. Open your website address in **Microsoft Edge** or **Google Chrome**.
2. In the app, open **Account and settings** (the person icon) and choose **Install the app**. You can also click the install icon at the right end of the address bar.
3. Click **Install**. The app now opens in its own window and is in your Start menu.

An APK file is only for Android. It cannot be installed on Windows. A separate Windows program (an `.exe` file) is possible, but it is extra work and this project does not include one.

## 5. Get the Android app

There are three ways. Start with the first one.

**A. Install the website.** Open your website address in Chrome on the phone, tap the menu (three dots), then **Add to Home screen** and **Install**. You do not need an APK for this.

**B. Let GitHub build the APK.** This is free and you do not need Android tools.

1. In your GitHub repository, open the **Actions** tab, choose **Android app**, then **Run workflow**.
2. Wait until it shows a green tick. This can take 20 to 30 minutes.
3. On your Android phone, open the repository's **Releases** page and tap **TryingMyBest.apk**.
4. When the download is finished, open it. Android asks if you allow installing from this source. Allow it, then tap **Install**.

Android may warn that the app is not from the Play Store. That is normal for an app you built yourself.

**C. Build the APK on your own computer.** Install [Android Studio](https://developer.android.com/studio), open it once so it can install its tools, and then run:

```bash
npm run build:android
```

The finished file is `TryingMyBest.apk` in this folder.

**Before you share the APK with other people**, use your own signing key. Without one, the APK is signed with a test key that everybody has. Make a key once and keep it safe, because you need the same key for every update:

```bash
keytool -genkeypair -v -keystore my-key.jks -alias app -keyalg RSA -keysize 2048 -validity 10000
```

Then add two secrets in GitHub under **Settings > Secrets and variables > Actions**:

- `ANDROID_KEYSTORE_BASE64`: the key file turned into text. On Windows, this command copies it for you:

```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("my-key.jks")) | Set-Clipboard
```

- `ANDROID_KEYSTORE_PASSWORD`: the password you chose.

An app signed with a new key cannot replace the old one. Save a backup in the app, remove the old app, install the new one, and restore the backup.

## 6. Turn on accounts and sync

Without this step the app works fully, but each device has its own records. Sync uses **Supabase**, an online database. Its free plan is enough for personal use, and you do not need to give a bank card.

1. Make a free account at [supabase.com](https://supabase.com) and choose **New project**. Choose a strong database password and keep it private. The app does not need it.
2. In the project, open **SQL Editor**. Copy everything from the file `supabase/migrations/0001_init.sql`, paste it there, and press **Run**. This makes the table and the rules that keep each person's records private.
3. Open **Authentication > URL Configuration**. Put your website address in **Site URL**. Add the same address with `/account` at the end to **Redirect URLs**.
4. Open **Project Settings > API** and find two values: the **Project URL** and the **publishable** key (it can also be called "anon public"). Never use the "secret" or "service_role" key in this app.
5. For the online website and the APK: in GitHub, open **Settings > Secrets and variables > Actions**. Add a secret called `SUPABASE_URL` and one called `SUPABASE_KEY` with those two values. On the **Variables** tab, add `WEB_URL` with your website address. Then run the **Website** and **Android app** actions again.
6. For your own computer: copy the file `.env.example`, name the copy `.env.local`, and fill in the two values.
7. In the app, open **Account and settings**, choose **Create account**, and sign in with the same email on your other devices.

Good to know:

- The publishable key is made to be inside apps, so it is not a password. The database rules are what protect the records: every person can only reach their own.
- Supabase pauses a free project after about a week without any use. Your records stay there. Open the Supabase website and choose **Restore** to continue. The app keeps working on the device in the meantime.
- Supabase's built-in email service only sends to people in your own Supabase team, and only a few emails an hour. That is fine for you alone. If other people will use your app, connect your own email service under **Authentication > Emails**.
- You can edit records without internet. They sync when you are online again. If two devices changed the same record, the last change is kept.

## 7. Keep your records safe

In **Account and settings** you can:

- **Save a backup**: one file with all your records. On a computer it goes to your Downloads folder. In the Android app the share menu opens, so you can choose where to keep it, for example Google Drive. Keep it somewhere private, because anyone who opens the file can read it.
- **Restore a backup**: bring the records back, also on another device.
- **Delete all my records** or **Delete my account**.

If you do not use an account, removing the app or clearing the browser's data also removes your records. Save a backup first.

---

## Good to know about the numbers

- A day without an entry is called "Not recorded". It is never counted as missed, avoided or zero.
- The Qada calculator is a personal counting tool. It is not a religious ruling.
- Calories used in exercise, and all home-cooked dishes, are estimates and are labelled that way.
- The food list has about 1,500 items. It leaves out meat, restaurant food, branded products, alcohol, gelatine, shellfish and cheese made with rennet, because their halal status cannot be checked from here or because they are not halal. You can add your own foods.

## Costs

Everything here can be used for free: Expo, GitHub, GitHub Pages and the Supabase free plan. The app contains no paid services, no adverts and no tracking. A Google Play listing (one payment) or an Apple App Store listing (a yearly payment) is only needed if you decide to publish there.

## For developers

[CLAUDE.md](CLAUDE.md) explains the structure, the rules the app must follow and how to test it. [THIRD-PARTY.md](THIRD-PARTY.md) lists the data, pictures and licences.
