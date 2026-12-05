import { execSync } from 'node:child_process';
import fs from 'node:fs';

execSync("npx esbuild src/loader.ts --bundle --format=iife --platform=browser --target=chrome120 --outfile=dist/loader.js");

fs.cpSync('./public', './dist', { recursive: true });

console.log("ビルド完了。")