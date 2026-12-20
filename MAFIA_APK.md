# بناء APK لمافيا كارد

تُبنى اللعبة كواجهة مستقلة داخل APK باسم **مافيا كارد**، بمعرّف تطبيق `com.nerd.mafiacard`. اللعبة ثنائية اللغة (العربية افتراضيًا والإنجليزية)، وتعمل من ملفات محلية داخل التطبيق. تضم مكتبة من 16 دورًا برسوم محلية، وتوزيعًا خاصًا لكل لاعب، وإعداد الجلسات، ومراحل ليلية ونهارية بإرشاد للمضيف، وسجل نتائج، وأدوارًا مخصصة، ونسخًا احتياطية.

## تنزيل Android

أحدث APK منشور متاح من صفحة الإصدار:

<https://github.com/odaymo7amd-gif/nerd/releases/latest/download/app-debug.apk>

افتح الرابط على الهاتف، نزّل الملف، ثم افتحه واضغط **تثبيت**. قد يطلب Android السماح بالتثبيت من المتصفح أو مدير الملفات؛ اسمح لهذا المصدر لإتمام التثبيت.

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

يوجد سير عمل GitHub Actions في `.github/workflows/mafia-apk.yml`. ينشر سير العمل APK إلى إصدار GitHub تلقائيًا، ويضيف أيضًا artifact مؤقتًا باسم `mafia-card-debug-apk` للتنزيل من Actions.
