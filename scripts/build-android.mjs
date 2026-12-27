/*
 * Builds TryingMyBest.apk on this computer. Needs Java 17 and the Android SDK. Gradle downloads Java 17 by itself if it is missing.
 *   npm run build:android
 */
import { execSync } from 'node:child_process';
import { copyFileSync, statSync } from 'node:fs';

const run = (command, cwd = '.') => execSync(command, { cwd, stdio: 'inherit', env: { ...process.env, NODE_ENV: 'production' } });

if (!process.env.ANDROID_HOME && !process.env.ANDROID_SDK_ROOT) {
  console.error('The Android SDK was not found. Install Android Studio, then set ANDROID_HOME to its SDK folder.');
  process.exit(1);
}
run('npx expo prebuild --platform android --clean --no-install');
// Real phones use these two kinds of processor. Leaving out the emulator kinds halves the download.
const cpu = process.env.ANDROID_ABIS ?? 'arm64-v8a,armeabi-v7a';
const gradle = process.platform === 'win32' ? 'gradlew.bat' : './gradlew';
run(`${gradle} assembleRelease --no-daemon -PreactNativeArchitectures=${cpu}`, 'android');
copyFileSync('android/app/build/outputs/apk/release/app-release.apk', 'TryingMyBest.apk');
console.log(`TryingMyBest.apk is ready (${(statSync('TryingMyBest.apk').size / 1024 / 1024).toFixed(0)} MB)`);
