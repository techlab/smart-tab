#!/usr/bin/env node
/**
 * Build script for @smart-tab/ui
 * Compiles SCSS → CSS, adds a license banner, then minifies with PostCSS.
 */

import { execSync } from 'child_process';
import { readFileSync, writeFileSync, readdirSync } from 'fs';
import { resolve, join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

const pkg = JSON.parse(readFileSync(resolve(__dirname, 'package.json'), 'utf-8'));

const banner = `/*!
 * SmartTab UI v${pkg.version}
 * ${pkg.description}
 * ${pkg.homepage}
 *
 * Created by ${pkg.author.name} (${pkg.author.url})
 *
 * Licensed under the terms of ${pkg.license}.
 */`;

function prependBanner(filePath) {
    const original = readFileSync(filePath, 'utf-8');
    writeFileSync(filePath, banner + '\n' + original, 'utf-8');
    console.log(`  ✔ Banner added → ${filePath.replace(__dirname + '/', '')}`);
}

function run(cmd) {
    console.log(`\n> ${cmd}`);
    execSync(cmd, { stdio: 'inherit', cwd: __dirname });
}

// ─── Build core ──────────────────────────────────────────────────────────────
console.log('\n📦 Building core CSS…');
run('sass --no-charset src/core.scss dist/smarttab.css');
prependBanner(resolve(__dirname, 'dist/smarttab.css'));
run('postcss dist/smarttab.css -u autoprefixer cssnano -o dist/smarttab.min.css --no-map');
prependBanner(resolve(__dirname, 'dist/smarttab.min.css'));

// ─── Build full ───────────────────────────────────────────────────────────────
console.log('\n📦 Building full CSS…');
run('sass --no-charset src/full.scss dist/smarttab-full.css');
prependBanner(resolve(__dirname, 'dist/smarttab-full.css'));
run('postcss dist/smarttab-full.css -u autoprefixer cssnano -o dist/smarttab-full.min.css --no-map');
prependBanner(resolve(__dirname, 'dist/smarttab-full.min.css'));

// ─── Build themes ─────────────────────────────────────────────────────────────
console.log('\n📦 Building themes…');
run('sass --no-charset --load-path=src src/themes:dist/themes');
const themesDir = resolve(__dirname, 'dist/themes');
const themeFiles = readdirSync(themesDir).filter(f => f.endsWith('.css') && !f.endsWith('.min.css'));
for (const file of themeFiles) {
    prependBanner(join(themesDir, file));
}
run('postcss "dist/themes/*.css" !"dist/themes/*.min.css" -u autoprefixer cssnano --dir dist/themes --ext .min.css --no-map');
const minThemeFiles = readdirSync(themesDir).filter(f => f.endsWith('.min.css'));
for (const file of minThemeFiles) {
    prependBanner(join(themesDir, file));
}

console.log('\n✅ @smart-tab/ui build complete.\n');
