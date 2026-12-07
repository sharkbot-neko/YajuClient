const patchVer = "1.0.0-Alphe"

export function replaceJs(js) {
    // パッチ時に置き換えるJSを書く
    var replacedJs = js.replace("`ver.${CONFIG.version}`", "`ver:${CONFIG.version} / PatchVer:` + `" + patchVer + "`");

    return replacedJs
}