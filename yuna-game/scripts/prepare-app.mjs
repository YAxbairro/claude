// Copies the web build into dist-app for the Android app, without the files
// that only the web page version needs.
import fs from 'node:fs';
fs.rmSync('dist-app', { recursive: true, force: true });
fs.cpSync('dist', 'dist-app', { recursive: true, filter: (src) => !src.endsWith('.glb.json') && !src.endsWith('artifact-test.html') });
console.log('dist-app ready');
