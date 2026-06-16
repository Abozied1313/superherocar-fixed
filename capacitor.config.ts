import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId:   'com.superherocar.app',
  appName: 'Super Hero In Your Car',
  webDir:  'dist',

  server: {
    androidScheme: 'https', // HTTPS فقط
  },

  plugins: {
    SplashScreen: {
      launchAutoHide:      true,
      backgroundColor:     '#1a2744',
      androidScaleType:    'CENTER_CROP',
      splashFullScreen:    true,
      splashImmersive:     true,
      launchShowDuration:  2000,
    },
    PushNotifications: {
      presentationOptions: ['badge', 'sound', 'alert'],
    },
    Camera: {
      saveToGallery: false,
    },
    Geolocation: {
      // الموقع عند الطلب فقط
    },
  },

  android: {
    allowMixedContent:          false, // ✅ HTTPS فقط
    captureInput:                true,
    webContentsDebuggingEnabled: false, // ✅ مغلق في الإنتاج
  },
};

export default config;
