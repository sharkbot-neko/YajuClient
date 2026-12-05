function yajuClient() {
    function removePrefix(str, prefix) {
        return str.startsWith(prefix) ? str.slice(prefix.length) : str;
    }

    function getHud() {
        const hud = document.getElementById("hall-hud");
        if (!hud) return null;

        return hud;
    }

    function notify(message = "テスト！") {
        const hud = getHud();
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

    function processTp(commands) {
        if (commands.length != 3) {
            notify("[TP] 例: /tp 10 20");
            return;
        }

        try {
            const x = Number(commands[1]);
            const z = Number(commands[2]);

            window.__game.player.x = x;
            window.__game.player.z = z;
            
            notify(`[TP] ${x} ${z}にTPしました。`)
        } catch {
            notify(`[TP] エラー！？`)
            return;
        }
    }

    function processCommand(command) {
        if (!command.startsWith("/")) return;

        const cleanCommand = removePrefix(command, "/");
        const commands = cleanCommand.split(" ");
        
        const commandName = commands[0];
        if (commandName == "tp") {
            processTp(commands)
        } else {
            notify(`[System] 不明なコマンド🥺`)
        }
    }

    window.addEventListener("keydown", (e) => {
        const target = e.target;
        const isEditing =
            target.tagName === "INPUT" ||
            target.tagName === "TEXTAREA" ||
            target.isContentEditable;
        if (isEditing) return;

        if (e.key == "/") {
            if (!window.__game.player) {
                notify("Playerが初期化されていません。")
                return
            };

            const command = prompt("コマンドを入力: ", "/");
            if (!command) return;
            processCommand(command);
            return;
        }
    })

    notify("[System] YajuClient!")
    notify("[System] Created by ねこDev")
}

function initYajuClient() {
    if (!location.href.startsWith("https://homonster810.pages.dev")) {
        alert("このページは対応していません。")
        return;
    }

    if (location.search.includes("debug")) {
        yajuClient();
    } else {
        alert("デバッグモードが有効である必要があります。\nリダイレクト後に再度実行してください。")
        location.href = "https://homonster810.pages.dev/?debug"
    }
}

initYajuClient();