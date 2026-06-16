import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  // ─── فشل البناء في الإنتاج إذا غابت المتغيرات الأساسية
  if (mode === 'production') {
    const requiredVars = [
      'VITE_FIREBASE_API_KEY',
      'VITE_FIREBASE_AUTH_DOMAIN',
      'VITE_FIREBASE_PROJECT_ID',
      'VITE_FIREBASE_STORAGE_BUCKET',
      'VITE_FIREBASE_MESSAGING_SENDER_ID',
      'VITE_FIREBASE_APP_ID',
      'VITE_API_BASE_URL',
    ];

    const missing = requiredVars.filter(v => {
      const val = env[v];
      return !val ||
        val.includes('YOUR_REAL_KEY') ||
        val.includes('your-project') ||
        val.includes('localhost');
    });

    if (missing.length > 0) {
      throw new Error(
        `\n❌ البناء فشل — متغيرات بيئة الإنتاج ناقصة أو تحتوي على قيم افتراضية:\n` +
        missing.map(v => `   • ${v}`).join('\n') +
        `\n\nتأكد من ملف .env أو متغيرات بيئة CI/CD.\n`
      );
    }

    // تحذير إضافي إذا كان وضع Mock مفعلاً
    if (env['VITE_APP_ENV'] !== 'production') {
      console.warn('⚠️  تحذير: VITE_APP_ENV ليس "production". سيكون وضع Mock مفعلاً!');
    }
  }

  return {
    plugins: [react()],

    resolve: {
      alias: { '@': path.resolve(__dirname, './src') },
    },

    define: {
      __APP_VERSION__: JSON.stringify(env.VITE_APP_VERSION ?? '1.0.0'),
    },

    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            'vendor-react': ['react', 'react-dom'],
            'vendor-ui':    ['lucide-react', 'clsx', 'tailwind-merge'],
          },
        },
      },
      chunkSizeWarningLimit: 1000,
      sourcemap: mode === 'development',
    },

    server: {
      port: 5173,
      host: true,
      // في التطوير: نوجه طلبات الـ API للـ Backend المحلي
      proxy: {
        '/api': {
          target: env.VITE_API_BASE_URL || 'http://localhost:3001',
          changeOrigin: true,
        },
      },
    },
  };
});
