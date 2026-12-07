import { registerCommands } from "./commands/register.js";
import CommandsEvent from "./events/commands.js";
import type { OnElementCreatedCallback } from "./types/client.js";

class YajuClient {
    version: string = "1.0.0-alphe"

    constructor() {
        if (!location.href.startsWith("https://homonster810.pages.dev")) {
            alert("このページは対応していません。")
            return;
        }

        this.init()

        // if (location.search.includes("debug")) {
        //     this.init();
        // } else {
        //     alert("デバッグモードが有効である必要があります。\nリダイレクトしています..")
        //     location.href = "https://homonster810.pages.dev/?debug"
        // }
    }

    init() {
        this.notify("[System] YajuClient is Ready.");
        this.notify("[System] Created by ねこDev");
        this.notify("[System] 「/」キーでコマンドを入力できます。")

        this.register();

        this.addCredits("野獣クライアント", "ねこDev");
    }

    removePrefix(string: string, prefix: string) {
        return string.startsWith(prefix) ? string.slice(prefix.length) : string;
    }

    getHud() {
        const hud = document.getElementById("view");
        if (!hud) return null;

        return hud;
    }

    notify(message = "メッセージをここに入れる") {
        const hud = this.getHud();
        if (!hud) return;

        let logs = document.getElementById("client-logs")
        if (!logs) {
            logs = document.createElement("div");
            Object.assign(logs.style, {
                display: "",
                padding: "1px",
                marginTop: "8px",
                borderRadius: "6px",
                fontSize: "14px",
                zIndex: "9999",
                pointerEvents: "none",
                position: "fixed"
            });
            logs.id = "client-logs"
            hud.appendChild(logs);
        }

        const text = document.createElement("span");

        Object.assign(text.style, {
            display: "block",
            color: "#ffffff",
            backgroundColor: "rgba(0, 0, 0, 0.3)",
            marginTop: "8px",
            borderRadius: "6px",
            fontSize: "14px",
            zIndex: "9999",
            pointerEvents: "none",
        });

        text.textContent = message;

        logs.appendChild(text);

        setTimeout(() => {
            text.remove();
        }, 5000);
    }

    showCommandBar(defaultInput: string = "/") {
        const hud = this.getHud();
        if (!hud) return;

        var comamndsInput = document.getElementById("client-commands-input");
        if (comamndsInput) return comamndsInput;

        comamndsInput = document.createElement("input");
        Object.assign(comamndsInput.style, {
            display: "sticky",
            padding: "1px",
            marginTop: "8px",
            borderRadius: "6px",
            fontSize: "14px",
            zIndex: "9999",
            pointerEvents: "none",
            position: "fixed",
            color: "#ffffff",
            backgroundColor: "rgba(0, 0, 0, 0.3)",
            bottom: "0",
        });
        comamndsInput.id = "client-commands-input"
        hud.appendChild(comamndsInput);

        comamndsInput.focus();

        comamndsInput.textContent = defaultInput;

        return comamndsInput;
    }

    register() {
        // コマンドイベントの登録
        new CommandsEvent(this).register();

        // コマンドの登録
        registerCommands(this);
    }

    onElementCreated(type: "create" | "change", selector: string, callback: OnElementCreatedCallback, root = document.body, auto_cancel: boolean = false) {
        const notified = new WeakSet();

        const checkAndNotify = (node: Element | Node) => {
            if (!(node instanceof Element)) return;

            if (node.matches(selector) && !notified.has(node)) {
                notified.add(node);
                callback(node);
            }

            node.querySelectorAll(selector).forEach((child) => {
                if (!notified.has(child)) {
                    notified.add(child);
                    callback(child);
                }
            });
        };

        root.querySelectorAll(selector).forEach(checkAndNotify);

        const observer = new MutationObserver((mutations, obs) => {
            for (const mutation of mutations) {
                for (const addedNode of mutation.addedNodes) {
                    checkAndNotify(addedNode);
                }
            }
            if (auto_cancel) obs.disconnect();
        });

        if (type == "create") {
            observer.observe(root, {
                childList: true,
                subtree: true,
            });
        } else {
            observer.observe(root, {
                attributes: true,
                childList: true,
                characterData: true,
                subtree: true,
            });
        }

        return observer;
    }

    addCredits(label: string, value: string) {
        const credits_list = document.getElementsByClassName("credits-list");
        if (!credits_list[0]) return;

        const labelElement = document.createElement("dt");
        labelElement.textContent = label;

        const valueElement = document.createElement("dd");
        valueElement.textContent = value;

        credits_list[0].appendChild(labelElement);
        credits_list[0].appendChild(valueElement);
    }
}

export default YajuClient