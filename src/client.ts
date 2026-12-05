import { registerCommands } from "./commands/register.js";
import CommandsEvent from "./events/commands.js";

class YajuClient {
    constructor() {
        if (!location.href.startsWith("https://homonster810.pages.dev")) {
            alert("このページは対応していません。")
            return;
        }

        if (location.search.includes("debug")) {
            this.init();
        } else {
            alert("デバッグモードが有効である必要があります。\nリダイレクトしています..")
            location.href = "https://homonster810.pages.dev/?debug"
        }
    }

    init() {
        this.notify("[System] YajuClient!")
        this.notify("[System] Created by ねこDev")

        this.register();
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

    register() {
        // コマンドイベントの登録
        new CommandsEvent(this).register();
        
        // コマンドの登録
        registerCommands(this);
    }
}

export default YajuClient