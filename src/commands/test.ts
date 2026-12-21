import type YajuClient from "../client.js";
import { createPageWindow } from "../lib/window.js";

class TestCommand {
    commandName = "test";
    client: YajuClient
    private windowCount = 0;

    constructor(client: YajuClient) {
        this.client = client
    }

    execute(commands: string[]) {
        if (commands.length != 2) {
            this.client.notify("[Test] 例: /test [sfx1/window]");
            return;
        }

        const action = commands[1];
        if (action == "sfx1") {
            window.__clientPatch.events.emit("playSfxRequest", "button")
            return;
        }

        if (action == "window") {
            this.windowCount += 1;
            const n = this.windowCount;

            const content = document.createElement("div");
            content.style.display = "flex";
            content.style.flexDirection = "column";
            content.style.gap = "8px";

            const text = document.createElement("div");
            text.textContent = `テスト用ウィンドウ #${n}\nドラッグで移動、端/角でサイズ変更できます。`;
            text.style.whiteSpace = "pre-wrap";
            text.style.lineHeight = "1.4";

            const button = document.createElement("button");
            button.textContent = "通知を出す";
            Object.assign(button.style, {
                padding: "6px 10px",
                borderRadius: "6px",
                border: "1px solid rgba(255,255,255,0.25)",
                background: "rgba(255,255,255,0.08)",
                color: "#fff",
                cursor: "pointer",
                width: "fit-content",
            } as CSSStyleDeclaration);
            button.addEventListener("click", () => {
                this.client.notify(`[Test] Window #${n} のボタンが押されました。`);
            });

            content.appendChild(text);
            content.appendChild(button);

            createPageWindow({
                title: `Test Window #${n}`,
                width: 320,
                height: 180,
                content,
            });

            this.client.notify(`[Test] Window #${n} を作成しました。`);
            return;
        }

        this.client.notify("[Test] 例: /test [sfx1/window]");
    }
}

export default TestCommand;
