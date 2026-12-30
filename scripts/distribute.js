/**
 * Build a release APK and upload it to Firebase App Distribution.
 * Cross-platform (Node — no bash needed).
 *
 *   npm run distribute
 *   npm run distribute "Fixed reader crash + new splash"
 *
 * One-time prerequisites (see FIREBASE_DISTRIBUTION.md):
 *   1. Firebase project with this Android app (package com.vidyarthimitraepaper)
 *   2. npx firebase-tools login
 *   3. App ID in .firebase-app-id  (Console → Project settings → Android app → App ID)
 *   4. A tester group "managers" with the manager's email (Console → App Distribution)
 */
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const isWin = process.platform === 'win32';

// --- config ---
let appId = process.env.FIREBASE_APP_ID || '';
const idFile = path.join(root, '.firebase-app-id');
if (!appId && fs.existsSync(idFile)) appId = fs.readFileSync(idFile, 'utf8').trim();

if (!appId) {
  console.error('\n❌ Firebase App ID not set.');
  console.error('   Put it in a file named .firebase-app-id, e.g.:');
  console.error('   1:123456789:android:abcd1234\n');
  process.exit(1);
}

const notes = process.argv.slice(2).join(' ') || 'New test build';
const group = process.env.FIREBASE_TESTER_GROUP || 'managers';
const apk = path.join(root, 'android', 'app', 'build', 'outputs', 'apk', 'release', 'app-release.apk');

// Make sure a JDK is available (default to the Android Studio JBR on Windows).
const env = { ...process.env };
if (!env.JAVA_HOME && isWin) {
  const jbr = 'C:\\Program Files\\Android\\Android Studio\\jbr';
  if (fs.existsSync(jbr)) env.JAVA_HOME = jbr;
}

function run(cmd, args, opts) {
  const r = spawnSync(cmd, args, { stdio: 'inherit', shell: true, env, ...opts });
  return r.status === 0;
}

console.log('▶ Building release APK… (pehli baar ~3-5 min)');
const androidDir = path.join(root, 'android');
// Absolute, quoted gradlew path so it works from any shell (cmd, Git Bash, …).
const gradlew = isWin ? `"${path.join(androidDir, 'gradlew.bat')}"` : './gradlew';
const buildOk = spawnSync(`${gradlew} assembleRelease`, {
  cwd: androidDir,
  stdio: 'inherit',
  shell: true,
  env,
}).status === 0;
if (!buildOk) {
  console.error('\n❌ Build failed. Fix the build error above and retry.');
  process.exit(1);
}

if (!fs.existsSync(apk)) {
  console.error('\n❌ APK not found at ' + apk);
  process.exit(1);
}

console.log('\n▶ Uploading to Firebase App Distribution (group: ' + group + ')…');
// Build a single, properly-quoted command — the project path AND release notes
// contain spaces, so every value must be quoted for the shell.
const q = s => `"${String(s).replace(/"/g, "'")}"`;
const cmd = [
  'npx firebase-tools appdistribution:distribute',
  q(apk),
  '--app', q(appId),
  '--groups', q(group),
  '--release-notes', q(notes),
].join(' ');
const ok = spawnSync(cmd, { stdio: 'inherit', shell: true, env }).status === 0;

if (!ok) {
  console.error('\n❌ Upload failed. Common causes:');
  console.error('   • Not logged in →  npx firebase-tools login');
  console.error('   • Group "' + group + '" missing → create it in Console → App Distribution → Testers & Groups');
  process.exit(1);
}

console.log('\n✅ Done! Testers in "' + group + '" will get an update notification.');
