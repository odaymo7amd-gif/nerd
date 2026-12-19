import { cp, mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const templateDir = join(root, 'android');
const projectDir = join(root, 'mafia-android');
const webDir = join(root, 'mafia-dist');
const capacitorAssets = join(projectDir, 'app/src/main/assets');
const publicDir = join(projectDir, 'app/src/main/assets/public');
const appId = 'com.nerd.mafiacard';
const appName = 'مافيا كارد';

if (!existsSync(join(webDir, 'mafia-card.html'))) {
  throw new Error('مافيا كارد غير مبنية. شغّل بناء الواجهة أولًا.');
}

if (!existsSync(projectDir)) {
  await cp(templateDir, projectDir, {
    recursive: true,
    filter: (source) => !source.includes('/build/') && !source.includes('/.gradle/') && !source.endsWith('/local.properties'),
  });
}

const replace = async (relativePath, transform) => {
  const path = join(projectDir, relativePath);
  const source = await readFile(path, 'utf8');
  await writeFile(path, transform(source));
};

await replace('app/build.gradle', (text) => text.replaceAll('com.nerd.study', appId));
await replace('app/src/main/res/values/strings.xml', (text) =>
  text.replaceAll('NERD نيرد', appName).replaceAll('com.nerd.study', appId));
await replace('app/src/main/AndroidManifest.xml', (text) =>
  text.replaceAll('@mipmap/ic_launcher_round', '@drawable/ic_mafia_launcher')
    .replaceAll('@mipmap/ic_launcher', '@drawable/ic_mafia_launcher'));

const oldActivity = join(projectDir, 'app/src/main/java/com/nerd/study/MainActivity.java');
const newActivityDir = join(projectDir, 'app/src/main/java/com/nerd/mafiacard');
const newActivity = join(newActivityDir, 'MainActivity.java');
await mkdir(newActivityDir, { recursive: true });
if (existsSync(oldActivity)) {
  const activityText = (await readFile(oldActivity, 'utf8')).replace('package com.nerd.study;', `package ${appId};`);
  await writeFile(newActivity, activityText);
  await rm(join(projectDir, 'app/src/main/java/com/nerd/study'), { recursive: true, force: true });
} else if (!existsSync(newActivity)) {
  throw new Error('ملف MainActivity.java غير موجود في مشروع Android المستقل.');
}

const launcherDir = join(projectDir, 'app/src/main/res/drawable');
await mkdir(launcherDir, { recursive: true });
await writeFile(join(launcherDir, 'ic_mafia_launcher.xml'), `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="48dp" android:height="48dp" android:viewportWidth="48" android:viewportHeight="48">
    <path android:fillColor="#10120F" android:pathData="M0,0h48v48h-48z" />
    <path android:fillColor="#191C17" android:strokeColor="#D8B779" android:strokeWidth="1.5" android:pathData="M14,4h20c2.2,0 4,1.8 4,4v32h-28v-32c0,-2.2 1.8,-4 4,-4z" />
    <path android:fillColor="#D8B779" android:pathData="M24,11c-2.7,4.2 -9,7.6 -9,13.1c0,5.4 6.8,7.2 9,2.5c2.2,4.7 9,2.9 9,-2.5c0,-5.5 -6.3,-8.9 -9,-13.1zM22,28l-2,8h8l-2,-8z" />
</vector>`);

await mkdir(capacitorAssets, { recursive: true });
await writeFile(join(capacitorAssets, 'capacitor.config.json'), JSON.stringify({
  appId,
  appName,
  webDir: 'mafia-dist',
  bundledWebRuntime: false,
  android: { allowMixedContent: false },
}, null, 2));
await writeFile(join(capacitorAssets, 'capacitor.plugins.json'), '[]\n');
await mkdir(publicDir, { recursive: true });
await rm(publicDir, { recursive: true, force: true });
await cp(webDir, publicDir, { recursive: true });
await rename(join(publicDir, 'mafia-card.html'), join(publicDir, 'index.html'));

console.log('تم تجهيز نسخة Android مستقلة لمافيا كارد في mafia-android/.');
