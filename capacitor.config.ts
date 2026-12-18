import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.wordlingisland.app',
  appName: 'Wordling Island',
  webDir: 'dist',
  plugins: {
    ScreenOrientation: {
      lock: 'landscape',
    },
  },
  ios: {
    contentInset: 'always',
  },
};

export default config;
