# ✅ Play Store Deployment Checklist
# Super Hero In Your Car — v1.0.0

---

## 🔴 CRITICAL — لازم تتعمل قبل النشر

- [ ] **1. Firebase Credentials**
  - روح Firebase Console > Project Settings > Your Apps
  - انسخ القيم الحقيقية في ملف `.env`
  - حط `google-services.json` في `android/app/`

- [ ] **2. Gemini API Key**
  - روح aistudio.google.com
  - Get API Key (مجاني)
  - حطه في `.env` كـ `VITE_GEMINI_API_KEY`

- [ ] **3. Signing Keystore**
  - اقرأ `keystore/HOW_TO_GENERATE.md`
  - شغّل الأمر وأنشئ `release.keystore`
  - حدّث `android/app/build.gradle` ببيانات الـ keystore

- [ ] **4. Build & Test**
  ```bash
  npm run build
  npx cap sync android
  npx cap open android
  # في Android Studio: Run على جهاز حقيقي
  ```

---

## 🟡 IMPORTANT — مهم للجودة

- [ ] **5. اختبر على جهاز Android حقيقي** (مش Emulator فقط)
- [ ] **6. اختبر الكاميرا والميكروفون** على جهاز حقيقي
- [ ] **7. اختبر بدون إنترنت** — تأكد من رسائل الخطأ
- [ ] **8. اختبر على Android 8, 10, 12, 14** (أحجام مختلفة)

---

## 🟢 PLAY STORE LISTING — المطلوب للنشر

- [ ] **9. حساب Google Play Developer**
  - رسوم التسجيل: $25 مرة واحدة
  - play.google.com/console

- [ ] **10. App Assets**
  - [ ] App Icon: 512×512px PNG
  - [ ] Feature Graphic: 1024×500px
  - [ ] Screenshots: 8 صور على الأقل
  - [ ] Short Description: 80 حرف عربي
  - [ ] Full Description: 4000 حرف عربي

- [ ] **11. Build AAB**
  - Android Studio > Build > Generate Signed Bundle
  - اختر `release` و `Android App Bundle (.aab)`

- [ ] **12. Content Rating**
  - في Play Console: ملء استبيان التصنيف العمري
  - متوقع: تصنيف للجميع (Everyone)

- [ ] **13. Privacy Policy URL**
  - ارفع صفحة `PrivacyPolicyPage.tsx` على موقع
  - أو استخدم GitHub Pages مجاناً
  - حط الـ URL في Play Console

- [ ] **14. App Category**: Tools / Automotive

---

## 📋 بيانات التطبيق للـ Play Store

| البيان | القيمة |
|--------|--------|
| Package Name | com.superherocar.app |
| Version Name | 1.0.0 |
| Version Code | 1 |
| Min Android | 6.0 (API 23) |
| Target Android | 15 (API 35) |
| Category | Tools / Automotive |
| Content Rating | Everyone |

---

## ⏱️ الوقت المتوقع للنشر بعد الرفع: 3-7 أيام (مراجعة Google)
