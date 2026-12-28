import type { ExpoConfig } from 'expo/config';

/**
 * BASE_PATH is only needed when the website lives in a sub-folder, as on GitHub Pages
 * (https://name.github.io/trying-my-best). The GitHub workflow sets it for you.
 */
const basePath = (process.env.BASE_PATH ?? '').replace(/\/$/, '');

const config: ExpoConfig = {
  name: 'Trying My Best',
  slug: 'trying-my-best',
  scheme: 'tryingmybest',
  version: '1.0.0',
  orientation: 'default',
  userInterfaceStyle: 'light',
  icon: './assets/icon.png',
  ios: {
    bundleIdentifier: 'app.tryingmybest',
    supportsTablet: true,
    infoPlist: { ITSAppUsesNonExemptEncryption: false },
  },
  android: {
    package: 'app.tryingmybest',
    // Every new APK needs a higher number, or phones refuse the update. The GitHub workflow counts up by itself.
    versionCode: Number(process.env.ANDROID_VERSION_CODE ?? 1),
    adaptiveIcon: {
      backgroundColor: '#FFFFFF',
      foregroundImage: './assets/android-icon-foreground.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
    // The app only needs the internet, and only for optional sync.
    blockedPermissions: [
      'android.permission.READ_EXTERNAL_STORAGE',
      'android.permission.WRITE_EXTERNAL_STORAGE',
      'android.permission.SYSTEM_ALERT_WINDOW',
    ],
    // Keeps private records out of automatic Google backups. Sync and backup files are the user's choice.
    allowBackup: false,
  },
  web: { bundler: 'metro', output: 'single', favicon: './assets/favicon.png' },
  plugins: [
    // The whole website loads together, so that no page is blank for a moment when it is opened for the first time.
    ['expo-router', { asyncRoutes: { web: false } }],
    'expo-sqlite',
    'expo-font',
    'expo-sharing',
    'expo-system-ui',
    ['expo-splash-screen', { image: './assets/splash-icon.png', imageWidth: 180, backgroundColor: '#FFFFFF' }],
  ],
  experiments: { baseUrl: basePath, typedRoutes: true },
};

export default config;
