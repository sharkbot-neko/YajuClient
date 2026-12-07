import type YajuClient from "../client.js";

class TpCommand {
    commandName = "tp";
    client: YajuClient

    constructor(client: YajuClient) {
        this.client = client
    }

    execute(commands: string[]) {
        if (commands.length != 3) {
            this.client.notify("[TP] 例: /tp 10 20");
            return;
        }

        if (!window.__game.player) {
            this.client.notify("[TP] プレイヤーを取得できませんでした。");
            return;
        }

        try {
            const x = Number(commands[1]);
            const z = Number(commands[2]);

            window.__game.player.x = x;
            window.__game.player.z = z;
            
            this.client.notify(`[TP] ${x} ${z}にTPしました。`)
        } catch {
            this.client.notify(`[TP] エラー！？`)
            return;
        }
    }
}

export default TpCommand;