import type YajuClient from "../client.js";

type EspApi = {
    setEnabled: (enabled: boolean) => boolean;
    isEnabled: () => boolean;
};

class EspCommand {
    commandName = "esp";
    client: YajuClient

    constructor(client: YajuClient) {
        this.client = client
    }

    execute(commands: string[]) {
        const action = commands[1]?.toLowerCase();
        if (commands.length != 2 || (action !== "on" && action !== "off")) {
            this.client.notify("[ESP] 例: /esp [on/off]");
            return;
        }

        const esp = (window.__clientPatch as unknown as { esp?: EspApi } | undefined)?.esp;
        if (!esp || typeof esp.setEnabled !== "function") {
            this.client.notify("[ESP] ESP機能が初期化されていません。");
            return;
        }

        const enabled = action === "on";
        esp.setEnabled(enabled);
        this.client.notify(`[ESP] 当たり判定表示: ${enabled ? "ON" : "OFF"}`);
    }
}

export default EspCommand;
