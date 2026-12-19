# بناء APK لمافيا كارد

تُبنى اللعبة كواجهة مستقلة داخل APK باسم **مافيا كارد**، بمعرّف تطبيق `com.nerd.mafiacard`. إعداد Android منفصل عن تطبيق NERD، وتعمل اللعبة من ملفات محلية داخل التطبيق.

## المتطلبات

- JDK 21
- Android SDK مع `Android SDK Platform 37` و`Android SDK Build-Tools 37.0.0`
- اتصال إنترنت أول مرة لتنزيل Gradle واعتماديات Android

## البناء

من مجلد المشروع:

```bash
npm ci --force
npm install --no-save --package-lock=false @capacitor/android@9.2.0 @capacitor/core@9.2.0
npm run mafia:apk:build
```

ينتج APK التجريبي هنا:

```text
mafia-android/app/build/outputs/apk/debug/app-debug.apk
```

انسخ الملف إلى الهاتف وافتحه للتثبيت. يمكن تشغيل `npm run mafia:apk:prepare` وحده لتجهيز ملفات الويب ومشروع Android دون بناء APK.

## البناء من GitHub

يوجد سير عمل GitHub Actions في `.github/workflows/mafia-apk.yml`. شغّله من تبويب **Actions → Build Mafia Card APK → Run workflow**؛ بعد نجاح المهمة نزّل artifact باسم `mafia-card-debug-apk`، وستجد داخله `app-debug.apk`.
