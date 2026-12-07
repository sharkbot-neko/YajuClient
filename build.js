import { execSync } from 'node:child_process';
import fs from 'node:fs';
import { writeFile, readFile, cp } from 'node:fs/promises';

import { replaceJs } from './patch/replace.js';

execSync("npx esbuild src/loader.ts --bundle --format=iife --platform=browser --target=chrome120 --outfile=dist/loader.js");

fs.cpSync('./public', './dist', { recursive: true });

const BASE_URL = "https://homonster810.pages.dev/js/main.js";

function resolveImports(js) {
    return js.replace(
        /((?:from\s*|import\s*)["'])([^"']+)(["'])/g,
        (match, prefix, path, suffix) => {
            if (/^(https?:|data:|blob:)/.test(path)) {
                return match;
            }

            return `${prefix}${new URL(path, BASE_URL).href}${suffix}`;
        }
    );
}

async function patchJS() {
    const resp = await fetch(BASE_URL);

    if (!resp.ok) {
        throw new Error(`main.js download failed: ${resp.status}`);
    }

    const buffer = Buffer.from(await resp.arrayBuffer());
    await writeFile("patch/main.js", buffer);

    console.log("main.jsのダウンロードに成功しました。");

    const js = await readFile('patch/main.js', 'utf8');
    const appendJs = await readFile("patch/append.js", 'utf8');

    const patched = resolveImports(js);

    await writeFile(
        "patch/patched.js",
        `${replaceJs(patched)}

${appendJs}`
    );

    console.log("main.jsのパッチに成功しました。");

    await cp("./patch/patched.js", "./dist/patched.js");
    await cp("./patch/patches", "./dist/patches", { recursive: true });
}

await patchJS();

console.log("ビルド完了。");